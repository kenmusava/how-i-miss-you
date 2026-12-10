(() => {
  const shutterSection = document.getElementById('shutterSection');
  const shutterImg = document.getElementById('shutterImg');
  const shutterFlash = document.getElementById('shutterFlash');
  const shutterCounter = document.getElementById('shutterCounter');
  const shutterDate = document.getElementById('shutterDate');
  const shutterProgressBar = document.getElementById('shutterProgressBar');
  const skipShutterBtn = document.getElementById('skipShutterBtn');

  const collageSection = document.getElementById('collageSection');
  const collageBoard = document.getElementById('collageBoard');
  const chapterMeta = document.getElementById('chapterMeta');
  const modeScatterBtn = document.getElementById('modeScatterBtn');
  const modeGridBtn = document.getElementById('modeGridBtn');
  const replayShutterBtn = document.getElementById('replayShutterBtn');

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

  let photos = [];
  let hearted = new Set();
  let currentIndex = 0;
  let shutterTimer = null;
  let boardBuilt = false;

  const pad2 = (n) => String(n).padStart(2, '0');

  function preloadThumbs(list) {
    list.forEach((p) => {
      const img = new Image();
      img.src = p.thumb;
    });
  }

  function showShutterFrame(idx) {
    const p = photos[idx];
    shutterImg.classList.remove('is-settled');
    shutterFlash.classList.add('is-flashing');
    shutterImg.src = p.thumb;
    shutterImg.alt = `Together memory ${pad2(idx + 1)}`;
    shutterCounter.textContent = `${pad2(idx + 1)} / ${pad2(photos.length)}`;
    shutterDate.textContent = p.date;
    shutterProgressBar.style.width = `${((idx + 1) / photos.length) * 100}%`;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        shutterFlash.classList.remove('is-flashing');
        shutterImg.classList.add('is-settled');
      });
    });
  }

  function runShutter() {
    clearTimeout(shutterTimer);
    collageSection.classList.add('is-hidden');
    shutterSection.classList.remove('is-hidden', 'is-leaving');

    let i = 0;
    const step = () => {
      showShutterFrame(i);
      const isFirst = i === 0;
      const isLast = i === photos.length - 1;
      // Gentle cinematic rhythm: slightly slower start & end, crisp burst in the middle
      const delay = isFirst ? 520 : isLast ? 760 : 310;
      i += 1;
      if (i < photos.length) {
        shutterTimer = setTimeout(step, delay);
      } else {
        shutterTimer = setTimeout(revealCollage, delay);
      }
    };
    step();
  }

  function buildBoard() {
    if (boardBuilt) return;
    boardBuilt = true;
    collageBoard.innerHTML = '';

    const tilts = [-3.4, 2.2, -1.8, 3.1, -2.6, 1.5, -3.0, 2.7, -1.4, 2.0];
    const dxs = [-4, 5, -2, 6, -5, 3, -3, 4, -6, 2];
    const dys = [2, -6, 8, -3, 6, -5, 4, -7, 3, -2];

    photos.forEach((p, idx) => {
      const card = document.createElement('article');
      card.className = 'polaroid';
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', `Open memory ${idx + 1} from ${p.date}`);
      card.dataset.index = String(idx);
      card.style.setProperty('--tilt', `${tilts[idx % tilts.length]}deg`);
      card.style.setProperty('--dx', `${dxs[idx % dxs.length]}px`);
      card.style.setProperty('--dy', `${dys[idx % dys.length]}px`);
      card.style.setProperty('--tape-rot', `${((idx % 5) - 2) * 2.2}deg`);

      card.innerHTML = `
        <div class="polaroid-img-wrap">
          <img src="${p.thumb}" alt="Together memory ${pad2(idx + 1)}" width="${p.w}" height="${p.h}" loading="lazy">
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

      let tapTimeout = null;
      card.addEventListener('click', (e) => {
        if (tapTimeout) {
          clearTimeout(tapTimeout);
          tapTimeout = null;
          toggleHeart(idx, card, e.clientX, e.clientY);
        } else {
          tapTimeout = setTimeout(() => {
            tapTimeout = null;
            openDialog(idx);
          }, 210);
        }
      });

      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openDialog(idx);
        }
      });

      collageBoard.appendChild(card);
    });
  }

  function revealCollage() {
    clearTimeout(shutterTimer);
    shutterSection.classList.add('is-leaving');
    buildBoard();

    setTimeout(() => {
      shutterSection.classList.add('is-hidden');
      collageSection.classList.remove('is-hidden');

      const cards = collageBoard.querySelectorAll('.polaroid');
      cards.forEach((c) => c.classList.remove('is-visible'));
      cards.forEach((c, idx) => {
        setTimeout(() => c.classList.add('is-visible'), idx * 42);
      });
    }, 340);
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

  function toggleHeart(idx, cardEl, x, y) {
    if (hearted.has(idx)) {
      hearted.delete(idx);
    } else {
      hearted.add(idx);
      if (typeof x === 'number' && typeof y === 'number') {
        spawnHeartBurst(x, y);
      }
    }
    const card = cardEl || collageBoard.querySelector(`.polaroid[data-index="${idx}"]`);
    if (card) card.classList.toggle('is-hearted', hearted.has(idx));
    if (dialog.open && currentIndex === idx) {
      dialogHeartBtn.classList.toggle('is-hearted', hearted.has(idx));
    }
  }

  function renderDialog(idx) {
    currentIndex = (idx + photos.length) % photos.length;
    const p = photos[currentIndex];
    flipCard.classList.remove('is-flipped');
    dialogFrameTitle.textContent = `${pad2(currentIndex + 1)} / ${pad2(photos.length)}`;
    dialogImg.src = p.src;
    dialogImg.alt = `Together memory ${pad2(currentIndex + 1)}`;
    dialogCaption.textContent = p.caption;
    dialogDate.textContent = p.date;
    dialogBackDate.textContent = p.date;
    dialogBackNote.textContent = p.note;
    dialogHeartBtn.classList.toggle('is-hearted', hearted.has(currentIndex));
  }

  function openDialog(idx) {
    renderDialog(idx);
    if (!dialog.open) dialog.showModal();
  }

  // Safari fallback for closedby="any" (Modern Web Guidance)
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
    toggleHeart(currentIndex, null, r.left + r.width / 2, r.top);
  });
  dialogPrevBtn.addEventListener('click', () => renderDialog(currentIndex - 1));
  dialogNextBtn.addEventListener('click', () => renderDialog(currentIndex + 1));

  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') renderDialog(currentIndex - 1);
    if (e.key === 'ArrowRight') renderDialog(currentIndex + 1);
    if (e.key === 'f' || e.key === 'F') flipCard.classList.toggle('is-flipped');
  });

  skipShutterBtn.addEventListener('click', revealCollage);
  replayShutterBtn.addEventListener('click', runShutter);

  modeScatterBtn.addEventListener('click', () => {
    collageBoard.classList.remove('mode-grid');
    collageBoard.classList.add('mode-scatter');
    modeScatterBtn.classList.add('is-active');
    modeScatterBtn.setAttribute('aria-pressed', 'true');
    modeGridBtn.classList.remove('is-active');
    modeGridBtn.setAttribute('aria-pressed', 'false');
  });

  modeGridBtn.addEventListener('click', () => {
    collageBoard.classList.remove('mode-scatter');
    collageBoard.classList.add('mode-grid');
    modeGridBtn.classList.add('is-active');
    modeGridBtn.setAttribute('aria-pressed', 'true');
    modeScatterBtn.classList.remove('is-active');
    modeScatterBtn.setAttribute('aria-pressed', 'false');
  });

  async function init() {
    try {
      const res = await fetch('photos/couple_manifest.json');
      photos = await res.json();
      if (!photos.length) {
        chapterMeta.textContent = 'No photos found yet.';
        return;
      }
      chapterMeta.textContent = `${photos.length} moments, past to present`;
      preloadThumbs(photos);
      runShutter();
    } catch (err) {
      chapterMeta.textContent = 'Could not load photos.';
      console.error(err);
    }
  }

  init();
})();
