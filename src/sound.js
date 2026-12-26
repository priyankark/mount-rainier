import boots from "../assets/footfalls.wav?inline";
import theme from "../assets/48.mp3";
import wind from "../assets/24.mp3";
const songs = [new Audio(theme), new Audio(wind)];
songs.forEach((s) => (s.loop = true));
let enabled = true,
  ctx,
  noise,
  steps;
const recent = [];
const clips = 10;
const duration = 0.4;
export function footfall(grade, pace, gear, left) {
  if (!ctx || !enabled || !steps) return;
  let i;
  do i = Math.floor(Math.random() * clips);
  while (recent.includes(i));
  recent.push(i);
  if (recent.length > 4) recent.shift();
  const source = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter(),
    level = ctx.createGain(),
    pan = ctx.createStereoPanner();
  source.buffer = steps;
  source.playbackRate.value =
    [1.04, 0.94, 1.08][gear] + Math.random() * 0.055 - 0.028;
  // Meadow soil damps the gravel detail. Let it return gradually above the tree line.
  filter.type = "lowpass";
  filter.frequency.value = 1750 + grade * 4450;
  filter.Q.value = 0.35;
  level.gain.value =
    (0.15 + 0.034 * grade) *
    (0.91 + Math.random() * 0.14) *
    (pace > 2.6 ? 1.09 : 1);
  pan.pan.value = left ? -0.067 : 0.067;
  source.connect(filter).connect(level).connect(pan).connect(ctx.destination);
  source.start(ctx.currentTime, i * duration, duration);
}
export function start() {
  if (!ctx) {
    ctx = new AudioContext();
    const dataURL = boots.slice(boots.indexOf(",") + 1);
    const samples = Uint8Array.from(atob(dataURL), (c) => c.charCodeAt(0));
    ctx
      .decodeAudioData(samples.buffer)
      .then((decoded) => {
        steps = decoded;
      })
      .catch(() => console.warn("Footstep audio unavailable"));
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  if (enabled) {
    ctx.resume();
    songs.forEach((s) => s.play().catch(() => {}));
  }
}
export function sound(on) {
  enabled = on;
  if (enabled) start();
  else {
    songs.forEach((s) => s.pause());
    ctx?.suspend();
  }
}
export function mix(d, quiet) {
  songs[0].volume = quiet ? 0.065 : 0.19;
  songs[1].volume = 0.88;
  if (enabled && ctx && Math.abs(d - 310) < 14 && Math.random() < 0.18)
    burst(1600, 0.3, 0.015 * (1 - Math.abs(d - 310) / 14));
}
function burst(freq, duration, vol, delay = 0, pitch) {
  if (!ctx || !enabled) return;
  let t = ctx.currentTime + delay,
    filter = ctx.createBiquadFilter(),
    gain = ctx.createGain(),
    node;
  if (pitch) {
    node = ctx.createOscillator();
    node.frequency.setValueAtTime(freq, t);
    node.frequency.exponentialRampToValueAtTime(pitch, t + duration);
  } else {
    node = ctx.createBufferSource();
    node.buffer = noise;
    filter.type = "lowpass";
    filter.frequency.value = freq;
  }
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(vol, t + 0.011);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  node.connect(filter).connect(gain).connect(ctx.destination);
  if (pitch) filter.frequency.value = 9000;
  node.start(t);
  node.stop(t + duration + 0.01);
}
export function fx(name) {
  if (name === "photo") {
    burst(5400, 0.062, 0.17);
    burst(2200, 0.082, 0.23, 0.099);
  }
  if (name === "snack") {
    for (let i = 0; i < 4; i++) burst(4400, 0.18, 0.099, i * 0.106);
  }
  if (name === "drink") {
    for (let i = 0; i < 4; i++)
      burst(252 + i * 34, 0.12, 0.057, i * 0.111, 610);
  }
  if (name === "pee") burst(4400, 0.83, 0.04);
  if (name === "whistle") burst(2420, 0.47, 0.017, 0, 1410);
  if (name === "tap") burst(960, 0.11, 0.05, 0, 406);
}
