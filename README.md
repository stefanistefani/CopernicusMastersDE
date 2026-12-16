# Stefani Stefani – ePortfolio

Plain HTML and CSS, no build step. GitHub Pages serves it as is.

## Publish on GitHub Pages

1. Create a new public repository on GitHub, e.g. `eportfolio`.
2. Upload everything in this folder (keep the folder structure), or:
   ```
   git init
   git add .
   git commit -m "First draft of ePortfolio"
   git branch -M main
   git remote add origin https://github.com/<your-username>/eportfolio.git
   git push -u origin main
   ```
3. On GitHub: Settings → Pages → Source: "Deploy from a branch" → Branch `main`, folder `/ (root)` → Save.
4. After a minute the site is live at `https://<your-username>.github.io/eportfolio/`.

## Structure

```
index.html            Everything on one page: about, map + all work, background, skills, contact
reflection.html       Semester reflection (learning journey)
work/<project>.html   One page per piece of work, each with a "What I learned" note
assets/css/style.css  All styling (colours and fonts at the top)
assets/img/           Figures and photos
```

## Adding a new piece of work

1. Copy an existing page in `work/` and rename it.
2. Change the title, meta list, body and the "What I learned" note.
3. Add it to the list in `index.html` (copy one `<li>` block under the right course).
4. If it has a study area, add a pin to the map in `index.html`.

## Before you share it

- The project text and reflections are taken from your own reports, lightly edited. Read them and change anything that doesn't sound like you.
- Search for `<em>` to find the gaps you still need to fill (Salt Traders, your part in the Hebron group work, the semester reflection).
- New pins on the map: the map is inline SVG in `index.html`; ask Claude to regenerate it, or add a `<circle>` by hand.
