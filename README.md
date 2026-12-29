# Shelfspace

A personal collection for movies, games, and music albums. Add titles, track status, rate favorites, write notes, search and filter, then export a JSON backup. Everything is saved in your browser's local storage; no account or API key is needed.

## Run it

From this folder in PowerShell:

```powershell
python -m http.server 8000
```

Open <http://127.0.0.1:8000> in your browser. Press `Ctrl+C` to stop the server. The app uses JavaScript modules, so open it through the local server rather than double-clicking `index.html`.

## Windows app

Double-click `release/Shelfspace.exe` to open the launcher. It opens Shelfspace in your default browser. Keep the small launcher window open while using the app; close it to stop Shelfspace. The `.exe` includes the app and Python runtime, so people using it do not need to install Python or Node.js.

To share it, send [the Windows ZIP](downloads/Shelfspace-Windows.zip), which includes the `.exe` and a short start guide.

The launcher uses <http://127.0.0.1:8765>. Browser storage is tied to that address and to your browser. If you previously used the development server on port 8000, export a backup there and import it into the `.exe` version to move your items.

To rebuild the `.exe` on Windows, run `./build.ps1` in PowerShell. Building requires Python and an internet connection to install PyInstaller. The source files stay editable in VS Code; rebuild after changing them.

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
