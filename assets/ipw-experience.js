/* Progressive, user-controlled exploration of the authored IPW illustrations.
 * Optional same-origin artwork loads through native images. No fetch/XHR,
 * storage, timers, or autonomous animation loops are used here.
 */
(function () {
  'use strict';

  const TOUR_KEYS = ['storefront', 'forge', 'guard', 'console', 'assurance', 'northstar'];
  const JOURNEY_KEYS = ['request', 'check', 'decide', 'deliver', 'operate', 'prove'];

  function createIPWExperience(win, doc) {
    const enhanced = new WeakSet();

    function one(root, selector) {
      const nodes = root.querySelectorAll(selector);
      return nodes.length === 1 ? nodes[0] : null;
    }

    function keyed(root, attribute, keys, buttons) {
      const nodes = Array.from(root.querySelectorAll('[' + attribute + ']'));
      if (nodes.length !== keys.length) return null;
      const result = new Map();
      for (const node of nodes) {
        const key = node.getAttribute(attribute);
        if (!keys.includes(key) || result.has(key) ||
            (buttons && (node.tagName !== 'BUTTON' || node.getAttribute('type') !== 'button'))) return null;
        result.set(key, node);
      }
      return result;
    }

    function validPanels(panels) {
      if (!panels) return false;
      const ids = new Set();
      const allIds = Array.from(doc.querySelectorAll('[id]'));
      for (const panel of panels.values()) {
        const id = panel.getAttribute('id');
        if (!id || /\s/.test(id) || ids.has(id) ||
            allIds.filter(node => node.getAttribute('id') === id).length !== 1) return false;
        ids.add(id);
      }
      return true;
    }

    function ready(root) {
      return !enhanced.has(root) && root.getAttribute('data-enhanced') !== 'true' &&
        win.getComputedStyle(root).getPropertyValue('--ipw-experience-ready').trim() === '1';
    }

    function label(button) {
      return (button.getAttribute('data-label') || button.textContent).replace(/\s+/g, ' ').trim();
    }

    function pressed(button, active, panel) {
      button.setAttribute('aria-pressed', String(active));
      button.setAttribute('aria-controls', panel.getAttribute('id'));
      button.setAttribute('data-active', String(active));
    }

    function finish(root) {
      root.setAttribute('data-enhanced', 'true');
      enhanced.add(root);
    }

    function depthArtwork(root, plane, reset) {
      const paths = {
        original: '/assets/ipw-drive-thru-hero.webp',
        backplate: '/assets/ipw-hero-depth-backplate.webp'
      };
      const art = one(root, '[data-tour-depth-art]');
      const sources = keyed(root, 'data-depth-source', Object.keys(paths), false);
      if (!art || !sources || !plane.contains(art) ||
          String(art.tagName).toUpperCase() !== 'SVG' ||
          art.getAttribute('aria-hidden') !== 'true' || art.getAttribute('focusable') !== 'false' ||
          art.getAttribute('hidden') === null) return null;
      const layers = keyed(art, 'data-depth-layer', ['back', 'mid', 'front'], false);
      const lights = keyed(art, 'data-tour-light', TOUR_KEYS, false);
      const originals = Array.from(art.querySelectorAll('[data-depth-original]'));
      const backplate = one(art, '[data-depth-backplate]');
      const sweep = one(art, '[data-tour-sweep]');
      const imageMatches = (image, path) => image && String(image.tagName).toUpperCase() === 'IMAGE' &&
        image.getAttribute('data-src') === path && image.getAttribute('href') === null &&
        image.getAttribute('xlink:href') === null;
      if (!layers || !lights || !sweep || String(sweep.tagName).toUpperCase() !== 'PATH' ||
          originals.length !== 3 || !imageMatches(backplate, paths.backplate) ||
          originals.some(image => !imageMatches(image, paths.original)) ||
          [...layers.values()].some(layer => String(layer.tagName).toUpperCase() !== 'G' ||
            originals.filter(image => layer.contains(image)).length !== 1) ||
          [...sources.entries()].some(([key, source]) => source.tagName !== 'IMG' || !plane.contains(source) ||
            !source.hidden || source.getAttribute('alt') !== '' || source.getAttribute('srcset') !== null ||
            source.getAttribute('data-src') !== paths[key] ||
            (source.getAttribute('src') !== null && source.getAttribute('src') !== paths[key]))) return null;
      let started = false;
      let failed = false;
      let usable = false;
      const loaded = new Set();

      function fail() {
        if (failed) return;
        failed = true;
        usable = false;
        root.removeAttribute('data-depth-ready');
        art.style.setProperty('display', 'none');
        art.setAttribute('hidden', '');
        reset();
      }

      function validSource(key, source) {
        return source.getAttribute('src') === paths[key] && source.getAttribute('srcset') === null &&
          source.complete && source.naturalWidth === 1672 && source.naturalHeight === 941;
      }

      function accept(key, source) {
        if (failed || loaded.has(key)) return;
        if (!validSource(key, source)) { fail(); return; }
        loaded.add(key);
        if (loaded.size !== sources.size) return;
        if ([...sources.entries()].some(([name, image]) => !validSource(name, image)) ||
            originals.some(image => !imageMatches(image, paths.original)) ||
            !imageMatches(backplate, paths.backplate)) { fail(); return; }
        for (const image of originals) image.setAttribute('href', paths.original);
        backplate.setAttribute('href', paths.backplate);
        // Assets arriving late must not apply an earlier pointer position or selection animation.
        reset();
        usable = true;
        root.setAttribute('data-depth-ready', 'true');
        art.removeAttribute('hidden');
        art.style.removeProperty('display');
      }

      return {
        ready: () => usable,
        load: function () {
          if (started || failed) return;
          started = true;
          for (const [key, source] of sources) {
            let decoding = false;
            const loadedSource = function () {
              if (failed || decoding || loaded.has(key)) return;
              if (!validSource(key, source)) { fail(); return; }
              decoding = true;
              if (typeof source.decode !== 'function') { accept(key, source); return; }
              try { Promise.resolve(source.decode()).then(() => accept(key, source), fail); }
              catch { fail(); }
            };
            source.addEventListener('load', loadedSource, { once: true });
            source.addEventListener('error', fail, { once: true });
            source.setAttribute('src', paths[key]);
            if (source.complete) loadedSource();
          }
        }
      };
    }

    function enhanceDepth(root, scene, plane) {
      const toggle = one(root, '[data-depth-toggle]');
      const note = one(root, '[data-depth-note]');
      if (!toggle || !note || toggle.tagName !== 'BUTTON' || toggle.getAttribute('type') !== 'button') return;
      const fallbackNote = note.textContent;
      let reduced, finePointer;
      try {
        if (typeof win.matchMedia === 'function') {
          reduced = win.matchMedia('(prefers-reduced-motion: reduce)');
          finePointer = win.matchMedia('(hover: hover) and (pointer: fine)');
        }
      } catch { /* The tour remains useful without a depth-capable browser. */ }
      const supportsFrames = typeof win.requestAnimationFrame === 'function' &&
        typeof win.cancelAnimationFrame === 'function';
      const canObserve = query => query && (typeof query.addEventListener === 'function' || typeof query.addListener === 'function');
      const supportsPreferences = canObserve(reduced) && canObserve(finePointer);
      let enabled = false;
      let frame = null;
      let point = null;
      let artwork = null;
      let sweepPhase = 'b';

      function available() {
        return supportsFrames && supportsPreferences && !reduced.matches && finePointer.matches;
      }

      function cancelSweep() {
        root.removeAttribute('data-tour-sweep-state');
      }

      function reset() {
        if (frame !== null) win.cancelAnimationFrame(frame);
        frame = null;
        point = null;
        plane.style.setProperty('--tour-rx', '0deg');
        plane.style.setProperty('--tour-ry', '0deg');
        plane.style.setProperty('--tour-shift-x', '0');
        plane.style.setProperty('--tour-shift-y', '0');
        root.removeAttribute('data-depth-pose');
        cancelSweep();
      }

      function loadArtwork() {
        if (artwork && enabled && available() && !doc.hidden) artwork.load();
      }

      function select() {
        cancelSweep();
        if (!artwork || !artwork.ready() || !enabled || !available() || doc.hidden ||
            (typeof doc.hasFocus === 'function' && !doc.hasFocus())) return;
        const bounds = scene.getBoundingClientRect();
        if (!(bounds.width > 0 && bounds.height > 0) ||
            bounds.top + bounds.height <= 0 || bounds.left + bounds.width <= 0 ||
            (Number.isFinite(win.innerHeight) && bounds.top >= win.innerHeight) ||
            (Number.isFinite(win.innerWidth) && bounds.left >= win.innerWidth)) return;
        sweepPhase = sweepPhase === 'a' ? 'b' : 'a';
        // CSS runs one finite, unfilled animation. Keeping the phase after it ends
        // avoids stale completion events interfering with a newer selection.
        root.setAttribute('data-tour-sweep-state', sweepPhase);
      }

      function describe() {
        toggle.disabled = !available();
        toggle.setAttribute('aria-pressed', String(enabled));
        root.setAttribute('data-depth', enabled ? 'on' : 'off');
        const state = reduced && reduced.matches ? 'reduced' :
          !available() ? 'pointer' : enabled ? 'active' : 'ready';
        note.textContent = note.getAttribute('data-depth-' + state) || fallbackNote;
      }

      function preferenceChanged() {
        // Never silently resume motion when a preference or pointer changes.
        enabled = false;
        reset();
        describe();
      }

      function listenPreference(query) {
        if (!query) return;
        if (typeof query.addEventListener === 'function') query.addEventListener('change', preferenceChanged);
        else if (typeof query.addListener === 'function') query.addListener(preferenceChanged);
      }

      toggle.addEventListener('click', function () {
        if (!available()) return;
        enabled = !enabled;
        reset();
        describe();
        loadArtwork();
      });
      scene.addEventListener('pointermove', function (event) {
        if (!enabled || !available() || doc.hidden ||
            (typeof doc.hasFocus === 'function' && !doc.hasFocus()) ||
            (event.pointerType && event.pointerType !== 'mouse' && event.pointerType !== 'pen') ||
            !Number.isFinite(event.clientX) || !Number.isFinite(event.clientY)) return;
        loadArtwork();
        point = { x: event.clientX, y: event.clientY };
        if (frame !== null) return;
        frame = win.requestAnimationFrame(function () {
          frame = null;
          if (!point || !enabled || !available() || doc.hidden) return;
          const bounds = scene.getBoundingClientRect();
          if (!(bounds.width > 0 && bounds.height > 0)) { reset(); return; }
          const clamp = value => Math.max(-1, Math.min(1, value));
          const x = clamp((point.x - bounds.left) / bounds.width * 2 - 1);
          const y = clamp((point.y - bounds.top) / bounds.height * 2 - 1);
          const shiftX = Math.round(x * 1000) / 1000;
          const shiftY = Math.round(y * 1000) / 1000;
          plane.style.setProperty('--tour-rx', (Math.round(-y * 200) / 100) + 'deg');
          plane.style.setProperty('--tour-ry', (Math.round(x * 200) / 100) + 'deg');
          plane.style.setProperty('--tour-shift-x', String(shiftX));
          plane.style.setProperty('--tour-shift-y', String(shiftY));
          // Neutral/off views retain the original raster without clipped-layer edge seams.
          if (artwork && artwork.ready() && (shiftX !== 0 || shiftY !== 0)) root.setAttribute('data-depth-pose', 'shifted');
          else root.removeAttribute('data-depth-pose');
        });
      }, { passive: true });
      scene.addEventListener('pointerleave', reset);
      scene.addEventListener('pointercancel', reset);
      scene.addEventListener('focusout', function (event) {
        if (!scene.contains(event.relatedTarget)) reset();
      });
      win.addEventListener('blur', reset);
      doc.addEventListener('visibilitychange', function () { if (doc.hidden) reset(); else loadArtwork(); });
      listenPreference(reduced);
      listenPreference(finePointer);
      try {
        artwork = depthArtwork(root, plane, reset);
      } catch { /* Missing or malformed optional art keeps the original illustration. */ }
      // Eligible desktop pointers start enabled; movement still requires a pointer event.
      enabled = Boolean(available());
      reset();
      describe();
      toggle.hidden = false;
      loadArtwork();
      return { select };
    }

    function enhanceTour(root) {
      if (!ready(root)) return false;
      const controls = Array.from(root.querySelectorAll('[data-tour-controls]'));
      const scene = one(root, '[data-tour-scene]');
      const plane = one(root, '[data-tour-plane]');
      const status = one(root, '[data-tour-status]');
      const choices = keyed(root, 'data-tour-choice', TOUR_KEYS, true);
      const hotspots = keyed(root, 'data-tour-hotspot', TOUR_KEYS, true);
      const panels = keyed(root, 'data-tour-panel', TOUR_KEYS, false);
      if (!controls.length || !scene || !plane || !status || !choices || !hotspots || !validPanels(panels) ||
          !scene.contains(plane) || [...choices.values()].some(button => !controls.some(group => group.contains(button))) ||
          [...hotspots.values()].some(button => !scene.contains(button)) ||
          [...choices.values()].some(button => !label(button))) return false;
      let selected = null;
      let depth = null;

      function select(key, user) {
        if (!panels.has(key) || key === selected) return;
        selected = key;
        root.setAttribute('data-tour-selected', key);
        if (user) root.setAttribute('data-interacted', 'true');
        for (const item of TOUR_KEYS) {
          const active = item === key;
          const panel = panels.get(item);
          panel.hidden = !active;
          panel.setAttribute('data-active', String(active));
          pressed(choices.get(item), active, panel);
          pressed(hotspots.get(item), active, panel);
        }
        if (user) {
          status.textContent = 'Showing ' + label(choices.get(key)) + '.';
          if (depth) depth.select();
        }
      }

      function restoreLabel(event) {
        event.currentTarget.removeAttribute('data-label-dismissed');
      }

      function dismissLabels(event) {
        if (event.key !== 'Escape') return;
        // Also dismiss hover-only labels when keyboard focus is outside the illustration.
        for (const hotspot of hotspots.values()) hotspot.setAttribute('data-label-dismissed', 'true');
      }

      doc.addEventListener('keydown', dismissLabels);
      for (const key of TOUR_KEYS) {
        const hotspot = hotspots.get(key);
        const activate = function () {
          // Also restore an already-selected product without repeating its announcement.
          hotspot.removeAttribute('data-label-dismissed');
          select(key, true);
        };
        choices.get(key).addEventListener('click', activate);
        hotspot.addEventListener('click', activate);
        hotspot.addEventListener('pointerenter', restoreLabel);
        hotspot.addEventListener('focus', restoreLabel);
      }
      select(TOUR_KEYS[0], false);
      finish(root);
      for (const group of controls) group.hidden = false;
      for (const hotspot of hotspots.values()) hotspot.hidden = false;
      // Depth is optional; a browser capability failure must not undo the tour.
      try { depth = enhanceDepth(root, scene, plane); } catch { /* Keep the static illustration. */ }
      return true;
    }

    function enhanceLifecycle(root) {
      if (!ready(root)) return false;
      const controls = Array.from(root.querySelectorAll('[data-lifecycle-controls]'));
      const previous = one(root, '[data-lifecycle-prev]');
      const next = one(root, '[data-lifecycle-next]');
      const count = one(root, '[data-lifecycle-count]');
      const status = one(root, '[data-lifecycle-status]');
      const buttons = keyed(root, 'data-lifecycle-step', JOURNEY_KEYS, true);
      const panels = keyed(root, 'data-lifecycle-panel', JOURNEY_KEYS, false);
      const ranges = root.querySelectorAll('[data-lifecycle-range]');
      const range = ranges[0];
      if (!controls.length || !previous || !next || !count || !status || !buttons || !validPanels(panels) ||
          [previous, next].some(button => button.tagName !== 'BUTTON' || button.getAttribute('type') !== 'button' ||
            !controls.some(group => group.contains(button))) ||
          [...buttons.values()].some(button => !controls.some(group => group.contains(button)) || !label(button)) || ranges.length > 1 ||
          (range && (range.tagName !== 'INPUT' || range.getAttribute('type') !== 'range' ||
            !controls.some(group => group.contains(range)) ||
            Number(range.getAttribute('min')) !== 0 || Number(range.getAttribute('max')) !== 5 ||
            (range.getAttribute('step') !== null && Number(range.getAttribute('step')) !== 1)))) return false;
      let selected = -1;

      function select(index, user) {
        if (!Number.isInteger(index) || index < 0 || index >= JOURNEY_KEYS.length || index === selected) return;
        selected = index;
        const key = JOURNEY_KEYS[index];
        if (user) root.setAttribute('data-interacted', 'true');
        root.setAttribute('data-stage', key);
        root.style.setProperty('--journey-step', String(index));
        root.style.setProperty('--journey-progress', String(index / (JOURNEY_KEYS.length - 1)));
        for (const item of JOURNEY_KEYS) {
          const active = item === key;
          const panel = panels.get(item);
          panel.hidden = !active;
          panel.setAttribute('data-active', String(active));
          pressed(buttons.get(item), active, panel);
        }
        previous.disabled = index === 0;
        next.disabled = index === JOURNEY_KEYS.length - 1;
        const position = (index + 1) + ' of ' + JOURNEY_KEYS.length;
        count.textContent = 'Selected stage ' + position;
        if (range) {
          range.value = String(index);
          range.setAttribute('aria-valuetext', position + ': ' + label(buttons.get(key)));
        }
        if (user) status.textContent = 'Step ' + position + ': ' + label(buttons.get(key)) + '.';
      }

      JOURNEY_KEYS.forEach(function (key, index) {
        buttons.get(key).addEventListener('click', function () { select(index, true); });
      });
      previous.addEventListener('click', function () { select(selected - 1, true); });
      next.addEventListener('click', function () { select(selected + 1, true); });
      if (range) {
        const fromRange = function () {
          const value = range.value.trim() ? Number(range.value) : NaN;
          select(value, true);
          // Reconcile invalid programmatic values and input/change duplication.
          range.value = String(selected);
        };
        range.addEventListener('input', fromRange);
        range.addEventListener('change', fromRange);
      }
      select(0, false);
      finish(root);
      for (const group of controls) group.hidden = false;
      return true;
    }

    function init() {
      const result = { tours: 0, lifecycles: 0 };
      for (const root of doc.querySelectorAll('[data-ipw-tour]')) {
        try { if (enhanceTour(root)) result.tours++; } catch { /* Preserve the independent components. */ }
      }
      for (const root of doc.querySelectorAll('[data-ipw-lifecycle]')) {
        try { if (enhanceLifecycle(root)) result.lifecycles++; } catch { /* Preserve the independent components. */ }
      }
      return result;
    }

    return { init: init };
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { createIPWExperience: createIPWExperience };
  else if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    const experience = createIPWExperience(window, document);
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', experience.init, { once: true });
    else experience.init();
    // A late stylesheet may supply the sentinel after DOMContentLoaded.
    window.addEventListener('load', experience.init, { once: true });
  }
}());
