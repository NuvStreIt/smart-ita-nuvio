# SmartITA & SmartGab — Plugin JS Wrapper per Nuvio

[![Sync Upstream Providers](https://github.com/NuvStreIt/smart-ita-nuvio/actions/workflows/sync-upstream.yml/badge.svg)](https://github.com/NuvStreIt/smart-ita-nuvio/actions/workflows/sync-upstream.yml)

Orchestratori HTTP gratuiti per **Nuvio** (`Desktop`, `TV`, `Mobile`) senza alcuna modifica ai binari ufficiali dell'app. Zero dipendenze `npm`, zero credenziali, zero `eval()`.

## Manifest Live

- **Famiglia ITA (`SmartITA`)**: `https://raw.githubusercontent.com/NuvStreIt/smart-ita-nuvio/main/manifest.json`
- **Personale Originale (`SmartGab 1080p`)**: `https://raw.githubusercontent.com/NuvStreIt/smart-ita-nuvio/main/gab/manifest.json`

## Profili inclusi

| Bundle | Scraper ID | Profilo | Dispositivi |
|---|---|---|---|
| `providers/smart_ita_desktop.js` | `smartita-desktop` | `MovyITA 1080p` solo se `in sync` o `|offset| < 200 ms`; include `StreamingCommunity`; no-op `0 ms` su `NuvioTV` (assenza `setTimeout`) | Windows, macOS, Android, iOS |
| `providers/smart_ita_tv.js` | `smartita-tv` | `MovyITA 1080p` con `|offset| <= 5 s` (`behaviorHints.audioDelayMs` preservato, PR `#3781`); fast-exit immediato senza `setTimeout`; `SC` rimosso su TV | NuvioTV / Fire Stick |
| `gab/providers/smart_gab_1080p.js` | `smartgab-1080p` | Solo `1080p` sui film (`RaiPlay` + `MovyITA`, URL `https://` diretto per `Silero VAD`, **bitrate reale misurato via `HEAD` su segmenti HLS** con fallback `~stima`); fallback `VixSrc` Wave 2 **solo su serie TV** quando Wave 1 è vuota | Windows, macOS, Android, Fire Stick |

## Architettura 2-Wave (Zero-Orphan)

### `SmartITA` (`Desktop` / `TV`)
- **Wave 1** (budget `10 s` per `MovyITA`, `5 s` per gli altri):
  - **Tier 10**: `RaiPlay 1080p` (escluso probe fittizio `tmdbId === '603'`)
  - **Tier 20**: `MovyITA 1080p` (sync-validato: `< 200 ms` Desktop, `<= 5000 ms` TV)
  - **Tier 22**: `Guardoserie 1080p` *(**solo `tv`/`series`**, zero impatto sui film)*
  - **Tier 25 / 30**: `StreamingCommunity 1080p / 720p` *(solo Desktop — rimosso su TV per `HTTP 410`)*
  - **Tier 26 / 35**: `VixSrc 1080p / 720p` (URL inline normalizzato `data://application/m3u8/;base64,...#.m3u8`)
  - **Tier 36**: `Guardoserie 720p` *(solo `tv`/`series`)*
- **Wave 2** (solo su miss di Wave 1):
  - **Tier 40**: `CB01 1080p`
  - **Tier 50**: `PaCC 1080p`

### Scarti permanenti
`4K/2160p`, `DualSync`, `Altadefinizione`, `sun2.warmsquare.top`, e (solo `SmartITA`) `Solo audio originale`, `⛔`, `Audio non in sync` / `versioni diverse` / `velocità`.

## Comandi locali

```bash
# Build da cache locale o direttamente da upstream
node scripts/build_bundle.mjs --local
node scripts/build_bundle.mjs --remote

# Smoke test in sandbox restrittivo QuickJS-like (anti-429 sequenziale)
node scripts/smoke_test.mjs
```

## Aggiornamento automatico

Il workflow `.github/workflows/sync-upstream.yml` gira ogni 12 ore su GitHub Actions: riscarica i provider upstream, ricostruisce i 3 bundle ed esegue `smoke_test.mjs`. Il commit automatico avviene **solo** se tutti gli assert passano.
