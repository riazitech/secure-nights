/* Secure Nights — pure logic (node-testable, no DOM). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SNLogic = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var STORAGE_KEY = 'secure-nights-plan-v1';

  var CHECKLIST = [
    { id: 'vent', label: 'Window cracked for fresh air' },
    { id: 'locked', label: 'Doors locked' },
    { id: 'valuables', label: 'Valuables out of sight' },
    { id: 'charged', label: 'Phone charged' },
    { id: 'alarm', label: 'Alarm set' }
  ];

  var SAFER_NIGHT = [
    'Choose a place that is legal, lit, and permitted for overnight parking.',
    'Safe-parking programs exist in many cities. Dial 211 to ask about one near you.',
    'Never sleep with the engine running in an enclosed space such as a garage.',
    'Carbon monoxide has no smell and can kill in your sleep. Keep fresh air moving and never run the engine with the exhaust blocked (snow, mud, a wall).',
    'Keep the driver’s seat clear so you can leave quickly.',
    'This list helps you plan. It cannot promise a safe night.'
  ];

  // Outbound doors. A link ships ONLY if verified === true (brief: unverifiable links do not ship).
  var LINKS = [
    { id: '211', kind: 'tel', label: 'Call 211', href: 'tel:211', verified: true,
      note: 'Free, confidential, 24/7, anywhere in the US. Ask about safe-parking programs and shelters.' },
    { id: 'safeparking', kind: 'web', label: 'Safe Parking LA (safeparkingla.org)', href: 'https://safeparkingla.org/', verified: true,
      note: 'Safe parking programs in the Los Angeles area. Verified live by Jett 2026-12-14 (HTTP 200).' },
    { id: 'nvrc', kind: 'web', label: 'National Vehicle Residency Collective', href: 'https://vehicleresidency.org/for-vehicle-residents/safe-parking-programs/', verified: true,
      note: 'Safe parking programs across the US, listed by state. Verified live by Jett 2026-12-14 (HTTP 200 with a browser user agent; the guessed nvrcoalition.org domain was dead and is replaced).' }
  ];

  function visibleLinks(links) {
    return (links || LINKS).filter(function (l) { return l.verified === true; });
  }

  function newPlan() {
    var checks = {};
    CHECKLIST.forEach(function (c) { checks[c.id] = false; });
    return { place: '', arrive: '', leave: '', checks: checks };
  }

  var TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

  function sanitize(p) {
    var base = newPlan();
    if (!p || typeof p !== 'object') return base;
    base.place = typeof p.place === 'string' ? p.place.slice(0, 300) : '';
    base.arrive = typeof p.arrive === 'string' && TIME_RE.test(p.arrive) ? p.arrive : '';
    base.leave = typeof p.leave === 'string' && TIME_RE.test(p.leave) ? p.leave : '';
    if (p.checks && typeof p.checks === 'object') {
      CHECKLIST.forEach(function (c) { base.checks[c.id] = p.checks[c.id] === true; });
    }
    return base;
  }

  function toggleItem(plan, id) {
    var next = sanitize(plan);
    if (!(id in next.checks)) return next;
    next.checks[id] = !next.checks[id];
    return next;
  }

  function progress(plan) {
    var p = sanitize(plan);
    var done = CHECKLIST.filter(function (c) { return p.checks[c.id]; }).length;
    return { done: done, total: CHECKLIST.length, complete: done === CHECKLIST.length };
  }

  function save(storage, plan) {
    storage.setItem(STORAGE_KEY, JSON.stringify(sanitize(plan)));
  }

  function load(storage) {
    try {
      var raw = storage.getItem(STORAGE_KEY);
      return raw ? sanitize(JSON.parse(raw)) : newPlan();
    } catch (e) { return newPlan(); }
  }

  function clear(storage) { storage.removeItem(STORAGE_KEY); }

  return {
    STORAGE_KEY: STORAGE_KEY, CHECKLIST: CHECKLIST, SAFER_NIGHT: SAFER_NIGHT, LINKS: LINKS,
    visibleLinks: visibleLinks, newPlan: newPlan, sanitize: sanitize, toggleItem: toggleItem,
    progress: progress, save: save, load: load, clear: clear
  };
});
