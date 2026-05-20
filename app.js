// ============================================================================
// Vibe Coding Showcase — data source
// ----------------------------------------------------------------------------
// Builds come from a Google Form → Google Sheet. The Sheet is published to
// the web as CSV (File → Share → Publish to web → CSV, entire document).
// We fetch that CSV here and render any row where the "Approved" column is
// TRUE (case-insensitive). Mr. Baese moderates by ticking that column.
//
// To swap in your own form/sheet, replace the two URLs below.
// ============================================================================
const CONFIG = {
  // Public Google Form link teachers fill out to submit a build.
  formUrl: "https://forms.gle/HLnbpRzic8dfwmgP7",

  // CSV feed of the linked responses sheet. Uses the gviz endpoint, which
  // serves CSV directly with CORS allowed to this site's origin. Updates
  // are reflected within seconds — no "Publish to web" step required as
  // long as the sheet's share setting is "Anyone with the link can view".
  csvUrl:
    "https://docs.google.com/spreadsheets/d/1-HwH-9Ro_0bOMSplW6sGIw-76ZrfltNqf1YLWq7S_2k/gviz/tq?tqx=out:csv&gid=677761189",

  // Optional repo link for the footer.
  repoUrl: "https://github.com/baeser/vibe-coding-showcase",
};
// ============================================================================

// Wire up the submit + repo links
for (const id of ["submit-btn", "submit-btn-hero", "empty-submit"]) {
  const el = document.getElementById(id);
  if (el) el.href = CONFIG.formUrl;
}
const repoLink = document.getElementById("repo-link");
if (repoLink) repoLink.href = CONFIG.repoUrl;

const $status  = document.getElementById("status");
const $cards   = document.getElementById("cards");
const $empty   = document.getElementById("empty");
const $search  = document.getElementById("search");
const $grade   = document.getElementById("filter-grade");
const $subject = document.getElementById("filter-subject");
const cardTpl  = document.getElementById("card-template");

let allBuilds = [];

async function loadBuilds() {
  try {
    // Cache-bust so a freshly approved row shows up without waiting on
    // Google's CDN. The published CSV updates within a couple of minutes
    // regardless; this just nudges browsers to refetch.
    const url = CONFIG.csvUrl + (CONFIG.csvUrl.includes("?") ? "&" : "?") + "t=" + Date.now();
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Sheet CSV ${res.status}`);
    const text = await res.text();
    const rows = parseCsv(text);
    if (rows.length < 2) { allBuilds = []; render(); return; }

    const header = rows[0].map(h => h.trim().toLowerCase());
    const idx = (...names) => {
      for (const n of names) {
        const i = header.indexOf(n.toLowerCase());
        if (i !== -1) return i;
      }
      return -1;
    };
    const cols = {
      link:        idx("build link", "link"),
      grade:       idx("grade level", "grade"),
      subject:     idx("content area", "subject"),
      description: idx("description", "what does it do?"),
      author:      idx("your name (optional)", "your name", "name"),
      approved:    idx("approved", "approve", "ok to show"),
      title:       idx("title", "build title"),
    };

    allBuilds = rows.slice(1)
      .map((row, i) => ({
        id: i + 1,
        title: (cols.title >= 0 && row[cols.title]) ? row[cols.title].trim() : titleFromDesc(row[cols.description]) || `Build #${i + 1}`,
        link:        cols.link        >= 0 ? (row[cols.link]        || "").trim() : "",
        grade:       cols.grade       >= 0 ? (row[cols.grade]       || "").trim() : "",
        subject:     cols.subject     >= 0 ? (row[cols.subject]     || "").trim() : "",
        description: cols.description >= 0 ? (row[cols.description] || "").trim() : "",
        author:      cols.author      >= 0 ? (row[cols.author]      || "").trim() : "",
        approved:    cols.approved    >= 0 ? isTruthy(row[cols.approved]) : false,
      }))
      .filter(b => b.link && b.approved);

    render();
  } catch (err) {
    console.error(err);
    $status.innerHTML =
      `Couldn't load builds. ` +
      `<a href="${CONFIG.repoUrl}" target="_blank" rel="noopener">Check the repo</a> ` +
      `or try refreshing.`;
  }
}

function isTruthy(v) {
  if (v == null) return false;
  const s = String(v).trim().toLowerCase();
  return s === "true" || s === "yes" || s === "y" || s === "1" || s === "x" || s === "✓" || s === "approved";
}

function titleFromDesc(desc) {
  if (!desc) return "";
  const first = desc.split(/[.!?\n]/)[0].trim();
  if (first.length > 0 && first.length <= 60) return first;
  return first.slice(0, 57).trimEnd() + "…";
}

// --- Minimal RFC-4180-ish CSV parser. Handles quoted fields, embedded
// commas, embedded newlines, and "" → " escaping. Returns rows of fields.
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let i = 0, inQ = false;
  while (i < text.length) {
    const c = text[i];
    if (inQ) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i += 2; continue; }
        inQ = false; i++; continue;
      }
      field += c; i++; continue;
    }
    if (c === '"') { inQ = true; i++; continue; }
    if (c === ',') { row.push(field); field = ""; i++; continue; }
    if (c === '\r') { i++; continue; }
    if (c === '\n') { row.push(field); rows.push(row); row = []; field = ""; i++; continue; }
    field += c; i++;
  }
  // flush
  if (field.length > 0 || row.length > 0) { row.push(field); rows.push(row); }
  // drop any all-empty trailing rows
  while (rows.length && rows[rows.length - 1].every(c => c === "")) rows.pop();
  return rows;
}

function render() {
  const q = $search.value.trim().toLowerCase();
  const g = $grade.value;
  const s = $subject.value;

  const filtered = allBuilds.filter(b => {
    if (g && b.grade !== g) return false;
    if (s && b.subject !== s) return false;
    if (q) {
      const hay = `${b.title} ${b.description} ${b.author}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  $status.hidden = true;
  $cards.hidden = filtered.length === 0;
  $empty.hidden = filtered.length !== 0;
  $cards.innerHTML = "";

  for (const b of filtered) {
    const node = cardTpl.content.cloneNode(true);
    node.querySelector(".card-title").textContent = b.title;
    node.querySelector(".card-desc").textContent = b.description || "No description provided.";
    const tags = node.querySelector(".card-tags");
    if (b.grade)   tags.appendChild(tag(b.grade, "grade"));
    if (b.subject) tags.appendChild(tag(b.subject, "subject"));
    const open = node.querySelector(".card-open");
    open.href = b.link;
    node.querySelector(".card-author").textContent = b.author ? `by ${b.author}` : "";
    const reactionsEl = node.querySelector(".card-reactions");
    if (reactionsEl) reactionsEl.remove(); // no longer applicable without GitHub
    $cards.appendChild(node);
  }

  if (allBuilds.length === 0) {
    $status.hidden = true;
    $cards.hidden = true;
    $empty.hidden = false;
  }
}

function tag(text, kind) {
  const el = document.createElement("span");
  el.className = `tag ${kind}`;
  el.textContent = text;
  return el;
}

$search.addEventListener("input", render);
$grade.addEventListener("change", render);
$subject.addEventListener("change", render);

loadBuilds();
