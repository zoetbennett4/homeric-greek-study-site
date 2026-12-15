# Zoë’s Bookhouse

Zoë’s Bookhouse is an installable personal library on GitHub Pages. The shelves and list use the same catalog, with separate reading and wishlist shelves and page-based progress.

Open this directory through a local HTTP server to develop the app. In production, GitHub Pages serves the files directly. The web manifest and service worker are scoped to this directory.

The Supabase schema is in [schema.sql](schema.sql). The browser uses the project's publishable key. Supabase limits catalog reads and writes to the signed-in account. The one-time spreadsheet import creates records for that account, and subsequent edits sync between devices.

The browser SDK and fonts in `assets/` are pinned in the package lockfile. After a dependency upgrade, copy the SDK's UMD build and the Latin variable-font files into `assets/`. Increment the service-worker cache version when deploying updated assets.
