import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { validUser } from "@/lib/session";
import { emailCookieName } from "@/lib/auth-cookies";
import { TOOLS, TOOL_COOKIE, toolOf } from "@/components/tool";
import BlockWindow from "@/components/home/BlockWindow";
import amazonStill from "@/components/shots/blocks-amazon.webp";
import fssaiStill from "@/components/shots/blocks-fssai.webp";
import bothStill from "@/components/shots/home-hero-wide.webp";
export const metadata = {
  title: "Sign in | ListNX",
  description: "Sign in to ListNX to run Amazon listing audits and FSSAI label checks.",
  alternates: { canonical: "/login" },
  robots: { index: false, follow: true },
};

// Fixed messages only: the URL carries a short code, never text, so a link can't put words on this page.
const ERRORS: Record<string, string> = {
  signin: "Sign-in didn't complete. Please try again.",
  email: "Please enter a valid email address.",
  sends: "Too many codes requested. Please wait 15 minutes and try again.",
  off: "Email sign-in isn't available yet. Please continue with Google.",
  unavailable: "We couldn't reach the sign-in service. Please try again.",
  expired: "Your sign-in expired. Please enter your email again.",
  code: "That code is wrong or has expired. Check the email or request a new code.",
  tries: "Too many wrong tries. Please request a new code.",
};

// Google sign-in happens at the core service (/auth/start sends the browser there). Email sign-in: /auth/email/send
// emails a 6-digit code, /auth/email/verify checks it.
export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string; e?: string; step?: string; tool?: string }> }) {
  const q = await searchParams;
  const jar = await cookies();
  // Which tool they came for: from the link, or from the cookie when a sign-in step sent them back here.
  const tool = toolOf(q.tool) ?? (q.step || q.e || q.error ? toolOf(jar.get(TOOL_COOKIE)?.value) : undefined);
  if (await validUser()) redirect(tool ? TOOLS[tool].home : "/app");
  const keepTool = tool && <input type="hidden" name="tool" value={tool} />;
  const msg = ERRORS[q.e ?? q.error ?? ""];
  const pending = jar.get(emailCookieName())?.value ?? ""; // already decoded by Next
  const codeStep = q.step === "code" && pending !== "";
  return (
    <main className="hs-login">
      <div className="login-box">
      <h1>{tool ? TOOLS[tool].signIn : "Sign in or sign up"}</h1>
      <p className="muted">{tool ? TOOLS[tool].signInNote : "Save reports and run full analyses. New here? An account is created on first sign-in."}</p>
      {msg && <p className="error" role="alert">{msg}</p>}
      {codeStep ? (
        <>
          <p>We sent a 6-digit code to <b>{pending}</b>. It expires in 10 minutes.</p>
          <form action="/auth/email/verify" method="post" className="login-form">
            <label htmlFor="code">Sign-in code</label>
            <input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" maxLength={7} required autoFocus />
            <button className="cta">Verify and sign in</button>
          </form>
          <form action="/auth/email/send" method="post" className="login-alt">
            <input type="hidden" name="email" value={pending} />
            {keepTool}
            <button className="linkbtn">Send a new code</button>
            <span aria-hidden="true"> · </span>
            <a href={tool ? `/login?tool=${tool}` : "/login"}>Use a different email</a>
          </form>
        </>
      ) : (
        <>
          <form action="/auth/start" method="get">
            {keepTool}
            <button className="cta">Continue with Google</button>
          </form>
          <div className="login-or"><span>or</span></div>
          <form action="/auth/email/send" method="post" className="login-form">
            {keepTool}
            <label htmlFor="email">Email address</label>
            <input id="email" name="email" type="email" autoComplete="email" maxLength={254} required />
            <button className="cta ghost">Email me a sign-in code</button>
          </form>
          <p className="muted small">No password needed. We&apos;ll email you a one-time code.</p>
        </>
      )}
      </div>
      <BlockWindow tool="amazon" still={tool ? { amazon: amazonStill, fssai: fssaiStill }[tool] : bothStill} alt="" />
    </main>
  );
}
