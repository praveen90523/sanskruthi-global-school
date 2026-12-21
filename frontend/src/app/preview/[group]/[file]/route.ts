import { readFile } from "node:fs/promises";
import path from "node:path";
import { previewImages } from "@/data/preview-images";

export async function GET(_: Request, context: { params: Promise<{ group: string; file: string }> }) {
  if (process.env.NODE_ENV !== "development") return new Response(null, { status: 404 });
  const { group, file } = await context.params;
  const image = previewImages.find(item => item.name + ".webp" === group + "/" + file);
  if (!image) return new Response(null, { status: 404 });
  const data = await readFile(path.join(process.cwd(), "preview-media", image.name + ".webp"));
  return new Response(new Uint8Array(data), { headers: { "Content-Type": "image/webp", "Cache-Control": "private, max-age=300" } });
}
