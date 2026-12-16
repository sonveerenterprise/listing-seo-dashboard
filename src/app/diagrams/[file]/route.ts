import { DIAGRAMS } from "@/components/diagrams";

// Guide diagrams as static SVG files (see components/diagrams.ts).
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(DIAGRAMS).map((file) => ({ file }));

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (!Object.hasOwn(DIAGRAMS, file)) return new Response("Not found", { status: 404 });
  return new Response(DIAGRAMS[file](), { headers: { "Content-Type": "image/svg+xml; charset=utf-8", "Cache-Control": "public, max-age=86400" } });
}
