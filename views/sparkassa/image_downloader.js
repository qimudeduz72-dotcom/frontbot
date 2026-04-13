#!/usr/bin/env node
/**
 * Скачивает все картинки из HTML+CSS и заменяет пути на локальные (папка public/).
 *
 * Использование:
 *   node image_downloader.js input.html https://www.example.com
 *
 * Опционально — файл css-map.json рядом со скриптом:
 *   { "localname.css": "https://full-url-to/localname.css", ... }
 * Нужен когда в HTML короткое имя CSS, а реальный URL длиннее.
 */

const fs   = require("fs");
const path = require("path");
const https = require("https");
const http  = require("http");
const { URL } = require("url");

const PUBLIC_DIR  = "public";
const OUTPUT_HTML = "output.html";
const CSS_MAP_FILE = path.resolve(__dirname, "css-map.json");

const IMAGE_EXTS = new Set([
  ".png", ".jpg", ".jpeg", ".gif", ".svg", ".webp",
  ".ico", ".bmp", ".tiff", ".avif",
  ".woff", ".woff2", ".ttf", ".otf", ".eot",
]);

// ── Утилиты ──────────────────────────────────────────────────────────────────

function get(url) {
  return new Promise((resolve) => {
    const proto = url.startsWith("https") ? https : http;
    const req = proto.get(url, { headers: { "User-Agent": "Mozilla/5.0" } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return get(res.headers.location).then(resolve);
      }
      resolve(res);
    });
    req.on("error", () => resolve(null));
    req.setTimeout(15000, () => { req.destroy(); resolve(null); });
  });
}

async function downloadFile(url, savePath) {
  const res = await get(url);
  if (!res) { console.log(`  ✗ ${url}  (нет ответа)`); return false; }
  if (res.statusCode !== 200) { console.log(`  ✗ ${url}  (HTTP ${res.statusCode})`); return false; }
  await new Promise((resolve) => {
    const file = fs.createWriteStream(savePath);
    res.pipe(file);
    file.on("finish", () => { file.close(); resolve(); });
  });
  console.log(`  ✓ ${url}`);
  return true;
}

async function fetchText(url) {
  const res = await get(url);
  if (!res || res.statusCode !== 200) return null;
  return new Promise((resolve) => {
    let data = "";
    res.setEncoding("utf-8");
    res.on("data", (c) => (data += c));
    res.on("end", () => resolve(data));
  });
}

function isImagePath(src) {
  try {
    const ext = path.extname(new URL(src, "http://x").pathname).toLowerCase();
    return IMAGE_EXTS.has(ext);
  } catch { return false; }
}

function getSavePath(src) {
  const filename = path.basename(new URL(src, "http://x").pathname) || `file_${Date.now()}`;
  const ext  = path.extname(filename);
  const stem = path.basename(filename, ext);
  let p = path.join(PUBLIC_DIR, filename), i = 1;
  while (fs.existsSync(p)) p = path.join(PUBLIC_DIR, `${stem}_${i++}${ext}`);
  return p;
}

// ── Парсинг ───────────────────────────────────────────────────────────────────

const PATTERNS = [
  { re: /(<img\b[^>]*?\ssrc=")([^"]+)(")/gi },
  { re: /(<link\b[^>]*?\shref=")([^"]+)(")/gi },
  { re: /(<meta\b[^>]*?\scontent=")([^"]+)(")/gi },
  { re: /(\bsrcset=")([^"]+)(")/gi, isSrcset: true },
  { re: /(\burl\(["']?)([^"')]+)(["']?\))/gi },
];

function collectSrcs(text) {
  const srcs = new Set();
  for (const { re, isSrcset } of PATTERNS) {
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(text)) !== null) {
      const raw = m[2];
      if (isSrcset) {
        for (const part of raw.split(",")) {
          const u = part.trim().split(/\s+/)[0];
          if (u && !u.startsWith("data:") && isImagePath(u)) srcs.add(u);
        }
      } else {
        if (raw && !raw.startsWith("data:") && isImagePath(raw)) srcs.add(raw);
      }
    }
  }
  return srcs;
}

function applyReplacements(text, replaced) {
  let out = text;
  for (const { re, isSrcset } of PATTERNS) {
    re.lastIndex = 0;
    out = out.replace(re, (_, prefix, raw, suffix) => {
      if (isSrcset) {
        const newRaw = raw.split(",").map((part) => {
          const [u, ...desc] = part.trim().split(/\s+/);
          return [replaced[u] ?? u, ...desc].join(" ");
        }).join(", ");
        return prefix + newRaw + suffix;
      }
      return prefix + (replaced[raw] ?? raw) + suffix;
    });
  }
  return out;
}

// ── Основная логика ───────────────────────────────────────────────────────────

async function downloadAll(srcs, baseUrl, replaced) {
  for (const src of srcs) {
    if (replaced[src]) continue;
    let fullUrl;
    if (src.startsWith("http://") || src.startsWith("https://")) {
      fullUrl = src;
    } else if (baseUrl) {
      try { fullUrl = new URL(src, baseUrl).href; } catch { continue; }
    } else {
      console.log(`  ~ Пропущен (нет baseUrl): ${src}`);
      continue;
    }
    const savePath = getSavePath(src);
    const ok = await downloadFile(fullUrl, savePath);
    if (ok) replaced[src] = `${PUBLIC_DIR}/${path.basename(savePath)}`;
  }
}

async function main() {
  const [,, inputFile, baseUrl = ""] = process.argv;

  if (!inputFile) {
    console.log("Использование: node image_downloader.js input.html [https://example.com]");
    process.exit(1);
  }
  if (!fs.existsSync(inputFile)) {
    console.log(`Файл не найден: ${inputFile}`); process.exit(1);
  }

  fs.mkdirSync(PUBLIC_DIR, { recursive: true });

  // Загружаем маппинг CSS если есть
  let cssMap = {};
  if (fs.existsSync(CSS_MAP_FILE)) {
    cssMap = JSON.parse(fs.readFileSync(CSS_MAP_FILE, "utf-8"));
    console.log(`📋 css-map.json загружен (${Object.keys(cssMap).length} записей)`);
  }

  const html    = fs.readFileSync(inputFile, "utf-8");
  const htmlDir = path.dirname(path.resolve(inputFile));
  const replaced = {};

  console.log(`\nОбрабатываем : ${inputFile}`);
  console.log(`Base URL     : ${baseUrl || "(не указан)"}\n`);

  // ── 1. Картинки в HTML ────────────────────────────────────────────────────
  const htmlSrcs = collectSrcs(html);
  console.log(`Картинок в HTML: ${htmlSrcs.size}`);
  await downloadAll(htmlSrcs, baseUrl, replaced);

  // ── 2. CSS файлы ──────────────────────────────────────────────────────────
  const cssLinkRe = /<link\b(?=[^>]*\brel=["']?stylesheet["']?)[^>]*\bhref="([^"]+)"/gi;
  const cssHrefs  = new Set();
  let m;
  while ((m = cssLinkRe.exec(html)) !== null) cssHrefs.add(m[1]);

  console.log(`\nCSS файлов найдено: ${cssHrefs.size}`);

  const cssOutputs = {}; // href → обновлённый контент

  for (const href of cssHrefs) {
    let css = null;
    let cssBaseUrl = baseUrl;

    // 1. Маппинг из css-map.json
    const mappedUrl = cssMap[href] ?? cssMap[path.basename(href)];

    if (mappedUrl) {
      console.log(`\n  📄 [map] ${href} → ${mappedUrl}`);
      css = await fetchText(mappedUrl);
      if (css) cssBaseUrl = mappedUrl.substring(0, mappedUrl.lastIndexOf("/") + 1);
    }

    // 2. Локальный файл рядом с HTML
    if (!css) {
      const localPath = path.resolve(htmlDir, href);
      if (fs.existsSync(localPath)) {
        console.log(`\n  📄 [local] ${href}`);
        css = fs.readFileSync(localPath, "utf-8");
      }
    }

    // 3. Скачиваем по baseUrl
    if (!css && baseUrl) {
      const fullUrl = href.startsWith("http") ? href : new URL(href, baseUrl).href;
      console.log(`\n  📄 [download] ${fullUrl}`);
      css = await fetchText(fullUrl);
      if (css) cssBaseUrl = fullUrl.substring(0, fullUrl.lastIndexOf("/") + 1);
    }

    if (!css) {
      console.log(`\n  ✗ Не найден: ${href}`);
      continue;
    }

    const cssSrcs = collectSrcs(css);
    console.log(`     Картинок в CSS: ${cssSrcs.size}`);
    await downloadAll(cssSrcs, cssBaseUrl, replaced);
    cssOutputs[href] = css;
  }

  // ── 3. Сохраняем всё ─────────────────────────────────────────────────────
  let updatedHtml = applyReplacements(html, replaced);

    // Пути внутри CSS без префикса public/ — CSS сам лежит в public/
    const cssReplaced = Object.fromEntries(Object.entries(replaced).map(([k,v]) => [k, v.replace(/^public\//, "")]));

  for (const [href, css] of Object.entries(cssOutputs)) {
    const updatedCss  = applyReplacements(css, cssReplaced);
    const cssFilename = path.basename(new URL(href, "http://x").pathname);
    const cssOutPath  = path.join(PUBLIC_DIR, cssFilename);
    fs.writeFileSync(cssOutPath, updatedCss, "utf-8");
    console.log(`\n  💾 CSS сохранён: ${cssOutPath}`);
    updatedHtml = updatedHtml.split(href).join(`${PUBLIC_DIR}/${cssFilename}`);
  }

  // Заменяем относительные href в тегах <a> на абсолютные
  if (baseUrl) {
    updatedHtml = updatedHtml.replace(/(<a\b[^>]*?\shref=")(\/[^"]+)(")/gi, (_, pre, href, suf) => {
      return pre + new URL(href, baseUrl).href + suf;
    });
  }

  fs.writeFileSync(OUTPUT_HTML, updatedHtml, "utf-8");
  console.log(`\n✅ Готово! HTML → ${OUTPUT_HTML}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
// Этот код не добавляется - просто читаем файл