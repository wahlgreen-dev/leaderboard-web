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

function leaderboardPath(gameSlug, boardSlug, search, offset) {
  const query = new URLSearchParams({ limit: 100 });
  if (search)
    query.set("search", search);

  if (offset)
    query.set("offset", offset);

  return `${gameSlug}/${boardSlug}?${query}`;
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

export function getCachedLeaderboard(gameSlug, boardSlug, search) {
  return cache.get(leaderboardPath(gameSlug, boardSlug, search));
}

export function getLeaderboard(gameSlug, boardSlug, search, offset) {
  return fetchJson(leaderboardPath(gameSlug, boardSlug, search, offset));
}
