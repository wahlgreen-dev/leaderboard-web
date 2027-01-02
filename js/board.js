import { getCachedLeaderboard, getLeaderboard } from "./api.js";
import { createElement, createLoading, refresh } from "./elements.js";
import { formatAge, formatValue } from "./format.js";

const searchDelay = 250;

function createCell(tag, text, column) {
  const cell = createElement(tag, text);
  cell.className = column;
  return cell;
}

function createAgeCell(date) {
  const long = createElement("span", formatAge(date, "long"));
  long.className = "long-age";

  const short = createElement("span", formatAge(date, "narrow"));
  short.className = "short-age";

  const cell = createCell("td", "", "time");
  cell.append(long, short);
  return cell;
}

function createTable(entries, format) {
  const table = document.createElement("table");
  const highestRank = entries.at(-1).rank;
  table.style.setProperty("--rank-digits", String(highestRank).length);

  const header = table.createTHead().insertRow();
  header.append(createCell("th", "#", "rank"));
  header.append(createCell("th", "Name", "name"));
  header.append(createCell("th", "Score", "score"));
  header.append(createCell("th", "Time", "time"));

  const body = table.createTBody();
  for (const entry of entries) {
    const row = body.insertRow();
    row.append(createCell("td", entry.rank, "rank"));
    row.append(createCell("td", entry.displayName, "name"));
    row.append(createCell("td", formatValue(entry.value, format), "score"));
    row.append(createAgeCell(entry.achievedAt));
  }

  return table;
}

function createSearchField(onSearch) {
  const field = document.createElement("input");
  field.type = "search";
  field.placeholder = "Find player";
  field.ariaLabel = "Find player";
  field.maxLength = 32;

  let timer;
  field.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(() => onSearch(field.value.trim()), searchDelay);
  });

  return field;
}

function createShowMoreButton(onClick) {
  const button = createElement("button", "Show more");
  button.className = "button show-more";
  button.addEventListener("click", onClick);
  return button;
}

export function createBoardView(game, board, select) {
  const scores = document.createElement("div");
  const toolbar = document.createElement("div");
  toolbar.className = "toolbar";
  toolbar.append(...select ? [select] : [], createSearchField(search));

  let searchText = "";
  let latestRequest = 0;

  function show(entries, total) {
    if (entries.length === 0) {
      scores.replaceChildren(createElement("p", searchText ? "No players found" : "No scores yet"));
      return;
    }

    scores.replaceChildren(createTable(entries, board.format));
    if (entries.length < total)
      scores.append(createShowMoreButton(event => showMore(event.target, entries)));
  }

  async function load() {
    latestRequest++;
    const request = latestRequest;
    const cached = getCachedLeaderboard(game.slug, board.slug, searchText);
    if (cached)
      show(cached.entries, cached.total);

    const leaderboard = await refresh(() => getLeaderboard(game.slug, board.slug, searchText), cached);
    if (leaderboard && request === latestRequest)
      show(leaderboard.entries, leaderboard.total);

    return leaderboard;
  }

  async function search(text) {
    if (text === searchText)
      return;

    searchText = text;
    try {
      await load();
    } catch {
      scores.replaceChildren(createElement("p", "Could not search"));
    }
  }

  async function showMore(button, entries) {
    const request = latestRequest;
    button.disabled = true;
    try {
      const page = await getLeaderboard(game.slug, board.slug, searchText, entries.length);
      if (request === latestRequest)
        show([...entries, ...page.entries], page.total);
    } catch {
      button.disabled = false;
    }
  }

  scores.append(createLoading());
  return { elements: [toolbar, scores], load };
}
