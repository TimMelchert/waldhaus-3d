# Waldhaus 3D

Grundrisse und ein begehbares 3D-Modell eines Backsteinhauses im Wald.

## Inhalt

- `index.html`: Startseite mit Links zu beiden Ansichten.
- `3d.html`: 3D-Modell. Von außen umschauen, Geschosse einzeln zeigen, durchs Haus gehen (Treppe, Bodentreppe, Balkon).
- `grundrisse.html`: Grundrisse für Erdgeschoss, Dachgeschoss und Spitzboden mit Maßketten, Schnitt A–A und Flächentabelle.
- `haus.json`: alle Maße des Hauses in cm. Pläne und 3D-Modell lesen beide diese Datei.
- `js/haus3d.js`: baut aus `haus.json` die Wände, Fenster, Böden, Treppen und das Dach.
- `js/gehen.js`: das Gehen in Augenhöhe (Tasten, Maus, Daumen am Handy).

## Ansehen

Online über GitHub Pages:

- Startseite: https://timmelchert.github.io/waldhaus-3d/
- 3D-Modell: https://timmelchert.github.io/waldhaus-3d/3d.html
- Grundrisse: https://timmelchert.github.io/waldhaus-3d/grundrisse.html

Die Seiten laden `haus.json` nach. Darum laufen sie nur über einen Webserver, nicht als Datei per Doppelklick.
Pages ist eingestellt auf: Settings → Pages → „Deploy from a branch“, Branch `main`, Ordner `/ (root)`.
Nach jeder Änderung auf `main` baut GitHub die Seite neu (dauert ein bis zwei Minuten).
Die leere Datei `.nojekyll` sagt GitHub, dass die Dateien unverändert ausgeliefert werden sollen.

## Bedienung 3D-Modell

- **Umschauen:** ziehen zum Drehen, Mausrad oder zwei Finger zum Zoomen, rechte Maustaste zum Schieben.
- **Begehen:** W A S D oder Pfeiltasten zum Gehen, Maus ziehen zum Umsehen, Umschalttaste für schneller.
  Am Handy: linke Bildschirmhälfte ziehen zum Gehen, rechte Hälfte ziehen zum Umsehen.
- **Springen zu:** setzt dich direkt in einen Raum.

## Wichtig zu den Maßen

- Alle Maße sind aus zwei Fotos geschätzt (Gartentür ca. 2,10 m hoch als Maßstab). Abweichung etwa 10 bis 20 %.
- Es gibt kein echtes Aufmaß und keine Fotos von Straßenseite und rechtem Giebel.
- Die Aufteilung innen (Wände, Treppe, Küche, Bad) ist angenommen.

## Geplant

1. ~~Datensatz in `haus.json` auslagern~~ (erledigt)
2. ~~3D-Modell mit Wänden, Fenstern, Türen, Decken und Dach; begehbar~~ (erledigt)
3. Möbel-Katalog zum Hineinziehen, Drehen und Verschieben.
4. Fledermausgauben, Türblätter und Fensterläden im 3D-Modell.
