const PLACEHOLDER_TITLES = new Set(['untitled song', 'untitled', '']);
const PLACEHOLDER_ARTISTS = new Set(['unknown artist', 'uploaded lyrics', 'unknown', '']);

export function isPlaceholderTitle(value: string): boolean {
  return PLACEHOLDER_TITLES.has(value.trim().toLowerCase());
}

export function isPlaceholderArtist(value: string): boolean {
  return PLACEHOLDER_ARTISTS.has(value.trim().toLowerCase());
}

export function resolveDraftMetadata(
  requestedTitle: string,
  requestedArtist: string,
  fromApi?: { title?: string; artist?: string },
): { title: string; artist: string } {
  const apiTitle = fromApi?.title?.trim() ?? '';
  const apiArtist = fromApi?.artist?.trim() ?? '';

  const title = isPlaceholderTitle(requestedTitle)
    ? apiTitle || requestedTitle.trim() || 'Untitled song'
    : requestedTitle.trim();

  const artist = isPlaceholderArtist(requestedArtist)
    ? apiArtist || requestedArtist.trim() || 'Unknown artist'
    : requestedArtist.trim();

  return { title, artist };
}
