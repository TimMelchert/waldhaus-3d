// Begehen in Augenhöhe: am PC mit Tasten und Maus, am Handy mit zwei Daumen.
import * as THREE from 'three';

const AUGE = 1.6;       // Augenhöhe in m
const STUFE = 0.4;      // so hoch darf ein Schritt nach oben sein
const TEMPO = 1.5;      // m pro Sekunde

export class Gehen {
  constructor(kamera, flaeche, welt) {
    this.kamera = kamera;
    this.flaeche = flaeche;
    this.boden = welt.boden;
    this.hindernis = welt.hindernis;
    this.aktiv = false;
    this.fuss = new THREE.Vector3();
    this.zielHoehe = 0;
    this.drehung = 0;   // links/rechts
    this.neigung = 0;   // hoch/runter
    this.tasten = new Set();
    this.stick = null;  // linker Daumen: gehen
    this.blick = null;  // Maus oder rechter Daumen: umsehen
    this.strahl = new THREE.Raycaster();
    this.anzeige = document.getElementById('stick');

    addEventListener('keydown', e => { if (this.aktiv && !e.target.closest('select,button')) { this.tasten.add(e.code); if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault(); } });
    addEventListener('keyup', e => this.tasten.delete(e.code));
    addEventListener('blur', () => this.tasten.clear());
    flaeche.addEventListener('pointerdown', e => this.runter(e));
    addEventListener('pointermove', e => this.bewegt(e));
    addEventListener('pointerup', e => this.hoch(e));
    addEventListener('pointercancel', e => this.hoch(e));
  }

  start(x, y, z, drehung) {
    this.fuss.set(x, y, z);
    const b = this.bodenHoehe(this.fuss, y + 0.5);
    if (b !== null) this.fuss.y = b;
    this.zielHoehe = this.fuss.y;
    this.drehung = drehung;
    this.neigung = 0;
    this.aktiv = true;
    this.kamera.rotation.order = 'YXZ';
    this.setzeKamera();
  }

  stop() { this.aktiv = false; this.tasten.clear(); this.stick = this.blick = null; this.anzeige.hidden = true; }

  runter(e) {
    if (!this.aktiv) return;
    if (e.pointerType === 'touch' && e.clientX < innerWidth / 2 && !this.stick) {
      this.stick = { id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: 0, dy: 0 };
      Object.assign(this.anzeige.style, { left: e.clientX + 'px', top: e.clientY + 'px' });
      this.anzeige.hidden = false;
    } else if (!this.blick) {
      this.blick = { id: e.pointerId, x: e.clientX, y: e.clientY };
    }
  }

  bewegt(e) {
    if (this.stick && e.pointerId === this.stick.id) {
      this.stick.dx = e.clientX - this.stick.x0; this.stick.dy = e.clientY - this.stick.y0;
    } else if (this.blick && e.pointerId === this.blick.id) {
      const f = e.pointerType === 'touch' ? 0.006 : 0.004;
      this.drehung -= (e.clientX - this.blick.x) * f;
      this.neigung = Math.max(-1.4, Math.min(1.4, this.neigung - (e.clientY - this.blick.y) * f));
      this.blick.x = e.clientX; this.blick.y = e.clientY;
    }
  }

  hoch(e) {
    if (this.stick && e.pointerId === this.stick.id) { this.stick = null; this.anzeige.hidden = true; }
    if (this.blick && e.pointerId === this.blick.id) this.blick = null;
  }

  // Höhe des Bodens unter einem Punkt (oder null, wenn nichts da ist).
  // Geprüft an fünf Punkten um die Füße, damit Kanten zwischen zwei Stufen nicht durchrutschen.
  bodenHoehe(p, vonHoehe) {
    let best = null;
    for (const [dx, dz] of [[0, 0], [.04, 0], [-.04, 0], [0, .04], [0, -.04]]) {
      this.strahl.set(new THREE.Vector3(p.x + dx, vonHoehe, p.z + dz), new THREE.Vector3(0, -1, 0));
      this.strahl.far = 30;
      const t = this.strahl.intersectObjects(this.boden, false)[0];
      if (t && (best === null || t.point.y > best)) best = t.point.y;
    }
    return best;
  }

  // Ist der Weg frei? Geprüft in Kniehöhe (Brüstungen) und Brusthöhe (Wände)
  frei(schritt) {
    const laenge = schritt.length();
    if (laenge === 0) return true;
    const richtung = schritt.clone().normalize();
    for (const h of [0.45, 1.5]) {
      this.strahl.set(this.fuss.clone().add(new THREE.Vector3(0, h, 0)), richtung);
      this.strahl.far = laenge + 0.25;
      if (this.strahl.intersectObjects(this.hindernis, false).length) return false;
    }
    return true;
  }

  versuche(schritt) {
    if (!this.frei(schritt)) return false;
    const neu = this.fuss.clone().add(schritt);
    const b = this.bodenHoehe(neu, this.fuss.y + STUFE + 0.05);
    if (b === null || b > this.fuss.y + STUFE) return false;
    this.fuss.x = neu.x; this.fuss.z = neu.z; this.zielHoehe = b;
    return true;
  }

  update(dt) {
    if (!this.aktiv) return;
    const T = this.tasten;
    let vor = 0, seit = 0;
    if (T.has('KeyW') || T.has('ArrowUp')) vor += 1;
    if (T.has('KeyS') || T.has('ArrowDown')) vor -= 1;
    if (T.has('KeyA')) seit -= 1;
    if (T.has('KeyD')) seit += 1;
    if (T.has('ArrowLeft')) this.drehung += 1.8 * dt;
    if (T.has('ArrowRight')) this.drehung -= 1.8 * dt;
    if (this.stick) {
      vor = Math.max(-1, Math.min(1, -this.stick.dy / 60));
      seit = Math.max(-1, Math.min(1, this.stick.dx / 60));
    }
    const tempo = TEMPO * (T.has('ShiftLeft') || T.has('ShiftRight') ? 2 : 1) * dt;
    const s = Math.sin(this.drehung), c = Math.cos(this.drehung);
    const schritt = new THREE.Vector3(-s * vor + c * seit, 0, -c * vor - s * seit).multiplyScalar(tempo);
    if (schritt.lengthSq() > 0 && !this.versuche(schritt)) {
      // an Wänden entlang gleiten
      this.versuche(new THREE.Vector3(schritt.x, 0, 0)) || this.versuche(new THREE.Vector3(0, 0, schritt.z));
    }
    // Boden unter den Füßen prüfen (zum Beispiel nach dem Ausblenden)
    const b = this.bodenHoehe(this.fuss, this.fuss.y + STUFE + 0.05);
    if (b !== null) this.zielHoehe = b;
    // nach oben sofort (Stufen), nach unten weich
    if (this.zielHoehe >= this.fuss.y) this.fuss.y = this.zielHoehe;
    else this.fuss.y += (this.zielHoehe - this.fuss.y) * Math.min(1, dt * 10);
    this.setzeKamera();
  }

  setzeKamera() {
    this.kamera.position.set(this.fuss.x, this.fuss.y + AUGE, this.fuss.z);
    this.kamera.rotation.set(this.neigung, this.drehung, 0);
  }
}
