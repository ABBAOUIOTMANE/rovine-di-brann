'use strict';
/* Modelli provvisori dei luoghi del mondo grande: forme semplici, un pezzo solo per tipo, colori nei vertici.
   Fronte = +z, piede a y=0, misure in metri a scala 1 (Brann è alto 1,4). L'utente li rifà belli uno alla volta. */
window.LUOGHI = (() => {
  let T;   // three.js si prende al primo modello chiesto: l'editor lo carica dopo
  let pos, col, seme;
  const caso = () => (seme = (seme*16807) % 2147483647)/2147483647;
  const tinta = {};
  const C = c => tinta[c] = tinta[c] || new T.Color(c).convertSRGBToLinear();
  // aggiunge una forma un po' storta, così non sembra fatta con i cubi
  function agg(g, c, x, y, z, ry = 0, rx = 0, rz = 0, storto = .03){
    g = g.index ? g.toNonIndexed() : g;
    const m = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), new T.Vector3(1, 1, 1));
    const p = g.attributes.position, v = new T.Vector3(), k = C(c), fa = new Map();
    for (let i = 0; i < p.count; i += 3){
      const f = .9 + caso()*.2;
      for (let j = 0; j < 3; j++){
        v.fromBufferAttribute(p, i + j); const key = v.x.toFixed(2) + v.y.toFixed(2) + v.z.toFixed(2);
        if (!fa.has(key)) fa.set(key, [(caso() - .5)*storto, (caso() - .5)*storto, (caso() - .5)*storto]);
        const q = fa.get(key); v.x += q[0]; v.y += q[1]; v.z += q[2]; v.applyMatrix4(m); pos.push(v.x, v.y, v.z); col.push(k.r*f, k.g*f, k.b*f);
      }
    }
  }
  // scatola (più stretta in cima se st<1), cilindro, cono, palla, tetto a due falde, anello
  const box = (c, x, y, z, w, h, d, o = {}) => {
    const g = new T.BoxGeometry(w, h, d); g.translate(0, h/2, 0); const p = g.attributes.position, st = o.st ?? 1;
    if (st !== 1) for (let i = 0; i < p.count; i++) if (p.getY(i) > h/2){ p.setX(i, p.getX(i)*st); p.setZ(i, p.getZ(i)*st); }
    agg(g, c, x, y, z, o.ry, o.rx, o.rz, o.j ?? Math.min(w, h, d)*.12);
  };
  const cil = (c, x, y, z, r1, r2, h, n = 8, o = {}) => { const g = new T.CylinderGeometry(r2, r1, h, n); g.translate(0, h/2, 0); agg(g, c, x, y, z, o.ry, o.rx, o.rz, o.j ?? r1*.06); };
  const cono = (c, x, y, z, r, h, n = 8, o = {}) => cil(c, x, y, z, r, .02, h, n, o);
  const palla = (c, x, y, z, r, o = {}) => { const g = new T.IcosahedronGeometry(r, o.d ?? 1); if (o.sy) g.scale(1, o.sy, 1); agg(g, c, x, y, z, 0, 0, 0, o.j ?? r*.16); };
  const tetto = (c, x, y, z, w, h, d, o = {}) => {
    const a = w/2, b = d/2, g = new T.BufferGeometry(), v = [[-a,0,-b],[a,0,-b],[a,0,b],[-a,0,b],[-a,h,0],[a,h,0]], f = [3,2,5,3,5,4, 1,0,4,1,4,5, 0,3,4, 2,1,5, 0,1,2,0,2,3];
    g.setAttribute('position', new T.Float32BufferAttribute(f.flatMap(i => v[i]), 3)); agg(g, c, x, y, z, o.ry, 0, 0, .06);
  };
  const anello = (c, x, y, z, r, t, o = {}) => agg(new T.TorusGeometry(r, t, 5, o.n || 14, o.arco || 6.2832), c, x, y, z, o.ry, o.rx ?? Math.PI/2, o.rz, t*.2);
  const PIE = '#b7ab9b', PIES = '#8d8478', LEG = '#8a5a30', LEGS = '#5f3b1d', MUR = '#ead9b4', ROS = '#c4502f', BLU = '#4a6f9d', ORO = '#e8b53c', SAB = '#dcb877', BIA = '#efe8da';

  function casetta(w, d, h, tet, piani){
    box(PIES, 0, 0, 0, w + .4, .6, d + .4); box(MUR, 0, .5, 0, w, h, d, {st:1.04});
    for (const x of [-w/2, w/2]) for (const z of [-d/2, d/2]) box(LEGS, x*1.01, .4, z*1.01, .34, h + .2, .34);
    box(LEGS, 0, h*.55, d/2 + .05, w, .25, .15); tetto(tet, 0, h + .3, 0, w + 1.6, h*.85 + 1, d + 1.8); box(PIES, w*.28, h + .8, -d*.2, .9, h*.75 + .8, .9);
    box(LEGS, 0, .4, d/2 + .06, 1.3, 2.1, .18); for (const s of [-1, 1]) for (let p = 0; p < piani; p++) box('#ffd98a', s*w*.32, 1.3 + p*2.4, d/2 + .06, .9, .9, .15);
  }
  function merli(c, x, z, w, y, n, lungoZ){ for (let i = 0; i < n; i++){ const q = -w/2 + (i + .5)*w/n; box(c, lungoZ ? x : x + q, y, lungoZ ? z + q : z, w/n*.55, .9, w/n*.55); } }
  function torre(c, x, z, r, h, tet, th){
    cil(c, x, 0, z, r*1.12, r, h, 9); cil(c, x, h, z, r*1.25, r*1.25, 1.2, 9);
    if (tet) cono(tet, x, h + 1.2, z, r*1.45, th || r*2.6, 9); else for (let i = 0; i < 8; i++) box(c, x + Math.cos(i*.785)*r*1.12, h + 1.2, z + Math.sin(i*.785)*r*1.12, r*.35, 1, r*.35);
    box('#ffd98a', x, h*.62, z + r*1.02, .7, 1.4, .25);
  }
  function colonna(x, z, h, r = .8){ box(PIE, x, 0, z, r*2.6, .5, r*2.6); cil(BIA, x, .5, z, r, r*.85, h - 1, 9); box(PIE, x, h - .5, z, r*2.6, .6, r*2.6); }
  const D = {};
  const def = (id, nome, gruppo, fa) => D[id] = {id, nome, gruppo, fa};

  // ---- paesi ----
  def('casa', 'Casa', 'Paese', () => casetta(6.4, 5.4, 3, ROS, 1));
  def('casa-blu', 'Casa blu', 'Paese', () => casetta(5.6, 6, 3.2, BLU, 1));
  def('casa-grande', 'Casa grande', 'Paese', () => { casetta(9, 7, 5.6, '#a5432b', 2); tetto('#a5432b', 0, 5.2, 3.2, 3.4, 2.4, 3.2, {ry:Math.PI/2}); });
  def('casa-fungo', 'Casa fungo', 'Bosco', () => {
    cil('#efe2c4', 0, 0, 0, 2.4, 1.9, 3.4, 9); cono('#c9473a', 0, 3, 0, 4.2, 2.8, 10); for (let i = 0; i < 6; i++) palla('#fff3df', Math.cos(i*1.05)*2.4, 4.1, Math.sin(i*1.05)*2.4, .42);
    box(LEGS, 0, 0, 2.15, 1.2, 1.9, .3); palla('#ffd98a', 1.2, 2.1, 1.95, .35);
  });
  def('bancarella', 'Bancarella', 'Paese', () => {
    for (const x of [-1.4, 1.4]) for (const z of [-1, 1]) box(LEG, x, 0, z, .18, 2.5, .18); box(LEG, 0, .9, .4, 3, .2, 1.4);
    for (let i = 0; i < 4; i++) box(i % 2 ? BIA : '#d8483a', -1.2 + i*.8, 2.5, 0, .8, .2, 2.8, {rx:.15}); for (let i = 0; i < 5; i++) palla(['#e8772e','#7fb13a','#d8483a'][i % 3], -1.1 + i*.55, 1.25, .5, .24);
  });
  def('fontana', 'Fontana', 'Paese', () => {
    cil(PIE, 0, 0, 0, 4.2, 4, .9, 12); cil('#4bb5d8', 0, .9, 0, 3.5, 3.5, .06, 12, {j:0}); cil(PIE, 0, .5, 0, .6, .5, 2.6, 8); cil(PIE, 0, 2.6, 0, .6, 1.7, .5, 10);
    cil('#4bb5d8', 0, 3.1, 0, 1.4, 1.4, .06, 10, {j:0}); cono('#a8e2f2', 0, 3.1, 0, .35, 1.3, 6);
  });
  def('pozzo', 'Pozzo', 'Paese', () => { cil(PIE, 0, 0, 0, 1.2, 1.15, 1, 10); cil('#26424a', 0, 1, 0, .95, .95, .04, 10); for (const x of [-1, 1]) box(LEG, x, .8, 0, .2, 2, .2); tetto(ROS, 0, 2.6, 0, 2.9, 1.1, 2.2); });
  def('mulino', 'Mulino', 'Paese', () => {
    cil(MUR, 0, 0, 0, 3.4, 2.4, 8.5, 9); cono('#a5432b', 0, 8.4, 0, 3.1, 3, 9); box(LEGS, 0, 0, 3.15, 1.4, 2.3, .4); cil(LEGS, 0, 7.6, 2, .35, .35, 2, 7, {rx:Math.PI/2});
    for (let i = 0; i < 4; i++){ const a = i*Math.PI/2 + .4; box(LEG, 0, 7.6, 3.9, .3, 6, .2, {rz:a}); box(BIA, -Math.sin(a)*1.6 + Math.cos(a)*.7, 7.6 + Math.cos(a)*1.6 + Math.sin(a)*.7, 3.8, 1.4, 4.3, .08, {rz:a}); }
  });
  def('faro', 'Faro', 'Paese', () => {
    cil(PIES, 0, 0, 0, 4.6, 4, 1.4, 10); for (let i = 0; i < 5; i++) cil(i % 2 ? '#d1432f' : BIA, 0, 1.4 + i*3.6, 0, 3.3 - i*.3, 3 - i*.3, 3.6, 10);
    cil(PIES, 0, 19.4, 0, 2.6, 2.6, .6, 10); cil('#ffe38a', 0, 20, 0, 1.3, 1.3, 2.2, 8); cono('#d1432f', 0, 22.2, 0, 2.2, 2, 10);
  });
  def('cartello', 'Cartello', 'Paese', () => { box(LEGS, 0, 0, 0, .22, 2.6, .22); box(LEG, .4, 1.7, .1, 1.7, .5, .14, {rz:.06}); box(LEG, -.3, 1.05, .1, 1.5, .45, .14, {rz:-.08}); });
  def('lapide', 'Lapide', 'Paese', () => { box(PIES, 0, 0, 0, 1.1, 1.3, .35, {rz:.06}); cil(PIES, 0, 1.2, -.17, .55, .55, .35, 8, {rx:Math.PI/2}); box('#6b4d31', 0, 0, 1.2, 1.2, .18, 2); });
  // ---- campagna ----
  def('fienile', 'Fienile', 'Campagna', () => { box('#a63c2b', 0, 0, 0, 10, 5, 13); tetto('#6c5a4a', 0, 5, 0, 14.5, 4, 11.5, {ry:Math.PI/2}); box(BIA, 0, 0, 6.5, 4, 3.8, .2); box('#7b2a1f', 0, .2, 6.56, 3.4, 3.2, .2); });
  def('silo', 'Silo', 'Campagna', () => { cil('#c9b48a', 0, 0, 0, 2.2, 2.2, 8, 10); cono('#a5432b', 0, 8, 0, 2.5, 2, 10); });
  def('steccato', 'Steccato', 'Campagna', () => { for (const x of [-1.9, 0, 1.9]) box(LEG, x, 0, 0, .25, 1.3, .25); for (const y of [.5, .95]) box('#a9763f', 0, y, 0, 4.1, .18, .12); });
  def('balla', 'Balla di fieno', 'Campagna', () => cil('#e3c05a', 0, .9, -.8, .95, .95, 1.6, 12, {rx:Math.PI/2}));
  def('coltura', 'Coltivazione', 'Campagna', () => { for (let r = -1; r <= 1; r++){ box('#6d4a2c', 0, 0, r*2.4, 7, .3, 1.1); for (let i = 0; i < 5; i++) cono(r ? '#7fb13a' : '#e0b63f', -2.8 + i*1.4, .25, r*2.4, .5, 1, 5); } });
  // ---- mura e castelli ----
  def('mura', 'Mura', 'Castello', () => { box(PIES, 0, 0, 0, 10, 1.2, 3); box(PIE, 0, 1, 0, 10, 6, 2.2); merli(PIE, 0, .9, 10, 7, 5); merli(PIE, 0, -.9, 10, 7, 5); });
  def('torre', 'Torre', 'Castello', () => torre(PIE, 0, 0, 3.4, 11, BLU, 7));
  def('porta-mura', 'Porta delle mura', 'Castello', () => { for (const x of [-5.6, 5.6]) torre(PIE, x, 0, 2.6, 10, BLU, 5); box(PIE, 0, 6, 0, 9, 3, 2.6); merli(PIE, 0, 1, 8, 9, 5); for (const x of [-3, -1.5, 0, 1.5, 3]) box(LEGS, x, 4.4, 0, .25, 2, .25); });
  def('castello', 'Castello', 'Castello', () => {
    box(PIES, 0, 0, 0, 48, .5, 36); box(PIES, 0, .5, 0, 44, .5, 32); box(PIE, 0, 1, 0, 38, 12, 26); merli(PIE, 0, 12.4, 38, 13, 13); merli(PIE, 0, -12.4, 38, 13, 13); merli(PIE, -18.4, 0, 26, 13, 9, 1); merli(PIE, 18.4, 0, 26, 13, 9, 1);
    for (const x of [-20, 20]) for (const z of [-14, 14]) torre(PIE, x, z, 4.4, 19, BLU, 11);
    box(BIA, 0, 13, -2, 20, 11, 14); tetto(BLU, 0, 24, -2, 23, 8, 17); torre(BIA, 0, -4, 5, 36, BLU, 17); torre(BIA, -10, 6, 2.6, 26, BLU, 9); torre(BIA, 10, 6, 2.6, 26, BLU, 9);
    box(LEGS, 0, 1, 13.1, 6, 8, .5); for (const x of [-7, 7]) box('#c9302c', x, 6, 13.3, 2.4, 5, .2); box('#ffd98a', 0, 17, 5.1, 3, 4, .3);
    cil(LEGS, 0, 52, -4, .2, .15, 5, 5); box('#c9302c', 1.6, 55, -4, 3, 1.8, .1);
  });
  def('fortezza', 'Fortezza di sabbia', 'Deserto', () => {
    box(SAB, 0, 0, 0, 34, 9, 28, {st:.9}); box(SAB, 0, 9, 0, 24, 8, 19, {st:.88}); palla('#c98b45', 0, 17, 0, 6.5, {d:2, sy:.9, j:.3});
    for (const x of [-13, 13]) for (const z of [-10, 10]){ cil(SAB, x, 0, z, 3.6, 2.6, 15, 8); palla('#c98b45', x, 15, z, 2.8); } box('#5b3d1d', 0, 0, 14, 5, 6, .6); for (const x of [-8, 8]) box('#7a5226', x, 3.4, 13.7, 2, 3, .6);
  });
  def('mura-sabbia', 'Mura di sabbia', 'Deserto', () => { box(SAB, 0, 0, 0, 10, 6.5, 2.6, {st:.97}); merli(SAB, 0, 0, 10, 6.5, 4); });
  def('torre-sabbia', 'Torre di sabbia', 'Deserto', () => { cil(SAB, 0, 0, 0, 3.6, 2.8, 10, 8); palla('#c98b45', 0, 10, 0, 3, {sy:.8}); });
  def('cactus', 'Cactus', 'Deserto', () => {
    const V = '#4f8a45'; cil(V, 0, 0, 0, .55, .45, 3.4, 8); palla(V, 0, 3.4, 0, .46); cil(V, -.8, 1.6, 0, .3, .28, 1.3, 7); box(V, -.5, 1.4, 0, .9, .5, .5); cil(V, .8, 1.2, 0, .3, .28, 1.2, 7); box(V, .5, 1, 0, .9, .5, .5); palla('#f08bb0', 0, 3.9, 0, .22);
  });
  def('palma', 'Palma', 'Deserto', () => { for (let i = 0; i < 4; i++) cil('#9b7040', i*i*.12, i*1.6, 0, .42 - i*.05, .36 - i*.05, 1.8, 7, {rz:-.08*i}); for (let i = 0; i < 7; i++){ const a = i*.9; box('#5b9a37', 1.3 + Math.cos(a)*1.4, 6.3, Math.sin(a)*1.4, 3.2, .16, .9, {ry:-a, rz:-.35}); } });
  def('scheletro', 'Scheletro gigante', 'Deserto', () => {
    const O = '#efe6cf'; for (let i = 0; i < 6; i++) for (const s of [-1, 1]) anello(O, 0, 0, -6 + i*3, 4.2 - Math.abs(i - 2.5)*.5, .34, {rx:0, rz:s > 0 ? 0 : Math.PI*.54, arco:Math.PI*.46, n:7});
    box(O, 0, 3.6, 1.5, .8, .8, 20, {rx:.04}); box(O, 0, 0, 14, 4, 3, 5, {st:.7}); for (const s of [-1, 1]){ palla('#2c231a', s*1.2, 2.2, 15.8, .7); cono(O, s*2, 2.6, 12.6, .6, 3.4, 6, {rz:-s*.7}); }
  });
  // ---- accampamento ----
  def('tenda', 'Tenda', 'Accampamento', () => { tetto('#d8c69c', 0, .2, 0, 5.4, 3, 4.4, {ry:Math.PI/2}); box(LEG, 0, 0, 2.6, .18, 3.5, .18); box('#6b5230', 0, .2, 2.5, 1.5, 1.8, .5, {st:.3}); });
  def('tenda-grande', 'Tenda grande', 'Accampamento', () => { cil('#d8c69c', 0, 0, 0, 4.4, 4.2, 2.4, 10); cono('#c44a35', 0, 2.4, 0, 5, 3, 10); box('#6b5230', 0, 0, 4.2, 1.6, 2, .3); cil(LEG, 0, 5.2, 0, .1, .1, 1.6, 5); box(ORO, .6, 6.2, 0, 1.2, .6, .06); });
  def('palizzata', 'Palizzata', 'Accampamento', () => { for (let i = 0; i < 9; i++){ const x = -2.8 + i*.7, h = 3.2 + (i*7 % 5)*.14; cil(i % 2 ? LEG : '#79502b', x, 0, 0, .36, .34, h, 7); cono('#c79a62', x, h, 0, .34, .7, 7); } box(LEGS, 0, 2.1, -.35, 6.2, .3, .2); });
  def('torretta', 'Torretta di legno', 'Accampamento', () => {
    for (const x of [-1.6, 1.6]) for (const z of [-1.6, 1.6]) cil(LEG, x, 0, z, .26, .22, 7.5, 6); box('#a9763f', 0, 4.4, 0, 4.6, .3, 4.6);
    for (const s of [-1, 1]){ box(LEG, 0, 5.3, s*2.2, 4.6, .25, .15); box(LEG, s*2.2, 5.3, 0, .15, .25, 4.6); } cono('#8a6a36', 0, 7.4, 0, 3.8, 2.2, 4, {ry:Math.PI/4}); for (let i = 0; i < 7; i++) box(LEG, 0, .4 + i*.6, 2, 1, .12, .12);
  });
  def('falo', 'Falò', 'Accampamento', () => { for (let i = 0; i < 8; i++) palla(PIES, Math.cos(i*.785)*1.1, .15, Math.sin(i*.785)*1.1, .32); for (let i = 0; i < 4; i++) cil(LEGS, 0, .1, 0, .16, .16, 1.5, 6, {ry:i*1.57, rx:.9}); cono('#ff8a1f', 0, .2, 0, .75, 2, 7); cono('#ffd54a', .1, .2, .1, .42, 1.4, 6); });
  def('carro', 'Carro', 'Accampamento', () => {
    box(LEG, 0, .8, 0, 2.2, .2, 3.8); for (const s of [-1, 1]){ box('#a9763f', s*1.05, .9, 0, .15, .8, 3.8); for (const z of [-1.1, 1.1]) cil(LEGS, s*1.25, .75, z, .75, .75, .2, 10, {rz:Math.PI/2}); }
    box(LEG, 0, .7, 3, .2, .2, 2.4); for (let i = 0; i < 3; i++) palla('#d0b47c', -.5 + i*.5, 1.3, -.8 + i*.6, .5);
  });
  def('barile', 'Barile', 'Accampamento', () => { cil('#9a6535', 0, 0, 0, .5, .58, .6, 9); cil('#9a6535', 0, .6, 0, .58, .5, .6, 9); anello('#55504a', 0, .6, 0, .58, .05); });
  // ---- rovine ----
  def('colonna', 'Colonna', 'Rovine', () => colonna(0, 0, 7));
  def('colonna-rotta', 'Colonna rotta', 'Rovine', () => { box(PIE, 0, 0, 0, 2.1, .5, 2.1); cil(BIA, 0, .5, 0, .8, .75, 2.2, 9, {j:.2}); cil(BIA, 2.2, .7, -1, .75, .7, 2.4, 9, {rx:1.5, ry:.6}); });
  def('muro-rotto', 'Muro in rovina', 'Rovine', () => { for (let i = 0; i < 5; i++) box(i % 2 ? PIE : BIA, -2.4 + i*1.2, 0, 0, 1.25, [2.9, 3.6, 2.2, 1.3, .7][i], 1); box(PIE, 2, 0, 1.4, 1, .7, .8, {ry:.6}); });
  def('tempio', 'Tempio', 'Rovine', () => {
    for (let i = 0; i < 3; i++) box(PIE, 0, i*.4, 0, 26 - i*1.6, .4, 34 - i*1.6); box(PIE, 0, 1.2, 0, 13.6, .6, 18.6); for (const x of [-9.5, 9.5]) for (let i = 0; i < 6; i++) colonna(x, -13.5 + i*5.4, 10.5, .95); for (const x of [-3.2, 3.2]) colonna(x, 13.5, 10.5, .95);
    box(BIA, 0, 1.8, -5, 13, 8, 18); box('#3b342c', 0, 1.8, 4.1, 3.4, 5.4, .3); box(PIE, 0, 10.6, 0, 23, 1.4, 31); tetto('#b96a45', 0, 12, 0, 32, 5.5, 24, {ry:Math.PI/2});
  });
  def('tempietto', 'Tempietto tondo', 'Rovine', () => {
    for (let i = 0; i < 3; i++) cil(PIE, 0, i*.4, 0, 7 - i*.7, 6.9 - i*.7, .4, 14); for (let i = 0; i < 8; i++) colonna(Math.cos(i*.785)*4.6, Math.sin(i*.785)*4.6, 6.6, .5);
    cil(PIE, 0, 6.6, 0, 5.4, 5.4, .8, 14); palla('#5f9a8c', 0, 7.2, 0, 4.6, {d:2, sy:.75, j:.1}); box(PIE, 0, 1.2, 0, 1.4, 1.4, 1.4); palla('#7fe0ff', 0, 3.1, 0, .6);
  });
  def('arena', 'Arena', 'Rovine', () => {
    cil('#d9b97f', 0, 0, 0, 16, 16, .15, 24, {j:0});
    for (let g = 0; g < 4; g++) for (let i = 0; i < 24; i++){ if (i % 12 === 6) continue; const a = i*Math.PI/12, r = 17.2 + g*2.5; box(g % 2 ? PIE : BIA, Math.cos(a)*r, 0, Math.sin(a)*r, 2.6, 1.6 + g*1.5, r*.262, {ry:-a}); }
    for (let i = 0; i < 24; i++) if (i % 12 !== 6 && i % 5 !== 2) cil(BIA, Math.cos(i*Math.PI/12)*25.6, 6, Math.sin(i*Math.PI/12)*25.6, .6, .55, 4, 7);
  });
  def('statua', 'Statua gigante', 'Rovine', () => {
    box(PIES, 0, 0, 0, 5, 2, 5); box(PIE, 0, 2, 0, 3.4, 3.2, 2.2, {st:.85}); box(PIE, 0, 5, 0, 4, 3.4, 2.6, {st:1.1}); palla(BIA, 0, 9.4, 0, 1.4);
    for (const s of [-1, 1]){ box(PIE, s*2.5, 4.4, .4, 1, 3.8, 1.1, {rz:s*.12}); cono(BIA, s*1.2, 9.8, 0, .4, 1.6, 6, {rz:-s*.9}); } box(PIES, 1.8, 2, 1.8, .4, 7, .4); box(BIA, 1.8, 7.6, 1.8, 2, 2, .4);
  });
  def('cerchio', 'Cerchio di pietre', 'Rovine', () => {
    for (let i = 0; i < 9; i++){ const a = i*.698; box(i % 2 ? PIES : PIE, Math.cos(a)*9, 0, Math.sin(a)*9, 2, 5 + (i*3 % 4)*.5, 1.2, {ry:-a + Math.PI/2, st:.8}); if (i % 3 === 0) box(PIE, Math.cos(a + .349)*8.6, 5.1, Math.sin(a + .349)*8.6, 7.4, 1, 1.3, {ry:-a - .349 + Math.PI/2}); }
    cil(PIES, 0, 0, 0, 2, 1.8, 1, 8); palla('#8df06a', 0, 1.6, 0, .6);
  });
  // ---- natura, mare ----
  def('siepe', 'Siepe del labirinto', 'Natura', () => { box('#2f6b2a', 0, 0, 0, 8.7, 3, 1.5, {j:.2}); for (let i = 0; i < 7; i++) palla(i % 2 ? '#3c8033' : '#347330', -3.6 + i*1.2, 2.8, 0, .85); });
  def('fungo', 'Fungo gigante', 'Bosco', () => { cil('#efe2c4', 0, 0, 0, .8, .55, 3, 8); cono('#b8504a', 0, 2.6, 0, 2.4, 1.6, 9); for (let i = 0; i < 4; i++) palla('#fff3df', Math.cos(i*1.6)*1.3, 3.3, Math.sin(i*1.6)*1.3, .28); });
  def('albero-padre', 'Albero Padre', 'Bosco', () => {
    cil('#6d4a2c', 0, 0, 0, 8, 4.4, 14, 11, {j:1}); cil('#6d4a2c', 0, 14, 0, 4.4, 3.4, 12, 9, {j:.6}); for (let i = 0; i < 8; i++){ const a = i*.785; cil('#5d3f25', Math.cos(a)*8, -1, Math.sin(a)*8, 2.2, .8, 9, 6, {ry:-a, rz:.75}); }
    for (let i = 0; i < 12; i++){ const a = i*.97, r = 6 + i % 3*4; palla(['#4f8f35','#5ea23c','#437d2e'][i % 3], Math.cos(a)*r, 27 + (i*5 % 7)*1.6, Math.sin(a)*r, 7 + i % 3, {sy:.75}); } palla('#63aa40', 0, 37, 0, 9, {sy:.7}); box('#2a190c', 0, 2, 6.6, 3, 4.4, 1); for (const s of [-1, 1]) palla('#ffe38a', s*2.2, 9, 5.8, .8);
  });
  def('cristallo', 'Cristallo', 'Natura', () => { for (const [x, z, h, r, t] of [[0,0,4.5,.8,.05],[1,.4,3,.55,-.35],[-.9,.3,2.6,.5,.4],[.1,-.9,2.2,.45,.1]]){ cil('#6fd2ec', x, 0, z, r*.7, r, h*.7, 6, {rz:t}); cono('#b7f0fb', x - Math.sin(t)*h*.7, h*.7*Math.cos(t), z, r, h*.3, 6, {rz:t}); } });
  def('cascata', 'Cascata', 'Natura', () => { for (let i = 0; i < 7; i++) box(i % 2 ? PIES : '#7a7268', -10.5 + i*3.5, -2, -5 - (i*3 % 2), 4, 19 + (i*5 % 4)*1.6, 5, {st:.8, j:.9}); for (let i = 0; i < 5; i++) box(i % 2 ? '#8fd4ee' : '#c8eefa', -3 + i*1.5, 0, -1.6 + (i % 2)*.25, 1.55, 17, .5, {rx:-.08}); for (let i = 0; i < 9; i++) palla('#eefaff', -4 + i, .3, .6 + (i % 3)*.5, .9); });
  def('lava', 'Lava del vulcano', 'Natura', () => { for (let i = 0; i < 11; i++) cil(i % 2 ? '#ff5a1f' : '#ff9a2e', Math.cos(i*2.4)*i*2.3, 0, Math.sin(i*2.4)*i*2.3, 9, 8, 2 + (i % 3)*.6, 9, {j:1.2}); for (let i = 0; i < 7; i++) palla(['#a79d94','#beb5ac','#d3cbc3'][i % 3], i*5 + Math.sin(i*2)*3, 20 + i*7, i*3 + Math.cos(i*3)*3, 4.5 + i*1.1, {d:2, sy:.8, j:1}); });
  def('miniera', 'Miniera', 'Natura', () => { palla('#7a7268', 0, 1, -4, 6); palla('#857c74', -5, 0, -3, 4); palla('#6d665d', 5, 0, -3, 4.2); box('#17110c', 0, 0, 1.2, 3.6, 3.8, .8); for (const x of [-2, 2]) box(LEG, x, 0, 1.7, .5, 4.2, .5); box(LEG, 0, 4, 1.7, 5, .6, .6); for (const x of [-.7, .7]) box('#55504a', x, 0, 5, .14, .14, 7); });
  def('torre-mago', 'Torre del mago', 'Castello', () => {
    cil(PIES, 0, 0, 0, 5.4, 4.6, 2, 10); cil(PIE, 0, 2, 0, 3.8, 2.7, 20, 9); cil(PIE, 0, 22, 0, 2.8, 4.2, 2.4, 9); cil(PIE, 0, 24.4, 0, 4.2, 4, 4, 9); cono('#6a4a9c', 0, 28.4, 0, 5.4, 11, 9); palla('#b58cff', 0, 40, 0, .9);
    for (let i = 0; i < 5; i++) box('#d9b4ff', Math.cos(i*1.26)*4.1, 25.4, Math.sin(i*1.26)*4.1, .9, 1.8, .4, {ry:-i*1.26 + Math.PI/2}); box(LEGS, 0, 1.8, 3.9, 2, 3, .5); torre(PIE, 4.4, 1, 1.5, 12, '#6a4a9c', 5);
  });
  const scafo = k => { for (let i = 0; i < 5; i++) box(LEG, 0, (.1 + Math.abs(i - 2)*.12)*k, (-2 + i)*1.15*k, (1.9 - Math.abs(i - 2)*.42)*k, .9*k, 1.2*k, {st:1.15}); };
  def('barca', 'Barca', 'Mare', () => { scafo(1); box('#a9763f', 0, .85, .6, 1.5, .3, .4); box('#a9763f', 0, .85, -.9, 1.4, .3, .4); box(LEGS, 1.1, .9, 0, .1, .1, 3, {rz:.3, ry:.5}); });
  def('veliero', 'Veliero', 'Mare', () => { scafo(4.4); box('#a9763f', 0, 4, -8, 6, 2.6, 5); for (const [z, h] of [[-3, 15], [4, 13]]){ cil(LEGS, 0, 3, z, .35, .22, h, 7); for (const y of [6, 11]) box(BIA, 0, y, z + .6, 9 - y*.35, 4.2, .25, {rx:.06}); } cil(LEGS, 0, 4, 9, .25, .15, 6, 6, {rx:1.1}); });
  def('relitto', 'Relitto', 'Mare', () => { for (let i = 0; i < 6; i++) for (const s of [-1, 1]) anello(LEGS, 0, 2.4, -7 + i*2.6, 3 - Math.abs(i - 2.5)*.3, .24, {rx:0, rz:s > 0 ? -.6 : Math.PI + .1, arco:Math.PI*.3, n:6}); box(LEG, 0, 0, -1, 1, .5, 17); box(LEG, 1.4, 0, -5, 2.4, 1.6, 6, {rz:.4}); cil(LEGS, 0, 0, 1, .3, .2, 9, 6, {rz:.6}); });

  const fatti = {};
  function geo(id){
    if (fatti[id]) return fatti[id]; T = window.THREE; pos = []; col = []; seme = 1234 + id.length*977 + id.charCodeAt(0)*31; D[id].fa();
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); g.computeBoundingBox(); return fatti[id] = g;
  }

  /* dove si sbatte e dove si sale: in metri attorno al centro, fronte +z. c = colonna [x, z, raggio, altezza];
     m = muro [x, z, largo, profondo, altezza]; p = piano su cui si cammina [x, z, largo, profondo, quota] */
  const attorno = (n, r, q, h, f = () => 1) => Array.from({length:n}, (_, i) => i).filter(f).map(i => ['c', Math.cos(i*2*Math.PI/n)*r, Math.sin(i*2*Math.PI/n)*r, q, h]);
  const MURI = {
    casa:[['m', 0, 0, 6.6, 5.6, 5]], 'casa-blu':[['m', 0, 0, 5.8, 6.2, 5]], 'casa-grande':[['m', 0, 0, 9.2, 7.2, 8]], 'casa-fungo':[['c', 0, 0, 2.4, 4]], bancarella:[['m', 0, 0, 3, 1.8, 1.3]],
    fontana:[['c', 0, 0, 4.1, .95]], pozzo:[['c', 0, 0, 1.2, 1.1]], mulino:[['c', 0, 0, 3.4, 9]], faro:[['c', 0, 0, 4.5, 20]], cartello:[['c', 0, 0, .25, 2.6]], lapide:[['c', 0, 0, .55, 1.4]],
    fienile:[['m', 0, 0, 10.4, 13.2, 7]], silo:[['c', 0, 0, 2.3, 9]], steccato:[['m', 0, 0, 4.2, .4, 1.15]], balla:[['c', 0, 0, .95, 1.7]],
    mura:[['m', 0, 0, 10, 2.6, 7.5]], torre:[['c', 0, 0, 3.8, 13]], 'porta-mura':[['c', -5.6, 0, 2.9, 12], ['c', 5.6, 0, 2.9, 12]],
    castello:[['p', 0, 0, 48, 36, .5], ['p', 0, 0, 44, 32, 1], ['m', 0, 0, 38, 26, 13], ...[-20, 20].flatMap(x => [-14, 14].map(z => ['c', x, z, 4.9, 20]))],
    fortezza:[['m', 0, 0, 34, 28, 9], ...[-13, 13].flatMap(x => [-10, 10].map(z => ['c', x, z, 3.6, 15]))], 'mura-sabbia':[['m', 0, 0, 10, 2.6, 7]], 'torre-sabbia':[['c', 0, 0, 3.6, 11]],
    cactus:[['c', 0, 0, .6, 3]], palma:[['c', 0, 0, .45, 6]], scheletro:[['c', 0, 14, 2.4, 3]],
    tenda:[['m', 0, 0, 3.4, 5, 2.2]], 'tenda-grande':[['c', 0, 0, 4.4, 4]], palizzata:[['m', 0, 0, 6.3, .8, 3.6]], torretta:[...[-1.6, 1.6].flatMap(x => [-1.6, 1.6].map(z => ['c', x, z, .3, 7])), ['p', 0, 0, 4.6, 4.6, 4.7]],
    falo:[['c', 0, 0, .8, .6]], carro:[['m', 0, 0, 2.4, 3.8, 1.5]], barile:[['c', 0, 0, .58, 1.2]],
    colonna:[['c', 0, 0, 1, 7]], 'colonna-rotta':[['c', 0, 0, 1, 2.7]], 'muro-rotto':[['m', -.8, 0, 4.6, 1, 2.4]],
    tempio:[['p', 0, 0, 26, 34, .4], ['p', 0, 0, 24.4, 32.4, .8], ['p', 0, 0, 22.8, 30.8, 1.2], ['m', 0, -5, 13, 18, 10], ...[-9.5, 9.5].flatMap(x => [0,1,2,3,4,5].map(i => ['c', x, -13.5 + i*5.4, 1.1, 10])), ['c', -3.2, 13.5, 1.1, 10], ['c', 3.2, 13.5, 1.1, 10]],
    tempietto:[['p', 0, 0, 10.6, 10.6, .4], ['p', 0, 0, 9.4, 9.4, .8], ['p', 0, 0, 8.2, 8.2, 1.2], ...attorno(8, 4.6, .65, 7), ['c', 0, 0, .9, 2.6]],
    arena:[...attorno(24, 18.2, 2.4, 2.2, i => i % 12 !== 6), ...attorno(24, 23, 2.8, 5, i => i % 12 !== 6)], statua:[['m', 0, 0, 5, 5, 2], ['c', 0, 0, 1.8, 10]], cerchio:[...attorno(9, 9, 1.1, 5), ['c', 0, 0, 1.9, 1.1]],
    siepe:[['m', 0, 0, 8.6, 1.5, 3.4]], fungo:[['c', 0, 0, .8, 4]], 'albero-padre':[['c', 0, 0, 7.4, 20]], cristallo:[['c', 0, 0, .9, 4]], cascata:[['m', 0, -5, 24, 5, 19]], miniera:[['c', 0, -4, 6, 6], ['c', -5, -3, 4, 4], ['c', 5, -3, 4.2, 4]],
    'torre-mago':[['c', 0, 0, 5, 22], ['c', 4.4, 1, 1.8, 12]], barca:[['c', 0, 0, 1.4, .9]], veliero:[['m', 0, 0, 8, 20, 6]]};
  const CONTI = {};
  // misure e colore visto dall'alto, per l'editor e la minimappa
  function conti(id){
    if (CONTI[id]) return CONTI[id]; const b = geo(id).boundingBox, p = geo(id).attributes.normal.array, c = geo(id).attributes.color.array; let r = 0, g = 0, v = 0, n = 0;
    for (let i = 0; i < p.length; i += 9) if (p[i+1] > .35){ r += c[i]; g += c[i+1]; v += c[i+2]; n++; }
    const hex = new T.Color(r/n, g/n, v/n).convertLinearToSRGB().getStyle();
    return CONTI[id] = {x0:b.min.x, x1:b.max.x, z0:b.min.z, z1:b.max.z, h:b.max.y, lato:2*Math.max(-b.min.x, b.max.x, -b.min.z, b.max.z), tinta:hex};
  }
  const misure = {'casa':[8.1,6.9], 'casa-blu':[7.8,7.3], 'casa-grande':[10.7,11.6], 'casa-fungo':[8.3,5.9], 'bancarella':[3.2,2.9], 'fontana':[8.6,4.4], 'pozzo':[2.9,3.7], 'mulino':[12,13.6], 'faro':[9.3,24.3], 'cartello':[2.5,2.6], 'lapide':[4.4,1.8], 'fienile':[14.6,9], 'silo':[5.1,10.1], 'steccato':[4.1,1.3], 'balla':[1.9,1.9], 'coltura':[7,1.3], 'mura':[10.2,8], 'torre':[10.1,19.3], 'porta-mura':[18.7,16.3], 'castello':[52.9,57], 'fortezza':[34.5,22.8], 'mura-sabbia':[10.1,7.4], 'torre-sabbia':[7.3,12.5], 'cactus':[2.2,4.1], 'palma':[8.5,7], 'scheletro':[33.1,5.2], 'tenda':[5.5,3.5], 'tenda-grande':[9.9,6.8], 'palizzata':[6.3,4.5], 'torretta':[5.6,9.7], 'falo':[2.9,2.2], 'carro':[8.4,1.8], 'barile':[1.3,1.2], 'colonna':[2.1,7.1], 'colonna-rotta':[8.3,2.8], 'muro-rotto':[6.1,3.6], 'tempio':[34,17.5], 'tempietto':[14.3,10.6], 'arena':[52.3,10], 'statua':[6.1,10.8], 'cerchio':[20,6.6], 'siepe':[8.9,3.7], 'fungo':[4.8,4.3], 'albero-padre':[47.1,43.4], 'cristallo':[4.3,4.5], 'cascata':[25.9,22.1], 'lava':[78.8,71.1], 'miniera':[19.5,6.8], 'torre-mago':[13.1,40.9], 'barca':[6,1.3], 'veliero':[28.8,18], 'relitto':[19,7.5]};   // [lato, altezza] in metri, per l'editor (è quello che dà conti)
  return {tipi:D, geo, muri:MURI, conti, misure};
})();
