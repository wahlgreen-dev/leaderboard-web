import { getCachedGame, getCachedLeaderboard, getGame, getLeaderboard } from "./api.js";
import { formatAge, formatValue } from "./format.js";

const main = document.querySelector("main");

function createElement(tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}

function createLink(text, url) {
  const link = createElement("a", text);
  link.href = url;
  return link;
}

function createTabs(game, currentBoard) {
  const tabs = document.createElement("p");
  for (const board of game.boards) {
    if (board === currentBoard)
      tabs.append(createElement("strong", board.name), " ");
    else
      tabs.append(createLink(board.name, `/${game.slug}/${board.slug}`), " ");
  }

  return tabs;
}

function createTable(entries, format) {
  const table = document.createElement("table");
  const header = table.createTHead().insertRow();
  for (const title of ["Rank", "Name", "Score", "Time"])
    header.append(createElement("th", title));

  const body = table.createTBody();
  for (const entry of entries) {
    const row = body.insertRow();
    row.insertCell().textContent = entry.rank;
    row.insertCell().textContent = entry.displayName;
    row.insertCell().textContent = formatValue(entry.value, format);
    row.insertCell().textContent = formatAge(entry.achievedAt);
  }

  return table;
}

export function showMessage(message) {
  main.replaceChildren(createElement("p", message), createLink("All games", "/"));
}

export function showGames(games) {
  document.title = "Leaderboards";
  const list = document.createElement("ul");
  for (const game of games) {
    const item = document.createElement("li");
    item.append(createLink(game.name, `/${game.slug}`));
    list.append(item);
  }

  main.replaceChildren(createElement("h1", "Leaderboards"), list);
}

function findBoard(game, boardSlug) {
  if (!boardSlug)
    return game.boards[0];

  return game.boards.find(board => board.slug === boardSlug);
}

function renderGame(game, board, content) {
  main.replaceChildren(createLink("All games", "/"), createElement("h1", game.name));
  if (game.boards.length > 1)
    main.append(createTabs(game, board));

  main.append(content);
}

function createScores(leaderboard, format) {
  if (leaderboard.entries.length === 0)
    return createElement("p", "No scores yet");

  return createTable(leaderboard.entries, format);
}

async function refreshLeaderboard(game, board, cached) {
  try {
    return await getLeaderboard(game.slug, board.slug);
  } catch (error) {
    if (cached)
      return cached;

    throw error;
  }
}

export async function showGame(gameSlug, boardSlug, isCurrent) {
  let game = getCachedGame(gameSlug);
  if (!game) {
    main.replaceChildren("Loading...");
    game = await getGame(gameSlug);
  }

  if (!isCurrent())
    return;

  if (game === null)
    return showMessage("Game not found");

  document.title = `${game.name} leaderboard`;
  if (game.boards.length === 0)
    return showMessage("No leaderboards yet");

  const board = findBoard(game, boardSlug);
  if (!board)
    return showMessage("Leaderboard not found");

  const cached = getCachedLeaderboard(game.slug, board.slug);
  if (cached)
    renderGame(game, board, createScores(cached, board.format));
  else
    renderGame(game, board, "Loading...");

  const leaderboard = await refreshLeaderboard(game, board, cached);
  if (!isCurrent())
    return;

  if (leaderboard === null)
    return showMessage("Leaderboard not found");

  renderGame(game, board, createScores(leaderboard, board.format));
}
