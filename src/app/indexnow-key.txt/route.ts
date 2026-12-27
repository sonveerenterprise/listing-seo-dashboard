import { INDEXNOW_KEY } from "@/lib/indexnow";

// Read by Bing to confirm that alerts about changed pages come from this site. Public, not a secret.
export const dynamic = "force-static";

export function GET() {
  return new Response(INDEXNOW_KEY, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
