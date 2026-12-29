(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const cfg = window.MEDICK;
  $("greeting").textContent = cfg.greeting;
  $("name").textContent = cfg.name;
  document.title = cfg.name + " — About Me";
  $("tag").textContent = cfg.discord;
  $("steam").href = cfg.steam;
  $("steam").ariaLabel = (EN?"Profile of ":"Профиль ") + cfg.name + (EN?" on Steam, opens in a new tab":" в Steam, в новой вкладке");
  $("discord").ariaLabel = (EN?"Copy ":"Скопировать ") + cfg.discord + (EN?" for Discord":" для Discord");
  for (const text of cfg.bio) {
    const paragraph = document.createElement("p");
    text.split("**").forEach((part, i) => {
      if (i % 2) {
        const strong = document.createElement("strong");
        strong.textContent = part;
        paragraph.append(strong);
      } else paragraph.append(part);
    });
    $("bio").append(paragraph);
  }
  let toastTimer;
  function toast(message) {
    clearTimeout(toastTimer);
    $("toast").textContent = message;
    $("toast").classList.add("visible");
    toastTimer = setTimeout(() => $("toast").classList.remove("visible"), 3000);
  }
  $("discord").onclick = async () => {
    let copied = false;
    try {
      await navigator.clipboard.writeText(cfg.discord);
      copied = true;
    } catch {
      const range = document.createRange();
      range.selectNodeContents($("tag"));
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      try { copied = document.execCommand("copy"); } catch {}
      if (copied) selection.removeAllRanges();
    }
    toast(copied ? (EN?"Username ":"Ник ") + cfg.discord + (EN?" copied":" скопирован") : (EN?"Copy my Discord handle — ":"Скопируй ник для Discord — ") + cfg.discord);
  };

  const mug = document.querySelector(".mug");
  const gift = document.querySelector(".gift");
  const card = $("card");
  const quip = $("quip");
  let cupIndex = 0, hideQuip;
  mug.onclick = () => {
    clearTimeout(hideQuip);
    quip.textContent = cfg.cupLines[cupIndex++ % cfg.cupLines.length];
    quip.classList.add("visible");
    hideQuip = setTimeout(() => quip.classList.remove("visible"), 3500);
  };
  card.querySelector("span").textContent = cfg.giftCaption;
  function showCard(open) {
    const returnFocus = document.activeElement === card;
    card.hidden = !open;
    gift.ariaExpanded = String(open);
    gift.ariaLabel = open ? (EN?"Close gift":"Закрыть подарок") : (EN?"Open gift":"Открыть подарок");
    if (open) {
      quip.classList.remove("visible");
      $("report").textContent = cfg.giftCaption;
    }
    else if (returnFocus) gift.focus({preventScroll:true});
  }
  gift.onclick = () => showCard(card.hidden);
  card.onclick = () => showCard(false);

  // Выбранный на устройстве файл живёт только в памяти открытой вкладки.
  const audio = $("audio"), seek = $("seek"), play = $("play"), pick = $("pick");
  const volume = $("volume"), speaker = $("speaker"), panel = $("volumePanel");
  const chooser = $("chooser");
  const clock = seconds => Math.floor(seconds/60) + ":" + String(Math.floor(seconds%60)).padStart(2,"0");
  let localURL = "", ready = false;
  function volumeOpen(show) {
    speaker.ariaExpanded = String(show);
    panel.hidden = !show;
    if (show) volume.focus({preventScroll:true});
  }
  function setVolume() {
    audio.volume = +volume.value / 100;
    audio.muted = +volume.value === 0;
    speaker.classList.toggle("muted", audio.muted);
    volume.style.setProperty("--progress",volume.value + "%");
    panel.querySelector("span").textContent = volume.value + "%";
  }
  function controls() {
    const playing = !audio.paused;
    play.classList.toggle("playing",playing);
    play.title = play.ariaLabel = !ready ? (EN?"Choose audio file":"Выбрать аудиофайл") : playing ? (EN?"Pause":"Пауза") : (EN?"Play":"Воспроизвести");
  }
  function sync() {
    const duration = audio.duration;
    const position = Number.isFinite(audio.currentTime) ? audio.currentTime : 0;
    seek.disabled = !ready || !Number.isFinite(duration) || duration<=0;
    seek.max = seek.disabled ? 100 : duration;
    seek.value = seek.disabled ? 0 : position;
    seek.style.setProperty("--progress", (seek.value / seek.max * 100) + "%");
    $("time").textContent = clock(position);
    $("time").title = seek.disabled ? "" : (EN?"Duration ":"Длительность ") + clock(duration);
    seek.ariaValueText = seek.disabled ? (EN?"No track selected":"Трек не выбран") : clock(position) + (EN?" of ":" из ") + clock(duration);
  }
  function load(src, title) {
    audio.pause();
    if (localURL) URL.revokeObjectURL(localURL);
    localURL = src.startsWith("blob:") ? src : "";
    ready = true;
    pick.textContent = title || src.split("/").pop().replace(/\.[^.]*$/,"");
    pick.title = pick.textContent + (EN?" · Choose another file":" · Выбрать другой файл");
    audio.src = src;
    controls();
    sync();
  }
  function selectMusic() { chooser.click(); }
  chooser.onchange = () => {
    const file = chooser.files[0];
    if (!file) return;
    load(URL.createObjectURL(file), file.name.replace(/\.[^.]*$/,""));
    chooser.value = "";
  };
  pick.onclick = $("folder").onclick = selectMusic;
  play.onclick = async () => {
    if (!ready) return selectMusic();
    if (!audio.paused) return audio.pause();
    try { await audio.play(); } catch (err) {
      if (err.name !== "AbortError") toast((EN?"Couldn’t start audio. Try another file.":"Не удалось включить аудио. Попробуй другой файл."));
    }
  };
  audio.addEventListener("error",() => {
    if (!ready) return;
    ready = false;
    pick.textContent = (EN?"Choose music":"Выбрать музыку");
    pick.title = (EN?"Choose another file":"Выбрать другой файл");
    controls();
    sync();
    toast((EN?"Couldn’t open this track. Check the path or choose another.":"Файл не открылся. Проверь путь или выбери другой трек."));
  });
  for (const ev of ["play","pause","ended"]) audio.addEventListener(ev,controls);
  for (const ev of ["durationchange","loadedmetadata","timeupdate","seeked","emptied"]) audio.addEventListener(ev,sync);
  seek.oninput = () => {
    if (!seek.disabled) { audio.currentTime = +seek.value; sync(); }
  };
  speaker.onclick = () => volumeOpen(panel.hidden);
  volume.oninput = ()=>{setVolume();saveStore.setItem('haven.volume',volume.value)};
  volume.value = saveStore.getItem('haven.volume') ?? Math.round(100 * cfg.music.volume);
  setVolume();
  if (cfg.music.src) load(cfg.music.src,cfg.music.title);
  controls();
  sync();

  document.addEventListener("pointerdown", event => {
    if (!panel.contains(event.target) && !speaker.contains(event.target)) volumeOpen(false);
    if (!card.contains(event.target) && !gift.contains(event.target)) showCard(false);
  });
  document.addEventListener("focusin", event => {
    if (!panel.contains(event.target) && !speaker.contains(event.target)) volumeOpen(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    if (!panel.hidden) { volumeOpen(false); speaker.focus(); }
    showCard(false);
    quip.classList.remove("visible");
  });
})();
