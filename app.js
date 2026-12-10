(() => {
  const YT_VIDEO_ID = 'Q49pnA4jsp8'; // wave to earth - love.

  // Global chrome
  const entryVeil = document.getElementById('entryVeil');
  const transitionVeil = document.getElementById('transitionVeil');
  const muteBtn = document.getElementById('muteBtn');
  const dotBtns = document.querySelectorAll('.dot-btn');

  // Sections
  const sectionCouple = document.getElementById('sectionCouple');
  const sectionPhotobooth = document.getElementById('sectionPhotobooth');

  // Section 2 (Couple)
  const coupleMeta = document.getElementById('coupleMeta');
  const coupleShutterSection = document.getElementById('coupleShutterSection');
  const coupleShutterAmbient = document.getElementById('coupleShutterAmbient');
  const coupleShutterImg = document.getElementById('coupleShutterImg');
  const coupleShutterFlash = document.getElementById('coupleShutterFlash');
  const coupleShutterCounter = document.getElementById('coupleShutterCounter');
  const coupleShutterDate = document.getElementById('coupleShutterDate');
  const coupleProgressBar = document.getElementById('coupleProgressBar');
  const skipCoupleShutterBtn = document.getElementById('skipCoupleShutterBtn');
  const coupleCollageSection = document.getElementById('coupleCollageSection');
  const coupleBoard = document.getElementById('coupleBoard');
  const modeScatterBtn = document.getElementById('modeScatterBtn');
  const modeGridBtn = document.getElementById('modeGridBtn');
  const replayCoupleBtn = document.getElementById('replayCoupleBtn');
  const toPhotoboothBtn = document.getElementById('toPhotoboothBtn');

  // Section 3 (Photobooth)
  const pbMeta = document.getElementById('pbMeta');
  const pbReelSection = document.getElementById('pbReelSection');
  const pbVideo = document.getElementById('pbVideo');
  const pbReelFlash = document.getElementById('pbReelFlash');
  const pbReelCounter = document.getElementById('pbReelCounter');
  const pbReelLabel = document.getElementById('pbReelLabel');
  const pbProgressBar = document.getElementById('pbProgressBar');
  const prevClipBtn = document.getElementById('prevClipBtn');
  const nextClipBtn = document.getElementById('nextClipBtn');
  const skipPbReelBtn = document.getElementById('skipPbReelBtn');
  const pbStripsSection = document.getElementById('pbStripsSection');
  const pbStripsBoard = document.getElementById('pbStripsBoard');
  const backToCoupleBtn = document.getElementById('backToCoupleBtn');
  const replayPbReelBtn = document.getElementById('replayPbReelBtn');

  // Shared Dialog
  const dialog = document.getElementById('photoDialog');
  const dialogFrameTitle = document.getElementById('dialogFrameTitle');
  const dialogImg = document.getElementById('dialogImg');
  const dialogCaption = document.getElementById('dialogCaption');
  const dialogDate = document.getElementById('dialogDate');
  const dialogBackDate = document.getElementById('dialogBackDate');
  const dialogBackNote = document.getElementById('dialogBackNote');
  const dialogHeartBtn = document.getElementById('dialogHeartBtn');
  const dialogFlipBtn = document.getElementById('dialogFlipBtn');
  const dialogCloseBtn = document.getElementById('dialogCloseBtn');
  const dialogPrevBtn = document.getElementById('dialogPrevBtn');
  const dialogNextBtn = document.getElementById('dialogNextBtn');
  const flipCard = document.getElementById('flipCard');

  let couplePhotos = [];
  let pbStrips = [];
  let pbClips = [];

  let activeSection = 'couple';
  let coupleShutterTimer = null;
  let coupleBoardBuilt = false;

  let pbClipIndex = 0;
  let pbClipTimer = null;
  let pbStripsBuilt = false;

  // Dialog state
  let dialogList = [];
  let dialogPrefix = 'couple';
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
          if (wantMusic && !isMuted) {
            ytPlayer.playVideo();
          }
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

  // Entry veil (starts music + Section 2 shutter on first tap)
  let started = false;
  function beginExperience() {
    if (started) return;
    started = true;
    entryVeil.classList.add('is-gone');
    startMusic();
    if (couplePhotos.length) {
      runCoupleShutter();
    }
  }

  entryVeil.addEventListener('click', beginExperience);
  entryVeil.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      beginExperience();
    }
  });

  // ==================== SECTION SWITCHING ====================
  function switchSection(target) {
    if (target === activeSection) return;
    clearTimeout(coupleShutterTimer);
    clearTimeout(pbClipTimer);
    pbVideo.pause();

    transitionVeil.classList.add('is-active');

    setTimeout(() => {
      activeSection = target;
      dotBtns.forEach((b) => {
        const match = b.dataset.target === target;
        b.classList.toggle('is-active', match);
        b.setAttribute('aria-selected', String(match));
      });

      if (target === 'couple') {
        sectionPhotobooth.classList.add('is-hidden');
        sectionCouple.classList.remove('is-hidden');
        if (!coupleBoardBuilt) runCoupleShutter();
      } else {
        sectionCouple.classList.add('is-hidden');
        sectionPhotobooth.classList.remove('is-hidden');
        if (!pbStripsBuilt) runPbReel(0);
      }

      window.scrollTo({ top: 0, behavior: 'instant' });

      requestAnimationFrame(() => {
        transitionVeil.classList.remove('is-active');
      });
    }, 360);
  }

  dotBtns.forEach((btn) => {
    btn.addEventListener('click', () => switchSection(btn.dataset.target));
  });
  toPhotoboothBtn.addEventListener('click', () => switchSection('photobooth'));
  backToCoupleBtn.addEventListener('click', () => switchSection('couple'));

  // ==================== SECTION 2: COUPLE SHUTTER & SPREAD ====================
  function showCoupleShutterFrame(idx) {
    const p = couplePhotos[idx];
    coupleShutterImg.classList.remove('is-settled');
    coupleShutterFlash.classList.add('is-flashing');

    coupleShutterImg.src = p.thumb;
    coupleShutterImg.alt = `Memory ${pad2(idx + 1)}`;
    coupleShutterAmbient.style.backgroundImage = `url("${p.thumb}")`;
    coupleShutterCounter.textContent = `${pad2(idx + 1)} / ${pad2(couplePhotos.length)}`;
    coupleShutterDate.textContent = p.date;
    coupleProgressBar.style.width = `${((idx + 1) / couplePhotos.length) * 100}%`;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        coupleShutterFlash.classList.remove('is-flashing');
        coupleShutterImg.classList.add('is-settled');
      });
    });
  }

  function runCoupleShutter() {
    clearTimeout(coupleShutterTimer);
    coupleCollageSection.classList.add('is-hidden');
    coupleShutterSection.classList.remove('is-hidden', 'is-leaving');

    let i = 0;
    const step = () => {
      if (activeSection !== 'couple') return;
      showCoupleShutterFrame(i);
      const isFirst = i === 0;
      const isLast = i === couplePhotos.length - 1;
      // Slower, savor-the-moment shutter pacing
      const delay = isFirst ? 1150 : isLast ? 1300 : 860;
      i += 1;
      if (i < couplePhotos.length) {
        coupleShutterTimer = setTimeout(step, delay);
      } else {
        coupleShutterTimer = setTimeout(revealCoupleCollage, delay);
      }
    };
    step();
  }

  function buildCoupleBoard() {
    if (coupleBoardBuilt) return;
    coupleBoardBuilt = true;
    coupleBoard.innerHTML = '';

    const tilts = [-3.2, 2.1, -1.7, 2.9, -2.5, 1.5, -2.8, 2.5, -1.4, 1.9];
    const dxs = [-4, 5, -2, 6, -5, 3, -3, 4, -5, 2];
    const dys = [2, -5, 7, -3, 5, -4, 4, -6, 3, -2];

    couplePhotos.forEach((p, idx) => {
      const card = document.createElement('article');
      card.className = 'polaroid';
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', `Open memory ${idx + 1} from ${p.date}`);
      card.dataset.key = `couple:${idx}`;
      card.style.setProperty('--tilt', `${tilts[idx % tilts.length]}deg`);
      card.style.setProperty('--dx', `${dxs[idx % dxs.length]}px`);
      card.style.setProperty('--dy', `${dys[idx % dys.length]}px`);
      card.style.setProperty('--tape-rot', `${((idx % 5) - 2) * 2.2}deg`);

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

      wireCardInteractions(card, 'couple', couplePhotos, idx);
      coupleBoard.appendChild(card);
    });
  }

  function revealCoupleCollage() {
    clearTimeout(coupleShutterTimer);
    coupleShutterSection.classList.add('is-leaving');
    buildCoupleBoard();

    setTimeout(() => {
      coupleShutterSection.classList.add('is-hidden');
      coupleCollageSection.classList.remove('is-hidden');
      const cards = coupleBoard.querySelectorAll('.polaroid');
      cards.forEach((c) => c.classList.remove('is-visible'));
      cards.forEach((c, idx) => {
        setTimeout(() => c.classList.add('is-visible'), idx * 55);
      });
    }, 340);
  }

  skipCoupleShutterBtn.addEventListener('click', revealCoupleCollage);
  replayCoupleBtn.addEventListener('click', runCoupleShutter);

  modeScatterBtn.addEventListener('click', () => {
    coupleBoard.classList.remove('mode-grid');
    coupleBoard.classList.add('mode-scatter');
    modeScatterBtn.classList.add('is-active');
    modeScatterBtn.setAttribute('aria-pressed', 'true');
    modeGridBtn.classList.remove('is-active');
    modeGridBtn.setAttribute('aria-pressed', 'false');
  });

  modeGridBtn.addEventListener('click', () => {
    coupleBoard.classList.remove('mode-scatter');
    coupleBoard.classList.add('mode-grid');
    modeGridBtn.classList.add('is-active');
    modeGridBtn.setAttribute('aria-pressed', 'true');
    modeScatterBtn.classList.remove('is-active');
    modeScatterBtn.setAttribute('aria-pressed', 'false');
  });

  // ==================== SECTION 3: PHOTOBOOTH VIDEO REEL & STRIPS ====================
  function playPbClip(idx) {
    clearTimeout(pbClipTimer);
    if (!pbClips.length) {
      revealPbStrips();
      return;
    }
    pbClipIndex = idx;
    const clip = pbClips[idx];

    pbVideo.classList.remove('is-settled');
    pbReelFlash.classList.add('is-flashing');

    pbVideo.src = clip.src;
    pbVideo.loop = clip.duration < 3.4; // gently loop very short clips so you can savor them
    pbVideo.currentTime = 0;
    pbReelCounter.textContent = `${pad2(idx + 1)} / ${pad2(pbClips.length)}`;
    pbReelLabel.textContent = clip.label;
    pbProgressBar.style.width = `${((idx + 1) / pbClips.length) * 100}%`;

    const playPromise = pbVideo.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {});
    }

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        pbReelFlash.classList.remove('is-flashing');
        pbVideo.classList.add('is-settled');
      });
    });

    // Relaxed pacing: let each clip breathe (between 3.8s and 5.5s, or natural duration)
    const holdMs = Math.round(Math.min(Math.max(clip.duration * 1000, 3800), 5600));
    pbClipTimer = setTimeout(() => {
      if (activeSection !== 'photobooth') return;
      if (pbClipIndex + 1 < pbClips.length) {
        playPbClip(pbClipIndex + 1);
      } else {
        revealPbStrips();
      }
    }, holdMs);
  }

  function runPbReel(startIdx = 0) {
    clearTimeout(pbClipTimer);
    pbStripsSection.classList.add('is-hidden');
    pbReelSection.classList.remove('is-hidden', 'is-leaving');
    playPbClip(startIdx);
  }

  function buildPbStripsBoard() {
    if (pbStripsBuilt) return;
    pbStripsBuilt = true;
    pbStripsBoard.innerHTML = '';

    const tilts = [-2.8, 1.9, -1.2, 2.4, -2.0];
    const dys = [4, -6, 8, -4, 5];

    pbStrips.forEach((p, idx) => {
      const card = document.createElement('article');
      card.className = 'strip-card';
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', `Open photobooth strip ${idx + 1}`);
      card.dataset.key = `pb:${idx}`;
      card.style.setProperty('--tilt', `${tilts[idx % tilts.length]}deg`);
      card.style.setProperty('--dy', `${dys[idx % dys.length]}px`);
      card.style.setProperty('--tape-rot', `${((idx % 5) - 2) * 2}deg`);

      card.innerHTML = `
        <div class="strip-img-wrap">
          <img src="${p.thumb}" alt="Photobooth strip ${pad2(idx + 1)}" width="${p.w}" height="${p.h}" loading="lazy">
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

      wireCardInteractions(card, 'pb', pbStrips, idx);
      pbStripsBoard.appendChild(card);
    });
  }

  function revealPbStrips() {
    clearTimeout(pbClipTimer);
    pbVideo.pause();
    pbReelSection.classList.add('is-leaving');
    buildPbStripsBoard();

    setTimeout(() => {
      pbReelSection.classList.add('is-hidden');
      pbStripsSection.classList.remove('is-hidden');
      const cards = pbStripsBoard.querySelectorAll('.strip-card');
      cards.forEach((c) => c.classList.remove('is-visible'));
      cards.forEach((c, idx) => {
        setTimeout(() => c.classList.add('is-visible'), idx * 80);
      });
    }, 340);
  }

  prevClipBtn.addEventListener('click', () => {
    playPbClip((pbClipIndex - 1 + pbClips.length) % pbClips.length);
  });
  nextClipBtn.addEventListener('click', () => {
    if (pbClipIndex + 1 < pbClips.length) playPbClip(pbClipIndex + 1);
    else revealPbStrips();
  });
  skipPbReelBtn.addEventListener('click', revealPbStrips);
  replayPbReelBtn.addEventListener('click', () => runPbReel(0));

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
    if (heartedKeys.has(key)) {
      heartedKeys.delete(key);
    } else {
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
    flipCard.classList.remove('is-flipped');
    dialogFrameTitle.textContent = `${pad2(dialogIndex + 1)} / ${pad2(dialogList.length)}`;
    dialogImg.src = p.src;
    dialogImg.alt = p.caption;
    dialogCaption.textContent = p.caption;
    dialogDate.textContent = p.date;
    dialogBackDate.textContent = p.date;
    dialogBackNote.textContent = p.note;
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
  dialogFlipBtn.addEventListener('click', () => flipCard.classList.toggle('is-flipped'));
  dialogHeartBtn.addEventListener('click', (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    toggleHeart(`${dialogPrefix}:${dialogIndex}`, null, r.left + r.width / 2, r.top);
  });
  dialogPrevBtn.addEventListener('click', () => renderDialog(dialogIndex - 1));
  dialogNextBtn.addEventListener('click', () => renderDialog(dialogIndex + 1));

  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') renderDialog(dialogIndex - 1);
    if (e.key === 'ArrowRight') renderDialog(dialogIndex + 1);
    if (e.key === 'f' || e.key === 'F') flipCard.classList.toggle('is-flipped');
  });

  // ==================== INIT ====================
  async function init() {
    loadYouTubeAPI();
    try {
      const [cRes, pRes, vRes] = await Promise.all([
        fetch('photos/couple_manifest.json'),
        fetch('photos/photobooth_manifest.json'),
        fetch('media/photobooth_video_manifest.json')
      ]);
      couplePhotos = await cRes.json();
      pbStrips = await pRes.json();
      pbClips = await vRes.json();

      coupleMeta.textContent = `${couplePhotos.length} moments, past to present`;
      pbMeta.textContent = `${pbClips.length} clips, ${pbStrips.length} prints`;

      // Preload couple thumbs immediately
      couplePhotos.forEach((p) => {
        const img = new Image();
        img.src = p.thumb;
      });
    } catch (err) {
      coupleMeta.textContent = 'Could not load memories.';
      console.error(err);
    }
  }

  init();
})();
