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

if (typeof module !== "undefined" && module.exports) {
  module.exports = { createSmartItaGetStreams: createSmartItaGetStreams };
}
