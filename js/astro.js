(() => {
  const panels = all("[data-portfolio]"),
    deck = $(".deck"),
    slides = all(".deck button"),
    articles = all(".hp-feature"),
    detail = $("#detail"),
    box = $("#lightbox");
  const wrap = (v, n) => ((v % n) + n) % n;
  let active = 0,
    offset = 0,
    speed = 0,
    pressed = null;
  function panel(id) {
    for (const b of panels) {
      const selected = b.dataset.portfolio === id;
      b.setAttribute("aria-pressed", String(selected));
      $("#" + b.dataset.portfolio).hidden = !selected;
    }
  }
  function render() {
    slides.forEach((b, i) => {
      const d = wrap(i - active - offset + 2, 4) - 2,
        k = Math.abs(d);
      // Wrap behind the visible slides, without sweeping across the center.
      if (Math.abs(Number(b.dataset.position) - d) > 2 && !deck.classList.contains("dragging")) {
        b.style.transition = "none";
        b.style.transform = "translate(-50%,-50%) translateX(" + Math.sign(d) * 196 + "%) scale(.72)";
        b.style.opacity = "0";
        void b.offsetWidth;
        b.style.transition = "";
      }
      b.dataset.position = d;
      b.style.transform =
        "translate(-50%,-50%) translateX(" +
        d * 98 +
        "%) translateZ(" +
        -k * 80 +
        "px) scale(" +
        (1 - k * 0.14) +
        ")";
      b.style.opacity = clamp(2 - k, 0, 1);
      b.style.filter = "brightness(" + (1 - 0.54 * Math.min(k, 1)) + ")";
      b.style.zIndex = Math.round(20 - k * 10);
      b.style.pointerEvents = k > 1.49 ? "none" : "auto";
      b.tabIndex = i === active ? 0 : -1;
      b.setAttribute("aria-current", String(i === active));
    });
  }
  function go(index) {
    active = wrap(index, slides.length);
    offset = 0;
    render();
    $("#count").textContent = "0" + (active + 1) + " / 04";
    $("#projectName").textContent = articles[active].querySelector("h3").textContent;
  }
  function change(step) {
    go(active + step);
  }
  $("#next").onclick = () => change(1);
  $("#prev").onclick = () => change(-1);
  deck.onkeydown = (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      change(e.key === "ArrowRight" ? 1 : -1);
      deck.focus({ preventScroll: true });
    }
  };
  function openProject() {
    history.pushState({ fromDeck: true }, "", "#" + articles[active].id);
    route();
  }
  $("#show").onclick = openProject;
  slides.forEach(
    (b, i) =>
      (b.onclick = (e) => {
        if (!e.detail) i === active ? openProject() : go(i);
      }),
  );
  drag(
    deck,
    (e) => {
      pressed = e.target.closest("button");
      speed = offset = 0;
      deck.classList.add("dragging");
    },
    (dx, dy, dt) => {
      const delta = -dx / slides[0].offsetWidth;
      offset = clamp(offset + delta, -1.45, 1.45);
      speed = 0.4 * speed + (0.6 * delta) / dt;
      render();
    },
    (inertia, e) => {
      deck.classList.remove("dragging");
      if (e.type === "pointerup" && Math.abs(offset) < 0.018 && pressed) {
        const i = Number(pressed.dataset.index);
        if (i === active) openProject();
        else go(i);
      } else {
        const projected = offset + (inertia ? clamp(speed * 0.24, -0.6, 0.6) : 0);
        change(
          Math.abs(offset) * slides[0].offsetWidth > 90 && Math.abs(projected) < 0.5
            ? Math.sign(offset)
            : clamp(Math.round(projected), -1, 1),
        );
      }
    },
  );
  // Use a real history entry for the project, including direct links and Forward.
  function route() {
    const id = location.hash.slice(1),
      i = articles.findIndex((a) => a.id === id);
    if (box.open) box.close();
    if (i >= 0) {
      panel("project");
      go(i);
      articles.forEach((a, j) => (a.hidden = j !== i));
      const thumb = slides[i].querySelector("img").getBoundingClientRect();
      detail.showModal();
      detail.scrollTop = 0;
      const image = articles[i].querySelector(".hp-phone:not([hidden]) img"),
        dest = image.getBoundingClientRect();
      if (motion() && thumb.width && dest.width && thumb.top < innerHeight && thumb.bottom > 0) {
        image.animate(
          [
            {
              transformOrigin: "top left",
              transform:
                "translate(" +
                (thumb.x - dest.x) +
                "px," +
                (thumb.y - dest.y) +
                "px) scale(" +
                thumb.width / dest.width +
                ")",
            },
            { transformOrigin: "top left", transform: "none" },
          ],
          { duration: 650, easing: "cubic-bezier(.22,1,.36,1)" },
        );
      }
      return;
    }
    if (detail.open) {
      detail.close();
      $("#show").focus({ preventScroll: true });
    }
    if (["project", "work", "cv", "credentials", "sertifikat"].includes(id)) {
      panel(id === "cv" ? "cv" : id === "credentials" || id === "sertifikat" ? "credentials" : "project");
      $("#work").scrollIntoView();
    }
  }
  function back() {
    if (history.state?.fromDeck) history.back();
    else {
      history.replaceState(null, "", "#work");
      route();
    }
  }
  $("#back").onclick = back;
  detail.oncancel = (e) => {
    e.preventDefault();
    back();
  };
  window.addEventListener("hashchange", route);
  panels.forEach(
    (b) =>
      (b.onclick = () => {
        panel(b.dataset.portfolio);
        history.replaceState(null, "", "#" + b.dataset.portfolio);
      }),
  );
  all('a[href="#cv"],a[href="#project"],a[href="#work"]').forEach(
    (a) =>
      (a.onclick = (e) => {
        if (e.ctrlKey || e.metaKey) return;
        e.preventDefault();
        if (location.hash !== a.hash) history.pushState(null, "", a.hash);
        route();
      }),
  );
  let pages = [],
    page = 0;
  function showPage(index) {
    page = wrap(index, pages.length);
    const item = pages[page];
    $("#paperImg").src = item.src;
    $("#paperImg").alt = item.title;
    $("#caption").textContent = item.title;
    $("#save").href = item.src;
    $("#before").hidden = $("#after").hidden = pages.length === 1;
    $(".paper").classList.remove("zoom");
    $("#zoom").textContent = "Zoom +";
    $(".paper").scrollTo(0, 0);
    if (!box.open) box.showModal();
  }
  const certificates = all(".cert-thumb");
  all("[data-zoom]").forEach(
    (b) =>
      (b.onclick = () => {
        const group = certificates.includes(b) ? certificates : [b];
        pages = group.map((el) => ({ src: el.dataset.zoom, title: el.dataset.caption }));
        showPage(group.indexOf(b));
      }),
  );
  $("#zoom").onclick = () => {
    $("#zoom").textContent = $(".paper").classList.toggle("zoom") ? "Zoom −" : "Zoom +";
  };
  $("#close").onclick = () => box.close();
  $("#before").onclick = () => showPage(page - 1);
  $("#after").onclick = () => showPage(page + 1);
  box.onkeydown = (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      showPage(page + (e.key === "ArrowRight" ? 1 : -1));
    }
  };
  articles.forEach((a) => {
    const photos = Array.from(a.querySelectorAll(".hp-phone"));
    let current = 0,
      dist = 0;
    const dots = photos.map((photo, i) => {
      const b = document.createElement("button");
      b.className = "hp-dot";
      b.setAttribute("aria-label", photo.dataset.title);
      b.onclick = () => select(i);
      a.querySelector(".hp-dots").append(b);
      photo.onclick = () => {
        if (Math.abs(dist) > 12) return;
        pages = photos.map((p) => ({ src: p.querySelector("img").src, title: p.dataset.title }));
        showPage(i);
      };
      return b;
    });
    function select(index) {
      current = wrap(index, photos.length);
      dist = 0;
      photos.forEach((p, i) => {
        p.hidden = i !== current;
        dots[i].setAttribute("aria-pressed", String(i === current));
      });
      a.querySelector(".hp-caption").textContent = photos[current].dataset.title;
    }
    a.querySelector(".hp-prev").onclick = () => select(current - 1);
    a.querySelector(".hp-next").onclick = () => select(current + 1);
    a.onkeydown = (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        select(current + (e.key === "ArrowRight" ? 1 : -1));
      }
    };
    photos.forEach((photo) =>
      drag(
        photo,
        () => (dist = 0),
        (dx) => (dist += dx),
        () => {
          if (Math.abs(dist) > 28) {
            const d = dist;
            select(current + Math.sign(-dist));
            dist = d;
            setTimeout(() => (dist = 0), 100);
          }
        },
      ),
    );
    select(0);
  });
  panel("project");
  go(0);
  route();
})();
