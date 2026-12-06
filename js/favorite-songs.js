(() => {
  const panel = document.querySelector(".music-panel");
  const shelf = panel.querySelector(".record-shelf");
  const feature = shelf.querySelector(".record-feature");
  const control = feature.querySelector(".feature-play");
  const source = document.querySelector(".spotify-link");
  feature.hidden = false;
  control.addEventListener("click", () => selectTrack(selected));
  const list = shelf.querySelector(".record-list");
  const player = shelf.querySelector(".record-player");
  const status = shelf.querySelector("[role=status]");
  // The visible links are also the source for the Spotify controller.
  const songs = Array.from(list.querySelectorAll(".record-row"), (link) => ({
    title: link.querySelector("strong").textContent,
    artist: link.querySelector(".record-info > span").textContent,
    id: new URL(link.href).pathname.split("/").pop(),
  }));
  const buttons = [];
  for (const [selector, step] of [
    [".previous-song", -1],
    [".next-song", 1],
  ]) {
    feature.querySelector(selector).onclick = () => {
      selectTrack((selected + step + songs.length) % songs.length);
      const row = buttons[selected].button;
      list.scrollTop += row.getBoundingClientRect().top - list.getBoundingClientRect().top;
    };
  }
  const playIcon =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.8v14.4a1 1 0 0 0 1.5.86l11.6-7.2a1 1 0 0 0 0-1.72L8.5 3.94A1 1 0 0 0 7 4.8Z"/></svg>';
  const pauseIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>';

  let selected = 0;
  let playing = false;
  let generation = 0;
  let api = null;
  let controller = null;
  let fallback = null;
  let timer = 0;

  function render() {
    const song = songs[selected];

    source.textContent = "Buka " + song.title + " di Spotify";
    source.href = `https://open.spotify.com/track/${song.id}`;

    feature.querySelectorAll(".mosaic img").forEach((img, i) => {
      img.src = buttons[(selected + i) % songs.length].button.querySelector("img").src;
    });
    feature.querySelector("strong").textContent = song.title;
    feature.querySelector("span").textContent = song.artist;
    control.innerHTML = playing ? pauseIcon : playIcon;
    control.setAttribute("aria-label", (playing ? "Jeda " : "Putar ") + song.title);
    buttons.forEach(({ button, icon }, index) => {
      const current = index === selected;
      const pause = current && playing;
      button.setAttribute("aria-current", String(current));
      button.setAttribute(
        "aria-label",
        `${pause ? "Jeda" : "Putar"} ${songs[index].title} ${songs[index].artist}`,
      );
      icon.innerHTML = pause ? pauseIcon : playIcon;
    });
  }

  function clearPlayer() {
    generation++;
    clearTimeout(timer);
    const previous = controller;
    controller = null;
    fallback = null;
    playing = false;
    if (previous) previous.destroy();
    player.replaceChildren();
  }

  function plainEmbed(song) {
    clearPlayer();
    fallback = document.createElement("iframe");
    fallback.src = `https://open.spotify.com/embed/track/${song.id}`;
    fallback.title = `${song.title} - ${song.artist}`;
    fallback.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
    player.append(fallback);
    status.textContent = "Tekan Play pada pemutar Spotify.";
    render();
  }

  function selectTrack(index) {
    if (index !== selected && motion())
      feature.animate(
        [
          { opacity: 0.45, transform: "translateX(10px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 230 },
      );

    if (index === selected && controller) {
      if (playing) controller.pause();
      else controller.play();
      return;
    }
    if (index === selected && fallback && !api) {
      fallback.focus();
      return;
    }

    clearPlayer();
    selected = index;
    const song = songs[index];
    render();

    if (!api) {
      status.textContent = "Memuat Spotify…";
      timer = setTimeout(() => plainEmbed(song), 8000);
      requestSdk();
      return;
    }

    const version = generation;
    const target = document.createElement("div");
    player.append(target);
    status.textContent = `Memuat ${song.title}...`;

    // Jika API tidak siap, tampilkan embed biasa dengan kontrol Spotify.
    timer = setTimeout(() => {
      if (version === generation) plainEmbed(song);
    }, 8000);

    try {
      api.createController(
        target,
        {
          width: "100%",
          height: 152,
          uri: `spotify:track:${song.id}`,
        },
        (next) => {
          if (version !== generation) {
            next.destroy();
            return;
          }
          next.addListener("ready", () => {
            if (version !== generation) return;
            clearTimeout(timer);
            controller = next;
            status.textContent = "Tekan Play jika lagu belum mulai.";
            next.play();
          });
          next.addListener("playback_update", (event) => {
            if (version !== generation) return;
            playing = event.data.isPaused === false;
            status.textContent = playing ? `Memutar ${song.title}` : `${song.title} dipilih`;
            render();
          });
        },
      );
    } catch {
      plainEmbed(song);
    }
  }

  [...list.querySelectorAll("a")].forEach((button, index) => {
    const icon = document.createElement("span");
    icon.className = "record-icon";
    icon.setAttribute("aria-hidden", "true");
    button.append(icon);
    button.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      selectTrack(index);
    });
    buttons.push({ button, icon });
  });

  window.onSpotifyIframeApiReady = (spotifyApi) => {
    api = spotifyApi;
    if (!fallback && !controller) selectTrack(selected);
  };
  let sdkRequested = false;
  function requestSdk() {
    if (sdkRequested) return;
    sdkRequested = true;
    const sdk = document.createElement("script");
    sdk.src = "https://open.spotify.com/embed/iframe-api/v1";
    sdk.async = true;
    sdk.onerror = () => {
      sdkRequested = false;
      clearPlayer();
      status.textContent = "Spotify tidak tersedia. Coba lagi atau gunakan tautan Spotify.";
      render();
    };
    document.head.append(sdk);
  }
  render();
})();
