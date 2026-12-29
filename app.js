const api = "https://api.wahlgreen.dev/leaderboard";
const games = [
  { slug: "mgm", name: "MGM" }
];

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

async function fetchJson(path) {
  const response = await fetch(`${api}/${path}`);
  if (response.status === 404)
    return null;

  if (!response.ok)
    throw new Error(`API returned ${response.status}`);

  return response.json();
}

function formatValue(value, format) {
  if (format !== "timeMs")
    return value.toLocaleString("en");

  const minutes = Math.floor(value / 60000);
  const seconds = Math.floor(value / 1000) % 60;
  const milliseconds = value % 1000;
  return `${minutes}:${String(seconds).padStart(2, "0")}.${String(milliseconds).padStart(3, "0")}`;
}

function formatAge(date) {
  const units = [
    ["year", 31536000],
    ["month", 2592000],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60]
  ];
  const formatter = new Intl.RelativeTimeFormat("en");
  const seconds = Math.floor((Date.now() - new Date(date)) / 1000);

  for (const [unit, unitSeconds] of units) {
    if (seconds >= unitSeconds)
      return formatter.format(-Math.floor(seconds / unitSeconds), unit);
  }

  return "just now";
}

function showMessage(message) {
  main.replaceChildren(createElement("p", message), createLink("All games", "/"));
}

function showGames() {
  const list = document.createElement("ul");
  for (const game of games) {
    const item = document.createElement("li");
    item.append(createLink(game.name, `/${game.slug}`));
    list.append(item);
  }

  main.replaceChildren(createElement("h1", "Leaderboards"), list);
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
  for (const title of ["Rank", "Name", "Score", "Achieved"])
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

async function showGame(gameSlug, boardSlug) {
  const game = await fetchJson(encodeURIComponent(gameSlug));
  if (game === null)
    return showMessage("Game not found");

  document.title = `${game.name} leaderboard`;
  if (game.boards.length === 0)
    return showMessage("No leaderboards yet");

  let board = game.boards[0];
  if (boardSlug)
    board = game.boards.find(gameBoard => gameBoard.slug === boardSlug);

  if (!board)
    return showMessage("Leaderboard not found");

  const leaderboard = await fetchJson(`${game.slug}/${board.slug}?limit=100`);
  if (leaderboard === null)
    return showMessage("Leaderboard not found");

  main.replaceChildren(createLink("All games", "/"), createElement("h1", game.name));
  if (game.boards.length > 1)
    main.append(createTabs(game, board));

  if (leaderboard.entries.length === 0)
    main.append(createElement("p", "No scores yet"));
  else
    main.append(createTable(leaderboard.entries, board.format));
}

async function start() {
  const [gameSlug, boardSlug] = location.pathname.split("/").filter(Boolean).map(decodeURIComponent);
  if (!gameSlug)
    return showGames();

  await showGame(gameSlug, boardSlug);
}

start().catch(() => showMessage("Could not load the leaderboard"));
