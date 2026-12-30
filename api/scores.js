import { readFileSync } from "node:fs";
import pg from "pg";
import { randomUUID, createHmac, timingSafeEqual } from "node:crypto";
let pool;
function db() {
  if (!process.env.BOARD_DB) throw Error("Database unavailable");
  return (pool ??= new pg.Pool({
    connectionString: process.env.BOARD_DB,
    ssl: {
      rejectUnauthorized: true,
      ca: readFileSync("db/supabase.crt", "utf8"),
    },
    max: 2,
    connectionTimeoutMillis: 7000,
    idleTimeoutMillis: 6000,
    allowExitOnIdle: true,
  }).on("error", () => {}));
}
function signature(value) {
  return createHmac("sha256", process.env.RUN_SIGNING_KEY)
    .update(value)
    .digest("hex");
}
function start() {
  let payload = randomUUID() + "." + Date.now();
  return payload + "." + signature(payload);
}
function check(token) {
  if (
    typeof token !== "string" ||
    !/^[a-f0-9-]{36}\.\d{13}\.[a-f0-9]{64}$/.test(token)
  )
    return;
  let [id, issued, mac] = token.split("."),
    age = Date.now() - Number(issued);
  if (
    age < 50000 ||
    age > 86400000 ||
    !timingSafeEqual(
      Buffer.from(signature(id + "." + issued)),
      Buffer.from(mac),
    )
  )
    return;
  return id;
}
const int = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
// Recompute the total from bounded gameplay events. No photos or device IDs are sent.
export function total(run) {
  if (!run || typeof run !== "object") return;
  const { gear, safe, clean, snacks, time, penalty, photos, polite = 0 } = run;
  if (
    !int(polite, 0, 3) ||
    !int(gear, 0, 2) ||
    !int(safe, 0, 3) ||
    !int(clean, 0, 6) ||
    !int(snacks, 0, 4) ||
    !int(time, 0, 261) ||
    !int(penalty, 0, 100000) ||
    !Array.isArray(photos) ||
    photos.length > 11 - safe
  )
    return;
  const maxima = [
    325, 225, 285, 325, 225, 285, 285, 285, 285, 575, 575, 575, 575, 575,
  ];
  let sum =
    1394 +
    polite * 30 +
    safe * 125 +
    clean * 75 +
    snacks * 100 +
    time +
    (gear === 2 ? 600 : 0) -
    penalty;
  const used = new Set();
  for (const p of photos) {
    if (
      !Array.isArray(p) ||
      p.length !== 2 ||
      !int(p[0], 0, maxima.length - 1) ||
      used.has(p[0]) ||
      !int(p[1], 25, maxima[p[0]])
    )
      return;
    used.add(p[0]);
    sum += p[1];
  }
  if (
    [...used].filter((i) => i >= 6 && i <= 8).length > 3 - safe ||
    [...used].filter((i) => i >= 9 && i <= 10).length > 1 ||
    [...used].filter((i) => i > 10).length > 1
  )
    return;
  return Math.max(0, sum);
}
export default async function scores(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Vary", "Origin");
  // itch.io hosts browser games on this shared, credential-free origin.
  if (req.headers.origin === "https://html-classic.itch.zone") {
    res.setHeader("Access-Control-Allow-Origin", req.headers.origin);
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    if (req.method === "OPTIONS") return res.status(204).end();
  }
  res.setHeader("X-Content-Type-Options", "nosniff");
  try {
    if (req.method === "GET") {
      const { rows } = await db().query(
        "select name, points from rainier.scores where points >= 0 order by points desc,finished_at limit 10",
      );
      return res.status(200).json({ rows });
    }
    if (req.method !== "POST") return res.status(405).end();
    if (
      !req.headers["content-type"]?.startsWith("application/json") ||
      Number(req.headers["content-length"]) > 3000
    )
      return res.status(400).end();
    if (req.body?.start === true)
      return res.status(200).json({ token: start() });
    const { name, token, run } = req.body || {};
    const id = check(token);
    if (!id)
      return res.status(403).json({
        error:
          "This hike could not be verified. Start a new hike to post a score.",
      });
    if (
      typeof name !== "string" ||
      !/^[\p{L}\p{N}][\p{L}\p{N}\p{M} ._’-]{0,17}$/u.test(name) ||
      name !== name.trim()
    )
      return res.status(400).json({
        error:
          "Use up to 18 letters or numbers, with spaces, dots, dashes or underscores.",
      });
    const points = total(run);
    if (!Number.isInteger(points) || points !== run.points)
      return res
        .status(400)
        .json({ error: "The score did not match this hike." });
    const { rows } = await db().query(
      "insert into rainier.scores (run_id,name,points) values ($1,$2,$3) on conflict (run_id) do nothing returning name,points",
      [id, name, points],
    );
    if (!rows.length) {
      const original = await db().query(
        "select name,points from rainier.scores where run_id=$1",
        [id],
      );
      if (
        original.rows[0]?.name !== name ||
        original.rows[0]?.points !== points
      )
        return res
          .status(409)
          .json({ error: "This hike is already on the board." });
    }
    const rank = await db().query(
      "select count(*)::integer+1 as rank from rainier.scores where points>$1",
      [points],
    );
    return res.status(200).json({ rank: rank.rows[0].rank });
  } catch {
    return res.status(503).json({
      error:
        "Leaderboard unavailable. Your local score is safe. Try again shortly.",
    });
  }
}
