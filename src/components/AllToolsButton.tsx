"use client";
import Icon from "./Icon";
import { TOOL_COOKIE } from "./tool";

/** Leaves the one-tool view: forgets the remembered tool and reloads the app with the full menu. */
export default function AllToolsButton() {
  const showAll = () => {
    document.cookie = `${TOOL_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
    window.location.assign("/app");
  };
  return <button type="button" className="lx-nav lx-alltools" data-tip="All tools" aria-label="Show all tools" onClick={showAll}><Icon name="grid" /><span>All tools</span></button>;
}
