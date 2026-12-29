import { showGame, showGames, showMessage } from "./pages.js";

const games = [
  { slug: "mgm", name: "Mini Gears: Mayhem" },
  { slug: "test-game", name: "Test Game" }
];

let latestVisit = 0;

async function showPage() {
  latestVisit++;
  const visit = latestVisit;

  function isCurrent() {
    return visit === latestVisit;
  }

  try {
    const [gameSlug, boardSlug] = location.pathname.split("/").filter(Boolean).map(decodeURIComponent);
    if (!gameSlug)
      return showGames(games);

    await showGame(gameSlug, boardSlug, isCurrent);
  } catch {
    if (isCurrent())
      showMessage("Could not load the leaderboard");
  }
}

function openLink(event) {
  const link = event.target.closest("a");
  if (!link || link.origin !== location.origin)
    return;

  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
    return;

  event.preventDefault();
  if (link.pathname !== location.pathname)
    history.pushState(null, "", link.href);

  scrollTo(0, 0);
  showPage();
}

document.addEventListener("click", openLink);
addEventListener("popstate", showPage);
showPage();
