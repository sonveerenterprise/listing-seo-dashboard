// Standalone HTML download of an FSSAI label check (inline styles, no scripts). Pure: safe for client and server.
import type { LabelCheckView, LabelResult } from "@/contract/api";

const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export const LABEL_VERDICT = {
  compliant: { label: "Compliant", color: "#16834A", soft: "#EAF7EF", note: "No failures found in what was supplied." },
  minor: { label: "Minor fixes", color: "#C27700", soft: "#FFF5E5", note: "Small corrections needed before the next print run." },
  major: { label: "Major changes", color: "#C83232", soft: "#FDEEEE", note: "The label must be changed before sale." },
} as const;

export const LABEL_STATUS = {
  fail: { label: "Fail", color: "#C83232", soft: "#FDEEEE" },
  warn: { label: "Check", color: "#A96500", soft: "#FFF5E5" },
  pass: { label: "Pass", color: "#16834A", soft: "#EAF7EF" },
  na: { label: "N/A", color: "#64748B", soft: "#F1F5F9" },
} as const;

/** Counts and a 0–100 "passed" share of the scored findings (N/A excluded). */
export function labelStats(r: LabelResult) {
  const n = (s: string) => r.findings.filter((f) => f.status === s).length;
  const fail = n("fail"), warn = n("warn"), pass = n("pass"), na = n("na");
  const scored = fail + warn + pass;
  return { fail, warn, pass, na, total: r.findings.length, passPct: scored ? Math.round((pass / scored) * 100) : 0, claimsBad: r.claims.filter((c) => !c.ok).length };
}

export function labelFilename(c: Pick<LabelCheckView, "title" | "createdAt">) {
  const slug = c.title.replace(/[^A-Za-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 60) || "label";
  return `FSSAI_label_check_${slug}_${c.createdAt.slice(0, 10)}.html`;
}

/**
 * "Missing from the label" often repeats a failed or to-check finding of the same regulation. Those go into that
 * finding's fix (only the text it doesn't already have); the rest stay in their own table.
 */
export function foldMissing(r: LabelResult) {
  const key = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const findings = r.findings.map((f) => ({ ...f }));
  const missing = r.missing.filter((m) => {
    const same = findings.filter((f) => f.reg === m.reg && (f.status === "fail" || f.status === "warn"));
    if (same.length !== 1) return true;
    if (!key(same[0].fix).includes(key(m.fix))) same[0].fix = `${same[0].fix} ${m.item}: ${m.fix}`.trim();
    return false;
  });
  return { findings, missing };
}

const pill = (label: string, color: string, soft: string) =>
  `<span class="pill" style="color:${color};background:${soft};border-color:${color}33">${esc(label)}</span>`;

/** The report sections (escaped HTML), styled by LABEL_REPORT_CSS inside a `.lr` element. */
export function labelReportSections(c: LabelCheckView, appName: string): string {
  const r = c.result;
  if (!r) return `<section class="card"><h2>${c.status === "failed" ? "This check didn't complete" : "Still checking"}</h2><p>${esc(c.error ?? "The check is still running. Refresh this page in a minute.")}</p></section>`;
  const v = LABEL_VERDICT[r.verdict];
  const s = labelStats(r);
  const { findings, missing } = foldMissing(r);
  const ring = `<div class="ring" style="background:conic-gradient(${v.color} 0 ${s.passPct}%,#E8EEF5 ${s.passPct}% 100%)"><b>${s.passPct}%</b></div>`;
  const sec = (title: string, sub: string, color: string, body: string) =>
    `<section class="card"><div class="sh"><span class="bar" style="background:${color}"></span><div><h2>${esc(title)}</h2>${sub ? `<p>${esc(sub)}</p>` : ""}</div></div>${body}</section>`;
  const out: string[] = [];
  out.push(`<section class="hero" style="--v:${v.color};--vs:${v.soft}"><div class="hl"><div class="eyebrow">FSSAI label compliance</div><h1>${esc(r.product || c.title)}</h1><p class="sum">${esc(r.summary)}</p><div class="tags">${r.category ? `<span class="tag">Audited as: ${esc(r.category)}</span>` : ""}${c.images ? `<span class="tag">Photos: ${c.images}</span>` : ""}</div></div><div class="hr">${ring}<div><small>Verdict</small><h3 style="color:${v.color}">${esc(v.label)}</h3><p>${esc(v.note)}</p><p class="muted">Ring: share of checked items that passed</p></div></div></section>`);
  out.push(`<div class="kpis">${[
    ["Checks run", s.total, "#146EB4", "#EAF3FB"],
    ["Fail", s.fail, LABEL_STATUS.fail.color, LABEL_STATUS.fail.soft],
    ["To check", s.warn, LABEL_STATUS.warn.color, LABEL_STATUS.warn.soft],
    ["Pass", s.pass, LABEL_STATUS.pass.color, LABEL_STATUS.pass.soft],
  ].map(([l, n, col, soft]) => `<div class="kpi" style="border-top-color:${col};background:linear-gradient(180deg,${soft},#fff 70%)"><small>${l}</small><strong style="color:${col}">${n}</strong></div>`).join("")}</div>`);
  if (r.fixes.length) out.push(sec("Fix list", "Most important first. Give this to your label designer.", "#FF9900", `<ol class="fixes">${r.fixes.map((f, i) => `<li><span class="n">${i + 1}</span><span>${esc(f)}</span></li>`).join("")}</ol>`));
  out.push(sec("Findings", "Every mandatory element and triggered declaration, with the regulation", "#146EB4",
    `<div class="tw"><table><thead><tr><th>Element</th><th>Regulation</th><th>Status</th><th>What we found</th><th>Fix</th></tr></thead><tbody>${findings.map((f) => {
      const st = LABEL_STATUS[f.status];
      return `<tr style="box-shadow:inset 4px 0 0 ${st.color}"><td><b>${esc(f.item)}</b></td><td class="nw">${esc(f.reg)}</td><td>${pill(st.label, st.color, st.soft)}</td><td>${esc(f.detail)}</td><td>${f.status === "pass" || f.status === "na" ? "–" : esc(f.fix)}</td></tr>`;
    }).join("")}</tbody></table></div>`));
  if (r.ingredientErrors.length) out.push(sec("Ingredient errors", "Quoted from the label, with the corrected text", "#C83232",
    `<div class="tw"><table><thead><tr><th>On the label</th><th>Should read</th><th>Regulation</th></tr></thead><tbody>${r.ingredientErrors.map((e) => `<tr><td class="wrong">${esc(e.wrong)}</td><td class="right">${esc(e.correct)}</td><td class="nw">${esc(e.reg)}</td></tr>`).join("")}</tbody></table></div>`));
  if (missing.length) out.push(sec("Missing from the label", "Required but not found on the panels supplied", "#C27700",
    `<div class="tw"><table><thead><tr><th>Missing</th><th>Regulation</th><th>What to add</th></tr></thead><tbody>${missing.map((m) => `<tr style="box-shadow:inset 4px 0 0 #C27700"><td><b>${esc(m.item)}</b></td><td class="nw">${esc(m.reg)}</td><td>${esc(m.fix)}</td></tr>`).join("")}</tbody></table></div>`));
  if (r.claims.length) out.push(sec("Claims check", "Every claim, badge and icon against the Advertising and Claims Regulations", "#7C3AED",
    `<div class="tw"><table><thead><tr><th>Claim</th><th>Result</th><th>Regulation</th><th>Note</th></tr></thead><tbody>${r.claims.map((x) => {
      const st = x.ok ? LABEL_STATUS.pass : LABEL_STATUS.fail;
      return `<tr style="box-shadow:inset 4px 0 0 ${st.color}"><td><b>${esc(x.claim)}</b></td><td>${pill(x.ok ? "Allowed" : "Not allowed", st.color, st.soft)}</td><td class="nw">${esc(x.reg)}</td><td>${esc(x.note)}</td></tr>`;
    }).join("")}</tbody></table></div>`));
  if (r.notVisible.length) out.push(sec("Not visible / couldn't verify", "Cropped, blurred or not supplied. Send a clearer photo of these to check them.", "#64748B", `<ul class="nv">${r.notVisible.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`));
  if (r.dates) out.push(sec("Dates and transition", "", "#0E7490", `<p>${esc(r.dates)}</p>`));
  out.push(`<p class="foot">This check is a reading aid based on the FSSAI regulations, not legal advice or FSSAI approval. The Gazette of India notifications and FSSAI's official compendium prevail. Generated by ${esc(appName)}.</p>`);
  return out.join("");
}

/** A standalone HTML file of the report (no scripts). */
export function labelReportHtml(c: LabelCheckView, appName: string, when: string): string {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(c.title)} · FSSAI label check · ${esc(appName)}</title><style>body{margin:0}${LABEL_REPORT_CSS}</style></head><body><div class="lr"><div class="wrap"><header class="top"><div class="brand"><span class="mark">↗</span>${esc(appName.toUpperCase())}</div><div class="meta">FSSAI label check · ${esc(when)}</div></header>${labelReportSections(c, appName)}</div></div></body></html>`;
}

export const LABEL_REPORT_CSS = `.lr,.lr *{box-sizing:border-box}.lr{margin:0;background:#F3F6FA;color:#172B4D;font:14px/1.55 Inter,"Segoe UI",Arial,sans-serif}
.lr .wrap{max-width:1080px;margin:0 auto;padding:24px 20px 48px}
.lr .top{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px}.lr .brand{font-weight:900;color:#12345A;display:flex;gap:9px;align-items:center;font-size:17px}
.lr .mark{width:30px;height:30px;border-radius:9px;background:#FF9900;display:grid;place-items:center;color:#182B3D}.lr .meta{font-size:12px;color:#64748B}
.lr .hero{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:0;border-radius:16px;overflow:hidden;background:#fff;border:1px solid #E3EAF2;margin-bottom:14px}
.lr .hl{padding:24px;background:linear-gradient(120deg,#12345A,#1C5D91);color:#fff}.lr .hl h1,.lr .hl h2{font-size:23px;line-height:1.25;margin:6px 0 10px}.lr .hl .sum{color:#D5E5F2;margin:0 0 12px}
.lr .eyebrow{font-size:11px;text-transform:uppercase;letter-spacing:1.3px;font-weight:800;color:#9ED1FB}
.lr .tags{display:flex;gap:8px;flex-wrap:wrap}.lr .tag{font-family:inherit;font-size:11px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.2);border-radius:20px;padding:4px 10px;color:#E6F0F8}
.lr .hl .pill{background:#fff!important}
.lr .hr{padding:22px;display:flex;gap:16px;align-items:center;background:linear-gradient(160deg,var(--vs),#fff 75%)}
.lr .hr small{font-size:11px;color:#64748B;text-transform:uppercase;letter-spacing:.8px}.lr .hr h3{margin:2px 0 4px;font-size:20px}.lr .hr p{margin:0 0 4px;font-size:12.5px}
.lr .ring{width:96px;height:96px;border-radius:50%;display:grid;place-items:center;position:relative;flex:none}.lr .ring:before{content:"";position:absolute;inset:10px;background:#fff;border-radius:50%}.lr .ring b{position:relative;font-size:22px}
.lr .kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:14px}.lr .kpi{background:#fff;border:1px solid #E3EAF2;border-top:4px solid;border-radius:12px;padding:14px 16px}
.lr .kpi small{color:#64748B;font-size:12px}.lr .kpi strong{display:block;font-size:28px;margin-top:4px}
.lr .card{background:#fff;border:1px solid #E3EAF2;border-radius:14px;padding:18px 20px;margin-bottom:14px;box-shadow:0 6px 18px rgba(20,48,80,.04)}
.lr .sh{display:flex;gap:12px;align-items:flex-start;margin-bottom:12px}.lr .bar{display:block;width:5px;min-height:38px;align-self:stretch;border-radius:4px;flex:none}.lr .sh h2{margin:0;font-size:17px;color:#12345A}.lr .sh p{margin:2px 0 0;font-size:12px;color:#64748B}
.lr .tw{overflow-x:auto}.lr table{width:100%;border-collapse:collapse;font-size:12.5px}.lr th{text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:.5px;color:#64748B;background:#F6F9FC;padding:9px 10px;border-bottom:1px solid #E3EAF2}
.lr td{padding:10px;border-bottom:1px solid #EEF2F6;vertical-align:top}.lr .nw{white-space:nowrap}
.lr .pill{display:inline-block;font-size:11px;font-weight:700;border-radius:20px;padding:3px 9px;border:1px solid;white-space:nowrap}
.lr .fixes{list-style:none;margin:0;padding:0;display:grid;gap:8px}.lr .fixes li{display:flex;gap:11px;align-items:flex-start;background:#FFFAF2;border:1px solid #FBE3BC;border-radius:10px;padding:10px 12px}
.lr .fixes .n{flex:none;width:24px;height:24px;border-radius:50%;background:#FF9900;color:#182B3D;font-weight:800;font-size:12px;display:grid;place-items:center}
.lr .wrong{color:#C83232;text-decoration:line-through}.lr .right{color:#16834A;font-weight:600}
.lr .nv{margin:0;padding-left:20px}.lr .nv li{margin:4px 0}.lr .muted{color:#64748B}.lr .foot{font-size:11.5px;color:#64748B;margin-top:18px}
@media (max-width:760px){.lr .hero{grid-template-columns:1fr}.lr .kpis{grid-template-columns:1fr 1fr}.lr .tw{overflow-x:auto}.lr table{font-size:12px}}
@media print{.lr{background:#fff}.lr .card,.lr .kpi,.lr .hero{break-inside:avoid;box-shadow:none}.lr,.lr *{-webkit-print-color-adjust:exact;print-color-adjust:exact}}`;
