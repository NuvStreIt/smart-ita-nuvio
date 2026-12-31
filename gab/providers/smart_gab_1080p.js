/* SmartITA Bundle — SmartGab 1080p
 * Built: 2026-12-31T01:02:26.435Z
 * Profile: smartgab-1080p | ALLOW_AUDIO_DELAY_OFFSET=true
 * Zero eval() | Zero new Function() | QuickJS/Hermes/JSC/Node compatible
 */
(function() {
"use strict";
var __SMART_ALLOW_AUDIO_DELAY_OFFSET = true;
var __SMART_PROFILE_LABEL = "SmartGab 1080p";
if (!__SMART_ALLOW_AUDIO_DELAY_OFFSET && typeof setTimeout !== "function") {
  var __smartNoopGetStreams = function() { return Promise.resolve([]); };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { getStreams: __smartNoopGetStreams };
  }
  if (typeof globalThis !== "undefined") {
    globalThis.getStreams = __smartNoopGetStreams;
  }
  if (typeof global !== "undefined") {
    global.getStreams = __smartNoopGetStreams;
  }
  return;
}

var __smartHostRequire = (typeof require === "function") ? require : null;
var __smartStubFs = {
  existsSync: function() { return false; },
  readFileSync: function() { var e = new Error("ENOENT"); e.code = "ENOENT"; throw e; },
  writeFileSync: function() {},
  mkdirSync: function() {},
  unlinkSync: function() {},
  renameSync: function() {},
  statSync: function() { var e = new Error("ENOENT"); e.code = "ENOENT"; throw e; },
  readdirSync: function() { return []; }
};
var __smartStubPath = {
  resolve: function() {
    var parts = [];
    for (var i = 0; i < arguments.length; i++) {
      if (arguments[i]) parts.push(String(arguments[i]));
    }
    return parts.join("/").replace(/\/+/g, "/");
  },
  join: function() {
    var parts = [];
    for (var i = 0; i < arguments.length; i++) {
      if (arguments[i]) parts.push(String(arguments[i]));
    }
    return parts.join("/").replace(/\/+/g, "/");
  },
  dirname: function(p) {
    var s = String(p || "");
    var idx = s.lastIndexOf("/");
    return idx > 0 ? s.slice(0, idx) : ".";
  },
  basename: function(p) {
    var s = String(p || "");
    var idx = s.lastIndexOf("/");
    return idx >= 0 ? s.slice(idx + 1) : s;
  },
  extname: function(p) {
    var b = __smartStubPath.basename(p);
    var idx = b.lastIndexOf(".");
    return idx >= 0 ? b.slice(idx) : "";
  }
};
var __smartStubCrypto = {
  randomBytes: function(n) {
    var len = n || 8;
    var out = [];
    for (var i = 0; i < len; i++) {
      out.push(Math.floor(Math.random() * 256));
    }
    return {
      toString: function(enc) {
        if (enc === "hex") {
          var h = "";
          for (var j = 0; j < out.length; j++) {
            var b = out[j].toString(16);
            h += b.length < 2 ? "0" + b : b;
          }
          return h;
        }
        return String.fromCharCode.apply(null, out);
      }
    };
  }
};
var __smartStubProcess = {
  env: {},
  pid: 0,
  version: "v20.0.0",
  cwd: function() { return "/"; }
};
function __smartSafeRequire(modName) {
  if (__smartHostRequire) {
    try {
      return __smartHostRequire(modName);
    } catch (_e) {}
  }
  if (modName === "fs") return __smartStubFs;
  if (modName === "path") return __smartStubPath;
  if (modName === "crypto") return __smartStubCrypto;
  if (modName === "undici") {
    return {
      fetch: (typeof fetch === "function") ? fetch : undefined,
      Agent: function Agent() {},
      ProxyAgent: null
    };
  }
  throw new Error("SmartITA safeRequire: unsupported module '" + modName + "'");
}
function __smartMakeCappedSetTimeout(maxMs) {
  var cap = (typeof maxMs === "number" && maxMs > 0) ? maxMs : 4000;
  var hostSetTimeout = (typeof setTimeout === "function") ? setTimeout : null;
  if (!hostSetTimeout) return undefined;
  return function(fn, delay) {
    var d = Number(delay);
    if (!isFinite(d) || d < 0) d = 0;
    if (d > cap) d = cap;
    var extra = Array.prototype.slice.call(arguments, 2);
    if (extra.length === 0) {
      return hostSetTimeout(fn, d);
    }
    return hostSetTimeout.apply(null, [fn, d].concat(extra));
  };
}
var __smartDeadHosts = Object.create(null);
var __SMART_HOST_TTL_MS = 300000;
var __SMART_SLOW_HOST_MS = 10000;
function __smartExtractHost(input) {
  var u = (typeof input === "string") ? input : (input && typeof input.url === "string" ? input.url : "");
  var m = u.match(/^https?:\/\/([^\/?#]+)/i);
  return m ? m[1].toLowerCase() : "";
}
function __smartMakeGuardedFetch() {
  var hostFetch = (typeof fetch === "function") ? fetch : null;
  if (!hostFetch) return undefined;
  return function(input, init) {
    var host = __smartExtractHost(input);
    var now = Date.now();
    if (host && __smartDeadHosts[host] && now < __smartDeadHosts[host]) {
      return Promise.reject(new Error("SmartITA circuit-breaker: host down " + host));
    }
    var t0 = now;
    return hostFetch(input, init).then(
      function(res) {
        if (host && (Date.now() - t0) >= __SMART_SLOW_HOST_MS) {
          __smartDeadHosts[host] = Date.now() + __SMART_HOST_TTL_MS;
        }
        return res;
      },
      function(err) {
        if (host) {
          __smartDeadHosts[host] = Date.now() + __SMART_HOST_TTL_MS;
        }
        throw err;
      }
    );
  };
}
var __smartGuardedFetch = __smartMakeGuardedFetch();
function __smartLoadProvider(factory, maxTimerMs) {
  var g = (typeof globalThis !== "undefined") ? globalThis : (typeof global !== "undefined" ? global : {});
  var prevGetStreams = g.getStreams;
  var mod = { exports: {} };
  var cappedSetTimeout = __smartMakeCappedSetTimeout(maxTimerMs);
  try {
    g.getStreams = undefined;
  } catch (_e) {}
  try {
    factory(mod, mod.exports, __smartSafeRequire, g, __smartStubProcess, cappedSetTimeout, __smartGuardedFetch);
  } catch (err) {
    if (typeof console !== "undefined" && console && typeof console.warn === "function") {
      console.warn("[SmartITA] provider init error:", err && err.message ? err.message : String(err));
    }
  }
  var fn = null;
  if (mod.exports && typeof mod.exports.getStreams === "function") {
    fn = mod.exports.getStreams;
  } else if (typeof g.getStreams === "function") {
    fn = g.getStreams;
  }
  try {
    if (typeof prevGetStreams !== "undefined") g.getStreams = prevGetStreams;
    else delete g.getStreams;
  } catch (_e2) {}
  return fn;
}

/* ===== PROVIDER: raiplay (RaiPlay, maxTimerMs=6000) ===== */
var __smartProv_raiplay = __smartLoadProvider(function(module, exports, require, global, process, setTimeout, fetch) {
// RaiPlay - provider per NuvioTV / Nuvio Mobile (nessun server esterno).
// Ricerca programma (msearch RaiPlay) -> JSON programma/stagione -> relinker Mediapolis (output=62)
// dall'IP del dispositivo. L'URL HLS ha un token Akamai (hdnea) con validita' breve: va chiesto al momento.
// Con UA non-browser il relinker restituisce anche le varianti 3600/5000 (1080p).

var BASE = 'https://www.raiplay.it';
var TMDB_KEY_FALLBACK = '68e094699525b18a70bab2f86b1fa706';
var WEB_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36';
var PLAY_UA = 'okhttp/4.12.0';
var RAI_HEADERS = { 'User-Agent': WEB_UA, 'Referer': 'https://www.raiplay.it/', 'Accept': 'application/json, text/plain, */*' };
var SEARCH_TEMPLATE = { templateIn: '6470a982e4e0301afe1f81f1', templateOut: '6516ac5d40da6c377b151642' };

function run(genFn) {
  return new Promise(function (resolve, reject) {
    var it = genFn();
    function step(method, value) {
      var r;
      try { r = it[method](value); } catch (e) { reject(e); return; }
      if (r.done) { resolve(r.value); return; }
      Promise.resolve(r.value).then(function (x) { step('next', x); }, function (e) { step('throw', e); });
    }
    step('next');
  });
}

function req(url, opts) {
  return fetch(url, opts || {}).then(function (r) {
    return r.text().then(function (t) { return { ok: r.ok, status: r.status, text: t || '' }; });
  }).catch(function () { return { ok: false, status: 0, text: '' }; });
}

function getJson(path) {
  return req(path.indexOf('http') === 0 ? path : BASE + path, { headers: RAI_HEADERS }).then(function (r) {
    return r.ok ? parseJson(r.text) : null;
  });
}

function log(msg) { try { console.log('[RaiPlay] ' + msg); } catch (e) { } }

function parseJson(t) { try { return JSON.parse(t); } catch (e) { return null; } }

function norm(s) {
  var t = String(s || '').toLowerCase();
  try { t = t.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) { }
  return t.replace(/['\u2018\u2019\u201B\u02BC`]/g, '').replace(/&/g, ' e ').replace(/[^a-z0-9]+/g, ' ').trim();
}

function bestVariant(text) {
  var best = null, m, re = /#EXT-X-STREAM-INF:([^\r\n]*)/g;
  while ((m = re.exec(text))) {
    var a = m[1];
    var res = a.match(/RESOLUTION=(\d+)x(\d+)/) || [];
    var v = {
      width: parseInt(res[1], 10) || 0,
      height: parseInt(res[2], 10) || 0,
      bandwidth: parseInt((a.match(/AVERAGE-BANDWIDTH=(\d+)/) || a.match(/(?:^|,)BANDWIDTH=(\d+)/) || [])[1], 10) || 0,
      codecs: (a.match(/CODECS="([^"]*)"/) || [])[1] || ''
    };
    if (!best || v.width > best.width || (v.width === best.width && v.bandwidth > best.bandwidth)) best = v;
  }
  return best;
}

function audioNames(text) {
  var out = [], m, re = /#EXT-X-MEDIA:([^\r\n]*TYPE=AUDIO[^\r\n]*)/g;
  while ((m = re.exec(text))) {
    var n = (m[1].match(/NAME="([^"]*)"/) || [])[1];
    if (n && out.indexOf(n) === -1) out.push(n);
  }
  return out;
}

function qualityLabel(width) {
  if (!width) return '';
  if (width >= 3800) return '2160p';
  if (width >= 1900) return '1080p';
  if (width >= 1200) return '720p';
  if (width >= 800) return '480p';
  return '360p';
}

// ---------- formato stream (come PriSynx vixsrc.js) ----------

var FLAG_IT = '\uD83C\uDDEE\uD83C\uDDF9';
var ZW_PREFIX = ['\u200B', '\u200C', '\u200D', '\u2060', '\u2061', '\u2062', '\u2063', '\u2064'];

function sortPrefix(quality, syncLevel) {
  var q = Number(String(quality || '').replace(/[^0-9]/g, '')) || 0;
  var r = q >= 2160 ? 0 : q >= 1080 ? 1 : q >= 720 ? 2 : 3;
  return ZW_PREFIX[r] + ZW_PREFIX[syncLevel];
}

function pad2(n) { return (n < 10 ? '0' : '') + n; }

function formatBitrate(bps) {
  if (!bps) return '';
  if (bps >= 1000000) {
    var mbps = bps / 1000000;
    return (mbps >= 10 ? mbps.toFixed(1) : mbps.toFixed(2)).replace(/\.0+$/, '') + ' Mbps';
  }
  return Math.round(bps / 1000) + ' kbps';
}

function codecLabel(codecs) {
  var out = [];
  String(codecs || '').split(',').forEach(function (c) {
    c = c.trim().toLowerCase();
    var l = /^(?:avc1|avc3)/.test(c) ? 'H.264' : /^(?:hev1|hvc1)/.test(c) ? 'HEVC' : /^av01/.test(c) ? 'AV1' :
      /^vp09/.test(c) ? 'VP9' : /^mp4a/.test(c) ? 'AAC' : /^ec-3/.test(c) ? 'E-AC-3' : /^ac-3/.test(c) ? 'AC-3' : '';
    if (l && out.indexOf(l) === -1) out.push(l);
  });
  return out.join(' / ');
}

// ---------- flusso principale ----------

function tmdbKey() {
  try { if (typeof TMDB_API_KEY === 'string' && TMDB_API_KEY.length > 10) return TMDB_API_KEY; } catch (e) { }
  return TMDB_KEY_FALLBACK;
}

function getInfo(id, isMovie) {
  return run(function* () {
    var key = tmdbKey();
    var tmdbId = String(id).replace(/^tmdb:/, '');
    if (/^tt\d+$/.test(tmdbId)) {
      var f = yield req('https://api.themoviedb.org/3/find/' + tmdbId + '?api_key=' + key + '&external_source=imdb_id');
      var fj = parseJson(f.text);
      var hit = (fj && (isMovie ? fj.movie_results : fj.tv_results)) || [];
      if (!hit.length) return null;
      tmdbId = String(hit[0].id);
    }
    var r = yield req('https://api.themoviedb.org/3/' + (isMovie ? 'movie/' : 'tv/') + tmdbId + '?api_key=' + key + '&language=it-IT');
    var j = r.ok ? parseJson(r.text) : null;
    if (!j) return null;
    return {
      tmdbId: tmdbId,
      title: j.title || j.name || '',
      orig: j.original_title || j.original_name || '',
      year: parseInt(String(j.release_date || j.first_air_date || '').slice(0, 4), 10) || 0
    };
  });
}

function titleScore(candidate, info) {
  var t = norm(candidate);
  if (!t) return 0;
  var best = 0;
  [norm(info.title), norm(info.orig)].forEach(function (x) {
    if (!x) return;
    if (t === x) best = Math.max(best, 3);
    else if (t.indexOf(x) !== -1 || x.indexOf(t) !== -1) {
      if (Math.min(t.length, x.length) / Math.max(t.length, x.length) >= 0.6) best = Math.max(best, 2);
    }
  });
  return best;
}

function slugCandidates(title) {
  var n = norm(title);
  var out = [n.replace(/ /g, '-'), n.replace(/ /g, '')];
  return out.filter(function (c, i) { return c && out.indexOf(c) === i; });
}

// restituisce i path JSON dei programmi candidati, in ordine di somiglianza
function findPrograms(info, isMovie) {
  return run(function* () {
    var queries = [info.title, info.orig].map(norm).filter(function (q, i, a) { return q && a.indexOf(q) === i; });
    var found = [];
    for (var qi = 0; qi < queries.length && !found.length; qi++) {
      var r = yield req(BASE + '/atomatic/raiplay-search-service/api/v1/msearch', {
        method: 'POST',
        headers: { 'User-Agent': WEB_UA, 'Referer': 'https://www.raiplay.it/', 'Accept': 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          templateIn: SEARCH_TEMPLATE.templateIn, templateOut: SEARCH_TEMPLATE.templateOut,
          params: { param: queries[qi], from: null, sort: 'relevance', onlyVideoQuery: false }
        })
      });
      var d = r.ok ? parseJson(r.text) : null;
      var cards = (d && d.agg && d.agg.titoli && d.agg.titoli.cards) || [];
      cards.forEach(function (c) {
        if (!c || !c.path_id) return;
        var s = titleScore(c.titolo, info);
        if (s >= 2) found.push({ path: c.path_id, score: s, name: c.titolo });
      });
    }
    found.sort(function (a, b) { return b.score - a.score; });
    var paths = found.map(function (f) { return f.path; });
    if (!paths.length) {
      // ricerca non disponibile: provo gli slug classici
      var prefixes = isMovie ? ['film', 'programmi'] : ['programmi', 'fiction'];
      slugCandidates(info.title).forEach(function (c) {
        prefixes.forEach(function (p) { paths.push('/' + p + '/' + c + '.json'); });
      });
    }
    return paths.slice(0, 4);
  });
}

// stagione TMDB (numero, data e titoli degli episodi): serve quando RaiPlay non usa la numerazione TMDB
function getSeasonInfo(tmdbId, season) {
  return run(function* () {
    var id = String(tmdbId).replace(/^tmdb:/, '');
    var r = yield req('https://api.themoviedb.org/3/tv/' + id + '/season/' + season + '?api_key=' + tmdbKey() + '&language=it-IT');
    var j = r.ok ? parseJson(r.text) : null;
    if (!j) return null;
    return {
      airDate: j.air_date || '',
      episodes: (j.episodes || []).map(function (e) { return { n: e.episode_number, name: e.name || '', date: e.air_date || '' }; })
    };
  });
}

// anni nel nome del set: "Stagione 2014-2015", "St 2014/15", "Stagione 2005"
function setYears(name) {
  var m = String(name || '').match(/\b((?:19|20)\d{2})(?:\s*[-\/]\s*(\d{2}|\d{4}))?\b/);
  if (!m) return null;
  var a = parseInt(m[1], 10);
  var b = m[2] ? parseInt(m[2].length === 2 ? m[1].slice(0, 2) + m[2] : m[2], 10) : a;
  return { from: a, to: b };
}

// set candidati in ordine: "Stagione N", poi i set per anno della stagione TMDB, poi gli altri set di puntate
function seasonSets(program, season, seasonInfo) {
  var blocks = program.blocks || [];
  var re = new RegExp('(?:^|\\b)(?:stagione|st\\.?)\\s*' + season + '\\b', 'i');
  var epBlocks = blocks.filter(function (b) { return /episodi|puntate/i.test(b.name || ''); });
  var ordered = epBlocks
    .concat(blocks.filter(function (b) { return !/episodi|puntate|clip|extra|highlights|anticipazioni|backstage|speciali?/i.test(b.name || ''); }));
  var all = [];
  ordered.forEach(function (b) {
    (b.sets || []).forEach(function (st) {
      if (!st || !st.path_id) return;
      var exists = all.some(function (entry) { return entry.set.path_id === st.path_id; });
      if (!exists) {
        all.push({
          block: b,
          set: st,
          fullName: ((b.name || '') + ' ' + (st.name || '')).trim()
        });
      }
    });
  });

  var out = [];
  function add(entry, byNumber) {
    if (!out.some(function (o) { return o.set.path_id === entry.set.path_id; })) {
      out.push({ set: entry.set, byNumber: byNumber });
    }
  }

  // 1. Match per "Stagione N" su blocco+set
  all.forEach(function (e) {
    if (re.test(e.fullName)) add(e, true);
  });

  // 2. Match per anno TMDB
  var air = seasonInfo && seasonInfo.airDate;
  if (air) {
    var y = parseInt(air.slice(0, 4), 10), mo = parseInt(air.slice(5, 7), 10) || 1;
    var start = mo >= 7 ? y : y - 1; // stagione TV: da settembre a giugno
    var exact = [], near = [];
    all.forEach(function (e) {
      var yr = setYears(e.fullName);
      if (!yr) return;
      if (yr.from === y || yr.to === y || (y >= yr.from && y <= yr.to)) exact.push(e);
      else if (yr.from === start) near.push(e);
    });
    function sortEpSets(a, b) {
      var aEp = /puntat|episod/i.test(a.set.name || '') ? 1 : 0;
      var bEp = /puntat|episod/i.test(b.set.name || '') ? 1 : 0;
      return bEp - aEp;
    }
    exact.sort(sortEpSets).forEach(function (e) { add(e, false); });
    near.sort(sortEpSets).forEach(function (e) { add(e, false); });
  }

  // 3. Miniserie: un solo blocco episodi con un solo set senza numero di stagione
  if (!out.length && season === 1 && epBlocks.length === 1 && (epBlocks[0].sets || []).length === 1) {
    var single = all[0];
    if (single) add(single, true);
  }

  // 4. Fallback per tutti gli altri con precedenza ai set puntate/episodi
  if (seasonInfo) {
    all.slice().sort(function (a, b) {
      var aEp = /puntat|episod/i.test(a.fullName) ? 1 : 0;
      var bEp = /puntat|episod/i.test(b.fullName) ? 1 : 0;
      return bEp - aEp;
    }).forEach(function (e) { add(e, false); });
  }
  return out.slice(0, 6);
}

function itemNumbers(it) {
  var s = parseInt(it.season, 10), e = parseInt(it.episode, 10);
  if (e) return { s: s || 0, e: e };
  var m = String(it.name || '').match(/\bS(\d+)\s*E(\d+)\b/i) || String(it.subtitle || '').match(/\bSt\.?\s*(\d+)\s*Ep\.?\s*(\d+)\b/i);
  if (m) return { s: parseInt(m[1], 10), e: parseInt(m[2], 10) };
  return null;
}

function isGenericEpisodeName(name) {
  return !name || /^(?:episodio|puntata|episode|ep\.?)\s*\d+$/i.test(String(name).trim());
}

function itemDate(it) {
  var m = String(it.name || '').match(/\b(\d{2})\/(\d{2})\/(\d{4})\b/);
  return m ? m[3] + '-' + m[2] + '-' + m[1] : '';
}

// numerazione RaiPlay -> titolo dell'episodio TMDB -> data di messa in onda (solo se univoca)
// l'ordine dei video (fallback) vale solo per i set "Stagione N": i set per anno sono spesso al contrario
function findEpisodePath(set, season, episode, seasonInfo, byNumber) {
  return run(function* () {
    var d = yield getJson(set.path_id);
    var items = (d && d.items) || [];
    var numbered = false;
    for (var i = 0; i < items.length; i++) {
      var n = itemNumbers(items[i]);
      if (!n) continue;
      numbered = true;
      if (n.e === episode && (!n.s || n.s === season)) return items[i].path_id;
    }
    var tmdbEp = seasonInfo && seasonInfo.episodes.filter(function (e) { return e.n === episode; })[0];
    if (tmdbEp && !isGenericEpisodeName(tmdbEp.name)) {
      var want = norm(tmdbEp.name);
      for (var k = 0; k < items.length; k++) {
        if (norm(items[k].episode_title) === want || norm(String(items[k].name || '').split(' - ')[0]) === want) {
          return items[k].path_id;
        }
      }
    }
    if (tmdbEp && tmdbEp.date && seasonInfo.episodes.filter(function (e) { return e.date === tmdbEp.date; }).length === 1) {
      var sameDay = items.filter(function (it) { return itemDate(it) === tmdbEp.date; });
      if (sameDay.length === 1) return sameDay[0].path_id;
    }
    if (byNumber && !numbered && episode <= items.length) return items[episode - 1].path_id;
    return null;
  });
}

function relinker(contentUrl) {
  return run(function* () {
    var u = contentUrl.indexOf('http') === 0 ? contentUrl : BASE + contentUrl;
    var r = yield req(u + (u.indexOf('?') === -1 ? '?' : '&') + 'output=62', { headers: { 'User-Agent': PLAY_UA } });
    var j = r.ok ? parseJson(r.text) : null;
    var url = j && j.video && j.video[0];
    if (!url || j.ct !== 'm3u8' && url.indexOf('.m3u8') === -1) { log('relinker senza HLS (HTTP ' + r.status + ')'); return null; }
    return url;
  });
}

function findStreams(tmdbId, mediaType, season, episode) {
  return run(function* () {
    try {
      var isMovie = mediaType === 'movie';
      var s = parseInt(season, 10) || 1;
      var ep = parseInt(episode, 10) || 1;
      var info = yield getInfo(tmdbId, isMovie);
      if (!info || !info.title) { log('TMDB senza titolo per ' + tmdbId); return []; }

      var paths = yield findPrograms(info, isMovie);
      var videoPath = null, programName = '', seasonInfo;
      for (var pi = 0; pi < paths.length && !videoPath; pi++) {
        var program = yield getJson(paths[pi]);
        if (!program || !program.name || titleScore(program.name, info) < 2) continue;
        var pinfo = program.program_info || {};
        var typ = String(pinfo.typology || '');
        if (isMovie) {
          var py = parseInt(pinfo.year, 10) || 0;
          // l'anno RaiPlay e' spesso quello di messa in onda: scarto solo se precede l'uscita
          if (info.year && py && py < info.year - 1) continue;
          if (!/film/i.test(typ) && (program.blocks || []).some(function (b) { return /episodi|puntate/i.test(b.name || ''); })) continue;
          videoPath = program.first_item_path || null;
        } else {
          if (/^film$/i.test(typ)) continue;
          if (seasonInfo === undefined) seasonInfo = yield getSeasonInfo(info.tmdbId, s);
          var sets = seasonSets(program, s, seasonInfo);
          for (var si = 0; si < sets.length && !videoPath; si++) {
            videoPath = yield findEpisodePath(sets[si].set, s, ep, seasonInfo, sets[si].byNumber);
          }
        }
        if (videoPath) { programName = program.name; log('programma "' + program.name + '" (' + paths[pi] + ')'); }
      }
      if (!videoPath) { log('nessun contenuto per ' + info.title + (isMovie ? '' : ' S' + s + 'E' + ep)); return []; }

      var video = yield getJson(videoPath);
      var drm = video && video.rights_management && video.rights_management.rights && video.rights_management.rights.drm;
      if (drm && Object.keys(drm).length) { log('contenuto con DRM'); return []; }
      var contentUrl = video && ((video.video && video.video.content_url) || video.video_url);
      if (!contentUrl) { log('content_url mancante'); return []; }
      var url = yield relinker(contentUrl);
      if (!url) return [];

      var headers = { 'User-Agent': PLAY_UA };
      var mr = yield req(url, { headers: headers });
      if (!mr.ok || mr.text.indexOf('#EXTM3U') === -1) { log('master HTTP ' + mr.status); return []; }
      var v = bestVariant(mr.text);
      var quality = qualityLabel(v && v.width) || 'HD';
      var audio = audioNames(mr.text);
      var ad = audio.some(function (a) { return /audiodescri/i.test(a); });

      var heading = '\uD83D\uDCC1 ' + info.title + (isMovie ? '' : ' S' + pad2(s) + 'E' + pad2(ep)) + (info.year ? ' (' + info.year + ')' : '');
      var technical = v ? [
        v.width && v.height ? '\uD83C\uDF9E\uFE0F ' + v.width + '\u00D7' + v.height : '',
        codecLabel(v.codecs),
        formatBitrate(v.bandwidth) ? '\uD83D\uDCF6 ' + formatBitrate(v.bandwidth) : ''
      ].filter(Boolean).join(' \u00B7 ') : '';
      var details = [
        technical,
        '\uD83D\uDD0A ' + FLAG_IT + ' Italiano' + (ad ? ' \u00B7 Audiodescrizione' : ''),
        '\uD83C\uDFAC RaiPlay \u00B7 Rai \u00B7 HLS \u00B7 ' + FLAG_IT
      ].filter(Boolean).join('\n');
      var slug = norm(programName || info.title).replace(/ /g, '-');
      return [{
        name: sortPrefix(quality, 0) + '🏛️ RaiPlay ' + quality + ' ' + FLAG_IT,
        title: heading + '\n' + details,
        size: details,
        url: url,
        type: 'hls',
        quality: quality,
        provider: 'raiplay',
        headers: headers,
        behaviorHints: {
          notWebReady: true,
          headers: headers,
          proxyHeaders: { request: headers },
          bingeGroup: 'raiplay',
          filename: 'raiplay-' + slug + (isMovie ? '' : '-S' + pad2(s) + 'E' + pad2(ep)) + '.m3u8'
        }
      }];
    } catch (e) {
      log('errore: ' + (e && e.message ? e.message : e));
      return [];
    }
  });
}

// ---------- Test di Nuvio ----------
// Il Test di Nuvio chiama sempre TMDB 603 (Matrix, assente qui): come PaCC lo si reindirizza a un titolo noto.
var PROBE = { id: 'tt0178132', type: 'tv', season: 1, episode: 1 }; // Don Matteo

function getStreams(tmdbId, mediaType, season, episode) {
  if (String(tmdbId || '').replace(/^tmdb:/i, '').trim() !== '603') return findStreams(tmdbId, mediaType, season, episode);
  log('test Nuvio (603) -> ' + PROBE.id);
  return findStreams(PROBE.id, PROBE.type, PROBE.season, PROBE.episode).then(function (list) {
    return (list || []).map(function (st) {
      st.name += ' \uD83E\uDDEA';
      st.title = '\uD83E\uDDEA Test Nuvio (603 -> titolo noto)\n' + st.title;
      return st;
    });
  });
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { getStreams: getStreams };
} else {
  globalThis.getStreams = getStreams;
}

}, 6000);


/* ===== PROVIDER: movyita (MovyITA, maxTimerMs=12000) ===== */
var __smartProv_movyita = __smartLoadProvider(function(module, exports, require, global, process, setTimeout, fetch) {
// MovyITA - Nuvio provider: Movy video (up to 4K) + StreamingCommunity/vixsrc Italian audio in a single HLS stream.
// Written without async/await (generators via __async) so it runs on both Hermes and QuickJS plugin runtimes.

var TMDB_KEY = (typeof TMDB_API_KEY !== "undefined" && TMDB_API_KEY) ? TMDB_API_KEY : "68e094699525b18a70bab2f86b1fa706";
var TMDB_BASE = "https://api.themoviedb.org/3";

// Tried in order; add new mirrors here if the site moves without a redirect.
var MOVY_SITES = ["https://www.racz.to/it", "https://www.racz.to", "https://www.movy.sx", "https://movy.sx"];
// Used directly: the ~400 KB homepage is scraped for a new API host only when this one stops answering.
var MOVY_API = "https://api.wecollege.net";
// All servers of the movy.sx player, most useful first (probed 2026-09: only miami/boise have 4K; munich often times out).
var MOVY_SERVERS = ["miami", "boise", "atlanta", "orlando", "phoenix", "seattle", "denver", "portland", "dallas", "tampa",
  "paris", "cancun", "berlin", "austin", "delhi", "munich"];
// NOT the search list (that is MOVY_SERVERS): only these servers' files were measured by ToastFlix, so only they get its sync badge.
var TOASTFLIX_MEASURED_SERVERS = ["miami", "boise"];
// NuvioTV runs fetches one at a time, so stop asking further servers after this.
var MOVY_SERVERS_BUDGET_MS = 8000;
var MOVY_QUALITIES = ["2160", "1080", "720"];
var MOVY_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

var VIX_DOMAINS_URL = "https://raw.githubusercontent.com/realbestia1/domains/refs/heads/main/domains.json";
var VIX_DEFAULT_BASE = "https://vixsrc.to";
var VIX_UA = "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36";

var TOASTFLIX_URL = "https://toastflix.stremio-italia.eu";
// Audio delay step in NuvioTV is 25 ms. Offsets <= 25 ms are imperceptible (< 1 video frame at 24fps) and considered in sync.
var SYNC_OK_SECONDS = 0.025;
// A speed mismatch below this drifts less than the sync band over a 2-hour film.
var SYNC_RATE_TOLERANCE = SYNC_OK_SECONDS / 7200;
// NuvioTV (>=1.1.0-beta.3) clamps the manual audio delay to ±60000 ms in 25 ms steps.
var NUVIO_DELAY_STEP_MS = 25;
// Largest offset to hand to NuvioTV auto-sync (±60 s).
var AUTO_DELAY_MAX_MS = 60000;
var NUVIO_MAX_DELAY_MS = AUTO_DELAY_MAX_MS;

var AUTOSYNC_API_URL = "https://autosync.stremio-italia.eu/plugin/jobs";
var PRISYNX_SECRET = "prisynx-hmac-secure-2026";
// Frame-rate pairs behind typical release speed changes (NTSC 1000/1001, PAL 25).
var FPS_PAIRS = [[23.976, 24], [24, 25], [23.976, 25]];

var QUALITY_INFO = {
  "2160": { label: "4K", resolution: "3840x2160", bandwidth: 16000000 },
  "1440": { label: "1440p", resolution: "2560x1440", bandwidth: 10000000 },
  "1080": { label: "1080p", resolution: "1920x1080", bandwidth: 6000000 },
  "720": { label: "720p", resolution: "1280x720", bandwidth: 3000000 },
  "480": { label: "480p", resolution: "854x480", bandwidth: 1500000 },
  "360": { label: "360p", resolution: "640x360", bandwidth: 800000 }
};

var ZW_PREFIX = ["\u200B", "\u200C", "\u200D", "\u2060", "\u2061", "\u2062", "\u2063", "\u2064"];

function sortPrefix(qualityKey, syncLevel) {
  var qNum = Number(String(qualityKey || "").replace(/[^0-9]/g, "")) || 0;
  var r = 3;
  if (qNum >= 2160) r = 0;
  else if (qNum >= 1080) r = 1;
  else if (qNum >= 720) r = 2;

  var s = 2;
  if (syncLevel === "green" || syncLevel === 0) s = 0;
  else if (syncLevel === "yellow" || syncLevel === 1) s = 1;
  else if (syncLevel === "red" || syncLevel === 3) s = 3;

  return ZW_PREFIX[r] + ZW_PREFIX[s];
}

var movyCfg = { site: "https://www.racz.to", api: MOVY_API };

function __async(gen) {
  return new Promise(function (resolve, reject) {
    function step(method, arg) {
      var r;
      try {
        r = gen[method](arg);
      } catch (e) {
        reject(e);
        return;
      }
      if (r.done) resolve(r.value);
      else Promise.resolve(r.value).then(function (v) { step("next", v); }, function (e) { step("throw", e); });
    }
    step("next");
  });
}

// ---------------------------------------------------------------- HTTP

function fetchWithTimeout(url, options, ms) {
  // NuvioTV's QuickJS runtime has no timers; its native fetch already has its own timeouts.
  if (typeof setTimeout !== "function") return fetch(url, options);
  return new Promise(function (resolve, reject) {
    var done = false;
    var timer = setTimeout(function () {
      if (!done) { done = true; reject(new Error("Timeout: " + url)); }
    }, ms || 15000);
    fetch(url, options).then(function (res) {
      if (!done) { done = true; clearTimeout(timer); resolve(res); }
    }, function (err) {
      if (!done) { done = true; clearTimeout(timer); reject(err); }
    });
  });
}

function getText(url, headers, ms) {
  return fetchWithTimeout(url, { headers: headers || {} }, ms).then(function (res) {
    if (!res.ok) throw new Error("HTTP " + res.status + " " + url.split("?")[0]);
    return res.text();
  });
}

function getJson(url, headers, ms) {
  return getText(url, headers, ms).then(function (text) { return JSON.parse(text); });
}

function reportUnmeasuredToAutoSync(payload) {
  if (!AUTOSYNC_API_URL) return;
  try {
    fetchWithTimeout(AUTOSYNC_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-PriSynx-Key": PRISYNX_SECRET
      },
      body: JSON.stringify(payload)
    }, 2500).catch(function () {});
  } catch (e) {}
}

function getAutoSyncJobs(mediaKey) {
  if (!AUTOSYNC_API_URL || !mediaKey) return Promise.resolve({ status: null, done: null, stage: null, queueAhead: null });
  var url = AUTOSYNC_API_URL.replace(/\/jobs\/?$/, "/jobs/status") + "?media_key=" + encodeURIComponent(mediaKey);
  return getJson(url, { "Accept": "application/json" }, 2500).then(function (d) {
    if (!d || !d.items || !d.items.length) return { status: null, done: null, stage: null, queueAhead: null };
    var movyItems = d.items.filter(function (it) { return (it.provider || "").toLowerCase() === "movy"; });
    if (!movyItems.length) return { status: null, done: null, stage: null, queueAhead: null };
    var done = movyItems.filter(function (it) { return it.status === "done" && it.result && it.result.status === "ok"; })[0] || null;
    var runningJob = movyItems.filter(function (it) { return it.status === "running"; })[0] || null;
    var queuedJob = movyItems.filter(function (it) { return it.status === "queued"; })[0] || null;
    var incompatible = movyItems.some(function (it) { return it.status === "incompatible"; });
    var failedJob = movyItems.filter(function (it) { return it.status === "failed"; })[0] || null;

    var status = runningJob ? "running" : (queuedJob ? "queued" : (incompatible ? "incompatible" : (failedJob ? "failed" : null)));
    var stage = runningJob ? (runningJob.stage || "tier1") : null;
    var queueAhead = null;
    if (queuedJob) {
      queueAhead = typeof queuedJob.queue_ahead === "number" ? queuedJob.queue_ahead : 0;
      movyItems.forEach(function (it) {
        if (it.status === "queued" && typeof it.queue_ahead === "number" && it.queue_ahead < queueAhead) {
          queueAhead = it.queue_ahead;
        }
      });
    }

    var providerErrors = {};
    movyItems.forEach(function (it) {
      if (it.status === "failed") {
        var rawErr = String(it.error || it.last_error || "errore analisi");
        var msg = rawErr;
        if (/502/i.test(rawErr)) msg = "server offline (502 Bad Gateway)";
        else if (/404/i.test(rawErr)) msg = "audio/video non trovato (404)";
        else if (/403/i.test(rawErr)) msg = "accesso bloccato dal server (403)";
        else if (/timeout/i.test(rawErr)) msg = "timeout connessione";
        else if (/non correlabili/i.test(rawErr)) msg = "tracce non correlabili";
        else msg = rawErr.slice(0, 60);
        providerErrors[(it.provider || "").toLowerCase()] = msg;
      }
    });

    var failedError = failedJob ? (providerErrors[(failedJob.provider || "").toLowerCase()] || failedJob.error || failedJob.last_error) : null;

    return { status: status, done: done, stage: stage, queueAhead: queueAhead, errors: providerErrors, error: failedError };
  }).catch(function () {
    return { status: null, done: null, stage: null, queueAhead: null, errors: {}, error: null };
  });
}

function toQuery(params) {
  return Object.keys(params).map(function (k) {
    return encodeURIComponent(k) + "=" + encodeURIComponent(params[k]).replace(/%20/g, "+");
  }).join("&");
}

function absUrl(uri, base) {
  if (/^https?:\/\//i.test(uri)) return uri;
  var origin = (base.match(/^https?:\/\/[^\/]+/i) || [""])[0];
  if (uri.charAt(0) === "/") return origin + uri;
  return base.split("?")[0].replace(/[^\/]*$/, "") + uri;
}

// ---------------------------------------------------------------- Encoding helpers (no Buffer/atob/TextDecoder needed)

var B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

function base64ToBytes(str) {
  var s = String(str).replace(/-/g, "+").replace(/_/g, "/").replace(/[^A-Za-z0-9+\/]/g, "");
  var out = new Uint8Array(Math.floor(s.length * 3 / 4));
  var buf = 0, bits = 0, n = 0;
  for (var i = 0; i < s.length; i++) {
    buf = ((buf << 6) | B64.indexOf(s.charAt(i))) & 0xffffff;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out[n++] = (buf >> bits) & 255;
    }
  }
  return out.subarray(0, n);
}

function asciiToBase64(str) {
  var out = "", i = 0, n;
  for (; i + 2 < str.length; i += 3) {
    n = (str.charCodeAt(i) << 16) | (str.charCodeAt(i + 1) << 8) | str.charCodeAt(i + 2);
    out += B64.charAt((n >> 18) & 63) + B64.charAt((n >> 12) & 63) + B64.charAt((n >> 6) & 63) + B64.charAt(n & 63);
  }
  if (str.length - i === 1) {
    n = str.charCodeAt(i) << 16;
    out += B64.charAt((n >> 18) & 63) + B64.charAt((n >> 12) & 63) + "==";
  } else if (str.length - i === 2) {
    n = (str.charCodeAt(i) << 16) | (str.charCodeAt(i + 1) << 8);
    out += B64.charAt((n >> 18) & 63) + B64.charAt((n >> 12) & 63) + B64.charAt((n >> 6) & 63) + "=";
  }
  return out;
}

function utf8Decode(bytes) {
  var out = "", i = 0, c, cp;
  while (i < bytes.length) {
    c = bytes[i++];
    if (c < 0x80) {
      out += String.fromCharCode(c);
    } else if (c < 0xe0) {
      out += String.fromCharCode(((c & 31) << 6) | (bytes[i++] & 63));
    } else if (c < 0xf0) {
      out += String.fromCharCode(((c & 15) << 12) | ((bytes[i++] & 63) << 6) | (bytes[i++] & 63));
    } else {
      cp = (((c & 7) << 18) | ((bytes[i++] & 63) << 12) | ((bytes[i++] & 63) << 6) | (bytes[i++] & 63)) - 0x10000;
      out += String.fromCharCode(0xd800 + (cp >> 10), 0xdc00 + (cp & 1023));
    }
  }
  return out;
}

// ---------------------------------------------------------------- Movy payload cipher (ported from movy.js)

var MAGIC = [109, 118, 109, 49]; // "mvm1"

function uHash(e) {
  e >>>= 0;
  e ^= e >>> 16;
  e = Math.imul(e, 0x85ebca6b) >>> 0;
  e ^= e >>> 13;
  e = Math.imul(e, 0xc2b2ae35) >>> 0;
  return (e ^= e >>> 16) >>> 0;
}

function rotl(e, t) {
  e >>>= 0;
  t &= 31;
  return t === 0 ? e >>> 0 : ((e << t) | (e >>> (32 - t))) >>> 0;
}

function initKey(seed, mediaId) {
  var s = new Array(61);
  var h = 0x811c9dc5;
  for (var a = 0; a < seed.length; a++) h = Math.imul(h ^ seed.charCodeAt(a), 0x1000193) >>> 0;
  var i = uHash(uHash(h) ^ uHash((mediaId >>> 0) ^ 0x9e3779b9)) >>> 0;
  for (var e = 0; e < 8; e++) {
    var t = i % 61;
    i = rotl((i + 0x9e3779b9) >>> 0, 7 + (7 & e));
    s[t] = (i ^ uHash(i)) >>> 0;
    i = uHash((i + t) >>> 0);
  }
  return { S: s, acc: uHash(0xa5a5a5a5 ^ i) >>> 0 };
}

function nextWord(state, t) {
  var S = state.S, acc = state.acc, idx = acc % 61;
  var inBounds = idx in S ? -1 : 0;
  var s = ((S[idx] >>> 0) ^ (Math.imul(0x9e3779b9, t + 1) >>> 0)) >>> 0;
  var c = (((acc ^ s) >>> 0) | ((acc & s & inBounds) >>> 0)) >>> 0;
  c = (rotl((c + acc) >>> 0, 31 & idx) ^ rotl(acc, 31 & Math.imul(idx, 7))) >>> 0;
  acc = uHash((c + 0x9e3779b9) >>> 0);
  S[idx] = acc >>> 0;
  state.acc = acc;
  return acc >>> 0;
}

function decryptMovyPayload(encB64, seed, mediaId) {
  var raw = base64ToBytes(encB64);
  var state = initKey(seed, mediaId);
  var out = new Uint8Array(raw.length);
  for (var i = 0, r = 0; i < raw.length; r++) {
    var w = nextWord(state, r);
    for (var b = 0; b < 4 && i < raw.length; b++, i++) out[i] = raw[i] ^ ((w >>> (8 * b)) & 255);
  }
  for (var m = 0; m < MAGIC.length; m++) {
    if (out[m] !== MAGIC[m]) throw new Error("Movy payload magic mismatch");
  }
  return utf8Decode(out.subarray(MAGIC.length));
}

// ---------------------------------------------------------------- TMDB

function resolveTmdbId(rawId, isTv) {
  var id = String(rawId || "").trim().replace(/^tmdb:/i, "");
  if (/^\d+$/.test(id)) return Promise.resolve(id);
  var imdb = (id.match(/tt\d+/) || [])[0];
  if (!imdb) return Promise.resolve(null);
  return getJson(TMDB_BASE + "/find/" + imdb + "?api_key=" + TMDB_KEY + "&external_source=imdb_id", {}, 10000).then(function (d) {
    var list = (isTv ? d.tv_results : d.movie_results) || [];
    return list.length ? String(list[0].id) : null;
  });
}

function tmdbMeta(tmdbId, isTv) {
  var url = TMDB_BASE + "/" + (isTv ? "tv" : "movie") + "/" + tmdbId + "?api_key=" + TMDB_KEY + "&append_to_response=external_ids";
  return getJson(url, {}, 10000).then(function (d) {
    return {
      title: (isTv ? d.name : d.title) || "",
      year: ((isTv ? d.first_air_date : d.release_date) || "").slice(0, 4),
      imdbId: (d.external_ids && d.external_ids.imdb_id) || d.imdb_id || "",
      runtime: d.runtime || (d.episode_run_time && d.episode_run_time[0]) || 90
    };
  });
}

// ---------------------------------------------------------------- Movy sources

// null for labels without a resolution ("Auto", "Hindi", ...).
function qualityKey(q) {
  var s = String(q || "").toLowerCase();
  if (s.indexOf("4k") >= 0) return "2160";
  var m = s.match(/(\d{3,4})p/);
  return m && QUALITY_INFO[m[1]] ? m[1] : null;
}

function movyHeaders(site) {
  var m = String(site || "https://www.racz.to").match(/^https?:\/\/[^\/]+/i);
  var origin = m ? m[0] : "https://www.racz.to";
  return {
    "User-Agent": MOVY_UA,
    "Accept": "*/*",
    "Accept-Language": "it-IT,it;q=0.9,en-US;q=0.8,en;q=0.7",
    "Origin": origin,
    "Referer": origin + "/"
  };
}

// The Movy API lists links even when the file is gone (403), so each playlist is checked before use.
// Range keeps the check small when a link is really an MP4; playlist hosts ignore it.
function getPlaylistHead(url, headers) {
  var h = { "Range": "bytes=0-65535" };
  Object.keys(headers).forEach(function (k) { h[k] = headers[k]; });
  return getText(url, h, 8000).catch(function () { return null; });
}

function masterVariants(body, baseUrl) {
  var lines = body.split(/\r?\n/), out = [];
  for (var i = 0; i < lines.length - 1; i++) {
    if (lines[i].indexOf("#EXT-X-STREAM-INF:") !== 0) continue;
    var width = Number(String(attr(lines[i], "RESOLUTION") || "").split("x")[0]);
    var uri = lines[i + 1].trim();
    var qkey = width >= 3200 ? "2160" : width >= 2400 ? "1440" : width >= 1800 ? "1080" : width >= 1200 ? "720" : width >= 800 ? "480" : width > 0 ? "360" : null;
    if (qkey && uri && uri.charAt(0) !== "#") out.push({ url: absUrl(uri, baseUrl), qkey: qkey });
  }
  return out;
}

function discoverMovyConfig() {
  return __async(function* () {
    for (var i = 0; i < MOVY_SITES.length; i++) {
      try {
        var pageUrl = MOVY_SITES[i].indexOf("/", 8) >= 0 ? MOVY_SITES[i] : MOVY_SITES[i] + "/";
        var res = yield fetchWithTimeout(pageUrl, { headers: { "User-Agent": MOVY_UA, "Accept": "text/html" } }, 8000);
        if (!res.ok) continue;
        var html = yield res.text();
        var site = ((res.url || MOVY_SITES[i]).match(/^https?:\/\/[^\/]+/i) || [MOVY_SITES[i]])[0];
        var apis = (html.match(/https:\/\/api\.[a-z0-9-]+(?:\.[a-z0-9-]+)+/gi) || []).filter(function (u) { return !/tmdb|themoviedb|google|cloudflare/i.test(u); });
        if (apis.length) return { site: site, api: apis[0] };
      } catch (e) {
        console.warn("[MovyITA] Movy site " + MOVY_SITES[i] + ": " + e.message);
      }
    }
    return null;
  }());
}

function getMovySeed(cfg, tmdbId) {
  return getJson(cfg.api + "/seed?mediaId=" + tmdbId, movyHeaders(cfg.site), 10000).then(function (d) {
    if (!d || !d.seed) throw new Error("Movy: no seed");
    return d.seed;
  });
}

function getMovySources(tmdbId, isTv, season, episode, meta) {
  return __async(function* () {
    var cfg = movyCfg, seed;
    try {
      seed = yield getMovySeed(cfg, tmdbId);
    } catch (e) {
      console.warn("[MovyITA] Movy API " + cfg.api + ": " + e.message);
      var found = yield discoverMovyConfig();
      if (!found || (found.api === cfg.api && found.site === cfg.site)) throw e;
      cfg = movyCfg = found;
      seed = yield getMovySeed(cfg, tmdbId);
    }
    var headers = movyHeaders(cfg.site);

    var result = { sources: [], subtitles: [], headers: headers, api: cfg.api };
    var have = {};
    var dirOk = {};
    var started = Date.now();
    for (var n = 0; n < MOVY_SERVERS.length; n++) {
      if (have["2160"] && have["1080"]) break;
      if (n > 0 && Date.now() - started > MOVY_SERVERS_BUDGET_MS) break;
      var server = MOVY_SERVERS[n];
      var add = function (url, qkey) {
        if (have[qkey] || MOVY_QUALITIES.indexOf(qkey) < 0) return;
        have[qkey] = true;
        result.sources.push({
          url: url,
          qkey: qkey,
          server: server.charAt(0).toUpperCase() + server.slice(1),
          measured: TOASTFLIX_MEASURED_SERVERS.indexOf(server) >= 0
        });
      };
      var params = {
        title: encodeURIComponent(meta.title),
        mediaType: isTv ? "tv" : "movie",
        year: meta.year || "",
        tmdbId: String(tmdbId),
        imdbId: meta.imdbId || "",
        enc: "2",
        seed: seed
      };
      if (isTv) {
        params.seasonId = String(season);
        params.episodeId = String(episode);
      }
      try {
        var enc = yield getText(cfg.api + "/" + server + "/sources?" + toQuery(params), headers, n < 2 ? 15000 : 6000);
        if (!enc || !enc.trim()) continue;
        var data = JSON.parse(decryptMovyPayload(enc.trim(), seed, Number(tmdbId)));
        // Non-.m3u8 links are MP4 or embeds: the ITA track can only be attached to HLS.
        var list = (data.sources || []).filter(function (s) { return s && s.url && /\.m3u8(?:$|[?#])/i.test(s.url); });
        for (var j = 0; j < list.length; j++) {
          if (n > 0 && Date.now() - started > MOVY_SERVERS_BUDGET_MS) break;
          var qkey = qualityKey(list[j].quality), url = list[j].url;
          var dir = url.split("?")[0].replace(/[^\/]*$/, "");
          if ((qkey && (have[qkey] || MOVY_QUALITIES.indexOf(qkey) < 0)) || dirOk[dir] === false) continue;
          // Qualities of one title sit in the same folder, so one working playlist vouches for its siblings.
          if (qkey && dirOk[dir]) {
            add(url, qkey);
            continue;
          }
          var body = yield getPlaylistHead(url, headers);
          if (body && body.indexOf("#EXT-X-STREAM-INF") >= 0) {
            masterVariants(body, url).forEach(function (v) { add(v.url, v.qkey); });
          } else if (body && body.indexOf("#EXTINF") >= 0) {
            dirOk[dir] = true;
            if (qkey) add(url, qkey);
          } else {
            dirOk[dir] = false;
            console.warn("[MovyITA] Movy " + server + " " + (list[j].quality || "?") + ": playlist not reachable");
          }
        }
        (data.subtitles || []).forEach(function (sub) {
          if (!sub || !sub.url || result.subtitles.some(function (x) { return x.url === sub.url; })) return;
          result.subtitles.push({ url: sub.url, language: String(sub.language || sub.lang || "en"), name: sub.label || sub.name || sub.language || sub.lang || "Sub" });
        });
      } catch (e) {
        console.warn("[MovyITA] Movy " + server + ": " + e.message);
      }
    }
    return result;
  }());
}

// ---------------------------------------------------------------- vixsrc (StreamingCommunity) Italian audio

// Only read when VIX_DEFAULT_BASE stops answering.
function lookupVixBase() {
  return getText(VIX_DOMAINS_URL + "?_=" + Date.now(), { "Accept": "application/json" }, 6000).then(function (text) {
    var cfg = JSON.parse(text.replace(/("[^"\r\n]+")\s*("[^"]+"\s*:)/g, "$1,$2"));
    var base = String((cfg && cfg.vixsrc) || "").trim().replace(/\/+$/, "");
    return /^https?:\/\//i.test(base) ? base : null;
  }).catch(function () {
    return null;
  });
}

function getVixPayload(base, apiPath) {
  return getJson(base + apiPath + "?lang=it", {
    "User-Agent": VIX_UA,
    "Referer": base + "/",
    "Accept": "application/json",
    "Accept-Language": "it-IT,it;q=0.9,en;q=0.8"
  }, 12000);
}

function attr(line, key) {
  var m = line.match(new RegExp("(?:^|[,:])" + key + "=(\"([^\"]*)\"|[^,]*)"));
  if (!m) return null;
  return m[2] !== undefined ? m[2] : m[1];
}

function mapVixSrcEpisode(tmdbId, imdbId, season, episode) {
  var s = Number(season);
  var e = Number(episode);
  var isLupin = String(tmdbId || "").replace(/^tmdb:/i, "") === "96677" || String(imdbId || "") === "tt2531336";
  if (isLupin) {
    if (s === 1 && e >= 1 && e <= 5) return { season: 1, episode: e };
    if (s === 1 && e >= 6 && e <= 10) return { season: 2, episode: e - 5 };
    if (s === 2 && e >= 1 && e <= 7) return { season: 3, episode: e };
    if (s === 3 && e >= 1 && e <= 8) return { season: 4, episode: e };
  }
  return { season: s, episode: e };
}

function getItalianTracks(tmdbId, isTv, season, episode, imdbId) {
  return __async(function* () {
    var mapped = isTv ? mapVixSrcEpisode(tmdbId, imdbId, season, episode) : null;
    var apiPath = isTv ? "/api/tv/" + tmdbId + "/" + mapped.season + "/" + mapped.episode : "/api/movie/" + tmdbId;
    var base = VIX_DEFAULT_BASE, payload;
    try {
      payload = yield getVixPayload(base, apiPath);
    } catch (e) {
      var alt = yield lookupVixBase();
      if (!alt || alt === base) throw e;
      base = alt;
      payload = yield getVixPayload(base, apiPath);
    }
    if (!payload || !payload.src) return null;

    var embedUrl = absUrl(String(payload.src), base + "/");
    var html = yield getText(embedUrl, { "User-Agent": VIX_UA, "Referer": base + "/" }, 12000);
    var token = (html.match(/'token'\s*:\s*'([^']+)'/) || [])[1];
    var expires = (html.match(/'expires'\s*:\s*'([^']+)'/) || [])[1];
    var playlist = (html.match(/url\s*:\s*'([^']+\/playlist\/\d+[^']*)'/) || [])[1];
    if (!token || !expires || !playlist) return null;
    var fhd = /window\.canPlayFHD\s*=\s*true/.test(html) || /[?&]canPlayFHD=1/.test(embedUrl);

    var masterUrl = playlist + (playlist.indexOf("?") >= 0 ? "&" : "?") + "token=" + encodeURIComponent(token) +
      "&expires=" + encodeURIComponent(expires) + (fhd ? "&h=1" : "") + "&lang=it";
    var master = yield getText(masterUrl, { "User-Agent": VIX_UA, "Referer": embedUrl, "Origin": base }, 12000);

    var audio = null, engAudio = null, subtitles = [];
    var playHeaders = { "User-Agent": VIX_UA, "Referer": embedUrl, "Origin": base };
    master.split(/\r?\n/).forEach(function (line) {
      if (line.indexOf("#EXT-X-MEDIA:") !== 0 || !attr(line, "URI")) return;
      var type = attr(line, "TYPE");
      var lang = String(attr(line, "LANGUAGE") || "").toLowerCase();
      var name = String(attr(line, "NAME") || "");
      if (type === "AUDIO") {
        if (!audio && (lang === "ita" || lang === "it" || /^ita/i.test(name))) {
          audio = { uri: absUrl(attr(line, "URI"), masterUrl) };
        } else if (!engAudio && (lang === "eng" || lang === "en" || /^eng/i.test(name) || /english/i.test(name))) {
          engAudio = { uri: absUrl(attr(line, "URI"), masterUrl) };
        }
      } else if (type === "SUBTITLES") {
        var subUri = absUrl(attr(line, "URI"), masterUrl);
        var forced = /forced/i.test(name + " " + lang) || attr(line, "FORCED") === "YES";
        if (subtitles.some(function (s) { return s.uri === subUri || s.forced === forced; })) return;
        subtitles.push({ uri: subUri, name: name || "Italiano", lang: lang || "ita", forced: forced });
      }
    });
    return audio ? { audio: audio, engAudio: engAudio, subtitles: subtitles, headers: playHeaders } : null;
  }());
}

// ---------------------------------------------------------------- Combined HLS master (data: URI)

function quoteSafe(v) {
  return String(v).replace(/["\r\n]/g, "").replace(/[^\x20-\x7e]/g, "");
}

function buildMasterDataUri(movyUrl, qinfo, ita) {
  // First line ends with a bare CR so mpv's generic m3u parser doesn't grab it; FFmpeg/ExoPlayer accept CR line breaks.
  var lines = ["#EXTM3U\r#EXT-X-VERSION:6", "#EXT-X-INDEPENDENT-SEGMENTS"];
  lines.push('#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID="aud",NAME="Italiano",LANGUAGE="it",DEFAULT=YES,AUTOSELECT=YES,URI="' + quoteSafe(ita.audio.uri) + '"');
  ita.subtitles.forEach(function (s) {
    lines.push('#EXT-X-MEDIA:TYPE=SUBTITLES,GROUP-ID="subs",NAME="' + quoteSafe(s.name) + '",LANGUAGE="it"' +
      ',DEFAULT=NO,AUTOSELECT=' + (s.forced ? "YES" : "NO") + ',FORCED=' + (s.forced ? "YES" : "NO") + ',URI="' + quoteSafe(s.uri) + '"');
  });
  lines.push("#EXT-X-STREAM-INF:BANDWIDTH=" + qinfo.bandwidth + ",RESOLUTION=" + qinfo.resolution + ',AUDIO="aud"' +
    (ita.subtitles.length ? ',SUBTITLES="subs"' : ""));
  lines.push(quoteSafe(movyUrl));
  var text = lines.join("\n") + "\n";
  // Base64 must end with '=' so FFmpeg's decoder stops before the "#.m3u8" hint used for HLS probing.
  if (text.length % 3 === 0) text += "\n";
  // "data://" instead of "data:": mpv only treats proto:// strings as URLs; ExoPlayer still reads the payload after the comma.
  // "/m3u8/" in the media type lets NuvioTV (URL-based MIME detection, ignores "type") pick the HLS source.
  return "data://application/m3u8/;base64," + asciiToBase64(text) + "#.m3u8";
}

// ---------------------------------------------------------------- Entry point

function pad2(n) {
  return (Number(n) < 10 ? "0" : "") + Number(n);
}

function itNumber(n) {
  return String(n).replace(".", ",");
}

function nuvioDelayMs(seconds) {
  return Math.round(Number(seconds) * 1000 / NUVIO_DELAY_STEP_MS) * NUVIO_DELAY_STEP_MS;
}

function formatDelay(ms) {
  return (ms >= 0 ? "+" : "") + itNumber(ms / 1000) + " s";
}

function speedLabel(rate) {
  if (Math.abs(rate - 1) <= SYNC_RATE_TOLERANCE) return "stessa velocit\u00E0";
  for (var i = 0; i < FPS_PAIRS.length; i++) {
    var ratio = FPS_PAIRS[i][0] / FPS_PAIRS[i][1];
    if (Math.abs(rate - ratio) < 0.0003 || Math.abs(rate - 1 / ratio) < 0.0003) {
      return itNumber(FPS_PAIRS[i][0]) + "\u2194" + itNumber(FPS_PAIRS[i][1]) + " fps";
    }
  }
  return "velocit\u00E0 \u00D7" + itNumber(Math.round(rate * 10000) / 10000);
}

// `tag` is the short form shown in the stream name next to the emoji.
function classifySync(d) {
  if (d.status !== "ok") {
    return d.status === "incompatible"
      ? { level: "red", reason: "versioni audio/video diverse", tag: "versioni diverse" }
      : { level: "red", reason: "sync non calcolabile", tag: "sync n/d" };
  }
  var rate = Number(d.rate || 1);
  if (Math.abs(rate - 1) > SYNC_RATE_TOLERANCE) return { level: "red", reason: "velocit\u00E0 diversa", tag: speedLabel(rate) };
  if (d.has_cuts) return { level: "red", reason: "versioni con tagli diversi", tag: "tagli" };
  var offset = Number(d.offset || 0);
  if (Math.abs(offset) <= SYNC_OK_SECONDS) return { level: "green", tag: "in sync" };
  var delayMs = nuvioDelayMs(offset);
  // Oltre il limite di NuvioTV: resta guardabile con un player esterno impostando il ritardo a mano.
  if (Math.abs(delayMs) > NUVIO_MAX_DELAY_MS) return { level: "red", tooBig: true, delayMs: delayMs, reason: "offset oltre " + (NUVIO_MAX_DELAY_MS / 1000) + " s", tag: formatDelay(delayMs) };
  return { level: "yellow", delayMs: delayMs, tag: formatDelay(delayMs) };
}

function syncFromAutoJobs(aj, d) {
  if (aj && aj.done) {
    var s = classifySync(aj.done.result);
    s.info = {
      status: aj.done.result.status,
      offsetMs: aj.done.result.offset == null ? null : Math.round(Number(aj.done.result.offset) * 1000),
      rate: Number(aj.done.result.rate || 1),
      hasCuts: !!aj.done.result.has_cuts
    };
    return s;
  }
  if (aj && aj.status === "running") {
    var isTier2 = aj.stage === "tier2";
    return {
      level: "yellow",
      jobStatus: "running",
      stage: aj.stage,
      reason: isTier2 ? "scansione su 7 punti in corso" : "calcolo in corso",
      tag: isTier2 ? "analisi approfondita" : "in calcolo (~10s)"
    };
  }
  if (aj && aj.status === "queued") {
    var qTag = (aj.queueAhead === 0) ? "prossimo in coda" : ((aj.queueAhead + 1) + "\u00B0 in coda");
    return {
      level: "yellow",
      jobStatus: "queued",
      queueAhead: aj.queueAhead,
      reason: "in coda",
      tag: qTag
    };
  }
  if ((aj && aj.status === "incompatible") || (d && d.status === "incompatible")) {
    return { level: "red", reason: "versioni audio/video diverse", tag: "versioni diverse" };
  }
  if (aj && aj.status === "failed") {
    return {
      level: "red",
      jobStatus: "failed",
      reason: aj.error || "errore analisi traccia",
      tag: "fallito"
    };
  }
  return { level: "yellow", jobStatus: "new", reason: "offset da misurare", tag: "da misurare" };
}

// Offsets measured by ToastFlix for Movy video vs vixsrc audio; positive offset = audio must be delayed.
function getSyncStatus(meta, isTv, season, episode) {
  if (!meta.imdbId) return Promise.resolve({ level: "red", reason: "titolo senza IMDb", tag: "no IMDb" });
  var mediaKey = (isTv ? "series" : "movie") + ":" + meta.imdbId + ":" + (isTv ? Number(season) : 0) + ":" + (isTv ? Number(episode) : 0);
  var url = TOASTFLIX_URL + "/dual/offset/status?imdb=" + encodeURIComponent(meta.imdbId) +
    "&type=" + (isTv ? "series" : "movie") + "&season=" + (isTv ? Number(season) : 0) +
    "&episode=" + (isTv ? Number(episode) : 0) + "&provider=movy&audio_source=vixsrc";
  return getJson(url, { "Accept": "application/json" }, 4000).then(function (d) {
    if (d && d.found && d.status === "ok") {
      var sync = classifySync(d);
      sync.info = {
        status: d.status,
        offsetMs: d.offset == null ? null : Math.round(Number(d.offset) * 1000),
        rate: Number(d.rate || 1),
        hasCuts: !!d.has_cuts
      };
      return sync;
    }
    // Check AutoSync directly (if ToastFlix returned not found or incompatible)
    return getAutoSyncJobs(mediaKey).then(function (aj) {
      return syncFromAutoJobs(aj, d);
    });
  }).catch(function (e) {
    console.warn("[MovyITA] ToastFlix sync status warning (" + e.message + "), fallback ad AutoSync...");
    return getAutoSyncJobs(mediaKey).then(function (aj) {
      return syncFromAutoJobs(aj, null);
    }).catch(function () {
      return { level: "unknown", reason: "sync n/d", tag: "sync n/d" };
    });
  });
}

// Only a constant delay can be applied automatically: same speed, no cuts, within AUTO_DELAY_MAX_MS.
// If offset is within 25 ms (imperceptible / 0 delay step), return 0 so no unnecessary audio offset is applied.
function autoDelayMs(info) {
  if (!info || info.status !== "ok" || info.hasCuts || info.offsetMs == null) return undefined;
  if (Math.abs(info.rate - 1) > SYNC_RATE_TOLERANCE || Math.abs(info.offsetMs) > AUTO_DELAY_MAX_MS) return undefined;
  if (Math.abs(info.offsetMs) <= SYNC_OK_SECONDS * 1000) return 0;
  return nuvioDelayMs(info.offsetMs / 1000);
}

function syncBadge(sync) {
  var icon = { green: "\uD83D\uDD0A\u2705", yellow: "\u23F1\uFE0F", red: "\u26D4" }[sync.level] || "\u2754";
  if (sync.jobStatus === "running") {
    icon = sync.stage === "tier2" ? "\uD83D\uDD2C" : "\u2699\uFE0F";
  } else if (sync.jobStatus === "queued" || sync.jobStatus === "new") {
    icon = "\u23F3";
  } else if (sync.jobStatus === "failed") {
    icon = "\u274C";
  }
  var short = icon + " " + sync.tag;
  if (sync.level === "green") return { short: short, line: icon + " Audio in sync" };
  if (sync.level === "yellow" && sync.delayMs !== undefined) {
    return { short: short, line: icon + " Ritardo audio " + formatDelay(sync.delayMs) + " applicato in automatico (NuvioTV); altrimenti impostalo a mano" };
  }
  if (sync.jobStatus === "failed") {
    return {
      short: "\u274C Fallito",
      line: "\u274C AutoSync fallito (" + (sync.reason || "errore") + ") \u00B7 Prova audio originale o imposta a mano"
    };
  }
  if (sync.jobStatus === "running") {
    if (sync.stage === "tier2") {
      return {
        short: short,
        line: icon + " FastPass non conclusivo: scansione approfondita su 7 punti in corso (~30s)... Riapri a breve."
      };
    }
    return {
      short: short,
      line: icon + " AutoSync sta analizzando le tracce audio in background (~10s)... Riapri tra poco."
    };
  }
  if (sync.jobStatus === "queued") {
    if (sync.queueAhead === 0) {
      return {
        short: short,
        line: icon + " Prossimo in coda su AutoSync (calcolo a breve)... Riapri tra poco."
      };
    }
    var qAhead = typeof sync.queueAhead === "number" ? sync.queueAhead : 1;
    var reqWord = qAhead === 1 ? "richiesta prima della tua" : "richieste prima della tua";
    return {
      short: short,
      line: icon + " In coda su AutoSync (" + qAhead + " " + reqWord + ")... Riapri tra poco."
    };
  }
  if (sync.jobStatus === "new") {
    return { short: short, line: icon + " Misurazione offset avviata in background (~10s). Riapri a breve." };
  }
  if (sync.tooBig) {
    return {
      short: "\u26A0\uFE0F " + sync.tag + " \u00B7 player esterno",
      line: "\u26A0\uFE0F Offset " + formatDelay(sync.delayMs) + " oltre il limite di NuvioTV (\u00B1" + (NUVIO_MAX_DELAY_MS / 1000) +
        " s): usa un player esterno (es. VLC, Just Player) e imposta a mano il ritardo audio, oppure scegli l\u0027audio originale"
    };
  }
  if (sync.level === "red") return { short: short, line: icon + " Audio non in sync, non riproducibile (" + sync.reason + ")" };
  return { short: short, line: icon + " Sync audio non verificato (" + sync.reason + ")" };
}

function syncInfoLine(info) {
  if (info.status !== "ok") return "\u23F1\uFE0F offset n/d \u00B7 \uD83C\uDF9E\uFE0F velocit\u00E0 n/d";
  var line = "\u23F1\uFE0F offset " + formatDelay(nuvioDelayMs((info.offsetMs || 0) / 1000)) + " \u00B7 \uD83C\uDF9E\uFE0F " + speedLabel(info.rate);
  return info.hasCuts ? line + " \u00B7 \u2702\uFE0F tagli" : line;
}

function getStreams(tmdbId, mediaType, season, episode) {
  console.log("[MovyITA] getStreams id=" + tmdbId + " type=" + mediaType + " s=" + season + " e=" + episode);
  return __async(function* () {
    var isTv = mediaType === "tv" || mediaType === "series" || mediaType === "show";
    if (isTv && (season == null || episode == null)) return [];
    var id = yield resolveTmdbId(tmdbId, isTv);
    if (!id) {
      console.warn("[MovyITA] unsupported id: " + tmdbId);
      return [];
    }

    var meta = yield tmdbMeta(id, isTv);
    if (!meta.title) return [];

    var results = yield Promise.all([
      getMovySources(id, isTv, season, episode, meta).catch(function (e) {
        console.warn("[MovyITA] Movy failed: " + e.message);
        return { sources: [], subtitles: [] };
      }),
      getItalianTracks(id, isTv, season, episode, meta.imdbId).catch(function (e) {
        console.warn("[MovyITA] SC/vixsrc failed: " + e.message);
        return null;
      }),
      getSyncStatus(meta, isTv, season, episode)
    ]);
    var movy = results[0], ita = results[1], measuredSync = results[2];
    var unmeasuredSync = measuredSync.jobStatus ? measuredSync : { level: "unknown", reason: "server con file diverso da Miami", tag: "non misurato" };
    if (!movy.sources.length) {
      console.warn("[MovyITA] no Movy sources for " + meta.title);
      return [];
    }

    // Trigger background measurement on AutoSync if offset not yet established (and not confirmed incompatible)
    if (ita && (!measuredSync.info || measuredSync.info.status !== "ok") && measuredSync.jobStatus !== "incompatible" && movy.sources.length) {
      var byServer = {};
      movy.sources.forEach(function (s) {
        if (Number(s.qkey) < 1080) return;
        if (!byServer[s.server]) byServer[s.server] = [];
        byServer[s.server].push({ resolution: Number(s.qkey), url: s.url });
      });
      var autoItems = Object.keys(byServer).slice(0, 1).map(function (srv) {
        return {
          provider: "movy",
          server: srv,
          video_duration: (meta.runtime || 90) * 60,
          headers: movy.headers || {},
          renditions: byServer[srv]
        };
      });
      if (autoItems.length) {
        var tracks = [
          { lang: "ita", base_url: ita.audio.uri, headers: ita.headers || {}, source: "vixsrc" }
        ];
        if (ita.engAudio && ita.engAudio.uri) {
          tracks.push({ lang: "eng", base_url: ita.engAudio.uri, headers: ita.headers || {}, source: "vixsrc" });
        }
        reportUnmeasuredToAutoSync({
          media_key: (isTv ? "series" : "movie") + ":" + meta.imdbId + ":" + (isTv ? Number(season) : 0) + ":" + (isTv ? Number(episode) : 0),
          audio_tracks: tracks,
          audio: {
            source: "vixsrc",
            base_url: ita.audio.uri,
            headers: ita.headers || {}
          },
          items: autoItems
        });
      }
    }

    var heading = "\uD83D\uDCC1 " + meta.title + (isTv ? " S" + pad2(season) + "E" + pad2(episode) : "") + (meta.year ? " (" + meta.year + ")" : "");
    var allSubtitles = [];
    if (ita && Array.isArray(ita.subtitles)) {
      ita.subtitles.forEach(function (s) {
        allSubtitles.push({
          url: s.uri,
          name: s.name || (s.forced ? "Italiano (Forced)" : "Italiano"),
          language: s.lang || "ita"
        });
      });
    }
    if (Array.isArray(movy.subtitles)) {
      movy.subtitles.forEach(function (s) {
        if (!allSubtitles.some(function (x) { return x.url === s.url; })) {
          allSubtitles.push({
            url: s.url,
            name: s.name || s.label || "Sub",
            language: s.language || s.lang || "en"
          });
        }
      });
    }

    var streams = movy.sources.map(function (src) {
      var q = QUALITY_INFO[src.qkey];
      var sync = src.measured ? measuredSync : unmeasuredSync, badge = syncBadge(sync);
      var details = (ita
        ? badge.line + (sync.info ? "\n" + syncInfoLine(sync.info) : "") + "\n\uD83C\uDDEE\uD83C\uDDF9 Audio ITA (SC) + \uD83C\uDF0D originale"
        : "\uD83C\uDF0D Solo audio originale (ITA non trovato)") +
        "\n\uD83C\uDFAC Movy \u00B7 " + src.server + (ita && ita.subtitles.length ? " \u00B7 Sub ITA" : "");
      return {
        name: sortPrefix(src.qkey, ita ? sync.level : "unknown") + "🎬 MovyITA " + q.label + (ita ? " \uD83C\uDDEE\uD83C\uDDF9 " + badge.short : ""),
        title: heading + "\n" + details,
        // Text under the name: NuvioTV shows `size + language` (instead of `title`), Nuvio Mobile shows
        // `quality + size + language` and ignores `title`. So the details go in `size` for both apps.
        size: details,
        url: ita ? buildMasterDataUri(src.url, q, ita) : src.url,
        quality: q.label,
        type: "hls",
        provider: "movyita",
        headers: movy.headers,
        subtitles: allSubtitles.length ? allSubtitles : undefined,
        audioSync: ita ? sync.info : undefined,
        // NuvioTV adds it to the device audio delay (>0 = audio later); other apps ignore it.
        // audioDelayLanguage: the delay only applies to the ITA tracks (audio + subtitles from vixsrc), not to the original audio.
        behaviorHints: ita && autoDelayMs(sync.info) !== undefined ? { audioDelayMs: autoDelayMs(sync.info), audioDelayLanguage: "it" } : undefined,
        _rank: Number(src.qkey)
      };
    });
    streams.sort(function (a, b) { return b._rank - a._rank; });
    streams.forEach(function (s) { delete s._rank; });
    console.log("[MovyITA] " + streams.length + " stream(s) via " + movy.api + ", ITA audio: " + (ita ? "yes" : "no") + ", sync: " + measuredSync.level);
    return streams;
  }()).catch(function (e) {
    console.error("[MovyITA] " + e.message);
    return [];
  });
}

if (typeof module !== "undefined" && module.exports) module.exports = { getStreams: getStreams, discoverMovyConfig: discoverMovyConfig };
if (typeof globalThis !== "undefined") globalThis.getStreams = getStreams;

}, 12000);


/* ===== PROVIDER: vixsrc (VixSrc, maxTimerMs=6000) ===== */
var __smartProv_vixsrc = __smartLoadProvider(function(module, exports, require, global, process, setTimeout, fetch) {
// VixSrc - Nuvio provider: Direct streaming from VixSrc in HD/FHD with multi-audio and Italian tracks.
// Written without async/await (generators via __async) so it runs seamlessly on Hermes and QuickJS plugin runtimes.

var TMDB_KEY = (typeof TMDB_API_KEY !== "undefined" && TMDB_API_KEY) ? TMDB_API_KEY : "68e094699525b18a70bab2f86b1fa706";
var TMDB_BASE = "https://api.themoviedb.org/3";

var VIX_DOMAINS_URL = "https://raw.githubusercontent.com/realbestia1/domains/refs/heads/main/domains.json";
var VIX_DEFAULT_BASE = "https://vixsrc.to";
var VIX_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
var REQUEST_TIMEOUT_MS = 12000;

var ZW_PREFIX = ["\u200B", "\u200C", "\u200D", "\u2060", "\u2061", "\u2062", "\u2063", "\u2064"];

function sortPrefix(qualityKey, syncLevel) {
  var qNum = Number(String(qualityKey || "").replace(/[^0-9]/g, "")) || 0;
  var r = 3;
  if (qNum >= 2160) r = 0;
  else if (qNum >= 1080) r = 1;
  else if (qNum >= 720) r = 2;

  var s = 2;
  if (syncLevel === "green" || syncLevel === 0) s = 0;
  else if (syncLevel === "yellow" || syncLevel === 1) s = 1;
  else if (syncLevel === "red" || syncLevel === 3) s = 3;

  return ZW_PREFIX[r] + ZW_PREFIX[s];
}

var FLAGS = {
  af: "\uD83C\uDDFF\uD83C\uDDE6", ar: "\uD83C\uDDF8\uD83C\uDDE6", az: "\uD83C\uDDE6\uD83C\uDDFF",
  bg: "\uD83C\uDDE7\uD83C\uDDEC", bn: "\uD83C\uDDE7\uD83C\uDDE9", bs: "\uD83C\uDDE7\uD83C\uDDE6",
  ca: "\uD83C\uDDEA\uD83C\uDDF8", cs: "\uD83C\uDDE8\uD83C\uDDFF", da: "\uD83C\uDDE9\uD83C\uDDF0",
  de: "\uD83C\uDDE9\uD83C\uDDEA", el: "\uD83C\uDDEC\uD83C\uDDF7", en: "\uD83C\uDDEC\uD83C\uDDE7",
  es: "\uD83C\uDDEA\uD83C\uDDF8", et: "\uD83C\uDDEA\uD83C\uDDEA", eu: "\uD83C\uDDEA\uD83C\uDDF8",
  fa: "\uD83C\uDDEE\uD83C\uDDF7", fi: "\uD83C\uDDE8\uD83C\uDDEE", fr: "\uD83C\uDDE8\uD83C\uDDF7",
  he: "\uD83C\uDDEE\uD83C\uDDF1", hi: "\uD83C\uDDEE\uD83C\uDDF3", hr: "\uD83C\uDDED\uD83C\uDDF7",
  hu: "\uD83C\uDDED\uD83C\uDDFA", id: "\uD83C\uDDEE\uD83C\uDDE9", is: "\uD83C\uDDEE\uD83C\uDDF8",
  it: "\uD83C\uDDEE\uD83C\uDDF9", ja: "\uD83C\uDDEF\uD83C\uDDF5", ka: "\uD83C\uDDEC\uD83C\uDDEA",
  ko: "\uD83C\uDDF0\uD83C\uDDF7", lt: "\uD83C\uDDF1\uD83C\uDDF9", lv: "\uD83C\uDDF1\uD83C\uDDFB",
  ml: "\uD83C\uDDEE\uD83C\uDDF3", ms: "\uD83C\uDDF2\uD83C\uDDFE", nl: "\uD83C\uDDF3\uD83C\uDDF1",
  no: "\uD83C\uDDF3\uD83C\uDDF4", pl: "\uD83C\uDDF5\uD83C\uDDF1", pt: "\uD83C\uDDF5\uD83C\uDDF9",
  "pt-br": "\uD83C\uDDE7\uD83C\uDDF7", ro: "\uD83C\uDDF7\uD83C\uDDF4", ru: "\uD83C\uDDF7\uD83C\uDDFA",
  sk: "\uD83C\uDDF8\uD83C\uDDF0", sl: "\uD83C\uDDF8\uD83C\uDDEE", sq: "\uD83C\uDDE6\uD83C\uDDF1",
  sr: "\uD83C\uDDF7\uD83C\uDDF8", sv: "\uD83C\uDDF8\uD83C\uDDEA", ta: "\uD83C\uDDEE\uD83C\uDDF3",
  te: "\uD83C\uDDEE\uD83C\uDDF3", th: "\uD83C\uDDF9\uD83C\uDDED", tr: "\uD83C\uDDF9\uD83C\uDDF7",
  uk: "\uD83C\uDDFA\uD83C\uDDE6", ur: "\uD83C\uDDF5\uD83C\uDDF0", vi: "\uD83C\uDDF5\uD83C\uDDF3",
  zh: "\uD83C\uDDE8\uD83C\uDDF3"
};

var ALIASES = {
  ara: "ar", arabic: "ar", ces: "cs", cze: "cs", czech: "cs", dan: "da", danish: "da",
  deu: "de", ger: "de", german: "de", ell: "el", gre: "el", greek: "el", eng: "en", english: "en",
  spa: "es", spanish: "es", fin: "fi", finnish: "fi", fra: "fr", fre: "fr", french: "fr",
  heb: "he", hebrew: "he", hin: "hi", hindi: "hi", hun: "hu", hungarian: "hu", ind: "id", indonesian: "id",
  ita: "it", italian: "it", italiano: "it", jpn: "ja", japanese: "ja", kor: "ko", korean: "ko",
  nld: "nl", dut: "nl", dutch: "nl", nor: "no", norwegian: "no", pl: "pl", polish: "pl",
  por: "pt", portuguese: "pt", "por-br": "pt-br", ron: "ro", rum: "ro", romanian: "ro",
  rus: "ru", russian: "ru", swe: "sv", swedish: "sv", tha: "th", thai: "th", tur: "tr", turkish: "tr",
  ukr: "uk", ukrainian: "uk", vie: "vi", vietnamese: "vi", zho: "zh", chi: "zh", chinese: "zh"
};

function normalizeLang(v) {
  return String(v || "").toLowerCase().replace(/_/g, "-")
    .replace(/^\s*(?:forced|cc|sdh)[-\s]+/, "")
    .replace(/\s*(?:\[(?:forced|cc|sdh)\]|\((?:forced|cc|sdh)\))\s*/g, "")
    .replace(/\s*,\s*(?:forced|cc|sdh).*$/, "").trim();
}

function languageFlag(lang, name) {
  var candidates = [lang, name];
  for (var i = 0; i < candidates.length; i++) {
    var v = normalizeLang(candidates[i]);
    if (!v) continue;
    var exact = ALIASES[v] || v;
    var base = ALIASES[v.split("-")[0]] || v.split("-")[0];
    if (FLAGS[exact]) return FLAGS[exact];
    if (FLAGS[base]) return FLAGS[base];
  }
  return "";
}

function subtitleSummary(tracks) {
  if (!tracks || !tracks.length) return "";
  var flags = [];
  tracks.forEach(function (t) {
    var f = languageFlag(t.lang || t.LANGUAGE, t.name || t.NAME);
    if (f && flags.indexOf(f) === -1) flags.push(f);
  });
  flags.sort(function (a, b) {
    var p = function (flag) { return flag === FLAGS.it ? 0 : (flag === FLAGS.en ? 1 : 2); };
    return p(a) - p(b) || (a < b ? -1 : a > b ? 1 : 0);
  });
  var shown = flags.slice(0, 10);
  if (!shown.length) return "";
  var hidden = flags.length - shown.length;
  return "\uD83D\uDCAC " + shown.join(" ") + (hidden > 0 ? " +" + hidden : "") + " (" + flags.length + ")";
}

function __async(gen) {
  return new Promise(function (resolve, reject) {
    function step(method, arg) {
      var r;
      try {
        r = gen[method](arg);
      } catch (e) {
        reject(e);
        return;
      }
      if (r.done) resolve(r.value);
      else Promise.resolve(r.value).then(function (v) { step("next", v); }, function (e) { step("throw", e); });
    }
    step("next");
  });
}

function pad2(n) { return (n < 10 ? "0" : "") + n; }

// ---------------------------------------------------------------- HTTP

function fetchWithTimeout(url, options, ms) {
  if (typeof setTimeout !== "function") return fetch(url, options);
  return new Promise(function (resolve, reject) {
    var done = false;
    var timer = setTimeout(function () {
      if (!done) { done = true; reject(new Error("Timeout: " + url)); }
    }, ms || REQUEST_TIMEOUT_MS);
    fetch(url, options).then(function (res) {
      if (!done) { done = true; clearTimeout(timer); resolve(res); }
    }, function (err) {
      if (!done) { done = true; clearTimeout(timer); reject(err); }
    });
  });
}

function send(url, options, ms) {
  return fetchWithTimeout(url, options, ms).then(function (res) {
    if (!res.ok) throw new Error("HTTP " + res.status + " " + url.split("?")[0]);
    return res;
  });
}

function getText(url, headers, ms) {
  return send(url, { headers: headers || {} }, ms).then(function (res) { return res.text(); });
}

function getJson(url, headers, ms) {
  return getText(url, headers, ms).then(function (text) { return JSON.parse(text); });
}

// ---------------------------------------------------------------- Base64 Helpers

var B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

function bytesToBase64(bytes) {
  var out = "", i = 0, n;
  for (; i + 2 < bytes.length; i += 3) {
    n = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];
    out += B64.charAt((n >> 18) & 63) + B64.charAt((n >> 12) & 63) + B64.charAt((n >> 6) & 63) + B64.charAt(n & 63);
  }
  if (bytes.length - i === 1) {
    n = bytes[i] << 16;
    out += B64.charAt((n >> 18) & 63) + B64.charAt((n >> 12) & 63) + "==";
  } else if (bytes.length - i === 2) {
    n = (bytes[i] << 16) | (bytes[i + 1] << 8);
    out += B64.charAt((n >> 18) & 63) + B64.charAt((n >> 12) & 63) + B64.charAt((n >> 6) & 63) + "=";
  }
  return out;
}

function asciiToBase64(str) {
  var bytes = new Array(str.length);
  for (var i = 0; i < str.length; i++) bytes[i] = str.charCodeAt(i) & 255;
  return bytesToBase64(bytes);
}

// ---------------------------------------------------------------- TMDB & ID Resolution

function resolveMediaIds(rawId, isTv) {
  var raw = String(rawId || "").trim().replace(/^tmdb:/i, "");
  var isNum = /^\d+$/.test(raw);
  var imdbMatch = (raw.match(/tt\d+/) || [])[0];

  var fallback = {
    tmdbId: isNum ? raw : null,
    imdbId: imdbMatch || null,
    title: "",
    year: ""
  };

  if (isNum) {
    var url = TMDB_BASE + "/" + (isTv ? "tv" : "movie") + "/" + raw + "?api_key=" + TMDB_KEY + (isTv ? "&append_to_response=external_ids" : "");
    return getJson(url, {}, 5000).then(function (d) {
      var imdbId = (d && (d.imdb_id || (d.external_ids && d.external_ids.imdb_id))) || null;
      return {
        tmdbId: raw,
        imdbId: imdbId,
        title: (isTv ? d.name : d.title) || "",
        year: ((isTv ? d.first_air_date : d.release_date) || "").slice(0, 4)
      };
    }).catch(function () {
      return fallback;
    });
  }

  if (imdbMatch) {
    return getJson(TMDB_BASE + "/find/" + imdbMatch + "?api_key=" + TMDB_KEY + "&external_source=imdb_id", {}, 5000).then(function (d) {
      var list = (isTv ? d.tv_results : d.movie_results) || [];
      var first = list.length ? list[0] : null;
      var tmdbId = first ? String(first.id) : null;
      var title = (first ? (isTv ? first.name : first.title) : "") || "";
      var year = ((first ? (isTv ? first.first_air_date : first.release_date) : "") || "").slice(0, 4);
      return {
        tmdbId: tmdbId,
        imdbId: imdbMatch,
        title: title,
        year: year
      };
    }).catch(function () {
      return fallback;
    });
  }

  return Promise.resolve(fallback);
}

// ---------------------------------------------------------------- VixSrc Engine

function lookupVixBase() {
  return getText(VIX_DOMAINS_URL + "?_=" + Date.now(), { "Accept": "application/json" }, 6000).then(function (text) {
    var cfg = JSON.parse(text.replace(/("[^"\r\n]+")\s*("[^"]+"\s*:)/g, "$1,$2"));
    var base = String((cfg && cfg.vixsrc) || "").trim().replace(/\/+$/, "");
    return /^https?:\/\//i.test(base) ? base : null;
  }).catch(function () {
    return null;
  });
}

function getVixPayload(base, apiPath) {
  var sep = apiPath.indexOf("?") >= 0 ? "&" : "?";
  return getJson(base + apiPath + sep + "lang=it&_=" + Date.now(), {
    "User-Agent": VIX_UA,
    "Referer": base + "/",
    "Accept": "application/json",
    "Accept-Language": "it-IT,it;q=0.9,en;q=0.8"
  }, REQUEST_TIMEOUT_MS);
}

function absUrl(uri, base) {
  if (!uri) return "";
  if (/^https?:\/\//i.test(uri)) return uri;
  var origin = (base.match(/^https?:\/\/[^\/]+/i) || [""])[0];
  if (uri.charAt(0) === "/") return origin + uri;
  return base.split("?")[0].replace(/[^\/]*$/, "") + uri;
}

function objectAt(source, start) {
  var depth = 0;
  var quote = "";
  for (var i = start; i < source.length; i++) {
    var char = source[i];
    if (quote) {
      if (char === "\\") i++;
      else if (char === quote) quote = "";
    } else if (char === '"' || char === "'") {
      quote = char;
    } else if (source.slice(i, i + 2) === "//") {
      var end = source.indexOf("\n", i + 2);
      if (end === -1) break;
      i = end;
    } else if (source.slice(i, i + 2) === "/*") {
      var end = source.indexOf("*/", i + 2);
      if (end === -1) break;
      i = end + 1;
    } else if (char === "{") {
      depth++;
    } else if (char === "}" && --depth === 0) {
      return source.slice(start, i + 1);
    }
  }
  throw new Error("Incomplete VixSrc player configuration");
}

function decodeString(value) {
  return value.slice(1, -1).replace(/\\(?:u([\da-f]{4})|x([\da-f]{2})|([\s\S]))/gi, function (match, unicode, hex, char) {
    if (unicode || hex) return String.fromCharCode(parseInt(unicode || hex, 16));
    var escapes = { n: "\n", r: "\r", t: "\t", b: "\b", f: "\f" };
    return Object.prototype.hasOwnProperty.call(escapes, char) ? escapes[char] : char;
  });
}

function readLiterals(source) {
  var values = Object.create(null);
  var pattern = /(?:"(\w+)"|'(\w+)'|\b(\w+))\s*:\s*("(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|\d+)/g;
  var match;
  while ((match = pattern.exec(source)) !== null) {
    var raw = match[4];
    values[match[1] || match[2] || match[3]] = /^['"]/.test(raw) ? decodeString(raw) : raw;
  }
  return values;
}

function extractPlaylist(html, base) {
  var assignment = /\bwindow\.masterPlaylist\s*=\s*\{/.exec(html);
  if (!assignment) throw new Error("VixSrc player has no master playlist");
  var master = objectAt(html, assignment.index + assignment[0].length - 1);
  var paramsMatch = /(?:\bparams|"params"|'params')\s*:\s*\{/.exec(master);
  if (!paramsMatch) throw new Error("VixSrc player has no playlist parameters");
  var paramsBlock = objectAt(master, paramsMatch.index + paramsMatch[0].length - 1);
  var params = readLiterals(paramsBlock);
  var fields = readLiterals(master.replace(paramsBlock, "{}"));
  if (!fields.url || !params.token || !/^\d+$/.test(params.expires || "")) {
    throw new Error("VixSrc player has incomplete playlist credentials");
  }

  var basePl = absUrl(fields.url, base).split("#")[0];
  var queryStart = basePl.indexOf("?");
  var path = queryStart === -1 ? basePl : basePl.slice(0, queryStart);
  var query = queryStart === -1 ? [] : basePl.slice(queryStart + 1).split("&").filter(Boolean);
  if (!/\.m3u8$/i.test(path)) path = path.replace(/\/$/, "") + ".m3u8";
  if (/\bwindow\.canPlayFHD\s*=\s*true\b/.test(html) || /\bcanPlayFHD\s*=\s*true\b/.test(html)) params.h = "1";

  var keys = Object.keys(params).filter(function (key) { return params[key] !== ""; });
  var retained = query.filter(function (part) { return keys.indexOf(decodeURIComponent(part.split("=")[0])) === -1; });
  var signed = keys.map(function (key) { return encodeURIComponent(key) + "=" + encodeURIComponent(params[key]); });
  return path + "?" + retained.concat(signed).join("&");
}

function attributes(line) {
  var result = Object.create(null);
  var pattern = /(?:^|,)([A-Z0-9-]+)=("([^"]*)"|([^,]*))/g;
  var match;
  var source = line.slice(line.indexOf(":") + 1);
  while ((match = pattern.exec(source))) {
    result[match[1]] = match[3] !== undefined ? match[3] : match[4];
  }
  return result;
}

function formatBitrate(bps) {
  if (!bps) return "";
  if (bps >= 1000000) {
    var mbps = bps / 1000000;
    return (mbps >= 10 ? mbps.toFixed(1) : mbps.toFixed(2)).replace(/\.0+$/, "") + " Mbps";
  }
  return Math.round(bps / 1000) + " kbps";
}

function codecLabel(codecs) {
  var labels = [];
  var list = (codecs || "").split(",");
  for (var i = 0; i < list.length; i++) {
    var codec = list[i].trim().toLowerCase();
    var label = "";
    if (/^(?:avc1|avc3)/.test(codec)) label = "H.264";
    else if (/^(?:hev1|hvc1)/.test(codec)) label = "HEVC";
    else if (/^av01/.test(codec)) label = "AV1";
    else if (/^vp09/.test(codec)) label = "VP9";
    else if (/^mp4a/.test(codec)) label = "AAC";
    else if (/^ec-3/.test(codec)) label = "E-AC-3";
    else if (/^ac-3/.test(codec)) label = "AC-3";
    else if (/^opus/.test(codec)) label = "Opus";
    if (label && labels.indexOf(label) === -1) labels.push(label);
  }
  return labels.join(" / ");
}

function buildInlineVariantUri(variant, commonTags, base) {
  var lines = ["#EXTM3U\r#EXT-X-VERSION:6", "#EXT-X-INDEPENDENT-SEGMENTS"];
  commonTags.forEach(function (t) {
    if (!t.startsWith("#EXT-X-MEDIA:")) {
      lines.push(t);
      return;
    }
    var media = attributes(t);
    if (variant.attrs[media.TYPE] === media["GROUP-ID"]) {
      var resolvedUri = absUrl(media.URI, base);
      var updated = t.replace(/\bURI="[^"]*"/, 'URI="' + resolvedUri + '"');
      lines.push(updated);
    }
  });
  lines.push(variant.line);
  lines.push(variant.url);
  var text = lines.join("\n") + "\n";
  return "data:application/vnd.apple.mpegurl;name=vixsrc.m3u8-inline;base64," + asciiToBase64(text);
}

// ---------------------------------------------------------------- Entry point

function mapVixSrcEpisode(tmdbId, imdbId, season, episode) {
  var s = Number(season);
  var e = Number(episode);
  var tmdb = String(tmdbId || "").replace(/^tmdb:/i, "");
  var imdb = String(imdbId || "");
  if (tmdb === "96677" || imdb === "tt2531336") {
    if (s === 1 && e >= 1 && e <= 5) return { season: 1, episode: e };
    if (s === 1 && e >= 6 && e <= 10) return { season: 2, episode: e - 5 };
    if (s === 2 && e >= 1 && e <= 7) return { season: 3, episode: e };
    if (s === 3 && e >= 1 && e <= 8) return { season: 4, episode: e };
  }
  return { season: s, episode: e };
}

function getStreams(tmdbId, mediaType, season, episode) {
  var isTv = mediaType === "tv" || mediaType === "series";
  console.log("[VixSrc] getStreams id=" + tmdbId + " type=" + mediaType + " s=" + season + " e=" + episode);

  return __async(function* () {
    var meta = yield resolveMediaIds(tmdbId, isTv);
    var candidateIds = [];

    var rawClean = String(tmdbId || "").trim().replace(/^tmdb:/i, "");
    var isNum = /^\d+$/.test(rawClean);
    var imdbMatch = (rawClean.match(/tt\d+/) || [])[0];

    // Priority 1: ID explicitly provided by caller
    if (isNum) candidateIds.push(rawClean);
    else if (imdbMatch) candidateIds.push(imdbMatch);
    else if (rawClean) candidateIds.push(rawClean);

    // Priority 2: Alternative converted ID
    if (meta.imdbId && candidateIds.indexOf(meta.imdbId) === -1) candidateIds.push(meta.imdbId);
    if (meta.tmdbId && candidateIds.indexOf(meta.tmdbId) === -1) candidateIds.push(meta.tmdbId);

    if (!candidateIds.length) {
      console.warn("[VixSrc] unsupported id: " + tmdbId);
      return [];
    }

    var base = VIX_DEFAULT_BASE;
    var payload = null;
    var lastApiPath = "";
    var vixTarget = isTv ? mapVixSrcEpisode(meta.tmdbId || (isNum ? rawClean : ""), meta.imdbId || imdbMatch, season, episode) : { season: season, episode: episode };

    for (var cIdx = 0; cIdx < candidateIds.length; cIdx++) {
      var cand = candidateIds[cIdx];
      var apiPath = isTv ? "/api/tv/" + cand + "/" + vixTarget.season + "/" + vixTarget.episode : "/api/movie/" + cand;
      lastApiPath = apiPath;
      try {
        payload = yield getVixPayload(base, apiPath);
        if (payload && payload.src) break;
      } catch (e) {
        var alt = yield lookupVixBase();
        if (alt && alt !== base) {
          base = alt;
          try {
            payload = yield getVixPayload(base, apiPath);
            if (payload && payload.src) break;
          } catch (e2) {}
        }
      }
    }

    if (!payload || !payload.src) {
      console.warn("[VixSrc] no payload src returned for " + lastApiPath);
      return [];
    }

    var embedUrl = absUrl(String(payload.src), base + "/");
    var html = yield getText(embedUrl, { "User-Agent": VIX_UA, "Referer": base + "/" }, REQUEST_TIMEOUT_MS);

    var masterUrl = null;
    try {
      masterUrl = extractPlaylist(html, base);
    } catch (parseErr) {
      console.warn("[VixSrc] extractPlaylist notice: " + parseErr.message);
    }

    if (!masterUrl) {
      var tokenM = html.match(/[\x27\x22]token[\x27\x22]\s*:\s*[\x27\x22]([^\x27\x22]+)/);
      var expiresM = html.match(/[\x27\x22]expires[\x27\x22]\s*:\s*[\x27\x22]?(\d+)/);
      var urlM = html.match(/[\x27\x22]?url[\x27\x22]?\s*:\s*[\x27\x22]([^\x27\x22]+)/);
      if (tokenM && expiresM && urlM) {
        var pUrl = urlM[1].replace(/\\\//g, "/");
        if (!/\.m3u8$/i.test(pUrl.split("?")[0])) {
          var qIdx = pUrl.indexOf("?");
          pUrl = (qIdx >= 0 ? pUrl.slice(0, qIdx) + ".m3u8" + pUrl.slice(qIdx) : pUrl + ".m3u8");
        }
        var sep = pUrl.indexOf("?") >= 0 ? "&" : "?";
        var fhd = /canPlayFHD\s*=\s*true/i.test(html) || /[?&]canPlayFHD=1/.test(embedUrl);
        masterUrl = pUrl + sep + "token=" + encodeURIComponent(tokenM[1]) + "&expires=" + encodeURIComponent(expiresM[1]) + (fhd ? "&h=1" : "");
      }
    }

    if (!masterUrl) {
      console.warn("[VixSrc] Could not extract playlist URL from embed");
      return [];
    }

    var playHeaders = {
      "User-Agent": VIX_UA,
      "Referer": base + "/",
      "Origin": base
    };

    var heading = "\uD83D\uDCC1 " + (meta.title || "VixSrc") + (isTv ? " S" + pad2(season) + "E" + pad2(episode) : "") + (meta.year ? " (" + meta.year + ")" : "");

    var masterContent = "";
    try {
      masterContent = yield getText(masterUrl, playHeaders, REQUEST_TIMEOUT_MS);
    } catch (netErr) {
      console.warn("[VixSrc] Master playlist request failed: " + netErr.message);
    }

    if (!masterContent || !masterContent.trim().startsWith("#EXTM3U")) {
      console.log("[VixSrc] Fallback to direct master playlist for " + (meta.title || tmdbId));
      return [{
        name: sortPrefix(1080, 3) + "💎 VixSrc Auto \u2753",
        title: heading + "\n\uD83C\uDF9B\uFE0F Auto quality \u00B7 \uD83D\uDD0A Multi-audio\n\uD83C\uDFAC VixSrc \u00B7 HLS \u00B7 \u2753",
        size: "\uD83C\uDF9B\uFE0F Auto quality \u00B7 \uD83D\uDD0A Multi-audio",
        url: masterUrl,
        quality: "Auto",
        type: "hls",
        provider: "vixsrc",
        headers: playHeaders,
        behaviorHints: {
          notWebReady: true,
          headers: playHeaders,
          proxyHeaders: { request: playHeaders },
          filename: "vixsrc-auto.m3u8"
        }
      }];
    }

    // Parse variants & media tags
    var common = [];
    var variants = [];
    var pending = null;
    masterContent.split(/\r?\n/).forEach(function (raw) {
      var line = raw.trim();
      if (!line) return;
      if (line.startsWith("#EXT-X-STREAM-INF:")) {
        pending = { line: line, attrs: attributes(line) };
      } else if (line.charAt(0) !== "#") {
        if (pending) {
          var resMatch = /^(\d+)x(\d+)$/.exec(pending.attrs.RESOLUTION || "");
          var height = resMatch ? Number(resMatch[2]) : 0;
          var width = resMatch ? Number(resMatch[1]) : 0;
          var bw = Number(pending.attrs.BANDWIDTH) || 0;
          variants.push({
            line: pending.line,
            attrs: pending.attrs,
            url: absUrl(line, masterUrl),
            height: height,
            width: width,
            bandwidth: bw,
            displayBandwidth: Number(pending.attrs["AVERAGE-BANDWIDTH"]) || bw,
            quality: height ? height + "p" : (pending.attrs.NAME || "HD")
          });
          pending = null;
        }
      } else if (!line.startsWith("#EXT-X-I-FRAME-STREAM-INF:")) {
        common.push(line);
      }
    });

    // Extract audio and subtitles
    var audioTracks = [];
    var subTracks = [];
    var hasItalianAudio = false;
    var detectedAudioFlags = [];

    common.forEach(function (line) {
      if (!line.startsWith("#EXT-X-MEDIA:")) return;
      var media = attributes(line);
      var flag = languageFlag(media.LANGUAGE, media.NAME);
      if (media.TYPE === "AUDIO") {
        var rawLang = normalizeLang(media.LANGUAGE || "");
        var rawName = normalizeLang(media.NAME || "");
        var isIta = (rawLang === "it" || rawLang === "ita" || rawLang === "italian" || rawLang === "italiano" ||
                     rawName === "it" || rawName === "ita" || rawName === "italian" || rawName === "italiano" ||
                     /^ita/i.test(rawLang) || /^ita/i.test(rawName));
        if (isIta) {
          hasItalianAudio = true;
          flag = FLAGS.it;
        }
        var label = flag || media.NAME || media.LANGUAGE;
        if (label && audioTracks.indexOf(label) === -1) audioTracks.push(label);
        if (flag && detectedAudioFlags.indexOf(flag) === -1) detectedAudioFlags.push(flag);
      } else if (media.TYPE === "SUBTITLES") {
        subTracks.push({
          uri: absUrl(media.URI, masterUrl),
          name: media.NAME || "Sub",
          lang: media.LANGUAGE || "it",
          flag: flag
        });
      }
    });

    if (hasItalianAudio) {
      audioTracks.sort(function (a, b) {
        return (b === FLAGS.it ? 1 : 0) - (a === FLAGS.it ? 1 : 0);
      });
    }

    var audioLine = audioTracks.length
      ? "\uD83D\uDD0A " + audioTracks.join(" ")
      : (hasItalianAudio ? "\uD83D\uDD0A \uD83C\uDDEE\uD83C\uDDF9 Italiano" : "\uD83D\uDD0A \u2753 Lingua sconosciuta / originale");
    var subLine = subtitleSummary(subTracks);

    var hasSubIta = subTracks.some(function (s) { return s.flag === FLAGS.it || /ita/i.test(s.lang); });
    var langBadge = "";
    var syncLevel = 3;
    if (hasItalianAudio) {
      langBadge = " " + FLAGS.it;
      syncLevel = 0;
    } else if (detectedAudioFlags.length > 0) {
      langBadge = " " + detectedAudioFlags.join(" ") + (hasSubIta ? " " + FLAGS.it + " SUB" : "");
      syncLevel = hasSubIta ? 1 : 2;
    } else {
      langBadge = " \u2753";
      syncLevel = 3;
    }

    // Sort variants: 1080p > 720p > etc.
    variants.sort(function (a, b) { return b.height - a.height || b.bandwidth - a.bandwidth; });

    // Deduplicate qualities
    var seenQualities = {};
    var uniqueVariants = variants.filter(function (v) {
      if (seenQualities[v.quality]) return false;
      seenQualities[v.quality] = true;
      return true;
    });

    // Massimo 2 risoluzioni: la massima e quella sotto (es. 1080p + 720p; 480p solo se parte da 720p)
    if (uniqueVariants.length > 2) {
      uniqueVariants = uniqueVariants.slice(0, 2);
    }

    // If no variants were parsed, provide the master stream directly
    if (!uniqueVariants.length) {
      var fhdFlag = /window\.canPlayFHD\s*=\s*true/.test(html) || /[?&]canPlayFHD=1/.test(embedUrl);
      uniqueVariants.push({
        height: fhdFlag ? 1080 : 720,
        width: fhdFlag ? 1920 : 1280,
        quality: fhdFlag ? "1080p" : "720p",
        line: "#EXT-X-STREAM-INF:BANDWIDTH=6000000",
        url: masterUrl,
        attrs: {}
      });
    }

    var streams = uniqueVariants.map(function (v) {
      var technical = [
        v.width && v.height ? "\uD83C\uDF9E\uFE0F " + v.width + "\u00D7" + v.height : "",
        codecLabel(v.attrs.CODECS),
        formatBitrate(v.displayBandwidth) ? "\uD83D\uDCF6 " + formatBitrate(v.displayBandwidth) : ""
      ].filter(Boolean).join(" \u00B7 ");

      var details = [
        technical,
        audioLine,
        subLine,
        "\uD83C\uDFAC VixSrc \u00B7 HLS" + (hasItalianAudio ? " \u00B7 " + FLAGS.it : (langBadge ? " \u00B7" + langBadge : ""))
      ].filter(Boolean).join("\n");

      var streamUrl = v.url === masterUrl ? masterUrl : buildInlineVariantUri(v, common, masterUrl);

      return {
        name: sortPrefix(v.height, syncLevel) + "💎 VixSrc " + v.quality + langBadge,
        title: heading + "\n" + details,
        size: details,
        url: streamUrl,
        quality: v.quality,
        type: "hls",
        provider: "vixsrc",
        headers: playHeaders,
        subtitles: subTracks.map(function (s) {
          return { url: s.uri, name: s.name, language: s.lang };
        }),
        behaviorHints: {
          notWebReady: true,
          headers: playHeaders,
          proxyHeaders: { request: playHeaders },
          filename: "vixsrc-" + v.quality + ".m3u8"
        }
      };
    });

    // Sort by name using Nuvio alphabetical order
    streams.sort(function (a, b) { return a.name < b.name ? -1 : a.name > b.name ? 1 : 0; });
    console.log("[VixSrc] Composed " + streams.length + " stream(s) for " + (meta.title || tmdbId));
    return streams;
  }()).catch(function (e) {
    console.error("[VixSrc] " + e.message);
    return [];
  });
}

if (typeof module !== "undefined" && module.exports) module.exports = { getStreams: getStreams, mapVixSrcEpisode: mapVixSrcEpisode };
if (typeof globalThis !== "undefined") globalThis.getStreams = getStreams;
if (typeof global !== "undefined") global.getStreams = getStreams;

}, 6000);

var __smartProviders = [
  { id: "raiplay", label: "RaiPlay", wave: 1, timeoutMs: 6000, getStreams: __smartProv_raiplay },
  { id: "movyita", label: "MovyITA", wave: 1, timeoutMs: 12000, getStreams: __smartProv_movyita },
  { id: "vixsrc", label: "VixSrc", wave: 2, mediaTypes: ["tv","series"], timeoutMs: 6000, getStreams: __smartProv_vixsrc }
];

/* SmartITA Orchestrator — ES2018 puro (compatibile QuickJS, Hermes, JSC, Node.js) */
/* Zero dynamic code execution, zero dipendenze esterne. */

function createSmartItaGetStreams(providers, config) {
  var cfg = config || {};
  var allowOffset = Boolean(cfg.allowAudioDelayOffset);
  var profileLabel = cfg.profileLabel || (allowOffset ? "SmartITA TV" : "SmartITA Desktop");
  var maxResults = typeof cfg.maxResults === "number" ? cfg.maxResults : 5;
  var maxPerProvider = typeof cfg.maxPerProvider === "number" ? cfg.maxPerProvider : 2;
  var wave1DeadlineMs = typeof cfg.wave1DeadlineMs === "number" ? cfg.wave1DeadlineMs : 4000;
  var wave2DeadlineMs = typeof cfg.wave2DeadlineMs === "number" ? cfg.wave2DeadlineMs : 6000;
  var graceWindowMs = typeof cfg.graceWindowMs === "number" ? cfg.graceWindowMs : 1000;
  var maxDesktopOffsetMs = typeof cfg.maxDesktopOffsetMs === "number" ? cfg.maxDesktopOffsetMs : 200;
  var maxTvOffsetMs = typeof cfg.maxTvOffsetMs === "number" ? cfg.maxTvOffsetMs : 5000;
  var only1080p = Boolean(cfg.only1080p);
  var allowSeries720pFallback = Boolean(cfg.allowSeries720pFallback);
  var preferOriginalAudio = Boolean(cfg.preferOriginalAudio);
  var showBitrateBadge = Boolean(cfg.showBitrateBadge);
  var probeRealBitrate = Boolean(cfg.probeRealBitrate);
  var hasSetTimeout = typeof setTimeout === "function";
  var hasClearTimeout = typeof clearTimeout === "function";

  var providerList = Array.isArray(providers) ? providers : [];
  var wave1Providers = [];
  var wave2Providers = [];
  for (var pw = 0; pw < providerList.length; pw++) {
    if (providerList[pw] && providerList[pw].wave === 2) {
      wave2Providers.push(providerList[pw]);
    } else {
      wave1Providers.push(providerList[pw]);
    }
  }

  var GLOBAL_HARD_REJECT_PATTERNS = [
    /sun2\.warmsquare\.top/i,
    /\b4k\b/i,
    /\b2160p\b/i,
    /\buhd\b/i,
    /dualsync/i
  ];

  var ITA_SYNC_REJECT_PATTERNS = [
    /solo\s+audio\s+originale/i,
    /audio\s+non\s+in\s+sync/i,
    /non\s+in\s+sync/i,
    /fuori\s+sync/i,
    /versioni\s+diverse/i,
    /velocit[aà]\s+divers/i,
    /diversa\s+velocit/i,
    /velocit[aà]\s+non/i
  ];

  function toSearchText(stream) {
    var parts = [];
    if (stream.name) parts.push(String(stream.name));
    if (stream.title) parts.push(String(stream.title));
    if (stream.description) parts.push(String(stream.description));
    if (stream.quality) parts.push(String(stream.quality));
    if (stream.url) parts.push(String(stream.url));
    return parts.join(" \n ");
  }

  function isValidStreamUrl(url) {
    if (typeof url !== "string") return false;
    var u = url.trim();
    if (!u) return false;
    return /^https?:\/\//i.test(u) || /^data:/i.test(u);
  }

  function normalizeInlineM3u8Url(url) {
    if (typeof url !== "string") return url;
    var trimmed = url.trim();
    if (/^data:application\/(?:vnd\.apple\.mpegurl|x-mpegurl)[^,]*;base64,/i.test(trimmed)) {
      var idx = trimmed.indexOf("base64,");
      if (idx !== -1) {
        var payload = trimmed.slice(idx + 7);
        if (!/#\.m3u8$/i.test(payload)) {
          payload += "#.m3u8";
        }
        return "data://application/m3u8/;base64," + payload;
      }
    }
    return trimmed;
  }

  function decodeInlineM3u8(dataUri) {
    if (typeof dataUri !== "string" || typeof atob !== "function") return null;
    if (!/^data:\/\/application\/m3u8\/;base64,/i.test(dataUri)) return null;
    var idx = dataUri.indexOf("base64,");
    if (idx === -1) return null;
    var b64 = dataUri.slice(idx + 7).replace(/#\.m3u8$/i, "");
    try {
      return { prefix: dataUri.slice(0, idx + 7), text: atob(b64) };
    } catch (_e) {
      return null;
    }
  }

  function extractBandwidthMbps(dataUri, text) {
    var dec = decodeInlineM3u8(dataUri);
    if (dec && dec.text) {
      var m = dec.text.match(/BANDWIDTH=(\d+)/i);
      if (m) {
        var bps = Number(m[1]);
        if (isFinite(bps) && bps > 0) {
          return (bps / 1000000).toFixed(2);
        }
      }
    }
    if (typeof text === "string") {
      var tm = text.match(/(\d+(?:[.,]\d+)?)\s*Mbps/i);
      if (tm) return tm[1].replace(",", ".");
    }
    return "";
  }

  function demoteItaDefaultAudio(dataUri) {
    if (typeof btoa !== "function") return dataUri;
    var dec = decodeInlineM3u8(dataUri);
    if (!dec || !dec.text) return dataUri;
    var updated = dec.text.replace(
      /(#EXT-X-MEDIA:TYPE=AUDIO[^\r\n]*NAME="Italiano"[^\r\n]*)/gi,
      function (line) {
        return line
          .replace(/DEFAULT=YES/gi, "DEFAULT=NO")
          .replace(/AUTOSELECT=YES/gi, "AUTOSELECT=NO");
      }
    );
    if (updated === dec.text) return dataUri;
    if (updated.length % 3 === 0) updated += "\n";
    try {
      return dec.prefix + btoa(updated) + "#.m3u8";
    } catch (_e) {
      return dataUri;
    }
  }

  function extractDirectVideoUrlFromInlineM3u8(dataUri) {
    var dec = decodeInlineM3u8(dataUri);
    if (!dec || !dec.text) return dataUri;
    var lines = dec.text.split(/\r?\n/);
    var sawStreamInf = false;
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i].trim();
      if (!line) continue;
      if (line.indexOf("#EXT-X-STREAM-INF:") === 0) {
        sawStreamInf = true;
        continue;
      }
      if (sawStreamInf && line.charAt(0) !== "#") {
        var clean = line.replace(/^["']|["']$/g, "");
        if (/^https?:\/\//i.test(clean)) {
          return clean;
        }
      }
    }
    return demoteItaDefaultAudio(dataUri);
  }

  function parseResolution(text) {
    if (/\b(2160p|4k|uhd)\b/i.test(text)) return 2160;
    if (/\b1080p?\b/i.test(text) || /full\s*hd|\bfhd\b/i.test(text)) return 1080;
    if (/\b720p?\b/i.test(text)) return 720;
    if (/\b480p?\b/i.test(text)) return 480;
    if (/\b360p?\b/i.test(text)) return 360;
    return 0;
  }

  function parseOffsetInfo(stream, text) {
    var hints = stream && stream.behaviorHints;
    if (hints && typeof hints.audioDelayMs === "number" && isFinite(hints.audioDelayMs)) {
      return {
        known: true,
        absMs: Math.abs(hints.audioDelayMs),
        rawMs: hints.audioDelayMs,
        source: "behaviorHints"
      };
    }

    var m = text.match(/([+-])\s*(\d+)\s*[,.]\s*(\d{1,3})\s*s\b/i);
    if (m) {
      var sign = m[1] === "-" ? -1 : 1;
      var sec = parseInt(m[2], 10);
      var fracStr = m[3];
      while (fracStr.length < 3) fracStr += "0";
      var ms = sec * 1000 + parseInt(fracStr.slice(0, 3), 10);
      return {
        known: true,
        absMs: Math.abs(ms),
        rawMs: sign * ms,
        source: "text"
      };
    }

    var msMatch = text.match(/([+-])\s*(\d+)\s*ms\b/i);
    if (msMatch) {
      var signMs = msMatch[1] === "-" ? -1 : 1;
      var valMs = parseInt(msMatch[2], 10);
      return {
        known: true,
        absMs: Math.abs(valMs),
        rawMs: signMs * valMs,
        source: "textMs"
      };
    }

    if (/\bin\s+sync\b/i.test(text) || /audio\s+in\s+sync/i.test(text)) {
      return {
        known: true,
        absMs: 0,
        rawMs: 0,
        source: "inSync"
      };
    }

    return {
      known: false,
      absMs: 0,
      rawMs: 0,
      source: "unknown"
    };
  }

  function formatOffsetTag(offsetInfo) {
    if (!offsetInfo || !offsetInfo.known) return "";
    if (offsetInfo.absMs === 0) return "in sync";
    var sign = offsetInfo.rawMs < 0 ? "-" : "+";
    var abs = Math.abs(offsetInfo.rawMs);
    var s = (abs / 1000).toFixed(3).replace(".", ",");
    return sign + s + " s";
  }

  function isSeriesMediaType(mediaType) {
    var m = String(mediaType || "").toLowerCase();
    return m === "tv" || m === "series";
  }

  function filterProvidersForMedia(entries, mediaType) {
    var m = String(mediaType || "").toLowerCase();
    var out = [];
    for (var i = 0; i < entries.length; i++) {
      var e = entries[i];
      if (!e) continue;
      if (Array.isArray(e.mediaTypes) && e.mediaTypes.length > 0) {
        var matched = false;
        for (var j = 0; j < e.mediaTypes.length; j++) {
          if (String(e.mediaTypes[j]).toLowerCase() === m) {
            matched = true;
            break;
          }
        }
        if (!matched) continue;
      }
      out.push(e);
    }
    return out;
  }

  function evaluateStream(providerId, providerLabel, sourceOrder, stream, mediaType) {
    if (!stream || typeof stream !== "object") return null;
    if (!isValidStreamUrl(stream.url)) return null;

    var text = toSearchText(stream);

    if (!preferOriginalAudio && text.indexOf("\u26d4") !== -1) return null;

    for (var i = 0; i < GLOBAL_HARD_REJECT_PATTERNS.length; i++) {
      if (GLOBAL_HARD_REJECT_PATTERNS[i].test(text)) return null;
    }

    if (!preferOriginalAudio) {
      for (var r = 0; r < ITA_SYNC_REJECT_PATTERNS.length; r++) {
        if (ITA_SYNC_REJECT_PATTERNS[r].test(text)) return null;
      }
    }

    if (providerId === "raiplay" || providerId === "altadef") {
      if (/test\s+nuvio/i.test(text) || text.indexOf("\uD83E\uDDEA") !== -1) {
        return null;
      }
    }

    var res = parseResolution(text);
    if (res >= 2160) return null;

    var offsetInfo = parseOffsetInfo(stream, text);

    var skipOffsetCheck = only1080p && preferOriginalAudio;
    if (providerId === "movyita" && !skipOffsetCheck) {
      if (!allowOffset) {
        if (!offsetInfo.known) return null;
        if (offsetInfo.absMs >= maxDesktopOffsetMs) return null;
      } else {
        if (offsetInfo.known && offsetInfo.absMs > maxTvOffsetMs) return null;
      }
    }

    var tier = 999;
    var resolvedLabel = res > 0 ? res + "p" : "HD";

    if (only1080p) {
      if (providerId === "raiplay" && res === 1080) {
        tier = 10;
        resolvedLabel = "1080p";
      } else if (providerId === "movyita" && res === 1080) {
        tier = 20;
        resolvedLabel = "1080p";
      } else if (allowSeries720pFallback && isSeriesMediaType(mediaType) && providerId === "vixsrc") {
        if (res === 1080) {
          tier = 26;
          resolvedLabel = "1080p";
        } else if (res === 720) {
          tier = 35;
          resolvedLabel = "720p";
        } else {
          return null;
        }
      } else {
        return null;
      }
    } else if (providerId === "raiplay") {
      if (res === 1080) {
        tier = 10;
        resolvedLabel = "1080p";
      } else {
        return null;
      }
    } else if (providerId === "movyita") {
      if (res === 1080) {
        tier = 20;
        resolvedLabel = "1080p";
      } else {
        return null;
      }
    } else if (providerId === "sc") {
      if (res === 1080) {
        tier = 25;
        resolvedLabel = "1080p";
      } else if (res === 720) {
        tier = 30;
        resolvedLabel = "720p";
      } else {
        return null;
      }
    } else if (providerId === "vixsrc") {
      if (res === 1080) {
        tier = 26;
        resolvedLabel = "1080p";
      } else if (res === 720) {
        tier = 35;
        resolvedLabel = "720p";
      } else {
        return null;
      }
    } else if (providerId === "altadef") {
      if (res === 1080) {
        tier = 24;
        resolvedLabel = "1080p";
      } else if (res === 720) {
        tier = 42;
        resolvedLabel = "720p";
      } else {
        return null;
      }
    } else if (providerId === "cb01") {
      if (res === 1080) {
        tier = 20;
        resolvedLabel = "1080p";
      } else if (res === 720) {
        tier = 28;
        resolvedLabel = "720p";
      } else {
        return null;
      }
    } else if (providerId === "pacc") {
      if (res === 1080) {
        tier = 15;
        resolvedLabel = "1080p";
      } else if (res === 720) {
        tier = 32;
        resolvedLabel = "720p";
      } else {
        return null;
      }
    } else if (providerId === "guardoserie") {
      if (res === 1080) {
        tier = 20;
        resolvedLabel = "1080p";
      } else if (res === 720) {
        tier = 36;
        resolvedLabel = "720p";
      } else if (res === 0) {
        tier = 58;
        resolvedLabel = "HD";
      } else {
        return null;
      }
    } else if (providerId === "eurostreaming") {
      if (res === 1080) {
        tier = 45;
        resolvedLabel = "1080p";
      } else if (res === 720) {
        tier = 55;
        resolvedLabel = "720p";
      } else if (res === 0) {
        tier = 58;
        resolvedLabel = "HD";
      } else {
        return null;
      }
    } else {
      return null;
    }

    var cloned = {};
    var keys = Object.keys(stream);
    for (var k = 0; k < keys.length; k++) {
      var key = keys[k];
      cloned[key] = stream[key];
    }
    cloned.url = normalizeInlineM3u8Url(cloned.url);

    var origName = stream.name ? String(stream.name).trim() : providerLabel;
    var origTitle = stream.title ? String(stream.title).trim() : (stream.description ? String(stream.description).trim() : "");
    var offsetTag = (providerId === "movyita" && !skipOffsetCheck) ? formatOffsetTag(offsetInfo) : "";
    var mbpsStr = "";
    if (showBitrateBadge) {
      mbpsStr = extractBandwidthMbps(cloned.url, text);
      if (!mbpsStr && providerId === "raiplay" && res === 1080) {
        mbpsStr = "~5.2";
      }
    }
    if (preferOriginalAudio && providerId === "movyita") {
      cloned.url = extractDirectVideoUrlFromInlineM3u8(cloned.url);
    }

    cloned.name = profileLabel + " \u00b7 " + resolvedLabel + " \u00b7 " + providerLabel;
    var headerLine = providerLabel + " " + resolvedLabel;
    if (mbpsStr) {
      headerLine += " \u00b7 \uD83D\uDCCA " + mbpsStr + " Mbps";
    }
    if (preferOriginalAudio && providerId === "movyita") {
      headerLine += " \u00b7 Audio Originale";
    } else if (offsetTag) {
      headerLine += " (" + offsetTag + ")";
    }
    cloned.title = origTitle ? (headerLine + "\n" + origTitle) : (headerLine + (origName && origName !== providerLabel ? "\n" + origName : ""));

    if (stream.behaviorHints && typeof stream.behaviorHints === "object") {
      var hintsCopy = {};
      var hKeys = Object.keys(stream.behaviorHints);
      for (var h = 0; h < hKeys.length; h++) {
        var hk = hKeys[h];
        if (preferOriginalAudio && providerId === "movyita" && (hk === "audioDelayMs" || hk === "audioDelayLanguage")) {
          continue;
        }
        hintsCopy[hk] = stream.behaviorHints[hk];
      }
      cloned.behaviorHints = hintsCopy;
    }
    if (Array.isArray(stream.subtitles)) {
      cloned.subtitles = stream.subtitles.slice();
    }
    if (stream.headers && typeof stream.headers === "object") {
      var hdrCopy = {};
      var hdrKeys = Object.keys(stream.headers);
      for (var j = 0; j < hdrKeys.length; j++) {
        hdrCopy[hdrKeys[j]] = stream.headers[hdrKeys[j]];
      }
      cloned.headers = hdrCopy;
    }

    return {
      tier: tier,
      absOffsetMs: offsetInfo.known ? offsetInfo.absMs : 999999,
      sourceOrder: sourceOrder,
      providerId: providerId,
      providerLabel: providerLabel,
      resolvedLabel: resolvedLabel,
      stream: cloned
    };
  }

  function rankAndDedupe(candidates) {
    var sorted = candidates.slice().sort(function (a, b) {
      if (a.tier !== b.tier) return a.tier - b.tier;
      if (a.absOffsetMs !== b.absOffsetMs) return a.absOffsetMs - b.absOffsetMs;
      return a.sourceOrder - b.sourceOrder;
    });

    var seenUrls = Object.create(null);
    var perProviderCount = Object.create(null);
    var out = [];
    for (var i = 0; i < sorted.length; i++) {
      var item = sorted[i];
      var urlKey = String(item.stream.url || "").trim();
      if (!urlKey || seenUrls[urlKey]) continue;
      var provCount = perProviderCount[item.providerId] || 0;
      if (provCount >= maxPerProvider) continue;
      seenUrls[urlKey] = true;
      perProviderCount[item.providerId] = provCount + 1;
      var rankNum = out.length + 1;
      item.stream.name = profileLabel + " \u00b7 #" + rankNum + " \u00b7 " + item.resolvedLabel + " \u00b7 " + item.providerLabel;
      out.push(item.stream);
      if (out.length >= maxResults) break;
    }
    return out;
  }

  function normalizeResultArray(raw) {
    if (Array.isArray(raw)) return raw;
    if (raw && Array.isArray(raw.streams)) return raw.streams;
    return [];
  }

  function runWave(entries, deadlineMs, enableTier20Grace, tmdbId, mediaType, season, episode) {
    return new Promise(function (resolve) {
      if (!entries || entries.length === 0) {
        resolve([]);
        return;
      }

      var settled = false;
      var completedCount = 0;
      var finishedById = Object.create(null);
      var candidates = [];
      var bestTier = 999;
      var sourceSeq = 0;
      var providersWithStreams = Object.create(null);
      var distinctProviderCount = 0;

      var allTimers = [];
      var graceTimer = null;

      function trackTimer(t) {
        allTimers.push(t);
        return t;
      }

      function clearAllTimers() {
        if (hasClearTimeout) {
          for (var i = 0; i < allTimers.length; i++) {
            try {
              clearTimeout(allTimers[i]);
            } catch (_e) {}
          }
        }
        allTimers = [];
        graceTimer = null;
      }

      function finalize() {
        if (settled) return;
        settled = true;
        clearAllTimers();
        resolve(candidates);
      }

      function scheduleGraceWindow() {
        if (settled || graceTimer !== null) return;
        if (!hasSetTimeout) {
          finalize();
          return;
        }
        graceTimer = trackTimer(setTimeout(function () {
          finalize();
        }, graceWindowMs));
      }

      function maybeEarlyExit() {
        if (settled) return;
        if (completedCount >= entries.length) {
          finalize();
          return;
        }
        if (!hasSetTimeout && enableTier20Grace) {
          if (bestTier <= 20) {
            finalize();
            return;
          }
          if (distinctProviderCount >= 2 && completedCount >= entries.length - 1) {
            finalize();
            return;
          }
        }
        if (enableTier20Grace && bestTier <= 20 && (finishedById.vixsrc || finishedById.sc)) {
          scheduleGraceWindow();
        }
      }

      if (hasSetTimeout) {
        trackTimer(setTimeout(function () {
          finalize();
        }, deadlineMs));
      }

      function runOne(entry) {
        var done = false;
        var perTimer = null;

        function onDone(rawStreams) {
          if (done) return;
          done = true;
          if (perTimer !== null && hasClearTimeout) {
            try {
              clearTimeout(perTimer);
            } catch (_e) {}
          }
          perTimer = null;
          finishedById[entry.id] = true;
          completedCount += 1;

          if (!settled) {
            var list = normalizeResultArray(rawStreams);
            for (var i = 0; i < list.length; i++) {
              var evaluated = evaluateStream(entry.id, entry.label, sourceSeq++, list[i], mediaType);
              if (evaluated) {
                candidates.push(evaluated);
                if (!providersWithStreams[entry.id]) {
                  providersWithStreams[entry.id] = true;
                  distinctProviderCount += 1;
                }
                if (evaluated.tier < bestTier) {
                  bestTier = evaluated.tier;
                }
              }
            }
            maybeEarlyExit();
          }
        }

        if (typeof entry.getStreams !== "function") {
          onDone([]);
          return;
        }

        var timeoutMs = typeof entry.timeoutMs === "number" ? entry.timeoutMs : 5000;
        if (hasSetTimeout) {
          perTimer = trackTimer(setTimeout(function () {
            onDone([]);
          }, timeoutMs));
        }

        try {
          var maybePromise = entry.getStreams(tmdbId, mediaType, season, episode);
          Promise.resolve(maybePromise).then(
            function (res) { onDone(res); },
            function () { onDone([]); }
          );
        } catch (_err) {
          onDone([]);
        }
      }

      for (var p = 0; p < entries.length; p++) {
        runOne(entries[p]);
      }
    });
  }

  function resolveRelativeUrl(baseUrl, rel) {
    var r = String(rel || "").trim();
    if (!r) return "";
    if (/^https?:\/\//i.test(r)) return r;
    if (r.indexOf("//") === 0) {
      var proto = String(baseUrl || "").match(/^(https?:)/i);
      return (proto ? proto[1] : "https:") + r;
    }
    var originMatch = String(baseUrl || "").match(/^(https?:\/\/[^\/]+)/i);
    if (!originMatch) return r;
    if (r.charAt(0) === "/") return originMatch[1] + r;
    var baseNoQuery = String(baseUrl || "").split("?")[0].split("#")[0];
    var slash = baseNoQuery.lastIndexOf("/");
    var dir = slash > 7 ? baseNoQuery.slice(0, slash + 1) : (originMatch[1] + "/");
    return dir + r;
  }

  function getHeaderValue(res, name) {
    try {
      if (res && res.headers) {
        if (typeof res.headers.get === "function") {
          return res.headers.get(name) || res.headers.get(name.toLowerCase()) || "";
        }
        return res.headers[name] || res.headers[name.toLowerCase()] || "";
      }
    } catch (_e) {}
    return "";
  }

  function parseMediaSegments(m3u8Text, baseUrl) {
    var lines = String(m3u8Text || "").split(/\r?\n/);
    var segs = [];
    for (var i = 0; i < lines.length - 1; i++) {
      var ln = lines[i].trim();
      if (ln.indexOf("#EXTINF:") === 0) {
        var dur = parseFloat(ln.slice(8));
        var j = i + 1;
        while (j < lines.length && !lines[j].trim()) j++;
        if (j < lines.length) {
          var segLine = lines[j].trim();
          if (segLine && segLine.charAt(0) !== "#" && isFinite(dur) && dur > 0) {
            segs.push({ dur: dur, url: resolveRelativeUrl(baseUrl, segLine) });
          }
        }
      }
    }
    return segs;
  }

  function pickRepresentativeSegments(segs) {
    if (!segs || segs.length === 0) return [];
    var indices = hasSetTimeout
      ? [Math.floor(segs.length * 0.2), Math.floor(segs.length * 0.5), Math.floor(segs.length * 0.8)]
      : [Math.floor(segs.length * 0.5)];
    var seen = Object.create(null);
    var out = [];
    for (var i = 0; i < indices.length; i++) {
      var idx = indices[i];
      if (idx < 0) idx = 0;
      if (idx >= segs.length) idx = segs.length - 1;
      if (seen[idx]) continue;
      seen[idx] = true;
      if (segs[idx] && segs[idx].url) out.push(segs[idx]);
    }
    return out;
  }

  function probeStreamRealBitrateMbps(stream, timeoutMs) {
    if (!stream || typeof stream.url !== "string" || !/^https?:\/\//i.test(stream.url)) {
      return Promise.resolve("");
    }
    if (typeof fetch !== "function") {
      return Promise.resolve("");
    }
    var hdrs = (stream.headers && typeof stream.headers === "object") ? stream.headers : {};
    var budget = typeof timeoutMs === "number" ? timeoutMs : 1800;

    function doProbe() {
      return fetch(stream.url, { headers: hdrs }).then(function (res) {
        if (!res || !res.ok) return "";
        return res.text().then(function (txt) {
          var lines = String(txt || "").split(/\r?\n/);
          var variantUrl = "";
          for (var i = 0; i < lines.length - 1; i++) {
            if (lines[i].trim().indexOf("#EXT-X-STREAM-INF:") === 0) {
              var k = i + 1;
              while (k < lines.length && !lines[k].trim()) k++;
              if (k < lines.length && lines[k].trim().charAt(0) !== "#") {
                variantUrl = resolveRelativeUrl(stream.url, lines[k].trim());
                break;
              }
            }
          }
          var mediaPromise = variantUrl
            ? fetch(variantUrl, { headers: hdrs }).then(function (vr) {
                return (vr && vr.ok) ? vr.text().then(function (vt) { return { url: variantUrl, text: vt }; }) : null;
              })
            : Promise.resolve({ url: stream.url, text: txt });

          return mediaPromise.then(function (media) {
            if (!media || !media.text) return "";
            var segs = pickRepresentativeSegments(parseMediaSegments(media.text, media.url));
            if (segs.length === 0) return "";
            var headJobs = [];
            for (var s = 0; s < segs.length; s++) {
              (function (seg) {
                headJobs.push(
                  fetch(seg.url, { method: "HEAD", headers: hdrs }).then(function (hr) {
                    if (!hr || !hr.ok) return null;
                    var cl = Number(getHeaderValue(hr, "content-length"));
                    if (!isFinite(cl) || cl <= 0) return null;
                    return { bytes: cl, dur: seg.dur };
                  }, function () { return null; })
                );
              })(segs[s]);
            }
            return Promise.all(headJobs).then(function (samples) {
              var totalBytes = 0;
              var totalDur = 0;
              for (var m = 0; m < samples.length; m++) {
                if (samples[m]) {
                  totalBytes += samples[m].bytes;
                  totalDur += samples[m].dur;
                }
              }
              if (totalBytes <= 0 || totalDur <= 0) return "";
              return ((totalBytes * 8) / (totalDur * 1000000)).toFixed(2);
            });
          });
        });
      }).then(function (v) { return v || ""; }, function () { return ""; });
    }

    if (!hasSetTimeout) {
      return doProbe();
    }
    return new Promise(function (resolve) {
      var done = false;
      var t = setTimeout(function () {
        if (!done) { done = true; resolve(""); }
      }, budget);
      doProbe().then(function (val) {
        if (!done) {
          done = true;
          if (hasClearTimeout) {
            try { clearTimeout(t); } catch (_e) {}
          }
          resolve(val || "");
        }
      }, function () {
        if (!done) {
          done = true;
          if (hasClearTimeout) {
            try { clearTimeout(t); } catch (_e) {}
          }
          resolve("");
        }
      });
    });
  }

  function applyBitrateBadgeUpdate(stream, realMbps) {
    if (!stream || typeof stream.title !== "string") return;
    var nl = stream.title.indexOf("\n");
    var first = nl >= 0 ? stream.title.slice(0, nl) : stream.title;
    var rest = nl >= 0 ? stream.title.slice(nl) : "";
    if (realMbps) {
      if (/\uD83D\uDCCA\s*~?\d+(?:[.,]\d+)?\s*Mbps/i.test(first)) {
        first = first.replace(/\uD83D\uDCCA\s*~?\d+(?:[.,]\d+)?\s*Mbps/i, "\uD83D\uDCCA " + realMbps + " Mbps");
      } else if (/\b(1080p|720p)\b/i.test(first)) {
        first = first.replace(/\b(1080p|720p)\b/i, "$1 \u00b7 \uD83D\uDCCA " + realMbps + " Mbps");
      } else {
        first = first + " \u00b7 \uD83D\uDCCA " + realMbps + " Mbps";
      }
    } else if (/\uD83D\uDCCA\s*\d+(?:[.,]\d+)?\s*Mbps/i.test(first)) {
      first = first.replace(/\uD83D\uDCCA\s*(\d+(?:[.,]\d+)?\s*Mbps)/i, "\uD83D\uDCCA ~$1");
    }
    stream.title = first + rest;
  }

  function enrichRankedStreamsWithRealBitrate(streams) {
    if (!probeRealBitrate || !streams || streams.length === 0) {
      return Promise.resolve(streams);
    }
    var jobs = [];
    for (var i = 0; i < streams.length; i++) {
      (function (st) {
        jobs.push(
          probeStreamRealBitrateMbps(st, 1800).then(function (realMbps) {
            applyBitrateBadgeUpdate(st, realMbps);
          }, function () {
            applyBitrateBadgeUpdate(st, "");
          })
        );
      })(streams[i]);
    }
    return Promise.all(jobs).then(function () { return streams; });
  }

  return function smartGetStreams(tmdbId, mediaType, season, episode) {
    if (!allowOffset && !hasSetTimeout) {
      return Promise.resolve([]);
    }
    if (providerList.length === 0) {
      return Promise.resolve([]);
    }
    var activeWave1 = filterProvidersForMedia(wave1Providers, mediaType);
    var activeWave2 = filterProvidersForMedia(wave2Providers, mediaType);
    return runWave(activeWave1, wave1DeadlineMs, true, tmdbId, mediaType, season, episode).then(function (res1) {
      var ranked1 = rankAndDedupe(res1);
      if (ranked1.length > 0 || activeWave2.length === 0) {
        return enrichRankedStreamsWithRealBitrate(ranked1);
      }
      return runWave(activeWave2, wave2DeadlineMs, false, tmdbId, mediaType, season, episode).then(function (res2) {
        return enrichRankedStreamsWithRealBitrate(rankAndDedupe(res2));
      });
    });
  };
}



var __smartExportGetStreams = createSmartItaGetStreams(__smartProviders, {
  allowAudioDelayOffset: __SMART_ALLOW_AUDIO_DELAY_OFFSET,
  profileLabel: __SMART_PROFILE_LABEL,
  maxResults: 5,
  wave1DeadlineMs: 12000,
  wave2DeadlineMs: 6000,
  graceWindowMs: 1000,
  maxDesktopOffsetMs: 200,
  maxTvOffsetMs: 5000,
  only1080p: true,
  allowSeries720pFallback: true,
  preferOriginalAudio: true,
  showBitrateBadge: true,
  probeRealBitrate: true
});

if (typeof module !== "undefined" && module.exports) {
  module.exports = { getStreams: __smartExportGetStreams };
}
if (typeof globalThis !== "undefined") {
  globalThis.getStreams = __smartExportGetStreams;
}
if (typeof global !== "undefined") {
  global.getStreams = __smartExportGetStreams;
}
})();
