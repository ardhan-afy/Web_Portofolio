// All tracks share one timeline. Manual pause retains the playhead.
(() => {
  const stage = $("#motionGraphic"),
    replay = $("#replayMotion"),
    tracks = [],
    duration = 8600;
  const [idea, code] = all(".word"),
    screens = all(".screens img"),
    lines = all(".scene pre span");
  const ease = "cubic-bezier(.22,1,.36,1)";
  function track(el, frames, delay, length, easing = ease) {
    const a = el.animate(frames, { duration: length, delay, easing, fill: "both" });
    a.pause();
    tracks.push(a);
  }
  for (const [i, word] of [idea, code].entries()) {
    const chars = [...word.textContent];
    word.replaceChildren();
    chars.forEach((c, j) => {
      const letter = document.createElement("span");
      letter.textContent = c;
      word.append(letter);
      track(
        letter,
        [
          {
            transform:
              "translate(" +
              (j % 2 ? -18 : 22) +
              "%," +
              (i && j % 2 ? -125 : 120) +
              "%) rotate(" +
              (j % 2 ? 11 : -14) +
              "deg)",
          },
          { transform: "none" },
        ],
        (i ? 2170 : 60) + j * (i ? 75 : 135),
        700,
      );
      track(
        letter,
        [{ translate: "0 0" }, { translate: (j - 1.5) * 35 + "% " + (j % 2 ? -130 : 130) + "%" }],
        (i ? 3360 : 1490) + j * 45,
        500,
        "ease-in",
      );
    });
    track(
      word,
      [
        { opacity: 1, transform: "scale(1)", offset: 0 },
        { opacity: 1, transform: "scale(1)", offset: 0.66 },
        { opacity: 0, transform: "scale(1.65) rotate(-5deg)" },
      ],
      i ? 2080 : 0,
      i ? 1870 : 2110,
      "linear",
    );
  }
  track(
    $(".sweep"),
    [
      { transform: "translateX(-115%) skewX(-7deg)" },
      { transform: "none", offset: 0.31 },
      { transform: "none", offset: 0.69 },
      { transform: "translateX(115%) skewX(-7deg)" },
    ],
    1540,
    2630,
    "ease-in-out",
  );
  track(
    $(".scene pre"),
    [
      { opacity: 0 },
      { opacity: 1, offset: 0.13 },
      { opacity: 1, transform: "none", offset: 0.72 },
      { opacity: 0, transform: "rotateY(-38deg) scale(.32)" },
    ],
    3760,
    1840,
    "linear",
  );
  lines.forEach((line, j) =>
    track(line, [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0)" }], 3880 + j * 255, 380, "linear"),
  );
  function compose() {
    const small = innerWidth <= 760;
    track(
      screens[2],
      [
        { opacity: 0, transform: "translate(60%,-10%) rotateY(-55deg) rotateZ(-16deg) scale(.3)" },
        { opacity: 1, transform: "rotateY(-28deg) rotateZ(-9deg) scale(1.23)", offset: 0.32 },
        { opacity: 1, transform: "scale(1.13)", offset: 0.59 },
        { opacity: 1, transform: small ? "translateY(18%)" : "translateX(165%)" },
      ],
      4950,
      2980,
      "ease-in-out",
    );
    screens.slice(0, 2).forEach((el, i) =>
      track(
        el,
        [
          { opacity: 0, transform: "translateY(85%) rotate(20deg)" },
          {
            opacity: 1,
            transform: small
              ? "translate(" + (i ? 65 : -65) + "%,20%) rotate(" + (i ? 10 : -10) + "deg) scale(.8)"
              : "translateX(" +
                (i ? 217 : 106) +
                "%) rotate(" +
                (i ? 12 : -10) +
                "deg) scale(" +
                (i ? 0.84 : 0.83) +
                ")",
          },
        ],
        7060 + i * 180,
        1260,
      ),
    );
    track(
      $(".final-word"),
      [
        { opacity: 0, clipPath: "inset(0 100% 0 0)", translate: "-15% 0" },
        { opacity: 1, clipPath: "inset(0)", translate: "0 0" },
      ],
      7030,
      1350,
    );
  }
  const base = tracks.length;
  compose();
  let visible = false,
    elapsed = 0,
    previous = 0,
    frame = 0;
  function paint() {
    tracks.forEach(
      (a) => (a.currentTime = motion() || (paused && !reduced.matches && elapsed) ? elapsed : duration),
    );
  }
  function tick(t) {
    elapsed = Math.min(duration, elapsed + (previous ? t - previous : 0));
    previous = t;
    paint();
    if (elapsed < duration) frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    previous = 0;
    replay.disabled = !motion();
    paint();
    if (visible && !document.hidden && motion() && elapsed < duration) frame = requestAnimationFrame(tick);
  }
  replay.onclick = () => {
    elapsed = 0;
    sync();
  };
  new IntersectionObserver(
    ([e]) => {
      visible = e.isIntersecting;
      sync();
    },
    { threshold: 0.24 },
  ).observe(stage);
  document.addEventListener("visibilitychange", sync);
  document.addEventListener("motionchange", sync);
  matchMedia("(max-width:760px)").onchange = () => {
    tracks.splice(base).forEach((a) => a.cancel());
    compose();
    sync();
  };
  sync();
})();
