import aerial from "../assets/park.jpg";
import { position } from "./geography.js";
import { segment } from "./route.js";
export function trailMap(s) {
  const here = position(s),
    end = position(s, 372);
  const lat = 46.824 - here.z / 111320,
    lon = -121.735 + here.x / (111320 * Math.cos((46.824 * Math.PI) / 180));
  const xy = (p) => [(p.x + 1440) / 6.8, (p.z - 1690) / 6.8];
  const xy2 = (p, d) => [6 + (d * 588) / 372, 80 - (p.y - 1640) * 0.13];
  const route = (state, n, pt = xy) =>
    Array.from({ length: Math.floor(n * 2) + 1 }, (_, i) =>
      pt(position(state, i / 2), i / 2)
        .map((x) => x.toFixed(1))
        .join(","),
    ).join(" ");
  const dot = (x, y) =>
    `<circle cx="${x}" cy="${y}" r="9" fill="#ff5a21" stroke="white" stroke-width="4"/>`;
  const other = {
    routes: {
      49: s.routes[49] === -1 ? 1 : -1,
      211: s.routes[211] === 1 ? -1 : 1,
    },
  };
  const label = (d, str, dx, dy) => {
    const [x, y] = xy(position(s, d));
    return `<circle cx="${x}" cy="${y}" r="4" fill="#fff"/><text x="${x + dx}" y="${y + dy}">${str}</text>`;
  };
  return `<div class="mapMeta"><b>${here.miles.toFixed(2)} / ${end.miles.toFixed(2)} mi</b> · ${here.ft.toLocaleString("en-US")} ft · ${segment(s.d, s.routes)}</div>
 <svg class="terrainMap" viewBox="0 0 600 400" role="img" aria-label="North-up aerial map of the Skyline loop showing your position">
 <image width="600" height="400" href="${aerial}"/><rect width="600" height="400" fill="#0d282b66"/>
 <g fill="none" stroke-linejoin="round" stroke-linecap="round">
 <polyline points="${route(other, 372)}" stroke="#fff" stroke-width="2" stroke-dasharray="4 6"/>
 <polyline points="${route(s, 372)}" stroke="#182e28" stroke-width="7"/>
 <polyline points="${route(s, 372)}" stroke="#ffce5c" stroke-width="4"/>
 <polyline points="${route(s, s.d)}" stroke="#59edce" stroke-width="4"/></g>
 ${label(0, "Paradise", -102, 3)}${label(66, "Glacier Vista", -134, -4)}
 ${label(126, "Panorama Point", 17, 7)}${label(151, "High Skyline", 11, -16)}
 ${label(211, "Golden Gate", 15, -3)}${label(317, "Myrtle Falls", 16, 22)}
 ${dot(...xy(here))}<text x="553" y="39">N ↑</text></svg>
 <svg class="profile" viewBox="0 0 600 90" aria-label="Elevation along the trail"><polygon fill="#d2e1c8" points="6,85 ${route(s, 372, xy2)} 594,85"/><polyline fill="none" stroke="#356652" stroke-width="3" points="${route(s, 372, xy2)}"/>${dot(...xy2(here, s.d))}</svg>
 <small>${lat.toFixed(4)}° N · ${(-lon).toFixed(4)}° W &nbsp; / &nbsp; Simulated position</small>
 <p>Follow gold ahead. Mint shows where you’ve been. Dashes mark alternate routes. Park GPS tracks and USGS terrain guide this condensed hike. Use a trail map for real navigation.</p>`;
}
