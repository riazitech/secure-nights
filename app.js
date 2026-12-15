(function () {
  'use strict';
  var L = window.SNLogic;
  var plan = L.load(window.localStorage);
  var $ = function (id) { return document.getElementById(id); };

  function persist() { try { L.save(window.localStorage, plan); } catch (e) { /* storage full/blocked */ } }

  function renderProgress() {
    var p = L.progress(plan);
    $('progress').textContent = p.complete ? 'All set. Rest well.' : p.done + ' of ' + p.total + ' done';
  }

  function renderChecklist() {
    var ul = $('checklist');
    ul.textContent = '';
    L.CHECKLIST.forEach(function (c) {
      var li = document.createElement('li');
      var lab = document.createElement('label');
      var cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = plan.checks[c.id];
      cb.addEventListener('change', function () { plan = L.toggleItem(plan, c.id); persist(); renderProgress(); });
      lab.appendChild(cb);
      lab.appendChild(document.createTextNode(' ' + c.label));
      li.appendChild(lab);
      ul.appendChild(li);
    });
    renderProgress();
  }

  function renderFields() {
    $('place').value = plan.place;
    $('arrive').value = plan.arrive;
    $('leave').value = plan.leave;
  }

  ['place', 'arrive', 'leave'].forEach(function (f) {
    $(f).addEventListener('input', function () {
      plan = L.sanitize(Object.assign({}, plan, (function () { var o = {}; o[f] = $(f).value; return o; })()));
      persist();
    });
  });

  $('clear').addEventListener('click', function () {
    if (!window.confirm('Remove your plan from this phone?')) return;
    L.clear(window.localStorage);
    plan = L.newPlan();
    renderFields();
    renderChecklist();
  });

  L.SAFER_NIGHT.forEach(function (t) {
    var li = document.createElement('li'); li.textContent = t; $('safer-list').appendChild(li);
  });

  L.visibleLinks().forEach(function (l) {
    var li = document.createElement('li');
    var a = document.createElement('a');
    a.href = l.href; a.textContent = l.label;
    if (l.kind === 'web') { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    var p = document.createElement('p'); p.textContent = l.note;
    li.appendChild(a); li.appendChild(p);
    $('links').appendChild(li);
  });

  document.querySelectorAll('nav button').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('nav button').forEach(function (x) {
        var on = x === b;
        x.setAttribute('aria-selected', on ? 'true' : 'false');
        $(x.dataset.tab).hidden = !on;
      });
    });
  });

  renderFields();
  renderChecklist();

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () {});
})();
