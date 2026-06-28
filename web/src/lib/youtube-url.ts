const VIDEO_ID = "[a-zA-Z0-9_-]{11}";

const VIDEO_ID_PATTERNS = [
  new RegExp(`(?:youtube\\.com/watch\\?v=|youtu\\.be/|youtube\\.com/embed/|music\\.youtube\\.com/watch\\?v=)(${VIDEO_ID})`),
  new RegExp(`youtube\\.com/v/(${VIDEO_ID})`),
  new RegExp(`(?:youtube\\.com|music\\.youtube\\.com)/watch\\?.*[&?]v=(${VIDEO_ID})`),
];

/** Accepts YouTube and YouTube Music watch URLs */
export const YOUTUBE_URL_REGEX =
  /^(https?:\/\/)?(www\.|m\.)?(youtube\.com|youtu\.be|music\.youtube\.com)\//i;

export function isSupportedYouTubeUrl(url: string): boolean {
  return YOUTUBE_URL_REGEX.test(url) && !!extractVideoId(url);
}

export function isYouTubeMusicUrl(url: string): boolean {
  return /music\.youtube\.com/i.test(url);
}

export function extractVideoId(url: string): string | null {
  for (const pattern of VIDEO_ID_PATTERNS) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}

export function toWatchUrl(url: string): string {
  const videoId = extractVideoId(url);
  if (!videoId) {
    throw new Error("Invalid YouTube or YouTube Music URL");
  }
  return isYouTubeMusicUrl(url)
    ? `https://music.youtube.com/watch?v=${videoId}`
    : `https://www.youtube.com/watch?v=${videoId}`;
}
