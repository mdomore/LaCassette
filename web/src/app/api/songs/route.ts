import { NextResponse } from "next/server";
import { listSongs } from "@/lib/local/songs";

export async function GET() {
  try {
    const songs = listSongs();
    return NextResponse.json({ songs });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
