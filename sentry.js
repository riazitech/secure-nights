/* Secure Nights — error reporting. DSN pending: empty constant = guarded no-op.
   Privacy: payload is error name + stack + app tag ONLY. Never message text,
   never storage, never DOM, never plan fields. */
(function () {
  'use strict';
  var DSN = 'https://83f5a7ae955c80ae66a9177c7d47d3df@o4512589086261248.ingest.us.sentry.io/4512603968307200'; // secure-nights project, wired by Jett 2026-12-14
  var RELEASE = 'secure-nights-v1';

  function parse(dsn) {
    var m = /^https:\/\/([^@]+)@([^/]+)\/(\d+)$/.exec(dsn);
    return m ? { key: m[1], host: m[2], project: m[3] } : null;
  }

  function report(err) {
    if (!DSN) return; // no-op until a DSN exists
    var d = parse(DSN);
    if (!d) return;
    var e = err && typeof err === 'object' ? err : {};
    var body = {
      event_id: Math.random().toString(16).slice(2).padEnd(32, '0').slice(0, 32),
      platform: 'javascript',
      release: RELEASE,
      exception: { values: [{ type: String(e.name || 'Error'), value: 'redacted', stacktrace: { frames: [] } }] },
      extra: { stack: String(e.stack || '').slice(0, 2000) }
    };
    try {
      fetch('https://' + d.host + '/api/' + d.project + '/store/?sentry_version=7&sentry_key=' + d.key, {
        method: 'POST', body: JSON.stringify(body), keepalive: true
      }).catch(function () {});
    } catch (x) { /* never throw from the reporter */ }
  }

  window.addEventListener('error', function (ev) { report(ev.error); });
  window.addEventListener('unhandledrejection', function (ev) { report(ev.reason); });
  window.SNSentry = { report: report, enabled: function () { return !!DSN; } };
})();
