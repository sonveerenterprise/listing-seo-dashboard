import type { ShowcaseView } from "@/contract/api";
import { band } from "./format";

/** The home page strip: today's real count and the latest public showcase ASINs, scrolling (pauses on hover). */
export default function LiveStrip({ data }: { data: ShowcaseView }) {
  const items = data.items;
  const chip = (x: ShowcaseView["items"][number], hidden?: boolean) => (
    <span className="chip" key={(hidden ? "b" : "a") + x.asin + x.marketplace} aria-hidden={hidden || undefined}>
      <span className={`s ${band(x.score)}`}>{x.score}</span>
      <b>{x.asin}</b>
      <span>{x.category || x.marketplace}</span>
    </span>
  );
  return (
    <section className="live" aria-label="Listings recently scored">
      <div className="livehead">
        <span className="dot" aria-hidden="true" />
        <span><b>{data.count.toLocaleString("en-IN")}</b> scored today</span>
      </div>
      {items.length > 0 && (
        <div className="track"><div className={`belt ${items.length < 4 ? "still" : ""}`}>{items.map((x) => chip(x))}{items.length >= 4 && items.map((x) => chip(x, true))}</div></div>
      )}
    </section>
  );
}
