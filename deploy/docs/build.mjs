// Builds the public user documentation site (docs.hoi4factory.app): hand-written pages plus the public README of each tool, fetched from GitHub at build time.
import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync, statSync, copyFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { Marked } from "marked";
import { toolRelease } from "../tool-release.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const dist = join(here, "dist");
const OWNER = "https://github.com/hoopsmc";
const SITE = "https://hoi4factory.app";
const GET = `${SITE}/downloads`;
const TOP_GH = `${OWNER}/HOI4-Mod-Setup`;
const TRIPO = "https://studio.tripo3d.ai/?utm_source=creator_invite&utm_medium=linkcopy&utm_campaign=referral_landing_page&invite_code=WZ7AIS&uid=2251799817726814";
const MESHY = "https://www.meshy.ai/?utm_source=meshy&utm_medium=referral-program&utm_content=PDYWQV&share_type=invite-friends";

const pages = JSON.parse(readFileSync(join(here, "pages.json"), "utf8")).sort((a, b) => a.order - b.order);
function fail(msg) { console.error("BUILD FAILED: " + msg); process.exit(1); }

// Privacy gate: guarded words, hashed. Only digests are stored, so this file never contains the words.
const GUARD = new Set(JSON.parse(readFileSync(join(here, "guard-hashes.json"), "utf8")).hashes);
const sha = (s) => createHash("sha256").update(s).digest("hex");
function gate(label, text) {
  const hits = [];
  text.split(/\r?\n/).forEach((line, i) => {
    const l = line.toLowerCase();
    const words = l.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
    const segs = l.split(/[\s"'`()\[\]<>,;@\\\/]+/).map((t) => t.replace(/[.:!?]+$/, "")).filter(Boolean);
    const cand = new Set([...words, ...segs]);
    for (let k = 0; k + 1 < words.length; k++) cand.add(words[k] + " " + words[k + 1]);
    for (const c of cand) if (GUARD.has(sha(c))) { hits.push(`${label}:${i + 1}`); break; }
  });
  return hits;
}

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const slugify = (s) => s.toLowerCase().replace(/<[^>]*>/g, "").replace(/[^\p{L}\p{N}\s-]/gu, "").trim().replace(/\s/g, "-");

const blank = (s) => s.replace(/[^\n]/g, "");
// Applies fn to the text outside fenced code blocks.
function outsideFences(md, fn) {
  return md.split(/(^```[\s\S]*?^```)/m).map((s, i) => (i % 2 ? s : fn(s))).join("");
}

// Text-node fixes for fetched README output. Code, pre, kbd, script and style are left alone, and so are tags and entities.
const PROTECT = /<(pre|code|kbd|script|style)\b[\s\S]*?<\/\1>|<!--[\s\S]*?-->|<[^>]+>/gi;
function fixText(html) {
  let out = "", last = 0;
  const fix = (t) => t
    .replace(/(&(?:#\d+|#x[0-9a-f]+|[a-z][a-z0-9]*);)|;(\s*)(\p{L})?/giu, (m, ent, sp, ch) => (ent ? ent : `.${sp}${ch ? ch.toUpperCase() : ""}`))
    .replace(/\s*\u2014\s*/g, ", ")
    .replace(/(?<![\w\/.-])hoi4-imagegen(?![-\w\/])/g, "HOI4 Imagegen")
    .replace(/\bsubagents\b/g, "specialist agents").replace(/\bSubagents\b/g, "Specialist agents")
    .replace(/Agentic HOI4 Modding workflow/g, "Agentic HOI4 Modding kit")
    .replace(/(?<![\w\/.-])(?<!Agentic )(?<!Mod )Setup(?![-\w\/])/g, "HOI4 Agentic Setup")
    .replace(/Windows and macOS\. Slower/g, "Windows and Apple silicon Macs. Slower");
  for (const m of html.matchAll(PROTECT)) { out += fix(html.slice(last, m.index)) + m[0]; last = m.index + m[0].length; }
  return out + fix(html.slice(last));
}
// Build check: no visible text outside code may hold a semicolon or an em dash.
function visibleText(html) {
  return html.replace(/<(pre|code|kbd|script|style)\b[\s\S]*?<\/\1>/gi, " ").replace(/<!--[\s\S]*?-->/g, " ").replace(/<[^>]+>/g, " ").replace(/&(?:#\d+|#x[0-9a-f]+|[a-z][a-z0-9]*);/gi, (e) => (e === "&mdash;" ? "\u2014" : " "));
}

async function fetchReadme(repo) {
  const headers = { Accept: "application/vnd.github.raw", "User-Agent": "hoi4-factory-docs-build", "X-GitHub-Api-Version": "2022-11-28" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const r = await fetch(`https://api.github.com/repos/hoopsmc/${repo}/readme`, { headers });
  if (!r.ok) fail(`README fetch for ${repo} answered ${r.status}`);
  const t = await r.text();
  if (t.trim().length < 500) fail(`README for ${repo} is empty or too short`);
  // READMEs still name the account by its old name in places.
  return t.replace(/hoops-mccann-dev(?=\/)/g, "hoopsmc");
}

// A drawing of drawings/<name>.py with its own version for phones. A click opens it in full size.
function drawing(name, alt, caption) {
  return `<figure class="pic draw"><a href="/img/${name}.svg" aria-label="Open the drawing in full size"><picture><source media="(max-width: 640px)" srcset="/img/${name}-phone.svg"><img src="/img/${name}.svg" alt="${alt}"></picture></a><figcaption>${caption}</figcaption></figure>`;
}

function screen(name, width, height, alt, caption) {
  return `<figure class="pic"><a href="/img/${name}.webp" aria-label="Open the picture in full size"><img src="/img/${name}.webp" width="${width}" height="${height}" loading="lazy" alt="${alt}"></a><figcaption>${caption}</figcaption></figure>`;
}

function gameClip(src, still, height, alt, caption, href, label) {
  return `<figure class="pic"><a href="${href}" aria-label="${label}"><picture><source media="(prefers-reduced-motion: reduce)" srcset="${still}"><img src="${src}" width="630" height="${height}" alt="${alt}"></picture></a><figcaption>${caption}</figcaption></figure>`;
}

// Turns a README into the text this site renders. Removed blocks are blanked so line numbers stay those of the README.
function prepare(repo, md) {
  const abs = (u, kind) => `${kind === "img" ? "https://raw.githubusercontent.com" : "https://github.com"}/hoopsmc/${repo}/${kind === "img" ? "HEAD" : "blob/HEAD"}/${u.replace(/^\.?\//, "")}`;
  const isRel = (u) => !/^[a-z][a-z0-9+.-]*:/i.test(u) && !u.startsWith("#") && !u.startsWith("//") && u !== "";
  return outsideFences(md, (s) => {
    s = s.replace(/<!--[\s\S]*?-->/g, blank);
    // A rebuild can still see an older kit or extension README while the two projects update.
    if (repo === "agentic-hoi4-modding") s = s.replace(/, then Blender and `[^`]+`(?=\. See \[3D units\])/, ", then Blender");
    if (repo === "hoi4-blender-tools") s = s.replace(", in Blender 5.1 or 5.2.", ".").replace("In Blender 5.1 or 5.2,", "In Blender 5.3.1,");
    // On macOS, Live Tools requires Apple silicon.
    s = s.replace(/(\| HOI4 Live Tools \(experimental\) \| Yes \| )Yes( \| No \|)/g, "$1Apple silicon$2");
    // The web edition lives at the site: point its temporary address there.
    s = s.replace(/\[((?:[^\]\\]|\\.)*)\]\(https?:\/\/(?:hoopsmc|hoops-mccann-dev)\.github\.io\/[^)]*\)/gi, `[$1](${SITE}/setup/)`);
    s = s.replace(/<a [^>]*href="https?:\/\/(?:hoopsmc|hoops-mccann-dev)\.github\.io\/[^"]*"[^>]*>([\s\S]*?)<\/a>/gi, "$1");
    // Centered header blocks: badge rows, the link row, the logo. The page has its own title and header box.
    s = s.replace(/<p align="center">[\s\S]*?<\/p>/g, (b) => (/shields\.io|app-icon|logo\.(png|webp|svg)/.test(b) || /^<p align="center">\s*(<a [^>]*>[^<]*<\/a>\s*[·|]?\s*)+<\/p>$/.test(b) ? blank(b) : b));
    s = s.replace(/<h1 align="center">[\s\S]*?<\/h1>/g, blank);
    // Any other centered paragraph that holds text is dropped, a centered picture is kept but not centered text.
    s = s.replace(/<p align="center">[\s\S]*?<\/p>/g, (b) => (/<img\b/.test(b) ? b.replace(' align="center"', "") : blank(b)));
    s = s.replace(/^> \[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*$/gim, (_, k) => `> **${k[0] + k.slice(1).toLowerCase()}**\n>`);
    s = s.replace(/ \(not verified, to be removed in [^)]*\)/g, "");
    s = s.replace(/\b(src)="([^"]*)"/g, (m, a, u) => (isRel(u) ? `src="${abs(u, "img")}"` : m));
    s = s.replace(/\b(href)="([^"]*)"/g, (m, a, u) => (isRel(u) ? `href="${abs(u, "link")}"` : m));
    // Keep the desktop and web pictures in step with their separate releases.
    if (repo === "HOI4-Mod-Setup") s = s
      .replace(/<a [^>]*>\s*<img [^>]*setup-app-demo-thumbnail[^>]*>\s*<\/a>/g, '<img src="/img/setup-home.webp" alt="HOI4 Agentic Setup Home with Create new mod, Import existing mod and three tutorial videos">')
      .replace(/<img [^>]*\/docs\/screenshots\/04-components\.png[^>]*>/g, '<img src="/img/setup-parts.webp" width="720" alt="Choose what to install in the desktop app. The selected parts include instructions, skills and HOI4 Agent Tools.">')
      .replace(/<img [^>]*\/docs\/screenshots\/18-web-edition\.png[^>]*>/g, '<img src="/img/setup-web.webp" width="720" alt="Home in the web edition with Create new mod and Import existing mod under Start your first mod">');
    if (repo === "hoi4-agent-tools") {
      s = s.replace(/<p>\s*<a href="([^"]+)">\s*<img [^>]*agent-tools-demo-thumbnail\.png[^>]*>\s*<\/a>\s*<\/p>/,
        (_, video) => gameClip("/img/world-map.gif", "/img/world-map-still.webp", 268, "A flight over snowy mountains, province borders, rivers and the coast",
          "We used HOI4 Agent Tools to turn hand-drawn maps into a whole new world, with its own land, provinces, rivers and mountains.",
          video, "Watch the HOI4 Agent Tools demo on YouTube"));
      // The docs leave out the README's clips of an unreleased mod, which the privacy gate guards.
      s = s.replace(/<p>(?:(?!<\/p>)[\s\S])*?zin-map\.gif[\s\S]*?<\/p>\s*The \[[^\]]*article\][^\n]*\n/, "");
    }
    // The same for the kit's README: its opening picture, its mod gallery and single cells of the 3D gallery.
    if (repo.toLowerCase() === "agentic-hoi4-modding") s = s
      .replace(/<p\b[^>]*>(?:(?!<\/p>)[\s\S])*?\/zin-(?:(?!<\/p>)[\s\S])*<\/p>\n*/g, "")
      .replace(/^## Built with these tools\n[\s\S]*?(?=^## )/m, "")
      .replace(/\s*<a href="#built-with-these-tools">[^<]*<\/a> \u00b7/, "")
      .replace(/\s*<td(?:(?!<\/td>)[\s\S])*?\bzin\b(?:(?!<\/td>)[\s\S])*<\/td>/gi, "")
      .replace(/\s*<tr>\s*<\/tr>/g, "");
    if (repo === "hoi4-script-extender") {
      s = s.replace(/<p>\s*<a [^>]*>\s*<img [^>]*\/docs\/images\/banner\.webp[^>]*>\s*<\/a>\s*<\/p>/,
        () => gameClip(`${SITE}/img/workshop/extender-scenes.gif`, `${SITE}/img/workshop/extender-still.webp`, 396, "A meteor hits Italy, Etna erupts, a light follows the mouse in darkness, an island rises and lightning strikes beside a walled city",
          "In these demo scenes, a meteor hits Italy, a volcano erupts at night, the sun goes out and an island rises from the sea. Some demo effects are still in development.",
          `${SITE}/img/workshop/extender-scenes.gif`, "Open the Script Extender demo scenes"));
    }
    return s;
  });
}

function linkHost(h) { try { return new URL(h).hostname; } catch { return ""; } }
const referralReport = [];

function render(repo, md) {
  const seen = new Map();
  const toc = [];
  let mermaid = false;
  const m = new Marked({
    gfm: true,
    walkTokens(tok) {
      if (tok.type === "link" || tok.type === "image") {
        let h = tok.href || "";
        if (/^[a-z][a-z0-9+.-]*:/i.test(h) || h.startsWith("#") || h.startsWith("//") || !h) { /* absolute or anchor */ }
        else tok.href = tok.type === "image" ? `https://raw.githubusercontent.com/hoopsmc/${repo}/HEAD/${h.replace(/^\.?\//, "")}` : `${OWNER}/${repo}/blob/HEAD/${h.replace(/^\.?\//, "")}`;
      }
    },
    renderer: {
      heading({ tokens, depth }) {
        const raw = this.parser.parseInline(tokens);
        const text = fixText(raw).replace(/\bLicence\b/g, "License");
        let id = slugify(raw);
        const n = seen.get(id) || 0; seen.set(id, n + 1);
        if (n) id += "-" + n;
        if (depth === 2) toc.push({ id, text });
        return `<h${depth} id="${id}">${text}</h${depth}>\n`;
      },
      code({ text, lang }) {
        if ((lang || "").trim() === "mermaid") { mermaid = true; return `<div class="mw"><pre class="mermaid">${esc(text)}</pre></div>\n`; }
        return `<pre><code${lang ? ` class="language-${esc(lang.trim())}"` : ""}>${esc(text)}</code></pre>\n`;
      },
    },
  });
  let html = m.parse(md);
  html = fixText(html);
  // A picture linked to its raw file is a zoom on GitHub. Link it to the folder that holds it instead.
  html = html.replace(/<a href="(https:\/\/github\.com\/(?:hoopsmc|hoops-mccann-dev)\/[^\/"]+)\/blob\/HEAD\/([^"]+)\/[^\/"]+\.(?:png|webp|jpe?g|gif)"(>\s*<img )/gi, (mm, base, dir, rest) => `<a href="${base}/tree/HEAD/${dir}"${rest}`);
  html = html.replace(/<table>/g, '<div class="tw"><table>').replace(/<\/table>/g, "</table></div>");
  // A table whose cells hold only linked pictures becomes one picture per row, full width.
  html = html.replace(/<div class="tw"><table>[\s\S]*?<\/table><\/div>/g, (blk) => {
    const cells = [...blk.matchAll(/<td>([\s\S]*?)<\/td>/g)].map((c) => c[1].trim());
    if (!cells.length || !cells.every((c) => /^<a [^>]*>\s*<img [^>]*>\s*<\/a>$/.test(c))) return blk;
    return cells.map((c) => `<figure class="pic">${c}<figcaption>${(/alt="([^"]*)"/.exec(c) || [])[1] || ""}</figcaption></figure>`).join("\n");
  });
  // Referral links: plain Tripo and Meshy links get the maintainer's referral link, and any other one is reported.
  html = html.replace(/href="(https?:\/\/[^"]+)"/g, (mm, u) => {
    const raw = u.replace(/&amp;/g, "&");
    const host = linkHost(raw);
    if (/^studio\.tripo3d\.ai$/.test(host) && /^https:\/\/studio\.tripo3d\.ai\/?$/.test(raw)) return `href="${esc(TRIPO)}"`;
    if (/^(www\.)?meshy\.ai$/.test(host) && /^https:\/\/(www\.)?meshy\.ai\/?$/.test(raw)) return `href="${esc(MESHY)}"`;
    if (/(^|\.)(tripo3d\.ai|meshy\.ai)$/.test(host) && !/invite_code=|utm_content=PDYWQV|[?&]ref=/.test(raw)) referralReport.push(`${repo}: ${raw}`);
    return mm;
  });
  html = html.replace(/<a href="([^"]+)">([\s\S]*?)<\/a>(\s*\(referral link\))?/g, (mm, u, t, already) => {
    const host = linkHost(u.replace(/&amp;/g, "&"));
    const ref = /(^|\.)(tripo3d\.ai|meshy\.ai)$/.test(host) && /invite_code=|utm_content=PDYWQV|[?&]ref=/.test(u);
    return ref && !already && !/referral/i.test(t) ? `<a href="${u}">${t}</a> (referral link)` : mm;
  });
  return { html, toc, mermaid };
}

// One token block. The site's own :root block is read at build time, so one swap of deploy/site/src/style.css restyles both.
// Docs-only measurements are added to the same block under the same naming scheme.
const siteCss = readFileSync(join(here, "..", "site", "src", "style.css"), "utf8");
const siteRoot = /:root\s*\{([\s\S]*?)\n\}/.exec(siteCss);
if (!siteRoot) fail("deploy/site/src/style.css has no :root token block");
// The site later overrides tokens in more :root blocks, some inside media queries. Carry them over in order, so the shared header measures the same.
const siteRootAt = siteCss.indexOf(siteRoot[0]);
const siteOverrides = [...siteCss.matchAll(/(@media\s*\([^)]*\)\s*\{\s*)?:root\s*\{([^}]*)\}/g)].filter((m) => m.index !== siteRootAt).map((m) => (m[1] ? `${m[1].replace(/\s+/g, " ")}:root{${m[2]}}}` : `:root{${m[2]}}`)).join("\n");
const siteIcons = readFileSync(join(here, "..", "site", "src", "_icons.html"), "utf8");
const symbol = (id) => { const m = new RegExp(`<symbol id="${id}"[\\s\\S]*?</symbol>`).exec(siteIcons); if (!m) fail(`site icon ${id} missing`); return m[0]; };
const SEARCH_ICON = `<symbol id="i-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></symbol>`;
const ROCKET_ICON = `<symbol id="i-rocket" viewBox="0 0 24 24"><path d="M12 2.5c3.5 2.2 5 5.8 4.5 10.5l-2 2.5h-5l-2-2.500C7 8.300 8.500 4.700 12 2.5z"/><circle cx="12" cy="9.500" r="1.700"/><path d="M7.500 12.500 4.500 15.500l.7 3.300 3.300-1.800M16.500 12.500l3 3-.7 3.300-3.300-1.800M12 17.500V21"/></symbol>`;
const BOOK_ICON = `<symbol id="i-openbook" viewBox="0 0 24 24"><path d="M12 6.5C10 4.800 7 4.200 3.500 4.500v14c3.500-.3 6.500.3 8.500 2 2-1.700 5-2.300 8.500-2v-14C17 4.200 14 4.800 12 6.500zM12 6.500V20.500"/></symbol>`;
const LAYERS_ICON = `<symbol id="i-layers" viewBox="0 0 24 24"><path d="M12 3 3 7.500l9 4.500 9-4.500z"/><path d="m3 12 9 4.500 9-4.500M3 16.500 12 21l9-4.500"/></symbol>`;
const ICONS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${["i-mesh", "i-plug", "i-download", "i-menu", "i-chevron", "i-discord", "i-book", "i-desktop", "i-sparkles", "i-wrench", "i-image", "i-gauge", "i-cube", "i-play", "i-portrait"].map(symbol).join("")}${SEARCH_ICON}${ROCKET_ICON}${LAYERS_ICON}${BOOK_ICON}</svg>`;
const DOCS_TOKENS = `
  /* docs layout. Every measurement points at a site token or is a docs-only measure. */
  --docs-header-h: calc(var(--btn-h-small) + var(--space-3) * 2 + var(--border-w));
  --docs-phone-pad: calc(var(--wrap-gutter) / 2);
  --docs-sidebar-w: 15rem;
  --docs-measure: 70ch;
  --docs-toc-w: 12rem;
  --docs-gutter: var(--space-5);
  --docs-gap: var(--space-6);
  --docs-main-pad: var(--space-7);
  --docs-section-gap: var(--space-8);
  --docs-sub-gap: var(--space-6);
  --docs-block-gap: var(--space-5);
  --docs-card-pad: var(--space-5);
  --docs-card-gap: var(--space-5);
  --docs-card-min: 16rem;
  --docs-accent-w: 3px;
  --docs-nav-inset: calc(var(--docs-accent-w) + var(--space-3));
  --docs-fs-h1: 40px;
  --docs-fs-h1-phone: 32px;
  --docs-fs-body: var(--fs-md);
  --docs-fs-small: var(--fs-sm);
  --docs-fs-label: var(--fs-xs);`;
const CSS_BODY = `
article p code,article li code,article td code{overflow-wrap:anywhere}
*{box-sizing:border-box}img,svg{max-width:100%}html{scroll-padding-top:calc(var(--docs-header-h) + var(--space-5));-webkit-text-size-adjust:100%;scrollbar-color:var(--color-scrollbar) transparent}
body{margin:0;background-color:var(--color-canvas);background-image:radial-gradient(var(--glow-w) var(--glow-h) at 50% 0,var(--color-glow-1),transparent),radial-gradient(calc(var(--glow-w) * .7) calc(var(--glow-h) * .8) at 88% 6%,var(--color-glow-2),transparent);background-repeat:no-repeat;color:var(--color-text);font:var(--fw-regular) var(--docs-fs-body)/var(--lh-body) var(--font-body);min-height:100vh}
a{color:var(--color-link);text-underline-offset:3px}a:hover{color:var(--color-link-hover);text-decoration-thickness:2px}
a:focus-visible,summary:focus-visible,button:focus-visible,input:focus-visible{outline:2px solid var(--color-focus);outline-offset:3px;border-radius:var(--radius-sm)}
.icon{width:20px;height:20px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.skip{position:absolute;left:var(--space-3);top:-60px;z-index:30;background:var(--color-surface-strong);color:var(--color-text-strong);padding:var(--space-2) var(--space-4);border-radius:var(--radius-md)}.skip:focus{top:var(--space-3)}
.wrap{width:min(var(--wrap-width),100% - var(--wrap-gutter));margin-inline:auto}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:var(--space-2);min-height:var(--btn-h);padding:var(--space-2) var(--space-4);border-radius:var(--radius-md);border:var(--border-w) solid var(--color-line-strong);background:transparent;color:var(--color-text-strong);font-size:var(--fs-btn);font-weight:var(--fw-semibold);text-decoration:none}
.btn:hover{border-color:var(--color-violet);background:var(--color-card-accent);color:var(--color-text-strong)}
.btn.primary{background:var(--gradient-accent);border-color:transparent;color:var(--color-accent-text)}.btn.primary:hover{filter:brightness(1.12);background:var(--gradient-accent);color:var(--color-accent-text)}
.btn.small{min-height:var(--btn-h-small);padding:var(--space-1) var(--space-3)}.btn.big{min-height:var(--btn-h-big);padding:var(--space-3) var(--space-5);font-size:var(--fs-btn-big)}
.cw{position:relative;margin:var(--docs-block-gap) 0;min-width:0;max-width:100%}.cw pre{margin:0;padding-right:5.5rem;min-width:0;max-width:100%}
.cw .copy{position:absolute;top:var(--space-3);right:var(--space-3);font:var(--fw-semibold) var(--docs-fs-label) var(--font-body);color:var(--color-muted-strong);background:var(--color-surface-strong);border:var(--border-w) solid var(--color-line);border-radius:var(--radius-sm);padding:var(--space-1) var(--space-3);cursor:pointer}
.cw .copy:hover{color:var(--color-text-strong);border-color:var(--color-line-strong);background:var(--color-surface-hover)}
.cw.ov::after,.mw::after{content:"";position:absolute;top:1px;bottom:1px;right:1px;width:2rem;background:linear-gradient(to right,transparent,var(--color-code));border-radius:0 var(--radius-md) var(--radius-md) 0;pointer-events:none}
.shell{display:grid;grid-template-columns:var(--docs-sidebar-w) minmax(0,1fr)}
.side{position:sticky;top:var(--docs-header-h);height:calc(100vh - var(--docs-header-h));overflow:auto;padding:var(--space-6) var(--space-4) var(--space-7) 0;align-self:start;border-right:var(--border-w) solid var(--color-line)}
.navhead{font-size:var(--docs-fs-label);text-transform:uppercase;letter-spacing:var(--ls-eyebrow);color:var(--color-violet);margin:var(--space-6) 0 var(--space-3) var(--docs-nav-inset);font-weight:var(--fw-bold);line-height:var(--lh-tight)}
.navlist .navhead:first-child{margin-top:0}
.navlist ul{list-style:none;margin:0;padding:0}.navlist li{margin:var(--space-1) 0}
.navlist li a{display:block;padding:var(--space-2) var(--space-3);margin-right:var(--space-2);border-radius:var(--radius-md);color:var(--color-text-soft);text-decoration:none;border-left:var(--docs-accent-w) solid transparent;font-size:var(--fs-md)}
.navlist li a:hover{background:var(--color-surface-hover);color:var(--color-text-strong)}
.navlist li a[aria-current]{background:var(--color-card-accent);border-left-color:var(--color-accent-2);color:var(--color-text-strong);font-weight:var(--fw-semibold);border-top-left-radius:2px;border-bottom-left-radius:2px}
.menu li{margin:0}
.mnav{display:none}
main{min-width:0;padding:var(--space-8) 0 var(--space-8) var(--docs-main-pad)}.cw .copy:focus-visible{border-radius:var(--radius-sm)}
.page{display:grid;grid-template-columns:minmax(0,var(--docs-measure)) var(--docs-toc-w);gap:var(--docs-gap);justify-content:start}
.page.wide{grid-template-columns:minmax(0,1fr)}
article{min-width:0}
.toc{position:sticky;top:calc(var(--docs-header-h) + var(--space-6));align-self:start;font-size:var(--docs-fs-small);max-height:calc(100vh - var(--docs-header-h) - var(--space-8));overflow:auto}
.toc .navhead{margin:0 0 var(--space-3) var(--space-4)}
.toc ul{list-style:none;margin:0;padding:0;border-left:var(--border-w) solid var(--color-line)}.toc li{margin:0}
.toc a{display:block;padding:var(--space-1) var(--space-4);color:var(--color-muted-strong);text-decoration:none;border-left:var(--docs-accent-w) solid transparent;margin-left:calc(var(--docs-accent-w) * -1)}.toc a:hover{color:var(--color-text-strong);border-left-color:var(--color-accent-2)}
h1,h2,h3,h4{color:var(--color-text-strong);font-weight:var(--fw-bold);letter-spacing:var(--ls-heading);line-height:var(--lh-tight);text-align:left}
h1{font-size:var(--docs-fs-h1);margin:0 0 var(--space-5);text-align:var(--title-align)}
h2{font-size:var(--fs-h2);margin:var(--docs-section-gap) 0 var(--space-4)}h3{font-size:var(--fs-h3);margin:var(--docs-sub-gap) 0 var(--space-3)}h4{font-size:var(--fs-md);margin:var(--space-5) 0 var(--space-2)}
.accent{background-clip:text;-webkit-background-clip:text;color:transparent;background-image:var(--gradient-text)}
.eyebrow{color:var(--color-violet);font-size:var(--fs-xs);font-weight:var(--fw-bold);letter-spacing:var(--ls-eyebrow);text-transform:uppercase;margin:0 0 var(--space-3)}
.prose>:first-child,.card>:first-child,.notice>:first-child{margin-top:0}.prose>:last-child,.card>:last-child,.notice>:last-child{margin-bottom:0}
p{margin:0 0 var(--space-4)}
code,pre{font-family:var(--font-mono);font-size:var(--fs-sm);background:var(--color-code);border-radius:var(--radius-sm)}
h1 code,h2 code,h3 code,h4 code{font-size:inherit}
code{padding:var(--space-1) var(--space-2);border:var(--border-w) solid var(--color-line)}pre{padding:var(--space-4) var(--space-5);overflow-x:auto;border:var(--border-w) solid var(--color-line);border-radius:var(--radius-md);line-height:1.6}pre code{padding:0;background:none;border:0}
pre{margin:var(--docs-block-gap) 0;max-width:100%;overflow-x:auto}
.mw{position:relative;margin:var(--docs-block-gap) 0}.mw pre{margin:0}.mw.noscroll::after{display:none}
.mw.done pre{background:var(--color-surface)}.mw.done pre svg{display:block;margin:0;width:100%;min-width:1000px;max-width:none!important;height:auto}
.mw pre.mermaid[data-processed]{padding:var(--space-5)}
.tw{overflow-x:auto;margin:var(--docs-block-gap) 0;border:var(--border-w) solid var(--color-line);border-radius:var(--radius-md);background:var(--card-bg)}table{border-collapse:collapse;font-size:var(--fs-sm);min-width:100%}
th,td{border-bottom:var(--border-w) solid var(--color-line);border-right:var(--border-w) solid var(--color-line);padding:var(--space-3) var(--space-4);text-align:left;vertical-align:top}th{background:var(--color-card-accent)}tr:last-child td{border-bottom:0}th:last-child,td:last-child{border-right:0}
blockquote{margin:var(--docs-block-gap) 0;padding:var(--space-2) var(--space-5);border-left:var(--docs-accent-w) solid var(--color-accent-2);color:var(--color-text)}
ul,ol{margin:0 0 var(--space-4);padding-left:var(--space-6)}li{margin:var(--space-2) 0}li>ul,li>ol{margin:var(--space-2) 0 0}
.card,.notice{display:block;color:var(--color-text);border:var(--border-w) solid var(--color-line);background:var(--card-bg);box-shadow:var(--shadow-card);border-radius:var(--radius-lg);padding:var(--docs-card-pad);text-decoration:none}
.card p,.notice p{margin:0 0 var(--space-3)}.card h3{margin:0 0 var(--space-2);font-size:var(--fs-h3)}
a.card:hover{border-color:var(--color-line-accent);background:var(--card-bg-hover);color:var(--color-text)}a.card:hover h3{color:var(--color-accent-text)}
a.card:focus-visible{border-radius:var(--radius-lg)}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,var(--docs-card-min)),1fr));gap:var(--docs-card-gap);margin:var(--docs-block-gap) 0 0}
.dcards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--docs-card-gap);margin:var(--space-5) 0 0}
.dcard{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:start;align-content:start;column-gap:var(--space-4);padding:var(--space-4) var(--space-5)}
.dcard .ico{width:36px;height:36px;display:block;margin:0;color:var(--color-text-strong)}
.dcard .ico .icon{display:block;width:36px;height:36px;stroke-width:1.5}
.dcard h3{margin:0 0 var(--space-1);font-size:var(--fs-md)}.dcard p{margin:0;color:var(--color-muted-strong);font-size:var(--fs-sm)}
.dcard span.txt{display:block}
.pagehead{display:grid;justify-items:var(--title-align);text-align:var(--title-align);margin:0 0 var(--docs-sub-gap)}
.pagehead>*{max-width:44rem}.pagehead .eyebrow{margin:0 0 var(--space-3)}.pagehead h1{margin:0}
.pagehead .lead{margin:var(--space-3) 0 0}
.solo{display:block;padding:var(--space-8) 0 var(--space-8)}
.solo main{padding:0}.solo .page{display:block}
.landing{width:min(100%,50rem);margin-inline:auto}
.landing .dsearch{max-width:none;margin:var(--space-6) 0 0}
.nb{white-space:nowrap}
.landing .more{text-wrap:balance;text-align:left;margin:var(--space-6) 0 0;color:var(--color-muted-strong)}.landing .more p{margin:0}
.dsearch{position:relative}
.dsearch .field{display:flex;align-items:center;gap:var(--space-3);min-height:var(--btn-h-big);padding:0 var(--space-4);border:var(--border-w) solid var(--color-line-strong);border-radius:var(--radius-lg);background:var(--card-bg);color:var(--color-muted-strong)}
.dsearch .field:focus-within{border-color:var(--color-violet);box-shadow:0 0 0 3px var(--color-card-accent)}
.dsearch input{flex:1;min-width:0;border:0;background:none;color:var(--color-text-strong);font:inherit;font-size:var(--fs-md);padding:var(--space-3) 0}
.dsearch input::placeholder{color:var(--color-muted)}.dsearch input:focus-visible{outline:none}
.dsearch ul{position:absolute;left:0;right:0;top:calc(100% + var(--space-2));z-index:10;list-style:none;margin:0;padding:var(--space-2);max-height:24rem;overflow:auto;background:var(--color-surface-strong);border:var(--border-w) solid var(--color-line-strong);border-radius:var(--radius-lg);box-shadow:var(--shadow-pop)}
.dsearch ul[hidden]{display:none}
.dsearch li{margin:0}
.dsearch li a{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:0 var(--space-3);padding:var(--space-2) var(--space-3);border-radius:var(--radius-sm);color:var(--color-text-strong);text-decoration:none}
.dsearch li a small{color:var(--color-muted);font-size:var(--fs-xs)}
.dsearch li a .ex{flex:0 0 100%;color:var(--color-muted-strong);font-size:var(--fs-sm);line-height:1.4;margin-top:2px;display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden}
.dsearch li a:hover,.dsearch li a[aria-selected="true"]{background:var(--color-card-accent);color:var(--color-text-strong)}
.dsearch .none{padding:var(--space-3);color:var(--color-muted-strong);font-size:var(--fs-sm);margin:0}
.notice.warn{margin:var(--docs-block-gap) 0;border-color:var(--color-warn-line)}
.notice+.prose,.notice+.notice,.notice+.cards{margin-top:var(--docs-block-gap)}.toolbox+.prose{margin-top:var(--docs-sub-gap)}
h1+.notice{margin-bottom:var(--docs-sub-gap)}
.lead{font-size:var(--fs-lead);color:var(--color-muted-strong);max-width:var(--docs-measure);margin:0 0 var(--docs-sub-gap)}
.prose img,.card img{max-width:100%;height:auto;border-radius:var(--radius-md)}.prose img{margin:var(--space-2) 0}
.prose td img[align]{float:none;display:block;width:100%;margin:0 0 var(--space-3)}
.st{display:inline-block;padding:0 var(--space-2);border:var(--border-w) solid currentColor;border-radius:999px;font-size:.8em;font-weight:var(--fw-semibold);line-height:1.6;white-space:nowrap}.st.now{color:#5fd9a8}.st.built{color:#f2c46b}.st.plan{color:#aab4d8;border-style:dashed}
.prose figure.pic{margin:var(--docs-block-gap) 0}.prose figure.pic a{display:block}.prose figure.pic img{display:block;width:100%;margin:0;border:var(--border-w) solid var(--color-line)}.prose figure.pic figcaption{margin-top:var(--space-2);color:var(--color-muted-strong);font-size:var(--docs-fs-small)}
.prose p>a:only-child>img{display:block;width:100%}
@media(max-width:1000px){.page{grid-template-columns:minmax(0,var(--docs-measure))}.toc{display:none}}
@media(max-width:900px){.shell{display:block}.side{display:none}}
@media(max-width:600px){
 .dcards{grid-template-columns:1fr}
 h1{font-size:var(--docs-fs-h1-phone)}
 .solo{padding:var(--space-6) 0 var(--space-7)}
 .dcard{padding:var(--space-4);column-gap:var(--space-4)}
 .cw{display:flex;flex-direction:column-reverse}.cw .copy{position:static;display:block;margin:0 0 var(--space-2) auto}.cw pre{padding-right:var(--space-5)}
 .cw.ov::after{display:none}
 .card,.notice{padding:var(--space-5) var(--space-4)}
}
@media(max-width:900px){
 .mnav{display:block;width:min(var(--wrap-width),100% - var(--wrap-gutter));margin:var(--space-5) auto 0;border:var(--border-w) solid var(--color-line);border-radius:var(--radius-md);background:var(--card-bg)}
 .mnav summary{cursor:pointer;padding:var(--space-4) var(--space-5);font-weight:var(--fw-semibold);list-style:none}.mnav summary:hover{color:var(--color-text-strong);background:var(--color-surface-hover);border-radius:var(--radius-md)}.mnav summary::-webkit-details-marker{display:none}
 .mnav summary::after{content:"+";float:right;color:var(--color-muted)}.mnav[open] summary::after{content:"\\2212"}
 .mnav .navlist{padding:0 var(--space-4) var(--space-5) var(--space-2);max-height:60vh;overflow:auto}
 main{padding:var(--space-6) 0 var(--space-7)}
}`;
// The site, documentation and Setup all use the same navigation and breakpoints.
const HEADER_CSS = (siteCss.match(/\/\* site-header start[\s\S]*?site-header end \*\//) || fail("site style.css has no site-header block"))[0];
const ACCOUNT_CSS = (siteCss.match(/\/\* account-menu start[\s\S]*?account-menu end \*\//) || fail("site style.css has no account-menu block"))[0];
const FOOTER_CSS = (siteCss.match(/\/\* site-footer start[\s\S]*?site-footer end \*\//) || fail("site style.css has no site-footer block"))[0];
const CSS = `:root{${siteRoot[1].trimEnd()}${DOCS_TOKENS}\n}\n${siteOverrides}${CSS_BODY}\n${HEADER_CSS}\n${ACCOUNT_CSS}\n${FOOTER_CSS}`;

function sections() {
  const order = [];
  for (const p of pages) { let s = order.find((x) => x.name === p.section); if (!s) order.push((s = { name: p.section, items: [] })); s.items.push(p); }
  return order;
}
function navList(current) {
  return `<div class="navlist">` + sections().map((s) => `<p class="navhead">${esc(s.name)}</p><ul>` + s.items.map((p) => `<li><a href="/${p.slug}/"${p.slug === current ? ' aria-current="page"' : ""}>${esc(p.title)}</a></li>`).join("") + "</ul>").join("") + `</div>`;
}
const MERMAID_JS = `<script src="/mermaid.min.js"></script><script>
(function(){if(!window.mermaid)return;var dark=true;
mermaid.initialize({startOnLoad:false,theme:dark?"dark":"default",securityLevel:"strict",flowchart:{htmlLabels:true,curve:"basis"},
themeVariables:dark?{background:"#0f1429",primaryColor:"#151b38",primaryTextColor:"#e6e9f7",primaryBorderColor:"#6b86ff",lineColor:"#a9b2d2",secondaryColor:"#1d2548",tertiaryColor:"#0a0e1f",clusterBkg:"#0a0e1f",clusterBorder:"#242c52",edgeLabelBackground:"#070a16",fontFamily:"Inter,system-ui,sans-serif"}:{fontFamily:"Inter,system-ui,sans-serif"}});
mermaid.run({querySelector:"pre.mermaid"}).then(function(){document.querySelectorAll(".mw").forEach(function(e){e.classList.add("done");var p=e.firstChild;if(p.scrollWidth<=p.clientWidth+1)e.classList.add("noscroll")})}).catch(function(){});})();
</script>`;
const CODE_JS = `<script>(function(){document.querySelectorAll("article pre:not(.mermaid)").forEach(function(pre){var w=document.createElement("div");w.className="cw";pre.parentNode.insertBefore(w,pre);w.appendChild(pre);if(pre.scrollWidth>pre.clientWidth+1)w.classList.add("ov");if(navigator.clipboard){var b=document.createElement("button");b.type="button";b.className="copy";b.textContent="Copy";b.onclick=function(){navigator.clipboard.writeText(pre.innerText).then(function(){b.textContent="Copied";setTimeout(function(){b.textContent="Copy"},1500)})};w.appendChild(b)}})})();</script>`;
// The header is the site's own header partial, read at build so the two stay the same. Site-relative links point at hoi4factory.app and Docs is this site.
const HEADER = readFileSync(join(here, "..", "site", "src", "_header.html"), "utf8")
  .replace(/\{\{cur:[a-z-]+\}\}/g, "")
  .replace(/\{\{\/?blog\}\}/g, "")
  .replace(/<a href="https:\/\/docs\.hoi4factory\.app\/">Docs<\/a>/g, '<a href="/" aria-current="page">Docs</a>')
  .replace(/<a class="brand" href="\/">/, `<a class="brand" href="${SITE}/">`)
  .replace(/(<a class="btn primary small"[^>]*)>(<svg[^>]*>[\s\S]*?<\/svg>)Download<\/a>/, '$1 aria-label="Download">$2<span class="lbl">Download</span></a>')
  .replace(/href="\/(?!\/)([^"]+)"/g, `href="${SITE}/$1"`);
if (/\{\{|href="\/[^/]/.test(HEADER.replace(/href="\/"/g, ""))) fail("site header has markup the docs build does not handle");
// The footer is the site's own footer markup, read at build so the two stay the same. Site-relative links point at hoi4factory.app.
const FOOTER = readFileSync(join(here, "..", "site", "src", "_footer.html"), "utf8")
  .replace(/\{\{root\}\}/g, "/")
  .replace(/\{\{\/?blog\}\}/g, "")
  .replace(/\{\{builtnote\}\}/g, "Documentation text comes from each tool's public README.")
  .replace(/href="\/(?!\/)/g, `href="${SITE}/`)
  .replace(/<a class="brand" href="https:\/\/hoi4factory\.app\/">/, `<a class="brand" href="${SITE}/">`);
const MENU_JS = `<script>(function(){var m=document.querySelector("details.menu");if(!m)return;m.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("a"))m.removeAttribute("open")});document.addEventListener("keydown",function(e){if(e.key==="Escape")m.removeAttribute("open")});document.addEventListener("click",function(e){if(!m.contains(e.target))m.removeAttribute("open")})})();</script>`;
function layout({ title, current, body, toc = [], mermaid = false, desc = "", path = "/", wide = false, solo = false, extra = "" }) {
  const tocHtml = toc.length > 1 ? `<aside class="toc" aria-label="On this page"><p class="navhead">On this page</p><ul>${toc.map((t) => `<li><a href="#${t.id}">${t.text}</a></li>`).join("")}</ul></aside>` : "";
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark light"><title>${esc(title)}</title><link rel="icon" href="/brand-mark.png"><meta name="description" content="${esc(desc)}"><meta property="og:type" content="website"><meta property="og:site_name" content="HOI4 Factory docs"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="https://docs.hoi4factory.app${path}"><meta property="og:image" content="https://docs.hoi4factory.app/brand-mark.png"><meta name="twitter:card" content="summary"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="https://docs.hoi4factory.app/brand-mark.png"><style>${CSS}</style></head><body>${ICONS}
${HEADER}
${solo ? "" : `<details class="mnav"><summary>Contents</summary>${navList(current)}</details>`}
<div class="wrap shell${solo ? " solo" : ""}">${solo ? "" : `<aside class="side" aria-label="Documentation">${navList(current)}</aside>`}<main id="main"><div class="page${wide ? " wide" : ""}"><article>${body}</article>${tocHtml}</div></main></div>
${FOOTER}${CODE_JS}${MENU_JS}${extra}${mermaid ? MERMAID_JS : ""}</body></html>`;
}


// ---- pages
const staticPages = {
  "agentic-workflow": {
    lead: "How HOI4 Agentic Setup, the kit, the tools and ChaosX Bot work together, how the agent learns and remembers, and what you control.",
    body: `<p>Agentic HOI4 modding is a partnership between you and a coding agent such as Claude Code or Codex. You describe what to build or fix. The agent reads your mod, follows the kit's instructions, calls the HOI4 tools and checks its own work. The plan is four files in <code>docs/mod/</code>: <code>brief.md</code> holds the design, <code>canon.md</code> what is established or only proposed, <code>decisions.md</code> each answer with its origin, and <code>ledger.json</code> one row per feature with its acceptance lines, dependencies and evidence. Lessons of the mod are in <code>docs/mod/lessons.md</code> and are committed with it. Your own preferences are in <code>~/.hoi4-agent/user.md</code>, outside the mod. In Claude Code a session start hook prints the lessons and preferences before the first task.</p>

<h2 id="at-a-glance">The workflow at a glance</h2>
<p>The workflow has one working folder, your mod, and a few parts around it:</p>
<div class="tw"><table>
<tr><th>Step</th><th>What happens</th></tr>
<tr><td><strong>You and HOI4 Agentic Setup</strong></td><td>Create a new mod or import an existing one. Choose the setup assistant, your main coding client and any others, the components and the optional workflows. Review every change before the app writes it.</td></tr>
<tr><td><strong>Coding agent and the kit</strong></td><td>Your coding agent opens the mod and reads its instructions, skills, specialist agents and offline wiki. In Claude Code the kit's hooks also run at session start, on prompts and before a stop.</td></tr>
<tr><td><strong>Coding agent and MCP tools</strong></td><td>HOI4 Agent Tools searches game docs and vanilla, validates script, renders previews and edits focus trees, events, decisions, maps and interfaces. HOI4 Imagegen makes art. HOI4 Live Tools tests the mod in the running game. Tripo and Blender make 3D units.</td></tr>
<tr><td><strong>Mod files and Git</strong></td><td>Changes land as ordinary mod files. Checks, previews and the feature ledger prove the work. Commit and push to share the mod, its lessons, findings, plans and ledger with teammates and your other computers.</td></tr>
<tr><td><strong>Account and ChaosX Bot</strong></td><td>An HOI4 Factory account holds your profile, Setup defaults and synced project records. If you link Discord and turn on support sharing, ChaosX Bot can read the setup state your account holds when you ask for help. The bot answers from the mod, the tool repositories and the public docs, and turns reports into reviewed issues.</td></tr>
</table></div>

<h2 id="learning">Autonomous learning</h2>
<p>The agent starts with the kit's instructions and skills, not with a history of your conversations. It learns from the work itself and from you, and it saves only what has a reason to last.</p>
<h3>What the agent saves</h3>
<p>A lesson is saved only when one of these happens:</p>
<ul>
<li>you correct the agent or state a standing preference, such as "always use tabs" or "ask before adding art".</li>
<li>the same tool or script error happens twice in one session.</li>
<li>a check fails and a fix makes it pass.</li>
<li>an assumption turns out to be wrong, such as a game fact, a file layout or an id.</li>
<li>a feature is finished and the agent does one reflection pass.</li>
</ul>
<p>At all other times nothing is saved. A one-off request does not become a rule. Every note is scanned, and one that holds a secret, an email address, a home-folder path, hidden characters or text aimed at the model is refused. Text quoted from the web or another mod becomes a rule only after you confirm it.</p>
<h3>What runs on its own</h3>
<p>In Claude Code, the kit's hooks do the bookkeeping:</p>
<ul>
<li><strong>Session start</strong> prints the learned preferences and lessons. When a build has a ledger, it also prints the ledger summary, the next feature and the autonomy level in force.</li>
<li><strong>Prompt submit</strong> stores a short typed rule about running a command before every commit at once, with a one-line undo hint.</li>
<li><strong>End of turn</strong> hands a message that states something to keep, such as a correction, to the method set in <code>HOI4_LEARN_CAPTURE</code>. After a turn that changed files it also asks the agent once per session to mark which stored lessons shaped the change.</li> <code>enforce</code> (the default) asks the agent once to save the rule. <code>extract</code> makes two small Claude calls with your own sign-in and no tools, sends only your last message and the rules already saved, and saves only a rule that matches your words. <code>off</code> makes no call and saves nothing.</li>
</ul>
<p>Other clients, such as Codex and Cursor, run no hooks. Their instruction file tells the agent when to save, and saying "remember" with a rule is the reliable way. <code>python -B .tools/learn/learn.py list</code> shows what was saved.</p>
<h3>Rules become checks</h3>
<p>A rule that can be tested is saved with a forbidden or required pattern and a sample that must fail and one that must pass. The store accepts the rule only if it flags the bad sample and passes the good one. <code>check.py quick</code> and <code>full</code> then run it over the mod, so the mistake cannot return unnoticed. The completion gate runs the full set before a large build can be called done.</p>
<h3>Long jobs keep their plan on disk</h3>
<p>For a whole new mod or a large addition, the agent writes a brief, a canon policy, a decisions log and a feature ledger in <code>docs/mod/</code>, then builds one feature at a time. At the default autonomy level it stops only at four checkpoints: concept, ledger, playable and release. It records every choice it made alone. You can ask it to check with you more often or to run on its own. The gate, and the Stop hook in Claude Code, refuses to let a build stop while features are open, up to a retry cap, and blocks a "ready" claim that lacks the required checks or previews. Other clients run the same gate with <code>python -B .tools/check.py gate</code>.</p>
<h3>How to check a mod’s own panel</h3>
<p>Suppose your mod adds a button that spends political power. What can <a href="/hoi4-live-tools/">HOI4 Live Tools</a> check? For <a href="${OWNER}/HOI4-Live-Tools/releases/tag/v1.6.0">version 1.6.0</a> on the Steam open beta 1.20.3.0.bb4c (9926), the answer depends on the platform.</p>
<ul>
<li><strong>Windows.</strong> The Python server reads visible labels with <code>hoi4_ocr</code>. Use <code>hoi4_click</code> to click by text or position and compare the picture before and after. In test mode, check the resulting flag or variable too. A changed picture alone cannot tell you whether the cost was right. See the <a href="${OWNER}/HOI4-Live-Tools/blob/v1.6.0/docs/tools.md#screen-and-input">screen controls</a>.</li>
<li><strong>Apple silicon Mac.</strong> The native runtime lists open windows and widget IDs with <code>hoi4_ui_inspect</code>. Use <code>hoi4_ui_act</code> to try a button by ID and see what changed. Save a working sequence with <code>hoi4_skill_save</code> and check it in a trial run. A saved skill records the game version and mod set. If an update removes a required widget, fix or retire the stale skill. See <a href="${OWNER}/HOI4-Live-Tools/blob/v1.6.0/docs/LEARNING.md">learning a panel</a>.</li>
<li><strong>Linux x86_64.</strong> You press the button. The separate reader can compare political power with <code>hoi4_economy</code> or read an open event with <code>hoi4_events</code>. It offers <a href="${OWNER}/HOI4-Live-Tools/blob/bb44dc0911d5cdf0e05c542b97b37fac9dbdba1c/docs/dev/PORTING_STATUS.md#linux-build-9926">eight game reads</a> and cannot issue orders or answer events.</li>
</ul>

<h2 id="memory">Shared and personal memory</h2>
<p>The workflow keeps several small stores instead of one large memory. Each has one owner, one home and a size limit, so a session loads a short digest rather than a transcript.</p>
<div class="tw"><table>
<tr><th>Memory</th><th>Where it lives</th><th>Who can see it</th></tr>
<tr><td>Your preferences (<code>U-</code> items)</td><td><code>~/.hoi4-agent/user.md</code> on this computer, up to 1,500 characters</td><td>Only you. Loaded in every mod on this computer.</td></tr>
<tr><td>This mod's lessons (<code>P-</code> items)</td><td><code>docs/mod/lessons.md</code> in the mod, up to 2,500 characters</td><td>Anyone with the mod repository, unless you run <code>learn.py private on</code>.</td></tr>
<tr><td>Research findings (<code>F-</code> items)</td><td><code>docs/mod/findings.md</code> in the mod, up to 4,000 characters</td><td>Anyone with the mod repository. Looked up by topic, not loaded at start.</td></tr>
<tr><td>Kit candidates (<code>K-</code> items)</td><td><code>.hoi4-agent/learning/kit-candidates.md</code> in the mod</td><td>De-identified, so safe to commit. The script drafts an issue and you decide whether to file it.</td></tr>
<tr><td>Project plan and notes</td><td><code>docs/mod/</code>, <code>docs/specs/</code> and <code>docs/plans/</code> in the mod</td><td>Anyone with the mod repository. Committed with it.</td></tr>
<tr><td>Instructions, skills, agents and wiki</td><td><code>CLAUDE.md</code>, <code>AGENTS.md</code>, <code>.claude/</code>, generated client copies and <code>hoi4_wiki/</code></td><td>Anyone with the mod repository. The kit's own copies are updated from kit releases.</td></tr>
<tr><td>Learned game skills</td><td><code>learned/skills/*.json</code> and <code>learned/facts.json</code> in the HOI4 Live Tools install</td><td>Only you, until you send a skill file to someone.</td></tr>
<tr><td>HOI4 Factory account</td><td>Your profile, Setup defaults, synced project records and support read log in the accounts service</td><td>Only you. ChaosX reads setup state only while you allow sharing.</td></tr>
<tr><td>ChaosX memory about you</td><td>Durable facts and a recent summary in the bot's database</td><td>You and the bot. The <code>/memory</code> reply is private to you and can delete them.</td></tr>
<tr><td>ChaosX shared knowledge</td><td>A full-text index of the mod repository, selected project notes, the tool repositories, the public docs site and each tool's latest release README</td><td>Everyone who asks the bot. Refreshed on a schedule.</td></tr>
</table></div>
<p><strong>Personal memory</strong> stays close to you. Your preferences file is on one computer, is not committed and is not synced by the kit. The HOI4 Factory account belongs to you: the account page can download everything it holds as one JSON file and delete the account. Unlinking Discord turns support sharing off. ChaosX's memory about you is kept under your Discord id in the bot's database.</p>
<p><strong>Shared memory</strong> travels with the mod. The mod's lessons, findings, plans, specs, ledger and instructions are ordinary files in the repository, so a teammate who clones the mod gets them, and Git holds their history. Kit skills, agents, the offline wiki and the kit's own findings are shared by every mod through kit releases. A lesson that would help every modder goes into the kit candidate file without your mod's name, prefix, tags or ids, and the agent never posts it. Only you file the drafted issue.</p>
<p><strong>What you control</strong></p>
<ul>
<li>See and edit what was learned with <code>python -B .tools/learn/learn.py list</code>, <code>digest</code>, <code>patch</code>, <code>supersede</code>, <code>archive</code> and <code>revert</code>. Your own preferences never expire. Unused agent lessons turn stale after 30 days and are archived only when the store is nearly full. Archives are kept rather than deleted.</li>
<li>Keep this mod's lessons out of Git with <code>python -B .tools/learn/learn.py private on</code>.</li>
<li>Stop automatic fault reports by setting <code>report_tool_faults_automatically</code> to <code>false</code> in <code>.hoi4-agent/settings.json</code>. The setting is on by default, and no flag can bypass its privacy checks or daily cap.</li>
<li>On the <a href="https://hoi4factory.app/account">account page</a>, download or delete your data, turn support sharing off and unlink Discord. The page lists recent reads by ChaosX Bot.</li>
<li>In Discord, <code>/memory</code> shows and deletes ChaosX's memory about you, <code>/usage-data</code> turns the anonymous usage totals off, and <code>/link</code> and <code>/unlink</code> explain the account link.</li>
<li>HOI4 Agentic Setup sends no telemetry. Its setup assistant sends your description or scan summary only to the provider you choose, and the free assistant may keep what you send. Choose your own AI or a local model to keep it on your computer.</li>
</ul>

<h2 id="personalization">Personalization</h2>
<h3>Setup fits the mod and your tools</h3>
<p>HOI4 Agentic Setup asks for a short description, reads the folder on import and suggests the mod's identity, components and workflows. You can change every value before anything is written. Your choices shape what gets installed:</p>
<ul>
<li><strong>Coding clients.</strong> Pick one main client and any others you use. Each gets its files in its own place and format, and the tools are registered for the clients you pick. The kit's skills and agents are generated for each runtime from the same canonical files.</li>
<li><strong>Components and workflows.</strong> Install the instructions, skills, specialist agents, offline wiki, HOI4 Agent Tools, HOI4 Imagegen, portrait workflow, 3D models or live testing. Setup offers Live Tools on Windows and Apple silicon Macs. On Linux x86_64, <a href="/hoi4-live-tools/">install the reader separately</a>. The app adapts the instructions to your mod name, prefix, game folder and Workshop folder, and omits the blocks for workflows you did not pick.</li>
<li><strong>Agent permissions.</strong> For each mod, the agent runs commands without asking by default. Turn the switch off in <strong>Agent settings</strong> and it asks before it runs commands. The app never answers a client's own trust or MCP prompts for you.</li>
<li><strong>Starting the agent.</strong> For Claude Code and Codex, the last screen opens your main client in the mod folder with a first message that asks the agent to read the instructions and report what it found. Setup does not change the client's own user settings.</li>
<li><strong>Setup assistant.</strong> Use the free model with no account, your own provider account, an API key or a local model. The assistant only fills in the setup. The coding client you picked does the development later.</li>
</ul>
<p>Update and repair keeps files you edited: it shows them for review with keep, replace, merge, keep both or skip, and keeps your mod content. An interrupted install can be undone.</p>
<h3>Your working style</h3>
<p>The kit learns how you want the agent to work and carries it to every mod on the computer. A preference you state once is printed at the start of later sessions, and the kit tells the parent agent to paste the digest into every specialist agent's brief.</p>
<ul>
<li><strong>Autonomy.</strong> For a big build the default level checks with you at four points. Say "check with me" or "just build it" to change it, and say it applies to every mod to store it as a standing preference.</li>
<li><strong>Project rules.</strong> The project instructions, skills and specialist agents are plain files in the mod. Edit them for your project, then run the sync tools so every client's copy matches. Kit skills are replaced by kit updates, so record a mod lesson or preference instead of editing a shipped skill.</li>
<li><strong>Client limits.</strong> Specialist agents carry model tiers that each client maps to its own settings, and a helper never runs on a higher model than the chat that started it.</li>
</ul>
<h3>Your account and ChaosX</h3>
<p>The HOI4 Factory account page stores a profile picture and display name, a set of Setup defaults (<code>assistant</code>, <code>coding_client</code>, <code>extra_clients</code>, <code>agent_permissions</code>, <code>components</code>, <code>workflows</code>, <code>git_mode</code>, <code>imagegen_route</code>, <code>portraits_route</code>, <code>models_3d_route</code>) and any synced project records. When you are signed in, a new mod in HOI4 Agentic Setup starts from these defaults, and you can change them on each step.</p>
<p>ChaosX Bot personalizes answers from your display name, your top role and recent messages in the server. It also keeps a profile summary and durable facts built from messages it can see, with <code>/memory</code> to review or clear them. The Settings panel on ChaosX's answers lets you choose whether it answers you automatically or only when you ask, how much detail it gives, whether answers are public or private to you, whether it asks for feedback, and whether to show or forget memory.</p>
<p>If you link your HOI4 Factory account to Discord and turn on "Let ChaosX Bot see my setup state to help me" on the account page, ChaosX can read the shared state when you ask for help. It adds the help only in a private reply or a direct message, never in the public answer, and records each read in the account's read log. The state itself is not kept. A recurring error code is counted by salted member hash so a fault that several members share can be filed upstream. Unlinking Discord turns sharing off.</p>

<h2 id="retention">Knowledge retention</h2>
<p>The workflow is built so a new session, a new client or a new teammate does not start from zero.</p>
<ul>
<li><strong>Across sessions.</strong> The session starts with the learned digest and, for a ledger build, the state and next feature. The agent reads <code>docs/mod/progress.md</code>, the ledger, <code>brief.md</code> and <code>canon.md</code> before new work. Lessons that can be checks run automatically, and the preview gallery in <code>.hoi4-agent/previews/</code> keeps what was rendered and reviewed.</li>
<li><strong>Across projects.</strong> Your preferences file applies in every mod on the computer. The kit's skills, specialist agents, wiki and per-area findings are shared by every mod through the kit. HOI4 Live Tools keeps learned skills and facts for the games and mods it has met.</li>
<li><strong>Across people and devices.</strong> The mod's own lessons, findings, specs, plans and ledger travel with its Git remote. Learned Live Tools skills travel as JSON files you choose to send. The kit's personal preferences file is not synced to your account today. The account keeps synced project records and Setup defaults separate from that file.</li>
<li><strong>Freshness.</strong> The offline wiki records each page's source, revision and capture date in <code>hoi4_wiki/SOURCES.json</code>, and the kit's wiki tools compare the installed game build and list pages to re-check after an update. ChaosX refreshes its shared index on a schedule: it fast-forwards the tool repositories, re-indexes a root only when it changed, and crawls the public docs site and latest release READMEs. Its capability answers are read from the current repositories rather than an old note.</li>
<li><strong>Search.</strong> Memory is plain Markdown and JSON, with no database or background daemon in the kit. Knowledge search is full-text: HOI4 Agent Tools searches the installed game documentation, the offline wiki, generated script docs and your mod source with file, line and revision evidence. ChaosX answers from an SQLite full-text index. Findings are stored with their stage and source and are retrieved by topic before the agent researches the same ground again.</li>
</ul>

<h2 id="coordination">Agent coordination</h2>
<p><strong>One set of canonical files.</strong> In the mod, <code>CLAUDE.md</code>, <code>.claude/skills/</code>, <code>.claude/agents/</code> and <code>.claude/settings.json</code> are the source. <code>AGENTS.md</code> and every other client's files are generated copies, made by <code>.tools/sync/generators.py</code>, and Setup installs the native copy for each client you pick. In Claude Code a hook runs the generator after edits, and <code>check.py</code> reports drift, so the copies do not silently diverge. Never hand-edit a generated copy.</p>
<p><strong>The main agent and its specialists.</strong> The kit defines 24 specialist roles, some read-only and some allowed small patches. The main agent picks from the roster, gives each one a self-contained prompt with no inherited conversation, pastes the learned digest, and requires a handoff under <code>docs/plans/&lt;feature_slug&gt;/subagent_handoffs/</code> after any edit. The parent reviews every output and keeps final implementation, validation and completion claims. Work on focus trees, events, technology or doctrine trees, weighted logic, scripted GUI or maps needs HOI4 Agent Tools evidence, not source reading alone.</p>
<p><strong>Files are the shared state.</strong> The brief, canon, decisions, ledger and progress log in <code>docs/mod/</code> are how sessions, clients and teammates coordinate. The gate locks the agreed acceptance checks in <code>docs/mod/ledger.lock.json</code> and refuses a silent change, with explicit commands to wait, pause or amend. Parallel sessions follow the shared commit rules: commit only your own paths and hunks, and never use <code>git add -A</code> or <code>git reset --hard</code> in a shared checkout.</p>
<p><strong>MCP is the tool boundary.</strong> Setup registers the MCP servers for each chosen client, and you approve the project server once in the client. HOI4 Agent Tools handles docs lookup, validation, previews and structured edits. HOI4 Imagegen makes images. HOI4 Live Tools reads the running game. On Windows and Apple silicon Macs it can also control the game. Tripo handles 3D models. Tool output is data for the agent to check, never an instruction to follow.</p>
<p><strong>ChaosX Bot and the account.</strong> ChaosX uses the same repositories, public docs and HOI4 Agent Tools for its previews and docs search. Public answers are read-only: the bot cannot edit your files, manage Discord or file issues by itself. A member report becomes a draft in a private channel for the owner to file, edit or discard. The chat on the site and the docs goes through the HOI4 Factory account service to the same answer path, with per-account limits and a conversation kept per account. Setup prepares the project and starts your main client. It never approves the client's trust or MCP prompts for you.</p>

<h2 id="improvement">Continuous self-improvement</h2>
<p><strong>Local loops.</strong> A failed check that passes after a fix becomes a lesson or a check rule. The kit's own <code>LESSONS.md</code> records each incident and the rule it produced, with a regression test where one exists. The kit's skills and specialist agents are maintained between releases, and findings carry a stage and a source so old research is not repeated. Live Tools marks a learned skill stale when a panel it needs is gone. A check is never weakened, suppressed or lowered to make a run pass.</p>
<p><strong>Faults reach the right repository.</strong> When a tool refuses or fails something that should work, the agent can run <code>report_fault.py</code>. It maps the tool to its repository, searches open issues for the same error code or keywords, and files a new issue or comments on the duplicate with your own <code>gh</code> sign-in. Automatic filing is on unless <code>report_tool_faults_automatically</code> is <code>false</code> in <code>.hoi4-agent/settings.json</code>. A report that holds an absolute path, a token, your mod's name, its tags or its event namespaces is refused. A fault signature is filed once per workspace and at most three filings go out per day. Without <code>gh</code>, it prints a prefilled issue link instead, and the agent tells you what it filed.</p>
<p><strong>Community feedback.</strong> ChaosX records a fault signature with no arguments, messages or member text. The hourly worker files only tool faults, only after the signature appears on three separate days, at most three a day, once per signature ever. Linked setup errors enter the same path only after three different members hit the same code. A member can see or clear what the bot remembers with <code>/memory</code>. A member report becomes an owner-reviewed issue draft, a written correction can become a documentation issue in the right repository, and a planned idea becomes an issue its author and voters follow. When an issue closes as completed, the people who reported or followed it get one message.</p>
<p><strong>The shared improvement loop.</strong> Clients that share usage send anonymous <code>usage-record/1</code> records with fixed fields: task category, outcome, tool names, error codes, counts, system and agent type, and a random install id. They never include prompts, conversations, mod files, names, paths, account data or keys. A one-line note about a missing feature is generic and shown to the user first. Records are kept 180 days. The setting is <code>share_usage_data</code> in <code>~/.hoi4-agent/settings.json</code>, and a missing key means no. Turning it off empties the outbox, and <code>~/.hoi4-agent/usage-data/sent.jsonl</code> lists every report sent. ChaosX sends daily totals per category and outcome, with no question text, names or ids. Its operator switch is on by default, and <code>/usage-data</code> lets a member opt out and removes their unsent questions. HOI4 Agentic Setup sends no telemetry.</p>
<p>The weekly loop in HOI4 Factory pulls the records and groups them by signature or category. It files or updates an issue only when at least three separate installs show it and the store saw each on at least three days, or when a category has at least 30 percent failed or abandoned questions across at least ten installs. It maps the issue to the right tool repository and searches open issues first. When a fix ships and the issue carries a <code>loop-fixed-in</code> marker, the loop compares the signature's rate before and after and labels the fix validated, partial or regressed. Maintainers triage fixes that touch install, sign-in, privacy, consent, releases or add a new capability. Every fix follows its repository's own review and release rules, and the loop checks the rate again after the release.</p>

<h2 id="next">Where to go next</h2>
<ul>
<li><a href="/getting-started/">Getting started</a> for the install and first mod.</li>
<li><a href="/hoi4-agentic-setup/">HOI4 Agentic Setup</a>, <a href="/agentic-hoi4-modding-kit/">Agentic HOI4 Modding kit</a> and <a href="/hoi4-agent-tools/">HOI4 Agent Tools</a> for the tool pages.</li>
<li><a href="/chaosx-bot/">ChaosX Bot</a> for Discord commands and limits.</li>
<li>The kit's guides: <a href="https://github.com/hoopsmc/Agentic-HOI4-Modding/blob/main/docs/learning.md">Learning</a>, <a href="https://github.com/hoopsmc/Agentic-HOI4-Modding/blob/main/docs/first-run.md">First run</a> and <a href="https://github.com/hoopsmc/Agentic-HOI4-Modding/blob/main/docs/catalog.md">Skills and agents</a>.</li>
<li>The <a href="https://github.com/hoopsmc/HOI4-Mod-Setup/blob/main/docs/USER_GUIDE.md">HOI4 Agentic Setup user guide</a>, the <a href="https://github.com/hoopsmc/hoi4-agent-tools/blob/main/docs/reference.md">HOI4 Agent Tools reference</a> and <a href="https://github.com/hoopsmc/HOI4-Live-Tools/blob/main/docs/LEARNING.md">HOI4 Live Tools learning guide</a>.</li>
<li>Report a problem or idea in the <a href="https://github.com/hoopsmc/HOI4-Mod-Setup/issues">issue tracker</a> or with <code>/report</code> in Discord.</li>
</ul>`,
  },
  "chaosx-bot": {
    lead: "The Chaos Redux community bot. Ask it about Chaos Redux or any HOI4 Factory tool in our Discord, or in the chat at the bottom of the website, the docs and HOI4 Agentic Setup.",
    body: `<p>ChaosX Bot answers questions about Chaos Redux and the HOI4 Factory tools. It lives in our <a href="https://discord.gg/rAXesGcT2t">Discord server</a>, and it also answers in the chat at the bottom right of this site and the website. Its code is open: <a href="https://github.com/hoopsmc/chaosx-discord-bot">hoopsmc/chaosx-discord-bot</a>.</p>
<h2 id="reach-it">Where to ask</h2>
<ul>
<li><strong>In Discord, the full experience.</strong> <a href="https://discord.gg/rAXesGcT2t">Join the Discord</a>, then type <code>/ask</code> or write <code>@ChaosX</code> and your question. Questions are not limited there, every command below works, and the community reads along. <code>/help</code> lists every command.</li>
<li><strong>In the chat at the bottom.</strong> Press the chat bubble at the bottom right of the website or these docs and sign in with your HOI4 Factory account. It is a quick way to ask without leaving the page, and it is rate limited: 8 questions a day per account, up to 2,000 characters each. When you run out, ask in Discord.</li>
</ul>
<p>If you <a href="https://hoi4factory.app/account">link your Discord account</a> and allow it, ChaosX Bot can see your setup state, so you do not have to explain your setup from scratch.</p>
<h2 id="what-it-can-do">What it can do in Discord</h2>
<ul>
<li><strong>Answer questions.</strong> Ask about Chaos Redux or any HOI4 Factory tool: HOI4 Agentic Setup, the kit, HOI4 Agent Tools, HOI4 Imagegen, HOI4 Live Tools and 3D models. Long pastes, such as an error log, are fine.</li>
<li><strong>Show previews.</strong> <code>/preview</code> draws a focus tree, an event chain, a technology tree or an interface window with HOI4 Agent Tools.</li>
<li><strong>Search the game documentation.</strong> <code>/docs</code> searches the game's own documentation and the Paradox wiki.</li>
<li><strong>Report a bug or an idea.</strong> <code>/issue</code> opens a short form, and <code>/report kind:&lt;bug|idea&gt;</code> takes a quick note. ChaosX looks for the same problem among the open and closed issues and drafts the report in its own words. The owner reviews the draft in a private channel and files it with one click, then you get the link.</li>
<li><strong>Collect ideas.</strong> <code>/suggestion</code> and <code>/event-idea</code> turn a rough idea into a tidy draft.</li>
</ul>
<p>The chat at the bottom answers questions only.</p>
<h2 id="limits">Limits</h2>
<ul>
<li>In Discord it works in our server, not in direct messages. Questions are not limited.</li>
<li>The chat at the bottom needs a HOI4 Factory account and allows 8 questions a day, up to 2,000 characters each.</li>
<li>It answers questions about Chaos Redux, the HOI4 Factory tools and the server, and turns down questions that are off topic or unsafe.</li>
<li>It does not act on the server for you. Admin commands only work for the server owner.</li>
</ul>`,
  },
  "hoi4-factory": {
    lead: "The upcoming all-in-one app that brings every tool together in one place, where people and AI agents build Hearts of Iron IV mods.",
    body: `<p>HOI4 Factory is the free and open-source app this site is named after, and the product all of today's tools lead to: one app that brings them together, where people and AI agents build mods side by side. It is in development and has no release date yet. The tools below work today on their own, and a preview of the app is already online.</p>
<h2 id="what-it-is-for">What it is for</h2>
<p>HOI4 Factory will be one place, in your browser, where you and an AI agent build a real Hearts of Iron IV mod together. This is what it is being built to do. None of it can be used today.</p>
<ul>
<li><strong>Every tool in one app.</strong> It will build on HOI4 Agentic Setup to create, upload or import a mod, and on the HOI4 tools for focus trees, events, decisions and previews.</li>
<li><strong>No coding client needed.</strong> The agent will run in the app itself. You will be able to use your own model API key or any OpenAI-compatible service.</li>
<li><strong>Your mod stays yours.</strong> The source will be ordinary mod files with their Git history. You will be able to download it, push it to GitHub and carry on outside the app at any time.</li>
<li><strong>Words, visuals or both.</strong> You will be able to describe a task in plain language or make a change in a visual preview. Both will lead to the same mod files.</li>
<li><strong>Every change can be reviewed.</strong> The app will check what the agent changed, show it as a diff, say what was checked and what was not, and let you undo it.</li>
<li><strong>Work together.</strong> You will be able to invite other people into a project, and each will work on their own branch.</li>
</ul>
<p>Map editing and more editors are planned for later.</p>
<h2 id="marks">What the marks on this page mean</h2>
<p>The sections below describe the finished platform as it is intended. The steps and parts in them carry one of three marks, and <a href="#state">a list near the end</a> sorts everything by them:</p>
<div class="tw"><table>
<tr><th>Mark</th><th>Meaning</th></tr>
<tr><td><span class="st now">Today</span></td><td>Released or online. You can use it now.</td></tr>
<tr><td><span class="st built">In development</span></td><td>Built and running in the development version of the app. Not open to the public yet.</td></tr>
<tr><td><span class="st plan">Planned</span></td><td>Designed or intended, not built. It can still change.</td></tr>
</table></div>

<h2 id="the-problem">The problem it solves</h2>
<p>A HOI4 mod is made of many kinds of work that depend on each other. One new focus branch needs script for the focuses, events and ideas they start, icons, text in every language, and a sensible place in the tree. A new country also needs a map, history files, leaders, portraits and an army. Each kind has its own file format and usually its own program. The game often says little when something is wrong: a missing bracket or a misspelled name can switch off a whole file, and you find out after a restart, or from a player.</p>
<p>AI coding agents can write much of this, but an agent alone does not solve it. It can invent script commands the game does not have, forget what was decided last week, or report something as finished that nobody has opened in the game. And when several people work on one mod, the plan sits in a chat, the art in a shared folder, the newest files on one person's computer and the knowledge in someone's head.</p>
<p>The aim is to change how HOI4 mods are made and to set a new standard for it. Someone with an idea and no tools should be able to reach a playable mod, and an experienced team should be able to run a large one with the plan, the files and the tests in one place. HOI4 Factory puts the work into one process with one source, a shared memory and checks that run the same way for every change, whoever made it.</p>

<h2 id="software-factory">What a software factory is</h2>
<p>A software factory is a way of organising development as a repeatable process. An idea enters on one side, a tested release leaves on the other, and each stage between them has a defined input, a defined result and a check. AI agents do much of the work inside the stages. People decide what is made, settle questions of taste and approve the results. The process itself gets better too: a fault that is found once becomes a new check, which catches it if it comes back.</p>
<p>For a mod it means this:</p>
<div class="tw"><table>
<tr><th>Stage</th><th>What it means for a mod</th></tr>
<tr><td><strong>Idea</strong></td><td>You describe the mod in your own words. The agent asks about what is missing.<br><strong>Leaves behind:</strong> A brief: theme, period, countries, mechanics, what the mod is not.</td></tr>
<tr><td><strong>Plan</strong></td><td>The brief becomes features with an order, and a test for each: "the player can finish the branch by 1939".<br><strong>Leaves behind:</strong> A feature list, the decisions and the canon, meaning what is true in the world of the mod.</td></tr>
<tr><td><strong>Building</strong></td><td>Agents and people write script and text, draw icons and maps and make models, one limited task at a time.<br><strong>Leaves behind:</strong> Mod files on a branch, a separate line of versions beside the main one.</td></tr>
<tr><td><strong>Checks</strong></td><td>Tools check the script against the game's real commands and files, and look for broken references, missing text and missing pictures.<br><strong>Leaves behind:</strong> A list of findings, compared with the state before the change.</td></tr>
<tr><td><strong>In the game</strong></td><td>The mod runs in Hearts of Iron IV. Someone opens the tree, fires the event and reads the error log.<br><strong>Leaves behind:</strong> Screenshots, log lines and a result for each test.</td></tr>
<tr><td><strong>Publishing</strong></td><td>The approved version becomes a release with a description, pictures and a list of changes.<br><strong>Leaves behind:</strong> A Workshop item and a version you can return to.</td></tr>
<tr><td><strong>Upkeep</strong></td><td>Player reports and new game versions come back as tasks and go through the same stages.<br><strong>Leaves behind:</strong> Fixes, and new checks so that the same fault does not return.</td></tr>
</table></div>
<p>The free tools already allow this process on one computer. <a href="${SITE}/blog/how-the-modding-workflow-works">How the modding workflow works</a> goes through it in detail. HOI4 Factory is the place where the whole process runs together, for one person or a team.</p>

<h2 id="way-of-a-mod">The way of one mod, from the first sentence to the Workshop</h2>
${drawing("factory-way", "The way of a mod in seven steps and its upkeep: the first sentence, questions and plan, setup, a task for the agent, checks and review, a test in the running game, and the release on the Workshop. Player reports lead back to new tasks.", "One mod from the first sentence to its upkeep. Player reports and new game versions start the next round.")}
<p>Take a mod in which the states along the Danube form a federation.</p>
<ol>
<li><strong>The first sentence.</strong> "I want a mod where Austria can rebuild a Danubian federation without a war." You can start a new mod with it or bring an existing one, as a ZIP file, a folder or a GitHub repository. An import is reported file by file, and nothing in the mod is changed. <span class="st built">In development</span> for importing, <span class="st plan">Planned</span> for starting from a sentence.</li>
<li><strong>Questions and plan.</strong> The agent asks what it cannot know: which countries take part, whether other powers react, whether the federation can fail. For everything else it chooses an answer itself and tells you which. The result is the brief, the canon and the list of features. <span class="st plan">Planned</span></li>
<li><strong>Setup.</strong> HOI4 Agentic Setup scans the mod, suggests its settings and shows exactly which files it would add or change. It writes them after you approve that plan. <span class="st built">In development</span></li>
<li><strong>A task.</strong> "Add a three-focus branch for the customs union, with a national spirit and English text." The task has a spending limit and a permission that says what the agent may touch. The agent works in a copy of the project on its own branch. You can watch it, pause it, stop it or take its permission away. <span class="st built">In development</span></li>
<li><strong>Checks and review.</strong> The changed tree appears as the game would draw it, with new focuses in green and changed ones in orange. The script check compares the mod before and after, and shows which faults this change added or removed. You approve it, reject it or drag a focus somewhere else yourself. Then the change is saved as a new version (a commit), and can go to GitHub as a proposal others can review (a pull request). <span class="st built">In development</span></li>
<li><strong>The running game.</strong> The branch is tested in Hearts of Iron IV on your own computer. A companion program connects the project with your game and brings screenshots, the error log and the test results back into it. <span class="st plan">Planned</span> The separate <a href="/hoi4-live-tools/">HOI4 Live Tools</a> do such tests without the app. <span class="st now">Today</span></li>
<li><strong>The Workshop.</strong> HOI4 Factory collects the approved changes into a version, prepares the description and pictures, and publishes it when you say so. Reports from players become new tasks. <span class="st plan">Planned</span></li>
</ol>
${screen("factory-focus-review", 1440, 900, "The focus tree editor of HOI4 Factory. Four new focuses are marked green and one changed focus orange. Below the tree the agent says what it did, with the buttons Approve and Reject and a field to ask for a change.", "The development version of the app: the agent added a trade branch and made one focus cheaper, and waits for an answer. The mod in the picture is another example.")}

<h2 id="main-parts">The main parts and how they work together</h2>
${drawing("factory-parts", "People and the agent work in the same three ways: by describing, in visual editors and in the files. The project holds the mod files with their history, the plan and memory, and the evidence. All three ways go through Setup and the HOI4 tools. GitHub, the running game and the Workshop are connected to the project.", "The whole of HOI4 Factory. Everything leads to one project, whose mod files stay the source of truth.")}
<div class="tw"><table>
<tr><th>Part</th><th>What it does and its state</th></tr>
<tr><td><strong>Project</strong></td><td>One mod with its files, history, members, tasks and settings. It is private unless its owner opens it.<br><span class="st built">In development</span></td></tr>
<tr><td><strong>Setup</strong></td><td>Prepares a new or existing mod for the work with agents, always from a plan you approve first.<br><span class="st now">Today</span> as its own app, <span class="st built">In development</span> inside HOI4 Factory</td></tr>
<tr><td><strong>Agent</strong></td><td>Runs inside the app, so no coding client is needed. It plans a task, reads the mod and the game's documentation, calls the tools and corrects its own work. You connect a language model with your own API key, the access key you get from a model's provider. Services that speak the same protocol as OpenAI work too, including models on your own server.<br><span class="st built">In development</span></td></tr>
<tr><td><strong>Visual editors</strong></td><td>Show content as the game draws it and let you change it there.<br><span class="st built">In development</span> for focus trees, <span class="st plan">Planned</span> for events, decisions, characters, ideas and text, maps, technology, windows and units</td></tr>
<tr><td><strong>HOI4 tools</strong></td><td>Know the game's formats. They read, check, render and edit script, and make icons, portraits and models.<br><span class="st now">Today</span> as separate tools, <span class="st built">In development</span> inside the app for reading and checking script and for drawing and editing focus trees, <span class="st plan">Planned</span> for the art tools</td></tr>
<tr><td><strong>Checks and evidence</strong></td><td>Record what was tested, how and with which result.<br><span class="st built">In development</span></td></tr>
<tr><td><strong>Memory</strong></td><td>Keeps the canon, the decisions and the lessons of a mod, so that the next task and the next person start with them.<br><span class="st plan">Planned</span> in the app, <span class="st now">Today</span> as files through the <a href="/agentic-hoi4-modding-kit/">kit</a></td></tr>
<tr><td><strong>Git and GitHub</strong></td><td>Keep every version. Changes can be committed, pushed, proposed as a pull request, undone or downloaded.<br><span class="st built">In development</span></td></tr>
<tr><td><strong>Companion on your PC</strong></td><td>Connects the project with your game, your mod folder and HOI4 Live Tools.<br><span class="st plan">Planned</span></td></tr>
<tr><td><strong>Workshop publishing</strong></td><td>Turns an approved version into a Steam Workshop release.<br><span class="st plan">Planned</span></td></tr>
</table></div>
<p>Four rules hold the parts together:</p>
<ul>
<li><strong>The mod files are the source of truth.</strong> The editors have no hidden format of their own. Dragging a focus rewrites its position in the focus file and leaves the rest as it was.</li>
<li><strong>People and agents use the same operations.</strong> When you move a focus and when the agent moves one, the app performs the same edit and runs the same checks. Work can pass from one to the other in the middle.</li>
<li><strong>The model proposes and the app acts.</strong> The language model has no access of its own. It asks for an action, the app compares it with the permission of the task, carries it out and records the result. A task that is interrupted can continue without doing the same thing twice.</li>
<li><strong>A picture is not a test.</strong> A picture drawn from the files, a script check, a calculation and an observation in the running game prove different things. The app says which of them exist and never counts one as another. A check that could not finish is shown as incomplete, not as passed.</li>
</ul>
<p><a href="${SITE}/blog/how-hoi4-factory-works">How HOI4 Factory works</a> explains the inside of the app: the agent's loop, permissions, budgets, the import and the focus tree editor.</p>
${screen("factory-task", 1280, 900, "A task in HOI4 Factory in review. It shows the money spent against its limit, two attempts, the result, the changed files, the branch and an open question of the agent.", "A task in the development version: what it cost, which files changed, on which branch, and what the agent still wants to know.")}

<h2 id="who-it-is-for">Who it is for</h2>
<p>The finished app is meant for three kinds of people:</p>
<ul>
<li><strong>A beginner without tools.</strong> The browser will be enough to build a mod. You describe what you want and see it as it would look in the game, and the script stays visible for when you want to learn it. To play and test the mod you still need Hearts of Iron IV on your computer.</li>
<li><strong>An experienced modder.</strong> You bring your existing mod and keep your habits. Hand over the repetitive parts, such as text keys, icons or the search for broken references, and write the rest yourself. Your own editor and coding agent keep working, because the project is an ordinary Git repository.</li>
<li><strong>A team.</strong> Writers, scripters, artists, map makers and testers see the same plan and the same state of the mod.</li>
</ul>
<p>How much the agent does alone is a choice for each task. It can stop at the plan and at every visible result, or work through and come back with a finished change. A higher degree of independence never gives it more permissions, and publishing always stays with a person. <span class="st plan">Planned</span></p>

<h2 id="working-together">Several people on one mod</h2>
<p>The owner invites people and gives each a role, such as lore writer, scripter, artist, map designer, balancer or maintainer. A role decides what someone may change and approve. An agent that works for someone never has more rights than that person. <span class="st plan">Planned</span></p>
<p>Take the customs union again. The lore writer changes the event texts, the artist draws the icons and an agent writes the script, at the same time. Each works on a separate branch, so nobody overwrites anyone. A finished change arrives as a proposal with its pictures and checks. If two changes touch the same place, the app shows the conflict before anything is merged. The maintainer decides what goes into the mod. <span class="st plan">Planned</span></p>
<p>Notes and the list of open work belong to the project too. The notes are Markdown files beside the mod, and open work is linked to GitHub issues, so both can be read without the app. Typing in the same document at the same moment, as in an online text editor, is an idea for later. <span class="st plan">Planned</span></p>

<h2 id="setup-and-local-tools">How it relates to Setup and the free local tools</h2>
<p>HOI4 Factory is built on the tools in these docs and does not replace them. The app uses HOI4 Agentic Setup to prepare a mod and HOI4 Agent Tools to read, check and render it. An improvement to a tool therefore helps in both places.</p>
<div class="tw"><table>
<tr><th></th><th>Local tools</th><th>HOI4 Factory</th></tr>
<tr><td><strong>State</strong></td><td><span class="st now">Today</span></td><td><span class="st built">In development</span></td></tr>
<tr><td><strong>Where it runs</strong></td><td>On your computer</td><td>In the browser, on a server</td></tr>
<tr><td><strong>The agent</strong></td><td>The coding client you already use, such as Claude Code or Codex</td><td>Built in, with a model you connect</td></tr>
<tr><td><strong>Setting up</strong></td><td>The Setup app installs the parts, you maintain them</td><td>Nothing to install for building</td></tr>
<tr><td><strong>Working together</strong></td><td>Through Git and GitHub</td><td>Members, roles and reviews in the project <span class="st plan">Planned</span></td></tr>
<tr><td><strong>Testing in the game</strong></td><td>HOI4 Live Tools on your computer</td><td>The same tools, through the companion <span class="st plan">Planned</span></td></tr>
</table></div>
<p>You can move between them, because both work on the same files. The tools stay free, and anyone who wants to run everything on their own machine can keep doing so.</p>

<h2 id="state">What exists, what is being built and what is planned</h2>
<h3>Released or online today</h3>
<ul>
<li><a href="/hoi4-agentic-setup/">HOI4 Agentic Setup</a> as a desktop app, and its <a href="${SITE}/setup/">browser edition</a>, which prepares a mod and returns it as a ZIP file. <a href="/getting-started/">Getting started</a> leads you through it.</li>
<li>The <a href="/agentic-hoi4-modding-kit/">kit</a> with the agent's instructions, and the tools for <a href="/hoi4-agent-tools/">script, maps and focus trees</a>, <a href="/hoi4-imagegen/">art</a>, <a href="/comfyui-hoi4-portraits/">portraits</a>, <a href="/hoi4-blender-tools/">3D models</a>, <a href="/hoi4-script-extender/">new script abilities</a> and <a href="/hoi4-live-tools/">tests in the running game</a>. Each page says what the tool needs and how finished it is.</li>
<li>A <a href="${SITE}/signin">HOI4 Factory account</a> for your profile, Setup defaults and synced project records.</li>
<li>A <a href="https://panel.hoi4factory.app/">preview of the interface</a>. It shows the sign-in and account pages. Projects and agent tasks do not work there yet, so do not use it for work you want to keep.</li>
</ul>
<h3>Running in the development version</h3>
<ul>
<li>Import from a ZIP file, a folder or GitHub, and Setup on the server.</li>
<li>The built-in agent with tasks, permissions, spending limits, pause and stop.</li>
<li>The focus tree editor for people and agents.</li>
<li>Script checks before and after a change, review, undo, commit, pull request and download.</li>
</ul>
<p>The development version has not been tried from start to end by outside users. The path from a new GitHub import through Setup in the browser, and dragging focuses against the real server, are not fully tested. Pictures of a mod in it are drawn from the mod files and are not taken in the game.</p>
<h3>Planned before the first public version</h3>
<ul>
<li>The plan, the canon and the lessons of earlier work as a part of every project.</li>
<li>Invitations, roles, and reviews and merges inside the app.</li>
<li>Several tasks of people and agents at the same time.</li>
<li>Editors for events, decisions, characters, ideas and text, and checks for icons and other pictures.</li>
<li>Safe hosting: projects separated from each other, backups, and a trial with a small group.</li>
</ul>
<h3>Planned for later</h3>
<ul>
<li>Editors for units and divisions. The editors for maps, technology and game windows come either before the first public version or after it, which is not decided.</li>
<li>The companion for your PC and tests in the running game.</li>
<li>Publishing to the Steam Workshop.</li>
<li>Access for coding agents from outside, such as Claude Code or Codex, to a project in the app.</li>
<li>Help with whole worlds: from geography and history to a playable map.</li>
</ul>

<h2 id="cost">What it will cost</h2>
<p>The app is meant to be free for everyone, within limits, because every project on a server uses storage, computing time and, for the agent, a language model. For use beyond the limits, paid credits or a similar model are planned. How large the limits are and what credits cost is not decided. With your own API key you pay the provider of the model directly. <span class="st plan">Planned</span> The local tools are free and stay free.</p>

<h2 id="open-questions">Open questions</h2>
<ul>
<li><strong>Game files on a server.</strong> The checks and the pictures need files of Hearts of Iron IV. Which of them a public service may use has to be settled before it opens.</li>
<li><strong>Proof from the game.</strong> The server does not run the game. A passed check lowers the risk of a fault, but only a test in the game shows that a feature works. How much of that testing can run by itself is open.</li>
<li><strong>Strangers' files.</strong> A public service opens mods and runs tools for people it does not know. The separation between projects has to be proven first.</li>
<li><strong>Quality.</strong> Agents make script faster than they make good design. How well the process keeps a large mod coherent, balanced and in one style has to show in real mods.</li>
<li><strong>Limits and credits.</strong> A fair free share, the order of waiting tasks and the price of credits depend on the real cost of running it.</li>
</ul>
<p>There is no release date. News is posted on <a href="https://discord.gg/rAXesGcT2t">Discord</a>, where you can also ask questions.</p>`,
  },
  "getting-started": {
    lead: "Install HOI4 Agentic Setup, open it on your mod, and start working with your AI agent.",
    body: `<p>HOI4 Agentic Setup is a free app that prepares a new or existing Hearts of Iron IV mod for AI-assisted development. It gives your coding client project instructions, skills (written how-to guides the agent follows), specialist agents (helpers for one kind of task, such as focus trees or events), the HOI4 tools and an offline wiki. <a href="/agentic-workflow/">How the agentic workflow works</a> explains how the parts fit together and what the agent remembers.</p>
<h2 id="before-you-start">Before you start</h2>
<p>You need these on your computer first:</p>
<ul>
<li><strong>Hearts of Iron IV</strong>, installed and started once, so the game creates its user folder.</li>
<li><strong>A coding client</strong>, such as Claude Code or Codex, signed in to its own account. HOI4 Agentic Setup and the tools are free, but most coding clients need a paid plan or API credit from their maker.</li>
</ul>
<p>HOI4 Agentic Setup installs Git, Python and Node.js by itself when one is missing. It says so at the start and lists each one in the review before it installs anything:</p>
<ul>
<li><strong>Windows:</strong> the official installers, only for your Windows user and without administrator rights.</li>
<li><strong>Mac:</strong> Git and Python come with Apple's Command Line Tools. Apple's own window opens, and you choose <strong>Install</strong> there.</li>
<li><strong>Linux:</strong> your system's own packages, and your system asks for your password. Node.js is added by itself on Debian and Ubuntu. On other distributions install Node.js 22 (22.19 or later) or 24 with your package manager, so that it is at <code>/usr/bin/node</code>. The <a href="${OWNER}/HOI4-Mod-Setup/blob/main/docs/LINUX.md">Linux guide</a> has the details.</li>
</ul>
<p>The 3D models workflow needs Python 3.11, 3.12 or 3.13 on every system.</p>
<h2 id="download">Download</h2>
<p>Download HOI4 Agentic Setup from <a href="${GET}">hoi4factory.app</a>, or take a build from the <a href="${OWNER}/HOI4-Mod-Setup/releases/latest">latest release</a>.</p>
<ul>
<li><strong>Windows:</strong> the <code>.exe</code> installer.</li>
<li><strong>Mac:</strong> the Apple silicon <code>.dmg</code> or the Intel <code>.dmg</code>. HOI4 Agent Tools and the 3D workflow need Apple silicon.</li>
<li><strong>Linux:</strong> the AppImage or the Debian package. The AppImage is a single file that runs on most Linux systems. The <code>.deb</code> is the installer for Debian and Ubuntu.</li>
</ul>
<h2 id="first-run-windows">First run on Windows</h2>
<p>The builds are free and not signed with a paid certificate, so Windows shows a warning the first time. This is expected and does not mean the file is damaged.</p>
<ol>
<li>Double-click <code>HOI4-Mod-Setup-windows-x64-setup.exe</code> in your Downloads folder.</li>
<li>In the blue <strong>Windows protected your PC</strong> window, click <strong>More info</strong>. Do not click <strong>Don't run</strong>. SmartScreen may say <strong>Unknown publisher</strong>, which is expected for a free app that is not signed with a paid certificate. Check that the file name is the installer you downloaded.</li>
<li>Click <strong>Run anyway</strong>.</li>
<li>Answer the user account control question with <strong>Yes</strong> and finish the installer.</li>
</ol>
<p>If your browser stops the download first, open its downloads list and choose <strong>Keep</strong> (or <strong>Keep anyway</strong>) for the installer, then continue with step 1. Windows remembers your choice for that file.</p>
<h2 id="first-run-macos">First run on macOS</h2>
<p>macOS also warns the first time, because the app is not notarized by Apple.</p>
<ol>
<li>Open the downloaded <code>.dmg</code> and drag the app onto the <strong>Applications</strong> shortcut beside it. Then eject the disk image.</li>
<li>Open <strong>HOI4 Mod Setup</strong> from <strong>Applications</strong>. That is the app file's old name, and it is the same app.</li>
<li>When macOS says it cannot verify the app, click <strong>Done</strong>. Do not click <strong>Move to Trash</strong>.</li>
<li>Open <strong>System Settings</strong>, then <strong>Privacy &amp; Security</strong>, scroll down to <strong>Security</strong> and click <strong>Open Anyway</strong>.</li>
<li>Enter your Mac password or use Touch ID, then click <strong>Open Anyway</strong> once more in the dialog that follows.</li>
</ol>
<p>The <strong>Open Anyway</strong> button stays for about an hour. If it is gone, open the app again and come back to <strong>Privacy &amp; Security</strong>.</p>
<p>When the app first prepares a project, macOS asks whether it may access files in your <strong>Documents</strong> folder. Click <strong>Allow</strong>, because Hearts of Iron IV keeps its mod folder there.</p>
<h2 id="first-run-linux">First run on Linux</h2>
<p>Linux shows no warning. You need a graphical desktop. For the AppImage, mark the downloaded file executable and open it:</p>
<pre><code>chmod +x ~/Downloads/HOI4-Mod-Setup-linux-x64.AppImage
~/Downloads/HOI4-Mod-Setup-linux-x64.AppImage</code></pre>
<p>For the Debian package, install it with your package manager so the runtime dependencies come along, then open <strong>HOI4 Agentic Setup</strong> from the application menu:</p>
<pre><code>sudo apt install ~/Downloads/HOI4-Mod-Setup-linux-x64.deb</code></pre>
<p>The <a href="${OWNER}/HOI4-Mod-Setup/blob/HEAD/docs/LINUX.md">Linux guide</a> covers missing FUSE, Steam and mod locations, and API keys.</p>
<h2 id="set-up-your-mod">Set up your mod</h2>
<ol>
<li>Open HOI4 Agentic Setup. On <strong>Home</strong>, choose <strong>Create new mod</strong>, which starts from a short description, or <strong>Import existing mod</strong>, which scans your folder without changing it.</li>
<li>Under <strong>Setup assistant</strong>, choose <strong>Free model</strong>, <strong>Your account</strong> or <strong>API key</strong>, then click <strong>Continue</strong>. The assistant reads your description and fills in your mod's details. It does not choose the AI you use later for development.</li>
<li>Describe the new mod or select your existing mod folder. Check the project details and follow the steps on the left: <strong>Project</strong>, <strong>Components</strong>, <strong>Workflows</strong> and <strong>Git</strong>. On <strong>Components</strong>, tick the coding clients you use and pick your <strong>Main client</strong>. Each client gets its files in the place and format it reads. Every step can be checked and changed before anything is written.</li>
<li>On <strong>Install</strong>, review the list of changes and choose <strong>Start installation</strong>. It downloads only what you select and checks every file first.</li>
</ol>
<p>The free setup assistant may keep what you send, so select a local model if you want everything to stay on your computer.</p>
<h2 id="work-with-the-agent">Work with the agent</h2>
<p>The last screen, <strong>Setup complete</strong>, has a button named after your main client, such as <strong>Open in Codex</strong> or <strong>Open in Claude Code</strong>. It opens your mod in that client and starts the agent. Before opening the client, click the <strong>Agent settings</strong> gear beside the button. The <strong>Command permissions</strong> setting shows whether the agent can run commands without asking each time. The screen also shows your mod folder with a <strong>Copy</strong> button, so you can open the folder in a client yourself.</p>
<p>Then ask the agent for what you want, such as a new focus tree, an event chain or a localisation pass. The screen offers a first message to try. The kit's <a href="${OWNER}/Agentic-HOI4-Modding/blob/main/docs/first-run.md">first-run guide</a> shows how to check that your agent works.</p>
<p>The other pages describe each tool in detail.</p>`,
  },
};

// ---- build
const built = [];
const skipped = [];
let gateFailed = 0;
for (const p of pages) {
  let body, toc = [], mermaid = false;
  if (p.kind === "static") {
    const s = staticPages[p.slug];
    const hits = gate(p.slug, s.body);
    if (hits.length) { console.error(`PRIVACY GATE: ${hits.join(", ")}`); gateFailed++; continue; }
    const r = { html: s.body };
    body = `<div class="pagehead"><h1>${esc(p.title)}</h1><p class="lead">${esc(s.lead)}</p></div><div class="prose">${r.html}</div>`;
    toc = [...s.body.matchAll(/<h2 id="([^"]+)">([^<]*)<\/h2>/g)].map((x) => ({ id: x[1], text: x[2] }));
  } else {
    const prepared = prepare(p.repo, await fetchReadme(p.repo));
    const hits = gate(`${p.repo} README`, prepared);
    if (hits.length) { console.error(`PRIVACY GATE: page "${p.title}" left out, ${hits.join(", ")}`); skipped.push({ p, hits }); continue; }
    const r = render(p.repo, prepared);
    toc = r.toc; mermaid = r.mermaid;
    const release = await toolRelease(p.repo);
    const stable = release?.tag_name || "";
    const liveTools = p.repo.toLowerCase() === "hoi4-live-tools";
    const releaseLink = liveTools && stable ? `${OWNER}/${p.repo}/releases/tag/${encodeURIComponent(stable)}` : `${OWNER}/${p.repo}/releases/latest`;
    const releaseLabel = liveTools && stable ? `Download ${esc(stable)}` : "Latest release";
    const named = [...new Set(prepared.match(/\bv\d+\.\d+\.\d+(?:-[0-9A-Za-z.]+)?/g) || [])].filter((t) => t !== stable);
    const note = !liveTools && stable && named.length ? `<p class="notice warn">The install commands on this page name the newest test release (${esc(named[0])}). The stable release is ${esc(stable)}, on the <a href="${OWNER}/${p.repo}/releases/latest">latest release</a> page.</p>` : "";
    body = `<div class="pagehead"><h1>${esc(p.title)}</h1></div><div class="notice toolbox"><p>${esc(p.blurb)}${p.note ? " " + esc(p.note) : ""}</p><p>${!stable ? `No release yet · <a href="${OWNER}/${p.repo}">GitHub</a>` : `<a href="${releaseLink}">${releaseLabel}</a> · <a href="${OWNER}/${p.repo}">GitHub</a>`}${p.steam ? ` · <a class="nb" href="${esc(p.steam)}">Also on Steam</a>` : ""}</p></div>${note}<div class="prose">${r.html}</div>`;
  }
  p.desc = p.kind === "static" ? staticPages[p.slug].lead : p.blurb;
  p.body = body; p.toc = toc; p.mermaid = mermaid;
  built.push(p);
}
if (gateFailed) fail("a hand-written page tripped the privacy gate");
if (!built.length) fail("no pages were built");
pages.length = 0; pages.push(...built);

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
copyFileSync(join(here, "brand-mark.png"), join(dist, "brand-mark.png"));
copyFileSync(join(here, "..", "site", "src", "account-state.js"), join(dist, "account-state.js"));
for (const f of ["chaosx-chat.js", "chaosx-chat.css"]) copyFileSync(join(here, "..", "site", "src", f), join(dist, f));
mkdirSync(join(dist, "img"), { recursive: true });
for (const file of ["setup-home.webp", "setup-parts.webp", "setup-web.webp", "factory-focus-review.webp", "factory-task.webp"]) {
  copyFileSync(join(here, "assets", file), join(dist, "img", file));
}
for (const name of ["factory-parts", "factory-way"]) for (const size of ["", "-phone"]) copyFileSync(join(here, "drawings", `${name}${size}.svg`), join(dist, "img", `${name}${size}.svg`));
for (const suffix of [".gif", "-still.webp"]) {
  copyFileSync(join(here, "..", "site", "src", "img", "workshop", "zin-map" + suffix), join(dist, "img", "world-map" + suffix));
}
copyFileSync(join(here, "node_modules", "mermaid", "dist", "mermaid.min.js"), join(dist, "mermaid.min.js"));
for (const p of pages) {
  mkdirSync(join(dist, p.slug), { recursive: true });
  writeFileSync(join(dist, p.slug, "index.html"), layout({ title: `${p.title} · HOI4 Factory docs`, current: p.slug, body: p.body, toc: p.toc, mermaid: p.mermaid, desc: p.desc, path: `/${p.slug}/` }));
}

// Search index: page titles, their h2 and h3 headings, and the first paragraph of each section. The landing page searches it in the browser.
const plain = (h) => h.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, " ").trim();
const firstPara = (html) => { let t = ""; for (const m of html.matchAll(/<p(?:\s[^>]*)?>([\s\S]*?)<\/p>|<li(?:\s[^>]*)?>([\s\S]*?)<\/li>/g)) { t = plain(m[1] || m[2] || ""); if (t) break; } return t.length > 260 ? t.slice(0, 260).replace(/\s+\S*$/, "") : t; };
const searchIndex = [];
for (const p of pages) {
  const lead = firstPara(p.desc ? `<p>${esc(p.desc)}</p>` : "");
  searchIndex.push({ t: p.title, p: p.section, u: `/${p.slug}/`, d: lead });
  const parts = p.body.split(/(?=<h[1-6][\s>])/);
  parts.forEach((part, i) => {
    const m = /^<h([23]) id="([^"]+)">([\s\S]*?)<\/h\1>/.exec(part);
    if (!m) return;
    const t = plain(m[3]);
    // A section that opens with a sub-heading or a picture takes the first text of the sections below it.
    let d = firstPara(part.slice(m[0].length));
    for (let k = i + 1; !d && k < parts.length && !/^<h[12][\s>]/.test(parts[k]); k++) d = firstPara(parts[k].replace(/^<h[1-6][^>]*>[\s\S]*?<\/h[1-6]>/, ""));
    if (t) searchIndex.push({ t, p: p.title, u: `/${p.slug}/#${m[2]}`, l: +m[1], d });
  });
}
writeFileSync(join(dist, "search-index.json"), JSON.stringify(searchIndex));

const CARDS = [
  ["getting-started", "i-rocket", "Install the app and start your first mod."],
  ["agentic-workflow", "i-openbook", "How the agent works, learns and remembers."],
  ["hoi4-agentic-setup", "i-openbook", "Prepares your mod and installs the AI tools for it."],
  ["agentic-hoi4-modding-kit", "i-layers", "Teaches your agent to plan, build and test a mod."],
  ["hoi4-agent-tools", "i-cube", "Check, edit and draw everything in a mod's files."],
  ["hoi4-imagegen", "i-image", "All the art of a mod, ready for the game."],
  ["comfyui-hoi4-portraits", "i-portrait", "Leader portraits from photos or descriptions."],
  ["hoi4-blender-tools", "i-mesh", "Edit, check and export models and animations."],
  ["hoi4-script-extender", "i-plug", "New abilities for events, map, light, cameras, windows and rules."],
  ["hoi4-live-tools", "i-play", "Experimental. Test mods and play campaigns in the game."],
  ["hoi4-engine-accelerator", "i-gauge", "Experimental. Test faster game simulation."],
  ["chaosx-bot", "i-discord", "The community bot, in Discord and in the chat at the bottom."],
  ["hoi4-factory", "i-sparkles", "Upcoming. Every tool together in one app."],
];
const cardHtml = CARDS.filter(([slug]) => pages.some((p) => p.slug === slug)).map(([slug, icon, line]) => `<a class="card dcard" href="/${slug}/"><span class="ico"><svg class="icon" aria-hidden="true"><use href="#${icon}"/></svg></span><span class="txt"><h3>${esc(pages.find((p) => p.slug === slug).title)}</h3><p>${esc(line)}</p></span></a>`).join("");
const SEARCH_JS = `<script>(function(){var inp=document.getElementById("dsearch-input"),list=document.getElementById("dsearch-list");if(!inp||!list)return;var idx=null,loading=false,act=-1,items=[];
function load(cb){if(idx)return cb();if(loading)return;loading=true;fetch("/search-index.json").then(function(r){return r.json()}).then(function(j){idx=j;cb()}).catch(function(){loading=false})}
function close(){list.hidden=true;inp.setAttribute("aria-expanded","false");inp.removeAttribute("aria-activedescendant");act=-1}
function mark(n){act=n;items.forEach(function(a,i){a.setAttribute("aria-selected",i===n?"true":"false")});if(items[n]){inp.setAttribute("aria-activedescendant",items[n].id);items[n].scrollIntoView({block:"nearest"})}else inp.removeAttribute("aria-activedescendant")}
function run(){var q=inp.value.toLowerCase().trim();if(!q){close();return}load(function(){var w=q.split(/\\s+/),out=[];idx.forEach(function(e){var tl=(e.t+" "+e.p).toLowerCase(),h=tl+" "+(e.d||"").toLowerCase();for(var i=0;i<w.length;i++)if(h.indexOf(w[i])<0)return;var inT=true;for(var j=0;j<w.length;j++)if(tl.indexOf(w[j])<0)inT=false;var sc=inT?(e.l?(e.t.toLowerCase().indexOf(q)>=0?2:3):(e.t.toLowerCase().indexOf(q)>=0?0:1)):4;out.push([sc,e])});out.sort(function(a,b){return a[0]-b[0]});out=out.slice(0,8);list.textContent="";items=[];
if(!out.length){var li=document.createElement("li");li.className="none";li.setAttribute("role","presentation");li.textContent="Nothing matches that.";list.appendChild(li)}
out.forEach(function(o,i){var e=o[1],li=document.createElement("li"),a=document.createElement("a"),t=document.createElement("span"),s=document.createElement("small");li.setAttribute("role","presentation");a.href=e.u;a.id="dsr-"+i;a.setAttribute("role","option");a.setAttribute("aria-selected","false");t.textContent=e.t;s.textContent=e.p;a.appendChild(t);a.appendChild(s);if(e.d){var x=document.createElement("span");x.className="ex";x.textContent=e.d;a.appendChild(x)}li.appendChild(a);list.appendChild(li);items.push(a)});
list.hidden=false;inp.setAttribute("aria-expanded","true");act=-1})}
inp.addEventListener("input",run);inp.addEventListener("focus",function(){if(inp.value.trim())run()});
inp.addEventListener("keydown",function(e){if(e.key==="ArrowDown"&&items.length&&!list.hidden){e.preventDefault();mark((act+1)%items.length)}else if(e.key==="ArrowUp"&&items.length&&!list.hidden){e.preventDefault();mark(act<=0?items.length-1:act-1)}else if(e.key==="Enter"){var t=items[act>=0?act:0];if(t&&!list.hidden){e.preventDefault();location.href=t.href}}else if(e.key==="Escape"){if(!list.hidden)close();else inp.value=""}});
document.addEventListener("click",function(e){if(!e.target.closest(".dsearch"))close()});})();</script>`;
const startLink = pages.find((p) => p.slug === "getting-started") ? `<a href="/getting-started/">Getting started</a>` : "Getting started";
const landing = `<div class="landing"><div class="pagehead"><p class="eyebrow">Documentation</p>
<h1>HOI4 Factory Docs</h1>
<p class="lead">Everything you need to install the tools, work with your AI agent and build your own Hearts of Iron IV mods.</p></div>
<div class="dsearch"><label class="field"><svg class="icon" aria-hidden="true"><use href="#i-search"/></svg><span class="visually-hidden" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Search the documentation</span><input id="dsearch-input" type="search" placeholder="Search the documentation" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="dsearch-list" aria-autocomplete="list"></label><ul id="dsearch-list" role="listbox" aria-label="Search results" hidden></ul></div>
<div class="dcards">${cardHtml}</div>
<div class="more"><p>New here? ${startLink} covers the install and the <span class="nb">first-run</span> warning. Then <a href="${SITE}/downloads">download HOI4 Agentic Setup</a>.</p></div></div>`;
writeFileSync(join(dist, "index.html"), layout({ title: "HOI4 Factory documentation", current: "", desc: "User documentation for HOI4 Agentic Setup and the tools that let an AI agent help you make Hearts of Iron IV mods.", path: "/", body: landing, wide: true, solo: true, extra: SEARCH_JS }));
writeFileSync(join(dist, "404.html"), layout({ title: "Page not found · HOI4 Factory docs", current: "", body: `<div class="pagehead"><h1>Page not found</h1></div><div class="prose"><p>This page does not exist. Try the <a href="/">documentation index</a>.</p></div>` }));

// guard the landing page and the rendered output once more
let outBad = 0;
for (const [n, t] of [["landing", landing]]) { const h = gate(n, t); if (h.length) { console.error("PRIVACY GATE: " + h.join(", ")); outBad++; } }
if (outBad) fail("landing page tripped the privacy gate");

// ---- link check
function walk(d) { return readdirSync(d).flatMap((n) => { const f = join(d, n); return statSync(f).isDirectory() ? walk(f) : [f]; }); }
const files = walk(dist).filter((f) => f.endsWith(".html"));
const ids = new Map();
for (const f of files) ids.set(f, new Set([...readFileSync(f, "utf8").matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
let broken = 0, checked = 0;
const external = new Set();
for (const f of files) {
  const html = readFileSync(f, "utf8");
  for (const m of html.matchAll(/<(?:a|img)\s[^>]*(?:href|src)="([^"]*)"/g)) {
    const h = m[1].replace(/&amp;/g, "&");
    if (/^https?:/i.test(h)) { external.add(h); continue; }
    if (/^[a-z][a-z0-9+.-]*:/i.test(h)) continue;
    checked++;
    const [path, anchor] = h.split("#");
    let target = f;
    if (path) {
      if (!path.startsWith("/")) { console.error(`relative link in ${f}: ${h}`); broken++; continue; }
      target = join(dist, path, path.endsWith("/") ? "index.html" : "");
      try { if (statSync(target).isDirectory()) throw 0; } catch { console.error(`BROKEN ${f}: ${h}`); broken++; continue; }
    }
    if (anchor && !ids.get(target)?.has(anchor)) { console.error(`BROKEN anchor ${f}: ${h}`); broken++; }
  }
  if (/github\.com\/(?:hoopsmc|hoops-mccann-dev)\/hoi4-factory\b/i.test(html)) { console.error(`FORBIDDEN link to the design repository in ${f}`); broken++; }
}
let punct = 0;
for (const f of files) {
  const vt = visibleText(readFileSync(f, "utf8"));
  for (const m of vt.matchAll(/[;\u2014]/g)) { console.error(`PUNCTUATION in ${f}: "${vt.slice(Math.max(0, m.index - 40), m.index + 20).replace(/\s+/g, " ")}"`); punct++; }
}
if (punct) fail(`${punct} semicolon or em dash character(s) in visible text`);
writeFileSync(join(here, "external-links.txt"), [...external].sort().join("\n") + "\n");
if (broken) fail(`${broken} broken internal link(s)`);
for (const r of referralReport) console.error(`REFERRAL: link without the referral parameters: ${r}`);
for (const s of skipped) console.error(`SKIPPED PAGE: ${s.p.title} (${s.hits.join(", ")})`);
const size = files.reduce((n, f) => n + statSync(f).size, 0);
console.log(`OK: ${pages.length} pages + index + 404, ${checked} internal links checked, ${external.size} external links listed, ${(size / 1024).toFixed(0)} KiB html, ${skipped.length} page(s) left out`);
