# SmartITA & SmartGab — Plugin JS Wrapper per Nuvio

[![Sync Upstream Providers](https://github.com/NuvStreIt/smart-ita-nuvio/actions/workflows/sync-upstream.yml/badge.svg)](https://github.com/NuvStreIt/smart-ita-nuvio/actions/workflows/sync-upstream.yml)

Orchestratori HTTP gratuiti per **Nuvio** (`Desktop`, `TV`, `Mobile`) senza alcuna modifica ai binari ufficiali dell'app. Zero dipendenze `npm`, zero credenziali, zero `eval()`.

## Manifest Live

- **Famiglia ITA (`SmartITA`)**: `https://raw.githubusercontent.com/NuvStreIt/smart-ita-nuvio/main/manifest.json`
- **Personale Originale (`SmartGab 1080p`)**: `https://raw.githubusercontent.com/NuvStreIt/smart-ita-nuvio/main/gab/manifest.json`

## Profili inclusi

| Bundle | Scraper ID | Profilo | Dispositivi |
|---|---|---|---|
| `providers/smart_ita_desktop.js` | `smartita-desktop` | `100% ITA nativo zero-desync` (`RaiPlay`/`PaCC`/`CB01`/`Guardoserie 1080p` → `SC`/`CB01`/`PaCC`/`VixSrc`/`Guardoserie 720p`); **ZERO `MovyITA`**; no-op `0 ms` su `NuvioTV` (assenza `setTimeout`) | Windows, macOS, Android, iOS |
| `providers/smart_ita_tv.js` | `smartita-tv` | `100% ITA nativo zero-desync` (`RaiPlay`/`PaCC`/`CB01`/`Guardoserie 1080p` → `CB01`/`PaCC`/`VixSrc`/`Guardoserie 720p`); **ZERO `MovyITA`**, `SC` rimosso su TV; fast-exit immediato senza `setTimeout` | NuvioTV / Fire Stick |
| `gab/providers/smart_gab_1080p.js` | `smartgab-1080p` | Solo `1080p` sui film (`RaiPlay` + `MovyITA`, URL `https://` diretto per `Silero VAD`, **bitrate reale misurato via `HEAD` su segmenti HLS** con fallback `~stima`); fallback `VixSrc` Wave 2 **solo su serie TV** quando Wave 1 è vuota | Windows, macOS, Android, Fire Stick |

## Architettura (`v1.3.2` — Zero-Desync ITA Nativo + Fallback Multi-Sito Anti-Hang)

### `SmartITA` (`Desktop` / `TV`)
- **Wave 1 rapida** (`deadline 7 s`, `timeout 5–6 s` per provider, **zero `MovyITA`**, max `2` stream per provider per garantire alternative diverse, circuit-breaker host morti TTL `5 min`, fast-exit Fire OS su `bestTier <= 20` oppure `distinctProviderCount >= 2` e `completedCount >= entries - 1`):
  - **Tier 10**: `RaiPlay 1080p` (escluso probe fittizio `tmdbId === '603'`)
  - **Tier 15**: `PaCC 1080p` (multi-audio nativo ITA 5.1, singolo mux HLS)
  - **Tier 20**: `CB01 1080p` *(solo film, MP4 diretto)*
  - **Tier 24**: `Altadefinizione 1080p` *(backup multi-CDN MP4)*
  - **Tier 25**: `StreamingCommunity 1080p` *(solo Desktop; su TV spostato in Wave 2)*
  - **Tier 26**: `VixSrc 1080p` (URL inline normalizzato `data://application/m3u8/;base64,...#.m3u8`)
  - **Tier 28**: `CB01 720p` *(solo film, MP4 diretto)*
  - **Tier 30**: `StreamingCommunity 720p` *(solo Desktop; su TV Wave 2)*
  - **Tier 32**: `PaCC 720p`
  - **Tier 35**: `VixSrc 720p`
  - **Tier 42**: `Altadefinizione 720p` *(backup MP4 `~24 Mbps` sempre disponibile se `VixSrc`/`CB01` cadono)*
- **Wave 2 fallback** *(solo su miss di Wave 1, evita hang su Fire OS senza `setTimeout`)*:
  - **Tier 25 / 30**: `StreamingCommunity 1080p / 720p` *(su TV)*
  - **Tier 20 / 36**: `Guardoserie 1080p / 720p` *(solo `tv`/`series`)*

### Scarti permanenti
`4K/2160p`, `DualSync`, `sun2.warmsquare.top`, e (solo `SmartITA`) `Solo audio originale`, `⛔`, `Audio non in sync` / `versioni diverse` / `velocità`.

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
