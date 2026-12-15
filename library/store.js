export const libraryFields = [
  "id", "title", "author", "author_sort", "genre", "language", "publication",
  "location", "status", "collection", "queued", "pages", "current_page", "finished_on",
  "notes", "version", "updated_at",
].join(",");

export function connectLibrary(config) {
  const supabase = window.supabase.createClient(config.url, config.key, {
    auth: { storageKey: "burrow-session-v1", detectSessionInUrl: false },
  });

  function check(result) {
    if (result.error) throw result.error;
    return result.data;
  }

  return {
    supabase,
    async read() {
      const books = [];
      const batchSize = 500;
      for (;;) {
        let query = supabase.from("burrow_books").select(libraryFields).order("id").limit(batchSize);
        if (books.length) query = query.gt("id", books.at(-1).id);
        const batch = check(await query);
        books.push(...batch);
        if (batch.length < batchSize) return books;
      }
    },
    async save(data, previous) {
      const records = supabase.from("burrow_books");
      const change = previous
        ? records.update(data).eq("id", previous.id).eq("version", previous.version)
        : records.insert({ ...data, id: crypto.randomUUID() });
      const book = check(await change.select(libraryFields).maybeSingle());
      if (!book) throw new Error("This book changed on another device. Reopen it to see the latest version.");
      return book;
    },
    async remove(book) {
      const removed = check(await supabase.from("burrow_books").delete()
        .eq("id", book.id).eq("version", book.version).select("id").maybeSingle());
      if (!removed) throw new Error("This book changed on another device. Reopen it to see the latest version.");
    },
    async claim(code) {
      return check(await supabase.rpc("burrow_claim_library", { claim_code: code.toLowerCase().trim() }));
    },
  };
}

export function readCache(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}

export function writeCache(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); }
  catch { /* The catalog remains available from the server if browser storage is full. */ }
}

export function clearCache(key) {
  try { localStorage.removeItem(key); }
  catch { /* Browser storage may be blocked. */ }
}
