export const statuses = {
  unread: "Unread",
  reading: "Reading",
  hold: "On hold",
  read: "Read",
};

export const collections = {
  owned: "Owned",
  wishlist: "To buy",
  reading_list: "Reading list only",
};

export const routes = {
  library: "The shelves",
  "to-read": "To read",
  "on-hold": "On hold",
  "to-buy": "To buy",
  progress: "Reading progress",
};

export const collator = new Intl.Collator(undefined, { sensitivity: "base", numeric: true });

export const normalize = (value) => String(value ?? "")
  .normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();

export function shelfBooks(books, route) {
  switch (route) {
    case "to-read": return books.filter((book) => book.queued || book.collection === "reading_list");
    case "on-hold": return books.filter((book) => book.status === "hold");
    case "to-buy": return books.filter((book) => book.collection === "wishlist");
    default: return books.filter((book) => book.collection === "owned");
  }
}

export const unknown = "—";
const authorKey = (book) => book.author_sort || book.author;
const statusOrder = ["reading", "hold", "unread", "read"];
const byTitle = (a, b) => collator.compare(a.title, b.title);

export function arrange(books, { query, genre, language, status, sort }) {
  const queryTerms = normalize(query).trim().split(/\s+/u).filter(Boolean);
  const filtered = books.filter((book) => {
    if (genre && (book.genre || unknown) !== genre) return false;
    if (language && (book.language || unknown) !== language) return false;
    if (status === "not-read" ? book.status === "read" : status && book.status !== status) return false;
    const text = normalize([book.title, book.author, book.author_sort, book.genre, book.language, book.location].join(" "));
    return queryTerms.every((term) => text.includes(term));
  });
  if (sort === "author" || sort === "author-desc") {
    const direction = sort === "author" ? 1 : -1;
    filtered.sort((a, b) => {
      const aKey = authorKey(a);
      const bKey = authorKey(b);
      if (!aKey || !bKey) return Number(!aKey) - Number(!bKey) || byTitle(a, b);
      return direction * collator.compare(aKey, bKey) || byTitle(a, b);
    });
    return [[null, filtered]];
  }
  if (sort === "genre" || sort === "language" || sort === "status") {
    const groups = new Map();
    for (const book of filtered) {
      const group = book[sort] || unknown;
      if (!groups.has(group)) groups.set(group, []);
      groups.get(group).push(book);
    }
    const keys = sort === "status" ? statusOrder.filter((key) => groups.has(key))
      : [...groups.keys()].sort((a, b) => Number(a === unknown) - Number(b === unknown) || collator.compare(a, b));
    return keys.map((key) => [sort === "status" ? statuses[key] : key, groups.get(key).sort(byTitle)]);
  }
  filtered.sort((a, b) => (sort === "title-desc" ? -1 : 1) * byTitle(a, b));
  return [[null, filtered]];
}

export function shelfOptions(books, field) {
  return [...new Set(books.map((book) => book[field] || unknown))]
    .sort((a, b) => Number(a === unknown) - Number(b === unknown) || collator.compare(a, b));
}

export function summarize(books) {
  const owned = shelfBooks(books, "library");
  const counts = Object.fromEntries(Object.keys(statuses).map((status) => [status, 0]));
  for (const book of owned) counts[book.status]++;
  return {
    total: owned.length,
    ...counts,
    percent: owned.length ? Math.round(100 * counts.read / owned.length) : 0,
    current: books.filter((book) => book.status === "reading").sort(byTitle),
    recent: owned.filter((book) => book.status === "read" && book.finished_on)
      .sort((a, b) => b.finished_on.localeCompare(a.finished_on) || byTitle(a, b)).slice(0, 8),
  };
}

export function pagePercent(book) {
  if (book.status === "read") return 100;
  if (!book.pages || book.current_page === null) return null;
  return Math.round(book.current_page / book.pages * 100);
}
