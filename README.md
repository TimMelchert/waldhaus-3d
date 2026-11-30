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
- **Springen zu:** setzt dich direkt an einen Ort (Garten, vor dem Windfang, Wohnzimmer, Küche, Spitzboden).
- **Türen:** Klick (am Handy: Antippen) auf eine Tür öffnet oder schließt sie. Geschlossene Türen lassen sich nicht durchqueren.
- **UG:** zeigt den Untergrund. Die Wiese wird durchsichtig, Zisterne und Regenwasser-Leitungen werden sichtbar.
- **Pläne:** öffnet die Grundrisse im Seitenfeld; beim Begehen zeigt ein Punkt, wo du stehst.

## Wichtig zu den Maßen

- Alle Maße sind aus zwei Fotos geschätzt (Gartentür ca. 2,10 m hoch als Maßstab). Abweichung etwa 10 bis 20 %.
- Es gibt kein echtes Aufmaß und keine Fotos von Straßenseite und rechtem Giebel.
- Die Aufteilung innen folgt einer Skizze aus dem Gedächtnis. Genaue Lage von Wänden, Türen und Treppen ist angepasst.
- Zisterne (Lage, Größe) und Wärmepumpe (Lage) sind angenommen.

## Geplant

1. ~~Datensatz in `haus.json` auslagern~~ (erledigt)
2. ~~3D-Modell mit Wänden, Fenstern, Türen, Decken und Dach; begehbar~~ (erledigt)
3. Möbel-Katalog zum Hineinziehen, Drehen und Verschieben.
4. ~~Fledermausgauben, Türblätter~~ (erledigt); Fensterläden fehlen noch.
