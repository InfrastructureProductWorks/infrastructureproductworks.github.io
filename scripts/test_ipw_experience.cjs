'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createIPWExperience } = require('../assets/ipw-experience.js');

// A small DOM/event fixture exercises the shipped controllers, including their
// actual listeners and frame callbacks. Browser layout is checked separately.
class Events {
  constructor() { this.listeners = new Map(); }
  addEventListener(type, callback, options) {
    const entries = this.listeners.get(type) || [];
    if (!entries.some(entry => entry.callback === callback)) entries.push({ callback, once: Boolean(options && options.once) });
    this.listeners.set(type, entries);
  }
  emit(type, properties = {}) {
    const event = { type, target: this, currentTarget: this,
      preventDefault() { throw new Error('Exploration must not intercept native scrolling or activation.'); }, ...properties };
    for (const entry of [...(this.listeners.get(type) || [])]) {
      if (entry.once) this.listeners.set(type, this.listeners.get(type).filter(item => item !== entry));
      entry.callback.call(this, event);
    }
    return event;
  }
}

class Style {
  constructor() { this.values = new Map(); }
  setProperty(name, value) { this.values.set(name, String(value)); }
  getPropertyValue(name) { return this.values.get(name) || ''; }
  removeProperty(name) { const old = this.getPropertyValue(name); this.values.delete(name); return old; }
}

class Element extends Events {
  constructor(tag, attributes = {}, text = '') {
    super();
    this.tagName = tag.toUpperCase();
    this.attributes = new Map(Object.entries(attributes).map(([key, value]) => [key, String(value)]));
    this.children = [];
    this.parentNode = null;
    this.style = new Style();
    this.hidden = this.attributes.has('hidden');
    this.disabled = false;
    this.value = this.getAttribute('value') || '';
    this._text = text;
    this.textWrites = 0;
    this.bounds = { left: 10, top: 20, width: 1000, height: 500 };
  }
  get textContent() { return this._text + this.children.map(child => child.textContent).join(''); }
  set textContent(value) {
    this._text = String(value);
    for (const child of this.children) child.parentNode = null;
    this.children = [];
    this.textWrites++;
  }
  getAttribute(name) { return this.attributes.has(name) ? this.attributes.get(name) : null; }
  setAttribute(name, value) { this.attributes.set(name, String(value)); }
  removeAttribute(name) { this.attributes.delete(name); }
  append(...children) {
    for (const child of children) {
      child.remove();
      child.parentNode = this;
      this.children.push(child);
    }
    return children[0];
  }
  remove() {
    if (this.parentNode) this.parentNode.children = this.parentNode.children.filter(child => child !== this);
    this.parentNode = null;
  }
  contains(node) {
    while (node) { if (node === this) return true; node = node.parentNode; }
    return false;
  }
  querySelectorAll(selector) {
    const match = /^\[([^\]=]+)(?:="([^"]*)")?\]$/.exec(selector);
    assert(match, 'Fixture must explicitly support the selector used by the controller: ' + selector);
    const result = [];
    const visit = node => {
      for (const child of node.children) {
        if (child.getAttribute(match[1]) !== null && (match[2] === undefined || child.getAttribute(match[1]) === match[2])) result.push(child);
        visit(child);
      }
    };
    visit(this);
    return result;
  }
  getBoundingClientRect() { return this.bounds; }
}

class Document extends Element {
  constructor() { super('#document'); this.hidden = false; this.focused = true; this.readyState = 'complete'; }
  hasFocus() { return this.focused; }
}

class MediaQuery extends Events {
  constructor(matches) { super(); this.matches = matches; }
  set(matches) {
    if (this.matches === matches) return;
    this.matches = matches;
    this.emit('change', { matches });
  }
  addListener(callback) { Events.prototype.addEventListener.call(this, 'change', callback); }
}

class Window extends Events {
  constructor() {
    super();
    this.reduced = new MediaQuery(false);
    this.finePointer = new MediaQuery(true);
    this.frames = new Map();
    this.frameRequests = 0;
    this.frameCancellations = 0;
    // Unexpected access fails the behavior test instead of silently doing I/O.
    for (const name of ['fetch', 'localStorage', 'sessionStorage', 'setTimeout', 'setInterval']) {
      Object.defineProperty(this, name, { get() { throw new Error('Unexpected side effect: ' + name); } });
    }
  }
  getComputedStyle(node) {
    if (node.styleFailure) throw new Error('One component cannot read its styles.');
    return node.style;
  }
  matchMedia(query) {
    if (query === '(prefers-reduced-motion: reduce)') return this.reduced;
    assert.equal(query, '(hover: hover) and (pointer: fine)');
    return this.finePointer;
  }
  requestAnimationFrame(callback) { const id = ++this.frameRequests; this.frames.set(id, callback); return id; }
  cancelAnimationFrame(id) { if (this.frames.delete(id)) this.frameCancellations++; }
  flushFrame() {
    const pending = [...this.frames.entries()];
    for (const [id, callback] of pending) {
      if (this.frames.delete(id)) callback(0);
    }
  }
}

const productLabels = {
  storefront: 'Storefront', forge: 'IaaP Forge', guard: 'IaaP Guard',
  console: 'IaaP Console', assurance: 'IaaP Assurance', northstar: 'Northstar Signal'
};
const stageLabels = { request: 'Request', check: 'Check', decide: 'Decide', deliver: 'Deliver', operate: 'Operate', prove: 'Prove' };
const button = (attributes, text) => new Element('button', { type: 'button', ...attributes }, text);
const root = attribute => {
  const node = new Element('section', { [attribute]: '' });
  node.style.setProperty('--ipw-experience-ready', '1');
  return node;
};

function tourFixture() {
  const tour = { root: root('data-ipw-tour'), choices: {}, hotspots: {}, panels: {} };
  tour.scene = new Element('div', { 'data-tour-scene': '' });
  tour.plane = new Element('div', { 'data-tour-plane': '' });
  tour.scene.append(tour.plane);
  tour.controls = new Element('div', { 'data-tour-controls': '', hidden: '' });
  for (const [key, name] of Object.entries(productLabels)) {
    tour.choices[key] = button({ 'data-tour-choice': key, 'data-label': name }, name + ' visible caption');
    tour.hotspots[key] = button({ 'data-tour-hotspot': key, hidden: '' }, name);
    tour.panels[key] = new Element('article', { 'data-tour-panel': key, id: 'tour-' + key });
    tour.panels[key].append(new Element('p', {}, 'Authored ' + name + ' status and scope.'), new Element('a', { href: '/' + key + '/' }, 'Read the details'));
    tour.controls.append(tour.choices[key]);
    tour.plane.append(tour.hotspots[key]);
  }
  tour.toggle = button({ 'data-depth-toggle': '', hidden: '' }, 'Interactive depth');
  tour.note = new Element('p', {
    'data-depth-note': '', 'data-depth-ready': 'Owner-authored ready note.',
    'data-depth-active': 'Owner-authored active note.', 'data-depth-reduced': 'Owner-authored reduced-motion note.',
    'data-depth-pointer': 'Owner-authored pointer note.'
  }, 'All static descriptions remain available.');
  tour.status = new Element('p', { 'data-tour-status': '', 'aria-live': 'polite' });
  tour.root.append(tour.scene, tour.controls, ...Object.values(tour.panels), tour.toggle, tour.note, tour.status);
  return tour;
}

function journeyFixture() {
  const journey = { root: root('data-ipw-lifecycle'), steps: {}, panels: {} };
  journey.controls = [new Element('div', { 'data-lifecycle-controls': '', hidden: '' }), new Element('div', { 'data-lifecycle-controls': '', hidden: '' })];
  for (const [key, name] of Object.entries(stageLabels)) {
    journey.steps[key] = button({ 'data-lifecycle-step': key, 'data-label': name }, name);
    journey.panels[key] = new Element('article', { 'data-lifecycle-panel': key, id: 'journey-' + key }, 'Authored ' + name + ' boundary.');
    journey.controls[0].append(journey.steps[key]);
  }
  journey.previous = button({ 'data-lifecycle-prev': '' }, 'Previous stage');
  journey.next = button({ 'data-lifecycle-next': '' }, 'Next stage');
  journey.count = new Element('label', { 'data-lifecycle-count': '' }, 'Selected stage 1 of 6');
  journey.range = new Element('input', { 'data-lifecycle-range': '', type: 'range', min: '0', max: '5', step: '1', value: '0' });
  journey.status = new Element('p', { 'data-lifecycle-status': '', 'aria-live': 'polite' });
  journey.controls[1].append(journey.previous, journey.count, journey.range, journey.next);
  journey.root.append(journey.controls[0], ...Object.values(journey.panels), journey.controls[1], journey.status);
  return journey;
}

function fixture() {
  const win = new Window();
  const doc = new Document();
  const tour = tourFixture();
  const journey = journeyFixture();
  doc.append(tour.root, journey.root);
  return { win, doc, tour, journey, api: createIPWExperience(win, doc) };
}

function depthArtFixture(tour, cached = false) {
  const paths = { original: '/assets/ipw-drive-thru-hero.webp', backplate: '/assets/ipw-hero-depth-backplate.webp' };
  const result = { sources: {}, originals: [], layers: {}, lights: {} };
  result.art = new Element('svg', { 'data-tour-depth-art': '', 'aria-hidden': 'true', focusable: 'false', hidden: '' });
  result.art.style.setProperty('display', 'none');
  result.backplate = new Element('image', { 'data-depth-backplate': '', 'data-src': paths.backplate });
  result.art.append(result.backplate);
  for (const key of ['back', 'mid', 'front']) {
    const group = new Element('g', { 'data-depth-layer': key });
    const image = new Element('image', { 'data-depth-original': '', 'data-src': paths.original });
    group.append(image);
    result.art.append(group);
    result.layers[key] = group;
    result.originals.push(image);
  }
  for (const key of Object.keys(productLabels)) {
    result.lights[key] = new Element('g', { 'data-tour-light': key });
    result.layers.mid.append(result.lights[key]);
  }
  result.sweep = new Element('path', { 'data-tour-sweep': '' });
  result.layers.mid.append(result.sweep);
  for (const [key, value] of Object.entries(paths)) {
    const source = new Element('img', { 'data-depth-source': key, 'data-src': value, alt: '', hidden: '' });
    source.complete = cached;
    source.naturalWidth = cached ? 1672 : 0;
    source.naturalHeight = cached ? 941 : 0;
    source.requests = [];
    source.setAttribute = function (name, content) {
      if (name === 'src') {
        assert(source.listeners.has('load') && source.listeners.has('error'), 'Listeners must exist before the asset URL is assigned.');
        source.requests.push(content);
      }
      Element.prototype.setAttribute.call(this, name, content);
    };
    source.finish = function (width = 1672, height = 941) {
      this.complete = true;
      this.naturalWidth = width;
      this.naturalHeight = height;
      this.emit('load');
    };
    result.sources[key] = source;
    tour.plane.append(source);
  }
  tour.plane.append(result.art);
  return result;
}

function readyArt(state) {
  const art = depthArtFixture(state.tour, true);
  state.api.init();
  assert.equal(state.tour.root.getAttribute('data-depth-ready'), 'true');
  return art;
}

function staticTour(tour) {
  assert.equal(tour.root.getAttribute('data-enhanced'), null);
  assert(tour.controls.hidden);
  assert(tour.toggle.hidden);
  assert(Object.values(tour.hotspots).every(item => item.hidden));
  assert(Object.values(tour.panels).every(item => !item.hidden));
  assert.equal(tour.status.textWrites, 0);
}

function staticJourney(journey) {
  assert.equal(journey.root.getAttribute('data-enhanced'), null);
  assert(journey.controls.every(item => item.hidden));
  assert(Object.values(journey.panels).every(item => !item.hidden));
  assert.equal(journey.status.textWrites, 0);
}

function assertSelected(panels, controls, selected) {
  for (const key of Object.keys(panels)) {
    const active = key === selected;
    assert.equal(panels[key].hidden, !active, key + ' visibility');
    assert.equal(panels[key].getAttribute('data-active'), String(active));
    for (const group of controls) {
      assert.equal(group[key].getAttribute('aria-pressed'), String(active), key + ' pressed state');
      assert.equal(group[key].getAttribute('aria-controls'), panels[key].getAttribute('id'));
    }
  }
}

function pointer(tour, x = 1010, y = 520, pointerType = 'mouse') {
  tour.scene.emit('pointermove', { clientX: x, clientY: y, pointerType });
}

function flat(tour, win) {
  assert.equal(tour.plane.style.getPropertyValue('--tour-rx'), '0deg');
  assert.equal(tour.plane.style.getPropertyValue('--tour-ry'), '0deg');
  assert.equal(tour.plane.style.getPropertyValue('--tour-shift-x'), '0');
  assert.equal(tour.plane.style.getPropertyValue('--tour-shift-y'), '0');
  assert.equal(tour.root.getAttribute('data-depth-pose'), null);
  assert.equal(win.frames.size, 0);
}

test('static content is complete before enhancement; initial selections do not announce or animate', () => {
  const { api, tour, journey, win } = fixture();
  staticTour(tour);
  staticJourney(journey);
  const copy = [...Object.values(tour.panels), ...Object.values(journey.panels)].map(panel => panel.textContent);
  assert.deepEqual(api.init(), { tours: 1, lifecycles: 1 });
  assertSelected(tour.panels, [tour.choices, tour.hotspots], 'storefront');
  assertSelected(journey.panels, [journey.steps], 'request');
  assert(!tour.controls.hidden);
  assert(Object.values(tour.hotspots).every(item => !item.hidden));
  assert(journey.controls.every(item => !item.hidden));
  assert.equal(tour.status.textWrites, 0);
  assert.equal(journey.status.textWrites, 0);
  assert.equal(tour.root.getAttribute('data-interacted'), null);
  assert.equal(journey.root.getAttribute('data-interacted'), null);
  assert.equal(tour.root.getAttribute('data-depth'), 'on');
  assert.equal(win.frameRequests, 0);
  flat(tour, win);
  assert.deepEqual([...Object.values(tour.panels), ...Object.values(journey.panels)].map(panel => panel.textContent), copy);
});

test('tour buttons and hotspots select the same panels and announce only real user changes', () => {
  const { api, tour } = fixture();
  api.init();
  tour.choices.storefront.emit('click', { detail: 0 });
  assert.equal(tour.status.textWrites, 0);
  for (const [key, name] of Object.entries(productLabels).slice(1)) {
    tour.hotspots[key].emit('click');
    assertSelected(tour.panels, [tour.choices, tour.hotspots], key);
    assert.equal(tour.status.textContent, 'Showing ' + name + '.');
    assert.equal(tour.hotspots[key].getAttribute('data-active'), 'true');
    const writes = tour.status.textWrites;
    tour.choices[key].emit('click', { detail: 0 });
    assert.equal(tour.status.textWrites, writes, 'Keyboard activation of the selected button does not repeat a live announcement.');
  }
  tour.choices.storefront.emit('click');
  assertSelected(tour.panels, [tour.choices, tour.hotspots], 'storefront');
  assert.equal(tour.root.getAttribute('data-interacted'), 'true');
});

test('Escape from any focused marker dismisses all labels without changing focus, selection or depth', () => {
  for (const key of Object.keys(productLabels)) {
    const { api, tour, journey, doc, win } = fixture();
    api.init();
    tour.choices.guard.emit('click');
    journey.steps.operate.emit('click');
    doc.activeElement = tour.hotspots[key];
    tour.hotspots[key].emit('focus');
    const hoveredKey = key === 'forge' ? 'assurance' : 'forge';
    tour.hotspots[hoveredKey].emit('pointerenter');
    pointer(tour);
    win.flushFrame();
    pointer(tour, 10, 20);
    const pendingFrames = [...win.frames.keys()];
    const announcements = [tour.status.textWrites, journey.status.textWrites];
    const rotations = ['--tour-rx', '--tour-ry'].map(name => tour.plane.style.getPropertyValue(name));
    doc.emit('keydown', { key: 'Escape', target: tour.hotspots[key] });
    for (const hotspot of Object.values(tour.hotspots)) assert.equal(hotspot.getAttribute('data-label-dismissed'), 'true');
    assert.equal(doc.activeElement, tour.hotspots[key], key + ': Escape must leave focus on the marker.');
    assertSelected(tour.panels, [tour.choices, tour.hotspots], 'guard');
    assertSelected(journey.panels, [journey.steps], 'operate');
    assert.deepEqual([tour.status.textWrites, journey.status.textWrites], announcements);
    assert.equal(tour.root.getAttribute('data-depth'), 'on');
    assert.equal(tour.toggle.getAttribute('aria-pressed'), 'true');
    assert.equal(tour.note.textContent, 'Owner-authored active note.');
    assert.deepEqual(['--tour-rx', '--tour-ry'].map(name => tour.plane.style.getPropertyValue(name)), rotations);
    assert.deepEqual([...win.frames.keys()], pendingFrames, 'Dismissal must not cancel or schedule depth frames.');
    assert.equal(win.frameCancellations, 0);
  }
});

test('document Escape dismisses hover-only labels with focus elsewhere and does not consume the event', () => {
  for (const focusTarget of ['a', 'body']) {
    const { api, tour, win, doc } = fixture();
    api.init();
    const outside = new Element(focusTarget, focusTarget === 'a' ? { href: '/about/' } : {}, 'Outside the tour');
    doc.append(outside);
    doc.activeElement = outside;
    tour.choices.guard.emit('click');
    tour.hotspots.forge.emit('pointerenter');
    pointer(tour);
    win.flushFrame();
    pointer(tour, 10, 20);
    const pendingFrames = [...win.frames.keys()];
    const rotations = ['--tour-rx', '--tour-ry'].map(name => tour.plane.style.getPropertyValue(name));
    const announcements = tour.status.textWrites;
    assert.deepEqual(api.init(), { tours: 0, lifecycles: 0 });
    assert.deepEqual(createIPWExperience(win, doc).init(), { tours: 0, lifecycles: 0 });
    assert.equal(doc.listeners.get('keydown').length, 1, 'Reinitialization must not duplicate the document listener.');
    assert(Object.values(tour.hotspots).every(hotspot => !hotspot.listeners.has('keydown')), 'Escape uses one shared document listener.');
    const event = doc.emit('keydown', {
      key: 'Escape', target: outside, defaultPrevented: false, cancelBubble: false,
      preventDefault() { this.defaultPrevented = true; },
      stopPropagation() { this.cancelBubble = true; }
    });
    assert.equal(event.defaultPrevented, false);
    assert.equal(event.cancelBubble, false);
    assert(Object.values(tour.hotspots).every(hotspot => hotspot.getAttribute('data-label-dismissed') === 'true'));
    assert.equal(doc.activeElement, outside);
    assertSelected(tour.panels, [tour.choices, tour.hotspots], 'guard');
    assert.equal(tour.status.textWrites, announcements);
    assert.equal(tour.root.getAttribute('data-depth'), 'on');
    assert.equal(tour.toggle.getAttribute('aria-pressed'), 'true');
    assert.deepEqual(['--tour-rx', '--tour-ry'].map(name => tour.plane.style.getPropertyValue(name)), rotations);
    assert.deepEqual([...win.frames.keys()], pendingFrames);
    assert.equal(win.frameCancellations, 0);
  }
});

test('fresh entry, focus and explicit product activation restore only the relevant marker label', () => {
  for (const mode of ['pointerenter', 'focus', 'hotspot activation', 'product activation']) {
    for (const key of Object.keys(productLabels)) {
      const { api, tour, doc } = fixture();
      api.init();
      // Activation of an already-selected product must still restore its label.
      tour.choices[key].emit('click');
      doc.activeElement = tour.hotspots[key];
      doc.emit('keydown', { key: 'Escape', target: tour.hotspots[key] });
      const announcements = tour.status.textWrites;
      if (mode === 'hotspot activation') tour.hotspots[key].emit('click');
      else if (mode === 'product activation') tour.choices[key].emit('click', { detail: 0 });
      else tour.hotspots[key].emit(mode);
      for (const [otherKey, hotspot] of Object.entries(tour.hotspots)) {
        assert.equal(hotspot.getAttribute('data-label-dismissed'), otherKey === key ? null : 'true', mode + ': ' + otherKey);
      }
      assertSelected(tour.panels, [tour.choices, tour.hotspots], key);
      assert.equal(tour.status.textWrites, announcements, 'Restoring an existing selection must not repeat its announcement.');
      assert.equal(tour.root.getAttribute('data-depth'), 'on');
    }
  }
  for (const group of ['hotspots', 'choices']) {
    const { api, tour, doc } = fixture();
    api.init();
    doc.emit('keydown', { key: 'Escape', target: tour.hotspots.storefront });
    tour[group].guard.emit('click');
    assert.equal(tour.hotspots.guard.getAttribute('data-label-dismissed'), null);
    assert.equal(tour.hotspots.storefront.getAttribute('data-label-dismissed'), 'true');
    assertSelected(tour.panels, [tour.choices, tour.hotspots], 'guard');
    assert.equal(tour.status.textContent, 'Showing IaaP Guard.');
  }
});

test('unrelated keys do not dismiss labels and pointer movement does not restore dismissed labels', () => {
  const { api, tour, win, doc } = fixture();
  api.init();
  doc.activeElement = tour.hotspots.guard;
  for (const key of ['ArrowLeft', 'ArrowRight', 'Shift', 'Alt']) doc.emit('keydown', { key, target: tour.hotspots.guard });
  assert(Object.values(tour.hotspots).every(hotspot => hotspot.getAttribute('data-label-dismissed') === null));
  doc.emit('keydown', { key: 'Escape', target: tour.hotspots.guard });
  for (const key of ['ArrowLeft', 'ArrowRight', 'Shift', 'Alt']) doc.emit('keydown', { key, target: tour.hotspots.guard });
  tour.hotspots.guard.emit('pointermove', { clientX: 200, clientY: 200, pointerType: 'mouse' });
  pointer(tour);
  win.flushFrame();
  assert(Object.values(tour.hotspots).every(hotspot => hotspot.getAttribute('data-label-dismissed') === 'true'));
  assert.equal(tour.plane.style.getPropertyValue('--tour-ry'), '2deg', 'Depth remains usable while labels are dismissed.');
  assertSelected(tour.panels, [tour.choices, tour.hotspots], 'storefront');
  assert.equal(tour.status.textWrites, 0);
  assert.equal(doc.activeElement, tour.hotspots.guard);
});

test('initialization is idempotent across repeat calls and duplicate script instances', () => {
  const { api, tour, journey, win, doc } = fixture();
  api.init();
  tour.choices.guard.emit('click');
  journey.steps.operate.emit('click');
  assert.deepEqual(api.init(), { tours: 0, lifecycles: 0 });
  assert.deepEqual(createIPWExperience(win, doc).init(), { tours: 0, lifecycles: 0 });
  assertSelected(tour.panels, [tour.choices, tour.hotspots], 'guard');
  assertSelected(journey.panels, [journey.steps], 'operate');
  assert.equal(tour.choices.guard.listeners.get('click').length, 1);
  assert.equal(tour.toggle.listeners.get('click').length, 1);
  assert.equal(journey.next.listeners.get('click').length, 1);
  assert.equal(tour.status.textWrites, 1);
  assert.equal(journey.status.textWrites, 1);
});

test('invalid tour contracts retain static content without blocking the lifecycle', async t => {
  const mutations = {
    'missing CSS sentinel': ({ tour }) => tour.root.style.setProperty('--ipw-experience-ready', ''),
    'unready CSS sentinel': ({ tour }) => tour.root.style.setProperty('--ipw-experience-ready', '0'),
    'missing choice': ({ tour }) => tour.choices.guard.remove(),
    'unknown choice': ({ tour }) => tour.choices.guard.setAttribute('data-tour-choice', 'unknown'),
    'duplicate choice': ({ tour }) => tour.choices.guard.setAttribute('data-tour-choice', 'forge'),
    'missing panel': ({ tour }) => tour.panels.guard.remove(),
    'duplicate panel key': ({ tour }) => tour.panels.guard.setAttribute('data-tour-panel', 'forge'),
    'missing panel ID': ({ tour }) => tour.panels.guard.removeAttribute('id'),
    'invalid panel ID': ({ tour }) => tour.panels.guard.setAttribute('id', 'not an id'),
    'duplicate panel ID': ({ tour }) => tour.panels.guard.setAttribute('id', 'tour-forge'),
    'external duplicate ID': ({ tour, doc }) => doc.append(new Element('aside', { id: tour.panels.guard.getAttribute('id') })),
    'missing hotspot': ({ tour }) => tour.hotspots.guard.remove(),
    'unknown hotspot': ({ tour }) => tour.hotspots.guard.setAttribute('data-tour-hotspot', 'unknown'),
    'submitting button': ({ tour }) => tour.choices.guard.setAttribute('type', 'submit'),
    'choice outside hidden controls': ({ tour }) => tour.root.append(tour.choices.guard),
    'hotspot outside scene': ({ tour }) => tour.root.append(tour.hotspots.guard),
    'plane outside scene': ({ tour }) => tour.root.append(tour.plane),
    'missing live region': ({ tour }) => tour.status.remove(),
    'component style error': ({ tour }) => { tour.root.styleFailure = true; }
  };
  for (const [name, mutate] of Object.entries(mutations)) await t.test(name, () => {
    const state = fixture();
    mutate(state);
    assert.deepEqual(state.api.init(), { tours: 0, lifecycles: 1 });
    staticTour(state.tour);
    assert.equal(state.journey.root.getAttribute('data-enhanced'), 'true');
  });
});

test('eligible desktop depth starts on, coalesces pointer events, clamps tilt and never loops', () => {
  const { api, tour, win } = fixture();
  api.init();
  assert(!tour.toggle.hidden);
  assert(!tour.toggle.disabled);
  assert.equal(tour.root.getAttribute('data-depth'), 'on');
  assert.equal(win.frameRequests, 0, 'Default depth must not schedule motion without a pointer event.');
  flat(tour, win);
  assert.equal(tour.toggle.textContent, 'Interactive depth');
  assert.equal(tour.toggle.getAttribute('aria-pressed'), 'true');
  assert.equal(tour.note.textContent, 'Owner-authored active note.');
  pointer(tour, 10, 20);
  pointer(tour, 510, 270);
  pointer(tour, 5010, 2520);
  assert.equal(win.frameRequests, 1, 'Several pointer events should share one pending animation frame.');
  win.flushFrame();
  assert.equal(tour.plane.style.getPropertyValue('--tour-rx'), '-2deg');
  assert.equal(tour.plane.style.getPropertyValue('--tour-ry'), '2deg');
  assert.equal(win.frames.size, 0, 'A frame must not schedule its successor.');
  win.flushFrame();
  assert.equal(win.frameRequests, 1);
  pointer(tour, -5010, -2520);
  win.flushFrame();
  assert.equal(tour.plane.style.getPropertyValue('--tour-rx'), '2deg');
  assert.equal(tour.plane.style.getPropertyValue('--tour-ry'), '-2deg');
  tour.toggle.emit('click');
  flat(tour, win);
  assert.equal(tour.root.getAttribute('data-depth'), 'off');
  assert.equal(tour.toggle.getAttribute('aria-pressed'), 'false');
});

test('manual off survives product choices, lifecycle controls, page events and repeated initialization', () => {
  const { api, tour, journey, win, doc } = fixture();
  api.init();
  pointer(tour);
  win.flushFrame();
  pointer(tour, 10, 20);
  tour.toggle.emit('click');
  assert.equal(win.frameCancellations, 1);
  flat(tour, win);
  assert.equal(tour.root.getAttribute('data-depth'), 'off');
  assert.equal(tour.toggle.getAttribute('aria-pressed'), 'false');
  assert.equal(tour.note.textContent, 'Owner-authored ready note.');
  const requests = win.frameRequests;
  tour.choices.guard.emit('click');
  tour.hotspots.forge.emit('click');
  journey.steps.operate.emit('click');
  pointer(tour);
  tour.scene.emit('pointerleave');
  tour.scene.emit('focusout', { relatedTarget: tour.choices.guard });
  win.emit('blur');
  doc.hidden = true;
  doc.emit('visibilitychange');
  doc.hidden = false;
  doc.emit('visibilitychange');
  win.finePointer.set(false);
  win.finePointer.set(true);
  assert.deepEqual(api.init(), { tours: 0, lifecycles: 0 });
  assert.deepEqual(createIPWExperience(win, doc).init(), { tours: 0, lifecycles: 0 });
  pointer(tour);
  win.flushFrame();
  flat(tour, win);
  assert.equal(win.frameRequests, requests, 'Unrelated interactions must not restore disabled depth.');
  assert.equal(tour.root.getAttribute('data-depth'), 'off');
  assert.equal(tour.toggle.getAttribute('aria-pressed'), 'false');
  assertSelected(tour.panels, [tour.choices, tour.hotspots], 'forge');
  assertSelected(journey.panels, [journey.steps], 'operate');
  tour.toggle.emit('click');
  pointer(tour);
  assert.equal(tour.root.getAttribute('data-depth'), 'on');
  assert.equal(win.frames.size, 1, 'The user can explicitly turn depth back on.');
});

test('layer offsets share the bounded pointer frame and reset with the original tilt', () => {
  const { api, tour, win } = fixture();
  api.init();
  for (const [x, y, sx, sy] of [[510, 270, '0', '0'], [10, 20, '-1', '-1'], [1010, 520, '1', '1'],
    [-300, 9000, '-1', '1'], [260, 395, '-0.5', '0.5']]) {
    pointer(tour, x, y);
    assert.equal(win.frames.size, 1);
    win.flushFrame();
    assert.equal(tour.plane.style.getPropertyValue('--tour-shift-x'), sx);
    assert.equal(tour.plane.style.getPropertyValue('--tour-shift-y'), sy);
    assert.equal(tour.root.getAttribute('data-depth-pose'), null, 'An unready SVG must not replace the original raster.');
    assert.equal(win.frames.size, 0, 'Layer movement must not create an animation loop.');
  }
  tour.scene.emit('pointerleave');
  flat(tour, win);
});

test('layer assets load once through native images and both are required before showing the SVG', () => {
  const state = fixture();
  const { api, tour, win } = state;
  const art = depthArtFixture(tour);
  api.init();
  assert.equal(tour.root.getAttribute('data-tour-selected'), 'storefront');
  assert.equal(tour.root.getAttribute('data-depth-ready'), null);
  assert.equal(art.art.getAttribute('hidden'), '');
  assert(Object.values(art.sources).every(source => source.requests.length === 1));
  assert(art.originals.every(image => image.getAttribute('href') === null));
  art.sources.backplate.finish();
  assert.equal(tour.root.getAttribute('data-depth-ready'), null);
  pointer(tour);
  win.flushFrame();
  pointer(tour, 10, 20);
  tour.choices.guard.emit('click', { timeStamp: 10 });
  assert.equal(tour.root.getAttribute('data-tour-sweep-state'), null);
  art.sources.original.finish();
  assert.equal(tour.root.getAttribute('data-depth-ready'), 'true');
  assert.equal(art.art.getAttribute('hidden'), null);
  assert.equal(art.art.style.getPropertyValue('display'), '');
  assert(art.originals.every(image => image.getAttribute('href') === '/assets/ipw-drive-thru-hero.webp'));
  assert.equal(art.backplate.getAttribute('href'), '/assets/ipw-hero-depth-backplate.webp');
  flat(tour, win);
  assert.equal(tour.root.getAttribute('data-tour-selected'), 'guard');
  assert.equal(tour.root.getAttribute('data-tour-sweep-state'), null, 'Late readiness must not replay an earlier selection.');
  pointer(tour);
  win.flushFrame();
  assert.equal(tour.plane.style.getPropertyValue('--tour-shift-x'), '1');
  tour.toggle.emit('click');
  tour.toggle.emit('click');
  assert.deepEqual(api.init(), { tours: 0, lifecycles: 0 });
  assert.deepEqual(createIPWExperience(win, state.doc).init(), { tours: 0, lifecycles: 0 });
  for (const source of Object.values(art.sources)) {
    assert.equal(source.requests.length, 1);
    assert.equal(source.listeners.get('error').length, 1);
  }
  assert.equal(art.sweep.listeners.has('animationend'), false);
});

test('cached images are accepted without a second load event and initialization never sweeps', () => {
  const state = fixture();
  const art = readyArt(state);
  assert.equal(art.art.getAttribute('hidden'), null);
  assert(Object.values(art.sources).every(source => source.requests.length === 1));
  assert.equal(state.tour.root.getAttribute('data-tour-sweep-state'), null);
  flat(state.tour, state.win);
  assert.equal(state.win.frameRequests, 0);
});

test('shifted artwork appears only in a ready non-neutral frame and immediately resets to the original raster', () => {
  const state = fixture();
  const art = readyArt(state);
  const { tour, win } = state;
  pointer(tour);
  assert.equal(tour.root.getAttribute('data-depth-pose'), null, 'Queued input alone must not expose the layers.');
  win.flushFrame();
  assert.equal(tour.root.getAttribute('data-depth-pose'), 'shifted');
  pointer(tour, 510, 270);
  assert.equal(tour.root.getAttribute('data-depth-pose'), 'shifted');
  win.flushFrame();
  flat(tour, win);
  pointer(tour, 510.1, 270.05);
  win.flushFrame();
  flat(tour, win); // Offsets rounding to zero do not reveal edge seams.
  pointer(tour, 510, 520);
  win.flushFrame();
  assert.equal(tour.root.getAttribute('data-depth-pose'), 'shifted', 'A nonzero vertical offset is sufficient.');
  tour.toggle.emit('click');
  flat(tour, win);
  pointer(tour);
  assert.equal(win.frames.size, 0);
  assert.equal(tour.root.getAttribute('data-depth-pose'), null);
  tour.toggle.emit('click');
  pointer(tour);
  win.flushFrame();
  assert.equal(tour.root.getAttribute('data-depth-pose'), 'shifted');
  art.sources.backplate.emit('error');
  flat(tour, win);
  assert.equal(tour.root.getAttribute('data-depth-ready'), null);
  pointer(tour);
  win.flushFrame();
  assert.equal(tour.root.getAttribute('data-depth-pose'), null, 'A failed layer source cannot return to shifted artwork.');
});

test('both raster sources require the exact authored dimensions on cached and asynchronous loads', () => {
  for (const key of ['original', 'backplate']) {
    for (const cached of [false, true]) {
      for (const [width, height] of [[1664, 941], [1672, 944]]) {
        const state = fixture();
        const art = depthArtFixture(state.tour, cached);
        if (cached) {
          art.sources[key].naturalWidth = width;
          art.sources[key].naturalHeight = height;
        }
        state.api.init();
        if (!cached) art.sources[key].finish(width, height);
        for (const source of Object.values(art.sources)) source.finish();
        assert.equal(state.tour.root.getAttribute('data-depth-ready'), null, key + ': incorrect dimensions must not become ready.');
        assert.equal(state.tour.root.getAttribute('data-depth-pose'), null);
        assert.equal(art.art.getAttribute('hidden'), '');
        assert(art.originals.every(image => image.getAttribute('href') === null));
        state.tour.choices.guard.emit('click');
        assertSelected(state.tour.panels, [state.tour.choices, state.tour.hotspots], 'guard');
      }
    }
  }
});

test('optional image decoding must finish successfully before layers become ready', async () => {
  const state = fixture();
  const art = depthArtFixture(state.tour, true);
  let decodeOriginal, decodeBackplate;
  art.sources.original.decode = () => new Promise(resolve => { decodeOriginal = resolve; });
  art.sources.backplate.decode = () => new Promise(resolve => { decodeBackplate = resolve; });
  state.api.init();
  assert.equal(state.tour.root.getAttribute('data-depth-ready'), null);
  decodeOriginal();
  await Promise.resolve();
  assert.equal(state.tour.root.getAttribute('data-depth-ready'), null);
  state.tour.toggle.emit('click');
  decodeBackplate();
  await Promise.resolve();
  assert.equal(state.tour.root.getAttribute('data-depth-ready'), 'true');
  assert.equal(state.tour.root.getAttribute('data-depth'), 'off', 'Late success cannot re-enable motion.');
  assert.equal(state.tour.root.getAttribute('data-tour-sweep-state'), null);
  flat(state.tour, state.win);
});

test('failed image loads and decodes keep the original tour and lifecycle usable', async t => {
  for (const mode of ['original error', 'backplate error', 'zero width', 'zero height', 'decode reject', 'decode throw', 'source changed']) {
    await t.test(mode, async () => {
      const state = fixture();
      const art = depthArtFixture(state.tour, mode.startsWith('decode'));
      if (mode === 'decode reject') art.sources.original.decode = () => Promise.reject(new Error('Invalid raster'));
      if (mode === 'decode throw') art.sources.original.decode = () => { throw new Error('Decode unavailable'); };
      state.api.init();
      if (mode.endsWith(' error')) art.sources[mode.split(' ')[0]].emit('error');
      else if (mode === 'zero width') art.sources.original.finish(0, 941);
      else if (mode === 'zero height') art.sources.original.finish(1672, 0);
      else if (mode === 'source changed') {
        Element.prototype.setAttribute.call(art.sources.original, 'src', '/other.webp');
        art.sources.original.finish();
      }
      await Promise.resolve();
      art.sources.original.finish();
      art.sources.backplate.finish();
      await Promise.resolve();
      assert.equal(state.tour.root.getAttribute('data-depth-ready'), null);
      assert.equal(art.art.getAttribute('hidden'), '');
      assert.equal(art.art.style.getPropertyValue('display'), 'none');
      state.tour.choices.guard.emit('click', { timeStamp: 10 });
      state.journey.steps.prove.emit('click');
      assertSelected(state.tour.panels, [state.tour.choices, state.tour.hotspots], 'guard');
      assertSelected(state.journey.panels, [state.journey.steps], 'prove');
      assert.equal(state.tour.root.getAttribute('data-tour-sweep-state'), null);
      assert(art.originals.every(image => image.getAttribute('href') === null));
      assert.equal(art.backplate.getAttribute('href'), null);
      state.tour.toggle.emit('click');
      state.tour.toggle.emit('click');
      assert(Object.values(art.sources).every(source => source.requests.length <= 1), 'Failure must not start a retry loop.');
    });
  }
});

test('late decode success after another source fails cannot reveal optional artwork', async () => {
  const state = fixture();
  const art = depthArtFixture(state.tour, true);
  let resolveOriginal;
  art.sources.original.decode = () => new Promise(resolve => { resolveOriginal = resolve; });
  art.sources.backplate.decode = () => Promise.reject(new Error('Backplate failed'));
  state.api.init();
  await Promise.resolve();
  resolveOriginal();
  await Promise.resolve();
  assert.equal(state.tour.root.getAttribute('data-depth-ready'), null);
  assert.equal(art.art.getAttribute('hidden'), '');
  flat(state.tour, state.win);
});

test('ineligible or background pages do not load optional assets until explicitly eligible and enabled', async t => {
  for (const mode of ['reduced', 'coarse', 'unobservable', 'missing frames', 'hidden']) await t.test(mode, () => {
    const state = fixture();
    const art = depthArtFixture(state.tour);
    if (mode === 'reduced') state.win.reduced.matches = true;
    if (mode === 'coarse') state.win.finePointer.matches = false;
    if (mode === 'unobservable') { state.win.reduced.addEventListener = undefined; state.win.reduced.addListener = undefined; }
    if (mode === 'missing frames') state.win.requestAnimationFrame = undefined;
    if (mode === 'hidden') state.doc.hidden = true;
    state.api.init();
    state.tour.choices.guard.emit('click', { timeStamp: 5 });
    assert(Object.values(art.sources).every(source => source.requests.length === 0));
    assert.equal(state.tour.root.getAttribute('data-depth-ready'), null);
    if (mode === 'reduced' || mode === 'coarse') {
      state.win[mode === 'reduced' ? 'reduced' : 'finePointer'].set(mode === 'coarse');
      assert(Object.values(art.sources).every(source => source.requests.length === 0));
      state.tour.toggle.emit('click');
      assert(Object.values(art.sources).every(source => source.requests.length === 1));
    }
    if (mode === 'hidden') {
      state.doc.hidden = false;
      state.doc.emit('visibilitychange');
      assert(Object.values(art.sources).every(source => source.requests.length === 1));
      assert.equal(state.tour.root.getAttribute('data-tour-sweep-state'), null);
    }
  });
});

test('invalid optional layer contracts cause no asset loading and never block selection', async t => {
  const cases = {
    'missing source': art => art.sources.original.remove(),
    'duplicate source': (art, state) => state.tour.plane.append(new Element('img', { 'data-depth-source': 'original' })),
    'external asset URL': art => art.sources.original.setAttribute('data-src', 'https://example.com/art.webp'),
    'asset query alias': art => art.sources.backplate.setAttribute('data-src', '/assets/ipw-hero-depth-backplate.webp?v=1'),
    'image source set': art => art.sources.original.setAttribute('srcset', '/other.webp 2x'),
    'mismatched SVG source': art => art.originals[0].setAttribute('data-src', '/other.webp'),
    'preloaded SVG href': art => art.originals[0].setAttribute('href', '/assets/ipw-drive-thru-hero.webp'),
    'SVG xlink alias': art => art.backplate.setAttribute('xlink:href', '/other.webp'),
    'missing layer': art => art.layers.front.remove(),
    'duplicate layer key': art => art.layers.front.setAttribute('data-depth-layer', 'mid'),
    'missing station light': art => art.lights.guard.remove(),
    'missing sweep': art => art.sweep.remove(),
    'art outside plane': (art, state) => state.tour.root.append(art.art),
    'source outside plane': (art, state) => state.tour.root.append(art.sources.original),
    'decorative contract missing': art => art.art.removeAttribute('aria-hidden')
  };
  for (const [name, mutate] of Object.entries(cases)) await t.test(name, () => {
    const state = fixture();
    const art = depthArtFixture(state.tour);
    mutate(art, state);
    state.api.init();
    assert(Object.values(art.sources).every(source => source.requests.length === 0));
    assert.equal(state.tour.root.getAttribute('data-depth-ready'), null);
    state.tour.hotspots.assurance.emit('click', { timeStamp: 8 });
    assertSelected(state.tour.panels, [state.tour.choices, state.tour.hotspots], 'assurance');
    assert.equal(state.tour.root.getAttribute('data-tour-selected'), 'assurance');
    assert.equal(state.tour.root.getAttribute('data-tour-sweep-state'), null);
  });
});

test('selection sweep phases alternate without completion events changing selection or newer effects', () => {
  const state = fixture();
  const art = readyArt(state);
  const select = (key, timeStamp) => state.tour.choices[key].emit('click', { timeStamp });
  select('guard', 100);
  assert.equal(state.tour.root.getAttribute('data-tour-sweep-state'), 'a');
  assert.equal(state.tour.root.getAttribute('data-tour-selected'), 'guard');
  assert.equal(state.win.frames.size, 0, 'Selection uses a finite CSS animation, not a JavaScript loop.');
  select('console', 200);
  assert.equal(state.tour.root.getAttribute('data-tour-sweep-state'), 'b');
  art.sweep.emit('animationend', { animationName: 'ipw-tour-lane-a', timeStamp: 1200, elapsedTime: 1.1 });
  assert.equal(state.tour.root.getAttribute('data-tour-sweep-state'), 'b');
  select('assurance', 1099);
  assert.equal(state.tour.root.getAttribute('data-tour-sweep-state'), 'a');
  art.sweep.emit('animationend', { animationName: 'ipw-tour-lane-a', timeStamp: 1200, elapsedTime: 1.1 });
  assert.equal(state.tour.root.getAttribute('data-tour-sweep-state'), 'a', 'Old A completion must not cancel the newer A.');
  art.sweep.emit('animationcancel', { animationName: 'ipw-tour-lane-b', timeStamp: 1200, elapsedTime: 1 });
  art.sweep.emit('animationend', { animationName: 'other-animation', timeStamp: 2200, elapsedTime: 1 });
  art.sweep.emit('animationend', { target: art.lights.guard, animationName: 'ipw-tour-lane-a', timeStamp: 2200, elapsedTime: 1.1 });
  assert.equal(state.tour.root.getAttribute('data-tour-sweep-state'), 'a');
  const announcements = state.tour.status.textWrites;
  select('assurance', 2200);
  assert.equal(state.tour.root.getAttribute('data-tour-sweep-state'), 'a');
  assert.equal(state.tour.status.textWrites, announcements, 'Repeated activation keeps the existing announcement behavior.');
  art.sweep.emit('animationend', { animationName: 'ipw-tour-lane-a', timeStamp: 2200, elapsedTime: 1.1 });
  assert.equal(state.tour.root.getAttribute('data-tour-sweep-state'), 'a', 'CSS owns finite completion; its phase is not application state.');
  assert.equal(art.sweep.listeners.has('animationend'), false);
  assert.equal(art.sweep.listeners.has('animationcancel'), false);
  assert.equal(state.tour.root.getAttribute('data-tour-selected'), 'assurance');
});

test('all motion reset boundaries cancel a sweep while retaining the selected station', async t => {
  const cases = {
    'off switch': state => state.tour.toggle.emit('click'),
    'pointer leave': state => state.tour.scene.emit('pointerleave'),
    'pointer cancel': state => state.tour.scene.emit('pointercancel'),
    'focus exit': state => state.tour.scene.emit('focusout', { relatedTarget: state.tour.choices.guard }),
    'window blur': state => state.win.emit('blur'),
    'page hidden': state => { state.doc.hidden = true; state.doc.emit('visibilitychange'); },
    'reduced motion': state => state.win.reduced.set(true),
    'coarse pointer': state => state.win.finePointer.set(false)
  };
  for (const [name, cancel] of Object.entries(cases)) await t.test(name, () => {
    const state = fixture();
    const art = readyArt(state);
    state.tour.choices.guard.emit('click', { timeStamp: 100 });
    pointer(state.tour);
    state.win.flushFrame();
    assert.equal(state.tour.root.getAttribute('data-depth-pose'), 'shifted');
    pointer(state.tour, 10, 20);
    assert.equal(state.tour.root.getAttribute('data-tour-sweep-state'), 'a');
    cancel(state);
    assert.equal(state.tour.root.getAttribute('data-tour-sweep-state'), null);
    assert.equal(state.tour.root.getAttribute('data-tour-selected'), 'guard');
    assert.equal(state.tour.root.getAttribute('data-depth-ready'), 'true');
    flat(state.tour, state.win);
    art.sweep.emit('animationend', { animationName: 'ipw-tour-sweep-a', timeStamp: 1200, elapsedTime: 1 });
    assert.equal(state.tour.root.getAttribute('data-tour-sweep-state'), null);
  });
});

test('off, hidden, unfocused and offscreen selection retains static highlights without a sweep', async t => {
  const cases = {
    'manual off': state => state.tour.toggle.emit('click'),
    'reduced motion': state => state.win.reduced.set(true),
    'coarse pointer': state => state.win.finePointer.set(false),
    'page hidden': state => { state.doc.hidden = true; },
    'window unfocused': state => { state.doc.focused = false; },
    'zero scene': state => { state.tour.scene.bounds.width = 0; },
    'scene above viewport': state => { state.tour.scene.bounds.top = -600; },
    'scene below viewport': state => { state.win.innerHeight = 900; state.tour.scene.bounds.top = 901; }
  };
  for (const [name, prepare] of Object.entries(cases)) await t.test(name, () => {
    const state = fixture();
    readyArt(state);
    prepare(state);
    state.tour.choices.northstar.emit('click', { timeStamp: 100 });
    assert.equal(state.tour.root.getAttribute('data-tour-selected'), 'northstar');
    assertSelected(state.tour.panels, [state.tour.choices, state.tour.hotspots], 'northstar');
    assert.equal(state.tour.root.getAttribute('data-tour-sweep-state'), null);
  });
});

test('depth does not react to touch, invalid coordinates, hidden pages, or an unfocused window', () => {
  const { api, tour, win, doc } = fixture();
  api.init();
  pointer(tour, 100, 100, 'touch');
  pointer(tour, NaN, 100);
  pointer(tour, 100, Infinity);
  doc.hidden = true;
  pointer(tour);
  doc.hidden = false;
  doc.focused = false;
  pointer(tour);
  assert.equal(win.frameRequests, 0);
  flat(tour, win);
  doc.focused = true;
  pointer(tour, 1010, 520, 'pen');
  assert.equal(win.frames.size, 1);
});

test('leave, cancellation, focus exit, blur, and page hiding cancel pending frames and reset depth', async t => {
  const resets = {
    'pointer leave': ({ tour }) => tour.scene.emit('pointerleave'),
    'pointer cancellation': ({ tour }) => tour.scene.emit('pointercancel'),
    'focus leaves scene': ({ tour }) => tour.scene.emit('focusout', { relatedTarget: tour.choices.guard }),
    'focus leaves document': ({ tour }) => tour.scene.emit('focusout', { relatedTarget: null }),
    'window blur': ({ win }) => win.emit('blur'),
    'page hidden': ({ doc }) => { doc.hidden = true; doc.emit('visibilitychange'); }
  };
  for (const [name, reset] of Object.entries(resets)) await t.test(name, () => {
    const state = fixture();
    state.api.init();
    pointer(state.tour);
    state.win.flushFrame();
    pointer(state.tour, 10, 20);
    reset(state);
    assert.equal(state.win.frameCancellations, 1);
    flat(state.tour, state.win);
    state.win.flushFrame();
    flat(state.tour, state.win);
  });
});

test('focus moves within the illustration do not cancel a pending frame', () => {
  const { api, tour, win } = fixture();
  api.init();
  pointer(tour);
  tour.scene.emit('focusout', { relatedTarget: tour.hotspots.guard });
  assert.equal(win.frames.size, 1);
  win.flushFrame();
  assert.equal(tour.plane.style.getPropertyValue('--tour-ry'), '2deg');
});

test('zero-size scenes remain flat without producing invalid CSS values', () => {
  const { api, tour, win } = fixture();
  api.init();
  tour.scene.bounds.width = 0;
  pointer(tour);
  win.flushFrame();
  flat(tour, win);
});

test('motion and pointer preferences revoke depth and require a new explicit opt-in', async t => {
  for (const preference of ['reduced', 'finePointer']) await t.test(preference, () => {
    const state = fixture();
    const { api, tour, win } = state;
    api.init();
    assert.equal(tour.root.getAttribute('data-depth'), 'on');
    pointer(tour);
    win[preference].set(preference === 'reduced');
    flat(tour, win);
    assert(tour.toggle.disabled);
    assert.equal(tour.toggle.getAttribute('aria-pressed'), 'false');
    assert.equal(tour.note.textContent, preference === 'reduced' ? 'Owner-authored reduced-motion note.' : 'Owner-authored pointer note.');
    tour.toggle.emit('click');
    assert.equal(tour.root.getAttribute('data-depth'), 'off');
    win[preference].set(preference !== 'reduced');
    assert(!tour.toggle.disabled);
    assert.equal(tour.root.getAttribute('data-depth'), 'off');
    pointer(tour);
    assert.equal(win.frames.size, 0);
    tour.toggle.emit('click');
    pointer(tour);
    assert.equal(win.frames.size, 1);
  });
});

test('initial reduced motion or a coarse pointer keeps all content usable without depth', async t => {
  for (const preference of ['reduced', 'finePointer']) await t.test(preference, () => {
    const { api, tour, journey, win } = fixture();
    win[preference].matches = preference === 'reduced';
    api.init();
    assert(tour.toggle.disabled);
    assert.equal(tour.root.getAttribute('data-depth'), 'off');
    assert.equal(tour.toggle.getAttribute('aria-pressed'), 'false');
    tour.toggle.emit('click');
    pointer(tour);
    assert.equal(win.frameRequests, 0);
    tour.choices.guard.emit('click');
    journey.steps.prove.emit('click');
    assertSelected(tour.panels, [tour.choices, tour.hotspots], 'guard');
    assertSelected(journey.panels, [journey.steps], 'prove');
    win[preference].set(preference !== 'reduced');
    assert(!tour.toggle.disabled);
    assert.equal(tour.root.getAttribute('data-depth'), 'off', 'Becoming eligible later must not automatically enable depth.');
    pointer(tour);
    assert.equal(win.frameRequests, 0);
    tour.toggle.emit('click');
    pointer(tour);
    assert.equal(win.frames.size, 1);
  });
});

test('missing optional motion APIs do not block either content controller', async t => {
  for (const apiName of ['matchMedia', 'requestAnimationFrame', 'cancelAnimationFrame']) await t.test(apiName, () => {
    const { api, tour, win } = fixture();
    win[apiName] = undefined;
    assert.deepEqual(api.init(), { tours: 1, lifecycles: 1 });
    assert(tour.toggle.disabled);
    assert.equal(tour.root.getAttribute('data-depth'), 'off');
    assert.equal(tour.toggle.getAttribute('aria-pressed'), 'false');
    tour.toggle.emit('click');
    pointer(tour);
    assert.equal(win.frameRequests, 0);
    tour.choices.forge.emit('click');
    assertSelected(tour.panels, [tour.choices, tour.hotspots], 'forge');
  });
});

test('legacy media-query listeners honor preference changes too', () => {
  const { api, tour, win } = fixture();
  win.reduced.addEventListener = undefined;
  win.finePointer.addEventListener = undefined;
  api.init();
  assert.equal(tour.root.getAttribute('data-depth'), 'on');
  pointer(tour);
  win.reduced.set(true);
  flat(tour, win);
  assert(tour.toggle.disabled);
});

test('depth stays unavailable when preference changes cannot be observed', () => {
  const { api, tour, win } = fixture();
  win.reduced.addEventListener = undefined;
  win.reduced.addListener = undefined;
  api.init();
  assert(tour.toggle.disabled);
  assert.equal(tour.root.getAttribute('data-depth'), 'off');
  assert.equal(tour.toggle.getAttribute('aria-pressed'), 'false');
  tour.toggle.emit('click');
  pointer(tour);
  assert.equal(win.frameRequests, 0);
  tour.choices.guard.emit('click');
  assertSelected(tour.panels, [tour.choices, tour.hotspots], 'guard');
});

test('missing optional depth markup leaves the tour operational', () => {
  const { api, tour } = fixture();
  tour.note.remove();
  assert.deepEqual(api.init(), { tours: 1, lifecycles: 1 });
  assert(tour.toggle.hidden);
  tour.choices.guard.emit('click');
  assertSelected(tour.panels, [tour.choices, tour.hotspots], 'guard');
});

test('lifecycle buttons expose exact panels, position, progress and accessible slider values', () => {
  const { api, journey, win } = fixture();
  api.init();
  assert(journey.previous.disabled);
  assert(!journey.next.disabled);
  assert.equal(journey.count.textContent, 'Selected stage 1 of 6');
  assert.equal(journey.range.getAttribute('aria-valuetext'), '1 of 6: Request');
  journey.previous.emit('click');
  assert.equal(journey.status.textWrites, 0);
  for (const [index, key] of Object.keys(stageLabels).entries()) {
    journey.steps[key].emit('click', { detail: 0 });
    assertSelected(journey.panels, [journey.steps], key);
    assert.equal(journey.root.getAttribute('data-stage'), key);
    assert.equal(journey.root.style.getPropertyValue('--journey-step'), String(index));
    assert.equal(Number(journey.root.style.getPropertyValue('--journey-progress')), index / 5);
    assert.equal(journey.range.value, String(index));
    assert.equal(journey.range.getAttribute('aria-valuetext'), (index + 1) + ' of 6: ' + stageLabels[key]);
    assert.equal(journey.count.textContent, 'Selected stage ' + (index + 1) + ' of 6');
  }
  assert(journey.next.disabled);
  assert(!journey.previous.disabled);
  const announcements = journey.status.textWrites;
  journey.next.emit('click');
  assert.equal(journey.status.textWrites, announcements);
  journey.previous.emit('click');
  assert.equal(journey.root.getAttribute('data-stage'), 'operate');
  journey.next.emit('click');
  assert.equal(journey.root.getAttribute('data-stage'), 'prove');
  assert.equal(journey.root.getAttribute('data-interacted'), 'true');
  assert.equal(win.frameRequests, 0, 'The timeline does not run an animation loop.');
});

test('timeline input and change events stay synchronized without duplicate announcements', () => {
  const { api, journey } = fixture();
  api.init();
  journey.range.value = '3';
  journey.range.emit('input');
  assertSelected(journey.panels, [journey.steps], 'deliver');
  assert.equal(journey.status.textContent, 'Step 4 of 6: Deliver.');
  assert.equal(journey.status.textWrites, 1);
  journey.range.emit('change');
  assert.equal(journey.status.textWrites, 1);
  for (const invalid of ['-1', '6', '2.5', 'not-a-number', '', ' ']) {
    journey.range.value = invalid;
    journey.range.emit('input');
    assert.equal(journey.range.value, '3');
    assert.equal(journey.root.getAttribute('data-stage'), 'deliver');
    assert.equal(journey.status.textWrites, 1);
  }
  journey.range.value = '0';
  journey.range.emit('change');
  assert(journey.previous.disabled);
  assertSelected(journey.panels, [journey.steps], 'request');
});

test('lifecycle remains operable without the optional range', () => {
  const { api, journey } = fixture();
  journey.range.remove();
  assert.deepEqual(api.init(), { tours: 1, lifecycles: 1 });
  journey.next.emit('click');
  assertSelected(journey.panels, [journey.steps], 'check');
  assert.equal(journey.count.textContent, 'Selected stage 2 of 6');
});

test('invalid lifecycle contracts retain all stages without blocking the tour', async t => {
  const mutations = {
    'missing CSS sentinel': ({ journey }) => journey.root.style.setProperty('--ipw-experience-ready', ''),
    'missing step': ({ journey }) => journey.steps.check.remove(),
    'duplicate step': ({ journey }) => journey.steps.check.setAttribute('data-lifecycle-step', 'request'),
    'missing panel': ({ journey }) => journey.panels.check.remove(),
    'duplicate panel': ({ journey }) => journey.panels.check.setAttribute('data-lifecycle-panel', 'request'),
    'missing ID': ({ journey }) => journey.panels.check.removeAttribute('id'),
    'unknown panel': ({ journey }) => journey.panels.check.setAttribute('data-lifecycle-panel', 'unknown'),
    'submitting next button': ({ journey }) => journey.next.setAttribute('type', 'submit'),
    'step outside hidden controls': ({ journey }) => journey.root.append(journey.steps.check),
    'navigation outside hidden controls': ({ journey }) => journey.root.append(journey.next),
    'range outside hidden controls': ({ journey }) => journey.root.append(journey.range),
    'missing status': ({ journey }) => journey.status.remove(),
    'duplicate range': ({ journey }) => journey.controls[1].append(new Element('input', { 'data-lifecycle-range': '', type: 'range', min: '0', max: '5', step: '1' })),
    'invalid range type': ({ journey }) => journey.range.setAttribute('type', 'text'),
    'wrong minimum': ({ journey }) => journey.range.setAttribute('min', '-1'),
    'wrong maximum': ({ journey }) => journey.range.setAttribute('max', '6'),
    'fractional range steps': ({ journey }) => journey.range.setAttribute('step', '0.5')
  };
  for (const [name, mutate] of Object.entries(mutations)) await t.test(name, () => {
    const state = fixture();
    mutate(state);
    assert.deepEqual(state.api.init(), { tours: 1, lifecycles: 0 });
    staticJourney(state.journey);
    assert.equal(state.tour.root.getAttribute('data-enhanced'), 'true');
  });
});

test('the browser bootstrap waits for DOM readiness and retries late CSS once at load', () => {
  const { win, doc, tour, journey } = fixture();
  doc.readyState = 'loading';
  tour.root.style.setProperty('--ipw-experience-ready', '');
  const source = fs.readFileSync(path.join(__dirname, '../assets/ipw-experience.js'), 'utf8');
  vm.runInNewContext(source, { window: win, document: doc });
  staticTour(tour);
  staticJourney(journey);
  doc.readyState = 'interactive';
  doc.emit('DOMContentLoaded');
  staticTour(tour);
  assert.equal(journey.root.getAttribute('data-enhanced'), 'true');
  journey.steps.operate.emit('click');
  tour.root.style.setProperty('--ipw-experience-ready', ' 1 ');
  doc.readyState = 'complete';
  win.emit('load');
  assert.equal(tour.root.getAttribute('data-enhanced'), 'true');
  assertSelected(journey.panels, [journey.steps], 'operate');
  assert.equal(journey.status.textWrites, 1);
  assert.equal(win.frames.size, 0);
});
