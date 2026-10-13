# Prestazioni delle immagini — 13 ottobre 2026

Le copertine e i caroselli scaricavano gli originali: copertine JPG di
2662 × 2582 px (1,3–2,8 MB ciascuna) per card larghe circa 382 px su desktop.
Le sette copertine occupavano complessivamente 14,30 MB. I mockup PNG
occupavano 18,88 MB complessivi; il carosello Betta47 richiedeva subito tutte
le tre slide, circa 3,79 MB, oltre alla hero.

Lo script precedente produceva formati moderni senza collegarli ai componenti,
non generava risoluzioni responsive e non veniva eseguito dalla build normale.
Il carosello caricava tutte le slide e avanzava anche fuori dallo schermo.
Un controllo singolo sul sito pubblico ha misurato per `betta47.jpg`
2.811.730 byte, TTFB circa 144 ms e trasferimento totale circa 1,96 secondi
sulla connessione disponibile: il peso dei file è un collo di bottiglia concreto.

## Confronto nel browser

Due build locali separate, servite da Nginx con la stessa configurazione.
La baseline conserva il comportamento dei componenti prima dell'intervento e
le modifiche SEO già presenti nel workspace. Chromium, cache HTTP vuota e
service worker escluso, download 4 Mbps, upload 1 Mbps, latenza 80 ms,
CPU non limitata. Desktop 1440 × 900, DPR 1; mobile 390 × 844, DPR 2.
Tre campioni indipendenti eseguiti contemporaneamente per ogni condizione;
i valori sotto sono le mediane.

Il tempo è misurato dalla navigazione fino al completamento delle immagini
visibili dopo aver portato card/carousel nel viewport. Per il dettaglio,
l'autoplay viene fermato prima della misura e viene mostrata la prima slide.
Sono misure di laboratorio; non sono punteggi Lighthouse o garanzie sui tempi
in produzione. LCP/CLS nei JSON sono diagnostici durante lo scroll automatico,
non una misurazione dei Core Web Vitals di una visita senza interazioni.

| Dispositivo | Contenuto | Prima | Dopo | Riduzione del tempo |
| --- | --- | ---: | ---: | ---: |
| Desktop | Home: card visibili | 37.73 s | 1.36 s | 96.4% |
| Desktop | Dettaglio Betta47: prima slide | 16.95 s | 2.22 s | 86.9% |
| Mobile | Home: card visibili | 32.03 s | 1.84 s | 94.2% |
| Mobile | Dettaglio Betta47: prima slide | 16.94 s | 2.02 s | 88.1% |

Dati: [baseline](../output/playwright/images-before.json),
[ottimizzato](../output/playwright/images-after.json).
La baseline utilizza i JPG/PNG originali. Il giro sulle slide è stato ripetuto
con autoplay fermo per evitare che cambiasse l'immagine visibile durante
l'attesa.

## Peso delle sette copertine

Originali: 14,30 MB. Totali AVIF per risoluzione, senza sommare più varianti
della stessa immagine; il browser sceglie una sola variante per card.

| Risoluzione | Peso complessivo | Risparmio rispetto agli originali |
| --- | ---: | ---: |
| Desktop (400 px) | 72.7 KB | 99.5% |
| Mobile con DPR 2 (768 px) | 194.1 KB | 98.6% |
| Variante massima (1280 px) | 409.0 KB | 97.1% |

## Intervento

- Sharp genera AVIF e WebP a più larghezze, mantenendo intatti gli originali.
- `picture`, `srcset` e `sizes` selezionano formato e risoluzione adatti allo schermo.
- Card lazy; hero dei dettagli eager con priorità alta e dimensioni dichiarate.
- Nel carosello vengono inizialmente montate solo prima slide e successiva;
  le altre entrano quando richieste. Le slide già visitate restano disponibili.
- L'autoplay si ferma quando il carosello è fuori dal viewport.
- Generazione automatica in build e avvio dev, riuso incrementale delle varianti.
- URL con hash del contenuto e cache Nginx annuale immutable per `/optimized/`;
  rimossa la data Expires fissa già scaduta. Asset mancanti rispondono 404.

## Verifica

Build TypeScript/Vite/prerender, build Docker e lint dei componenti modificati passati.
Manifest verificato: tutte le varianti referenziate esistono.
Nginx `-t` passato; HTTP verificato per AVIF, cache annuale e asset inesistente.

Verifica nel browser di tutte le sette card e di tutte le slide dei sette
progetti su desktop e mobile: 16 combinazioni pagina/viewport, nessun errore
JavaScript o HTTP. Verificati salto a una slide, ritorno alla prima e fallback
WebP. [Risultati](../output/playwright/images-verification.json).
Controllo visivo di card e carosello passato.

La verifica riguarda build locali. Il sito pubblico non è stato aggiornato.
Per ripetere il benchmark, usare `scripts/benchmark-images.playwright.js` con
Playwright CLI e un server locale della build, come descritto nel README.
Il server Vite preview richiede lo slash finale sulle pagine dettaglio per
servire il loro HTML prerenderizzato: lo script lo aggiunge automaticamente.
