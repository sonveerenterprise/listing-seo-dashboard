// Reads the report's own sections into the views of the workspace. Only reshapes what the core sent: no new scores,
// findings or numbers are made up here.
import type { Block, SectionView, Severity } from "@/contract";

export interface Issue { key: string; section: string; label: string; severity: Severity; problem: string; solution: string }
export type Pillar = { name: string; earned: number; available: number; percent: number | null };

const blocks = <K extends Block["kind"]>(s: SectionView | undefined, kind: K) => (s?.blocks ?? []).filter((b): b is Extract<Block, { kind: K }> => b.kind === kind);

export function model(sections: SectionView[]) {
  const by = new Map(sections.map((s) => [s.id, s]));
  const score = blocks(by.get("overview"), "score")[0] ?? sections.flatMap((s) => blocks(s, "score"))[0] ?? null;

  const issues: Issue[] = [];
  for (const s of sections) {
    if (s.id === "overview" || s.id === "actions") continue; // these repeat findings from the other sections
    blocks(s, "issues").forEach((b, bi) => b.items.forEach((it, i) => issues.push({ key: `${s.id}-${bi}-${i}`, section: s.id, label: s.label, severity: it.severity, problem: it.problem, solution: it.solution })));
  }
  const rank = { P0: 0, P1: 1, P2: 2 } as const;
  issues.sort((a, b) => rank[a.severity] - rank[b.severity]);
  const hidden = sections.flatMap((s) => blocks(s, "issues")).reduce((n, b) => n + b.hidden, 0);

  /** Sections that were checked and have no problems. */
  const clean = sections.filter((s) => {
    const ib = blocks(s, "issues");
    return ib.length > 0 && ib.every((b) => b.items.length === 0 && b.hidden === 0);
  });

  const textOf = (id: string, current: boolean) =>
    blocks(by.get(id), "text").filter((b) => (b.tone === "current") === current && (current || /ready to paste|optimi[sz]ed/i.test(b.title)))[0] ?? null;

  /** Current vs paste-ready rewrite, per listing field. */
  const recs = ["title", "highlights", "bullets", "description", "backend"].flatMap((id) => {
    const s = by.get(id);
    const after = textOf(id, false);
    if (!s || !after || after.items.length === 0) return [];
    const before = textOf(id, true);
    const beforeText = (before?.items ?? []).map((t) => t.text).join("\n\n");
    const own = issues.filter((x) => x.section === id);
    // "Not provided" and similar placeholders mean the listing had no content there.
    return [{ id, label: s.label, title: after.title, before: /^\s*(not (provided|obtained)|none|[–-])?\s*\.?\s*$/i.test(beforeText) ? "" : beforeText, after: after.items.map((t) => t.text).join("\n\n"), meta: after.items.map((t) => t.meta).filter(Boolean).join(" · "), issues: own, top: own[0]?.severity ?? null }];
  });

  const kw = by.get("keywords");
  // A chip reads "keyword ×N" when the report counted its uses; the count becomes the Frequency column.
  const chips = blocks(kw, "chips").flatMap((b) => b.items.map((c) => {
    const x = /^(.*?)\s*×\s*(\d+)$/.exec(c.text);
    return { ...c, word: x ? x[1] : c.text, count: x ? Number(x[2]) : null, group: b.title.replace(/\s*\(.*$/, "") };
  }));

  const current = (id: string) => (textOf(id, true)?.items ?? []).map((t) => t.text).join("\n\n");
  const rewrite = (id: string) => (textOf(id, false)?.items ?? []).map((t) => t.text).join("\n\n");

  /** Why the score is capped (from the core's overview section). */
  const blockers = blocks(by.get("overview"), "issues").flatMap((b) => b.items);

  return { score, blockers, pillars: (score?.pillars ?? null) as Pillar[] | null, issues, hidden, clean, recs, chips, keywords: kw, competitors: by.get("competitors"), current, rewrite };
}

/** "Words (22 / 30 used · 73%)" → "words". */
export const blockName = (title: string) => title.replace(/\s*\(.*$/, "").toLowerCase();

/**
 * The sections with everything the page already shows elsewhere taken out, so each fact appears once:
 * findings live in "Priority findings" and "SEO audit", rewrites in "AI recommendations", the score in "Overview"
 * and keywords in "Keywords". Locked blocks and "n more in the full report" notes always stay.
 */
export function withoutRepeats(sections: SectionView[], m: Pick<ReturnType<typeof model>, "recs" | "chips">) {
  const recs = new Set(m.recs.map((r) => r.id));
  const hasActions = sections.some((s) => s.id === "actions" && s.blocks.some((b) => b.kind === "table"));
  // Shown elsewhere: gone, or only its "n more" note when part of it is locked.
  const shown = (b: Extract<Block, { kind: "issues" | "text" }>): Block[] => (b.hidden > 0 ? [{ ...b, items: [] } as Block] : []);

  const strip = (s: SectionView): Block[] => s.blocks.flatMap((b): Block[] => {
    if (b.kind === "score") return [];
    if (b.kind === "issues" && s.id !== "actions") return shown(b);
    if (s.id === "overview" && b.kind === "table" && b.title === "Top fixes" && hasActions) return [];
    if (s.id === "before_after" && b.kind === "table" && recs.size > 0) return [];
    if (b.kind === "text" && recs.has(s.id)) {
      if (b.tone === "current" && /^your current/i.test(b.title)) return [];
      if (b.tone !== "current" && /ready to paste|optimi[sz]ed/i.test(b.title)) return shown(b);
    }
    if (s.id === "keywords" && m.chips.length > 0) {
      if (b.kind === "chips" || (b.kind === "text" && /^not used yet/i.test(b.title))) return [];
    }
    return [b];
  });

  const left = sections.map((s) => {
    const blocks = strip(s);
    // The badge counted findings; without them here it would point at nothing.
    const lostIssues = s.blocks.some((b) => b.kind === "issues") && !blocks.some((b) => b.kind === "issues");
    return { ...s, blocks, count: lostIssues ? 0 : s.count };
  }).filter((s) => s.blocks.length > 0);
  return { keywords: left.find((s) => s.id === "keywords"), detail: left.filter((s) => s.id !== "keywords") };
}

export const SEV_LABEL: Record<Severity, string> = { P0: "Critical", P1: "High", P2: "Medium" };
export const SEV_BAND: Record<Severity, "bad" | "warn" | "info"> = { P0: "bad", P1: "warn", P2: "info" };

/** Word-level diff (LCS) for the before/after view. */
export function diffWords(a: string, b: string): { t: string; k: "same" | "del" | "ins" }[] {
  const A = a.split(/(\s+)/), B = b.split(/(\s+)/);
  if (A.length * B.length > 400_000) return [{ t: a, k: "del" }, { t: b, k: "ins" }];
  const m = A.length, n = B.length, L = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));
  for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out: { t: string; k: "same" | "del" | "ins" }[] = [];
  const push = (t: string, k: "same" | "del" | "ins") => (out.length && out[out.length - 1].k === k ? (out[out.length - 1].t += t) : out.push({ t, k }));
  let i = 0, j = 0;
  while (i < m && j < n) {
    if (A[i] === B[j]) { push(A[i], "same"); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) push(A[i++], "del"); else push(B[j++], "ins");
  }
  while (i < m) push(A[i++], "del");
  while (j < n) push(B[j++], "ins");
  return out;
}
