// Baut aus haus.json ein 3D-Haus mit three.js.
// Plan-Maße sind in cm: x entlang der Gartenseite, y von der Gartenseite zur Straße, z = Höhe.
// In three.js gilt (in Metern): x = Plan-x, y = Höhe, z = Plan-y.
import * as THREE from 'three';

const CM = 0.01;

/* ---------- Oberflächen (gemalt, ohne Bilddateien) ---------- */
function leinwand(groesse, malen) {
  const c = document.createElement('canvas');
  c.width = c.height = groesse;
  malen(c.getContext('2d'), groesse);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// Kleiner Zufall mit festem Startwert, damit das Muster bei jedem Laden gleich aussieht
function zufall(start) {
  let s = start;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

function materialien() {
  const z = zufall(7);
  // 1 Bildkachel = 1 m × 1 m
  const ziegel = leinwand(512, (g, n) => {
    g.fillStyle = '#b9a896'; g.fillRect(0, 0, n, n);
    const reihen = 16, h = n / reihen, b = n / 4;
    for (let r = 0; r < reihen; r++) {
      const versatz = r % 2 ? b / 2 : 0;
      for (let i = -1; i < 5; i++) {
        const t = z();
        g.fillStyle = `rgb(${150 + t * 40 | 0},${62 + t * 22 | 0},${44 + t * 14 | 0})`;
        g.fillRect(i * b + versatz + 2, r * h + 2, b - 4, h - 4);
      }
    }
  });
  const dach = leinwand(512, (g, n) => {
    g.fillStyle = '#6e2f22'; g.fillRect(0, 0, n, n);
    const reihen = 5, h = n / reihen, b = n / 4;
    for (let r = 0; r < reihen; r++) {
      const versatz = r % 2 ? b / 2 : 0;
      for (let i = -1; i < 5; i++) {
        const t = z();
        const x = i * b + versatz, y = r * h;
        const v = g.createLinearGradient(x, 0, x + b, 0);
        v.addColorStop(0, `rgb(${140 + t * 30 | 0},${58 + t * 15 | 0},${40 + t * 10 | 0})`);
        v.addColorStop(.5, `rgb(${175 + t * 30 | 0},${80 + t * 15 | 0},${55 + t * 10 | 0})`);
        v.addColorStop(1, `rgb(${130 + t * 30 | 0},${52 + t * 15 | 0},${36 + t * 10 | 0})`);
        g.fillStyle = v;
        g.beginPath(); g.roundRect(x + 2, y, b - 4, h - 3, [0, 0, 14, 14]); g.fill();
      }
    }
  });
  const holz = leinwand(512, (g, n) => {
    const bretter = 7, h = n / bretter;
    for (let r = 0; r < bretter; r++) {
      const t = z();
      g.fillStyle = `rgb(${176 + t * 30 | 0},${130 + t * 22 | 0},${86 + t * 16 | 0})`;
      g.fillRect(0, r * h, n, h - 2);
      g.fillStyle = 'rgba(80,50,30,.35)'; g.fillRect(0, r * h + h - 2, n, 2);
      g.fillRect((z() * n) | 0, r * h, 2, h);
    }
  });
  const gras = leinwand(256, (g, n) => {
    g.fillStyle = '#5b7a3c'; g.fillRect(0, 0, n, n);
    for (let i = 0; i < 2500; i++) {
      const t = z();
      g.fillStyle = `rgba(${60 + t * 60 | 0},${100 + t * 50 | 0},${40 + t * 20 | 0},.5)`;
      g.fillRect(z() * n, z() * n, 2, 3);
    }
  });
  gras.repeat.set(20, 20);
  return {
    ziegel: new THREE.MeshStandardMaterial({ map: ziegel, roughness: .95 }),
    putz: new THREE.MeshStandardMaterial({ color: 0xefe9df, roughness: .9 }),
    dach: new THREE.MeshStandardMaterial({ map: dach, roughness: .85, side: THREE.FrontSide }),
    dachInnen: new THREE.MeshStandardMaterial({ map: holz, color: 0xc9b39a, roughness: .9, side: THREE.BackSide }),
    holz: new THREE.MeshStandardMaterial({ map: holz, roughness: .7 }),
    kante: new THREE.MeshStandardMaterial({ color: 0xd8d2c8, roughness: .9 }),
    sockel: new THREE.MeshStandardMaterial({ color: 0x8a7f74, roughness: 1 }),
    weiss: new THREE.MeshStandardMaterial({ color: 0xf6f4ef, roughness: .5 }),
    glas: new THREE.MeshStandardMaterial({ color: 0xa9c8d6, transparent: true, opacity: .28, roughness: .05, metalness: .1, side: THREE.DoubleSide, depthWrite: false }),
    gras: new THREE.MeshStandardMaterial({ map: gras, roughness: 1 }),
    stamm: new THREE.MeshStandardMaterial({ color: 0x4a3a2c, roughness: 1 }),
    laub: [0x3f5a35, 0x2f4a2e, 0xb8692f, 0xa4542a, 0x6b7a33].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 1 })),
  };
}

/* ---------- Hilfen ---------- */
function mesh(geo, mat, schatten = true) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = schatten; m.receiveShadow = true;
  return m;
}

function kiste(x0, y0, z0, x1, y1, z1, mat) {
  // Quader aus Plan-Maßen (cm)
  const m = mesh(new THREE.BoxGeometry((x1 - x0) * CM, (z1 - z0) * CM, (y1 - y0) * CM), mat);
  m.position.set((x0 + x1) / 2 * CM, (z0 + z1) / 2 * CM, (y0 + y1) / 2 * CM);
  return m;
}

// Umriss einer Öffnung als Pfad (in m, Wand-Koordinaten u = entlang der Wand, v = Höhe)
function oeffnungsPfad(o, P = THREE.Path) {
  const p = new P(), a = o.a * CM, b = o.b * CM, u = o.unten * CM, ob = o.oben * CM;
  if (o.form === 'raute') {
    const m = (a + b) / 2, mv = (u + ob) / 2;
    p.moveTo(m, u); p.lineTo(b, mv); p.lineTo(m, ob); p.lineTo(a, mv); p.lineTo(m, u);
  } else if (o.form === 'rundbogen') {
    const r = (b - a) / 2;
    p.moveTo(a, u); p.lineTo(b, u); p.lineTo(b, ob - r); p.absarc(a + r, ob - r, r, 0, Math.PI, false); p.lineTo(a, u);
  } else {
    p.moveTo(a, u); p.lineTo(b, u); p.lineTo(b, ob); p.lineTo(a, ob); p.lineTo(a, u);
  }
  return p;
}

/* ---------- Das Haus ---------- */
export function baueHaus(HAUS) {
  const D = HAUS.dach, B = HAUS.umriss.breite_y, L = HAUS.umriss.laenge_x, ZW = D.zwerchhaus;
  const TAN = Math.tan(D.neigung_grad * Math.PI / 180);
  const dachZ = y => D.traufpunkt_aussen_z + TAN * Math.min(y, B - y);
  const M = materialien();
  const [eg, og, dg] = HAUS.geschosse;

  const ebenen = [new THREE.Group(), new THREE.Group(), new THREE.Group(), new THREE.Group()];
  ['Erdgeschoss', 'Dachgeschoss', 'Spitzboden', 'Dach'].forEach((n, i) => ebenen[i].name = n);
  const umgebung = new THREE.Group();
  const boden = [];      // Flächen, auf denen man gehen kann
  const hindernis = [];  // Flächen, durch die man nicht gehen kann

  /* Wand mit Türen (als Aussparung unten) und Fenstern (als Löcher) */
  function wandStueck(r, z0, oben, oeffs, mat, ziel) {
    const [x0, y0, x1, y1] = r;
    const entlangX = (x1 - x0) >= (y1 - y0);
    const u0 = entlangX ? x0 : y0, u1 = entlangX ? x1 : y1, dicke = entlangX ? y1 - y0 : x1 - x0;
    // obere Kante: höchstens bis unter das Dach
    let kante;
    if (entlangX) {
      const t = Math.min(oben, dachZ(y0) - 3, dachZ(y1) - 3);
      kante = [[u1, t], [u0, t]];
    } else {
      const us = new Set([u0, u1]);
      const yb = (oben + 3 - D.traufpunkt_aussen_z) / TAN;
      [yb, B - yb, B / 2].forEach(u => { if (u > u0 && u < u1) us.add(u); });
      kante = [...us].sort((a, b) => b - a).map(u => [u, Math.min(oben, dachZ(u) - 3)]);
    }
    const s = new THREE.Shape();
    s.moveTo(u0 * CM, z0 * CM);
    oeffs.filter(o => o.tuer).sort((p, q) => p.a - q.a).forEach(t => {
      s.lineTo(t.a * CM, z0 * CM); s.lineTo(t.a * CM, t.oben * CM);
      s.lineTo(t.b * CM, t.oben * CM); s.lineTo(t.b * CM, z0 * CM);
    });
    s.lineTo(u1 * CM, z0 * CM);
    kante.forEach(([u, z]) => s.lineTo(u * CM, z * CM));
    oeffs.filter(o => !o.tuer).forEach(o => s.holes.push(oeffnungsPfad(o)));
    const m = mesh(new THREE.ExtrudeGeometry(s, { depth: dicke * CM, bevelEnabled: false }), mat);
    stelle(m, r, entlangX);
    ziel.add(m); hindernis.push(m);
  }

  // Wand-Koordinaten (u, Höhe, Dicke) an die richtige Stelle drehen
  function stelle(obj, r, entlangX) {
    if (entlangX) obj.position.set(0, 0, r[1] * CM);
    else { obj.rotation.y = -Math.PI / 2; obj.position.set(r[2] * CM, 0, 0); }
  }

  /* Fensterglas und Rahmen in eine Wand setzen */
  function fenster(r, o, ziel) {
    const [x0, y0, x1, y1] = r;
    const entlangX = (x1 - x0) >= (y1 - y0), dicke = entlangX ? y1 - y0 : x1 - x0;
    const g = new THREE.Group();
    const glas = new THREE.Mesh(new THREE.ShapeGeometry(oeffnungsPfad(o, THREE.Shape)), M.glas);
    glas.position.z = dicke / 2 * CM;
    g.add(glas); hindernis.push(glas);
    if (!o.form) {
      const a = o.a * CM, b = o.b * CM, u = o.unten * CM, ob = o.oben * CM, f = .06, t = .08, zm = dicke / 2 * CM;
      const leiste = (w, h, x, y) => { const k = mesh(new THREE.BoxGeometry(w, h, t), M.weiss, false); k.position.set(x, y, zm); g.add(k); };
      leiste(b - a, f, (a + b) / 2, u + f / 2); leiste(b - a, f, (a + b) / 2, ob - f / 2);
      leiste(f, ob - u, a + f / 2, (u + ob) / 2); leiste(f, ob - u, b - f / 2, (u + ob) / 2);
      const felder = Math.max(1, Math.round((b - a) / .6));
      for (let i = 1; i < felder; i++) leiste(f * .7, ob - u, a + (b - a) * i / felder, (u + ob) / 2);
      leiste(b - a, f * .7, (a + b) / 2, u + (ob - u) * .62);
    }
    stelle(g, r, entlangX);
    ziel.add(g);
  }

  /* Öffnungen einer Wand sammeln (in Wand-Koordinaten u und absoluter Höhe) */
  function oeffnungenIn(w, geschosse) {
    const [x0, y0, x1, y1] = w.r, entlangX = (x1 - x0) >= (y1 - y0);
    const out = [];
    geschosse.forEach(g => g.oeffnungen.forEach(o => {
      const [a0, b0, a1, b1] = o.r;
      const drin = a0 >= x0 - .1 && a1 <= x1 + .1 && b0 >= y0 - .1 && b1 <= y1 + .1;
      if (!drin) return;
      const tuer = o.typ !== 'fenster';
      const unten = g.fussboden_z + (tuer ? 0 : o.bruestung);
      out.push({ a: entlangX ? a0 : b0, b: entlangX ? a1 : b1, unten, oben: unten + o.h, tuer, form: o.form, typ: o.typ });
    }));
    return out;
  }

  /* Wand bauen: außen Ziegel, innen 2 cm Putz */
  function wand(w, g, z0, oben, geschosse, ziel) {
    const oeffs = oeffnungenIn(w, geschosse);
    const [x0, y0, x1, y1] = w.r, entlangX = (x1 - x0) >= (y1 - y0);
    if (w.typ === 'a' || w.typ === 'k') {
      const aussen = w.aussen || (entlangX ? (y0 < B / 2 ? '-y' : '+y') : (x0 < L / 2 ? '-x' : '+x'));
      const P = 2;
      let rz = [...w.r], rp = [...w.r];
      if (aussen === '-y') { rz[3] = y1 - P; rp[1] = y1 - P; }
      if (aussen === '+y') { rz[1] = y0 + P; rp[3] = y0 + P; }
      if (aussen === '-x') { rz[2] = x1 - P; rp[0] = x1 - P; }
      if (aussen === '+x') { rz[0] = x0 + P; rp[2] = x0 + P; }
      // Putz an den Hausecken kürzen, sonst schaut seine Kante außen heraus
      const T = 36.5;
      if (entlangX) { if (rp[0] <= .1) rp[0] = T; if (rp[2] >= L - .1) rp[2] = L - T; }
      else { if (rp[1] <= .1) rp[1] = T; if (rp[3] >= B - .1) rp[3] = B - T; }
      wandStueck(rz, z0, oben, oeffs, M.ziegel, ziel);
      wandStueck(rp, z0, oben, oeffs, M.putz, ziel);
    } else {
      wandStueck(w.r, z0, oben, oeffs, M.putz, ziel);
    }
    oeffs.filter(o => !o.tuer).forEach(o => fenster(w.r, o, ziel));
  }

  /* Decke oder Boden als Platte mit Löchern */
  function platte(punkte, loecher, zOben, dicke, ziel) {
    const s = new THREE.Shape(punkte.map(([x, y]) => new THREE.Vector2(x * CM, y * CM)));
    loecher.forEach(([x0, y0, x1, y1]) => {
      const p = new THREE.Path();
      p.moveTo(x0 * CM, y0 * CM); p.lineTo(x0 * CM, y1 * CM); p.lineTo(x1 * CM, y1 * CM); p.lineTo(x1 * CM, y0 * CM); p.lineTo(x0 * CM, y0 * CM);
      s.holes.push(p);
    });
    const m = mesh(new THREE.ExtrudeGeometry(s, { depth: dicke * CM, bevelEnabled: false }), [M.holz, M.kante]);
    m.rotation.x = Math.PI / 2;
    m.position.y = zOben * CM;
    ziel.add(m); boden.push(m);
    return m;
  }

  /* Dachfläche: Umriss im Grundriss (cm), Höhe kommt aus einer Funktion */
  function dachflaeche(umriss, hoehe, uv, ziel) {
    const geo = new THREE.ShapeGeometry(new THREE.Shape(umriss.map(([x, y]) => new THREE.Vector2(x, y))));
    const pos = geo.attributes.position, uvs = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i);
      pos.setXYZ(i, x * CM, hoehe(x, y) * CM, y * CM);
      const [u, v] = uv(x, y);
      uvs.setXY(i, u * CM, v * CM);
    }
    geo.computeVertexNormals();
    // Zeigt die Vorderseite nach oben, sind außen Ziegel vorn und Holz hinten; sonst umgekehrt
    const oben = geo.attributes.normal.getY(0) > 0;
    const aussen = mesh(geo, M.dach.clone()), innen = mesh(geo, M.dachInnen.clone(), false);
    aussen.material.side = oben ? THREE.FrontSide : THREE.BackSide;
    innen.material.side = oben ? THREE.BackSide : THREE.FrontSide;
    ziel.add(aussen, innen);
  }

  /* ===== Erdgeschoss ===== */
  const E = ebenen[0];
  // Sockel und Boden (bis Fertigfußboden ±0)
  const sockel = kiste(0, 0, HAUS.gelaende_z, L, B, -2, M.sockel); E.add(sockel);
  platte([[36.5, 36.5], [L - 36.5, 36.5], [L - 36.5, B - 36.5], [36.5, B - 36.5]], [], 0, 2, E);
  platte([[380, 0], [965, 0], [965, 200], [380, 200]], [], 0, 2, E); // Boden Laubengang
  // Stufen vor Laubengang und Haustür
  [[380, -60, 965, 0], [860, B, 1000, B + 60]].forEach(([x0, y0, x1, y1]) => {
    const st = kiste(x0, y0, HAUS.gelaende_z, x1, y1, -22, M.sockel); E.add(st); boden.push(st);
  });
  eg.waende.forEach(w => wand(w, eg, 0, og.fussboden_z - 1, [eg], E));
  // Säulen im Laubengang
  eg.extras.filter(e => e.typ === 'saeule').forEach(e => {
    const s = mesh(new THREE.CylinderGeometry(e.d / 2 * CM, e.d / 2 * CM * 1.1, eg.raumhoehe * CM, 24), M.weiss);
    s.position.set(e.x * CM, eg.raumhoehe / 2 * CM, e.y * CM); E.add(s); hindernis.push(s);
  });
  // Kamin (vom Boden bis über den First), je Geschoss ein Stück, damit er mit ausgeblendet wird
  const k = eg.extras.find(e => e.typ === 'kamin');
  if (k) [[0, og.fussboden_z, 0], [og.fussboden_z, dg.fussboden_z, 1], [dg.fussboden_z, D.first_z + 60, 2]].forEach(([za, zb, i]) => {
    const km = kiste(k.r[0], k.r[1], za, k.r[2], k.r[3], zb, M.ziegel); ebenen[i].add(km); hindernis.push(km);
  });
  // Treppe ins Dachgeschoss
  eg.treppen.forEach(t => {
    const [x0, y0, x1, y1] = t.r, n = t.steigungen, h = (og.fussboden_z - eg.fussboden_z) / n, a = (x1 - x0) / (n - 1);
    for (let i = 0; i < n - 1; i++) {
      const st = kiste(x0 + i * a, y0, Math.max(0, (i + 1) * h - 18), x0 + (i + 1) * a, y1, (i + 1) * h, M.holz);
      E.add(st); boden.push(st);
    }
  });

  /* ===== Dachgeschoss ===== */
  const O = ebenen[1];
  const ogLoecher = og.treppen.filter(t => t.art === 'loch').map(t => t.r);
  platte([[36.5, 36.5], [380, 36.5], [380, 0], [965, 0], [965, 36.5], [L - 36.5, 36.5], [L - 36.5, B - 36.5], [36.5, B - 36.5]],
    ogLoecher, og.fussboden_z, og.fussboden_z - eg.raumhoehe, O);
  og.waende.forEach(w => {
    const z0 = og.fussboden_z - 2;
    if (w.giebel) wand(w, og, z0, D.first_z + 50, [og, dg], O);
    else wand(w, og, z0, w.typ === 'k' ? og.fussboden_z + (w.h || 50) : dg.fussboden_z - 1, [og], O);
  });
  // Balkongeländer und Treppengeländer
  og.extras.filter(e => e.typ === 'gelaender').forEach(e => {
    const [[xa, ya], [xb, yb]] = e.pts;
    const z0 = og.fussboden_z;
    const handlauf = kiste(Math.min(xa, xb) - 2, Math.min(ya, yb) - 2, z0 + 95, Math.max(xa, xb) + 2, Math.max(ya, yb) + 2, z0 + 100, M.weiss);
    const fuss = kiste(Math.min(xa, xb) - 2, Math.min(ya, yb) - 2, z0, Math.max(xa, xb) + 2, Math.max(ya, yb) + 2, z0 + 6, M.weiss);
    O.add(handlauf, fuss); hindernis.push(handlauf, fuss);
    const laenge = Math.hypot(xb - xa, yb - ya), stueck = Math.round(laenge / 12);
    for (let i = 0; i <= stueck; i++) {
      const x = xa + (xb - xa) * i / stueck, y = ya + (yb - ya) * i / stueck;
      const st = kiste(x - 2, y - 2, z0 + 6, x + 2, y + 2, z0 + 95, M.weiss); O.add(st); hindernis.push(st);
    }
  });
  // Bodentreppe (Klapptreppe) zum Spitzboden
  const luke = dg.extras.find(e => e.typ === 'luke');
  if (luke) {
    const [lx0, ly0, lx1, ly1] = luke.r, n = 10, hoehe = (dg.fussboden_z - og.fussboden_z) / n, auftritt = 23;
    for (let i = 0; i < n; i++) {
      const xa = lx1 - (n - i) * auftritt;
      const st = kiste(xa, ly0 + 5, og.fussboden_z + (i + 1) * hoehe - 4, xa + auftritt, ly1 - 5, og.fussboden_z + (i + 1) * hoehe, M.holz);
      O.add(st); boden.push(st);
    }
    [ly0 + 2, ly1 - 8].forEach(y => {
      const holm = mesh(new THREE.BoxGeometry(Math.hypot(n * auftritt, n * hoehe) * CM, .06, .06), M.holz);
      holm.position.set((lx1 - n * auftritt / 2) * CM, (og.fussboden_z + n * hoehe / 2) * CM, (y + 3) * CM);
      holm.rotation.z = Math.atan2(n * hoehe, n * auftritt);
      O.add(holm);
    });
  }

  /* ===== Spitzboden ===== */
  const S = ebenen[2];
  const yDg = (dg.fussboden_z - (D.traufpunkt_aussen_z - D.dicke)) / TAN;
  platte([[36.5, yDg], [L - 36.5, yDg], [L - 36.5, B - yDg], [36.5, B - yDg]], luke ? [luke.r] : [], dg.fussboden_z, dg.fussboden_z - og.fussboden_z - og.raumhoehe, S);
  // Zwerchhaus-Giebel mit Rautenfenster
  dg.waende.filter(w => w.zwerchgiebel).forEach(w => {
    const [x0, y0, x1, y1] = w.r, xm = (x0 + x1) / 2, z0 = dg.fussboden_z - 2;
    const oeffs = oeffnungenIn(w, [dg]);
    const s = new THREE.Shape([new THREE.Vector2(x0 * CM, z0 * CM), new THREE.Vector2(x1 * CM, z0 * CM), new THREE.Vector2(xm * CM, (D.first_z - 4) * CM)]);
    oeffs.forEach(o => s.holes.push(oeffnungsPfad(o)));
    [[y0, y1 - 2, M.ziegel], [y1 - 2, y1, M.putz]].forEach(([ya, yb, mat]) => {
      const m = mesh(new THREE.ExtrudeGeometry(s, { depth: (yb - ya) * CM, bevelEnabled: false }), mat);
      m.position.z = ya * CM; S.add(m); hindernis.push(m);
    });
    oeffs.forEach(o => fenster(w.r, o, S));
  });

  /* ===== Dach ===== */
  const R = ebenen[3], u = D.ueberstand, xm = (ZW.x0 + ZW.x1) / 2;
  const cosD = Math.cos(D.neigung_grad * Math.PI / 180);
  const yKehle = (dg.fussboden_z - D.traufpunkt_aussen_z) / TAN; // dort trifft das Zwerchhausdach die Hauptfläche
  const gZw = (D.first_z - dg.fussboden_z) / (xm - ZW.x0);       // Steigung Zwerchhausdach
  const zwZ = x => D.first_z - gZw * Math.abs(xm - x) + 4;
  // Gartenseite, mit Ausschnitt für Balkon und Zwerchhaus
  dachflaeche([[-u, -u], [380, -u], [380, ZW.front_y], [ZW.x0, ZW.front_y], [ZW.x0, yKehle], [xm, D.first_y], [ZW.x1, yKehle],
    [ZW.x1, ZW.front_y], [965, ZW.front_y], [965, -u], [L + u, -u], [L + u, D.first_y], [-u, D.first_y]],
  (x, y) => D.traufpunkt_aussen_z + TAN * y, (x, y) => [x, y / cosD], R);
  // Straßenseite
  dachflaeche([[-u, D.first_y], [L + u, D.first_y], [L + u, B + u], [-u, B + u]],
    (x, y) => D.traufpunkt_aussen_z + TAN * (B - y), (x, y) => [x, (B - y) / cosD], R);
  // Zwerchhaus, zwei Flächen
  const cosZ = Math.cos(Math.atan(gZw));
  dachflaeche([[ZW.x0 - 20, ZW.front_y - 20], [xm, ZW.front_y - 20], [xm, D.first_y], [ZW.x0, yKehle]], zwZ, (x, y) => [y, (xm - x) / cosZ], R);
  dachflaeche([[xm, ZW.front_y - 20], [ZW.x1 + 20, ZW.front_y - 20], [ZW.x1, yKehle], [xm, D.first_y]], zwZ, (x, y) => [y, (x - xm) / cosZ], R);

  /* ===== Umgebung: Wiese und Bäume ===== */
  const wiese = new THREE.Mesh(new THREE.CircleGeometry(60, 48), M.gras);
  wiese.rotation.x = -Math.PI / 2;
  wiese.position.set(L / 2 * CM, HAUS.gelaende_z * CM, B / 2 * CM);
  wiese.receiveShadow = true;
  umgebung.add(wiese); boden.push(wiese);
  const z = zufall(11);
  for (let i = 0; i < 46; i++) {
    const w = z() * Math.PI * 2, r = 13 + z() * 22;
    const x = L / 2 * CM + Math.cos(w) * r, zz = B / 2 * CM + Math.sin(w) * r;
    if (zz < -2 && Math.abs(x - L / 2 * CM) < 12) continue; // Blick auf die Gartenseite frei lassen
    const h = 7 + z() * 9, nadel = z() < .35;
    const stamm = mesh(new THREE.CylinderGeometry(.15, .25, h * .45, 8), M.stamm);
    stamm.position.set(x, HAUS.gelaende_z * CM + h * .225, zz);
    const krone = mesh(nadel ? new THREE.ConeGeometry(1.4 + z() * 1.2, h * .8, 9) : new THREE.IcosahedronGeometry(2 + z() * 1.8, 1), M.laub[(z() * M.laub.length) | 0]);
    krone.position.set(x, HAUS.gelaende_z * CM + (nadel ? h * .55 : h * .7), zz);
    umgebung.add(stamm, krone);
  }

  const gruppe = new THREE.Group();
  gruppe.add(...ebenen, umgebung);
  return { gruppe, ebenen, boden, hindernis, mitte: new THREE.Vector3(L / 2 * CM, 3, B / 2 * CM) };
}
