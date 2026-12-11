const surfaces = [
  [
    "Asphalt",
    "asphalt",
    "A representative road texture for exploring underfoot feel.",
  ],
  ["Concrete", "concrete", "A firm pavement-like surface."],
  ["Ceramic tile", "tile", "A smooth indoor flooring sample."],
  ["Artificial turf", "turf", "A textured grass-like sample."],
  ["Wood", "wood", "A court-inspired wooden surface."],
  ["Rubber", "rubber", "A sports-mat-inspired resilient surface."],
];
const choices = document.querySelector("#surfaceButtons");
surfaces.forEach(([name, cls, desc], i) => {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = name;
  b.setAttribute("aria-pressed", String(i === 0));
  b.onclick = () => {
    choices
      .querySelectorAll("button")
      .forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    document.querySelector("#surfaceVisual").className = "sample " + cls;
    document.querySelector("#surfaceName").textContent = name;
    document.querySelector("#surfaceDescription").textContent = desc;
  };
  choices.append(b);
});
const menu = document.querySelector("#menu"),
  nav = document.querySelector("#nav");
menu.onclick = () => {
  menu.setAttribute("aria-expanded", String(nav.classList.toggle("open")));
};
nav.querySelectorAll("a").forEach(
  (a) =>
    (a.onclick = () => {
      nav.classList.remove("open");
      menu.setAttribute("aria-expanded", "false");
    }),
);
const form = document.querySelector("#pilotForm"),
  btn = document.querySelector("#submitBtn"),
  statusEl = document.querySelector("#formStatus");
let busy = false;
function status(text, type) {
  statusEl.textContent = text;
  statusEl.className = type;
}
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (busy || !form.reportValidity()) return;
  const d = new FormData(form);
  if (d.get("website")) return;
  const val = (k) => String(d.get(k) || "").trim();
  if (!val("fullName") || !val("company") || !val("city")) {
    status("Please complete the required fields.", "error");
    return;
  }
  if (
    typeof emailjs === "undefined" ||
    typeof EMAIL_CONFIG === "undefined" ||
    Object.values(EMAIL_CONFIG).some((x) => !x || x.startsWith("YOUR_"))
  ) {
    status(
      "Email service is not configured. Please contact us directly by email.",
      "error",
    );
    return;
  }
  busy = true;
  btn.disabled = true;
  btn.textContent = "Sending…";
  status("Sending your enquiry…", "");
  try {
    await emailjs.send(
      EMAIL_CONFIG.SERVICE_ID,
      EMAIL_CONFIG.TEMPLATE_ID,
      {
        full_name: val("fullName"),
        email: val("email"),
        company: val("company"),
        phone: val("phone") || "Not provided",
        city: val("city"),
        business_type: val("businessType"),
        interest: val("interest"),
        store_space: val("storeSpace") || "Not provided",
        message: val("message") || "No additional message",
        submitted_at: new Date().toISOString(),
      },
      { publicKey: EMAIL_CONFIG.PUBLIC_KEY },
    );
    status("Thank you! Your enquiry has been submitted.", "success");
    form.reset();
  } catch (err) {
    status(
      "Submission could not be confirmed. Please try again or email us directly.",
      "error",
    );
  } finally {
    busy = false;
    btn.disabled = false;
    btn.textContent = "Send enquiry ↗";
  }
});
