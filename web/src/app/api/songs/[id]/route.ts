import { NextRequest, NextResponse } from "next/server";
import { unlink } from "fs/promises";
import { existsSync } from "fs";
import { join } from "path";
import { deleteSong, getSongById, musicFilePath, updateSong } from "@/lib/local/songs";
import { COVERS_DIR } from "@/lib/local/paths";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const song = getSongById(id);
    if (!song) {
      return NextResponse.json({ error: "Song not found" }, { status: 404 });
    }

    updateSong(id, {
      title: body.title,
      artist: body.artist,
      album: body.album,
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const song = deleteSong(id);
    if (!song) {
      return NextResponse.json({ error: "Song not found" }, { status: 404 });
    }

    const mp3Path = musicFilePath(song.file_name);
    if (existsSync(mp3Path)) {
      await unlink(mp3Path);
    }

    for (const imagePath of [song.album_cover_path, song.artist_image_path]) {
      if (!imagePath) continue;
      const fullPath = join(COVERS_DIR, imagePath.replace(/^covers\//, ""));
      if (existsSync(fullPath)) {
        await unlink(fullPath).catch(() => {});
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
