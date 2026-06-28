import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { writeFile } from "fs/promises";
import { join } from "path";
import { COVERS_DIR } from "@/lib/local/paths";

export async function POST(req: NextRequest) {
  try {
    const { imageUrl, type, identifier } = await req.json();

    if (!imageUrl || !type || !identifier) {
      return NextResponse.json({
        error: "Missing required fields: imageUrl, type, identifier",
      }, { status: 400 });
    }

    console.log(`Uploading ${type} image from: ${imageUrl}`);

    const response = await fetch(imageUrl);
    if (!response.ok) {
      throw new Error(`Failed to fetch image: ${response.status}`);
    }

    const imageBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(imageBuffer);

    const contentType = response.headers.get("content-type") || "image/jpeg";
    const extension = contentType.includes("png")
      ? "png"
      : contentType.includes("webp")
        ? "webp"
        : "jpg";

    const imageId = randomUUID();
    const imageFileName = `${type}_${identifier}_${imageId}.${extension}`;
    const imagePath = `covers/${imageFileName}`;

    await writeFile(join(COVERS_DIR, imageFileName), buffer);

    console.log(`Successfully stored ${type} image at path: ${imagePath}`);

    return NextResponse.json({
      ok: true,
      imageUrl: imagePath,
      type,
      identifier,
    });
  } catch (error) {
    console.error("Image upload error:", error);
    const message = error instanceof Error ? error.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
