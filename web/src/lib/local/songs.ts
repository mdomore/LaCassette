import { readdirSync } from "fs";
import { join } from "path";
import { randomUUID } from "crypto";
import { getDb } from "./db";
import { COVERS_DIR, MUSIC_DIR, mediaUrl } from "./paths";

export interface SongRow {
  id: string;
  file_name: string;
  title: string | null;
  artist: string | null;
  album: string | null;
  release_date: string | null;
  duration: number | null;
  genres: string | null;
  popularity: number | null;
  spotify_id: string | null;
  album_cover_path: string | null;
  artist_image_path: string | null;
  artist_id: string | null;
  album_id: string | null;
  youtube_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface SongForClient {
  id: string;
  name: string;
  created_at: string;
  metadata: {
    title?: string;
    duration?: number;
    artist?: string;
    album?: string;
    releaseDate?: string;
    genres?: string[];
    popularity?: number;
    spotifyId?: string;
    youtubeUrl?: string;
  };
  images: {
    albumCover?: string;
    artistImage?: string;
  };
}

export interface InsertSongInput {
  file_name: string;
  title: string;
  artist: string;
  album: string;
  release_date?: string | null;
  duration?: number | null;
  genres?: string[] | null;
  popularity?: number | null;
  spotify_id?: string | null;
  album_cover_path?: string | null;
  artist_image_path?: string | null;
  artist_id?: string | null;
  album_id?: string | null;
  youtube_url?: string | null;
}

function parseGenres(genres: string | null): string[] {
  if (!genres) return [];
  try {
    const parsed = JSON.parse(genres);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function findCoverInDir(
  prefix: "album" | "artist",
  identifier: string
): string | null {
  try {
    const files = readdirSync(COVERS_DIR);
    const normalized = identifier.toLowerCase();
    const match = files.find((f) =>
      f.toLowerCase().startsWith(`${prefix}_${normalized}`)
    );
    return match ? `covers/${match}` : null;
  } catch {
    return null;
  }
}

function resolveImages(row: SongRow): { albumCover?: string; artistImage?: string } {
  const images: { albumCover?: string; artistImage?: string } = {};

  const albumPath =
    row.album_cover_path ||
    (row.artist && row.album
      ? findCoverInDir(
          "album",
          `${row.artist}_${row.album}`.replace(/[^a-z0-9-_ ]/gi, "_")
        )
      : null);
  if (albumPath) images.albumCover = mediaUrl(albumPath);

  const artistPath =
    row.artist_image_path ||
    (row.artist
      ? findCoverInDir("artist", row.artist.replace(/[^a-z0-9-_ ]/gi, "_"))
      : null);
  if (artistPath) images.artistImage = mediaUrl(artistPath);

  return images;
}

export function rowToClient(row: SongRow): SongForClient {
  return {
    id: row.id,
    name: row.file_name,
    created_at: row.created_at,
    metadata: {
      title: row.title || undefined,
      artist: row.artist || undefined,
      album: row.album || undefined,
      duration: row.duration || undefined,
      releaseDate: row.release_date || undefined,
      genres: parseGenres(row.genres),
      popularity: row.popularity || undefined,
      spotifyId: row.spotify_id || undefined,
      youtubeUrl: row.youtube_url || undefined,
    },
    images: resolveImages(row),
  };
}

export function listSongs(): SongForClient[] {
  const rows = getDb()
    .prepare("SELECT * FROM songs ORDER BY created_at DESC")
    .all() as SongRow[];
  return rows.map(rowToClient);
}

export function getSongById(id: string): SongRow | undefined {
  return getDb().prepare("SELECT * FROM songs WHERE id = ?").get(id) as
    | SongRow
    | undefined;
}

export function insertSong(input: InsertSongInput): SongRow {
  const id = randomUUID();
  const genres = input.genres ? JSON.stringify(input.genres) : null;

  getDb()
    .prepare(
      `INSERT INTO songs (
        id, file_name, title, artist, album, release_date, duration,
        genres, popularity, spotify_id, album_cover_path, artist_image_path,
        artist_id, album_id, youtube_url
      ) VALUES (
        @id, @file_name, @title, @artist, @album, @release_date, @duration,
        @genres, @popularity, @spotify_id, @album_cover_path, @artist_image_path,
        @artist_id, @album_id, @youtube_url
      )`
    )
    .run({ id, ...input, genres });

  return getSongById(id)!;
}

export function updateSong(
  id: string,
  fields: { title?: string; artist?: string; album?: string }
) {
  getDb()
    .prepare(
      `UPDATE songs SET
        title = COALESCE(@title, title),
        artist = COALESCE(@artist, artist),
        album = COALESCE(@album, album),
        updated_at = datetime('now')
      WHERE id = @id`
    )
    .run({ id, ...fields });
}

export function deleteSong(id: string): SongRow | undefined {
  const row = getSongById(id);
  if (!row) return undefined;
  getDb().prepare("DELETE FROM songs WHERE id = ?").run(id);
  return row;
}

export function musicFilePath(fileName: string): string {
  return join(MUSIC_DIR, fileName);
}
