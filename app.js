(() => {
  const PASSCODE = '1107';
  const YT_VIDEO_ID = 'Q49pnA4jsp8'; // wave to earth - love.

  // Lock screen
  const lockScreen = document.getElementById('lockScreen');
  const pinSlotsEl = document.getElementById('pinSlots');
  const pinSlots = document.querySelectorAll('.pin-slot');
  const pinHint = document.getElementById('pinHint');
  const keypad = document.getElementById('keypad');

  // Chrome & sections
  const topChrome = document.getElementById('topChrome');
  const mainPage = document.getElementById('mainPage');
  const transitionVeil = document.getElementById('transitionVeil');
  const muteBtn = document.getElementById('muteBtn');
  const dotBtns = document.querySelectorAll('.dot-btn');

  const sectionEls = {
    ldr: document.getElementById('sectionLdr'),
    couple: document.getElementById('sectionCouple'),
    photobooth: document.getElementById('sectionPhotobooth'),
    closing: document.getElementById('sectionClosing')
  };

  // Photobooth seamless video
  const pbReelSection = document.getElementById('pbReelSection');
  const pbVideo = document.getElementById('pbVideo');
  const pbProgressBar = document.getElementById('pbProgressBar');
  const skipPbReelBtn = document.getElementById('skipPbReelBtn');
  const pbStripsSection = document.getElementById('pbStripsSection');
  const pbStripsBoard = document.getElementById('pbStripsBoard');
  const replayPbReelBtn = document.getElementById('replayPbReelBtn');
  const replayAllBtn = document.getElementById('replayAllBtn');

  // Shared Dialog
  const dialog = document.getElementById('photoDialog');
  const dialogFrameTitle = document.getElementById('dialogFrameTitle');
  const dialogImg = document.getElementById('dialogImg');
  const dialogDate = document.getElementById('dialogDate');
  const dialogHeartBtn = document.getElementById('dialogHeartBtn');
  const dialogCloseBtn = document.getElementById('dialogCloseBtn');
  const dialogPrevBtn = document.getElementById('dialogPrevBtn');
  const dialogNextBtn = document.getElementById('dialogNextBtn');

  const data = { ldr: [], couple: [], pb: [] };
  const built = { ldr: false, couple: false, pb: false };
  const timers = { ldr: null, couple: null };

  let activeSection = 'ldr';
  let unlocked = false;
  let pinBuffer = '';

  let dialogList = [];
  let dialogPrefix = 'ldr';
  let dialogIndex = 0;
  const heartedKeys = new Set();

  // Hidden YouTube Audio Engine (wave to earth - love.)
  let ytPlayer = null;
  let ytReady = false;
  let wantMusic = false;
  let isMuted = false;

  const pad2 = (n) => String(n).padStart(2, '0');

  function loadYouTubeAPI() {
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(tag);
  }

  window.onYouTubeIframeAPIReady = () => {
    ytPlayer = new window.YT.Player('ytAudioHost', {
      videoId: YT_VIDEO_ID,
      width: 1,
      height: 1,
      playerVars: {
        autoplay: 0,
        controls: 0,
        loop: 1,
        playlist: YT_VIDEO_ID,
        playsinline: 1,
        rel: 0,
        modestbranding: 1
      },
      events: {
        onReady: () => {
          ytReady = true;
          ytPlayer.setVolume(65);
          if (wantMusic && !isMuted) ytPlayer.playVideo();
        },
        onStateChange: (e) => {
          if (e.data === window.YT.PlayerState.ENDED && wantMusic && !isMuted) {
            ytPlayer.playVideo();
          }
        }
      }
    });
  };

  function startMusic() {
    wantMusic = true;
    if (ytReady && ytPlayer && !isMuted) {
      try {
        ytPlayer.unMute();
        ytPlayer.setVolume(65);
        ytPlayer.playVideo();
      } catch (_) {}
    }
  }

  muteBtn.addEventListener('click', () => {
    isMuted = !isMuted;
    muteBtn.classList.toggle('is-muted', isMuted);
    muteBtn.setAttribute('aria-label', isMuted ? 'Unmute music' : 'Mute music');
    if (ytReady && ytPlayer) {
      try {
        if (isMuted) ytPlayer.pauseVideo();
        else ytPlayer.playVideo();
      } catch (_) {}
    }
  });

  // ==================== PASSCODE (1107) ====================
  function renderPinSlots() {
    pinSlots.forEach((slot, i) => {
      slot.classList.toggle('is-filled', i < pinBuffer.length);
    });
  }

  function handlePinKey(key) {
    if (unlocked) return;
    if (key === 'del') {
      pinBuffer = pinBuffer.slice(0, -1);
      renderPinSlots();
      return;
    }
    if (!/^\d$/.test(key) || pinBuffer.length >= 4) return;
    pinBuffer += key;
    renderPinSlots();

    if (pinBuffer.length === 4) {
      if (pinBuffer === PASSCODE) {
        unlockSite();
      } else {
        pinSlotsEl.classList.remove('is-wrong');
        void pinSlotsEl.offsetWidth;
        pinSlotsEl.classList.add('is-wrong');
        pinHint.textContent = 'Try our special date (DDMM)';
        setTimeout(() => {
          pinBuffer = '';
          renderPinSlots();
        }, 380);
      }
    }
  }

  function unlockSite() {
    unlocked = true;
    startMusic();
    lockScreen.classList.add('is-unlocked');
    topChrome.classList.remove('is-hidden');
    mainPage.classList.remove('is-hidden');
    if (data.ldr.length) {
      runPhotoShutter('ldr');
    }
  }

  keypad.addEventListener('click', (e) => {
    const btn = e.target.closest('.key-btn');
    if (!btn) return;
    handlePinKey(btn.dataset.key);
  });

  window.addEventListener('keydown', (e) => {
    if (unlocked) return;
    if (/^\d$/.test(e.key)) handlePinKey(e.key);
    else if (e.key === 'Backspace') handlePinKey('del');
  });

  // ==================== SECTION SWITCHING ====================
  function switchSection(target, forceReplay = false) {
    if (target === activeSection && !forceReplay) return;
    clearTimeout(timers.ldr);
    clearTimeout(timers.couple);
    pbVideo.pause();

    transitionVeil.classList.add('is-active');

    setTimeout(() => {
      activeSection = target;
      Object.entries(sectionEls).forEach(([name, el]) => {
        el.classList.toggle('is-hidden', name !== target);
      });
      dotBtns.forEach((b) => {
        const match = b.dataset.target === target;
        b.classList.toggle('is-active', match);
        b.setAttribute('aria-selected', String(match));
      });

      if (target === 'ldr' && (forceReplay || !built.ldr)) runPhotoShutter('ldr');
      if (target === 'couple' && (forceReplay || !built.couple)) runPhotoShutter('couple');
      if (target === 'photobooth' && (forceReplay || !built.pb)) runPbVideo();

      window.scrollTo({ top: 0, behavior: 'instant' });
      requestAnimationFrame(() => transitionVeil.classList.remove('is-active'));
    }, 360);
  }

  dotBtns.forEach((btn) => btn.addEventListener('click', () => switchSection(btn.dataset.target)));
  document.querySelectorAll('[data-next]').forEach((btn) => {
    btn.addEventListener('click', () => switchSection(btn.dataset.next));
  });
  replayAllBtn.addEventListener('click', () => {
    built.ldr = false;
    built.couple = false;
    built.pb = false;
    switchSection('ldr', true);
  });

  // ==================== PHOTO SHUTTER & SPREAD (S1 & S2) ====================
  function getShutterEls(key) {
    return {
      shutterSection: document.getElementById(`${key}ShutterSection`),
      ambient: document.getElementById(`${key}ShutterAmbient`),
      img: document.getElementById(`${key}ShutterImg`),
      flash: document.getElementById(`${key}ShutterFlash`),
      counter: document.getElementById(`${key}ShutterCounter`),
      date: document.getElementById(`${key}ShutterDate`),
      progress: document.getElementById(`${key}ProgressBar`),
      collageSection: document.getElementById(`${key}CollageSection`),
      board: document.getElementById(`${key}Board`)
    };
  }

  function showPhotoFrame(key, idx) {
    const list = data[key];
    const p = list[idx];
    const el = getShutterEls(key);

    el.img.classList.remove('is-settled');
    el.flash.classList.add('is-flashing');
    el.img.src = p.thumb;
    el.img.alt = `Memory ${pad2(idx + 1)}`;
    el.ambient.style.backgroundImage = `url("${p.thumb}")`;
    el.counter.textContent = `${pad2(idx + 1)} / ${pad2(list.length)}`;
    el.date.textContent = p.date;
    el.progress.style.width = `${((idx + 1) / list.length) * 100}%`;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        el.flash.classList.remove('is-flashing');
        el.img.classList.add('is-settled');
      });
    });
  }

  function runPhotoShutter(key) {
    const list = data[key];
    if (!list.length) return;
    clearTimeout(timers[key]);
    const el = getShutterEls(key);
    el.collageSection.classList.add('is-hidden');
    el.shutterSection.classList.remove('is-hidden', 'is-leaving');

    let i = 0;
    const step = () => {
      if (activeSection !== key) return;
      showPhotoFrame(key, i);
      const isFirst = i === 0;
      const isLast = i === list.length - 1;
      const delay = isFirst ? 1150 : isLast ? 1300 : 860;
      i += 1;
      if (i < list.length) {
        timers[key] = setTimeout(step, delay);
      } else {
        timers[key] = setTimeout(() => revealPhotoCollage(key), delay);
      }
    };
    step();
  }

  function buildPhotoBoard(key) {
    if (built[key]) return;
    built[key] = true;
    const list = data[key];
    const { board } = getShutterEls(key);
    board.innerHTML = '';

    const tilts = [-2.8, 2.0, -1.6, 2.5, -2.2, 1.5, -2.4, 2.1];
    const dxs = [-3, 4, -2, 5, -4, 3, -3, 3];
    const dys = [2, -4, 6, -3, 4, -4, 3, -5];

    list.forEach((p, idx) => {
      const card = document.createElement('article');
      card.className = 'polaroid';
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', `Open photo ${idx + 1} from ${p.date}`);
      card.dataset.key = `${key}:${idx}`;
      card.style.setProperty('--tilt', `${tilts[idx % tilts.length]}deg`);
      card.style.setProperty('--dx', `${dxs[idx % dxs.length]}px`);
      card.style.setProperty('--dy', `${dys[idx % dys.length]}px`);
      card.style.setProperty('--tape-rot', `${((idx % 5) - 2) * 2}deg`);

      card.innerHTML = `
        <div class="polaroid-img-wrap">
          <img src="${p.thumb}" alt="Memory ${pad2(idx + 1)}" width="${p.w}" height="${p.h}" loading="lazy">
        </div>
        <div class="polaroid-foot">
          <span class="polaroid-date">${p.date}</span>
          <span class="polaroid-num">${pad2(idx + 1)}</span>
        </div>
        <span class="heart-stamp" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="16" height="16">
            <path d="M12 20.6C12 20.6 3.5 14.9 3.5 8.8C3.5 5.9 5.7 3.8 8.3 3.8C9.9 3.8 11.3 4.6 12 5.9C12.7 4.6 14.1 3.8 15.7 3.8C18.3 3.8 20.5 5.9 20.5 8.8C20.5 14.9 12 20.6 12 20.6Z" fill="currentColor"/>
          </svg>
        </span>
      `;

      wireCardInteractions(card, key, list, idx);
      board.appendChild(card);
    });
  }

  function revealPhotoCollage(key) {
    clearTimeout(timers[key]);
    const el = getShutterEls(key);
    el.shutterSection.classList.add('is-leaving');
    buildPhotoBoard(key);

    setTimeout(() => {
      el.shutterSection.classList.add('is-hidden');
      el.collageSection.classList.remove('is-hidden');
      const cards = el.board.querySelectorAll('.polaroid');
      cards.forEach((c) => c.classList.remove('is-visible'));
      cards.forEach((c, idx) => setTimeout(() => c.classList.add('is-visible'), idx * 50));
    }, 340);
  }

  document.getElementById('skipLdrShutterBtn').addEventListener('click', () => revealPhotoCollage('ldr'));
  document.getElementById('replayLdrBtn').addEventListener('click', () => runPhotoShutter('ldr'));
  document.getElementById('skipCoupleShutterBtn').addEventListener('click', () => revealPhotoCollage('couple'));
  document.getElementById('replayCoupleBtn').addEventListener('click', () => runPhotoShutter('couple'));

  document.querySelectorAll('[data-board][data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const boardKey = btn.dataset.board;
      const mode = btn.dataset.mode;
      const { board } = getShutterEls(boardKey);
      board.classList.toggle('mode-scatter', mode === 'scatter');
      board.classList.toggle('mode-grid', mode === 'grid');
      document.querySelectorAll(`[data-board="${boardKey}"]`).forEach((b) => {
        const active = b.dataset.mode === mode;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
    });
  });

  // ==================== SECTION 3: SEAMLESS PHOTOBOOTH VIDEO & EVEN 3x2 STRIPS ====================
  function runPbVideo() {
    pbStripsSection.classList.add('is-hidden');
    pbReelSection.classList.remove('is-hidden', 'is-leaving');
    pbProgressBar.style.width = '0%';
    pbVideo.currentTime = 0;
    const p = pbVideo.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  }

  pbVideo.addEventListener('timeupdate', () => {
    if (pbVideo.duration > 0) {
      pbProgressBar.style.width = `${(pbVideo.currentTime / pbVideo.duration) * 100}%`;
    }
  });

  pbVideo.addEventListener('ended', () => {
    if (activeSection === 'photobooth') revealPbStrips();
  });

  function buildPbStripsBoard() {
    if (built.pb) return;
    built.pb = true;
    pbStripsBoard.innerHTML = '';

    data.pb.forEach((p, idx) => {
      const card = document.createElement('article');
      card.className = 'strip-card';
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', `Open photobooth print ${idx + 1}`);
      card.dataset.key = `pb:${idx}`;

      card.innerHTML = `
        <div class="strip-img-wrap">
          <img src="${p.thumb}" alt="Photobooth print ${pad2(idx + 1)}" width="${p.w}" height="${p.h}" loading="lazy">
        </div>
        <span class="heart-stamp" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="16" height="16">
            <path d="M12 20.6C12 20.6 3.5 14.9 3.5 8.8C3.5 5.9 5.7 3.8 8.3 3.8C9.9 3.8 11.3 4.6 12 5.9C12.7 4.6 14.1 3.8 15.7 3.8C18.3 3.8 20.5 5.9 20.5 8.8C20.5 14.9 12 20.6 12 20.6Z" fill="currentColor"/>
          </svg>
        </span>
      `;

      wireCardInteractions(card, 'pb', data.pb, idx);
      pbStripsBoard.appendChild(card);
    });
  }

  function revealPbStrips() {
    pbVideo.pause();
    pbReelSection.classList.add('is-leaving');
    buildPbStripsBoard();

    setTimeout(() => {
      pbReelSection.classList.add('is-hidden');
      pbStripsSection.classList.remove('is-hidden');
      const cards = pbStripsBoard.querySelectorAll('.strip-card');
      cards.forEach((c) => c.classList.remove('is-visible'));
      cards.forEach((c, idx) => setTimeout(() => c.classList.add('is-visible'), idx * 75));
    }, 340);
  }

  skipPbReelBtn.addEventListener('click', revealPbStrips);
  replayPbReelBtn.addEventListener('click', runPbVideo);

  // ==================== SHARED INTERACTIONS & DIALOG ====================
  function wireCardInteractions(card, prefix, list, idx) {
    let tapTimeout = null;
    card.addEventListener('click', (e) => {
      if (tapTimeout) {
        clearTimeout(tapTimeout);
        tapTimeout = null;
        toggleHeart(`${prefix}:${idx}`, card, e.clientX, e.clientY);
      } else {
        tapTimeout = setTimeout(() => {
          tapTimeout = null;
          openDialog(prefix, list, idx);
        }, 210);
      }
    });

    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openDialog(prefix, list, idx);
      }
    });
  }

  function spawnHeartBurst(x, y) {
    const el = document.createElement('span');
    el.className = 'burst-heart';
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.innerHTML = `<svg viewBox="0 0 24 24" width="26" height="26"><path d="M12 20.6C12 20.6 3.5 14.9 3.5 8.8C3.5 5.9 5.7 3.8 8.3 3.8C9.9 3.8 11.3 4.6 12 5.9C12.7 4.6 14.1 3.8 15.7 3.8C18.3 3.8 20.5 5.9 20.5 8.8C20.5 14.9 12 20.6 12 20.6Z" fill="currentColor"/></svg>`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 860);
  }

  function toggleHeart(key, cardEl, x, y) {
    if (heartedKeys.has(key)) heartedKeys.delete(key);
    else {
      heartedKeys.add(key);
      if (typeof x === 'number' && typeof y === 'number') spawnHeartBurst(x, y);
    }
    const card = cardEl || document.querySelector(`[data-key="${key}"]`);
    if (card) card.classList.toggle('is-hearted', heartedKeys.has(key));
    if (dialog.open && `${dialogPrefix}:${dialogIndex}` === key) {
      dialogHeartBtn.classList.toggle('is-hearted', heartedKeys.has(key));
    }
  }

  function renderDialog(idx) {
    dialogIndex = (idx + dialogList.length) % dialogList.length;
    const p = dialogList[dialogIndex];
    const key = `${dialogPrefix}:${dialogIndex}`;
    dialogFrameTitle.textContent = `${pad2(dialogIndex + 1)} / ${pad2(dialogList.length)}`;
    dialogImg.src = p.src;
    dialogImg.alt = `Memory ${pad2(dialogIndex + 1)}`;
    dialogDate.textContent = p.date;
    dialogHeartBtn.classList.toggle('is-hearted', heartedKeys.has(key));
  }

  function openDialog(prefix, list, idx) {
    dialogPrefix = prefix;
    dialogList = list;
    renderDialog(idx);
    if (!dialog.open) dialog.showModal();
  }

  if (!('closedBy' in HTMLDialogElement.prototype)) {
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) dialog.close();
    });
  }

  dialogCloseBtn.addEventListener('click', () => dialog.close());
  dialogHeartBtn.addEventListener('click', (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    toggleHeart(`${dialogPrefix}:${dialogIndex}`, null, r.left + r.width / 2, r.top);
  });
  dialogPrevBtn.addEventListener('click', () => renderDialog(dialogIndex - 1));
  dialogNextBtn.addEventListener('click', () => renderDialog(dialogIndex + 1));

  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') renderDialog(dialogIndex - 1);
    if (e.key === 'ArrowRight') renderDialog(dialogIndex + 1);
  });

  // ==================== INIT ====================
  async function init() {
    loadYouTubeAPI();
    try {
      const [ldrRes, coupleRes, pbRes] = await Promise.all([
        fetch('photos/ldr_manifest.json'),
        fetch('photos/couple_manifest.json'),
        fetch('photos/photobooth_manifest.json')
      ]);
      data.ldr = await ldrRes.json();
      data.couple = await coupleRes.json();
      data.pb = await pbRes.json();

      // Preload Section 1 thumbs while she enters the passcode
      data.ldr.forEach((p) => {
        const img = new Image();
        img.src = p.thumb;
      });
    } catch (err) {
      console.error(err);
    }
  }

  init();
})();
