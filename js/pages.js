import { getCachedGame, getCachedGames, getGame, getGames } from "./api.js";
import { createBoardView } from "./board.js";
import { createElement, createLoading, refresh } from "./elements.js";

const main = document.querySelector("main");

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
  main.replaceChildren(createSection(createLoading()));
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
    const logo = createElement("span", game.name);
    logo.className = "logo";

    const link = createLink("", `/${game.slug}`);
    link.className = "banner";
    link.append(logo);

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

function renderGame(game, board) {
  const hadFocus = document.activeElement.matches("select");
  const header = createHeader(game.name);
  if (!window.domainGame)
    header.prepend(createBackButton());

  const select = game.boards.length > 1 ? createBoardSelect(game, board) : null;
  const view = createBoardView(game, board, select);
  main.replaceChildren(header, createSection(...view.elements));
  if (hadFocus)
    select?.focus();

  return view;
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

  const view = renderGame(game, board);
  const leaderboard = await view.load();
  if (leaderboard === null && isCurrent())
    showMessage("Leaderboard not found");
}
