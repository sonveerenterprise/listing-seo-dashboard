/// <reference types="next/image-types/global" />
import type { ReactNode } from "react";
import { publicConfig as config } from "@/lib/public-config";
import SiteHeader from "./SiteHeader";
import SeoDisclaimer from "./SeoDisclaimer";
import FootPanel from "./home/FootPanel";
import SiteMotion from "./home/SiteMotion";
import "./home/theme.css";
import "./home/site.css";

/**
 * Every public page except Home: the bar, the page in the block theme (site.css) and the orange footer. The bar is sent
 * with the page, never after it (no Suspense here), or the page would jump down when it arrives.
 */
export default function SiteFrame({ children }: { children: ReactNode }) {
  return (
    <div className="hs" id="top">
      <SiteHeader appName={config.appName} />
      {children}
      <footer className="hx x-end"><FootPanel appName={config.appName}><SeoDisclaimer appName={config.appName} /></FootPanel></footer>
      <SiteMotion />
    </div>
  );
}
