# Vibe Coding Showcase

A gallery of teacher-built apps from Dexter. Teachers vibe-code something in Claude, hit **Publish**, then submit the link via a Google Form. The site reads submissions from a published Google Sheet — no backend, no database, and **no GitHub account required for teachers**.

## How it works

```
Teacher → Google Form → Responses Sheet → published CSV → app.js fetches → gallery renders
                                              ↑
                                      Mr. Baese ticks "Approved"
```

## One-time setup (Google side)

1. **Create a Google Form** with these fields, in this order:
   - `Build link` — short answer, required
   - `Grade level` — dropdown, required. Options: `K–2`, `3–5`, `6–8`, `9–12`, `Higher Ed`, `Other`
   - `Content area` — dropdown, required. Options: `Math`, `Science`, `ELA`, `Social Studies`, `World Languages`, `Art`, `Music`, `PE / Health`, `CTE`, `SPED`, `Counseling`, `Other`
   - `Description` — paragraph, required
   - `Your name (optional)` — short answer, optional

2. **Link to a Google Sheet** for responses (Form → Responses tab → green Sheets icon).

3. **In the Sheet, add a column called `Approved`** to the right of the form-generated columns. Type `TRUE` in a row to publish it; leave blank to hide.

4. **Publish the Sheet to the web as CSV**:
   - File → Share → Publish to web
   - Choose **Entire document** and **Comma-separated values (.csv)**
   - Click Publish, copy the URL.

5. **Paste the two URLs into `app.js`** at the top:
   - `CONFIG.formUrl` → the public form link (`/viewform`, not `/edit`)
   - `CONFIG.csvUrl` → the published CSV link

Commit and push. The site picks up new approved rows within a minute or two (Google's CDN refreshes the published CSV roughly every 5 min; `app.js` cache-busts on every load).

## How teachers submit a build

1. Click **Submit a build** on the site → opens the Google Form in a new tab.
2. They paste their Claude `claude.site` link, pick grade + subject, write a sentence, submit.
3. No account, no sign-in. Works on a Chromebook in 30 seconds.

## Moderation

The site only renders rows where `Approved` is `TRUE` (also accepts `yes`, `y`, `1`, `x`, `✓`).

- **Publish** a submission: tick `Approved` in the row.
- **Hide** one: clear the cell.
- **Fix typos**: edit the row directly in the Sheet — no need to re-submit.

## Where things live

- `index.html` — page structure. Submit buttons read their URL from `app.js`.
- `styles.css` — maroon / gold / white theme. Variables at the top.
- `app.js` — fetches the published CSV, parses it, filters by `Approved`, renders cards. Edit `CONFIG` at the top.

## Colors

- Maroon `#4F151A`
- Gold `#f1b434`
- White `#FFFFFF`

Swap them in the `:root` block of `styles.css`.
