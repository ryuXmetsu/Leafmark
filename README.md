# Leafmark

A local-first bookmark library for Chrome, Firefox, and the web. No account or build step is required.

## Leafmark Chrome

1. Open Chrome's extensions page.
2. Enable **Developer mode** and choose **Load unpacked**.
3. Select the repository root, which contains the Chrome `manifest.json`.
4. Click the Leafmark Chrome toolbar button to save the current page or open the library.

## Leafmark Firefox

1. Open Firefox's **about:debugging** page and select **This Firefox**.
2. Choose **Load Temporary Add-on**.
3. Select `firefox/manifest.json`.
4. Click the Leafmark Firefox toolbar button to save the current page or open the library.

The Firefox build targets Firefox 140 or newer. Temporary add-ons are removed when Firefox restarts. Permanent installation requires a Mozilla-signed add-on.

## Standalone web app

Serve the repository root using a local static server. With Python installed, run this command from the root.

```sh
python -m http.server 8080 --bind 127.0.0.1
```

Open http://127.0.0.1:8080 and add links manually. Use the same address and port to access the same browser storage.

## Features

- Add, edit, delete, and favorite bookmarks
- Organize links into collections with tags and notes
- Search titles, URLs, notes, and tags
- Filter by collection, favorites, or untagged links
- Sort by date or title
- Export and merge JSON backups through **Data**
- Responsive layout and slash-key search shortcut

The first launch includes three example bookmarks and three collections. You can edit or delete the examples.

## Storage and backups

Library data lives in IndexedDB for each app origin. Chrome, Firefox, and the standalone app have separate libraries. Browser profiles also have separate libraries. Transfer data using JSON export and import. Imports merge collections by name and skip bookmarks with an existing URL. Export backups regularly because clearing browser data or removing the extension can remove local data.

The extension temporarily stores the current page title and URL in extension storage while opening the editor. It removes that pending capture after the editor opens. The app makes no background requests to bookmark sites. Opening a saved link visits that site normally.
