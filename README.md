# Shelfspace

A personal collection for movies, games, and music albums. Add titles, track status, rate favorites, write notes, search and filter, then export a JSON backup. Everything is saved in your browser's local storage; no account or API key is needed.

## Run it

From this folder in PowerShell:

```powershell
python -m http.server 8000
```

Open <http://127.0.0.1:8000> in your browser. Press `Ctrl+C` to stop the server. The app uses JavaScript modules, so open it through the local server rather than double-clicking `index.html`.

## Data and backups

- Your items stay in the browser and device where you add them. They are not included in Git commits.
- **Export backup** downloads a JSON file. **Import JSON** merges a backup into the current collection; items with matching IDs are updated.
- Clearing browser storage removes the collection unless you have exported a backup.

## Tests

Node.js 18 or newer:

```powershell
npm test
```

## GitHub Pages

This is a static site with no build step. After pushing the repo to GitHub, you can enable Pages in the repository settings and publish from the `main` branch root.
