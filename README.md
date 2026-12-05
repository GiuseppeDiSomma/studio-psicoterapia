# Studio Psicoterapia – sito web

Sito dello studio di psicoterapia del Dott. Giuseppe Di Somma, Psicologo Psicoterapeuta (Napoli).

È un **sito statico** (solo HTML, CSS e JavaScript, nessuna libreria): si pubblica gratis con
GitHub Pages su https://giuseppedisomma.github.io/studio-psicoterapia/

## Cartelle e file

| Percorso | Cosa contiene |
|---|---|
| `index.html` | La pagina: testi, contatti, foto. **Qui si modificano i contenuti.** |
| `assets/css/main.css` | Grafica, colori, animazioni e le 4 scene del mare. |
| `assets/js/scena.js` | Sceglie la scena (alba, giorno, tramonto, notte) in base all'ora. |
| `assets/js/main.js` | Menu, gabbiano, coda di balena, stelle, galleria a tutto schermo. |
| `assets/img/` | Logo (SVG) e icone. |
| `assets/fonts/` | Font Fraunces e Nunito Sans, inclusi (niente Google Fonts, GDPR). |
| `foto/` | Foto del sito (per ora segnaposto). |
| `archivio/` | Il vecchio tema WordPress v1.5.1, conservato per riferimento. |

## Il mare cambia con l'ora

`scena.js` calcola alba e tramonto veri di Napoli per il giorno di oggi (cambiano con le stagioni):

- **alba**: da 40 minuti prima a 80 minuti dopo il sorgere del sole
- **giorno**: fino a 80 minuti prima del tramonto
- **tramonto**: da 80 minuti prima a 35 minuti dopo il tramonto
- **notte**: il resto (luna e stelle, niente gabbiano)

Per vedere una scena a scelta si aggiunge all'indirizzo `?scena=alba`, `?scena=giorno`,
`?scena=tramonto` oppure `?scena=notte`.

## Modificare i contenuti

Si apre `index.html` (con Visual Studio Code, oppure su GitHub con la matita ✏️) e si cambia il testo.
Dati ancora da inserire: numero di iscrizione all'Albo, telefono e WhatsApp (oggi `+39 000 000 0000`),
email (oggi `info@esempio.it`), P.IVA, indirizzo definitivo, privacy policy, foto vere.

Le foto vanno in `foto/` con lo stesso nome di quelle di prova, oppure si cambia il nome in `index.html`.

## Prima di renderlo il sito definitivo

In `index.html` c'è `<meta name="robots" content="noindex, nofollow">`: tiene il sito fuori da Google
finché è un'anteprima. Va tolto quando il sito è pronto.
