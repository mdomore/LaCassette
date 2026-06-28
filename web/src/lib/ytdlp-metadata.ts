import { execFile } from "child_process";
import { promisify } from "util";

const execFileAsync = promisify(execFile);

export interface YtDlpMetadata {
  title: string;
  artist: string;
  album: string;
  duration?: number;
  releaseYear?: string;
  thumbnail?: string;
}

export function hasYtDlpCoreMetadata(meta: YtDlpMetadata | null): boolean {
  if (!meta) return false;
  return (
    meta.title !== "Unknown Title" &&
    meta.artist !== "Unknown Artist" &&
    meta.album !== "Unknown Album"
  );
}

export function normalizeReleaseDate(value?: string): string | null {
  if (!value) return null;
  if (/^\d{4}$/.test(value)) return value;
  if (/^\d{8}$/.test(value)) {
    return `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}`;
  }
  return value;
}

export function parseYtDlpJson(data: Record<string, unknown>): YtDlpMetadata {
  const pickString = (...values: unknown[]): string | undefined => {
    for (const value of values) {
      if (typeof value === "string" && value.trim() && value !== "NA") {
        return value.trim();
      }
    }
    return undefined;
  };

  const artists = Array.isArray(data.artists)
    ? data.artists.filter((a): a is string => typeof a === "string")
    : [];

  const artist =
    pickString(data.artist, artists[0], data.creator, data.uploader, data.channel) ||
    "Unknown Artist";

  const title =
    pickString(data.track, data.alt_title, data.title, data.fulltitle) || "Unknown Title";

  const album = pickString(data.album) || "Unknown Album";

  const duration = typeof data.duration === "number" ? data.duration : undefined;
  const releaseYear = normalizeReleaseDate(
    pickString(data.release_year, data.release_date) ?? undefined
  ) ?? undefined;
  const thumbnail = pickString(data.thumbnail);

  return { title, artist, album, duration, releaseYear, thumbnail };
}

export async function fetchYtDlpMetadata(url: string): Promise<YtDlpMetadata | null> {
  try {
    const { stdout } = await execFileAsync(
      "yt-dlp",
      ["--no-playlist", "-j", "--no-download", url],
      { encoding: "utf8", maxBuffer: 10 * 1024 * 1024 }
    );
    const data = JSON.parse(stdout) as Record<string, unknown>;
    const metadata = parseYtDlpJson(data);
    console.log("yt-dlp metadata:", metadata);
    return metadata;
  } catch (error) {
    console.warn("Failed to fetch yt-dlp metadata:", error);
    return null;
  }
}
