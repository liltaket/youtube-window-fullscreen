(() => {
  'use strict';
  const ACTIVE = 'ytwf-active';
  const ANC = 'data-ytwf-anc';
  const BTN_CLASS = 'ytwf-button';
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const root = document.documentElement;
  // Tooltip text follows the language YouTube is shown in, like its own tooltips.
  const TEXT = {
    en: { off: 'Window fullscreen', on: 'Exit window fullscreen' },
    sv: { off: 'Fönsterfullskärm', on: 'Avsluta fönsterfullskärm' },
  };
  const label = (on) => {
    const lang = (document.documentElement.lang || navigator.language || 'en').slice(0, 2).toLowerCase();
    return (TEXT[lang] || TEXT.en)[on ? 'on' : 'off'];
  };

  const isActive = () => root.classList.contains(ACTIVE);
  const player = () => document.getElementById('movie_player');

  function nudgeResize() {
    // Make YouTube's player recompute its size after the CSS changed.
    window.dispatchEvent(new Event('resize'));
  }

  function markAncestors() {
    const p = player();
    for (const el of document.querySelectorAll('[' + ANC + ']')) el.removeAttribute(ANC);
    if (!p) return;
    for (let el = p.parentElement; el && el !== root; el = el.parentElement) {
      el.setAttribute(ANC, '');
    }
  }

  function updateButtonLabels() {
    const t = label(isActive());
    for (const b of document.querySelectorAll('.' + BTN_CLASS)) {
      b.setAttribute('aria-label', t);
      b.setAttribute('aria-pressed', String(isActive()));
    }
    refreshTooltip();
  }

  // --- Tooltip that looks like YouTube's own ---
  let tip = null;
  let tipBtn = null;

  function getTip() {
    const p = player();
    if (!p) return null;
    if (!tip || tip.parentElement !== p) {
      tip = document.createElement('div');
      tip.className = 'ytwf-tooltip';
      tip.setAttribute('aria-hidden', 'true');
      const text = document.createElement('span');
      text.className = 'ytwf-text';
      const kbd = document.createElement('span');
      kbd.className = 'ytwf-kbd';
      tip.append(text, kbd);
      p.appendChild(tip);
    }
    return tip;
  }

  function refreshTooltip() {
    if (!tip || !tipBtn || !tip.classList.contains('ytwf-tooltip-show')) return;
    showTooltip(tipBtn);
  }

  function showTooltip(btn) {
    const t = getTip();
    const p = player();
    if (!t || !p) return;
    tipBtn = btn;
    t.querySelector('.ytwf-text').textContent = label(isActive());
    t.querySelector('.ytwf-kbd').textContent = 'W';
    const pr = p.getBoundingClientRect();
    const br = btn.getBoundingClientRect();
    const w = t.offsetWidth;
    const h = t.offsetHeight;
    let left = br.left - pr.left + br.width / 2 - w / 2;
    left = Math.max(12, Math.min(left, pr.width - w - 12));
    const top = br.top - pr.top - 21.5 - h;
    t.style.left = left + 'px';
    t.style.top = top + 'px';
    t.classList.add('ytwf-tooltip-show');
  }

  function hideTooltip() {
    if (tip) tip.classList.remove('ytwf-tooltip-show');
    tipBtn = null;
  }

  function setActive(on) {
    if (on === isActive()) return;
    if (on) {
      if (!player()) return;
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      markAncestors();
      root.classList.add(ACTIVE);
    } else {
      root.classList.remove(ACTIVE);
      for (const el of document.querySelectorAll('[' + ANC + ']')) el.removeAttribute(ANC);
    }
    updateButtonLabels();
    nudgeResize();
    setTimeout(nudgeResize, 80);
    setTimeout(nudgeResize, 400);
  }

  function svg(cls, paths, box) {
    const s = document.createElementNS(SVG_NS, 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('width', '24');
    s.setAttribute('height', '24');
    s.setAttribute('class', cls);
    s.setAttribute('aria-hidden', 'true');
    const r = document.createElementNS(SVG_NS, 'rect');
    r.setAttribute('class', 'ytwf-fill');
    for (const [k, v] of Object.entries(box)) r.setAttribute(k, v);
    s.appendChild(r);
    for (const d of paths) {
      const p = document.createElementNS(SVG_NS, 'path');
      p.setAttribute('d', d);
      s.appendChild(p);
    }
    return s;
  }

  function makeButton() {
    const b = document.createElement('button');
    b.className = 'ytp-button ' + BTN_CLASS;
    b.type = 'button';
    b.setAttribute('aria-keyshortcuts', 'w');
    // Off: big corners + small video box. On: same corners, the box has grown to fill the frame.
    b.appendChild(svg('ytwf-icon-off', [
      'M3 8V5.5A1.5 1.5 0 0 1 4.5 4H8', 'M21 8V5.5A1.5 1.5 0 0 0 19.5 4H16',
      'M3 16v2.5A1.5 1.5 0 0 0 4.5 20H8', 'M21 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16'
    ], { x: 7.5, y: 9, width: 9, height: 6, rx: 1 }));
    b.appendChild(svg('ytwf-icon-on', [
      'M3 8V5.5A1.5 1.5 0 0 1 4.5 4H8', 'M21 8V5.5A1.5 1.5 0 0 0 19.5 4H16',
      'M3 16v2.5A1.5 1.5 0 0 0 4.5 20H8', 'M21 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16'
    ], { x: 5.5, y: 7.5, width: 13, height: 9, rx: 1.5 }));
    b.addEventListener('mouseenter', () => showTooltip(b));
    b.addEventListener('mouseleave', hideTooltip);
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      setActive(!isActive());
    });
    // Keep Space/Enter on this button from triggering YouTube's play/pause shortcut.
    for (const ev of ['keydown', 'keyup']) {
      b.addEventListener(ev, (e) => {
        if (e.key === ' ' || e.key === 'Enter') e.stopPropagation();
      });
    }
    return b;
  }

  function ensureButton() {
    const fs = document.querySelector('#movie_player .ytp-fullscreen-button');
    if (!fs || !fs.parentElement) return;
    if (fs.parentElement.querySelector('.' + BTN_CLASS)) return;
    fs.parentElement.insertBefore(makeButton(), fs);
    updateButtonLabels();
  }

  let scheduled = false;
  new MutationObserver(() => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => { scheduled = false; ensureButton(); });
  }).observe(document.body || root, { childList: true, subtree: true });
  ensureButton();

  // Shortcut: plain W toggles the mode. Ignored while typing text.
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'w' && e.key !== 'W') return;
    if (e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || e.repeat || e.isComposing) return;
    const t = e.target;
    if (t && (t.isContentEditable || (t.closest && t.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]')))) return;
    if (!player()) return;
    e.preventDefault();
    e.stopPropagation();
    setActive(!isActive());
  }, true);

  // Esc leaves the mode (but not while real fullscreen is active, then the browser handles Esc).
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isActive() && !document.fullscreenElement) setActive(false);
  }, true);

  // Entering real fullscreen leaves window fullscreen.
  document.addEventListener('fullscreenchange', () => {
    if (document.fullscreenElement) setActive(false);
  });

  // SPA navigation: leave the mode outside watch pages, otherwise re-mark the ancestors.
  window.addEventListener('yt-navigate-finish', () => {
    if (isActive()) {
      if (location.pathname !== '/watch') setActive(false);
      else markAncestors();
    }
    ensureButton();
  });
})();
