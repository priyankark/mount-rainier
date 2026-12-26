import { spots, forks } from "./route.js";
import { wildlife } from "./sightings.js";
const names = [
  ...spots.map((o) => o.name),
  ...forks.map((f) => f.bonus),
  ...wildlife.map((o) => o.name),
];
export const online =
  location.protocol === "https:" || location.port === "5193";
async function request(data) {
  let r = await fetch("/api/scores", {
    ...(data
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      : {}),
    signal: AbortSignal.timeout(12000),
  });
  let body = await r.json();
  if (!r.ok) throw Error(body.error || "Could not reach leaderboard.");
  return body;
}
export const begin = () =>
  online
    ? request({ start: true })
        .then((r) => r.token)
        .catch(() => null)
    : Promise.resolve(null);
export function summary(s) {
  return {
    points: s.score,
    polite: s.polite,
    gear: s.gear,
    safe: forks.filter((f) => s.routes[f.at] === f.safe).length,
    clean: s.clean,
    snacks: s.onTime,
    time: s.timeBonus,
    penalty: s.penalty,
    photos: s.photos.map((p) => [names.indexOf(p.name), p.pts]),
  };
}
export function boardHTML() {
  return '<div class="board"><div class="row"><strong>Top 10 hikes</strong><small>All time</small></div><ol aria-live="polite" id="leaders"></ol></div>';
}
export function postHTML(s) {
  if (!online) return "<p>Play online to enter the global leaderboard.</p>";
  if (s.rank)
    return '<p class="posted">Score posted · Ranked #' + s.rank + "</p>";
  return (
    '<form id="submitScore"><label for="player">Public display name</label><div class="row"><input placeholder="Trail name" id="player" required maxlength="18" autocomplete="off"><button class="btn primary" type="submit">Post ' +
    s.score +
    ' pts</button></div><small id="postStatus" aria-live="polite">Optional. Only your name and score will appear publicly.</small></form>'
  );
}
export async function list() {
  let ol = document.querySelector("#leaders");
  if (!ol) return;
  if (!online) {
    ol.textContent = "Open the Vercel game to see the live scores.";
    return;
  }
  ol.textContent = "Loading scores…";
  try {
    const { rows } = await request();
    ol.textContent = rows.length
      ? ""
      : "No scores yet. Set the first trail record!";
    rows.forEach(({ name, points }, i) => {
      let li = document.createElement("li"),
        b = document.createElement("b");
      li.textContent = i + 1 + ".  " + name;
      b.textContent = points + " pts";
      li.append(b);
      ol.append(li);
    });
  } catch {
    ol.textContent = "Couldn’t load scores. Try again later.";
  }
}
export async function submit(form, s, redraw) {
  const label = form.querySelector("small"),
    button = form.querySelector("button");
  if (s.posting || s.rank) return;
  s.posting = true;
  button.disabled = true;
  label.textContent = "Posting score…";
  try {
    const token = await s.ticket;
    if (!token)
      throw Error("This run started offline. Begin a new online hike to post.");
    const r = await request({
      token,
      name: form.querySelector("input").value.trim().normalize("NFC"),
      run: summary(s),
    });
    s.rank = r.rank;
    if (form.isConnected) redraw();
  } catch (e) {
    label.textContent =
      e instanceof TypeError
        ? "Connection lost. Try posting again."
        : e.message;
  } finally {
    button.disabled = false;
    s.posting = false;
  }
}
