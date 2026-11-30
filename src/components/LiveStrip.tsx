import type { ShowcaseView } from "@/contract/api";
import { band } from "./format";

/** The home page strip: the real number of listings scored and the latest public showcase ASINs, scrolling. */
export default function LiveStrip({ data }: { data: ShowcaseView }) {
  const items = data.items;
  const chip = (x: ShowcaseView["items"][number], hidden?: boolean) => (
    <div className="chip" key={(hidden ? "b" : "a") + x.asin + x.marketplace} aria-hidden={hidden || undefined}>
      <div className={`s ${band(x.score)}`}>{x.score}</div>
      <div><b>{x.asin}</b><span>{[x.category, x.marketplace].filter(Boolean).join(" · ")}</span></div>
    </div>
  );
  return (
    <section className="live" aria-label="Listings recently scored">
      <div className="livehead">
        <span className="dot" aria-hidden="true" />
        <div>
          <div className="livecount">{data.count.toLocaleString("en-IN")} <small>listings scored on ListRankly today</small></div>
          {items.length > 0 && <div className="small sub">Recently scored public listings · hover to pause</div>}
        </div>
      </div>
      {items.length > 0 && (
        <div className="track"><div className={`belt ${items.length < 4 ? "still" : ""}`}>{items.map((x) => chip(x))}{items.length >= 4 && items.map((x) => chip(x, true))}</div></div>
      )}
    </section>
  );
}
