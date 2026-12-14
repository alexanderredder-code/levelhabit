# LevelHabit

Ein Habit Tracker mit Level-System, gebaut als installierbare Web-App für das Handy (iPhone und Android).

## Was die App kann

- **Eigene Ziele anlegen** in drei Arten:
  - **Ja / Nein**: einfach abhaken
  - **Menge**: Minuten, Wiederholungen, Seiten, Gläser oder eine eigene Einheit zählen
  - **Abgewöhnen**: zählt die Tage ohne eine schlechte Angewohnheit, ein Rückfall startet die Serie neu
- **Tage festlegen**: täglich, Mo–Fr oder bestimmte Wochentage
- **Level-System**: 10 XP pro geschafftem Ziel, 25 XP Bonus, wenn an einem Tag alles geschafft ist. Jedes Level braucht mehr XP (Level n braucht `100 × n^1,4` XP).
- **Private Ziele**: hinter einem 4-stelligen Code versteckt
- **Profil** mit Nickname, Profilbild, Alter, Geschlecht, Größe, Gewicht und eigenen Zielen
- **Übersicht** der letzten 30 Tage, Serien und Rekorde

## Datenschutz

Es gibt kein Konto und keinen Server. Alle Daten bleiben im Speicher des Handys (`localStorage`).
Wer die App oder die Browserdaten löscht, verliert auch die Daten.
Der Code für private Ziele wird nur als Prüfsumme (SHA-256) gespeichert. Er versteckt Ziele vor neugierigen Blicken, ist aber keine Verschlüsselung.

## Aufbau

| Datei | Inhalt |
|---|---|
| `index.html` | Grundgerüst der App |
| `styles.css` | Aussehen (Farben, Schrift, Abstände) |
| `app.js` | Die ganze Logik: Ziele, Level, Profil, Code-Sperre |
| `manifest.webmanifest` | Name und Symbol der App für den Startbildschirm |
| `sw.js` | Service Worker: lässt die App auch offline starten |
| `icons/`, `fonts/` | App-Symbole und die Schrift Manrope (SIL Open Font License) |

Es gibt keinen Build-Schritt und keine Abhängigkeiten: Die Dateien laufen so, wie sie sind.

## Lokal ausprobieren

```sh
python3 -m http.server 8000
```

Dann im Browser `http://localhost:8000` öffnen.

## Auf dem Handy installieren

Die App muss über **https** erreichbar sein (zum Beispiel über GitHub Pages). Dann:

- **iPhone (Safari):** Teilen-Symbol → „Zum Home-Bildschirm“
- **Android (Chrome):** Menü ⋮ → „App installieren“

## Neue Version veröffentlichen

In `sw.js` die Nummer in `CACHE = 'levelhabit-v1'` erhöhen, damit Handys die neuen Dateien laden.
