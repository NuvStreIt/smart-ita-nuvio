#!/usr/bin/env node
/**
 * SmartITA & SmartGab Smoke Test — Sandbox restrittivo QuickJS-like (NO fs/path/crypto/undici al top-level).
 * Anti-429 friendly: esecuzione sequenziale con pausa tra titoli.
 * Verifica tutti e 3 i bundle (Desktop, TV, SmartGab 1080p) con asserzioni bloccanti.
 */

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PLUGIN_ROOT = path.resolve(__dirname, "..");

const DESKTOP_BUNDLE = path.join(PLUGIN_ROOT, "providers", "smart_ita_desktop.js");
const TV_BUNDLE = path.join(PLUGIN_ROOT, "providers", "smart_ita_tv.js");
const GAB_BUNDLE = path.join(PLUGIN_ROOT, "gab", "providers", "smart_gab_1080p.js");

const TEST_TITLES = [
  { name: "Sinners (2025)", id: "tt31193180", type: "movie", season: undefined, episode: undefined, expectEarlyExit: true },
  { name: "Mare Fuori S01E01", id: "tt6864602", type: "series", season: 1, episode: 1, expectRaiPlay: true },
  { name: "Dune - Parte uno (2021)", id: "tt1160419", type: "movie", season: undefined, episode: undefined, checkOffsetDiff: true },
  { name: "Il padrino (1972)", id: "tt0068646", type: "movie", season: undefined, episode: undefined },
  { name: "Perfetti sconosciuti (2016)", id: "tt4901306", type: "movie", season: undefined, episode: undefined },
  { name: "Interstellar (2014)", id: "tt0816692", type: "movie", season: undefined, episode: undefined, checkOffsetDiff: true },
  { name: "The Matrix (603 probe guard)", id: "603", type: "movie", season: undefined, episode: undefined, guardMatrixProbe: true },
  { name: "Stranger Things S01E01", id: "tt4574334", type: "series", season: 1, episode: 1 },
];

const FORBIDDEN_SUBSTRINGS = [
  "sun2.warmsquare.top",
  "dualsync",
  "altadefinizione",
  "test nuvio",
  "\uD83E\uDDEA",
];

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function createQuickJsLikeSandbox(bundlePath, opts = {}) {
  const code = fs.readFileSync(bundlePath, "utf8");
  const mod = { exports: {} };

  const sandbox = {
    module: mod,
    exports: mod.exports,
    require: function quickJsRequire(name) {
      throw new Error("Module '" + name + "' not found in QuickJS sandbox");
    },
    console: {
      log: () => {},
      info: () => {},
      warn: () => {},
      error: () => {},
      debug: () => {},
    },
    fetch: globalThis.fetch.bind(globalThis),
    Headers: globalThis.Headers,
    Request: globalThis.Request,
    Response: globalThis.Response,
    AbortController: globalThis.AbortController,
    AbortSignal: globalThis.AbortSignal,
    URL,
    URLSearchParams,
    TextEncoder,
    TextDecoder,
    atob: globalThis.atob.bind(globalThis),
    btoa: globalThis.btoa.bind(globalThis),
    Promise,
  };
  if (!opts.noTimers) {
    sandbox.setTimeout = setTimeout;
    sandbox.clearTimeout = clearTimeout;
  }
  if (typeof opts.fetchImpl === "function") {
    sandbox.fetch = opts.fetchImpl;
  }
  sandbox.globalThis = sandbox;
  sandbox.global = sandbox;

  const ctx = vm.createContext(sandbox);
  const script = new vm.Script(code, { filename: path.basename(bundlePath) });
  script.runInContext(ctx, { timeout: 8000 });

  const fn = (mod.exports && typeof mod.exports.getStreams === "function")
    ? mod.exports.getStreams
    : sandbox.getStreams;

  if (typeof fn !== "function") {
    throw new Error(`getStreams not exported by ${bundlePath}`);
  }
  return fn;
}

function parseOffsetMsFromText(text) {
  const m = String(text || "").match(/([+-])\s*(\d+)\s*[,.]\s*(\d{1,3})\s*s\b/i);
  if (!m) return null;
  const sec = parseInt(m[2], 10);
  const frac = m[3].padEnd(3, "0").slice(0, 3);
  return sec * 1000 + parseInt(frac, 10);
}

function checkStreamSafety(profile, titleName, streams) {
  const errs = [];
  for (let i = 0; i < streams.length; i++) {
    const s = streams[i];
    const expectedTag = `· #${i + 1} · `;
    if (!String(s.name || "").includes(expectedTag)) {
      errs.push(`[${profile}] ${titleName}: expected rank tag '${expectedTag}' in '${s.name}'`);
    }
    const blob = `${s.name || ""} ${s.title || ""} ${s.description || ""} ${s.url || ""}`.toLowerCase();
    for (const bad of FORBIDDEN_SUBSTRINGS) {
      if (blob.includes(bad.toLowerCase())) {
        errs.push(`[${profile}] ${titleName}: forbidden substring '${bad}' in '${s.name}'`);
      }
    }
    if (/\b(4k|2160p|uhd)\b/i.test(`${s.name || ""} ${s.title || ""}`)) {
      errs.push(`[${profile}] ${titleName}: forbidden 4K stream '${s.name}'`);
    }
    const rawUrl = String(s.url || "").trim();
    if (rawUrl.toLowerCase().startsWith("data:")) {
      if (/^data:application\/vnd\.apple\.mpegurl/i.test(rawUrl)) {
        errs.push(`[${profile}] ${titleName}: unnormalized VixSrc data: URL without '//' in '${s.name}'`);
      }
      if (!rawUrl.startsWith("data://application/m3u8/;base64,") || !/#\.m3u8$/i.test(rawUrl)) {
        errs.push(`[${profile}] ${titleName}: malformed inline HLS data:// URL in '${s.name}'`);
      }
    }
    if (profile === "Desktop" && /movyita/i.test(s.name || "")) {
      const hintMs = s.behaviorHints && typeof s.behaviorHints.audioDelayMs === "number"
        ? Math.abs(s.behaviorHints.audioDelayMs)
        : null;
      const textMs = parseOffsetMsFromText(s.title || "");
      const effectiveMs = hintMs !== null ? hintMs : textMs;
      if (effectiveMs !== null && effectiveMs >= 200) {
        errs.push(`[Desktop] ${titleName}: MovyITA offset ${effectiveMs}ms >= 200ms allowed unexpectedly!`);
      }
    }
    if (profile === "TV" && /movyita/i.test(s.name || "")) {
      const hintMs = s.behaviorHints && typeof s.behaviorHints.audioDelayMs === "number"
        ? Math.abs(s.behaviorHints.audioDelayMs)
        : null;
      const textMs = parseOffsetMsFromText(s.title || "");
      const effectiveMs = hintMs !== null ? hintMs : textMs;
      if (effectiveMs !== null && effectiveMs > 5000) {
        errs.push(`[TV] ${titleName}: MovyITA offset ${effectiveMs}ms > 5000ms cap allowed unexpectedly!`);
      }
    }
  }
  return errs;
}

async function runProfile(label, getStreams, title) {
  const t0 = Date.now();
  let streams = [];
  let error = null;
  try {
    streams = await Promise.resolve(getStreams(title.id, title.type, title.season, title.episode));
    if (!Array.isArray(streams)) streams = [];
  } catch (e) {
    error = e && e.message ? e.message : String(e);
  }
  const ms = Date.now() - t0;
  return { label, title: title.name, ms, count: streams.length, streams, error };
}

function checkStaticBundles() {
  const errs = [];
  const tvCode = fs.readFileSync(TV_BUNDLE, "utf8");
  const deskCode = fs.readFileSync(DESKTOP_BUNDLE, "utf8");
  const gabCode = fs.readFileSync(GAB_BUNDLE, "utf8");

  if (tvCode.includes("PROVIDER: sc (")) errs.push("[Static] smart_ita_tv.js must NOT include StreamingCommunity (sc)");
  if (!tvCode.includes("PROVIDER: guardoserie (")) errs.push("[Static] smart_ita_tv.js must include Guardoserie");
  if (!tvCode.includes("maxTvOffsetMs: 5000")) errs.push("[Static] smart_ita_tv.js must set maxTvOffsetMs: 5000");
  if (!deskCode.includes("PROVIDER: guardoserie (")) errs.push("[Static] smart_ita_desktop.js must include Guardoserie");
  if (!gabCode.includes("allowSeries720pFallback: true")) errs.push("[Static] smart_gab_1080p.js must set allowSeries720pFallback: true");
  if (!gabCode.includes("probeRealBitrate: true")) errs.push("[Static] smart_gab_1080p.js must set probeRealBitrate: true");
  if (!tvCode.includes("probeRealBitrate: false")) errs.push("[Static] smart_ita_tv.js must keep probeRealBitrate: false");
  if (gabCode.includes("PROVIDER: guardoserie (")) errs.push("[Static] smart_gab_1080p.js must NOT include Guardoserie");
  return errs;
}

async function main() {
  if (!fs.existsSync(DESKTOP_BUNDLE) || !fs.existsSync(TV_BUNDLE) || !fs.existsSync(GAB_BUNDLE)) {
    throw new Error("Bundles missing. Run scripts/build_bundle.mjs first.");
  }

  const errors = [...checkStaticBundles()];

  const deskFn = createQuickJsLikeSandbox(DESKTOP_BUNDLE);
  const tvFn = createQuickJsLikeSandbox(TV_BUNDLE);
  const gabFn = createQuickJsLikeSandbox(GAB_BUNDLE);

  let deskHits = 0;
  let tvHits = 0;
  let offsetCheckObserved = false;

  console.log("=== SmartITA Smoke Test (QuickJS-like Sandbox, sequential anti-429) ===");
  console.log("Title                        | Desktop Winner (ms)                       | TV Winner (ms)");
  console.log("-".repeat(115));

  for (const t of TEST_TITLES) {
    const d = await runProfile("Desktop", deskFn, t);
    await sleep(300);
    const tv = await runProfile("TV", tvFn, t);

    if (d.error) errors.push(`[Desktop] ${t.name}: error ${d.error}`);
    if (tv.error) errors.push(`[TV] ${t.name}: error ${tv.error}`);

    if (d.count > 0) deskHits++;
    if (tv.count > 0) tvHits++;

    errors.push(...checkStreamSafety("Desktop", t.name, d.streams));
    errors.push(...checkStreamSafety("TV", t.name, tv.streams));

    const dTop = d.streams[0];
    const tvTop = tv.streams[0];

    const dSummary = dTop ? `${dTop.name.replace("SmartITA Desktop · ", "")} [${d.count}] (${d.ms}ms)` : `MISS (${d.ms}ms)`;
    const tvSummary = tvTop ? `${tvTop.name.replace("SmartITA TV · ", "")} [${tv.count}] (${tv.ms}ms)` : `MISS (${tv.ms}ms)`;
    console.log(`${t.name.padEnd(28)} | ${dSummary.padEnd(41)} | ${tvSummary}`);

    if (t.guardMatrixProbe) {
      if (dTop && /raiplay/i.test(dTop.name)) errors.push(`[Desktop] ${t.name}: RaiPlay 603 probe leaked!`);
      if (tvTop && /raiplay/i.test(tvTop.name)) errors.push(`[TV] ${t.name}: RaiPlay 603 probe leaked!`);
    }

    if (t.checkOffsetDiff && tvTop && /movyita/i.test(tvTop.name)) {
      const tvMs = tvTop.behaviorHints && typeof tvTop.behaviorHints.audioDelayMs === "number"
        ? Math.abs(tvTop.behaviorHints.audioDelayMs)
        : parseOffsetMsFromText(tvTop.title || "");
      if (tvMs !== null && tvMs >= 200) {
        offsetCheckObserved = true;
        if (dTop && /movyita/i.test(dTop.name)) {
          errors.push(`[Diff] ${t.name}: TV got MovyITA ${tvMs}ms, Desktop must NOT pick MovyITA!`);
        }
      }
    }
    await sleep(800);
  }

  console.log("-".repeat(115));
  console.log(`Hits: Desktop ${deskHits}/${TEST_TITLES.length} | TV ${tvHits}/${TEST_TITLES.length} | Offset diff observed: ${offsetCheckObserved}`);

  // SmartGab 1080p checks: movie = pure 1080p + direct https://; tv = fallback VixSrc works on MasterChef S16E01
  console.log("\n=== SmartGab 1080p Checks ===");
  const gabMovie = await runProfile("SmartGab-Movie", gabFn, { name: "Sinners (2025)", id: "tt31193180", type: "movie" });
  console.log(`Sinners (movie)              | ${gabMovie.streams[0] ? `${gabMovie.streams[0].name} (${gabMovie.ms}ms)` : `MISS (${gabMovie.ms}ms)`}`);
  for (const s of gabMovie.streams) {
    if (!/\b1080p\b/i.test(String(s.name || ""))) {
      errors.push(`[SmartGab-Movie] Non-1080p leaked on movie: '${s.name}'`);
    }
    if (/movyita/i.test(String(s.name || "")) && !/^https:\/\//i.test(String(s.url || ""))) {
      errors.push(`[SmartGab-Movie] MovyITA must expose direct https:// URL for Silero VAD, got '${String(s.url || "").slice(0, 40)}'`);
    }
  }
  await sleep(800);

  const gabSeries = await runProfile("SmartGab-Series", gabFn, { name: "MasterChef Italia S16E01", id: "55630", type: "tv", season: 16, episode: 1 });
  console.log(`MasterChef S16E01 (tv)       | ${gabSeries.streams[0] ? `${gabSeries.streams[0].name} (${gabSeries.ms}ms)` : `MISS (${gabSeries.ms}ms)`}`);
  if (gabSeries.count < 1) {
    errors.push("[SmartGab-Series] Expected >= 1 stream on MasterChef Italia S16E01 (Wave 2 VixSrc fallback)");
  }

  // Dedicated NuvioTV (Android / Fire OS) QuickJS simulation: NO setTimeout / clearTimeout globals
  let desktopNoopFetchCalls = 0;
  const desktopNoTimerFn = createQuickJsLikeSandbox(DESKTOP_BUNDLE, {
    noTimers: true,
    fetchImpl: () => {
      desktopNoopFetchCalls++;
      return Promise.reject(new Error("fetch must NOT be called by SmartITA Desktop on NuvioTV"));
    },
  });
  const deskNoopRes = await runProfile("Desktop-NoTimers-Noop", desktopNoTimerFn, { name: "Avengers: Infinity War", id: "tt4154756", type: "movie" });
  if (deskNoopRes.error) errors.push(`[Desktop-NoTimers-Noop] error ${deskNoopRes.error}`);
  if (deskNoopRes.count !== 0) errors.push(`[Desktop-NoTimers-Noop] expected 0 streams, got ${deskNoopRes.count}`);
  if (desktopNoopFetchCalls !== 0) errors.push(`[Desktop-NoTimers-Noop] expected 0 fetch calls, got ${desktopNoopFetchCalls}`);
  if (deskNoopRes.ms >= 50) errors.push(`[Desktop-NoTimers-Noop] expected < 50ms, got ${deskNoopRes.ms}ms`);
  console.log(`\n=== NuvioTV-NoTimers Sandbox Check (Fire OS QuickJS) ===`);
  console.log(`SmartITA Desktop no-op       | [${deskNoopRes.count}] fetches=${desktopNoopFetchCalls} (${deskNoopRes.ms}ms)`);

  const tvNoTimerFn = createQuickJsLikeSandbox(TV_BUNDLE, { noTimers: true });
  const NO_TIMER_TITLES = [
    { name: "Sinners (2025)", id: "tt31193180", type: "movie" },
    { name: "Dune - Parte uno (2021)", id: "tt1160419", type: "movie" },
    { name: "Avengers: Infinity War", id: "tt4154756", type: "movie" },
  ];
  let noTimerHits = 0;
  for (const t of NO_TIMER_TITLES) {
    const r = await runProfile("NuvioTV-NoTimers", tvNoTimerFn, t);
    if (r.error) errors.push(`[NuvioTV-NoTimers] ${t.name}: error ${r.error}`);
    if (r.count > 0) noTimerHits++;
    else errors.push(`[NuvioTV-NoTimers] ${t.name}: returned 0 streams`);
    errors.push(...checkStreamSafety("TV", t.name, r.streams));
    const top = r.streams[0];
    console.log(`${t.name.padEnd(28)} | ${top ? `${top.name.replace("SmartITA TV · ", "")} [${r.count}] (${r.ms}ms)` : `MISS (${r.ms}ms)`}`);
    await sleep(600);
  }
  console.log(`NuvioTV-NoTimers hits: ${noTimerHits}/${NO_TIMER_TITLES.length}`);

  createQuickJsLikeSandbox(GAB_BUNDLE, { noTimers: true });
  console.log("SmartGab 1080p sandbox load: OK (timers + noTimers)");

  if (deskHits < 7) errors.push(`Desktop hits too low: ${deskHits}/${TEST_TITLES.length} (min 7)`);
  if (tvHits < 7) errors.push(`TV hits too low: ${tvHits}/${TEST_TITLES.length} (min 7)`);

  if (errors.length > 0) {
    console.error("\nFAILURES:");
    for (const e of errors) console.error("  - " + e);
    process.exit(1);
  }

  console.log("ALL SMOKE TEST ASSERTIONS PASSED.");
  process.exit(0);
}

main().catch((err) => {
  console.error("[SmokeTest ERROR]", err && err.stack ? err.stack : String(err));
  process.exit(1);
});
