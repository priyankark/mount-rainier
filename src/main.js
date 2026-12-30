import { setupFeedback } from "./feedback.js";
import "./traffic.js";
import { fieldNotes } from "./fieldNotes.js";
import { passing, startYield, clearPeak } from "./events.js";
import { position } from "./geography.js";
import { trailMap } from "./trailMap.js";
import { saved, remember, persistent } from "./journal";
import { wildlife, encounters, photoScore } from "./sightings";
import * as board from "./board";
import "./style.css";
import {
  createIcons,
  ArrowRight,
  ArrowLeft,
  BookOpen,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  MapPin,
  Camera,
  Trophy,
  X,
  Check,
  MountainSnow,
  Footprints,
  Pause,
  Images,
  Apple,
  Droplets,
  GlassWater,
  Zap,
  Toilet,
  ArrowDown,
  Plus,
  Minus,
  Sun,
  Signpost,
  Backpack,
  Scan,
  Eye,
  Map,
  Hand,
} from "lucide";
import { makeWorld } from "./world";
import { alpine, segment, finish, clamp, muddy } from "./route";
import {
  shoes,
  blank,
  travel,
  consume,
  choose,
  timed,
  nearWC,
  privacyMinimum,
  spotAt,
  clock,
} from "./hike";
import * as audio from "./sound";
const icons = {
  ArrowRight,
  ArrowLeft,
  BookOpen,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  MapPin,
  Camera,
  Trophy,
  X,
  Check,
  MountainSnow,
  Footprints,
  Pause,
  Images,
  Apple,
  Droplets,
  GlassWater,
  Zap,
  Toilet,
  ArrowDown,
  Plus,
  Minus,
  Sun,
  Signpost,
  Backpack,
  Scan,
  Eye,
  Map,
  Hand,
};
const $ = (x) => document.getElementById(x),
  ui = $("ui"),
  game = $("game"),
  icon = (i) => '<i data-lucide="' + i + '"></i>';
let s = blank(),
  photo,
  now = 0,
  last = 0,
  note,
  notice = "",
  until = 0,
  muted = false,
  keys = {},
  prior,
  stamp = "",
  best = 0,
  drag,
  returnMode,
  phase = 0,
  hiddenAudio = false;
try {
  best = Math.max(0, Number(localStorage.getItem("rainier.best")) || 0);
} catch {}
const world = makeWorld(game);
const button = (a, body, style = "btn", label = "") =>
  '<button class="' +
  style +
  '" data-act="' +
  a +
  '" ' +
  (label ? 'title="' + label + '" aria-label="' + label + '"' : "") +
  ">" +
  body +
  "</button>";
const circle = (a, i, l) => button(a, icon(i), "circle", l);
const mark =
  '<svg viewBox="0 0 56 60"><path fill="#154337" stroke="#fff4cc" stroke-width="2.5" d="M3 11Q28 -6 53 11V34Q47 50 28 58Q9 50 3 34Z"/><circle cx="34" cy="18" r="9" fill="#ffc149"/><path fill="#fff6de" d="M6 34 23 11 32 24 37 19 50 36 37 27 33 30 24 21 21 28 18 27Z"/><path fill="#7bc1a7" d="M9 38 22 31 29 34 38 31 47 37 27 52Z"/><path fill="#153d32" d="M13 43 19 32 16 32 21 25 26 32 23 32 30 43ZM30 44 35 35 33 35 37 29 42 36 39 36 44 43Z"/><path fill="#fff1cb" d="M23 51 32 44 28 41 33 38 31 41 36 44 28 53Z"/></svg>';
function title() {
  return (
    '<section id="cover"><div class="brand">' +
    mark +
    '<div>National Park<small>Washington · USA</small></div></div><div class="tools">' +
    button("album", icon("images") + "Photos", "glass galleryBtn") +
    button("leaders", icon("trophy") + "Top 10", "glass galleryBtn") +
    circle("mute", muted ? "volume-x" : "volume-2", "Toggle sound") +
    circle(
      "full",
      document.fullscreenElement ? "minimize" : "maximize",
      "Fullscreen",
    ) +
    '</div><div class="hero"><h1>Mount<span>Rainier</span></h1><div class="sub">HIKING SIMULATOR</div><div class="pcOnly"><strong>PC only</strong><span>Keyboard and mouse required</span></div><div class="actions">' +
    button("gear", "Start hike" + icon("arrow-right"), "btn primary start") +
    button("help", icon("book-open") + "How to play", "link") +
    '<button type="button" class="link" data-feedback>Feedback</button>' +
    '</div></div><div class="corner">' +
    icon("map-pin") +
    "Skyline Trail &nbsp; / &nbsp; Paradise, WA" +
    (best ? " &nbsp; · &nbsp; Best " + best + " pts" : "") +
    "</div></section>"
  );
}
const modal = (tag, heading, content, close = "back") =>
  '<section class="shade"><div class="panel">' +
  (close ? circle(close, "x", "Close") : "") +
  '<div class="eyebrow">' +
  icon("mountain-snow") +
  tag +
  "</div><h2>" +
  heading +
  "</h2>" +
  content +
  "</div></section>";
const big = (act, txt) =>
  button(act, txt + icon("arrow-right"), "btn primary wide");
function gear() {
  return modal(
    "Paradise trailhead",
    "Choose your shoes",
    '<p>Aim for the highest score on the Skyline loop. Steer around hazards and give other hikers room to pass. Wait for clouds to lift for a +60 Rainier shot.</p><div class="gear">' +
      shoes
        .map((name, i) =>
          button(
            "gear" + i,
            (s.gear === i ? icon("check") : "") +
              '<i style="background-position:' +
              i * 50 +
              '% center"></i>' +
              name +
              "<small>" +
              [
                "Fast on dirt. Costly on rock.",
                "Good grip. Steady on climbs.",
                "Hard mode. Finish for +600.",
              ][i] +
              "</small>",
            s.gear === i ? "selected" : "",
          ),
        )
        .join("") +
      '</div><div class="item">' +
      icon("backpack") +
      "Packed for you · 4 snacks and 5 drinks</div>" +
      big("start", "Hit the trail"),
    "title",
  );
}
const guide = () =>
  modal(
    "Trail guide",
    "How to play",
    [
      [
        "footprints",
        "Hold W to hike, S to backtrack and A / D to steer. Arrow keys work too. Space toggles auto-hike, which stops for photos. Hold Shift to run at an energy cost.",
      ],
      [
        "signpost",
        "Pick a direction at each fork. The easier path earns 125 points. Harder routes offer an extra photo. Give bears space to cross.",
      ],
      [
        "apple",
        "Press 1 for trail mix. Eat at 12–40 energy for a bigger boost and 100 points. Press 2 to drink. Low hydration drains energy faster.",
      ],
      [
        "toilet",
        `Press P to pee. WCs at Paradise and Panorama Point are free. Elsewhere, you need ${privacyMinimum}% on the bladder gauge and a break costs up to 75 points. An emergency costs up to 180.`,
      ],
      [
        "camera",
        "Press C near a landmark, drag to aim and use + / − to zoom. F centers the shot. Space takes the photo. Time a marmot shot when it stands up. Only your best shot per spot counts. Two rare sightings per hike earn +250 each. Nail the pose in focus for another 100. Each shot reveals a field note. Open Photos to read it again.",
      ],
    ]
      .map(([i, t]) => '<div class="item">' + icon(i) + t + "</div>")
      .join("") +
      "<p>V switches to first person. Drag to look around and press F to face forward. M opens your map. Press Y to give way (+30). A centered shot of Rainier with the summit clear earns +60.</p><p>Esc pauses. Finish for 500 points and a time bonus. This is a compressed simulation of the Skyline Trail.</p>" +
      big("back", "Got it"),
  );
const meter = (name, label, i, col) =>
  '<div class="meter" style="--ink:' +
  col +
  '">' +
  icon(i) +
  "<span>" +
  label +
  '</span><b><i id="' +
  name +
  'Bar"></i></b><em id="' +
  name +
  '"></em></div>';
const slot = (a, i, name, k, on = "") =>
  button(
    a,
    icon(i) + "<span>" + name + "</span>" + (k ? "<kbd>" + k + "</kbd>" : ""),
    "slot " + on,
  );
function status() {
  return (
    '<div class="status glass">' +
    meter("energy", "Energy", "zap", "#ffbb43") +
    meter("water", "Water", "droplets", "#66cdf5") +
    meter("bladder", "Bladder", "toilet", "#ebda94") +
    '</div><div class="trip glass"><div class="row"><span id="place"></span><small id="time"></small></div><b class="rail"><i id="progress"></i></b><div class="row subtrip"><span id="dist"></span><span id="alt"></span></div></div><div class="points"><button data-act="leaders" class="glass" aria-label="Leaderboard">' +
    icon("trophy") +
    '<span id="score"></span></button>' +
    button("album", icon("images") + "Photos", "glass galleryBtn") +
    circle("pause", "pause", "Pause hike") +
    "</div>"
  );
}
function prompt() {
  const o = spotAt(s);
  if (s.bladder >= 98)
    return [
      "pee",
      "toilet",
      nearWC(s)
        ? "Gotta pee!  ·  P for free restroom"
        : "Gotta pee!  ·  P before an emergency",
    ];
  if (s.passing)
    return [null, "hand", "Letting " + s.passing.other.name + " pass…"];
  if (passing(s)) return ["yield", "hand", "Give way · Y or tap · +30"];
  const hazard = muddy(s);
  if (hazard)
    return [
      hazard.side === 1 ? "dodgeLeft" : "dodgeRight",
      hazard.side === 1 ? "arrow-left" : "arrow-right",
      (hazard.kind || "Mud") +
        "! Steer " +
        (hazard.side === 1 ? "left · A or tap here" : "right · D or tap here"),
    ];
  if (o && !s.photos.some((p) => p.name === o.name))
    return [
      "camera",
      "camera",
      o.rare
        ? "Rare · " + o.name + " · +250 · C for photo"
        : o.name + "  ·  Press C for a photo",
    ];
  if (nearWC(s) && s.bladder >= 1)
    return ["pee", "toilet", "Restroom here  ·  Pee for free"];
  if (Math.round(s.energy) <= 40 && s.snacks)
    return [
      "snack",
      "apple",
      timed(s) ? "Snack now for +100 pts" : "Low energy  ·  Eat trail mix",
    ];
  if (s.water <= 22 && s.drinks)
    return ["drink", "glass-water", "Getting thirsty  ·  Drink now"];
  if (s.reverse) return ["auto", "pause", "Backtracking · Tap to stop"];
  if (o && s.photos.some((p) => p.name === o.name) && !s.speed && !s.auto)
    return ["auto", "footprints", "Resume hike  ·  Space"];
  if (s.d < 11)
    return [
      "auto",
      "footprints",
      s.auto
        ? "Auto-hiking  ·  Tap to stop"
        : "Hold W to hike or tap for auto-hike",
    ];
  if (s.d > 101 && s.d < 109)
    return [
      null,
      "mountain-snow",
      "Steep rock ahead  ·  " +
        (s.gear === 1 ? "Boots gripping" : "Watch your energy"),
    ];
  if (s.d > 325 && s.d < 334)
    return [null, "sun", "Golden hour  ·  One last photo ahead"];
  return [];
}
function fieldCard() {
  if (!note) return "";
  return `<aside class="fieldCard" aria-label="Photo field note">
   <div class="fieldTop"><span>${icon("book-open")} Field note</span>${circle("dismissNote", "x", "Dismiss field note")}</div>
   <div class="fieldSubject"><strong>${note.name}</strong><span>${note.result}</span></div>
   <div class="fieldText" role="status">${fieldNotes[note.name].fact}</div>
 </aside>`;
}
function walk() {
  let [a, i, msg] = prompt();
  return (
    status() +
    '<div class="views">' +
    button("map", icon("map") + "Map", "glass", "Trail map · M") +
    button(
      "view",
      icon("eye") + (s.first ? "Follow" : "First person"),
      "glass",
      "Switch view · V",
    ) +
    (s.first ? circle("forward", "scan", "Face trail · F") : "") +
    "</div>" +
    '<div class="dock">' +
    slot("reverse", "arrow-down", "Back", "", "touch") +
    slot(
      "auto",
      s.auto ? "pause" : "footprints",
      s.auto || s.reverse ? "Stop" : "Hike",
      "Space",
      s.auto ? "on" : "",
    ) +
    slot(
      "snack",
      "apple",
      "Snack ×" + s.snacks,
      "1",
      timed(s) && s.snacks ? "hot" : "",
    ) +
    slot(
      "drink",
      "glass-water",
      "Sip ×" + s.drinks,
      "2",
      s.water < 22 && s.drinks ? "hot" : "",
    ) +
    slot("pee", "toilet", "Pee", "P", s.bladder > 86 ? "hot" : "") +
    slot("camera", "camera", "Photo", "C", spotAt(s) ? "hot" : "") +
    "</div>" +
    (msg
      ? a
        ? button(
            a,
            icon(i) + msg,
            spotAt(s)?.rare && a === "camera" ? "hint rare" : "hint",
          )
        : '<div class="hint">' + icon(i) + msg + "</div>"
      : "") +
    (notice ? '<div class="notice">' + notice + "</div>" : fieldCard())
  );
}
function update() {
  if (!$("score")) return;
  for (let k of ["water", "energy", "bladder"]) {
    $(k).textContent = k === "bladder" ? Math.floor(s[k]) : Math.round(s[k]);
    $(k + "Bar").style.width = s[k] + "%";
    $(k + "Bar").style.background = (k === "bladder" ? s[k] > 85 : s[k] < 20)
      ? "#ff653c"
      : "";
  }
  const geo = position(s);
  $("alt").textContent = geo.ft.toLocaleString("en-US") + " ft";
  $("dist").textContent = geo.miles.toFixed(2) + " mi";
  $("place").textContent = segment(s.d, s.routes);
  $("score").textContent = s.score + " pts";
  $("progress").style.width = (s.d / finish) * 100 + "%";
  $("time").textContent =
    clock(s) +
    ":" +
    String(Math.floor(s.minutes) % 60).padStart(2, "0") +
    ((15 + Math.floor(s.minutes / 60)) % 24 >= 12 ? " PM" : " AM");
}
function eventMenu() {
  let { fork: f, mode: m } = s;
  let [head, msg, actions] =
    m === "fork"
      ? [
          "Trail junction",
          f.goal,
          button("left", icon("arrow-left") + f.names[0]) +
            button("right", f.names[1] + icon("arrow-right")),
        ]
      : m === "bear"
        ? [
            "Bear crossing",
            note
              ? `<strong class="bearResult">${note.name} · ${note.result}</strong><span class="fieldText" role="status">${fieldNotes[note.name].fact}</span> Stay back and wait for the bear to cross.`
              : "A black bear is heading across the trail. Stay back. You can use your zoom lens from here.",
            button("camera", icon("camera") + "Photo") +
              button("cross", "Wait for bear", "btn primary"),
          ]
        : m === "waiting"
          ? ["Giving it room", "Let the bear reach the trees.", ""]
          : [
              "Out of energy",
              "Take a break before the next climb.",
              (s.snacks
                ? button("snack", "Eat trail mix", "btn primary")
                : "") +
                button(
                  "rest",
                  "Rest 20 min · " +
                    (s.score ? "−" + Math.min(s.score, 65) : "Free"),
                ),
            ];
  return (
    status() +
    '<div class="actionPanel"><h3>' +
    head +
    "</h3><p>" +
    msg +
    '</p><div class="actions">' +
    actions +
    "</div></div>"
  );
}
function photoGrid(photos) {
  return (
    '<div class="album">' +
    photos
      .map((p) => {
        const entry = fieldNotes[p.name];
        const altitude = p.ft
          ? `<small>Trail elevation · ~${p.ft.toLocaleString("en-US")} ft</small>`
          : "";
        return `<article class="journalEntry">
    <a class="download" href="${p.img}" download="${p.name}.jpg" aria-label="Download ${p.name}"><img src="${p.img}" alt="${p.name}"></a>
    <div class="journalInfo">
      <div class="fieldSubject"><strong>${p.name}</strong><span>${p.pts} pts</span></div>
      ${altitude}
      <div class="fieldText">${entry.fact}</div>
      <a class="source" target="_blank" rel="noopener noreferrer" href="${entry.source}" aria-label="National Park Service source for ${p.name}">National Park Service ↗</a>
    </div>
 </article>`;
      })
      .join("") +
    "</div>"
  );
}
function collection() {
  const count = wildlife.filter((o) => saved[o.name]).length;
  return (
    '<div class="eyebrow">' +
    icon("camera") +
    " Rare wildlife · " +
    count +
    ' / 5</div><div class="species">' +
    wildlife
      .map(
        (o) =>
          '<span class="' +
          (saved[o.name] ? "found" : "") +
          '">' +
          (saved[o.name] ? "✓ " : "") +
          o.name +
          "</span>",
      )
      .join("") +
    "</div>"
  );
}
function album(done) {
  const stats =
    '<div class="stats"><div><b>' +
    s.score +
    "</b>points</div><div><b>" +
    s.photos.length +
    "</b>photos</div><div><b>" +
    s.WC +
    "</b>pee stops</div></div>";
  const current = s.photos.length
    ? "<p>Select a photo to download the full-size JPEG.</p>" +
      photoGrid(s.photos)
    : "<p>Use C at a camera cue to take your first photo.</p>";
  if (done)
    return modal(
      "Skyline loop complete",
      "Back at Paradise",
      stats +
        "<p>" +
        shoes[s.gear] +
        " · " +
        Math.floor(s.minutes / 60) +
        "h " +
        Math.floor(s.minutes % 60) +
        "m · " +
        s.onTime +
        " perfectly timed snacks<br>" +
        s.polite +
        " hikers helped · " +
        s.photos.filter((p) => p.clear).length +
        " clear peaks<br>Finish +500 · Time +" +
        s.timeBonus +
        (s.gear === 2 ? " · Clogs +600" : "") +
        " · Best " +
        best +
        " pts</p>" +
        board.postHTML(s) +
        '<div class="row endButtons">' +
        button("album", icon("images") + "Photos") +
        '<button type="button" class="btn" data-feedback>Feedback</button>' +
        button("again", "Hike again", "btn primary") +
        "</div>" +
        board.boardHTML() +
        collection() +
        current,
      "title",
    );
  const archive = Object.values(saved).sort((a, b) => b.pts - a.pts);
  const isJournal = journalTab || returnMode === "title";
  return modal(
    "Trail journal",
    "Photos",
    '<div class="row tabs">' +
      (returnMode === "title"
        ? ""
        : button(
            "roll",
            "This hike · " + s.photos.length,
            isJournal ? "link" : "btn",
          ) +
          button(
            "journal",
            "Best shots · " + archive.length,
            isJournal ? "btn" : "link",
          )) +
      "</div>" +
      (isJournal
        ? collection() +
          "<p>" +
          (persistent
            ? "Your best shots across hikes are saved on this device."
            : "Storage unavailable. Save your photos before leaving.") +
          " Select any image to download it.</p>" +
          photoGrid(archive)
        : current) +
      big("back", "Back"),
  );
}
let journalTab = false;
function lens() {
  const o = photo.spot;
  return (
    '<div class="lens"><span id="target"></span><div class="lensHead"><b>' +
    (o.rare ? "Rare · " + o.name + " · +250" : o.name) +
    "</b><span>" +
    (o.type === "peak" ? '<span id="weather"></span>' : o.cue) +
    '  ·  Drag or use arrows to aim</span></div><div class="focus" id="focus"><strong id="feedback"></strong></div><div class="lensFoot">' +
    circle("back", "x", "Close camera") +
    circle("out", "minus", "Zoom out") +
    button("snap", icon("camera"), "shutter", "Take photo · Space") +
    circle("in", "plus", "Zoom in") +
    circle("center", "scan", "Recenter") +
    "</div></div>"
  );
}
function screen() {
  let m = s.mode;
  if (m === "map")
    return modal(
      "Skyline Trail",
      "Trail map",
      trailMap(s) + big("back", "Resume hike"),
    );
  if (m === "leaders")
    return modal(
      "Global leaderboard",
      "High scores",
      "<p>Finish the loop with the most points. Every completed hike can compete.</p>" +
        board.boardHTML() +
        big("back", "Back"),
    );
  if (m === "title") return title();
  if (m === "gear") return gear();
  if (m === "help") return guide();
  if (m === "walk") return walk();
  if (m === "photo") return lens();
  if (m === "done" || m === "album") return album(m === "done");
  if (m === "pause")
    return modal(
      "Trail break",
      segment(s.d, s.routes),
      "<p>" +
        Math.round((s.d / finish) * 100) +
        "% of the loop · " +
        shoes[s.gear] +
        " · " +
        s.score +
        " pts</p>" +
        big("back", "Resume") +
        '<div class="item">' +
        button("album", icon("images") + "Photos", "link") +
        button("help", icon("book-open") + "Guide", "link") +
        circle("mute", muted ? "volume-x" : "volume-2", "Sound") +
        circle("full", "maximize", "Fullscreen") +
        '</div><div class="row">' +
        (prior === "walk"
          ? button(
              "rest",
              "Rest · +28 energy for " + Math.min(s.score, 65) + " pts",
              "link",
            )
          : "") +
        button("reset", "Restart", "link") +
        "</div>",
    );
  if (m === "reset")
    return modal(
      "Start over",
      "Leave the trail?",
      "<p>This ends the current hike and clears its photos.</p>" +
        big("title", "End hike"),
    );
  return eventMenu();
}
function render(force = false) {
  let tag =
    s.mode +
    ":" +
    (s.mode === "walk"
      ? [
          s.auto,
          s.first,
          s.snacks,
          s.drinks,
          s.bladder > 86,
          prompt()[2],
          notice,
          note?.name,
          timed(s),
          !!spotAt(s),
        ].join("|")
      : "");
  if (force || tag !== stamp) {
    ui.innerHTML = screen();
    createIcons({ icons });
    if ($("leaders")) board.list();
    stamp = tag;
  }
  update();
}
function toast(msg, duration = 3) {
  note = undefined;
  notice = msg;
  until = now + duration;
}
function change(m) {
  note = undefined;
  s.mode = m;
  s.speed = 0;
  keys = {};
  notice = "";
  render(true);
}
function photoValue() {
  photo.clear = photo.spot.type === "peak" && clearPeak(now, s.d);
  return photoScore(s.d, photo);
}
function snap() {
  world.draw(s, now, 0, photo);
  let pts = photoValue(),
    name = photo.spot.name,
    old = s.photos.find((p) => p.name === name),
    add = Math.max(0, pts - (old?.pts || 0));
  if (!pts) {
    $("feedback").textContent = "Off target · Recenter";
    return;
  }
  if (add) {
    let c = document.createElement("canvas");
    c.width = Math.min(1500, game.width);
    c.height = (c.width * game.height) / game.width;
    c.getContext("2d").drawImage(game, 0, 0, c.width, c.height);
    let p = {
      name,
      pts,
      ft: position(s).ft,
      clear: photo.clear && Math.hypot(photo.pan, photo.tilt) < 0.049,
      img: c.toDataURL("image/jpeg", 0.92),
    };
    remember(p, c);
    if (old) Object.assign(old, p);
    else s.photos.push(p);
  }
  audio.fx("photo");
  s.score += add;
  game.animate([{ filter: "brightness(4)" }, { filter: "brightness(1)" }], 260);
  photo = null;
  change(returnMode);
  note = {
    name,
    result: add ? "+" + add + " pts" : "Best shot kept",
    expires: now + 12,
  };
  render(true);
}
function act(a) {
  audio.start();
  if (!a) return;
  if (a === "dismissNote") {
    note = undefined;
    return render(true);
  }
  if (a === "mute") {
    muted = !muted;
    audio.sound(!muted);
    render(true);
    return;
  }
  audio.fx("tap");
  if (a === "full") {
    (document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen?.()
    )?.catch(() => {});
    return;
  }
  if (a === "title" || a === "again") {
    s = blank();
    world.gear(1);
    photo = null;
    return change(a === "title" ? "title" : "gear");
  }
  if (a === "gear") return change(a);
  if (a === "view" || a === "forward") {
    if (a === "view") s.first = !s.first;
    s.look = s.tilt = 0;
    if (a === "view" && s.first)
      toast("Drag to look around · F faces the trail");
    return render(true);
  }
  if (a === "yield") {
    startYield(s);
    return render(true);
  }
  if (a.startsWith("gear")) {
    s.gear = +a.at(-1);
    world.gear(s.gear);
    return render(true);
  }
  if (a === "start") {
    s.sightings = encounters(saved);
    s.ticket = board.begin();
    world.gear(s.gear);
    return change("walk");
  }
  if (a === "pause") {
    if (s.mode === "waiting") return;
    prior = s.mode;
    return change("pause");
  }
  if (["roll", "journal"].includes(a)) {
    journalTab = a === "journal";
    return render(true);
  }
  if (["map", "help", "reset", "album", "leaders"].includes(a)) {
    journalTab = !s.photos.length;
    returnMode = s.mode;
    return change(a);
  }
  if (a === "back") {
    if (s.mode === "photo") photo = null;
    return change(
      s.mode === "pause"
        ? prior
        : s.mode === "gear"
          ? "title"
          : returnMode || "title",
    );
  }
  if (a === "dodgeLeft" || a === "dodgeRight")
    s.steer = a === "dodgeLeft" ? -1 : 1;
  if (a === "auto" || a === "reverse") {
    s.auto = a === "auto" ? !s.auto && !s.reverse : false;
    s.reverse = a === "reverse" ? !s.reverse : false;
    keys = {};
  }
  if (["snack", "drink", "rest", "pee"].includes(a)) {
    if (s.mode === "pause" && prior !== "walk") return change(prior);
    if (s.mode !== "walk") change("walk");
    let used = s.snacks + s.drinks;
    const stops = s.WC;
    let msg = consume(s, a);
    if (a !== "pee" || s.WC > stops) audio.fx(a);
    toast(msg);
    if (used > s.snacks + s.drinks) {
      s.gesture = a;
      s.gestureEnd = now + 1;
    }
  }
  if (a === "left" || a === "right") {
    let msg = choose(s, a === "left" ? -1 : 1);
    change("walk");
    toast(msg);
  }
  if (a === "cross") {
    s.bear = "cross";
    phase = now;
    change("waiting");
  }
  if (a === "camera") {
    let o = spotAt(s);
    if (!o) {
      toast("No photo spot here. Watch for the camera cue.");
      return render();
    }
    let ideal = o.rare
      ? clamp(
          (2 * Math.atan(o.span / (2 * (o.at + 6.7 - s.d))) * 180) / Math.PI,
          13,
          54,
        )
      : o.type === "marmot"
        ? clamp(134 / (o.at + 5 - s.d), 17, 50)
        : o.type === "bear"
          ? 19
          : o.type === "falls"
            ? 48
            : 37;
    photo = {
      spot: o,
      pan: (o.side || 1) * Math.min(0.092, ideal * 0.004),
      tilt: 0.038,
      ideal,
      zoom: ideal + 6,
    };
    returnMode = s.mode;
    return change("photo");
  }
  if (a === "snap") return snap();
  if (a === "in" || a === "out")
    photo.zoom = clamp(photo.zoom + (a === "in" ? -6 : 6), 13, 62);
  if (a === "center") {
    photo.pan = 0;
    photo.tilt = 0;
  }
  render(true);
}
ui.onsubmit = (e) => {
  e.preventDefault();
  if (s.mode === "done" && e.target.id === "submitScore")
    board.submit(e.target, s, () => render(true));
};
ui.onclick = (e) => {
  let a = e.target.closest("button")?.dataset.act;
  if (a) act(a);
};
document.onfullscreenchange = () => render(true);
window.onkeydown = (e) => {
  let k = e.key.toLowerCase(),
    m = s.mode;
  if (e.target instanceof HTMLInputElement) {
    if (k === "escape") e.target.blur();
    return;
  }
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (k === " " || k.startsWith("arrow")) e.preventDefault();
  if (e.repeat) return;
  if (k === "escape") {
    if (["walk", "fork", "tired", "bear"].includes(m)) act("pause");
    else if (m === "done") act("title");
    else if (m !== "title" && m !== "waiting") act("back");
    return;
  }
  if (k === "enter" && document.activeElement.tagName === "BUTTON") return;
  if (m === "fork" && ["arrowleft", "arrowright", "a", "d"].includes(k))
    return act(k === "a" || k === "arrowleft" ? "left" : "right");
  if (m === "photo") {
    if ([" ", "enter", "c"].includes(k)) return act("snap");
    if (k === "f") return act("center");
    if (["=", "+", "-"].includes(k)) return act(k === "-" ? "out" : "in");
  }
  if (m === "bear" && k === "c") return act("camera");
  if (m === "tired" && k === "1" && s.snacks) return act("snack");
  if (m === "walk") {
    let a = {
      g: "album",
      v: "view",
      f: "forward",
      m: "map",
      y: "yield",
      1: "snack",
      2: "drink",
      p: "pee",
      c: "camera",
      " ": "auto",
      r: "rest",
    }[k];
    if (a) return act(a);
    if (["w", "s", "arrowup", "arrowdown"].includes(k))
      s.auto = s.reverse = false;
  }
  if (k === "enter" && ["title", "gear", "bear"].includes(m))
    return act({ title: "gear", gear: "start", bear: "cross" }[m]);
  keys[k] = true;
};
window.onkeyup = (e) => delete keys[e.key.toLowerCase()];
window.onblur = () => {
  keys = {};
  if (s.mode === "walk") {
    prior = s.mode;
    change("pause");
  }
};
document.onvisibilitychange = () => {
  hiddenAudio = document.hidden;
  audio.sound(!hiddenAudio && !muted);
};
game.style.touchAction = "none";
game.onpointerdown = (e) => {
  if (s.first && s.mode === "walk") drag = [e.clientX, e.clientY];
};
ui.onpointerdown = (e) => {
  if (photo && !e.target.closest("button")) drag = [e.clientX, e.clientY];
};
window.onpointerup = window.onpointercancel = () => (drag = null);
window.onpointermove = (e) => {
  if (drag && !photo && s.first && s.mode === "walk") {
    s.look += (e.clientX - drag[0]) * 0.004;
    s.tilt = clamp(s.tilt + (e.clientY - drag[1]) * 0.004, -1.04, 1.02);
    drag = [e.clientX, e.clientY];
    return;
  }
  if (!drag || !photo) return;
  photo.pan = clamp(photo.pan + (e.clientX - drag[0]) * 0.0015, -0.36, 0.36);
  photo.tilt = clamp(photo.tilt + (e.clientY - drag[1]) * 0.0015, -0.28, 0.28);
  drag = [e.clientX, e.clientY];
};
function frame(ms) {
  let dt = last ? Math.min(0.095, (ms - last) / 1000) : 0.016;
  last = ms;
  now += dt;
  let down = (a, b) => (keys[a] || keys[b] ? 1 : 0);
  let side = down("d", "arrowright") - down("a", "arrowleft");
  if (now > until) notice = "";
  if (note && s.mode === "walk" && now > note.expires) note = undefined;
  if (s.mode === "walk") {
    const before = s.mode;
    if (!side && !s.steer && s.speed && !muddy(s))
      s.lane *= Math.exp(-dt * 2.1);
    let msg = travel(s, dt, {
      forward: down("w", "arrowup"),
      back: down("s", "arrowdown") || s.reverse,
      side: side || s.steer || 0,
      run: keys.shift,
    });
    if (s.reverse && s.d === 0) s.reverse = false;
    if (side || !muddy(s)) s.steer = 0;
    if (msg) toast(msg);
    if (s.speed) {
      const speed = Math.abs(s.speed);
      const cadence = Math.min(3.2, speed * 1.35, 1.06 + speed * 0.32);
      const previous = Math.floor(s.stride);
      s.stride += dt * cadence;
      if (Math.floor(s.stride) !== previous)
        audio.footfall(alpine(s.d), cadence, s.gear, previous % 2 === 0);
    }
    let spot = spotAt(s);
    if (spot && !s.seen[spot.name] && (!s.auto || s.d >= spot.at - 0.25)) {
      s.seen[spot.name] = true;
      if (spot.type === "marmot" || spot.rare) audio.fx("whistle");
      if (s.auto && spot.type !== "bear") {
        s.auto = false;
        s.speed = 0;
      }
    }
    if (before !== s.mode) {
      note = undefined;
      keys = {};
      s.reverse = false;
      if (s.mode === "done") {
        best = Math.max(best, s.score);
        try {
          localStorage.setItem("rainier.best", best);
        } catch {}
      }
    }
  } else if (s.mode === "waiting") {
    s.crossing = clamp((now - phase) / 3);
    if (s.crossing === 1) {
      s.score += 150;
      change("walk");
      toast("Clear trail  ·  +150 pts for patience");
    }
  } else if (photo) {
    photo.pan = clamp(photo.pan - side * dt * 0.41, -0.36, 0.36);
    photo.tilt = clamp(
      photo.tilt + (down("w", "arrowup") - down("s", "arrowdown")) * dt * 0.41,
      -0.28,
      0.28,
    );
  }
  render();
  world.draw(s, now, dt, photo);
  if (photo) {
    let pts = photoValue();
    if ($("weather"))
      $("weather").textContent = photo.clear
        ? "The mountain is out! Center for +60"
        : "Cloud cover · Wait for a clear peak +60";
    if (photo.whistle) {
      audio.fx("whistle");
      photo.whistle = false;
    }
    let dx =
      (photo.pan * innerHeight * 50) / Math.tan((photo.fov * Math.PI) / 360);
    let dy = (photo.tilt * 50) / Math.tan((photo.fov * Math.PI) / 360);
    $("target").style.left = clamp(50 + dx / innerWidth, 4, 96) + "%";
    $("target").style.top = clamp(50 + dy, 4, 96) + "%";
    let aimed = Math.hypot(photo.pan, photo.tilt) < 0.049;
    $("target").hidden = aimed;
    $("focus").classList.toggle("hit", aimed && pts > 0);
    $("feedback").textContent = pts
      ? pts +
        " pts  ·  " +
        (!aimed
          ? "Center the ring"
          : photo.zoom > photo.ideal + 5
            ? "Zoom in +"
            : photo.zoom < photo.ideal - 5
              ? "Zoom out −"
              : photo.spot.rare
                ? photo.spot.up
                  ? "+100 pose!"
                  : "Wait for pose"
                : photo.clear
                  ? "+60 clear summit"
                  : "In focus")
      : "Off target";
  }
  audio.mix(s.d, !!photo || s.mode === "pause");
  requestAnimationFrame(frame);
}
render();
requestAnimationFrame(frame);

setupFeedback("rainier");
