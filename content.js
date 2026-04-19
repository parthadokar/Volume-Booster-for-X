(() => {
  'use strict';

  let audioCtx = null;
  const tracked = new WeakMap(); // video -> { btn, gain | null }

  // Returns false when the extension has been reloaded/invalidated
  function alive() {
    try { return !!chrome.runtime?.id; } catch { return false; }
  }

  // Must be called during a user gesture so Chrome allows AudioContext to run
  function getCtx() {
    if (!audioCtx) audioCtx = new AudioContext();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  function findControlsTarget(player) {
    const fsBtn =
      player.querySelector('[aria-label="Fullscreen"]') ||
      player.querySelector('[aria-label="fullscreen"]') ||
      [...player.querySelectorAll('button')].find(b =>
        /fullscreen/i.test(b.getAttribute('aria-label') || '')
      );
    if (fsBtn) return { container: fsBtn.parentElement, before: fsBtn };

    const bars = [...player.querySelectorAll('div')].filter(
      d => d.querySelectorAll('button').length >= 2
    );
    const bar = bars.at(-1);
    return bar ? { container: bar, before: null } : null;
  }

  function tryInject(video, btn) {
    const player =
      video.closest('[data-testid="videoPlayer"]') ||
      video.closest('[data-testid="videoComponent"]');
    if (!player) return false;
    if (player.querySelector('.xvb-btn')) return true;

    const target = findControlsTarget(player);
    if (!target) return false;

    target.container.insertBefore(btn, target.before);
    return true;
  }

  function attachBoost(video) {
    if (tracked.has(video) || !video.isConnected) return;

    const btn = document.createElement('button');
    btn.className = 'xvb-btn';
    btn.textContent = '2×';
    btn.title = 'Volume Boost (2×)';

    let gain  = null;
    let active = false;

    btn.addEventListener('click', e => {
      e.stopPropagation();
      e.preventDefault();

      // Create AudioContext here — inside a user gesture — so Chrome lets it run
      const ctx = getCtx();

      // Capture the video element's audio on first click
      if (!gain) {
        try {
          const source = ctx.createMediaElementSource(video);
          gain = ctx.createGain();
          source.connect(gain);
          gain.connect(ctx.destination);
        } catch (err) {
          console.warn('[XVB] Could not capture audio:', err);
          return;
        }
      }

      // If gain was just wired for the first time, honour the pre-restored active state
      // (don't toggle it off immediately on the first real click after a session restore)
      if (gain.gain.value === 1 && active) {
        gain.gain.value = 2;
      } else {
        active = !active;
        gain.gain.value = active ? 2 : 1;
      }
      btn.classList.toggle('xvb-active', active);
      chrome.storage.session.set({ xvb_boosted: active });
    });

    tracked.set(video, { btn, gain: null });

    // Poll until X's React controls bar renders
    let attempts = 0;
    const poll = setInterval(() => {
      if (!alive() || tryInject(video, btn) || ++attempts > 25) clearInterval(poll);
    }, 250);

    // Re-inject if X unmounts and remounts the controls on scroll/re-render
    const reinjector = new MutationObserver(() => {
      if (!alive()) { reinjector.disconnect(); return; }
      if (!btn.isConnected) tryInject(video, btn);
    });
    reinjector.observe(document.body, { childList: true, subtree: true });

    // Restore visual state only — never call getCtx() outside a real user gesture
    chrome.storage.session.get('xvb_boosted', ({ xvb_boosted }) => {
      if (xvb_boosted) {
        active = true;
        btn.classList.add('xvb-active');
        // gain will be wired on the next real click
      }
    });
  }

  function scanVideos(root) {
    root.querySelectorAll('video').forEach(attachBoost);
  }

  const observer = new MutationObserver(mutations => {
    if (!alive()) { observer.disconnect(); return; }
    for (const { addedNodes } of mutations) {
      for (const node of addedNodes) {
        if (node.nodeType !== Node.ELEMENT_NODE) continue;
        if (node.tagName === 'VIDEO') attachBoost(node);
        else scanVideos(node);
      }
    }
  });

  observer.observe(document.body, { childList: true, subtree: true });
  scanVideos(document);
})();
