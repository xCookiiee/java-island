# Java Island

Ein Browserspiel, mit dem man Java lernt, ähnlich wie SQL Island. Der Java-Code wird
nicht echt kompiliert, sondern von einem kleinen Interpreter im Browser ausgeführt.
Dafür braucht die Seite keinen Server.

## Entwicklung

```bash
npm install
npm run dev        # Entwicklungsserver
npm test           # Tests für Interpreter und Level
npm run build      # Produktionsbuild nach dist/
npm run preview    # Build lokal ansehen
```

## Projektstruktur

- `src/engine/` – Java-Interpreter (Tokenizer, Parser, Ausführung)
- `src/levels/` – Kapitel und Level mit Geschichte, Aufgabe, Hinweisen und Musterlösung
- `src/components/` – Inselkarte und Levelansicht
- `src/state/` – Fortschritt im localStorage des Browsers

## Deployment als statische Seite

Der Build in `dist/` besteht nur aus HTML-, CSS- und JavaScript-Dateien. Er lässt sich bei jedem
statischen Webhost veröffentlichen. Die Konfiguration `base: './'` in `vite.config.ts` sorgt dafür,
dass die Seite auch in einem Unterordner funktioniert.

### Variante 1: GitHub Pages mit GitHub Actions

Die Datei `.github/workflows/deploy.yml` baut die Seite bei jedem Push auf `main` und veröffentlicht sie.

1. Das Projekt in ein GitHub-Repository hochladen.
2. Im Repository unter **Settings → Pages** als Quelle **GitHub Actions** wählen.
3. Auf `main` pushen. Die Adresse erscheint danach im Workflow-Lauf.

### Variante 2: Manuell auf einen beliebigen Webhost

1. `npm run build` ausführen.
2. Den Inhalt von `dist/` auf den Webspace hochladen (per FTP, Netlify Drop, Cloudflare Pages o. Ä.).

### Hinweis zum Fortschritt

Der Lernfortschritt wird im Browser gespeichert (localStorage). Er gilt also pro Gerät und Browser
und nicht für alle Besucher gemeinsam.
