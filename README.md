# indieZAM — Azam Emkay portfolio

A pixel-art portfolio for games, motion graphics, event graphics, car liveries
and design works. The site is **data-driven**: every project lives in one file,
and there's a built-in admin "backdoor" for editing it without touching code.

## Files

| File | What it is |
|------|------------|
| `index.html` | Home (hero, about, category cards, contact) |
| `games.html` | Games showcase |
| `design.html` | Motion graphics, event graphics, liveries & design works |
| `data/projects.json` | **All content lives here** — the single source of truth |
| `js/site.js` | Renders the pages from `projects.json` |
| `style.css` | The pixel / neobrutalist theme (brand greens) |
| `admin.html` | The backdoor editor |

Empty categories automatically show an **"under construction"** block.

## Adding projects (the backdoor)

1. Open `admin.html` in your browser.
   - Live site: `https://azam.github.io/admin.html`
   - Locally: run a server in this folder (`python -m http.server`) and open
     `http://localhost:8000/admin.html`. (Opening the file directly with
     `file://` won't work — the browser blocks loading the JSON.)
2. Enter the passphrase. **Default: `greenapple`** — change it at the top of
   `admin.html` (`const ADMIN_PASS = "..."`). Note this is a convenience lock,
   not real security: no one can publish changes without access to this repo.
3. Add / edit / reorder projects, categories and your profile. Changes are
   auto-saved in your browser as you go, and **Live preview** shows them.
4. Click **Export projects.json** (or the "Save & publish" tab → Download).
5. Replace `data/projects.json` in this repo with the downloaded file and commit
   it (drag-and-drop on github.com works). Your changes go live.

### Images & video
- **Images:** upload in the editor — they're embedded into `projects.json`
  automatically (and auto-resized to keep the file small). Or paste a path like
  `assets/my-poster.jpg` if you'd rather keep files in `assets/`.
- **Video:** paste a YouTube, Vimeo or `.mp4` link into the "video / media URL"
  field. Games show it as an embedded player; design cards show a thumbnail.

## Local preview

```
python -m http.server 8000
```
then open `http://localhost:8000`.
