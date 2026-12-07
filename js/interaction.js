// One clock per visible interaction. Stop scheduling frames while idle or hidden.
function clock(node, step) {
  let visible = false,
    last = 0,
    frame = 0;
  function tick(t) {
    frame = 0;
    const dt = last ? Math.min((t - last) / 1000, 0.034) : 0.016;
    last = t;
    if (step(dt)) wake();
  }
  function wake() {
    if (!frame && visible && !document.hidden && motion()) frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    frame = last = 0;
    wake();
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(node);
  document.addEventListener("visibilitychange", sync);
  document.addEventListener("motionchange", sync);
  return wake;
}
function drag(node, start, move, finish) {
  let held = null;
  node.addEventListener("pointerdown", (e) => {
    if (held || !e.isPrimary || e.button !== 0) return;
    held = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp };
    node.setPointerCapture(e.pointerId);
    start(e);
  });
  node.addEventListener("pointermove", (e) => {
    if (held?.id !== e.pointerId) return;
    move(e.clientX - held.x, e.clientY - held.y, Math.max(0.008, (e.timeStamp - held.t) / 1000), e);
    held.x = e.clientX;
    held.y = e.clientY;
    held.t = e.timeStamp;
  });
  function end(e) {
    if (held?.id !== e.pointerId) return;
    const inertia = e.type === "pointerup" && e.timeStamp - held.t < 110 && motion();
    held = null;
    finish(inertia, e);
  }
  for (const name of ["pointerup", "pointercancel", "lostpointercapture"]) node.addEventListener(name, end);
  node.ondragstart = () => false;
}
(() => {
  const stage = $("#lanyardStage"),
    card = $("#astroBadge"),
    anchor = $("#badgeAnchor"),
    paths = all(".strap g path");
  let x = 0,
    y = 0,
    vx = 0,
    vy = 0,
    rotation = 0,
    spin = 0,
    held = false,
    w,
    h,
    bw,
    bh,
    base,
    limit;
  function paint() {
    // Bound the projected corners, including the angle around the clip.
    rotation = clamp(rotation, -24, 24);
    const rad = ((rotation + 6) * Math.PI) / 180;
    const reach = (bh + 24) * Math.sin(rad);
    const half = (bw * Math.cos(rad)) / 2;
    const safe = Math.min(16, Math.max(0, ((innerWidth - w) / 2) * 0.24));
    x = clamp(x, -w / 2 + half + Math.max(0, reach) - safe, w / 2 - half + Math.min(0, reach) + safe);
    const lift = (Math.abs(Math.sin(rad)) * bw) / 2;
    y = clamp(y, Math.max(-base + 48 + lift, -base * 0.52), h - base - bh - lift - 25);
    anchor.style.transform =
      "translate3d(calc(-50% + " + x + "px)," + y + "px,0) rotate(" + (rotation + 6) + "deg)";
    card.style.setProperty("--shine", 50 + x * 0.36 + rotation + "%");
    const cx = w / 2 + x,
      cy = base + y - 22,
      bend = clamp(-vx * 0.038, -30, 30) + Math.max(0, -y) * 0.43;
    const d =
      "M " +
      (w / 2 + 14) +
      " -10 C " +
      (w / 2 + bend) +
      " " +
      cy * 0.42 +
      " " +
      (cx + bend - x * 0.2) +
      " " +
      cy * 0.72 +
      " " +
      cx +
      " " +
      cy;
    paths.forEach((p) => p.setAttribute("d", d));
  }
  function measure() {
    w = stage.clientWidth;
    h = stage.clientHeight;
    bw = anchor.offsetWidth;
    bh = anchor.offsetHeight;
    base = (h - bh) * 0.54;
    anchor.style.top = base + "px";
    limit = (w - bw) * 0.48;
    paint();
  }
  const wake = clock(stage, (dt) => {
    if (held) return false;
    // Gravity along the arc, with a spring for vertical stretch and angular lag.
    const gravity = (9.81 * 900) / Math.max(115, base);
    vx += (-gravity * x - 3.8 * vx) * dt;
    vy += (-85 * (y + (x * x) / (2 * base)) - 9 * vy) * dt;
    x += vx * dt;
    y += vy * dt;
    spin += ((-x * 0.095 - vx * 0.012 - rotation) * 100 - 13 * spin) * dt;
    rotation += spin * dt;
    if (
      Math.abs(x) + Math.abs(y) + Math.abs(vx) + Math.abs(vy) + Math.abs(rotation) + Math.abs(spin) <
      0.16
    ) {
      x = y = vx = vy = rotation = spin = 0;
      paint();
      return false;
    }
    paint();
    return true;
  });
  function release(inertia) {
    held = false;
    if (!inertia) vx = vy = 0;
    if (!motion()) {
      x = y = vx = vy = rotation = spin = 0;
      paint();
    } else wake();
  }
  drag(
    card,
    () => {
      held = true;
      vx = vy = spin = 0;
    },
    (dx, dy, dt) => {
      const prev = x,
        py = y;
      x = clamp(x + dx, -limit, limit);
      y += dy;
      rotation = -x * 0.091;
      paint();
      vx = clamp((x - prev) / dt, -600, 600);
      vy = clamp((y - py) / dt, -460, 460);
    },
    release,
  );
  card.onkeydown = (e) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Enter", " "].includes(e.key) || held) return;
    e.preventDefault();
    x = e.key === "ArrowLeft" ? -limit * 0.7 : limit * 0.7;
    y = e.key === "ArrowUp" ? -38 : e.key === "ArrowDown" ? 28 : 0;
    paint();
    release(false);
  };
  new ResizeObserver(measure).observe(stage);
  measure();
  // Transfer the entry speed to the same spring used for pointer releases.
  document.addEventListener("lanyardDrop", () => {
    if (!motion() || held) return;
    vy = Math.min(790, h * 1.05);
    vx = -Math.min(540, limit * 5);
    spin = 126;
    wake();
  }, {once:true});
})();
(() => {
  const orbit = $("#skillOrbit"),
    icons = all(".stack-tile"),
    turn = 2 * Math.PI;
  let slots = 13,
    angle = 0.035,
    velocity = 0,
    held = false,
    hover = false,
    wait = 0,
    auto = 0,
    w,
    h,
    rx,
    ry,
    arc,
    total;
  function measure() {
    w = orbit.clientWidth;
    h = orbit.clientHeight;
    slots = w < 440 ? 8 : w < 630 ? 10 : w < 830 ? 12 : 13;
    rx = w / 2 - (w < 520 ? 46 : 68);
    ry = h * 0.345;
    arc = [0];
    total = 0;
    // Equal distances along the ellipse avoid crowding at its narrow ends.
    for (let j = 1; j <= 360; j++) {
      const a = ((j - 0.5) * turn) / 360;
      total += (Math.hypot(rx * Math.sin(a), ry * Math.cos(a)) * turn) / 360;
      arc.push(total);
    }
    layout();
  }
  function wrapSlot(n, m) {
    return ((n % m) + m) % m;
  }
  function layout() {
    icons.forEach((tile, i) => {
      // Recycle icons at the far edge on compact screens without changing their order.
      const position = wrapSlot(angle * slots + i + slots * 0.25, icons.length);
      const shown = position < slots;
      tile.style.visibility = shown ? "visible" : "hidden";
      if (!shown) return;
      const fade = slots === icons.length ? 1 : clamp(Math.min(position, slots - position) * 3, 0, 1);
      const dist = ((position / slots + 0.75) % 1) * total;
      let l = 0,
        r = 360;
      while (r - l > 1) {
        const m = (r + l) >> 1;
        if (arc[m] < dist) l = m;
        else r = m;
      }
      const a = ((l + (dist - arc[l]) / (arc[r] - arc[l])) * turn) / 360;
      const depth = (1 + Math.sin(a)) / 2,
        scale = (w < 540 ? 0.7 : 0.68) + depth * (w < 540 ? 0.31 : 0.52);
      tile.style.transform =
        "translate3d(" +
        rx * Math.cos(a) +
        "px," +
        ry * Math.sin(a) +
        "px,0) translate(-50%,-50%) perspective(700px) scale(" +
        scale +
        ")";
      tile.style.opacity = fade * (0.84 + 0.16 * depth);
      tile.style.zIndex = 1 + Math.round(depth * 90);
      tile.style.filter = "brightness(" + (0.89 + depth * 0.15) + ")";
    });
  }
  const wake = clock(orbit, (dt) => {
    if (held) return false;
    wait = Math.max(0, wait - dt);
    auto += ((hover || wait ? 0 : 0.013) - auto) * dt * 3;
    velocity *= Math.exp(-3.6 * dt);
    angle += (velocity + auto) * dt;
    layout();
    return !hover || Math.abs(velocity) + Math.abs(auto) > 0.0001;
  });
  orbit.onpointerover = (e) => {
    if (e.pointerType === "mouse" && e.target.closest(".stack-tile")) {
      hover = true;
      auto = 0;
    }
  };
  orbit.onpointerout = (e) => {
    if (e.target.closest(".stack-tile")) {
      hover = false;
      wake();
    }
  };
  drag(
    orbit,
    () => {
      held = true;
      auto = velocity = 0;
    },
    (dx, dy, dt) => {
      let delta = -dx / total;
      angle += delta;
      velocity = clamp(delta / dt, -0.85, 0.85);
      layout();
    },
    (inertia) => {
      held = false;
      hover = false;
      if (!inertia) velocity = 0;
      wait = 1.3;
      wake();
    },
  );
  orbit.onkeydown = (e) => {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    angle += (e.key === "ArrowLeft" ? 1 : -1) / slots;
    auto = velocity = 0;
    wait = 2;
    layout();
    wake();
  };
  new ResizeObserver(measure).observe(orbit);
  measure();
})();
const portrait = $(".about-portrait-static img");
$(".about-grid").onpointermove = (e) => {
  if (e.pointerType !== "mouse" || !motion()) return;
  const r = portrait.getBoundingClientRect();
  portrait.style.transform =
    "translate(" +
    clamp((e.clientX - r.x - r.width / 2) * 0.025, -10, 10) +
    "px," +
    clamp((e.clientY - r.y - r.height / 2) * 0.021, -7, 7) +
    "px)";
};
$(".about-grid").onpointerleave = () => (portrait.style.transform = "");
