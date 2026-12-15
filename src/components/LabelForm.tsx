"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import AnalyzeProgress from "./AnalyzeProgress";

const MAX_FILES = 5;
const MAX_SIDE = 1800;
const STEPS: [number, string][] = [
  [0, "Reading the label panels"],
  [25, "Checking mandatory declarations and font sizes"],
  [50, "Checking ingredients, allergens and Schedule-II"],
  [75, "Testing claims and preparing fixes"],
];

type Img = { name: string; url: string; mediaType: "image/jpeg"; data: string };

/** Downscales a photo in the browser (longest side 1800 px, JPEG) so uploads stay small and readable. */
async function shrink(file: File): Promise<Img> {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  const g = c.getContext("2d")!;
  g.fillStyle = "#fff";
  g.fillRect(0, 0, c.width, c.height);
  g.drawImage(bmp, 0, 0, c.width, c.height);
  const url = c.toDataURL("image/jpeg", 0.86);
  return { name: file.name, url, mediaType: "image/jpeg", data: url.slice(url.indexOf(",") + 1) };
}

/** Upload up to 5 label photos and run the FSSAI check (1 label credit). */
export default function LabelForm({ canRun, cost }: { canRun: boolean; cost: number }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [imgs, setImgs] = useState<Img[]>([]);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [needCredits, setNeedCredits] = useState(false);

  async function add(files: FileList | null) {
    if (!files) return;
    setErr(null);
    const room = MAX_FILES - imgs.length;
    const picked = [...files].filter((f) => f.type.startsWith("image/")).slice(0, room);
    if (files.length > room) setErr(`Up to ${MAX_FILES} photos per check.`);
    try {
      const out = await Promise.all(picked.map(shrink));
      setImgs((cur) => [...cur, ...out].slice(0, MAX_FILES));
    } catch {
      setErr("One of the photos couldn't be read. Please use JPG or PNG.");
    }
    if (fileRef.current) fileRef.current.value = "";
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (imgs.length === 0) return setErr("Add at least one label photo.");
    setBusy(true);
    setErr(null);
    setNeedCredits(false);
    try {
      const r = await fetch("/api/labels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          images: imgs.map(({ mediaType, data }) => ({ mediaType, data })),
          details: {},
        }),
      });
      const o = await r.json().catch(() => ({}));
      if (r.status === 401) return router.push("/login");
      if (!r.ok) {
        setNeedCredits(Boolean(o.needCredits));
        throw new Error(o.error ?? "The check couldn't be completed. Please try again.");
      }
      setDone(true);
      router.push(`/app/labels/${o.id}`);
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "The check couldn't be completed. Please try again.");
      setBusy(false);
    }
  }

  return (
    <form className="lbl-form" onSubmit={submit}>
      <div className="lbl-drop">
        <div>
          <b>Label photos</b>
          <p className="muted small">Front, back and side panels, up to {MAX_FILES}. Clear, straight photos work best. Photos are used for this check only and are not stored.</p>
        </div>
        <div className="lbl-thumbs">
          {imgs.map((im, i) => (
            <figure key={i}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={im.url} alt={`Label photo ${i + 1}`} />
              <button type="button" aria-label={`Remove photo ${i + 1}`} onClick={() => setImgs(imgs.filter((_, j) => j !== i))} disabled={busy}>×</button>
            </figure>
          ))}
          {imgs.length < MAX_FILES && (
            <label className="lbl-add">
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(e) => add(e.target.files)} disabled={busy} />
              <span>+ Add photo</span>
            </label>
          )}
        </div>
      </div>

      <div className="row between lbl-go">
        <span className="muted small">Uses {cost} label check credit. Refunded automatically if the check fails.</span>
        {canRun
          ? <button className="cta" disabled={busy || imgs.length === 0} data-busy={busy || undefined}>{busy ? "Checking…" : "Check label"}</button>
          : <a className="cta" href="/app/billing?tool=fssai">Buy a label check</a>}
      </div>
      <AnalyzeProgress busy={busy} done={done} steps={STEPS} slow={40000} what="Checking the label" />
      {err && <p className="error" role="alert">{err} {needCredits && <a href="/app/billing?tool=fssai">Buy label checks</a>}</p>}
    </form>
  );
}
