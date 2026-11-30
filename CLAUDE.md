# CLAUDE.md – Waldhaus 3D

## Worum es geht

Grundrisse und ein begehbares 3D-Modell eines Backsteinhauses im Wald (Erdgeschoss, Dachgeschoss, Spitzboden).
Die Person arbeitet nur im Browser und programmiert nicht.

## Arbeitsregeln

- Schreibe auf Deutsch in einfachen Worten: Antworten, Commits, Pull-Request-Texte, Kommentare im Code.
- Ein Schritt = ein Zweig = ein Pull Request. Nie direkt auf `main`.
- Kein Build, keine Pakete. Reines HTML, CSS und JavaScript mit ES-Modulen.
- three.js kommt per Import-Map von `cdn.jsdelivr.net`, fest auf Version 0.160.0. Version nur gemeinsam in allen Seiten ändern.
- Stelle Rückfragen gesammelt am Ende der Antwort.

## Daten

- `haus.json` ist die einzige Quelle für Maße. Pläne (`grundrisse.html`) und 3D-Modell (`js/haus3d.js`) lesen sie.
- Einheit cm. Plan-x entlang der Gartenseite von links, Plan-y von der Gartenseite (0) zur Straße (1000), z = Höhe über Fertigfußboden EG.
- In three.js (Meter): x = Plan-x, y = Höhe, z = Plan-y.
- Rechtecke `r` sind immer `[x0, y0, x1, y1]`.
- Alle Maße sind aus Fotos geschätzt; die Innenaufteilung ist angenommen. Das in Texten ehrlich sagen.

## Prüfen

- Die Seiten brauchen einen Webserver (wegen `fetch('haus.json')`).
- Ohne Server testen: Playwright mit `page.route`, das Dateien von der Festplatte liefert. three.js dafür einmal mit `npm pack three@0.160.0` holen und die CDN-Adressen darauf umleiten.
- `3d.html` legt `window.waldhaus` an (Szene, Kamera, Welt, Gehen). Damit lassen sich Wege im Test nachlaufen.
