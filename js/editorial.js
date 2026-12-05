const $ = (selector) => document.querySelector(selector);
const all = (selector) => Array.from(document.querySelectorAll(selector));
const root = document.documentElement;
const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const motion = () => !root.classList.contains("motion-off") && !reduced.matches;
const pause = $("#motionToggle");
let paused = root.classList.contains("motion-off");
function syncMotion() {
  root.classList.toggle("motion-off", paused || reduced.matches);
  pause.disabled = reduced.matches;
  pause.title = reduced.matches
    ? "Gerak dikurangi oleh perangkat"
    : motion()
      ? "Pause motion"
      : "Play motion";
  pause.setAttribute("aria-label", pause.title);
  pause.setAttribute("aria-pressed", String(!motion()));
  pause.querySelector("path").setAttribute("d", motion() ? "M8 5v14M16 5v14" : "M6 4v16l13-8Z");
  document.dispatchEvent(new Event("motionchange"));
}
pause.onclick = () => {
  paused = !paused;
  try {
    localStorage.setItem("ardhan-motion", paused ? "off" : "on");
  } catch {}
  syncMotion();
};
reduced.onchange = syncMotion;
syncMotion();
const theme = $("#themeToggle");
function setTheme(light) {
  root.dataset.theme = light ? "light" : "dark";
  theme.setAttribute("aria-label", light ? "Aktifkan tema gelap" : "Aktifkan tema terang");
  theme.setAttribute("aria-pressed", String(light));
  $('meta[name="theme-color"]').content = light ? "#f7f9ff" : "#080c14";
  try {
    localStorage.setItem("ardhan-theme", root.dataset.theme);
  } catch {}
}
setTheme(root.dataset.theme === "light");
theme.onclick = () => setTheme(root.dataset.theme !== "light");
$("#year").textContent = new Date().getFullYear();
const nav = $("#navTabs"),
  links = all(".tab");
let lastScroll = 0,
  pending = false;
function navUpdate() {
  $(".navbar").classList.toggle("scrolled", scrollY > 70);
  const current =
    links.filter((a) => $(a.hash).getBoundingClientRect().top < innerHeight * 0.38).pop() || links[0];
  const active = scrollY + innerHeight >= root.scrollHeight - 3 ? links.at(-1) : current;
  links.forEach((a) =>
    a === active ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current"),
  );
  nav.style.setProperty("--x", active.offsetLeft + "px");
  nav.style.setProperty("--w", active.offsetWidth + "px");
  if (Math.abs(scrollY - lastScroll) > 4) {
    $(".navbar").classList.toggle("compact", scrollY > lastScroll && scrollY > 60);
    lastScroll = scrollY;
  }
  pending = false;
}
addEventListener(
  "scroll",
  () => {
    if (!pending) {
      requestAnimationFrame(navUpdate);
      pending = true;
    }
  },
  { passive: true },
);
new ResizeObserver(navUpdate).observe(nav);
document.fonts.ready.then(navUpdate);
navUpdate();
const form = $("#contactForm"),
  statusText = $("#formSuccess");
let toastTimer;
function notify(msg) {
  statusText.textContent = msg;
  statusText.classList.add("toast");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    statusText.classList.remove("toast");
    statusText.textContent = "";
  }, 5200);
}
form.onsubmit = (e) => {
  e.preventDefault();
  const [name, email, message] = ["name", "email", "message"].map((k) => form.elements[k].value.trim());
  const errors = {
    name: name.length < 3 ? "Masukkan minimal 3 karakter." : "",
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "" : "Periksa alamat email.",
    message: message.length < 10 ? "Tulis minimal 10 karakter." : "",
  };
  for (const [id, error] of Object.entries(errors)) {
    form.elements[id].setAttribute("aria-invalid", String(!!error));
    $("#" + id + "Error").textContent = error;
  }
  const invalid = form.querySelector("[aria-invalid=true]");
  if (invalid) {
    invalid.focus();
    notify("Periksa kolom yang ditandai.");
    return;
  }
  const body = encodeURIComponent("Nama: " + name + "\nEmail: " + email + "\n\n" + message);
  notify("Draf siap. Kirim lewat aplikasi email. Jika tidak terbuka, gunakan alamat email di halaman ini.");
  location.href =
    $('a[href^="mailto:"]').href +
    "?subject=" +
    encodeURIComponent("Pesan portofolio dari " + name) +
    "&body=" +
    body;
};
$(".qr").addEventListener("keydown", (e) => {
  if (e.key === "Escape") $(".qr").open = false;
});
document.addEventListener("click", (e) => {
  if (!e.target.closest(".qr")) $(".qr").open = false;
});
// Short editorial cuts, independent of the draggable elements.
const entrances = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const node = entry.target;
      entrances.unobserve(node);
      if (!motion()) continue;
      const frames = node.matches(".record-feature")
        ? [
            { transform: "translateX(4%)", opacity: 0.6 },
            { transform: "none", opacity: 1 },
          ]
        : [{ clipPath: "inset(0 0 86% 0)" }, { clipPath: "inset(0 0 0 0)" }];
      node.animate(frames, { duration: 640, easing: "cubic-bezier(.22,1,.36,1)" });
    }
  },
  { threshold: 0.38 },
);
all("#tentang h2,.record-feature,.contact-lead h2").forEach((el) => entrances.observe(el));
document.addEventListener("motionchange", () => {
  if (!motion())
    document
      .getAnimations()
      .filter((a) => a.playState === "running")
      .forEach((a) => a.finish());
});
