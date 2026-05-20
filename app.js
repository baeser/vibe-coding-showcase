// --- Configure these two when you create the GitHub repo ---
const CONFIG = {
  owner: "Baeser",
  repo:  "vibe-coding-showcase",
  // Issues with this label show up in the gallery. Matches the issue template.
  label: "build-submission",
};
// ------------------------------------------------------------

const API = `https://api.github.com/repos/${CONFIG.owner}/${CONFIG.repo}/issues` +
            `?state=open&labels=${encodeURIComponent(CONFIG.label)}&per_page=100`;

const NEW_ISSUE_URL =
  `https://github.com/${CONFIG.owner}/${CONFIG.repo}/issues/new?template=build-submission.yml`;

const REPO_URL = `https://github.com/${CONFIG.owner}/${CONFIG.repo}`;

// Wire up the submit + repo links
for (const id of ["submit-btn", "submit-btn-hero", "empty-submit"]) {
  const el = document.getElementById(id);
  if (el) el.href = NEW_ISSUE_URL;
}
const repoLink = document.getElementById("repo-link");
if (repoLink) repoLink.href = REPO_URL;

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
    const res = await fetch(API, { headers: { Accept: "application/vnd.github+json" } });
    if (!res.ok) throw new Error(`GitHub API ${res.status}`);
    const issues = await res.json();
    allBuilds = issues
      .filter(i => !i.pull_request)
      .map(parseIssue)
      .filter(b => b.link); // must have a link
    render();
  } catch (err) {
    console.error(err);
    $status.innerHTML =
      `Couldn't load builds from GitHub. ` +
      `<a href="${REPO_URL}/issues?q=is%3Aissue+label%3A${CONFIG.label}" target="_blank" rel="noopener">View them on GitHub</a>.`;
  }
}

// GitHub issue forms render bodies as markdown like:
//   ### Build link
//
//   https://...
//
//   ### Grade level
//
//   6–8
function parseIssue(issue) {
  const fields = {};
  const body = (issue.body || "").replace(/\r\n/g, "\n");
  const parts = body.split(/^###\s+/m).slice(1);
  for (const part of parts) {
    const nl = part.indexOf("\n");
    if (nl === -1) continue;
    const key = part.slice(0, nl).trim().toLowerCase();
    const value = part.slice(nl + 1).trim();
    fields[key] = value === "_No response_" ? "" : value;
  }
  const reactions = issue.reactions || {};
  const thumbs = (reactions["+1"] || 0) + (reactions["heart"] || 0) + (reactions["hooray"] || 0);
  return {
    id: issue.number,
    title: issue.title.replace(/^\[build\]\s*/i, "").trim() || `Build #${issue.number}`,
    link: fields["build link"] || fields["link"] || "",
    grade: fields["grade level"] || "",
    subject: fields["content area"] || "",
    description: fields["description"] || fields["what does it do?"] || "",
    author: fields["your name (optional)"] || fields["your name"] || issue.user?.login || "",
    reactions: thumbs,
    issueUrl: issue.html_url,
  };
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
    node.querySelector(".card-reactions .count").textContent = b.reactions;
    $cards.appendChild(node);
  }

  // If we have nothing at all loaded, keep the empty-state submit link wired.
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
