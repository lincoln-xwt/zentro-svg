// Regenerate index.svg — the full-screen Zentro SVG served through jsDelivr.
//
//   node tools/make-svg.mjs                 # writes ../index.svg
//   node tools/make-svg.mjs --url https://zentrohub.online/ --out index.svg
//   node tools/make-svg.mjs --print         # print to stdout, write nothing
//
// It's a plain <foreignObject> that fills the viewport with an <iframe> of
// the live site, plus a text fallback for renderers that block the frame.
// No AI needed: edit the options below or pass flags, then re-run.

import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, isAbsolute } from "node:path";

const defaults = {
  url: "https://zentrohub.online/",
  title: "Zentro",
  bg: "#1e1e2e",      // background
  fg: "#cdd6f4",      // text
  accent: "#cba6f7",  // link colour
  out: "index.svg",
};

// --- read flags -------------------------------------------------------------
const args = process.argv.slice(2);
const opts = { ...defaults };
let print = false;
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === "--print") print = true;
  else if (a.startsWith("--") && i + 1 < args.length) opts[a.slice(2)] = args[++i];
}

// --- escape for XML ---------------------------------------------------------
const esc = (s) => String(s).replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[c]));

// --- build the SVG ----------------------------------------------------------
const { url, title, bg, fg, accent } = opts;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
  <title>${esc(title)}</title>
  <!-- ${esc(title)} (${esc(url)}) shown full-screen. Everything runs on the real site. -->
  <foreignObject width="100%" height="100%">
    <html xmlns="http://www.w3.org/1999/xhtml" lang="en">
      <head>
        <meta charset="UTF-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
        <title>${esc(title)}</title>
        <style><![CDATA[
          html,body{margin:0;width:100%;height:100%;overflow:hidden;background:${bg};color:${fg};font:15px system-ui,-apple-system,"Segoe UI",sans-serif}
          iframe{position:fixed;inset:0;width:100%;height:100%;border:0;background:${bg}}
          #f{position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px}
          #f a{color:${accent}}
        ]]></style>
      </head>
      <body>
        <div id="f"><b>${esc(title)}</b><a href="${esc(url)}" target="_top">Open ${esc(url.replace(/^https?:\/\//, "").replace(/\/$/, ""))}</a></div>
        <iframe src="${esc(url)}" title="${esc(title)}" allow="fullscreen; autoplay; clipboard-write; gamepad" allowfullscreen="true"></iframe>
        <script><![CDATA[
          // Keep the SVG the size of the window so the frame fills the screen.
          (function () {
            function fit() { var s = document.rootElement || document.documentElement; s.setAttribute("width", innerWidth); s.setAttribute("height", innerHeight); }
            addEventListener("resize", fit); fit();
          })();
        ]]></script>
      </body>
    </html>
  </foreignObject>
</svg>
`;

// --- output -----------------------------------------------------------------
if (print) {
  process.stdout.write(svg);
} else {
  const toolsDir = dirname(fileURLToPath(import.meta.url));
  const out = isAbsolute(opts.out) ? opts.out : join(toolsDir, "..", opts.out);
  writeFileSync(out, svg);
  console.log(`wrote ${out} (${svg.length} bytes) -> ${url}`);
}
