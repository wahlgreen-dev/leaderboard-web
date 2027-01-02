import { showGame, showGames, showMessage } from "./pages.js";

let latestVisit = 0;

function setTheme(gameSlug) {
  document.documentElement.dataset.game = gameSlug;
  const icon = getComputedStyle(document.documentElement).getPropertyValue("--icon");
  document.querySelector("link[rel=icon]").href = icon.replaceAll('"', "");
}

async function showPage() {
  latestVisit++;
  const visit = latestVisit;

  function isCurrent() {
    return visit === latestVisit;
  }

  try {
    const path = location.pathname.split("/").filter(Boolean).map(decodeURIComponent);
    if (window.domainGame)
      path.unshift(window.domainGame);

    const [gameSlug, boardSlug] = path;
    setTheme(gameSlug ?? "");
    if (gameSlug)
      await showGame(gameSlug, boardSlug, isCurrent);
    else
      await showGames(isCurrent);
  } catch {
    if (isCurrent())
      showMessage("Could not load the leaderboard");
  }
}

function visit(path) {
  if (path !== location.pathname)
    history.pushState(null, "", path);

  scrollTo(0, 0);
  showPage();
}

function openLink(event) {
  const link = event.target.closest("a");
  if (!link || link.origin !== location.origin)
    return;

  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
    return;

  event.preventDefault();
  visit(link.pathname);
}

function openBoard(event) {
  if (!event.target.matches("select"))
    return;

  visit(event.target.value);
}

document.addEventListener("click", openLink);
document.addEventListener("change", openBoard);
addEventListener("popstate", showPage);
showPage();
