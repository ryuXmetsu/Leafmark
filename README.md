# Leafmark

A local-first bookmark library. The same folder runs as a Chromium extension or a standalone web app. No account, build step, or remote service is required.

## Browser extension

1. Open the extensions page in Chrome or Edge.
2. Enable developer mode and choose **Load unpacked**.
3. Select this `Leafmark` folder.
4. Pin Leafmark if desired. Click its toolbar button to save the current page or open the hub.

The extension opens a bookmark editor with the page title and URL filled in. The options page also opens the hub.

## Standalone web app

Serve this folder using any local static server. For example, with Python installed, run the following command from this folder.

```sh
python -m http.server 8080 --bind 127.0.0.1
```

Open http://127.0.0.1:8080 in your browser. Add links manually using **Add bookmark**. Use the same address and port to access the same browser storage.

## Features

- Add, edit, delete, and favorite bookmarks
- Organize links into collections and add tags and notes
- Search titles, URLs, notes, and tags
- Filter by collection, favorites, or untagged links
- Sort by date or title
- Export and merge JSON backups through **Data**
- Responsive layout and slash-key search shortcut

The first launch includes three example bookmarks and three collections. You can edit or delete the example bookmarks.

## Storage and backups

Library data lives in the browser's IndexedDB for the app's origin. The standalone app and extension have separate libraries, and different browser profiles also have separate libraries. Transfer data using JSON export and import. Imports merge collections by name and skip bookmarks with an existing URL. Export backups regularly because clearing browser data or removing the extension can remove local data.

The extension temporarily stores the current page title and URL in extension storage while opening the editor. It removes that pending capture after the editor opens. The app makes no background requests to bookmark sites. Opening a saved link visits that site normally.
