import { getCachedGame, getCachedGames, getCachedLeaderboard, getGame, getGames, getLeaderboard } from "./api.js";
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

function createBackButton() {
  const button = createLink("All games", "/");
  button.className = "button";
  return button;
}

function getBoardUrl(game, board) {
  if (window.domainGame)
    return `/${board.slug}`;

  return `/${game.slug}/${board.slug}`;
}

function createBoardSelect(game, currentBoard) {
  const select = document.createElement("select");
  select.ariaLabel = "Leaderboard";
  for (const board of game.boards) {
    const isCurrent = board === currentBoard;
    select.add(new Option(board.name, getBoardUrl(game, board), isCurrent, isCurrent));
  }

  return select;
}

function createTable(entries, format) {
  const table = document.createElement("table");
  const header = table.createTHead().insertRow();
  for (const title of ["#", "Name", "Score", "Time"])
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

function createHeader(title) {
  const header = document.createElement("header");
  header.append(createElement("h1", title));
  return header;
}

function createSection(...content) {
  const section = document.createElement("section");
  section.append(...content);
  return section;
}

function showLoading() {
  main.replaceChildren(createSection(createElement("p", "Loading...")));
}

export function showMessage(message) {
  const section = createSection(createElement("p", message));
  if (!window.domainGame)
    section.append(createBackButton());

  main.replaceChildren(section);
}

function renderGames(games) {
  const list = document.createElement("ul");
  for (const game of games) {
    const item = document.createElement("li");
    const link = createLink("", `/${game.slug}`);
    link.append(createElement("span", game.name));
    item.dataset.game = game.slug;
    item.append(link);
    list.append(item);
  }

  main.replaceChildren(createHeader("Leaderboards"), list);
}

function findBoard(game, boardSlug) {
  if (!boardSlug)
    return game.boards[0];

  return game.boards.find(board => board.slug === boardSlug);
}

function renderGame(game, board, content) {
  const hadFocus = document.activeElement.matches("select");
  const header = createHeader(game.name);
  if (!window.domainGame)
    header.prepend(createBackButton());

  const section = createSection(content);
  if (game.boards.length > 1)
    section.prepend(createBoardSelect(game, board));

  main.replaceChildren(header, section);
  if (hadFocus)
    section.querySelector("select")?.focus();
}

function createScores(leaderboard, format) {
  if (leaderboard.entries.length === 0)
    return createElement("p", "No scores yet");

  return createTable(leaderboard.entries, format);
}

async function refresh(load, cached) {
  try {
    return await load();
  } catch (error) {
    if (cached)
      return cached;

    throw error;
  }
}

export async function showGames(isCurrent) {
  document.title = "Wahlgreen Leaderboards";
  const cached = getCachedGames();
  if (cached)
    renderGames(cached);
  else
    showLoading();

  const games = await refresh(getGames, cached);
  if (isCurrent())
    renderGames(games);
}

export async function showGame(gameSlug, boardSlug, isCurrent) {
  let game = getCachedGame(gameSlug);
  if (!game) {
    showLoading();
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
    renderGame(game, board, createElement("p", "Loading..."));

  const leaderboard = await refresh(() => getLeaderboard(game.slug, board.slug), cached);
  if (!isCurrent())
    return;

  if (leaderboard === null)
    return showMessage("Leaderboard not found");

  renderGame(game, board, createScores(leaderboard, board.format));
}
