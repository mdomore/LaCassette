import { join } from "path";
import { mkdirSync, existsSync } from "fs";

// web/ is the Next.js cwd; data/ lives at project root
const PROJECT_ROOT = join(process.cwd(), "..");

export const DATA_DIR = join(PROJECT_ROOT, "data");
export const MUSIC_DIR = join(DATA_DIR, "music");
export const COVERS_DIR = join(DATA_DIR, "covers");
export const DB_PATH = join(DATA_DIR, "lacassette.db");

export function ensureDataDirs() {
  for (const dir of [DATA_DIR, MUSIC_DIR, COVERS_DIR]) {
    if (!existsSync(dir)) {
      mkdirSync(dir, { recursive: true });
    }
  }
}

export function mediaUrl(relativePath: string): string {
  return `/api/media?file=${encodeURIComponent(relativePath)}`;
}
