import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { NextResponse } from "next/server";
import { isAuthorized } from "@/lib/internal-auth";
import { renderSocialCard } from "@/lib/social-card";
import { getSocialOpportunitiesByIds } from "@/lib/social-queries";
import type { SocialFormat } from "@/lib/social";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface CardFont {
  name: string;
  data: ArrayBuffer;
  weight: 400 | 500 | 700 | 800;
  style: "normal";
}

let fontsPromise: Promise<CardFont[]> | null = null;

function toArrayBuffer(buffer: Buffer): ArrayBuffer {
  return buffer.buffer.slice(
    buffer.byteOffset,
    buffer.byteOffset + buffer.byteLength
  ) as ArrayBuffer;
}

function loadFonts(): Promise<CardFont[]> {
  if (!fontsPromise) {
    const dir = join(process.cwd(), "src", "assets", "fonts");
    fontsPromise = Promise.all([
      readFile(join(dir, "Bricolage-ExtraBold.ttf")),
      readFile(join(dir, "Figtree-Regular.ttf")),
      readFile(join(dir, "Figtree-Medium.ttf")),
      readFile(join(dir, "Figtree-Bold.ttf")),
      readFile(join(dir, "Figtree-ExtraBold.ttf")),
    ]).then(([display, regular, medium, bold, extraBold]) => [
      { name: "Bricolage", data: toArrayBuffer(display), weight: 800, style: "normal" },
      { name: "Figtree", data: toArrayBuffer(regular), weight: 400, style: "normal" },
      { name: "Figtree", data: toArrayBuffer(medium), weight: 500, style: "normal" },
      { name: "Figtree", data: toArrayBuffer(bold), weight: 700, style: "normal" },
      { name: "Figtree", data: toArrayBuffer(extraBold), weight: 800, style: "normal" },
    ]);
  }
  return fontsPromise;
}

function parseIds(raw: string | null): number[] {
  const ids: number[] = [];
  for (const chunk of (raw ?? "").split(",")) {
    const value = Number(chunk.trim());
    if (Number.isInteger(value) && value > 0 && !ids.includes(value)) {
      ids.push(value);
    }
  }
  return ids.slice(0, 5);
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const ids = parseIds(searchParams.get("ids"));
  const format: SocialFormat =
    searchParams.get("format") === "square" ? "square" : "story";

  if (ids.length !== 1 && (ids.length < 3 || ids.length > 5)) {
    return NextResponse.json(
      { error: "Elige 1 convocatoria o un resumen de 3 a 5" },
      { status: 400 }
    );
  }

  try {
    const items = await getSocialOpportunitiesByIds(ids);
    if (items.length !== ids.length || items.length === 0) {
      return NextResponse.json(
        { error: "Una o más convocatorias ya no están vigentes" },
        { status: 404 }
      );
    }

    const fonts = await loadFonts();
    return new ImageResponse(renderSocialCard(items, format), {
      width: 1080,
      height: format === "square" ? 1080 : 1920,
      fonts,
      headers: {
        "Cache-Control": "no-store",
        "Content-Disposition": `inline; filename="kipu-${format}.png"`,
      },
    });
  } catch (error) {
    console.error("[social-card]", error);
    return NextResponse.json(
      { error: "No se pudo generar la imagen PNG" },
      { status: 500 }
    );
  }
}
