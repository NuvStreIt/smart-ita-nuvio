# SmartITA — Plugin JS Wrapper per Nuvio

Orchestratore HTTP gratuito 1-click per **Nuvio** (`Desktop`, `TV`, `Mobile`) senza alcuna modifica ai binari ufficiali dell'app.

Aggrega in parallelo 6 sorgenti italiane selezionate, scarta automaticamente flussi rotti/fuori sync/4K/watermark e restituisce al massimo **5 stream** già ordinati per qualità e affidabilità, con **early-exit** rapido.

## Profili inclusi in `manifest.json`

| Scraper ID | Nome | Profilo sync audio | Dispositivi |
|---|---|---|---|
| `smartita-desktop` | `🎬 SmartITA Desktop` | Accetta `MovyITA 1080p` solo se `in sync` o `|offset| < 200 ms` | Windows, macOS, Android, iOS |
| `smartita-tv` | `📺 SmartITA TV` | Accetta `MovyITA 1080p` con offset automatico (`behaviorHints.audioDelayMs` preservato) | NuvioTV / Fire Stick |

## Ordine di priorità (Tier)

1. **Tier 10**: `RaiPlay 1080p` (escluso il probe fittizio su `tmdbId === '603'`)
2. **Tier 20**: `MovyITA 1080p` (sync-validato per profilo)
3. **Tier 30**: `PaCC 1080p`
4. **Tier 35/36**: `VixSrc 1080p` / `StreamingCommunity 1080p`
5. **Tier 40**: `CB01 1080p`
6. **Tier 50/60**: `VixSrc 720p` / `StreamingCommunity 720p` (fallback pulito senza watermark)

Scarti permanenti: `4K/2160p`, `DualSync`, `Altadefinizione`, `sun2.warmsquare.top`, `Solo audio originale`, `⛔`, `Audio non in sync` / `versioni diverse` / `velocità`.

## Comandi locali (zero dipendenze `npm`)

```bash
# Build da cache locale o direttamente da upstream
node scripts/build_bundle.mjs --local
node scripts/build_bundle.mjs --remote

# Smoke test in sandbox restrittivo QuickJS-like (8 titoli reali)
node scripts/smoke_test.mjs
```

## Aggiornamento automatico

Il workflow `.github/workflows/sync-upstream.yml` gira ogni 12 ore su GitHub Actions (free tier): riscarica i provider upstream, ricostruisce i bundle ed esegue `smoke_test.mjs`. Il commit automatico avviene **solo** se tutti gli assert passano.

## Sicurezza & Compatibilità

- ES2018 puro, zero `eval()`, zero `new Function()`.
- Isolamento IIFE per ogni provider con `safeRequire` (compatibile con `QuickJS`, `Hermes`, `JavaScriptCore` e Node.js).
- Nessuna credenziale, nessun token, nessun servizio a pagamento.
