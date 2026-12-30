import { inject } from "@vercel/analytics";

// One production page view. Offline copies, previews and gameplay stay separate.
const home = "https://rainier-hike.vercel.app";
function allowed() {
  return (
    location.origin === home &&
    !navigator.globalPrivacyControl &&
    ![navigator.doNotTrack, window.doNotTrack].some(
      (value) => value === "1" || value === "yes",
    )
  );
}
// Suppress the analytics request if the referring page exposed a private path.
function safeReferrer() {
  if (!document.referrer) return true;
  try {
    const ref = new URL(document.referrer);
    return ref.origin === home || ref.href === ref.origin + "/";
  } catch {
    return false;
  }
}

const config = import.meta.env.VITE_VERCEL_OBSERVABILITY_CLIENT_CONFIG ||
  "__PUBLIC_ANALYTICS_CONFIG__";
let counted = false;
if (allowed() && safeReferrer() && config.startsWith("{")) {
  inject({
    mode: "production",
    beforeSend(event) {
      if (counted || !allowed() || event.type !== "pageview") return null;
      counted = true;
      return { type: "pageview", url: home + "/" };
    },
  }, config);
}
