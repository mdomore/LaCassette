import { NextResponse } from "next/server";
import { existsSync } from "fs";
import { DATA_DIR, MUSIC_DIR, COVERS_DIR, DB_PATH } from "@/lib/local/paths";
import { listSongs } from "@/lib/local/songs";

export async function GET() {
  try {
    const songs = listSongs();
    return NextResponse.json({
      timestamp: new Date().toISOString(),
      storage: "local",
      paths: {
        dataDir: DATA_DIR,
        musicDir: MUSIC_DIR,
        coversDir: COVERS_DIR,
        dbPath: DB_PATH,
      },
      status: {
        dataDirExists: existsSync(DATA_DIR),
        musicDirExists: existsSync(MUSIC_DIR),
        coversDirExists: existsSync(COVERS_DIR),
        dbExists: existsSync(DB_PATH),
        songCount: songs.length,
      },
      optionalApis: {
        spotify: !!(process.env.SPOTIFY_CLIENT_ID && process.env.SPOTIFY_CLIENT_SECRET),
        lastfm: !!process.env.LASTFM_API_KEY,
      },
    });
  } catch (error) {
    return NextResponse.json({
      error: error instanceof Error ? error.message : "Unknown error",
      timestamp: new Date().toISOString(),
    }, { status: 500 });
  }
}
