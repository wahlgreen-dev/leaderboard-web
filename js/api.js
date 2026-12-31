const api = "https://api.wahlgreen.dev/leaderboard";
const cache = new Map();

async function fetchJson(path) {
  const response = await fetch(`${api}/${path}`, { signal: AbortSignal.timeout(10000) });
  if (response.status === 404)
    return null;

  if (!response.ok)
    throw new Error(`API returned ${response.status}`);

  const data = await response.json();
  cache.set(path, data);
  return data;
}

function gamePath(gameSlug) {
  return encodeURIComponent(gameSlug);
}

function leaderboardPath(gameSlug, boardSlug) {
  return `${gameSlug}/${boardSlug}?limit=100`;
}

export function getCachedGames() {
  return cache.get("");
}

export function getGames() {
  return fetchJson("");
}

export function getCachedGame(gameSlug) {
  return cache.get(gamePath(gameSlug));
}

export function getGame(gameSlug) {
  return fetchJson(gamePath(gameSlug));
}

export function getCachedLeaderboard(gameSlug, boardSlug) {
  return cache.get(leaderboardPath(gameSlug, boardSlug));
}

export function getLeaderboard(gameSlug, boardSlug) {
  return fetchJson(leaderboardPath(gameSlug, boardSlug));
}
