# Vibe Coding Showcase

A gallery of teacher-built apps from Dexter. Teachers vibe-code something in Claude, hit **Publish**, then submit the link here. The site reads submissions from GitHub Issues — no backend, no database.

## One-time setup

1. **Create the GitHub repo** named `vibe-coding-showcase` under your account.
2. **Push these files** to it:
   ```bash
   cd vibe-coding-showcase
   git init
   git add .
   git commit -m "Initial site"
   git branch -M main
   git remote add origin https://github.com/Baeser/vibe-coding-showcase.git
   git push -u origin main
   ```
3. **Edit `app.js`** — replace `YOUR_GITHUB_USERNAME` (top of file) with your GitHub username.
4. **Enable GitHub Pages**: repo → Settings → Pages → Source: `Deploy from a branch` → Branch: `main` / `/ (root)` → Save.
5. After a minute, your site is live at `https://Baeser.github.io/vibe-coding-showcase/`.

## How teachers submit a build

1. They click **Submit a build** on the site.
2. They sign in to GitHub (free), fill out the form (link, grade, subject, description), and submit.
3. The new issue gets the `build-submission` label automatically. The site picks it up on next page load.

## Moderation

- To **hide** a submission, close the issue (only open issues are shown).
- To **edit** one, edit the issue body on GitHub — the structured fields are just markdown sections under `###` headings.
- To **highlight** great ones, add a thumbs-up reaction to the issue — the count shows up on the card.

## Where things live

- `index.html` — page structure.
- `styles.css` — maroon / gold / white theme. All colors are CSS variables at the top.
- `app.js` — fetches issues from the GitHub API and renders cards. Edit `CONFIG` at the top.
- `.github/ISSUE_TEMPLATE/build-submission.yml` — the submission form fields.

## Roadmap (post-PD)

The long-term vision is Reddit-meets-Teachers-Pay-Teachers, free. The GitHub-Issues-as-data approach gets you halfway there: reactions = upvotes, issue comments = discussion, labels = categories. When you outgrow it, the same `index.html` can point at a real backend without changing the UI.

## Colors

- Maroon `#4F151A`
- Gold `#f1b434`
- White `#FFFFFF`

Swap them in the `:root` block of `styles.css`.
