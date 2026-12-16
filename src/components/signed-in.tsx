"use client";
import Link from "next/link";
import { useSyncExternalStore, type ReactNode } from "react";
import { SIGNED_IN_COOKIE } from "./tool";

// Sign-in state on public pages, read in the browser. The server sends every visitor the signed-out page, so it can be
// cached. This only changes what is shown: the pages under /app and the API check the session themselves.

const cookie = (name: string) => document.cookie.split(/;\s*/).find((c) => c.startsWith(`${name}=`))?.slice(name.length + 1) || undefined;

/** Cookies have no change event: look again when the visitor comes back to the page (other tab, back button). */
function subscribe(onChange: () => void) {
  window.addEventListener("pageshow", onChange);
  window.addEventListener("focus", onChange);
  return () => {
    window.removeEventListener("pageshow", onChange);
    window.removeEventListener("focus", onChange);
  };
}

/** A cookie the page may read; undefined on the server and during hydration. */
export const useCookie = (name: string) => useSyncExternalStore(subscribe, () => cookie(name), () => undefined);
export const useSignedIn = () => useCookie(SIGNED_IN_COOKIE) === "1";

/** Text that differs once signed in. */
export function AuthText({ out, in: signedIn }: { out: ReactNode; in: ReactNode }) {
  return <>{useSignedIn() ? signedIn : out}</>;
}

/** A link whose address (and optionally text) differs once signed in. */
export function AuthLink({ className, out, in: signedIn, children, inText }: { className?: string; out: string; in: string; children: ReactNode; inText?: ReactNode }) {
  const on = useSignedIn();
  return <Link className={className} href={on ? signedIn : out}>{on ? inText ?? children : children}</Link>;
}
