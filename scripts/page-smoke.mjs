#!/usr/bin/env node
// Page smoke: does every page load what it asks for, the way a browser would? (Example: every game page was blank because a script imported
// '/js/client/cookies' without .js: a 404 in the browser while the unit tests passed.) Workspaces have no browser, so this is plain Node.
// For each page: the page itself, every <script src>, <link href>, <img src>/srcset, <source srcset>, inline module, then every ES module import,
// export-from and literal import() specifier, recursively, resolved EXACTLY as a browser does (no extension guessing, no index.js; bare names only
// through the page's <script type="importmap">), plus CSS @import and url(). Any non-2xx = FAIL, and so is a module or stylesheet served with the
// wrong type (an SPA fallback that answers 200 text/html for a missing file blanks the page just the same).
// Usage: node scripts/page-smoke.mjs <base-url> [paths…] [--dir <build output>]   (npm run page-smoke -- …: no approval card)
//        node scripts/page-smoke.mjs --dir <build output> [paths…]   (no URL: serves that folder itself on 127.0.0.1, then closes it)
//   paths: the pages to check (e.g. / /play/). Default: every .html under --dir (index.html = its folder), else the sitemap's same-origin
//   <loc>s (<base>/sitemap.xml), else /.
// Exit 0 = every page and file loaded; 1 = one line per failure: file → specifier → status; 2 = bad usage. Node ≥ 18 built-ins only.
import { readdirSync, statSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { join, relative, sep, resolve, extname } from 'node:path';
import { pathToFileURL } from 'node:url';

const JS_TYPES = /^(text|application)\/(javascript|ecmascript|x-javascript)\b/i;
const attrs = (tag) => {
  const out = {};
  for (const m of tag.matchAll(/([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) out[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? '';
  return out;
};
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const srcset = (v) => (v || '').split(',').map((p) => p.trim().split(/\s+/)[0]).filter(Boolean);
const SKIP_REL = new Set(['preconnect', 'dns-prefetch', 'canonical', 'alternate', 'author', 'license', 'help', 'search', 'next', 'prev', 'me', 'external']);

// The page's own references. Inline modules are scanned like module files.
export function htmlRefs(html) {
  const refs = [];
  let importmap = null;
  const noComments = html.replace(/<!--[^]*?-->/g, '');
  for (const m of noComments.matchAll(/<script\b([^>]*)>([^]*?)<\/script\s*>/gi)) {
    const a = attrs(m[1]);
    const type = (a.type || '').trim().toLowerCase();
    if (type === 'importmap') { try { importmap = JSON.parse(m[2]); } catch { refs.push({ kind: 'bad-importmap', spec: '<script type="importmap">' }); } continue; }
    if ('src' in a) refs.push({ kind: type === 'module' ? 'module' : 'script', spec: decode(a.src) });
    else if (type === 'module') refs.push({ kind: 'inline-module', code: m[2] });
  }
  for (const m of noComments.matchAll(/<link\b([^>]*)>/gi)) {
    const a = attrs(m[1]);
    const rels = (a.rel || '').toLowerCase().split(/\s+/).filter(Boolean);
    if (!a.href || rels.some((r) => SKIP_REL.has(r))) continue;
    refs.push({ kind: rels.includes('modulepreload') ? 'module' : rels.includes('stylesheet') ? 'style' : 'file', spec: decode(a.href) });
    if (a.imagesrcset) for (const s of srcset(decode(a.imagesrcset))) refs.push({ kind: 'file', spec: s });
  }
  for (const m of noComments.matchAll(/<(img|source)\b([^>]*)>/gi)) {
    const a = attrs(m[2]);
    if (a.src) refs.push({ kind: 'file', spec: decode(a.src) });
    for (const s of srcset(decode(a.srcset || ''))) refs.push({ kind: 'file', spec: s });
  }
  return { refs, importmap };
}

// JS without comments, strings kept (they hold the specifiers). Regex literals are skipped by the usual "what came before the /" rule.
export function stripComments(src) {
  let out = '', i = 0;
  const n = src.length;
  const regexBefore = (p) => !p || /[(,=:[!&|?{};+\-*%<>~^]$/.test(p) || /\b(return|typeof|instanceof|in|of|new|delete|void|throw|case|do|else|yield|await)$/.test(p);
  while (i < n) {
    const c = src[i], d = src[i + 1];
    if (c === '/' && d === '/') { while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '/' && d === '*') { const e = src.indexOf('*/', i + 2); i = e < 0 ? n : e + 2; out += ' '; continue; }
    if (c === '"' || c === "'" || c === '`') {
      let j = i + 1, depth = 0;
      while (j < n) {
        if (src[j] === '\\') { j += 2; continue; }
        if (c === '`' && src[j] === '$' && src[j + 1] === '{') { depth++; j += 2; continue; }
        if (c === '`' && depth && src[j] === '}') { depth--; j++; continue; }
        if (src[j] === c && !depth) break;
        if (c !== '`' && src[j] === '\n') break;
        j++;
      }
      out += src.slice(i, j + 1); i = j + 1; continue;
    }
    if (c === '/' && regexBefore(out.trimEnd().slice(-12))) {
      let j = i + 1, cls = false;
      while (j < n && src[j] !== '\n') {
        if (src[j] === '\\') { j += 2; continue; }
        if (src[j] === '[') cls = true; else if (src[j] === ']') cls = false; else if (src[j] === '/' && !cls) break;
        j++;
      }
      out += ' '; i = j + 1; while (i < n && /[a-z]/i.test(src[i])) i++; continue;
    }
    out += c; i++;
  }
  return out;
}

// String contents blanked (same length, quotes kept): an "import './x'" inside a string is text, not an import.
const blankStrings = (code) => code.replace(/(["'`])((?:\\.|(?!\1)[^\\\n])*)\1/g, (m, q, body) => q + ' '.repeat(body.length) + q);

// static import / export-from / import 'x' / literal import('x'); a template import() with ${} can't be checked here and is skipped.
// The keywords are matched on the blanked copy; the specifier is read from the same place in the real code.
export function jsImports(src, { dynamicOnly = false } = {}) {
  const code = stripComments(src);
  const masked = blankStrings(code);
  const specs = new Set();
  const take = (re) => { for (const m of masked.matchAll(re)) { const [a, b] = m.indices[2]; const v = code.slice(a, b); if (v.trim() && !(m[1] === '`' && v.includes('${'))) specs.add(v); } };
  if (!dynamicOnly) take(/(?:^|[^\w$.])import\s*(?:[\w$*{}\s,]+?\s*from\s*)?(["'])([^"'\n]+)\1/dg);
  if (!dynamicOnly) take(/(?:^|[^\w$.])export\s*(?:\*\s*(?:as\s+[\w$]+\s*)?|\{[^}]*\}\s*)from\s*(["'])([^"'\n]+)\1/dg);
  take(/(?:^|[^\w$.])import\s*\(\s*(["'`])([^"'`\n]+?)\1\s*[,)]/dg);
  return [...specs];
}

export const cssRefs = (css) => {
  const code = css.replace(/\/\*[^]*?\*\//g, '');
  const out = [];
  for (const m of code.matchAll(/@import\s+(?:url\(\s*)?(["']?)([^"')\s;]+)\1/g)) out.push({ kind: 'style', spec: m[2] });
  for (const m of code.replace(/@import[^;]*;?/g, ' ').matchAll(/url\(\s*(["']?)([^"')]+)\1\s*\)/g)) if (!/^(data:|#)/.test(m[2].trim())) out.push({ kind: 'file', spec: m[2].trim() });
  return out;
};

// The browser's rule: a relative or absolute URL resolves against the importer; a bare name only through the import map (exact key, then the
// longest key ending in '/'); nothing else (no '.js' added, no index.js, no node_modules).
export function resolveSpec(spec, from, importmap) {
  const map = importmap?.imports || {};
  const urlLike = /^(\/|\.\.?\/)/.test(spec) || /^[a-z][a-z0-9+.-]*:/i.test(spec);
  const mapped = (s) => {
    if (Object.hasOwn(map, s)) return map[s];
    const key = Object.keys(map).filter((k) => k.endsWith('/') && s.startsWith(k)).sort((a, b) => b.length - a.length)[0];
    return key ? map[key] + s.slice(key.length) : null;
  };
  if (!urlLike) { const t = mapped(spec); return t == null ? null : new URL(t, from).href; }
  const abs = new URL(spec, from).href;
  const t = mapped(abs);
  return t == null ? abs : new URL(t, from).href;
}

export function htmlPages(dir) {
  const out = [];
  (function walk(d) {
    for (const f of readdirSync(d).sort()) {
      const p = join(d, f);
      if (statSync(p).isDirectory()) { if (f !== 'node_modules' && !f.startsWith('.')) walk(p); continue; }
      if (!f.endsWith('.html')) continue;
      const rel = '/' + relative(dir, p).split(sep).join('/');
      out.push(rel.endsWith('/index.html') ? rel.slice(0, -'index.html'.length) : rel);
    }
  })(dir);
  return out;
}

// smoke({ base, paths, fetchImpl }) → { failures: [{ file, spec, status, url }], checked }. Other-origin files are not fetched (counted in skipped).
export async function smoke({ base, paths = [], fetchImpl = fetch, timeoutMs = 15000 }) {
  const origin = new URL(base).origin;
  const failures = [], seen = new Map();
  let skipped = 0;
  const get = (url) => {
    if (!seen.has(url)) {
      seen.set(url, (async () => {
        try {
          const r = await fetchImpl(url, { redirect: 'follow', signal: AbortSignal.timeout(timeoutMs) });
          const type = r.headers?.get?.('content-type') || '';
          const text = r.ok && /(html|javascript|ecmascript|css|xml)/i.test(type) ? await r.text() : (await r.arrayBuffer?.(), '');
          return { status: r.status, ok: r.ok, type, text };
        } catch (e) { return { status: e?.name === 'TimeoutError' ? 'timeout' : 'no answer', ok: false, type: '', text: '' }; }
      })());
    }
    return seen.get(url);
  };
  const fail = (file, spec, status, url) => failures.push({ file, spec, status: String(status), url });
  const short = (u) => (u.startsWith(origin) ? u.slice(origin.length) || '/' : u);
  const walked = new Set();

  async function check(ref, from, importmap) {
    const url = resolveSpec(ref.spec, from, ref.kind === 'module' || ref.kind === 'import' ? importmap : null);
    if (url == null) return fail(short(from), ref.spec, 'bare specifier (no import map entry)', '');
    if (!/^https?:/.test(url)) return; // data:, blob:, mailto:
    if (new URL(url).origin !== origin) { skipped++; return; }
    const r = await get(url);
    if (!r.ok) return fail(short(from), ref.spec, r.status, short(url));
    const isModule = ref.kind === 'module' || ref.kind === 'import';
    if ((isModule || ref.kind === 'script') && !JS_TYPES.test(r.type)) return fail(short(from), ref.spec, `${r.status} but ${r.type || 'no type'}, not JavaScript`, short(url));
    if (ref.kind === 'style' && !/^text\/css\b/i.test(r.type)) return fail(short(from), ref.spec, `${r.status} but ${r.type || 'no type'}, not CSS`, short(url));
    if (walked.has(url)) return;
    walked.add(url);
    // a classic script can only import() (dynamic); a module also has static imports
    if (isModule || ref.kind === 'script') for (const s of jsImports(r.text, { dynamicOnly: !isModule })) await check({ kind: 'import', spec: s }, url, importmap);
    if (ref.kind === 'style') for (const c of cssRefs(r.text)) await check(c, url, null);
  }

  for (const p of paths) {
    const url = new URL(p, base).href;
    const r = await get(url);
    if (!r.ok) { fail(short(url), '(page)', r.status, short(url)); continue; }
    const { refs, importmap } = htmlRefs(r.text);
    for (const ref of refs) {
      if (ref.kind === 'bad-importmap') { fail(short(url), ref.spec, 'import map is not valid JSON', ''); continue; }
      if (ref.kind === 'inline-module') { for (const s of jsImports(ref.code)) await check({ kind: 'import', spec: s }, url, importmap); continue; }
      await check(ref, url, importmap);
    }
  }
  return { failures, checked: seen.size, skipped };
}

// --dir with no URL: a plain static server for the folder (no SPA fallback, no extension guessing: a missing file is a 404, as on a host).
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.avif': 'image/avif',
  '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.wasm': 'application/wasm',
  '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.webm': 'video/webm' };
export function serveDir(dir) {
  const root = resolve(dir);
  const srv = createServer((req, res) => {
    let p;
    try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400).end(); return; }
    let f = resolve(root, '.' + p);
    if (f !== root && !f.startsWith(root + sep)) { res.writeHead(404).end(); return; }
    try {
      if (statSync(f).isDirectory()) f = join(f, 'index.html');
      const body = readFileSync(f);
      res.writeHead(200, { 'content-type': MIME[extname(f).toLowerCase()] || 'application/octet-stream' }).end(body);
    } catch { res.writeHead(404, { 'content-type': 'text/plain' }).end('not found'); }
  });
  return new Promise((ok, no) => {
    srv.once('error', no);
    srv.listen(0, '127.0.0.1', () => ok({ base: `http://127.0.0.1:${srv.address().port}/`, close: () => new Promise((c) => { srv.closeAllConnections?.(); srv.close(() => c()); }) }));
  });
}

async function sitemapPaths(base, fetchImpl) {
  try {
    const r = await fetchImpl(new URL('/sitemap.xml', base).href, { signal: AbortSignal.timeout(15000) });
    if (!r.ok) return [];
    const origin = new URL(base).origin;
    return [...(await r.text()).matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => decode(m[1])).filter((u) => { try { return new URL(u).origin === origin; } catch { return false; } }).map((u) => new URL(u).pathname + new URL(u).search);
  } catch { return []; }
}

async function main(argv) {
  const args = [...argv];
  const di = args.indexOf('--dir');
  const dir = di >= 0 ? args.splice(di, 2)[1] : null;
  const own = dir && !/^https?:\/\//.test(args[0] || ''); // --dir and no URL: serve the folder ourselves
  const [base0, ...paths] = own ? [null, ...args] : args;
  if ((di >= 0 && !dir) || (!own && (!base0 || !/^https?:\/\//.test(base0)))) {
    console.error('Usage: node scripts/page-smoke.mjs <base-url> [paths…] [--dir <build output>]  |  --dir <build output> [paths…]');
    return 2;
  }
  let srv = null;
  try { if (own) { if (!statSync(dir).isDirectory()) throw new Error('not a folder'); srv = await serveDir(dir); } } catch (e) {
    console.error(`page-smoke: --dir ${dir}: ${e.code === 'ENOENT' ? 'no such folder (build first)' : e.message}`);
    return 2;
  }
  const base = srv ? srv.base : base0;
  const pages = paths.length ? paths : dir ? htmlPages(dir) : await sitemapPaths(base, fetch);
  if (!pages.length) pages.push('/');
  let res;
  try { res = await smoke({ base, paths: pages }); } finally { if (srv) await srv.close(); }
  const { failures, checked, skipped } = res;
  for (const f of failures) console.log(`FAIL ${f.file} → ${f.spec} → ${f.status}${f.url && f.url !== f.spec ? ` (${f.url})` : ''}`);
  console.log(`${failures.length ? 'FAIL' : 'OK'}: ${pages.length} page(s), ${checked} URL(s) fetched, ${failures.length} failure(s)${skipped ? `, ${skipped} other-origin file(s) not checked` : ''}.`);
  return failures.length ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2)).then((c) => process.exit(c));
