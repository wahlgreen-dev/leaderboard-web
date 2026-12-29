import { showGame, showGames, showMessage } from "./pages.js";

const games = [
  { slug: "mgm", name: "MGM" }
];

async function start() {
  const [gameSlug, boardSlug] = location.pathname.split("/").filter(Boolean).map(decodeURIComponent);
  if (!gameSlug)
    return showGames(games);

  await showGame(gameSlug, boardSlug);
}

start().catch(() => showMessage("Could not load the leaderboard"));
