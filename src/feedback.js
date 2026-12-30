import "./feedback.css";
const endpoint = "https://zorro-birth-of-the-fox.vercel.app/api/feedback";
const titles = {
  zorro: "Zorro",
  rainier: "Mount Rainier",
  metamorphosis: "Metamorphosis",
};

export function setupFeedback(game) {
  const dialog = document.createElement("dialog");
  dialog.id = "playerFeedback";
  dialog.dataset.game = game;
  dialog.setAttribute("aria-labelledby", "feedbackTitle");
  dialog.innerHTML = `
    <button type="button" class="fb-close" aria-label="Close feedback">×</button>
    <div class="fb-game">${titles[game]}</div>
    <h2 id="feedbackTitle">Send feedback</h2>
    <form>
      <fieldset aria-label="Type of feedback">
        <label><input type="radio" name="category" value="other" checked><span>General</span></label>
        <label><input type="radio" name="category" value="bug"><span>Bug</span></label>
        <label><input type="radio" name="category" value="idea"><span>Idea</span></label>
      </fieldset>
      <label class="fb-label" for="feedbackNote">Your message</label>
      <textarea id="feedbackNote" name="message" required maxlength="1200" rows="5" autofocus></textarea>
      <div class="fb-info">Only the game creator will see this.<span aria-hidden="true"></span></div>
      <div class="fb-error" role="alert"></div>
      <div class="fb-buttons"><button type="button" class="fb-cancel">Cancel</button>
        <button type="submit" class="fb-send">Send feedback</button></div>
    </form>
    <div class="fb-thanks" hidden role="status">Thanks for playing. Your feedback was sent.
      <div class="fb-buttons"><button type="button" class="fb-send">Done</button></div>
    </div>`;
  const root =
    game === "zorro" ? "#app" : game === "metamorphosis" ? "#game" : "body";
  document.querySelector(root).append(dialog);
  const get = (selector) => dialog.querySelector(selector);
  const form = get("form"),
    note = get("textarea"),
    submit = get("[type=submit]"),
    error = get(".fb-error"),
    thanks = get(".fb-thanks");
  let id,
    busy = false;
  function update() {
    note.placeholder = {
      other: "What did you enjoy? What could be better?",
      bug: "Where were you in the game? What happened?",
      idea: "What would you like to see in the game?",
    }[form.elements.category.value];
    get(".fb-info span").textContent = note.value.length + " / 1,200";
    submit.disabled = busy || !note.value.trim();
  }
  // Keep drafts in memory. A retry of the same note reuses its submission ID.
  form.oninput = () => {
    id = undefined;
    error.textContent = "";
    update();
  };
  document.addEventListener("click", (event) => {
    if (!event.target.closest("[data-feedback]") || dialog.open) return;
    thanks.hidden = true;
    form.hidden = false;
    get("h2").textContent = "Send feedback";
    update();
    dialog.showModal();
    if (!busy) note.focus();
  });
  for (const el of dialog.querySelectorAll("button[type=button]"))
    el.onclick = () => dialog.close();
  for (const event of ["keydown", "keyup", "pointerdown"])
    dialog.addEventListener(event, (e) => e.stopPropagation());
  form.onsubmit = async (event) => {
    event.preventDefault();
    const message = note.value.trim(),
      category = form.elements.category.value;
    if (!message || busy) return;
    busy = true;
    note.readOnly = true;
    get("fieldset").disabled = true;
    submit.disabled = true;
    submit.textContent = "Sending…";
    error.textContent = "";
    try {
      id ??= crypto.randomUUID();
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "omit",
        referrerPolicy: "no-referrer",
        body: JSON.stringify({ game, id, category, message }),
        signal: AbortSignal.timeout(10000),
      });
      if (response.status !== 204) {
        error.textContent =
          response.status === 429
            ? "Please wait a minute and try again."
            : "Couldn’t send. Your draft is here. Please try again.";
        return;
      }
      form.reset();
      id = undefined;
      form.hidden = true;
      thanks.hidden = false;
      get("h2").textContent = "Feedback sent";
      if (dialog.open) get(".fb-thanks button").focus();
    } catch {
      error.textContent = "Couldn’t send. Check your connection and try again.";
    } finally {
      busy = false;
      note.readOnly = false;
      get("fieldset").disabled = false;
      submit.textContent = "Send feedback";
      update();
    }
  };
}
