const api = "https://api.wahlgreen.dev/leaderboard";

async function fetchJson(path) {
  const response = await fetch(`${api}/${path}`, { signal: AbortSignal.timeout(10000) });
  if (response.status === 404)
    return null;

  if (!response.ok)
    throw new Error(`API returned ${response.status}`);

  return response.json();
}

export function getGame(gameSlug) {
  return fetchJson(encodeURIComponent(gameSlug));
}

export function getLeaderboard(gameSlug, boardSlug) {
  return fetchJson(`${gameSlug}/${boardSlug}?limit=100`);
}
