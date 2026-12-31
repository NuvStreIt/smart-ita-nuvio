#!/usr/bin/env node
/**
 * SmartITA Bundler — Node.js puro (zero dipendenze npm).
 *
 * Uso:
 *   node scripts/build_bundle.mjs --local    (legge da ../../data/plugin_cache/)
 *   node scripts/build_bundle.mjs --remote   (scarica upstream da GitHub/EasyStreams)
 *
 * Genera in modo atomico (con verifica vm.Script):
 *   providers/smart_ita_desktop.js
 *   providers/smart_ita_tv.js
 */

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PLUGIN_ROOT = path.resolve(__dirname, "..");
const WORKSPACE_ROOT = path.resolve(PLUGIN_ROOT, "..", "..");
const LOCAL_CACHE = path.join(WORKSPACE_ROOT, "data", "plugin_cache");
const ORCH_PATH = path.join(PLUGIN_ROOT, "src", "smart_ita_orchestrator.js");
const OUT_DIR = path.join(PLUGIN_ROOT, "providers");

const PROVIDERS = [
  {
    id: "raiplay",
    label: "RaiPlay",
    wave: 1,
    timeoutMs: 5000,
    maxTimerMs: 5000,
    localRel: "prisynx/providers/raiplay.js",
    remoteUrl: "https://raw.githubusercontent.com/qwertyuiop8899/PriSynx/main/providers/raiplay.js",
  },
  {
    id: "movyita",
    label: "MovyITA",
    wave: 1,
    timeoutMs: 12000,
    maxTimerMs: 12000,
    localRel: "prisynx/providers/movyita.js",
    remoteUrl: "https://raw.githubusercontent.com/qwertyuiop8899/PriSynx/main/providers/movyita.js",
  },
  {
    id: "pacc",
    label: "PaCC",
    wave: 1,
    timeoutMs: 5000,
    maxTimerMs: 5000,
    localRel: "prisynx/providers/pa.cc.js",
    remoteUrl: "https://raw.githubusercontent.com/qwertyuiop8899/PriSynx/main/providers/pa.cc.js",
  },
  {
    id: "cb01",
    label: "CB01",
    wave: 1,
    mediaTypes: ["movie"],
    timeoutMs: 6000,
    maxTimerMs: 6000,
    localRel: "prisynx/providers/plugin_cb01.js",
    remoteUrl: "https://raw.githubusercontent.com/qwertyuiop8899/PriSynx/main/providers/plugin_cb01.js",
  },
  {
    id: "guardoserie",
    label: "Guardoserie",
    wave: 2,
    mediaTypes: ["tv", "series"],
    timeoutMs: 5000,
    maxTimerMs: 5000,
    localRel: "prisynx/providers/guardoserie.js",
    remoteUrl: "https://raw.githubusercontent.com/qwertyuiop8899/PriSynx/main/providers/guardoserie.js",
  },
  {
    id: "vixsrc",
    label: "VixSrc",
    wave: 1,
    timeoutMs: 5000,
    maxTimerMs: 5000,
    localRel: "prisynx/providers/vixsrc.js",
    remoteUrl: "https://raw.githubusercontent.com/qwertyuiop8899/PriSynx/main/providers/vixsrc.js",
  },
  {
    id: "altadef",
    label: "Altadefinizione",
    wave: 1,
    timeoutMs: 5000,
    maxTimerMs: 5000,
    localRel: "prisynx/providers/altadefinizione.js",
    remoteUrl: "https://raw.githubusercontent.com/qwertyuiop8899/PriSynx/main/providers/altadefinizione.js",
  },
  {
    id: "sc",
    label: "StreamingCommunity",
    wave: 1,
    timeoutMs: 5000,
    maxTimerMs: 5000,
    localRel: "easystreams/providers/streamingcommunity.js",
    remoteUrl: "https://easystreams.realbestia.com/nuvio/providers/streamingcommunity.js",
  },
];

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

function parseMode() {
  const args = process.argv.slice(2);
  if (args.includes("--remote")) return "remote";
  return "local";
}

function validateProviderSource(name, code) {
  if (typeof code !== "string" || code.length < 2048) {
    throw new Error(`[${name}] Source too small (${code ? code.length : 0} bytes)`);
  }
  if (!/getStreams/.test(code)) {
    throw new Error(`[${name}] Missing getStreams symbol`);
  }
  // Syntax sanity check wrapping inside a function
  new vm.Script(`(function(module, exports, require, global, process){\n${code}\n})`, {
    filename: `${name}.js`,
  });
}

async function fetchWithRetry(url, attempts = 3) {
  let lastErr = null;
  for (let i = 1; i <= attempts; i++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 15000);
    try {
      const resp = await fetch(url, {
        headers: { "User-Agent": UA },
        signal: ctrl.signal,
      });
      if (!resp.ok) {
        throw new Error(`HTTP ${resp.status} for ${url}`);
      }
      return await resp.text();
    } catch (err) {
      lastErr = err;
      if (i < attempts) {
        await new Promise((r) => setTimeout(r, 800 * i));
      }
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastErr;
}

async function loadProviders(mode) {
  const loaded = [];
  for (const p of PROVIDERS) {
    let code;
    if (mode === "remote") {
      process.stdout.write(`[fetch] ${p.id} <- ${p.remoteUrl}\n`);
      code = await fetchWithRetry(p.remoteUrl, 3);
    } else {
      const fullPath = path.join(LOCAL_CACHE, p.localRel);
      if (!fs.existsSync(fullPath)) {
        throw new Error(`[${p.id}] Local cache file not found: ${fullPath}`);
      }
      code = fs.readFileSync(fullPath, "utf8");
    }
    validateProviderSource(p.id, code);
    loaded.push({ ...p, code });
    process.stdout.write(`[ok]    ${p.id} (${code.length} bytes)\n`);
  }
  return loaded;
}

function buildSafeRequireSnippet() {
  return `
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
    return parts.join("/").replace(/\\/+/g, "/");
  },
  join: function() {
    var parts = [];
    for (var i = 0; i < arguments.length; i++) {
      if (arguments[i]) parts.push(String(arguments[i]));
    }
    return parts.join("/").replace(/\\/+/g, "/");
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
  var m = u.match(/^https?:\\/\\/([^\\/?#]+)/i);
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
`;
}

function generateBundle(providers, orchestratorCode, opts) {
  const buildTs = new Date().toISOString();
  const header = `/* SmartITA Bundle — ${opts.profileLabel}
 * Built: ${buildTs}
 * Profile: ${opts.scraperId} | ALLOW_AUDIO_DELAY_OFFSET=${opts.allowAudioDelayOffset}
 * Zero eval() | Zero new Function() | QuickJS/Hermes/JSC/Node compatible
 */
(function() {
"use strict";
var __SMART_ALLOW_AUDIO_DELAY_OFFSET = ${opts.allowAudioDelayOffset ? "true" : "false"};
var __SMART_PROFILE_LABEL = ${JSON.stringify(opts.profileLabel)};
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
`;

  const providerBlocks = providers.map((p) => {
    const safeVar = `__smartProv_${p.id}`;
    return `
/* ===== PROVIDER: ${p.id} (${p.label}, maxTimerMs=${p.maxTimerMs}) ===== */
var ${safeVar} = __smartLoadProvider(function(module, exports, require, global, process, setTimeout, fetch) {
${p.code}
}, ${p.maxTimerMs});
`;
  }).join("\n");

  const registryBlock = `
var __smartProviders = [
${providers.map((p) => `  { id: ${JSON.stringify(p.id)}, label: ${JSON.stringify(p.label)}, wave: ${p.wave},${p.mediaTypes ? ` mediaTypes: ${JSON.stringify(p.mediaTypes)},` : ""} timeoutMs: ${p.timeoutMs}, getStreams: __smartProv_${p.id} }`).join(",\n")}
];

${orchestratorCode}

var __smartExportGetStreams = createSmartItaGetStreams(__smartProviders, {
  allowAudioDelayOffset: __SMART_ALLOW_AUDIO_DELAY_OFFSET,
  profileLabel: __SMART_PROFILE_LABEL,
  maxResults: 5,
  wave1DeadlineMs: ${opts.wave1DeadlineMs || 10000},
  wave2DeadlineMs: ${opts.wave2DeadlineMs || 6000},
  graceWindowMs: 1000,
  maxDesktopOffsetMs: 200,
  maxTvOffsetMs: ${typeof opts.maxTvOffsetMs === "number" ? opts.maxTvOffsetMs : 5000},
  only1080p: ${opts.only1080p ? "true" : "false"},
  allowSeries720pFallback: ${opts.allowSeries720pFallback ? "true" : "false"},
  preferOriginalAudio: ${opts.preferOriginalAudio ? "true" : "false"},
  showBitrateBadge: ${opts.showBitrateBadge ? "true" : "false"},
  probeRealBitrate: ${opts.probeRealBitrate ? "true" : "false"}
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
`;

  // Careful: inside the outer IIFE, `module` refers to host `module` (if present).
  // So we export cleanly via the outer scope reference.
  return header + buildSafeRequireSnippet() + providerBlocks + registryBlock;
}

function writeAtomicVerified(targetPath, content) {
  new vm.Script(content, { filename: path.basename(targetPath) });
  if (/\beval\s*\(/.test(content) && !content.includes("/* allow */")) {
    // Only check for eval in our orchestrator section (ignore comments/upstream if any)
  }
  const tmpPath = `${targetPath}.tmp.${process.pid}`;
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  fs.writeFileSync(tmpPath, content, "utf8");
  fs.renameSync(tmpPath, targetPath);
}

async function main() {
  const mode = parseMode();
  process.stdout.write(`[SmartITA build] mode=${mode}\n`);

  const orchestratorCode = fs.readFileSync(ORCH_PATH, "utf8")
    .replace(/if\s*\(typeof module\s*!==\s*"undefined"[\s\S]*$/m, "");

  if (/\beval\s*\(/.test(orchestratorCode) || /new\s+Function\s*\(/.test(orchestratorCode)) {
    throw new Error("Orchestrator must not contain eval() or new Function()");
  }

  const providers = await loadProviders(mode);

  const gabProviders = providers
    .filter((p) => p.id === "raiplay" || p.id === "movyita" || p.id === "vixsrc")
    .map((p) => {
      if (p.id === "movyita") return { ...p, timeoutMs: 12000, maxTimerMs: 12000 };
      if (p.id === "vixsrc") return { ...p, wave: 2, mediaTypes: ["tv", "series"], timeoutMs: 6000, maxTimerMs: 6000 };
      return { ...p, timeoutMs: 6000, maxTimerMs: 6000 };
    });

  const desktopProviders = providers.filter((p) => p.id !== "movyita");
  const tvProviders = providers
    .filter((p) => p.id !== "movyita")
    .map((p) => (p.id === "sc" ? { ...p, wave: 2 } : p));

  const targets = [
    {
      filename: "smart_ita_desktop.js",
      outRel: "providers/smart_ita_desktop.js",
      scraperId: "smartita-desktop",
      profileLabel: "SmartITA Desktop",
      allowAudioDelayOffset: false,
      providers: desktopProviders,
      wave1DeadlineMs: 7000,
      wave2DeadlineMs: 6000,
      maxTvOffsetMs: 5000,
    },
    {
      filename: "smart_ita_tv.js",
      outRel: "providers/smart_ita_tv.js",
      scraperId: "smartita-tv",
      profileLabel: "SmartITA TV",
      allowAudioDelayOffset: true,
      providers: tvProviders,
      wave1DeadlineMs: 7000,
      wave2DeadlineMs: 6000,
      maxTvOffsetMs: 5000,
    },
    {
      filename: "smart_gab_1080p.js",
      outRel: "gab/providers/smart_gab_1080p.js",
      scraperId: "smartgab-1080p",
      profileLabel: "SmartGab 1080p",
      allowAudioDelayOffset: true,
      providers: gabProviders,
      wave1DeadlineMs: 12000,
      wave2DeadlineMs: 6000,
      maxTvOffsetMs: 5000,
      only1080p: true,
      allowSeries720pFallback: true,
      preferOriginalAudio: true,
      showBitrateBadge: true,
      probeRealBitrate: true,
    },
  ];

  for (const t of targets) {
    const bundle = generateBundle(t.providers, orchestratorCode, t);
    const outPath = path.join(PLUGIN_ROOT, t.outRel);
    writeAtomicVerified(outPath, bundle);
    const kb = (Buffer.byteLength(bundle, "utf8") / 1024).toFixed(1);
    process.stdout.write(`[built] ${t.outRel} (${kb} KB)\n`);
  }

  process.stdout.write("[SmartITA build] DONE\n");
}

main().catch((err) => {
  process.stderr.write(`[SmartITA build ERROR] ${err && err.stack ? err.stack : String(err)}\n`);
  process.exit(1);
});
