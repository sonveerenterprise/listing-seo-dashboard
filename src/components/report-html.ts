/**
 * Saves the report as one HTML file that looks exactly like the report on screen: the page's own styles are copied
 * in, links to fonts and pictures are made absolute, and the buttons, menu and scripts are left out.
 */
export function saveReportHtml(root: HTMLElement, title: string, file: string) {
  const origin = location.origin;
  const abs = (u: string) => { try { return new URL(u, location.href).href; } catch { return u; } };

  let css = "";
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList;
    try { rules = sheet.cssRules; } catch { continue; } // a sheet from another site cannot be read
    const base = sheet.href || location.href;
    for (const r of Array.from(rules)) {
      css += r.cssText.replace(/url\((['"]?)(?!data:|https?:|#)([^'")]+)\1\)/g, (_m, q, u) => {
        try { return `url(${q}${new URL(u, base).href}${q})`; } catch { return _m; }
      }) + "\n";
    }
  }

  const copy = root.cloneNode(true) as HTMLElement;
  copy.querySelectorAll("script,noscript,.rp-nav,.rp-acts,.lx-toast,.lx-drawer,.btn,.btn2").forEach((e) => e.remove());
  // the finding cards are buttons on screen: kept as plain blocks
  copy.querySelectorAll("button").forEach((b) => {
    const d = document.createElement("div"); d.className = b.className; d.innerHTML = b.innerHTML; b.replaceWith(d);
  });
  copy.querySelectorAll<HTMLImageElement>("img").forEach((img) => {
    const live = img.currentSrc || img.src; if (live) img.setAttribute("src", abs(live));
    img.removeAttribute("srcset"); img.removeAttribute("loading");
  });
  copy.querySelectorAll<HTMLElement>("[style]").forEach((e) => {
    const s = e.getAttribute("style") || "";
    if (s.includes("url(")) e.setAttribute("style", s.replace(/url\((['"]?|&quot;)(?!data:|https?:)([^'")&]+)\1\)/g, (_m, q, u) => `url(${q}${abs(u)}${q})`));
  });
  copy.querySelectorAll<HTMLAnchorElement>("a[href]").forEach((a) => {
    const h = a.getAttribute("href") || "";
    if (h.startsWith("#")) a.removeAttribute("href"); else a.setAttribute("href", abs(h));
  });
  copy.querySelectorAll("[id]").forEach((e) => { if (!e.id.startsWith("r-")) e.removeAttribute("id"); });

  const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
  const html = `<!DOCTYPE html>
<html lang="en" class="${esc(document.documentElement.className)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<base href="${esc(origin)}/">
<style>${css.replace(/<\/style/gi, "<\\/style")}</style>
<style>body{margin:0}.lx{min-height:0}.lx .rp-wrap{min-height:100vh}</style>
</head>
<body class="${esc(document.body.className)}">
<div class="lx"><div class="lx-body rp-wrap">${copy.outerHTML}</div></div>
</body>
</html>
`;
  const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url; a.download = file; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
