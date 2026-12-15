import { config } from "./config.js";
import { arrange, collections, pagePercent, routes, shelfBooks, shelfOptions, statuses, summarize, unknown } from "./model.js";
import { clearCache, connectLibrary, readCache, writeCache } from "./store.js";

const $ = (id) => document.getElementById(id);
const store = connectLibrary(config);
const auth = store.supabase.auth;
const preferences = readCache("burrow-view", {});
const state = {
  session: null, books: [], loaded: false, readError: false, route: "library", register: false,
  view: preferences.view === "list" ? "list" : "shelves",
  sort: preferences.sort ?? "title", query: "", genre: "", language: "", status: "",
};
let readSequence = 0;
let lastRead = 0;
let shelfWidth = 0;
let toastTimer;
let installation;
let dialogOpener;

const iconPaths = {
  library: '<path d="M3 19h18M5 16V5h4v11m2 0V8h4v8m2 0-1-9 3-.4 1.5 9.4"/>',
  bookmark: '<path d="M6 4h12v16l-6-4-6 4V4Z"/>',
  pause: '<path d="M9 6H6v12h3zM18 6h-3v12h3z"/>',
  progress: '<path d="M4 19h16M7 15v-4m5 4V7m5 8V4"/>',
  bag: '<path d="M5 8h14l1 12H4L5 8Zm4 1V6a3 3 0 0 1 6 0v3"/>',
  download: '<path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4"/>',
  import: '<path d="M12 3v13m-4-4 4 4 4-4M4 17v3h16v-3"/>',
  signout: '<path d="M11 4H5v16h6m1-8h8m-3-3 3 3-3 3"/>',
  door: '<path d="M4 20h16M6 20v-8a6 6 0 0 1 12 0v8m-5-6h.1"/>',
  search: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4 4"/>',
  sort: '<path d="M8 5v14m-3-3 3 3 3-3m5 3V5m-3 3 3-3 3 3"/>',
  filter: '<path d="M4 6h16M7 12h10m-7 6h4"/><circle cx="8" cy="6" r="1.5" fill="currentColor"/><circle cx="15" cy="12" r="1.5" fill="currentColor"/>',
  list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.1M4 12h.1M4 18h.1"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  dots: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  edit: '<path d="m5 16-1 4 4-1L19 8l-3-3L5 16Zm9-9 3 3"/>',
  check: '<path d="m5 12 4 4 10-10"/>',
  leaf: '<path d="M4 19c5-6 10-7 15-13M6 15C5 8 10 4 20 4c0 8-4 13-12 12"/>',
};

function icon(name) {
  return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + iconPaths[name] + '</svg>';
}

function escape(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

function toggle(id, shown) { $(id).hidden = !shown; }
function readableError(error) {
  return navigator.onLine ? error.message || "Something went wrong. Please try again."
    : "You’re offline. Reconnect to save changes.";
}
function focusView() { $("main").focus({ preventScroll: true }); }

async function openEntrance() {
  const inside = $("inside");
  if (!inside.hidden) return;

  const entrance = $("entrance");
  inside.hidden = false;
  entrance.classList.add("opening");
  await Promise.allSettled(entrance.getAnimations().map((animation) => animation.finished));

  entrance.hidden = true;
  inside.inert = false;
  if (state.session) focusView();
  else $("welcome-heading").focus({ preventScroll: true });
}

function notify(message) {
  $("toast").textContent = message;
  toggle("toast", true);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toggle("toast", false), 3500);
}

function syncLabel(text, mode = "") {
  $("sync-status").textContent = text;
  $("sync-status").dataset.mode = mode;
}

function catalogKey(id) { return "burrow-books-v1:" + id; }

function storeBooks(books) {
  state.books = books;
  state.loaded = true;
  writeCache(catalogKey(state.session.user.id), books);
}

async function refresh() {
  if (!state.session) return;
  const account = state.session.user.id;
  const sequence = ++readSequence;
  if (!state.loaded) syncLabel("Opening library…", "busy");
  try {
    const books = await store.read();
    if (account !== state.session?.user.id || sequence !== readSequence) return;
    storeBooks(books);
    state.readError = false;
    lastRead = Date.now();
    syncLabel("Synced", "ready");
    render();
  } catch (error) {
    if (account !== state.session?.user.id || sequence !== readSequence) return;
    state.readError = true;
    syncLabel(navigator.onLine ? "Sync unavailable" : "Offline", "offline");
    render();
  }
}

function sessionChanged(session) {
  const previous = state.session?.user.id;
  state.session = session;
  const account = session?.user.id;
  if (account === previous) return;
  if (previous) clearCache(catalogKey(previous));
  ++readSequence;
  lastRead = 0;
  state.books = account ? readCache(catalogKey(account), null) : null;
  state.loaded = state.books !== null;
  state.books ??= [];
  state.readError = false;
  toggle("welcome", !account);
  toggle("shell", !!account);
  if (account) {
    $("sign-in").reset();
    setRoute();
    refresh();
  } else {
    closeDialog();
    $("auth-error").textContent = "";
  }
}

function setRoute({ focus = false } = {}) {
  const hash = location.hash.slice(1);
  state.route = Object.hasOwn(routes, hash) ? hash : "library";
  state.query = state.genre = state.language = state.status = "";
  $("query").value = "";
  $("filter-toggle").setAttribute("aria-expanded", "false");
  toggle("filters", false);
  $("account-menu").open = false;
  if (state.session) {
    render();
    if (focus) {
      window.scrollTo(0, 0);
      focusView();
    }
  }
}

function render() {
  for (const link of document.querySelectorAll("[data-route]")) {
    if (link.dataset.route === state.route) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  for (const counter of document.querySelectorAll("[data-count]")) {
    counter.textContent = state.loaded ? shelfBooks(state.books, counter.dataset.count).length : "";
  }
  document.title = state.route === "library" ? "Zoë’s Bookhouse" : routes[state.route] + " · Zoë’s Bookhouse";
  toggle("hero", state.route === "library");
  toggle("catalog", state.route !== "progress");
  toggle("progress-page", state.route === "progress");

  const totals = summarize(state.books);
  if (state.route === "progress") {
    renderProgress(totals);
    return;
  }
  $("hero-stats").innerHTML = state.loaded
    ? '<span>' + icon("library") + ' ' + totals.total + ' books</span><a href="#progress">' + icon("leaf") + ' ' + totals.read + ' read</a>'
    : "";
  $("shelf-heading").textContent = routes[state.route];
  updateFilterOptions();
  renderResults();
}

function options(values, selected) {
  return Object.entries(values).map(([value, label]) =>
    '<option value="' + escape(value) + '"' + (value === selected ? " selected" : "") + ">" + escape(label) + "</option>"
  ).join("");
}

function updateFilterOptions() {
  const books = shelfBooks(state.books, state.route);
  for (const field of ["genre", "language"]) {
    const choices = shelfOptions(books, field);
    if (state[field] && !choices.includes(state[field])) state[field] = "";
    $(field).innerHTML = options({
      "": field === "genre" ? "All genres" : "All languages",
      ...Object.fromEntries(choices.map((choice) => [choice, choice === unknown ? "Unspecified" : choice])),
    }, state[field]);
  }
  $("status").innerHTML = options({ "": "Any status", "not-read": "Not yet read", ...statuses }, state.status);
  $("sort").value = state.sort;
  if (!$("sort").value) {
    state.sort = "title";
    $("sort").value = "title";
  }
  for (const toggle of document.querySelectorAll("[data-view]")) {
    toggle.setAttribute("aria-pressed", String(state.view === toggle.dataset.view));
  }
}

function renderResults() {
  if (!state.session || state.route === "progress") return;
  const books = shelfBooks(state.books, state.route);
  const filtered = state.query || state.genre || state.language || state.status;
  const groups = arrange(books, state);
  const count = groups.reduce((total, [, group]) => total + group.length, 0);
  const selectedFilters = ["genre", "language", "status"].filter((field) => state[field]).length;
  $("filter-count").textContent = selectedFilters;
  toggle("filter-count", selectedFilters > 0);
  toggle("toolbar", state.loaded && books.length > 0);
  if (!books.length) {
    toggle("filters", false);
    $("filter-toggle").setAttribute("aria-expanded", "false");
  }
  $("shelf-count").textContent = state.loaded
    ? (filtered ? count + " of " + books.length + " books" : count + (count === 1 ? " book" : " books"))
    : "";

  if (!state.loaded) {
    $("results").innerHTML = loadingPanel();
  } else if (books.length === 0) {
    $("results").innerHTML = emptyShelf();
  } else if (!count) {
    $("results").innerHTML = '<div class="empty-state">' + icon("search") + '<h3>No matching books</h3>' +
      '<button class="button" type="button" data-action="clear-filters">Clear search and filters</button></div>';
  } else {
    $("results").innerHTML = groups.map(([label, booksInGroup]) =>
      '<section class="book-group">' +
      (label ? '<h3 class="group-title">' + escape(label) + ' <span>' + booksInGroup.length + '</span></h3>' : "") +
      (state.view === "shelves" ? drawShelves(booksInGroup) : drawList(booksInGroup)) +
      "</section>"
    ).join("");
  }
}

function loadingPanel() {
  return state.readError
    ? '<div class="empty-state">' + icon("library") + '<h3>Your library couldn’t load</h3><button class="button" data-action="retry">Try again</button></div>'
    : '<div class="empty-state loading" role="status">Opening your library…</div>';
}

function emptyShelf() {
  const emptyNotes = {
    "to-read": "Set aside a book with the To read button in its details.",
    "on-hold": "Choose On hold as the reading status when you edit a book.",
    "to-buy": "Add a book here to keep it on your wishlist.",
  };
  const isNewLibrary = state.route === "library" && state.books.length === 0;
  return '<div class="empty-state">' + icon(isNewLibrary ? "door" : "library") +
    "<h3>" + (isNewLibrary ? "Bring in your books" : "This shelf is empty") + "</h3>" +
    (isNewLibrary
      ? '<p>Enter your one-time import code to bring in the books from your spreadsheet.</p><button class="button primary" data-action="import">Import my library</button>'
      : '<p>' + (emptyNotes[state.route] ?? "Add a book to start filling your shelves.") + '</p>') + "</div>";
}

const palette = [
  ["#794438", "#f7dfaa"], ["#47533b", "#efe0b2"], ["#36545a", "#f5deab"], ["#825630", "#fae4b8"],
  ["#5e414e", "#f3dcb9"], ["#596942", "#f9e8b8"], ["#3c485a", "#f4dfa9"], ["#94603d", "#fbedc8"],
  ["#773e4d", "#ffe4b0"], ["#aca078", "#30261c"], ["#516661", "#fff0c7"], ["#4c392e", "#f7dfaa"],
];

function spineDesign(book) {
  let shade = 0;
  for (const character of book.id || book.title) shade = (Math.imul(shade, 31) + character.codePointAt(0)) >>> 0;
  const [color, ink] = palette[shade % palette.length];
  const width = 34 + shade % 17 + (book.title.length > 35 ? 8 : 0);
  const height = 141 + (shade >>> 8) % 35 + (book.title.length > 60 ? 10 : 0);
  return { width, height, color, ink, bands: (shade >>> 13) % 3 };
}

function drawShelves(books) {
  const width = Math.max(185, $("results").clientWidth - 38);
  const rows = [[]];
  let used = 0;
  for (const book of books) {
    const spine = spineDesign(book);
    if (used && used + spine.width > width) {
      rows.push([]);
      used = 0;
    }
    used += spine.width + 4;
    rows[rows.length - 1].push([book, spine]);
  }
  return '<div class="bookcase">' + rows.map((row) =>
    '<div class="shelf"><div class="shelf-books">' + row.map(([book, spine]) =>
      '<button type="button" class="spine spine-' + spine.bands + '" data-book="' + escape(book.id) +
      '" title="' + escape(book.title + (book.author ? " · " + book.author : "")) + '" aria-label="' + escape(book.title + (book.author ? " by " + book.author : "")) +
      '" style="--w:' + spine.width + "px;--h:" + spine.height + "px;--cover:" + spine.color + ";--ink:" + spine.ink + ';">' +
      '<span class="spine-decoration" aria-hidden="true"></span><span class="spine-title" dir="auto">' + escape(book.title) + '</span>' +
      '<span class="spine-colophon" aria-hidden="true">◇</span></button>'
    ).join("") + '</div><div class="shelf-board" aria-hidden="true"></div></div>'
  ).join("") + '</div>';
}

function statusTag(status) {
  return '<span class="status-tag status-' + status + '">' + statuses[status] + "</span>";
}

function drawList(books) {
  return '<div class="list-wrap"><table class="book-list"><thead><tr>' +
    '<th scope="col">Title</th><th scope="col">Author</th><th scope="col">Genre</th>' +
    '<th scope="col">Language</th><th scope="col">Status</th></tr></thead><tbody>' +
    books.map((book) =>
      '<tr><td><button class="book-link" data-book="' + escape(book.id) + '">' + escape(book.title) + "</button>" +
      '<span class="list-mobile-meta">' + escape([book.author, book.genre, book.language].filter(Boolean).join(" · ")) + "</span></td>" +
      "<td>" + escape(book.author || unknown) + "</td><td>" + escape(book.genre || unknown) + "</td>" +
      "<td>" + escape(book.language || unknown) + "</td><td>" + statusTag(book.status) + "</td></tr>"
    ).join("") + "</tbody></table></div>";
}

function pageLabel(book) {
  if (book.current_page !== null && book.pages) return book.current_page + " of " + book.pages + " pages";
  if (book.current_page !== null) return "Page " + book.current_page;
  if (book.pages) return book.pages + " pages";
  return "Add your page number";
}

function renderProgress(totals) {
  const heading = '<div class="section-heading page-heading"><div><h1 id="progress-heading">Reading progress</h1></div></div>';
  if (!state.loaded) {
    $("progress-page").innerHTML = heading + loadingPanel();
    return;
  }
  const summary = Object.entries(statuses).map(([key, label]) =>
    '<li><span class="status-dot status-' + key + '"></span><span>' + label + '</span><strong>' + totals[key] + '</strong></li>'
  ).join("");
  const current = totals.current.map((book) => {
    const ratio = pagePercent(book);
    return '<button class="reading-card" type="button" data-book="' + escape(book.id) + '">' +
      '<span class="mini-cover" style="--cover:' + spineDesign(book).color + '">' + icon("bookmark") + "</span>" +
      '<span class="reading-info"><strong>' + escape(book.title) + '</strong><span>' + escape(book.author) +
      '</span><span class="reading-track" aria-hidden="true"><span style="width:' + (ratio ?? 0) + '%"></span></span>' +
      '<small>' + pageLabel(book) + (ratio === null ? "" : " · " + ratio + "%") + "</small></span></button>";
  }).join("");
  const dates = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeZone: "UTC" });
  const recent = totals.recent.map((book) =>
    '<li><button class="book-link" data-book="' + escape(book.id) + '">' + escape(book.title) + "</button>" +
    '<time datetime="' + escape(book.finished_on) + '">' + dates.format(new Date(book.finished_on + "T00:00:00Z")) + "</time></li>"
  ).join("");
  $("progress-page").innerHTML = heading +
    '<div class="progress-overview"><div class="progress-ring" style="--percent:' + totals.percent + '%"><div><strong>' +
    totals.percent + '%</strong><span>of library read</span></div></div><div class="progress-numbers"><h2>' + totals.read +
    ' of ' + totals.total + ' books read</h2><ul>' + summary + '</ul></div></div>' +
    '<section class="progress-section"><h2>Currently reading</h2>' +
    (current ? '<div class="reading-grid">' + current + '</div>' : '<p class="subtle">Set a book’s status to Reading to track it here.</p>') +
    '</section>' + (recent ? '<section class="progress-section"><h2>Recently finished</h2><ul class="recent-list">' + recent + '</ul></section>' : "");
}

function showDialog(title, body, classes = "") {
  if (!$("dialog").open) dialogOpener = document.activeElement;
  $("dialog").className = "dialog " + classes;
  $("dialog-content").innerHTML = '<div class="dialog-header"><h2 id="dialog-title">' + title +
    '</h2><button class="icon-button" data-action="close" type="button" aria-label="Close">' + icon("close") +
    '</button></div>' + body;
  if (!$("dialog").open) $("dialog").showModal();
}

function closeDialog() {
  if ($("dialog").open) $("dialog").close();
}

function dialogError(error) {
  const output = $("dialog-error");
  if (output) output.textContent = readableError(error);
}

function openBook(book) {
  const fields = [
    ["Genre", book.genre], ["Language", book.language], ["Publication date", book.publication],
    ["Location", book.location], ["Author sort name", book.author_sort],
    ["Collection", collections[book.collection]], ["Finished", book.finished_on],
  ].filter(([, value]) => value);
  const queued = book.queued || book.collection === "reading_list";
  const hasProgress = book.pages || book.current_page !== null || book.status === "reading";
  const ratio = pagePercent(book);
  showDialog("Book details", '<div class="book-detail" data-open-book="' + escape(book.id) + '">' +
    '<div class="detail-cover" style="--cover:' + spineDesign(book).color + '">' + icon("bookmark") + '</div>' +
    '<div class="detail-title">' + statusTag(book.status) + '<h3>' + escape(book.title) + '</h3>' +
    (book.author ? '<p>' + escape(book.author) + '</p>' : "") + '</div></div>' +
    '<dl class="book-facts">' + fields.map(([label, value]) => '<div><dt>' + label + '</dt><dd>' + escape(value) + '</dd></div>').join("") + '</dl>' +
    (hasProgress ? '<div class="detail-progress"><strong>Reading progress</strong><span>' + pageLabel(book) + '</span>' +
      (ratio === null ? "" : '<progress aria-label="Reading progress" max="100" value="' + ratio + '"></progress>') + '</div>' : "") +
    (book.notes ? '<div class="book-notes"><strong>Notes</strong><p>' + escape(book.notes) + '</p></div>' : "") +
    '<p id="dialog-error" class="form-message" role="alert"></p><div class="dialog-actions detail-actions">' +
    (book.collection === "reading_list" ? "" :
      '<button class="button" data-action="queue" type="button" aria-pressed="' + queued + '">' + icon(queued ? "check" : "bookmark") + ' To read</button>') +
    (book.collection === "wishlist" ? '<button class="button" data-action="acquired" type="button">' + icon("check") + ' Mark as owned</button>' : "") +
    '<button class="button primary" data-action="edit" type="button">' + icon("edit") + ' Edit book</button></div>', "book-dialog");
}

function openEditor(book = null) {
  const current = book ?? {
    title: "", author: "", author_sort: "", genre: "", language: "", publication: "", location: "",
    collection: state.route === "to-buy" ? "wishlist" : "owned",
    status: state.route === "on-hold" ? "hold" : "unread", queued: state.route === "to-read",
    current_page: null, pages: null, notes: "", finished_on: null,
  };
  const textInput = (name, label, extra = "") => '<label>' + label + '<input name="' + name +
    '" maxlength="1000" ' + extra + ' value="' + escape(current[name]) + '"></label>';

  showDialog(book ? "Edit book" : "Add a book", '<form id="book-form" class="book-form">' +
    '<div class="form-grid"><div class="full">' + textInput("title", "Title", "required autofocus") + '</div>' +
    textInput("author", "Author") + textInput("author_sort", "Sort author as", 'placeholder="Usually the surname"') +
    textInput("genre", "Genre", 'list="genres"') + textInput("language", "Language", 'list="languages"') +
    textInput("publication", "Publication date") + textInput("location", "Location") +
    '<label>Collection <select name="collection">' + options(collections, current.collection) + '</select></label>' +
    '<label>Reading status <select name="status">' + options(statuses, current.status) + '</select></label>' +
    '<label>Current page <input name="current_page" type="number" min="0" max="2147483647" value="' + escape(current.current_page) + '"></label>' +
    '<label>Total pages <input name="pages" type="number" min="1" max="2147483647" value="' + escape(current.pages) + '"></label>' +
    '<label>Date finished <input name="finished_on" type="date" value="' + escape(current.finished_on) + '"></label>' +
    '<label class="checkbox"><input name="queued" type="checkbox" ' + (current.queued ? "checked" : "") + '> To read shelf</label>' +
    '<label class="full">Notes <textarea name="notes" rows="3" maxlength="20000">' + escape(current.notes) + '</textarea></label>' +
    '</div>' + ["genre", "language"].map((field) => '<datalist id="' + field + 's">' +
      shelfOptions(state.books, field).filter((value) => value !== unknown)
        .map((value) => '<option value="' + escape(value) + '"></option>').join("") + '</datalist>').join("") +
    '<p id="dialog-error" class="form-message" role="alert"></p><div class="dialog-actions">' +
    (book ? '<button class="text-button danger" type="button" id="remove-book">Remove book</button>' : "") +
    '<button class="button" type="button" id="cancel-edit">Cancel</button><button type="submit" class="button primary">Save book</button></div></form>', "editor-dialog");

  const form = $("book-form");
  const setQueue = () => {
    const listOnly = form.elements.collection.value === "reading_list";
    form.elements.queued.disabled = listOnly;
    if (listOnly) form.elements.queued.checked = true;
  };
  setQueue();
  form.elements.collection.addEventListener("change", setQueue);
  $("cancel-edit").onclick = () => book ? openBook(book) : closeDialog();
  if (book) $("remove-book").onclick = () => confirmRemoval(book);
  form.onsubmit = async (event) => {
    event.preventDefault();
    const values = new FormData(form);
    const data = Object.fromEntries(["title", "author", "author_sort", "genre", "language", "publication", "location", "collection", "status", "notes"]
      .map((key) => [key, String(values.get(key) ?? "").trim()]));
    const integer = (name) => values.get(name) === "" ? null : Number(values.get(name));
    data.pages = integer("pages");
    data.current_page = integer("current_page");
    data.queued = form.elements.queued.checked;
    data.finished_on = data.status === "read" ? values.get("finished_on") || null : null;
    if (data.status === "read" && !data.finished_on && current.status !== "read") {
      const now = new Date();
      data.finished_on = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
        .map((part) => String(part).padStart(2, "0")).join("-");
    }
    if (!data.title) return dialogError(new Error("Enter a title."));
    if (data.pages !== null && data.current_page > data.pages) {
      return dialogError(new Error("The current page must be within the total page count."));
    }
    await updateBook(data, book, form.querySelector('[type="submit"]'));
  };
  form.elements.title.focus();
}

async function updateBook(data, book, button) {
  const account = state.session?.user.id;
  button.disabled = true;
  try {
    const saved = await store.save(data, book);
    if (account !== state.session?.user.id) return;
    ++readSequence;
    storeBooks([...state.books.filter((item) => item.id !== saved.id), saved]);
    syncLabel("Synced", "ready");
    render();
    if (book) openBook(saved);
    else closeDialog();
    notify(book ? "Book updated" : "Book added");
  } catch (error) {
    dialogError(error);
    button.disabled = false;
  }
}

function confirmRemoval(book) {
  showDialog("Remove this book?", '<p><strong>' + escape(book.title) +
    '</strong> will be removed from your library and reading progress.</p>' +
    '<p id="dialog-error" class="form-message" role="alert"></p><div class="dialog-actions"><button class="button" id="cancel-remove">Cancel</button>' +
    '<button class="button danger-button" id="confirm-remove">Remove book</button></div>');
  $("cancel-remove").onclick = () => openEditor(book);
  $("confirm-remove").onclick = async (event) => {
    const button = event.currentTarget;
    const account = state.session?.user.id;
    button.disabled = true;
    try {
      await store.remove(book);
      if (account !== state.session?.user.id) return;
      ++readSequence;
      storeBooks(state.books.filter((item) => item.id !== book.id));
      render();
      closeDialog();
      notify("Book removed");
    } catch (error) {
      dialogError(error);
      button.disabled = false;
    }
  };
}

function openImport() {
  showDialog("Import your library", '<form id="import-form" class="dialog-form">' +
    '<p>Redeem your one-time code to add your spreadsheet catalog to this account.</p>' +
    '<label>Import code <input name="code" required minlength="32" maxlength="32" autocomplete="off" autocapitalize="none" spellcheck="false"></label>' +
    '<p id="dialog-error" class="form-message" role="alert"></p><div class="dialog-actions"><button class="button primary" type="submit">Import books</button></div></form>');
  $("import-form").onsubmit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const button = form.querySelector("button");
    button.disabled = true;
    try {
      const count = await store.claim(form.elements.code.value);
      closeDialog();
      await refresh();
      notify(count + " books imported");
    } catch (error) {
      dialogError(error);
      button.disabled = false;
    }
  };
}

async function installApp() {
  if (installation) {
    await installation.prompt();
    installation = null;
    return;
  }
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  showDialog("Install Zoë’s Bookhouse", standalone ? "<p>Zoë’s Bookhouse is already open as an app.</p>" :
    '<ul class="install-steps"><li><strong>iPhone or iPad</strong> Open in Safari and choose <b>Share → Add to Home Screen</b>.</li>' +
    '<li><strong>Android</strong> In Chrome, open the browser menu and choose <b>Install app</b> or <b>Add to Home screen</b>.</li>' +
    '<li><strong>Laptop</strong> In Chrome or Edge, look for the install icon in the address bar or the app menu.</li></ul>');
}

async function action(name, button) {
  const openId = $("dialog-content").querySelector("[data-open-book]")?.dataset.openBook;
  const book = state.books.find((item) => item.id === openId);
  switch (name) {
    case "add": openEditor(); break;
    case "edit": if (book) openEditor(book); break;
    case "queue": if (book) await updateBook({ queued: !book.queued }, book, button); break;
    case "acquired": if (book) await updateBook({ collection: "owned" }, book, button); break;
    case "close": closeDialog(); break;
    case "import": openImport(); break;
    case "install": await installApp(); break;
    case "retry": await refresh(); break;
    case "clear-filters":
      state.query = state.genre = state.language = state.status = "";
      $("query").value = "";
      updateFilterOptions();
      renderResults();
      $("query").focus();
      break;
    case "sign-out": {
      const { error } = await auth.signOut({ scope: "local" });
      if (error) notify(readableError(error));
      break;
    }
  }
}

document.querySelectorAll("[data-icon]").forEach((node) => { node.innerHTML = icon(node.dataset.icon); });
$("open-door").addEventListener("click", openEntrance);

$("sign-in").onsubmit = async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('[type="submit"]');
  button.disabled = true;
  $("auth-error").textContent = "";
  const credentials = { email: form.elements.email.value.trim(), password: form.elements.password.value };
  try {
    if (state.register) {
      const { data, error } = await auth.signUp(credentials);
      if (error) throw error;
      if (!data.session) {
        $("auth-error").textContent = "Check your email to confirm your account, then return here to sign in.";
        setAuthMode(false);
      }
    } else {
      const { error } = await auth.signInWithPassword(credentials);
      if (error) throw error;
    }
  } catch (error) {
    $("auth-error").textContent = readableError(error);
  } finally {
    button.disabled = false;
  }
};

function setAuthMode(register) {
  state.register = register;
  $("auth-mode").textContent = register ? "Back to sign in" : "Create an account";
  $("auth-submit").textContent = register ? "Create account" : "Enter the library";
  $("sign-in").elements.password.autocomplete = register ? "new-password" : "current-password";
  $("sign-in").elements.password.minLength = register ? 8 : 0;
}

$("auth-mode").onclick = () => {
  $("auth-error").textContent = "";
  setAuthMode(!state.register);
};

document.addEventListener("click", (event) => {
  const target = event.target.closest("[data-book], [data-action], [data-view]");
  if (!target) {
    if (!event.target.closest("#account-menu")) $("account-menu").open = false;
    return;
  }
  if (target.dataset.book) {
    const book = state.books.find((item) => item.id === target.dataset.book);
    if (book) openBook(book);
  } else if (target.dataset.action) {
    $("account-menu").open = false;
    void action(target.dataset.action, target);
  } else {
    state.view = target.dataset.view;
    writeCache("burrow-view", { view: state.view, sort: state.sort });
    updateFilterOptions();
    renderResults();
  }
});

$("dialog").addEventListener("close", () => {
  if (dialogOpener?.isConnected) dialogOpener.focus();
  else if (state.session) focusView();
});
$("filter-toggle").onclick = () => {
  const show = $("filters").hidden;
  $("filter-toggle").setAttribute("aria-expanded", String(show));
  toggle("filters", show);
};
$("query").oninput = (event) => {
  state.query = event.target.value;
  renderResults();
};
for (const field of ["genre", "language", "status", "sort"]) {
  $(field).onchange = (event) => {
    state[field] = event.target.value;
    if (field === "sort") writeCache("burrow-view", { view: state.view, sort: state.sort });
    renderResults();
  };
}

window.addEventListener("hashchange", () => setRoute({ focus: true }));
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installation = event;
});
window.addEventListener("online", refresh);
window.addEventListener("offline", () => syncLabel("Offline", "offline"));
window.addEventListener("focus", () => {
  if (Date.now() - lastRead > 10000) void refresh();
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && Date.now() - lastRead > 10000) void refresh();
});

new ResizeObserver(([entry]) => {
  const width = Math.round(entry.contentRect.width);
  if (width && width !== shelfWidth && state.view === "shelves") {
    shelfWidth = width;
    renderResults();
  }
}).observe($("results"));

auth.onAuthStateChange((_event, session) => {
  setTimeout(() => sessionChanged(session), 0);
});
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}
