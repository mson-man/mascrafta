'use strict';
// =============================================================
// 0. Spel in een eigen tabblad openen, zodat de muis vast kan
// =============================================================
// Dit moet als eerste lopen: nu is de pagina nog onveranderd.
const BRON = (() => {
  const s = document.currentScript;
  if (!s || !s.textContent.trim()) return null;   // losse versie: niet nodig
  const lijf = document.body.cloneNode(true);
  lijf.querySelectorAll('script').forEach(e => e.remove());
  const three = document.querySelector('script[src*="three"]');
  return {
    code: s.textContent,
    lijf: lijf.innerHTML,
    stijl: [...document.querySelectorAll('style')].map(e => e.outerHTML).join(''),
    three: three && three.src
  };
})();

function openSpelVenster() {
  const status = document.getElementById('status');
  const w = window.open('', '_blank');
  if (!w) { status.textContent = 'De browser blokkeert het nieuwe tabblad. Sta pop-ups toe en probeer opnieuw.'; return; }
  w.document.open();
  w.document.write('<!DOCTYPE html><html lang="nl"><head><meta charset="UTF-8"><title>Blokkenwereld</title>' +
    BRON.stijl + '</head><body>' + BRON.lijf + '</body></html>');
  w.document.close();
  w.blokkenVanGoogle = true;      // opslaan loopt via dit eerste tabblad
  w.blokkenSessie = sessie;       // je bent daar meteen ook ingelogd
  w.blokkenInlog = inlogGegevens;
  const three = w.document.createElement('script');
  three.src = BRON.three;
  three.onload = () => {
    const spel = w.document.createElement('script');
    spel.textContent = BRON.code;
    w.document.body.appendChild(spel);
  };
  w.document.body.appendChild(three);
  toonPaneel('p-ander');
}

// Knop alleen tonen in het ingesloten kader van Google
if (BRON && BRON.three && window !== window.top) {
  const k = document.createElement('button');
  k.id = 'venstertje';
  k.className = 'breed';
  k.textContent = 'Spelen met vaste muis (nieuw tabblad)';
  k.addEventListener('click', openSpelVenster);
  const spelenKnop = document.getElementById('naarwerelden');
  spelenKnop.parentNode.insertBefore(k, spelenKnop.nextSibling);
}
'use strict';
// =============================================================
// BLOKKENWERELD - 1. Blokken, voorwerpen en recepten
// =============================================================
const CH = 16, HOOGTE = 96, ZEE = 32;

const BLOKKEN = [];   // index = blok-id
const ITEMS = {};     // id -> voorwerp
const NAAM_ID = {};   // naam -> id

// hard = hardheid, gereedschap = wat het snelst werkt, niveau = minimaal nodig om iets te krijgen
function blok(id, naam, o) {
  const b = Object.assign({
    id, naam, tex: ['steen'], vast: true, dicht: true, vorm: 'kubus', hard: 1,
    gereedschap: null, niveau: 0, licht: 0, drop: id, aantal: 1, valt: false, vervangbaar: false, demp: 15
  }, o);
  if (!b.dicht && o.demp === undefined) b.demp = 0;
  BLOKKEN[id] = b;
  ITEMS[id] = { id, naam, stapel: 64, blok: id };
  NAAM_ID[naam] = id;
}
const plant = (tex, extra) => Object.assign({ tex: [tex], vast: false, dicht: false, vorm: 'kruis', hard: 0 }, extra);

blok(0, 'lucht', { vast: false, dicht: false, vorm: 'geen', vervangbaar: true });
blok(1, 'gras', { tex: ['grasTop', 'grasZij', 'aarde'], hard: 0.6, gereedschap: 'schep', drop: 2 });
blok(2, 'aarde', { tex: ['aarde'], hard: 0.5, gereedschap: 'schep' });
blok(3, 'steen', { tex: ['steen'], hard: 1.5, gereedschap: 'houweel', niveau: 1, drop: 9 });
blok(4, 'hout', { tex: ['stamTop', 'stam', 'stamTop'], hard: 2, gereedschap: 'bijl' });
blok(5, 'blad', { tex: ['blad'], hard: 0.2, dicht: false, demp: 1, drop: 0 });
blok(6, 'zand', { tex: ['zand'], hard: 0.5, gereedschap: 'schep', valt: true });
blok(7, 'plank', { tex: ['plank'], hard: 2, gereedschap: 'bijl' });
blok(8, 'water', { tex: ['water'], vast: false, dicht: false, vorm: 'water', hard: -1, demp: 2, drop: 0, vervangbaar: true });
blok(9, 'kei', { tex: ['kei'], hard: 2, gereedschap: 'houweel', niveau: 1 });
blok(10, 'bodemsteen', { tex: ['bodem'], hard: -1 });
blok(11, 'grind', { tex: ['grind'], hard: 0.6, gereedschap: 'schep', valt: true });
blok(12, 'kolenerts', { tex: ['kolenerts'], hard: 3, gereedschap: 'houweel', niveau: 1, drop: 256 });
blok(13, 'ijzererts', { tex: ['ijzererts'], hard: 3, gereedschap: 'houweel', niveau: 2 });
blok(14, 'gouderts', { tex: ['gouderts'], hard: 3, gereedschap: 'houweel', niveau: 3 });
blok(15, 'diamanterts', { tex: ['diamanterts'], hard: 3, gereedschap: 'houweel', niveau: 3, drop: 259 });
blok(16, 'glas', { tex: ['glas'], hard: 0.3, dicht: false, drop: 0 });
blok(17, 'werkbank', { tex: ['bankTop', 'bankZij', 'plank'], hard: 2.5, gereedschap: 'bijl' });
blok(18, 'oven', { tex: ['kei', 'ovenZij', 'kei'], hard: 3.5, gereedschap: 'houweel', niveau: 1 });
blok(19, 'kist', { tex: ['kistTop', 'kistZij', 'kistTop'], hard: 2.5, gereedschap: 'bijl' });
blok(20, 'fakkel', plant('fakkel', { vorm: 'fakkel', licht: 14 }));
blok(21, 'sneeuwgras', { tex: ['sneeuw', 'sneeuwZij', 'aarde'], hard: 0.6, gereedschap: 'schep', drop: 2 });
blok(22, 'cactus', { tex: ['cactusTop', 'cactus', 'cactusTop'], hard: 0.4, dicht: false });
blok(23, 'bloem', plant('bloem'));
blok(24, 'hoog_gras', plant('hooggras', { drop: 0, vervangbaar: true }));
blok(25, 'zaailing', plant('zaailing'));
blok(26, 'berkenhout', { tex: ['stamTop', 'berk', 'stamTop'], hard: 2, gereedschap: 'bijl' });
blok(27, 'sparrenhout', { tex: ['stamTop', 'spar', 'stamTop'], hard: 2, gereedschap: 'bijl' });
blok(28, 'lava', { tex: ['lava'], vast: false, dicht: false, vorm: 'water', hard: -1, licht: 15, drop: 0, vervangbaar: true });
blok(29, 'obsidiaan', { tex: ['obsidiaan'], hard: 30, gereedschap: 'houweel', niveau: 4 });
blok(30, 'steenstenen', { tex: ['stenen'], hard: 1.5, gereedschap: 'houweel', niveau: 1 });
blok(31, 'wol', { tex: ['wol'], hard: 0.8 });
blok(32, 'lantaarn', { tex: ['lantaarn'], hard: 0.3, licht: 15 });
blok(33, 'ijzerblok', { tex: ['ijzerblok'], hard: 5, gereedschap: 'houweel', niveau: 2 });
blok(34, 'goudblok', { tex: ['goudblok'], hard: 3, gereedschap: 'houweel', niveau: 3 });
blok(35, 'diamantblok', { tex: ['diamantblok'], hard: 5, gereedschap: 'houweel', niveau: 3 });
blok(36, 'akker', { tex: ['akker', 'aarde', 'aarde'], hard: 0.5, gereedschap: 'schep', drop: 2 });
blok(37, 'tarwe0', plant('tarwe0', { drop: 266 }));
blok(38, 'tarwe1', plant('tarwe1', { drop: 266 }));
blok(39, 'tarwe2', plant('tarwe2', { drop: 267 }));
blok(40, 'bed', { tex: ['bedTop', 'bedZij', 'plank'], hard: 0.2, gereedschap: 'bijl' });
blok(41, 'baksteen', { tex: ['baksteen'], hard: 2, gereedschap: 'houweel', niveau: 1 });
blok(42, 'zandsteen', { tex: ['zandsteen'], hard: 0.8, gereedschap: 'houweel', niveau: 1 });
blok(43, 'springstof', { tex: ['tntTop', 'tnt', 'tntTop'], hard: 0 });

function item(id, naam, o) {
  ITEMS[id] = Object.assign({ id, naam, stapel: 64 }, o);
  NAAM_ID[naam] = id;
}
item(256, 'kool');
item(257, 'ijzerstaaf');
item(258, 'goudstaaf');
item(259, 'diamant');
item(260, 'stok');
item(261, 'rauw_vlees', { eten: 3 });
item(262, 'gebraden_vlees', { eten: 8 });
item(263, 'appel', { eten: 4 });
item(264, 'brood', { eten: 5 });
item(265, 'klei_steen');
item(266, 'zaden');
item(267, 'tarwe');
item(268, 'kruit');

const MATERIALEN = [
  { naam: 'houten', stof: 7, niveau: 1, snelheid: 2, duur: 59, schade: 0, kleur: '#a9844f' },
  { naam: 'stenen', stof: 9, niveau: 2, snelheid: 4, duur: 131, schade: 1, kleur: '#8b8b8b' },
  { naam: 'ijzeren', stof: 257, niveau: 3, snelheid: 6, duur: 250, schade: 2, kleur: '#e4e4e4' },
  { naam: 'diamanten', stof: 259, niveau: 4, snelheid: 8, duur: 1561, schade: 3, kleur: '#5fe0d8' }
];
const SOORTEN = [
  { soort: 'houweel', schade: 2, patroon: ['MMM', ' S ', ' S '] },
  { soort: 'bijl', schade: 4, patroon: ['MM', 'MS', ' S'] },
  { soort: 'schep', schade: 2, patroon: ['M', 'S', 'S'] },
  { soort: 'zwaard', schade: 5, patroon: ['M', 'M', 'S'] },
  { soort: 'schoffel', schade: 1, patroon: ['MM', ' S', ' S'] }
];
const RECEPTEN = [];  // { patroon:[...], sleutel:{}, uit:[id, aantal] }
const recept = (patroon, sleutel, id, aantal = 1) => RECEPTEN.push({ patroon, sleutel, uit: [id, aantal] });

MATERIALEN.forEach((m, mi) => SOORTEN.forEach((s, si) => {
  const id = 300 + mi * 10 + si;
  item(id, m.naam + '_' + s.soort, {
    stapel: 1, gereedschap: s.soort, niveau: m.niveau, snelheid: m.snelheid,
    duur: m.duur, schade: s.schade + m.schade, kleur: m.kleur
  });
  recept(s.patroon, { M: m.stof, S: 260 }, id);
}));

for (const stam of [4, 26, 27]) recept(['H'], { H: stam }, 7, 4);
recept(['P', 'P'], { P: 7 }, 260, 4);
recept(['PP', 'PP'], { P: 7 }, 17);
recept(['K', 'S'], { K: 256, S: 260 }, 20, 4);
recept(['KKK', 'K K', 'KKK'], { K: 9 }, 18);
recept(['PPP', 'P P', 'PPP'], { P: 7 }, 19);
recept(['WWW', 'PPP'], { W: 31, P: 7 }, 40);
recept(['TTT'], { T: 267 }, 264);
recept(['SS', 'SS'], { S: 3 }, 30, 4);
recept(['SS', 'SS'], { S: 6 }, 42);
recept(['KK', 'KK'], { K: 265 }, 41);
recept(['FFF', 'FSF', 'FFF'], { F: 20, S: 16 }, 32);
recept(['KZK', 'ZKZ', 'KZK'], { K: 268, Z: 6 }, 43);
for (const [staaf, blokId] of [[257, 33], [258, 34], [259, 35]]) {
  recept(['XXX', 'XXX', 'XXX'], { X: staaf }, blokId);
  recept(['B'], { B: blokId }, staaf, 9);
}

// Oven: invoer -> uitvoer, en hoeveel voorwerpen een brandstof smelt
const SMELT = { 13: 257, 14: 258, 9: 3, 6: 16, 261: 262, 4: 256, 26: 256, 27: 256, 2: 265 };
const BRANDSTOF = { 256: 8, 7: 1.5, 4: 1.5, 26: 1.5, 27: 1.5, 260: 0.5, 17: 1.5, 19: 1.5, 25: 0.5 };

// Zoekt welk recept past in een vierkant raster van breedte n
function zoekRecept(raster, n) {
  let x0 = n, y0 = n, x1 = -1, y1 = -1;
  raster.forEach((s, i) => {
    if (!s) return;
    const x = i % n, y = Math.floor(i / n);
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  });
  if (x1 < 0) return null;
  const b = x1 - x0 + 1, h = y1 - y0 + 1;
  return RECEPTEN.find(r => {
    if (r.patroon.length !== h || r.patroon[0].length !== b) return false;
    return [false, true].some(spiegel => r.patroon.every((rij, y) => [...rij].every((teken, x) => {
      const vak = raster[(y0 + y) * n + x0 + (spiegel ? b - 1 - x : x)];
      return teken === ' ' ? !vak : !!vak && vak.id === r.sleutel[teken];
    })));
  }) || null;
}
// =============================================================
// 1x. Extra blokken, voorwerpen en recepten (alles zelf bedacht)
// Nieuwe blokken krijgen id 44 en hoger (maximaal 255), voorwerpen 269 en hoger.
// =============================================================
let volgBlok = 44, volgItem = 269;
const nieuwBlok = (naam, o) => { blok(volgBlok, naam, o); return volgBlok++; };
const nieuwItem = (naam, o) => { item(volgItem, naam, o); return volgItem++; };
const N = naam => NAAM_ID[naam];

// ---------- Kleuren (ook gebruikt voor de plaatjes in 2x-extra-textures.js) ----------
const KLEUREN = {
  rood: [200, 48, 48], oranje: [224, 128, 40], geel: [236, 208, 64], lichtgroen: [130, 200, 70],
  groen: [60, 130, 50], turkoois: [40, 170, 160], lichtblauw: [100, 170, 230], blauw: [50, 80, 190],
  paars: [130, 64, 170], roze: [232, 130, 170], bruin: [120, 80, 50], grijs: [110, 112, 118],
  zwart: [30, 30, 34], wit: [236, 236, 232]
};

// ---------- Planten (staan op gras of aarde) ----------
const GROND = [1, 2, 21];
const nieuwePlanten = {
  roos: GROND, zonnebloem: GROND, korenbloem: GROND, lavendel: GROND, madelief: GROND,
  varen: GROND, klaver: GROND, distel: GROND, riet: [1, 2, 6, 21]
};
for (const [naam, op] of Object.entries(nieuwePlanten)) nieuwBlok(naam, plant(naam, { plantOp: op }));

const WILDE_PLANTEN = ['roos', 'zonnebloem', 'korenbloem', 'lavendel', 'madelief', 'varen', 'klaver', 'distel'].map(N);

// ---------- Verf (14 kleuren) ----------
for (const k of Object.keys(KLEUREN)) nieuwItem('verf_' + k);
const verf = k => N('verf_' + k);
recept(['R'], { R: N('roos') }, verf('rood'), 2);
recept(['Z'], { Z: N('zonnebloem') }, verf('geel'), 2);
recept(['K'], { K: N('korenbloem') }, verf('blauw'), 2);
recept(['L'], { L: N('lavendel') }, verf('paars'), 2);
recept(['M'], { M: N('madelief') }, verf('wit'), 2);
recept(['V'], { V: N('varen') }, verf('groen'), 2);
recept(['K'], { K: 256 }, verf('zwart'), 1);
const mengVerf = (a, b, uit) => recept(['AB'], { A: verf(a), B: verf(b) }, verf(uit), 2);
mengVerf('rood', 'geel', 'oranje'); mengVerf('rood', 'wit', 'roze'); mengVerf('blauw', 'groen', 'turkoois');
mengVerf('blauw', 'wit', 'lichtblauw'); mengVerf('groen', 'wit', 'lichtgroen'); mengVerf('zwart', 'wit', 'grijs');
mengVerf('rood', 'groen', 'bruin');

// ---------- Nieuwe metalen en edelstenen ----------
const koperstaaf = nieuwItem('koperstaaf'), zilverstaaf = nieuwItem('zilverstaaf');
const robijn = nieuwItem('robijn'), saffier = nieuwItem('saffier'), topaas = nieuwItem('topaas');

const maakErts = (naam, drop, niveau) => nieuwBlok(naam, { tex: [naam], hard: 3, gereedschap: 'houweel', niveau, drop });
const kopererts = maakErts('kopererts', 0, 2), zilvererts = maakErts('zilvererts', 0, 3);
const robijnerts = maakErts('robijnerts', robijn, 3), saffiererts = maakErts('saffiererts', saffier, 3), topaaserts = maakErts('topaaserts', topaas, 3);
BLOKKEN[kopererts].drop = kopererts; BLOKKEN[zilvererts].drop = zilvererts;   // smelten in de oven
SMELT[kopererts] = koperstaaf; SMELT[zilvererts] = zilverstaaf;

const metaal = [['koperblok', koperstaaf, 3], ['zilverblok', zilverstaaf, 4], ['robijnblok', robijn, 4], ['saffierblok', saffier, 4], ['topaasblok', topaas, 4]];
for (const [naam, stof, hard] of metaal) {
  const id = nieuwBlok(naam, { tex: [naam], hard, gereedschap: 'houweel', niveau: 2 });
  recept(['XXX', 'XXX', 'XXX'], { X: stof }, id);
  recept(['B'], { B: id }, stof, 9);
}

// Gereedschap van koper, zilver en robijn (zelfde opbouw als de eerste vier materialen)
[
  { naam: 'koperen', stof: koperstaaf, niveau: 2, snelheid: 5, duur: 190, schade: 1, kleur: '#d98a5a' },
  { naam: 'zilveren', stof: zilverstaaf, niveau: 3, snelheid: 7, duur: 400, schade: 2, kleur: '#dfe3ee' },
  { naam: 'robijnen', stof: robijn, niveau: 4, snelheid: 9, duur: 2200, schade: 4, kleur: '#e0345a' }
].forEach(m => {
  const mi = MATERIALEN.push(m) - 1;
  SOORTEN.forEach((s, si) => {
    const id = 300 + mi * 10 + si;
    item(id, m.naam + '_' + s.soort, {
      stapel: 1, gereedschap: s.soort, niveau: m.niveau, snelheid: m.snelheid,
      duur: m.duur, schade: s.schade + m.schade, kleur: m.kleur
    });
    recept(s.patroon, { M: m.stof, S: 260 }, id);
  });
});

// ---------- Steensoorten ----------
const steenSoort = (naam, tex, hard = 1.5) => nieuwBlok(naam, { tex, hard, gereedschap: 'houweel', niveau: 1 });
const marmer = steenSoort('marmer', ['marmer']);
const marmerGep = steenSoort('gepolijst_marmer', ['marmerGep']);
const graniet = steenSoort('graniet', ['graniet']);
const granietGep = steenSoort('gepolijst_graniet', ['granietGep']);
const basalt = steenSoort('basalt', ['basaltTop', 'basalt', 'basaltTop']);
const basaltGep = steenSoort('gepolijst_basalt', ['basaltGep']);
const leisteen = steenSoort('leisteen', ['leisteen']);
const leisteenStenen = steenSoort('leisteenstenen', ['leisteenStenen']);
const kalksteen = steenSoort('kalksteen', ['kalksteen'], 1);
const mosStenen = steenSoort('mosstenen', ['mosStenen']);
recept(['SV'], { S: 3, V: verf('wit') }, marmer, 2);
recept(['SV'], { S: 3, V: verf('rood') }, graniet, 2);
recept(['SV'], { S: 3, V: verf('zwart') }, basalt, 2);
recept(['SV'], { S: 3, V: verf('blauw') }, leisteen, 2);
recept(['SV'], { S: 42, V: verf('wit') }, kalksteen, 2);
recept(['SV'], { S: 30, V: N('varen') }, mosStenen, 2);
for (const [bron, uit] of [[marmer, marmerGep], [graniet, granietGep], [basalt, basaltGep], [leisteen, leisteenStenen]]) {
  recept(['XX', 'XX'], { X: bron }, uit, 4);
}

// ---------- Dakpannen en tegels ----------
const dakKleuren = ['rood', 'blauw', 'groen', 'grijs'];
const tegelKleuren = ['wit', 'zwart', 'blauw', 'geel'];
const klei = nieuwBlok('klei', { tex: ['klei'], hard: 0.6, gereedschap: 'schep' });
const gebakkenKlei = nieuwBlok('gebakken_klei', { tex: ['gebakkenKlei'], hard: 1.5, gereedschap: 'houweel', niveau: 1 });
recept(['AZ', 'ZA'], { A: 2, Z: 6 }, klei, 2);
SMELT[klei] = gebakkenKlei;
for (const k of dakKleuren) {
  const id = nieuwBlok('dakpan_' + k, { tex: ['dakpan_' + k], hard: 1.5, gereedschap: 'houweel', niveau: 1 });
  recept(['BV'], { B: 41, V: verf(k) }, id, 2);
}
for (const k of tegelKleuren) {
  const id = nieuwBlok('tegel_' + k, { tex: ['tegel_' + k], hard: 1.2, gereedschap: 'houweel', niveau: 1 });
  recept(['BV'], { B: gebakkenKlei, V: verf(k) }, id, 2);
}

// ---------- Gekleurd doek, glas, planken en beton ----------
for (const k of Object.keys(KLEUREN).filter(k => k !== 'wit')) {
  const id = nieuwBlok('doek_' + k, { tex: ['doek_' + k], hard: 0.8 });
  recept(['WV'], { W: 31, V: verf(k) }, id);
}
for (const k of ['rood', 'blauw', 'groen', 'geel', 'paars', 'roze', 'zwart', 'wit']) {
  const id = nieuwBlok('glas_' + k, { tex: ['glas_' + k], hard: 0.3, dicht: false, drop: 0, glas: true });
  recept(['GV'], { G: 16, V: verf(k) }, id);
}
const berkenPlank = nieuwBlok('berkenplank', { tex: ['berkenplank'], hard: 2, gereedschap: 'bijl' });
const sparPlank = nieuwBlok('sparrenplank', { tex: ['sparrenplank'], hard: 2, gereedschap: 'bijl' });
recept(['PM'], { P: 7, M: N('madelief') }, berkenPlank, 2);
recept(['PV'], { P: 7, V: verf('bruin') }, sparPlank, 2);
for (const k of ['rood', 'zwart', 'geel', 'wit', 'blauw', 'groen']) {
  const id = nieuwBlok('plank_' + k, { tex: ['plank_' + k], hard: 2, gereedschap: 'bijl' });
  recept(['PV'], { P: 7, V: verf(k) }, id, 2);
}
for (const k of ['wit', 'zwart', 'rood', 'blauw', 'groen', 'geel']) {
  const id = nieuwBlok('beton_' + k, { tex: ['beton_' + k], hard: 2, gereedschap: 'houweel', niveau: 1 });
  recept(['ZGZ', 'GVG', 'ZGZ'], { Z: 6, G: 11, V: verf(k) }, id, 4);
}

// ---------- Lichtblokken ----------
const gloeisteen = nieuwBlok('gloeisteen', { tex: ['gloeisteen'], hard: 0.4, licht: 15 });
recept(['FF', 'FF'], { F: 20 }, gloeisteen);
for (const [naam, steen, licht] of [['robijnlamp', robijn, 13], ['saffierlamp', saffier, 13], ['topaaslamp', topaas, 14]]) {
  const id = nieuwBlok(naam, { tex: [naam], hard: 0.4, licht });
  recept(['E', 'F'], { E: steen, F: 20 }, id);
}

// ---------- Metalen platen en tralies ----------
const plaat = (naam, stof, uit = 4) => {
  const id = nieuwBlok(naam, { tex: [naam], hard: 4, gereedschap: 'houweel', niveau: 2 });
  if (stof) recept(['XX', 'XX'], { X: stof }, id, uit);
  return id;
};
const ijzerplaat = plaat('ijzerplaat', 257), koperplaat = plaat('koperplaat', koperstaaf), zilverplaat = plaat('zilverplaat', zilverstaaf);
const patina = plaat('patina_plaat'), zwartMetaal = plaat('zwarte_metaalplaat');
recept(['PV'], { P: koperplaat, V: verf('turkoois') }, patina);
recept(['PV'], { P: ijzerplaat, V: verf('zwart') }, zwartMetaal);
const tralie = nieuwBlok('tralie', { tex: ['tralie'], hard: 3, gereedschap: 'houweel', niveau: 2, dicht: false, glas: true });
recept(['III', 'III'], { I: 257 }, tralie, 8);

// ---------- Overige bouwblokken ----------
const ijs = nieuwBlok('ijs', { tex: ['ijs'], hard: 0.5, gereedschap: 'houweel' });
const pakijs = nieuwBlok('pakijs', { tex: ['pakijs'], hard: 0.8, gereedschap: 'houweel' });
const sneeuwblok = nieuwBlok('sneeuwblok', { tex: ['sneeuw'], hard: 0.3, gereedschap: 'schep' });
const hooiblok = nieuwBlok('hooiblok', { tex: ['hooiTop', 'hooiZij', 'hooiTop'], hard: 0.5 });
const mos = nieuwBlok('mos', { tex: ['mos'], hard: 0.3, gereedschap: 'schep' });
const kolenblok = nieuwBlok('kolenblok', { tex: ['kolenblok'], hard: 4, gereedschap: 'houweel', niveau: 1 });
const roodZand = nieuwBlok('roodzand', { tex: ['roodzand'], hard: 0.5, gereedschap: 'schep', valt: true });
const zwavelblok = nieuwBlok('zwavelblok', { tex: ['zwavelblok'], hard: 1.5, gereedschap: 'houweel', niveau: 1 });
const boekenkast = nieuwBlok('boekenkast', { tex: ['plank', 'kastZij', 'plank'], hard: 1.5, gereedschap: 'bijl' });
recept(['GV'], { G: 16, V: verf('lichtblauw') }, ijs);
recept(['II', 'II'], { I: ijs }, pakijs);
recept(['WI'], { W: 31, I: ijs }, sneeuwblok, 2);
recept(['TTT', 'TTT', 'TTT'], { T: 267 }, hooiblok);
recept(['VA'], { V: N('varen'), A: 2 }, mos, 2);
recept(['KKK', 'KKK', 'KKK'], { K: 256 }, kolenblok);
recept(['B'], { B: kolenblok }, 256, 9);
recept(['ZV'], { Z: 6, V: verf('rood') }, roodZand, 2);
recept(['KV'], { K: 256, V: verf('geel') }, zwavelblok);
BRANDSTOF[kolenblok] = 80; BRANDSTOF[hooiblok] = 1;

// ---------- Papier, boeken en eten ----------
const papier = nieuwItem('papier'), boek = nieuwItem('boek');
recept(['RRR'], { R: N('riet') }, papier, 3);
recept(['P', 'P', 'P'], { P: papier }, boek);
recept(['HHH', 'BBB', 'HHH'], { H: 7, B: boek }, boekenkast);
const koekje = nieuwItem('koekje', { eten: 2 }), appelmoes = nieuwItem('appelmoes', { eten: 6 });
const broodje = nieuwItem('broodje', { eten: 10 }), vleesspies = nieuwItem('vleesspies', { eten: 7 });
recept(['TT'], { T: 267 }, koekje, 4);
recept(['AA', 'AA'], { A: 263 }, appelmoes, 2);
recept(['BV'], { B: 264, V: 262 }, broodje);
recept(['V', 'S'], { V: 262, S: 260 }, vleesspies);

const AANTAL_EXTRA = (volgBlok - 44) + (volgItem - 269) + 15;   // + 15 stuks gereedschap
// =============================================================
// 2. Alle plaatjes worden hier zelf getekend (16x16 pixels)
// =============================================================
const TEGEL = {};                       // naam -> nummer in de atlas
const atlas = document.createElement('canvas');
atlas.width = atlas.height = 256;
const actx = atlas.getContext('2d');
let tegelTeller = 0;

function toevalsReeks(zaad) {
  let a = zaad >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const tr = toevalsReeks(12345);

// f(x, y) geeft [r, g, b, a?] of null (doorzichtig)
function tegel(naam, f, ruis = 22) {
  const nr = tegelTeller++;
  TEGEL[naam] = nr;
  const ox = (nr % 16) * 16, oy = Math.floor(nr / 16) * 16;
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const k = f(x, y);
    if (!k) continue;
    const r = (tr() - 0.5) * ruis;
    actx.fillStyle = `rgba(${k[0] + r | 0},${k[1] + r | 0},${k[2] + r | 0},${k[3] === undefined ? 1 : k[3]})`;
    actx.fillRect(ox + x, oy + y, 1, 1);
  }
}

const GRASK = [96, 160, 58], AARDEK = [132, 95, 66], STEENK = [128, 128, 130];
const ertsPlek = (x, y) => [[3, 3], [11, 2], [7, 8], [2, 12], [12, 11], [8, 13]].some(([a, b]) => Math.abs(x - a) + Math.abs(y - b) < 2.2);
const erts = k => (x, y) => ertsPlek(x, y) ? k : STEENK;
const rand = (x, y) => x === 0 || y === 0 || x === 15 || y === 15;

tegel('grasTop', () => GRASK, 34);
tegel('grasZij', (x, y) => y < 3 + (x * 7 % 3) ? GRASK : AARDEK);
tegel('aarde', () => AARDEK, 30);
tegel('steen', (x, y) => (x * 3 + y * 5) % 17 === 0 ? [108, 108, 112] : STEENK, 16);
tegel('kei', (x, y) => ((x + (y >> 2) * 3) % 6 === 0 || (y + (x >> 3)) % 5 === 0) ? [80, 80, 82] : [138, 138, 138]);
tegel('stam', x => x % 4 === 0 ? [72, 52, 30] : [104, 78, 46]);
tegel('stamTop', (x, y) => Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5)) % 3 < 1 ? [118, 88, 50] : [172, 136, 82], 12);
tegel('blad', () => tr() < 0.22 ? null : tr() < 0.3 ? [36, 90, 28] : [58, 126, 42], 30);
tegel('zand', () => [219, 206, 156], 18);
tegel('plank', (x, y) => (y % 4 === 0 || (x === (y < 8 ? 4 : 11))) ? [112, 82, 46] : [176, 139, 86], 14);
tegel('water', (x, y) => [52, 104 + ((x + y * 2) % 7 === 0 ? 30 : 0), 214, 0.68], 10);
tegel('bodem', () => tr() < 0.5 ? [45, 45, 48] : [100, 100, 104], 40);
tegel('grind', () => tr() < 0.4 ? [105, 98, 96] : [145, 138, 134], 40);
tegel('kolenerts', erts([42, 42, 44]));
tegel('ijzererts', erts([206, 160, 128]));
tegel('gouderts', erts([240, 208, 60]));
tegel('diamanterts', erts([90, 224, 218]));
tegel('glas', (x, y) => rand(x, y) ? [200, 232, 240] : (x - y === 2 || x - y === 3) && x < 10 ? [235, 250, 255] : null, 6);
tegel('bankTop', (x, y) => rand(x, y) ? [90, 62, 34] : (x === 5 || x === 10 || y === 5 || y === 10) ? [125, 92, 52] : [185, 146, 90], 10);
tegel('bankZij', (x, y) => y < 3 ? [90, 62, 34] : (x > 2 && x < 7 && y > 5 && y < 12) ? [120, 120, 125] : (x > 9 && x < 12 && y > 4 && y < 13) ? [100, 70, 40] : [176, 139, 86], 12);
tegel('ovenZij', (x, y) => (x > 3 && x < 12 && y > 8 && y < 14) ? [30, 28, 28] : (x > 3 && x < 12 && y > 2 && y < 6) ? [75, 75, 78] : [132, 132, 134]);
tegel('kistTop', (x, y) => rand(x, y) ? [74, 50, 24] : [158, 112, 52], 14);
tegel('kistZij', (x, y) => rand(x, y) || y === 6 ? [74, 50, 24] : (x > 6 && x < 9 && y > 4 && y < 10) ? [196, 196, 200] : [162, 116, 54], 14);
tegel('fakkel', (x, y) => (x === 7 || x === 8) ? (y > 7 ? [128, 94, 52] : y > 5 ? [255, 240, 120] : y > 3 ? [255, 160, 40] : null) : null, 8);
tegel('sneeuw', () => [238, 244, 250], 10);
tegel('sneeuwZij', (x, y) => y < 4 + (x * 5 % 3) ? [238, 244, 250] : AARDEK);
tegel('cactus', (x, y) => x === 0 || x === 15 ? null : x % 4 === 2 ? (y % 4 === 1 ? [220, 230, 170] : [58, 112, 48]) : [82, 142, 62], 12);
tegel('cactusTop', (x, y) => rand(x, y) ? [58, 112, 48] : [110, 165, 80], 12);
tegel('bloem', (x, y) => {
  if (Math.hypot(x - 7.5, y - 5) < 1.5) return [250, 220, 60];
  if (Math.hypot(x - 7.5, y - 5) < 3.6) return [214, 60, 80];
  if (x === 7 && y > 8) return [60, 130, 44];
  if (y === 12 && x > 7 && x < 11) return [60, 130, 44];
  return null;
}, 14);
tegel('hooggras', (x, y) => (x % 3 !== 1 && y > 3 + ((x * 7) % 9)) ? [88, 150, 52] : null, 30);
tegel('zaailing', (x, y) => (x > 6 && x < 9 && y > 9) ? [100, 74, 40] : Math.hypot(x - 7.5, y - 7) < 4.5 && tr() < 0.75 ? [62, 134, 44] : null);
tegel('berk', (x, y) => ((x * 5 + y * 3) % 13 < 2 && y % 3 === 0) ? [50, 50, 46] : [214, 214, 204], 14);
tegel('spar', x => x % 3 === 0 ? [46, 32, 18] : [74, 52, 30]);
tegel('lava', (x, y) => ((x + y) % 7 < 2 || (x * y) % 11 === 0) ? [255, 190, 40] : [214, 80, 20], 26);
tegel('obsidiaan', (x, y) => (x * 7 + y * 11) % 19 === 0 ? [90, 60, 130] : [26, 18, 40], 14);
tegel('stenen', (x, y) => (y % 8 === 0 || x === (y < 8 ? 0 : 8)) ? [86, 86, 90] : [136, 136, 140], 14);
tegel('wol', (x, y) => [232, 232, 228], 22);
tegel('lantaarn', (x, y) => rand(x, y) || x === 7 || y === 7 ? [150, 100, 50] : [255, 226, 130], 20);
tegel('ijzerblok', (x, y) => rand(x, y) ? [170, 170, 176] : [226, 226, 230], 8);
tegel('goudblok', (x, y) => rand(x, y) ? [200, 160, 30] : [250, 218, 70], 12);
tegel('diamantblok', (x, y) => rand(x, y) ? [50, 170, 168] : [116, 232, 226], 14);
tegel('akker', x => x % 4 < 2 ? [92, 62, 40] : [116, 80, 52], 18);
for (let s = 0; s < 3; s++) {
  tegel('tarwe' + s, (x, y) => {
    const top = [11, 7, 2][s];
    if (x % 3 !== 0 || y < top + (x % 2)) return null;
    return s === 2 ? [212, 180, 66] : [96, 158, 54];
  }, 20);
}
tegel('bedTop', (x, y) => y < 5 ? [232, 232, 228] : [178, 40, 48], 10);
tegel('bedZij', (x, y) => y < 9 ? null : y < 13 ? [178, 40, 48] : [150, 112, 66], 8);
tegel('baksteen', (x, y) => (y % 4 === 3 || x % 8 === ((y >> 2) % 2 ? 3 : 7)) ? [196, 186, 172] : [158, 80, 62], 18);
tegel('zandsteen', (x, y) => y % 5 === 4 ? [186, 170, 122] : [216, 202, 152], 12);
tegel('tnt', (x, y) => y > 5 && y < 10 ? (x % 4 === 1 ? [40, 40, 40] : [232, 228, 210]) : x % 4 === 0 ? [150, 30, 26] : [204, 48, 38], 8);
tegel('tntTop', (x, y) => Math.hypot(x % 8 - 3.5, y % 8 - 3.5) < 2 ? [60, 40, 36] : [190, 110, 90], 8);
// scheuren bij het hakken
for (let s = 0; s < 5; s++) {
  const r = toevalsReeks(99), punten = new Set();
  for (let t = 0; t < (s + 1) * 2; t++) {
    let x = 8, y = 8;
    for (let i = 0; i < 4 + s * 2; i++) {
      punten.add(x + ',' + y);
      x = Math.max(0, Math.min(15, x + Math.floor(r() * 3) - 1));
      y = Math.max(0, Math.min(15, y + Math.floor(r() * 3) - 1));
    }
  }
  tegel('scheur' + s, (x, y) => punten.has(x + ',' + y) ? [20, 20, 20, 0.8] : null, 0);
}

// ---------- Pictogrammen voor de inventaris ----------
const iconen = {};

function tegelPlaatje(g, naam, x, y, b, h) {
  const nr = TEGEL[naam];
  g.drawImage(atlas, (nr % 16) * 16, Math.floor(nr / 16) * 16, 16, 16, x, y, b, h);
}

function pixels(g, rijen, kleuren) {
  rijen.forEach((rij, y) => [...rij].forEach((t, x) => {
    if (kleuren[t]) { g.fillStyle = kleuren[t]; g.fillRect(x * 4, y * 4, 4, 4); }
  }));
}

const ITEMPLAATJES = {
  256: [['........', '..aab...', '.abaaa..', '.aaabaa.', '..abaaa.', '...aab..', '........', '........'], { a: '#26262a', b: '#55555c' }],
  257: [['........', '........', '...aaaa.', '..abbba.', '.abbba..', '.aaaa...', '........', '........'], { a: '#9a9aa2', b: '#ececf2' }],
  258: [['........', '........', '...aaaa.', '..abbba.', '.abbba..', '.aaaa...', '........', '........'], { a: '#c8901c', b: '#ffe06a' }],
  259: [['........', '..aaaa..', '.abbbca.', '.abbcca.', '..acca..', '...aa...', '........', '........'], { a: '#1f8f8a', b: '#c4fbf6', c: '#4fd8d0' }],
  260: [['......a.', '.....ab.', '....ab..', '...ab...', '..ab....', '.ab.....', 'ab......', '........'], { a: '#9c7440', b: '#5e421f' }],
  261: [['........', '...aaa..', '..abbba.', '.abbcba.', '.abbbba.', '..aaaaw.', '......ww', '........'], { a: '#b0404a', b: '#e8808a', c: '#f6c8cc', w: '#eee8da' }],
  262: [['........', '...aaa..', '..abbba.', '.abbcba.', '.abbbba.', '..aaaaw.', '......ww', '........'], { a: '#5e3416', b: '#a8662e', c: '#d49656', w: '#eee8da' }],
  263: [['....g...', '...b....', '.aa.aa..', 'aaaaaaa.', 'acaaaaa.', 'aaaaaaa.', '.aaaaa..', '..a.a...'], { a: '#cc2e2a', b: '#6a4520', g: '#4c9a34', c: '#f4a09a' }],
  264: [['........', '........', '..aaaa..', '.abbbba.', 'abcbcbba', 'abbbbbba', '.aaaaaa.', '........'], { a: '#8a5a22', b: '#cf9a48', c: '#ecc880' }],
  265: [['........', '........', '..aaaaa.', '.abbbba.', '.abbbba.', '.aaaaa..', '........', '........'], { a: '#8a4a38', b: '#c07a60' }],
  266: [['........', '..a.....', '......a.', '...a....', '.....a..', '.a......', '....a...', '........'], { a: '#5e9a2e' }],
  267: [['..a..a..', '.aaaaaa.', '..a..a..', '.aaaaaa.', '..b..b..', '...bb...', '...bb...', '..b..b..'], { a: '#e0bc48', b: '#a8862c' }],
  268: [['........', '...a....', '..aba...', '.abaab..', '.aaabaa.', 'abaaaaba', '........', '........'], { a: '#4a4a4e', b: '#82828a' }]
};

function tekenGereedschap(g, it) {
  const stok = '#7a5628', m = it.kleur;
  const p = (x, y, k) => { g.fillStyle = k; g.fillRect(x * 2, y * 2, 2, 2); };
  const lijn = (x, y, dx, dy, n, k) => { for (let i = 0; i < n; i++) { p(x + dx * i, y + dy * i, k); p(x + dx * i + 1, y + dy * i, k); } };
  lijn(2, 13, 1, -1, it.gereedschap === 'zwaard' ? 4 : 10, stok);
  if (it.gereedschap === 'houweel') { lijn(3, 3, 1, 0, 8, m); lijn(10, 4, 1, 1, 3, m); lijn(13, 6, 0, 1, 5, m); }
  if (it.gereedschap === 'bijl') { for (let y = 2; y < 8; y++) lijn(6 + (y > 5 ? 1 : 0), y, 1, 0, 5, m); }
  if (it.gereedschap === 'schep') { for (let y = 1; y < 6; y++) lijn(10, y, 1, 0, y === 1 || y === 5 ? 2 : 4, m); }
  if (it.gereedschap === 'schoffel') { lijn(6, 3, 1, 0, 7, m); lijn(6, 4, 1, 0, 3, m); }
  if (it.gereedschap === 'zwaard') { lijn(6, 9, 1, -1, 8, m); lijn(7, 9, 1, -1, 7, m); lijn(3, 8, 1, 1, 6, '#4a3418'); }
}

// Geeft een plaatje (dataURL) voor een voorwerp
function icoon(id) {
  if (iconen[id]) return iconen[id];
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  const it = ITEMS[id], b = BLOKKEN[id];
  if (b && (b.vorm === 'kruis' || b.vorm === 'fakkel')) {
    tegelPlaatje(g, b.tex[0], 0, 0, 32, 32);
  } else if (b) {
    // schuin aanzicht: boven, links, rechts
    const top = b.tex[0], zij = b.tex[1] || b.tex[0];
    const vlak = (naam, a, bb, cc, d, e, f, schaduw) => {
      g.setTransform(a, bb, cc, d, e, f);
      tegelPlaatje(g, naam, 0, 0, 16, 16);
      if (schaduw) {
        g.globalCompositeOperation = 'source-atop';
        g.fillStyle = `rgba(0,0,0,${schaduw})`;
        g.fillRect(0, 0, 16, 16);
        g.globalCompositeOperation = 'source-over';
      }
    };
    vlak(zij, 14 / 16, 7 / 16, 0, 15 / 16, 2, 9, 0.2);
    vlak(zij, 14 / 16, -7 / 16, 0, 15 / 16, 16, 16, 0.4);
    vlak(top, 14 / 16, 7 / 16, -14 / 16, 7 / 16, 16, 2, 0);
  } else if (it.gereedschap) {
    tekenGereedschap(g, it);
  } else {
    pixels(g, ...ITEMPLAATJES[id]);
  }
  return (iconen[id] = c.toDataURL());
}
// =============================================================
// 2x. Plaatjes voor de extra blokken en voorwerpen (zelf getekend, 16x16)
// =============================================================
const tint = (k, d) => k.map(v => Math.max(0, Math.min(255, v + d)));
const meng2 = (a, b, t) => a.map((v, i) => Math.round(v * (1 - t) + b[i] * t));
const rasterPunt = (x, y, b) => (x % b === 2 || x % b === 5) && (y % b === 2 || y % b === 5);

// ---------- Steensoorten ----------
tegel('marmer', (x, y) => ((x * 2 + y * 3) % 11 === 0 || (x * 3 - y * 2 + 40) % 17 === 0) ? [168, 170, 180] : [232, 232, 236], 8);
tegel('marmerGep', (x, y) => rand(x, y) ? [196, 198, 206] : [238, 238, 242], 8);
tegel('graniet', () => tr() < 0.18 ? [92, 60, 56] : tr() < 0.4 ? [198, 130, 112] : [168, 104, 88], 14);
tegel('granietGep', (x, y) => rand(x, y) ? [118, 70, 60] : [176, 108, 92], 12);
tegel('basaltTop', (x, y) => rand(x, y) ? [40, 40, 44] : [70, 70, 76], 10);
tegel('basalt', x => x % 4 === 0 ? [34, 34, 38] : [58, 58, 64], 10);
tegel('basaltGep', (x, y) => rand(x, y) ? [26, 26, 30] : [62, 62, 68], 8);
tegel('leisteen', (x, y) => y % 3 === 0 ? [64, 76, 96] : [88, 102, 124], 12);
tegel('leisteenStenen', (x, y) => (y % 8 === 0 || x === (y < 8 ? 0 : 8)) ? [58, 68, 88] : [92, 106, 128], 12);
tegel('kalksteen', () => tr() < 0.2 ? [200, 192, 170] : [226, 220, 200], 12);
tegel('mosStenen', (x, y) => ((x * 5 + y * 7) % 9 < 3) ? [70, 120, 56]
  : (y % 8 === 0 || x === (y < 8 ? 0 : 8)) ? [86, 86, 90] : [136, 136, 140], 14);

// ---------- Dakpannen en tegels ----------
const dakKl = { rood: [176, 64, 50], blauw: [56, 86, 160], groen: [64, 130, 70], grijs: [110, 112, 120] };
for (const [k, c] of Object.entries(dakKl)) {
  tegel('dakpan_' + k, (x, y) => {
    const xx = (x + ((y >> 2) % 2) * 4) % 8;
    return (y % 4 === 3 || xx === 0) ? tint(c, -50) : y % 4 === 0 ? tint(c, 16) : c;
  }, 14);
}
const tegelKl = { wit: [238, 238, 236], zwart: [34, 34, 38], blauw: [60, 110, 190], geel: [238, 204, 70] };
for (const [k, c] of Object.entries(tegelKl)) {
  tegel('tegel_' + k, (x, y) => (x % 8 === 0 || y % 8 === 0) ? tint(c, -40) : c, 6);
}
tegel('klei', () => [160, 166, 176], 14);
tegel('gebakkenKlei', (x, y) => (y % 5 === 4) ? [166, 98, 74] : [190, 116, 88], 12);

// ---------- Doek, glas, planken en beton ----------
for (const [k, c] of Object.entries(KLEUREN)) {
  if (k !== 'wit') tegel('doek_' + k, (x, y) => (x + y) % 2 === 0 ? c : tint(c, -12), 10);
  tegel('beton_' + k, () => c, 6);
}
for (const k of ['rood', 'blauw', 'groen', 'geel', 'paars', 'roze', 'zwart', 'wit']) {
  const c = KLEUREN[k];
  // alleen heel of doorzichtig: een rand, strepen en stipjes
  tegel('glas_' + k, (x, y) => rand(x, y) ? c : (x + y) % 3 === 0 ? tint(c, 24) : null, 6);
}
const hout = [176, 139, 86];
tegel('berkenplank', (x, y) => (y % 4 === 0 || x === (y < 8 ? 4 : 11)) ? [180, 158, 112] : [222, 200, 150], 12);
tegel('sparrenplank', (x, y) => (y % 4 === 0 || x === (y < 8 ? 4 : 11)) ? [80, 58, 36] : [112, 84, 56], 12);
for (const k of ['rood', 'zwart', 'geel', 'wit', 'blauw', 'groen']) {
  const c = meng2(KLEUREN[k], hout, 0.3);
  tegel('plank_' + k, (x, y) => (y % 4 === 0 || x === (y < 8 ? 4 : 11)) ? tint(c, -44) : c, 12);
}

// ---------- Ertsen en metalen ----------
tegel('kopererts', erts([198, 112, 72]));
tegel('zilvererts', erts([224, 230, 242]));
tegel('robijnerts', erts([230, 50, 90]));
tegel('saffiererts', erts([70, 120, 235]));
tegel('topaaserts', erts([255, 170, 60]));
const blokKl = {
  koperblok: [[150, 80, 50], [214, 128, 84]], zilverblok: [[150, 156, 170], [226, 232, 244]],
  robijnblok: [[150, 20, 50], [236, 60, 96]], saffierblok: [[30, 60, 160], [80, 130, 240]],
  topaasblok: [[190, 110, 30], [255, 176, 70]]
};
for (const [naam, [rd, mid]] of Object.entries(blokKl)) tegel(naam, (x, y) => rand(x, y) ? rd : mid, 12);
const plaatTegel = (naam, rd, mid, nagel) => tegel(naam, (x, y) => rand(x, y) ? rd : rasterPunt(x, y, 8) ? nagel : mid, 8);
plaatTegel('ijzerplaat', [120, 120, 126], [168, 170, 176], [96, 96, 102]);
plaatTegel('koperplaat', [140, 76, 48], [200, 120, 80], [120, 62, 40]);
plaatTegel('zilverplaat', [140, 146, 160], [214, 220, 232], [120, 126, 140]);
plaatTegel('patina_plaat', [40, 100, 88], [72, 164, 142], [52, 124, 108]);
plaatTegel('zwarte_metaalplaat', [20, 20, 24], [52, 52, 58], [36, 36, 42]);
tegel('tralie', (x, y) => (x % 4 === 0 || y % 4 === 0) ? [100, 100, 106] : null, 10);

// ---------- Lichtblokken ----------
tegel('gloeisteen', (x, y) => ((x * 5 + y * 3) % 7 < 2) ? [255, 250, 190] : [250, 208, 90], 12);
const lamp = (naam, rd, licht, donker) => tegel(naam, (x, y) => rand(x, y) ? [60, 60, 66]
  : Math.hypot(x - 7.5, y - 7.5) < 5.5 ? licht : donker, 10);
lamp('robijnlamp', 0, [255, 110, 130], [200, 40, 70]);
lamp('saffierlamp', 0, [140, 190, 255], [40, 90, 210]);
lamp('topaaslamp', 0, [255, 232, 130], [230, 170, 40]);

// ---------- Overige bouwblokken ----------
tegel('ijs', (x, y) => (x + y) % 9 < 2 ? [210, 232, 250] : [150, 200, 240], 10);
tegel('pakijs', (x, y) => (x * 2 + y) % 11 < 2 ? [150, 190, 240] : [110, 160, 230], 10);
tegel('hooiTop', (x, y) => Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5)) % 3 < 1 ? [190, 150, 50] : [232, 196, 84], 12);
tegel('hooiZij', (x, y) => (y === 4 || y === 11) ? [150, 100, 40] : x % 3 === 0 ? [210, 170, 60] : [232, 196, 84], 12);
tegel('mos', () => tr() < 0.3 ? [50, 104, 40] : [66, 126, 52], 20);
tegel('kolenblok', () => tr() < 0.25 ? [60, 60, 66] : [34, 34, 38], 16);
tegel('roodzand', () => [196, 110, 64], 18);
tegel('zwavelblok', () => tr() < 0.2 ? [240, 150, 50] : [236, 216, 64], 16);
const boekKl = [[190, 50, 50], [50, 90, 180], [60, 140, 70], [220, 190, 70], [130, 70, 160]];
tegel('kastZij', (x, y) => (y < 2 || y > 13 || y === 7 || y === 8) ? [112, 82, 46]
  : boekKl[((x >> 1) + (y > 8 ? 2 : 0)) % boekKl.length], 14);

// ---------- Planten (doorzichtig, 16x16) ----------
const GROEN = [60, 130, 44];
const stengel = (x, y, van) => (x === 7 && y >= van) ? GROEN : null;
const bloemVan = (r1, k1, r2, k2, y0 = 5) => (x, y) => {
  const d = Math.hypot(x - 7.5, y - y0);
  if (d < r1) return k1;
  if (d < r2) return k2;
  if (y === 12 && x > 7 && x < 11) return GROEN;
  return stengel(x, y, y0 + 2);
};
tegel('roos', bloemVan(1.4, [250, 210, 120], 3.6, [200, 30, 50]), 14);
tegel('zonnebloem', bloemVan(2, [110, 70, 30], 4.6, [250, 210, 40], 4), 14);
tegel('madelief', bloemVan(1.2, [250, 210, 60], 3, [244, 244, 240], 7), 12);
tegel('korenbloem', (x, y) => {
  const dx = Math.abs(x - 7.5), dy = Math.abs(y - 5);
  if (dx + dy < 1.6) return [40, 40, 90];
  if (dx + dy < 4.2 && (dx < 1.2 || dy < 1.2 || dx + dy > 3.2)) return [60, 100, 220];
  return stengel(x, y, 7);
}, 14);
tegel('lavendel', (x, y) => {
  if (x === 7 && y > 9) return GROEN;
  if (y >= 1 && y <= 9 && x >= 6 && x <= 9 && (x + y) % 2 === 0 && !(y === 1 && x !== 7)) return [140, 90, 200];
  return null;
}, 16);
tegel('varen', (x, y) => {
  if (y < 2) return null;
  const breedte = (15 - y) / 2.1;
  return Math.abs(x - 7.5) < breedte && (x + y) % 2 === 0 ? [56, 128, 46] : x === 7 && y > 7 ? [40, 96, 36] : null;
}, 18);
tegel('riet', (x, y) => {
  if ([3, 7, 11].includes(x)) return y < 3 ? [130, 90, 50] : [110, 160, 70];
  if ([4, 8, 12].includes(x) && y > 5) return [90, 140, 60];
  return null;
}, 14);
tegel('klaver', (x, y) => {
  const blad = [[4, 11], [8, 10], [11, 12], [6, 13]].some(([a, b]) => Math.hypot(x - a, y - b) < 2.4);
  return blad ? [70, 156, 70] : null;
}, 16);
tegel('distel', (x, y) => {
  if (Math.hypot(x - 7.5, y - 4) < 2.6 && y < 6) return [150, 80, 190];
  if (y < 4 && (x + y) % 3 === 0 && Math.abs(x - 7.5) < 4.5) return [110, 160, 90];
  if (x === 7 && y >= 6) return GROEN;
  if ((y === 9 || y === 11) && Math.abs(x - 7.5) < 3) return [96, 150, 70];
  return null;
}, 16);

// ---------- Pictogrammen voor de nieuwe voorwerpen (8x8 blokjes van 4 pixels) ----------
const STAAF = ['........', '........', '...aaaa.', '..abbba.', '.abbba..', '.aaaa...', '........', '........'];
const STEEN = ['........', '..aaaa..', '.abbbca.', '.abbcca.', '..acca..', '...aa...', '........', '........'];
const POT = ['...dd...', '..dddd..', '.abbbba.', '.abccba.', '.abccba.', '.abbbba.', '..aaaa..', '........'];
const metaalIcoon = { 'koperstaaf': ['#7a3c20', '#e8905c'], 'zilverstaaf': ['#8a909c', '#f2f4fa'] };
for (const [naam, [a, b]] of Object.entries(metaalIcoon)) ITEMPLAATJES[N(naam)] = [STAAF, { a, b }];
ITEMPLAATJES[N('robijn')] = [STEEN, { a: '#7a1030', b: '#ff7a96', c: '#e0345a' }];
ITEMPLAATJES[N('saffier')] = [STEEN, { a: '#1a2f80', b: '#9cc0ff', c: '#3f6fe0' }];
ITEMPLAATJES[N('topaas')] = [STEEN, { a: '#9a5a10', b: '#ffe0a0', c: '#ffa63c' }];
const hex = k => '#' + k.map(v => v.toString(16).padStart(2, '0')).join('');
for (const [k, c] of Object.entries(KLEUREN)) {
  ITEMPLAATJES[N('verf_' + k)] = [POT, { a: hex(tint(c, -70)), b: hex(c), c: hex(tint(c, 50)), d: '#8a8a92' }];
}
ITEMPLAATJES[N('papier')] = [['........', '.aaaaaa.', '.abbbba.', '.acccca.', '.abbbba.', '.acccca.', '.aaaaaa.', '........'], { a: '#b8b0a0', b: '#f4f0e4', c: '#c8c0b0' }];
ITEMPLAATJES[N('boek')] = [['........', '.aaaaaa.', '.abbbca.', '.abbbca.', '.abbbca.', '.abbbca.', '.aaaaaa.', '........'], { a: '#3a2410', b: '#8a4a2a', c: '#f4ecd0' }];
ITEMPLAATJES[N('koekje')] = [['........', '..aaaa..', '.abbcba.', '.abbbba.', '.acbbba.', '.abbbba.', '..aaaa..', '........'], { a: '#8a5a28', b: '#d49a52', c: '#5e3414' }];
ITEMPLAATJES[N('appelmoes')] = [['........', '........', '.cccccc.', '.abbbba.', '.abbbba.', '..aaaa..', '........', '........'], { a: '#7a5028', b: '#e8c860', c: '#a87838' }];
ITEMPLAATJES[N('broodje')] = [['........', '..aaaa..', '.abbbba.', '.cddddc.', '.cdddc..', '.abbbba.', '..aaaa..', '........'], { a: '#8a5a22', b: '#cf9a48', c: '#4c9a34', d: '#b0404a' }];
ITEMPLAATJES[N('vleesspies')] = [['......a.', '....cca.', '...ccab.', '..cca...', '.ccab...', '.ab.....', 'ab......', '........'], { a: '#9c7440', b: '#5e421f', c: '#b0404a' }];
// =============================================================
// 3. Oneindige wereld: landschap, grotten, ertsen en bomen
// =============================================================
let zaad = 1;
const chunks = new Map();      // sleutel -> chunk
const bewerkt = new Map();     // sleutel -> Map(index, blok): alles wat de speler veranderde

const sleutel = (cx, cz) => cx + ',' + cz;
const idx = (x, y, z) => (y << 8) | (z << 4) | x;

function hash(x, y, z, s = 0) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 1103515245) ^ Math.imul((zaad + s) | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1540483477);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}
const zacht = t => t * t * (3 - 2 * t);
const meng = (a, b, t) => a + (b - a) * t;

function ruis2(x, z, s) {
  const xi = Math.floor(x), zi = Math.floor(z), u = zacht(x - xi), v = zacht(z - zi);
  return meng(meng(hash(xi, 0, zi, s), hash(xi + 1, 0, zi, s), u),
    meng(hash(xi, 0, zi + 1, s), hash(xi + 1, 0, zi + 1, s), u), v);
}
function ruis3(x, y, z, s) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const u = zacht(x - xi), v = zacht(y - yi), w = zacht(z - zi);
  const laag = k => meng(meng(hash(xi, yi + k, zi, s), hash(xi + 1, yi + k, zi, s), u),
    meng(hash(xi, yi + k, zi + 1, s), hash(xi + 1, yi + k, zi + 1, s), u), w);
  return meng(laag(0), laag(1), v);
}

// Hoogte en landschapstype van een kolom
function kolom(x, z) {
  const vast = ruis2(x / 220, z / 220, 1);
  const heuvel = ruis2(x / 48, z / 48, 2), detail = ruis2(x / 14, z / 14, 3);
  const berg = Math.max(0, ruis2(x / 140, z / 140, 4) - 0.56) / 0.44;
  const warmte = ruis2(x / 300, z / 300, 5), nat = ruis2(x / 180, z / 180, 6);
  let h = 22 + vast * 22 + (heuvel - 0.5) * 12 + (detail - 0.5) * 3 + berg * berg * 62;
  h = Math.max(6, Math.min(HOOGTE - 12, Math.floor(h)));
  let bioom = 'vlakte';
  if (h < ZEE - 1) bioom = 'zee';
  else if (h <= ZEE + 1) bioom = 'strand';
  else if (h > 58) bioom = 'bergen';
  else if (warmte > 0.62 && nat < 0.55) bioom = 'woestijn';
  else if (warmte < 0.34) bioom = 'sneeuw';
  else if (nat > 0.52) bioom = 'bos';
  return { h, bioom };
}

function isGrot(x, y, z, h) {
  if (y < 2 || y > h) return false;
  if (h <= ZEE + 2 && y > h - 7) return false;   // geen gaten onder water
  const a = ruis3(x / 22, y / 16, z / 22, 7) - 0.5;
  const b = ruis3(x / 22, y / 16, z / 22, 8) - 0.5;
  if (a * a + b * b < 0.0052) return true;                       // gangen
  return y < 22 && ruis3(x / 30, y / 18, z / 30, 9) > 0.76;      // holtes
}

const ERTSEN = [
  // blok, aantal aders per chunk, grootte, maximale hoogte
  [2, 6, 18, 60], [11, 5, 14, 60], [12, 16, 10, 70], [13, 12, 7, 46], [14, 3, 6, 24], [15, 2, 5, 15]
];

function genereer(cx, cz) {
  const d = new Uint8Array(CH * CH * HOOGTE);
  const x0 = cx * CH, z0 = cz * CH;
  for (let z = 0; z < CH; z++) for (let x = 0; x < CH; x++) {
    const wx = x0 + x, wz = z0 + z;
    const { h, bioom } = kolom(wx, wz);
    const zandig = bioom === 'woestijn' || bioom === 'strand';
    for (let y = 0; y <= h; y++) {
      let b = 3;
      if (y === 0 || (y < 3 && hash(wx, y, wz, 10) < 0.5)) b = 10;
      else if (y === h) {
        b = zandig ? 6 : bioom === 'zee' ? (hash(wx, 0, wz, 11) < 0.4 ? 11 : 6)
          : bioom === 'sneeuw' || h > 68 ? 21 : bioom === 'bergen' ? 3 : 1;
      } else if (y > h - 4) {
        b = zandig || bioom === 'zee' ? 6 : bioom === 'bergen' ? 3 : 2;
      }
      d[idx(x, y, z)] = b;
    }
    for (let y = h + 1; y <= ZEE; y++) d[idx(x, y, z)] = 8;
  }

  // ertsen
  const r = toevalsReeks(Math.floor(hash(cx, 1, cz, 12) * 4294967296));
  for (const [b, aders, grootte, maxY] of ERTSEN) {
    for (let a = 0; a < aders; a++) {
      let x = Math.floor(r() * 16), y = 2 + Math.floor(r() * maxY), z = Math.floor(r() * 16);
      for (let i = 0; i < grootte; i++) {
        if (x >= 0 && x < 16 && z >= 0 && z < 16 && y > 0 && y < HOOGTE && d[idx(x, y, z)] === 3) d[idx(x, y, z)] = b;
        const richting = Math.floor(r() * 3), stap = r() < 0.5 ? -1 : 1;
        if (richting === 0) x += stap; else if (richting === 1) y += stap; else z += stap;
      }
    }
  }

  // grotten, met lava op de bodem
  for (let z = 0; z < CH; z++) for (let x = 0; x < CH; x++) {
    const { h } = kolom(x0 + x, z0 + z);
    for (let y = 2; y <= h; y++) {
      if (isGrot(x0 + x, y, z0 + z, h)) d[idx(x, y, z)] = y <= 8 ? 28 : 0;
    }
  }

  // bomen en planten; ook van buiten de chunk, zodat kruinen doorlopen
  const zet = (wx, y, wz, b, alleenLucht) => {
    const x = wx - x0, z = wz - z0;
    if (x < 0 || x >= 16 || z < 0 || z >= 16 || y < 0 || y >= HOOGTE) return;
    const i = idx(x, y, z);
    if (!alleenLucht || d[i] === 0) d[i] = b;
  };
  for (let wz = z0 - 3; wz < z0 + 19; wz++) for (let wx = x0 - 3; wx < x0 + 19; wx++) {
    const kans = hash(wx, 2, wz, 13);
    if (kans > 0.075) continue;
    const { h, bioom } = kolom(wx, wz);
    if (h <= ZEE || isGrot(wx, h, wz, h)) continue;
    const boomkans = { bos: 0.04, vlakte: 0.0025, sneeuw: 0.012, bergen: 0.004 }[bioom] || 0;
    const hoogte = 4 + Math.floor(hash(wx, 3, wz, 14) * 3);
    if (kans < boomkans) {
      const soort = bioom === 'sneeuw' || bioom === 'bergen' ? 27 : hash(wx, 4, wz, 15) < 0.25 ? 26 : 4;
      for (const [dx, dy, dz, b] of boomBlokken(soort, hoogte)) zet(wx + dx, h + dy, wz + dz, b, b === 5);
      zet(wx, h, wz, 2);
    } else if (bioom === 'woestijn' && kans < 0.006) {
      for (let y = 1; y <= 1 + hoogte % 3; y++) zet(wx, h + y, wz, 22, true);
    } else if ((bioom === 'vlakte' || bioom === 'bos') && h < 58) {
      if (kans > 0.066) zet(wx, h + 1, wz, hash(wx, 5, wz, 16) < 0.4 ? 23 : WILDE_PLANTEN[Math.floor(hash(wx, 6, wz, 17) * WILDE_PLANTEN.length)], true);
      else if (kans > 0.042) zet(wx, h + 1, wz, 24, true);
    }
  }
  return d;
}

function boomBlokken(soort, hoogte) {
  const uit = [];
  if (soort === 27) {
    const top = hoogte + 2;
    for (let dy = 2; dy <= top; dy++) {
      const s = dy >= top - 1 ? 1 : (top - dy) % 2 === 0 ? 2 : 1;
      for (let dx = -s; dx <= s; dx++) for (let dz = -s; dz <= s; dz++) {
        if (Math.abs(dx) + Math.abs(dz) <= s + (s > 1 ? 1 : 0)) uit.push([dx, dy, dz, 5]);
      }
    }
    uit.push([0, top + 1, 0, 5]);
    for (let y = 1; y <= hoogte + 1; y++) uit.push([0, y, 0, soort]);
  } else {
    for (let dy = hoogte - 2; dy <= hoogte + 1; dy++) {
      const s = dy >= hoogte ? 1 : 2;
      for (let dx = -s; dx <= s; dx++) for (let dz = -s; dz <= s; dz++) {
        if (Math.abs(dx) === s && Math.abs(dz) === s && (dy > hoogte || (dx + dz + dy) % 2 === 0)) continue;
        uit.push([dx, dy, dz, 5]);
      }
    }
    for (let y = 1; y <= hoogte; y++) uit.push([0, y, 0, soort]);
  }
  return uit;
}

function krijgChunk(cx, cz) {
  const s = sleutel(cx, cz);
  let c = chunks.get(s);
  if (!c) {
    c = { cx, cz, data: genereer(cx, cz), licht: null, meshes: null, vuil: true };
    const m = bewerkt.get(s);
    if (m) for (const [i, b] of m) c.data[i] = b;
    chunks.set(s, c);
  }
  return c;
}

// Blok op wereldpositie. Niet geladen gebied telt als steen, zodat niets erdoorheen valt.
function krijg(x, y, z) {
  if (y < 0) return 10;
  if (y >= HOOGTE) return 0;
  const c = chunks.get(sleutel(x >> 4, z >> 4));
  return c ? c.data[idx(x & 15, y, z & 15)] : 3;
}

function zetRuw(x, y, z, b) {
  if (y < 0 || y >= HOOGTE) return false;
  const cx = x >> 4, cz = z >> 4, lx = x & 15, lz = z & 15, s = sleutel(cx, cz), i = idx(lx, y, lz);
  const c = krijgChunk(cx, cz);
  if (c.data[i] === b) return false;
  c.data[i] = b;
  let m = bewerkt.get(s);
  if (!m) bewerkt.set(s, (m = new Map()));
  m.set(i, b);
  // licht reikt ver: buren opnieuw opbouwen
  const direct = BLOKKEN[b].licht > 0;
  for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
    const n = chunks.get(sleutel(cx + dx, cz + dz));
    if (!n) continue;
    const raakt = (dx === 0 || (dx < 0 ? lx === 0 : lx === 15)) && (dz === 0 || (dz < 0 ? lz === 0 : lz === 15));
    if (raakt) n.vuil = 'nu';
    else if (!n.vuil) n.vuil = direct ? 'nu' : true;
  }
  return true;
}
// =============================================================
// 3x. Nieuwe ertsen en planten in de wereld
// =============================================================
// blok, aantal aders per chunk, grootte, maximale hoogte
ERTSEN.push([N('kopererts'), 10, 8, 56], [N('zilvererts'), 5, 6, 38],
  [N('robijnerts'), 2, 4, 20], [N('saffiererts'), 2, 4, 18], [N('topaaserts'), 3, 5, 30]);
// =============================================================
// 4. Licht berekenen en chunks omzetten naar 3D-modellen
// =============================================================
const P = 48, LAAG = P * P;
const pBlok = new Uint8Array(LAAG * HOOGTE);
const pZon = new Uint8Array(LAAG * HOOGTE);
const pLamp = new Uint8Array(LAAG * HOOGTE);
const rij = new Int32Array(LAAG * HOOGTE * 2);

function verspreid(licht, aantal, top) {
  let kop = 0, staart = aantal;
  const N = rij.length;
  while (kop !== staart) {
    const i = rij[kop]; kop = (kop + 1) % N;
    const v = licht[i];
    if (v <= 1) continue;
    const y = Math.floor(i / LAAG), r = i - y * LAAG, z = Math.floor(r / P), x = r - z * P;
    const probeer = (j) => {
      const b = BLOKKEN[pBlok[j]];
      if (b.dicht) return;
      const nv = v - 1 - b.demp;
      if (nv > licht[j]) { licht[j] = nv; rij[staart] = j; staart = (staart + 1) % N; }
    };
    if (x > 0) probeer(i - 1);
    if (x < P - 1) probeer(i + 1);
    if (z > 0) probeer(i - P);
    if (z < P - 1) probeer(i + P);
    if (y > 0) probeer(i - LAAG);
    if (y < top) probeer(i + LAAG);
  }
}

// Vult pBlok/pZon/pLamp met de chunk en zijn 8 buren; geeft de hoogste laag terug
function berekenLicht(cx, cz) {
  let top = 0;
  for (let dz = 0; dz < 3; dz++) for (let dx = 0; dx < 3; dx++) {
    const d = krijgChunk(cx + dx - 1, cz + dz - 1).data;
    let hoogste = d.length - 1;
    while (hoogste > 0 && d[hoogste] === 0) hoogste--;
    top = Math.max(top, hoogste >> 8);
    for (let y = 0; y < HOOGTE; y++) for (let z = 0; z < 16; z++) {
      pBlok.set(d.subarray(idx(0, y, z), idx(0, y, z) + 16), y * LAAG + (dz * 16 + z) * P + dx * 16);
    }
  }
  top = Math.min(HOOGTE - 1, top + 2);
  const einde = (top + 1) * LAAG;
  pZon.fill(0, 0, einde);
  pLamp.fill(0, 0, einde);

  // zonlicht: recht naar beneden
  for (let k = 0; k < LAAG; k++) {
    let v = 15;
    for (let y = top; y >= 0 && v > 0; y--) {
      const b = BLOKKEN[pBlok[y * LAAG + k]];
      if (b.dicht) break;
      v = Math.max(0, v - b.demp);
      pZon[y * LAAG + k] = v;
    }
  }
  // alleen cellen met een donkerdere buur hoeven te verspreiden
  let n = 0;
  for (let y = 0; y <= top; y++) for (let z = 1; z < P - 1; z++) for (let x = 1; x < P - 1; x++) {
    const i = y * LAAG + z * P + x, v = pZon[i];
    if (v > 1 && (pZon[i - 1] < v - 1 || pZon[i + 1] < v - 1 || pZon[i - P] < v - 1 || pZon[i + P] < v - 1)) rij[n++] = i;
  }
  verspreid(pZon, n, top);
  n = 0;
  for (let i = 0; i < einde; i++) {
    const l = BLOKKEN[pBlok[i]].licht;
    if (l) { pLamp[i] = l; rij[n++] = i; }
  }
  verspreid(pLamp, n, top);
  return top;
}

const HELDER = Array.from({ length: 16 }, (_, i) => Math.pow(0.82, 15 - i));
// richting, schaduw, 4 hoeken [x,y,z,u,v]
const KANTEN = [
  { r: [-1, 0, 0], s: 0.7, h: [[0, 1, 0, 0, 1], [0, 0, 0, 0, 0], [0, 1, 1, 1, 1], [0, 0, 1, 1, 0]] },
  { r: [1, 0, 0], s: 0.7, h: [[1, 1, 1, 0, 1], [1, 0, 1, 0, 0], [1, 1, 0, 1, 1], [1, 0, 0, 1, 0]] },
  { r: [0, -1, 0], s: 0.52, h: [[1, 0, 1, 1, 0], [0, 0, 1, 0, 0], [1, 0, 0, 1, 1], [0, 0, 0, 0, 1]] },
  { r: [0, 1, 0], s: 1, h: [[0, 1, 1, 1, 1], [1, 1, 1, 0, 1], [0, 1, 0, 1, 0], [1, 1, 0, 0, 0]] },
  { r: [0, 0, -1], s: 0.82, h: [[1, 0, 0, 0, 0], [0, 0, 0, 1, 0], [1, 1, 0, 0, 1], [0, 1, 0, 1, 1]] },
  { r: [0, 0, 1], s: 0.82, h: [[0, 0, 1, 0, 0], [1, 0, 1, 1, 0], [0, 1, 1, 0, 1], [1, 1, 1, 1, 1]] }
];

const uniforms = {
  atlasTex: { value: null }, dag: { value: 1 }, mist: { value: new THREE.Color(0x87ceeb) },
  mistVan: { value: 50 }, mistTot: { value: 90 }
};
const vertexShader = `
attribute vec2 licht;
varying vec2 vUv; varying vec2 vLicht; varying float vAfstand;
void main() {
  vUv = uv; vLicht = licht;
  vec4 p = modelViewMatrix * vec4(position, 1.0);
  vAfstand = length(p.xyz);
  gl_Position = projectionMatrix * p;
}`;
const fragmentShader = `
uniform sampler2D atlasTex; uniform float dag; uniform vec3 mist; uniform float mistVan; uniform float mistTot;
varying vec2 vUv; varying vec2 vLicht; varying float vAfstand;
void main() {
  vec4 t = texture2D(atlasTex, vUv);
  if (t.a < 0.1) discard;
  vec3 zon = vec3(vLicht.x * dag);
  vec3 lamp = vLicht.y * vec3(1.05, 0.92, 0.7);
  vec3 kleur = t.rgb * max(max(zon, lamp), vec3(0.035));
  gl_FragColor = vec4(mix(kleur, mist, smoothstep(mistVan, mistTot, vAfstand)), t.a);
}`;

let materiaal, waterMateriaal;
function maakMaterialen() {
  const tex = new THREE.CanvasTexture(atlas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  uniforms.atlasTex.value = tex;
  materiaal = new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader });
  waterMateriaal = new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true, depthWrite: false, side: THREE.DoubleSide });
}

function uvVan(naam, u, v) {
  const nr = TEGEL[naam];
  return [((nr % 16) + 0.002 + u * 0.996) / 16, 1 - (Math.floor(nr / 16) + 1 - 0.002 - v * 0.996) / 16];
}

const leegDeel = () => ({ pos: [], uv: [], licht: [], idx: [] });
function vierhoek(d, punten, uvs, lichten, draai) {
  const b = d.pos.length / 3;
  for (let k = 0; k < 4; k++) {
    d.pos.push(...punten[k]);
    d.uv.push(...uvs[k]);
    d.licht.push(...lichten[k]);
  }
  if (draai) d.idx.push(b, b + 1, b + 3, b, b + 3, b + 2);
  else d.idx.push(b, b + 1, b + 2, b + 2, b + 1, b + 3);
}

function maakMesh(d, mat, ox, oz) {
  if (!d.idx.length) return null;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(d.pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(d.uv, 2));
  geo.setAttribute('licht', new THREE.Float32BufferAttribute(d.licht, 2));
  geo.setIndex(d.idx);
  geo.computeBoundingSphere();
  const m = new THREE.Mesh(geo, mat);
  m.position.set(ox, 0, oz);
  return m;
}

function verwijderMeshes(c) {
  if (c.meshes) for (const m of c.meshes) { scene.remove(m); m.geometry.dispose(); }
  c.meshes = null;
}

function bouwChunk(c) {
  const top = berekenLicht(c.cx, c.cz);
  const vast = leegDeel(), nat = leegDeel();
  c.licht = new Uint8Array(CH * CH * HOOGTE);
  const pi = (x, y, z) => y * LAAG + (z + 16) * P + (x + 16);
  const kijk = (x, y, z) => y < 0 ? 10 : y > top ? 0 : pBlok[pi(x, y, z)];
  const zonOp = (x, y, z) => y > top ? 15 : y < 0 ? 0 : pZon[pi(x, y, z)];
  const lampOp = (x, y, z) => y > top || y < 0 ? 0 : pLamp[pi(x, y, z)];

  for (let y = 0; y < HOOGTE; y++) for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++) {
    c.licht[idx(x, y, z)] = (zonOp(x, y, z) << 4) | lampOp(x, y, z);
  }

  for (let y = 0; y <= top; y++) for (let z = 0; z < 16; z++) for (let x = 0; x < 16; x++) {
    const id = pBlok[pi(x, y, z)];
    if (!id) continue;
    const b = BLOKKEN[id];

    if (b.vorm === 'kruis' || b.vorm === 'fakkel') {
      const l = [HELDER[zonOp(x, y, z)], HELDER[Math.max(lampOp(x, y, z), b.licht)]];
      const uvs = [uvVan(b.tex[0], 0, 1), uvVan(b.tex[0], 0, 0), uvVan(b.tex[0], 1, 1), uvVan(b.tex[0], 1, 0)];
      const a = 0.12, e = 0.88;
      const vlakken = b.vorm === 'fakkel'
        ? [[0, 0.5, 1, 0.5], [0.5, 0, 0.5, 1]]
        : [[a, a, e, e], [a, e, e, a]];
      for (const [ax, az, bx, bz] of vlakken) {
        const p = [[x + ax, y + 1, z + az], [x + ax, y, z + az], [x + bx, y + 1, z + bz], [x + bx, y, z + bz]];
        vierhoek(vast, p, uvs, [l, l, l, l]);
        vierhoek(vast, [p[2], p[3], p[0], p[1]], uvs, [l, l, l, l]);
      }
      continue;
    }

    const vloeibaar = b.vorm === 'water';
    const bovenLeeg = vloeibaar && kijk(x, y + 1, z) !== id;
    for (let f = 0; f < 6; f++) {
      const k = KANTEN[f], [rx, ry, rz] = k.r;
      const nx = x + rx, ny = y + ry, nz = z + rz;
      const buurId = kijk(nx, ny, nz), buur = BLOKKEN[buurId];
      if (buur.dicht) continue;
      if (vloeibaar && buurId === id) continue;
      if ((id === 16 || b.glas) && buurId === id) continue;
      const naam = b.tex[f === 3 ? 0 : f === 2 ? (b.tex[2] ? 2 : 0) : (b.tex[1] ? 1 : 0)];
      const punten = [], uvs = [], lichten = [], helder = [];
      for (const [hx, hy, hz, u, v] of k.h) {
        let px = x + hx, py = y + hy, pz = z + hz;
        if (bovenLeeg && hy === 1) py -= 0.12;
        if (id === 40 && hy === 1) py -= 0.45;
        if (id === 22 && ry === 0) { px -= rx * 0.0625; pz -= rz * 0.0625; }
        punten.push([px, py, pz]);
        uvs.push(uvVan(naam, u, id === 40 && hy === 1 && ry === 0 ? 0.45 : v));

        // zachte belichting + schaduw in hoeken
        const d1 = [0, 0, 0], d2 = [0, 0, 0];
        const hoek = [hx, hy, hz];
        let as = 0;
        for (let q = 0; q < 3; q++) {
          if (k.r[q]) continue;
          (as++ === 0 ? d1 : d2)[q] = hoek[q] ? 1 : -1;
        }
        const s1 = BLOKKEN[kijk(nx + d1[0], ny + d1[1], nz + d1[2])].dicht;
        const s2 = BLOKKEN[kijk(nx + d2[0], ny + d2[1], nz + d2[2])].dicht;
        const s3 = BLOKKEN[kijk(nx + d1[0] + d2[0], ny + d1[1] + d2[1], nz + d1[2] + d2[2])].dicht;
        let zon = zonOp(nx, ny, nz), lamp = lampOp(nx, ny, nz), tel = 1;
        const neem = (dx, dy, dz) => { zon += zonOp(nx + dx, ny + dy, nz + dz); lamp += lampOp(nx + dx, ny + dy, nz + dz); tel++; };
        if (!s1) neem(...d1);
        if (!s2) neem(...d2);
        if (!s3 && (!s1 || !s2)) neem(d1[0] + d2[0], d1[1] + d2[1], d1[2] + d2[2]);
        const ao = vloeibaar || b.licht ? 1 : [0.5, 0.68, 0.84, 1][s1 && s2 ? 0 : 3 - (s1 + s2 + s3)];
        const L = [HELDER[Math.round(zon / tel)] * k.s * ao, b.licht ? 1 : HELDER[Math.round(lamp / tel)] * k.s * ao];
        if (L[1] <= HELDER[0]) L[1] = 0;
        lichten.push(L);
        helder.push(L[0] + L[1]);
      }
      vierhoek(id === 8 ? nat : vast, punten, uvs, lichten, helder[0] + helder[3] > helder[1] + helder[2]);
    }
  }

  verwijderMeshes(c);
  c.meshes = [maakMesh(vast, materiaal, c.cx * 16, c.cz * 16), maakMesh(nat, waterMateriaal, c.cx * 16, c.cz * 16)].filter(Boolean);
  c.meshes.forEach(m => scene.add(m));
  c.vuil = false;
}

// zonlicht en lamplicht (0-15) op een plek
function lichtOp(x, y, z) {
  x = Math.floor(x); y = Math.floor(y); z = Math.floor(z);
  if (y >= HOOGTE) return [15, 0];
  const c = chunks.get(sleutel(x >> 4, z >> 4));
  if (!c || !c.licht || y < 0) return [15, 0];
  const v = c.licht[idx(x & 15, y, z & 15)];
  return [v >> 4, v & 15];
}
// =============================================================
// 5. Natuurkunde, geluid, losse voorwerpen en wezens
// =============================================================
let audio = null, volume = 0.5;
function geluid(soort) {
  if (!volume) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const t = audio.currentTime;
    const uit = audio.createGain();
    uit.connect(audio.destination);
    const [type, freq, eind, duur, sterkte] = {
      hak: ['ruis', 900, 500, 0.08, 0.25], breek: ['ruis', 700, 200, 0.18, 0.5], plaats: ['ruis', 500, 300, 0.09, 0.4],
      stap: ['ruis', 400, 250, 0.06, 0.12], pak: ['sine', 600, 1100, 0.1, 0.25], au: ['square', 220, 90, 0.2, 0.25],
      klap: ['ruis', 1200, 300, 0.07, 0.4], eet: ['ruis', 1500, 700, 0.12, 0.3], knal: ['ruis', 300, 40, 0.9, 1],
      dier: ['triangle', 420, 300, 0.25, 0.2], schim: ['sawtooth', 110, 70, 0.4, 0.18], plons: ['ruis', 900, 200, 0.3, 0.3]
    }[soort];
    uit.gain.setValueAtTime(sterkte * volume, t);
    uit.gain.exponentialRampToValueAtTime(0.001, t + duur);
    if (type === 'ruis') {
      const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * duur), audio.sampleRate);
      const d = buffer.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const bron = audio.createBufferSource(), filter = audio.createBiquadFilter();
      bron.buffer = buffer;
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(freq, t);
      filter.frequency.exponentialRampToValueAtTime(eind, t + duur);
      bron.connect(filter);
      filter.connect(uit);
      bron.start(t);
    } else {
      const o = audio.createOscillator();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      o.frequency.exponentialRampToValueAtTime(eind, t + duur);
      o.connect(uit);
      o.start(t);
      o.stop(t + duur);
    }
  } catch (e) { /* geen geluid beschikbaar */ }
}

// ---------- Botsingen ----------
function raaktVast(x, y, z, straal, lengte) {
  for (let bx = Math.floor(x - straal); bx <= Math.floor(x + straal); bx++)
    for (let bz = Math.floor(z - straal); bz <= Math.floor(z + straal); bz++)
      for (let by = Math.floor(y); by <= Math.floor(y + lengte); by++) {
        const id = krijg(bx, by, bz);
        if (BLOKKEN[id].vast && !(id === 40 && y >= by + 0.55)) return true;
      }
  return false;
}

// Verplaatst e.pos met e.v, per as en in kleine stapjes
function verplaats(e, dt, sluip) {
  const p = e.pos;
  const stond = e.opGrond;
  e.opGrond = false;
  e.geblokkeerd = false;
  for (const as of ['y', 'x', 'z']) {
    const totaal = e.v[as] * dt;
    const stappen = Math.ceil(Math.abs(totaal) / 0.05);
    for (let i = 0; i < stappen; i++) {
      const oud = p[as];
      p[as] += totaal / stappen;
      if (raaktVast(p.x, p.y, p.z, e.straal, e.lengte)) {
        p[as] = oud;
        if (as === 'y') {
          if (totaal < 0) e.opGrond = true;
          e.v.y = 0;
        } else e.geblokkeerd = true;
        break;
      }
      // sluipen: niet van een rand lopen
      if (sluip && stond && as !== 'y' && !raaktVast(p.x, p.y - 0.1, p.z, e.straal, 0.05)) { p[as] = oud; break; }
    }
  }
}

const vloeistofOp = (x, y, z) => {
  const b = krijg(Math.floor(x), Math.floor(y), Math.floor(z));
  return b === 8 || b === 28 ? b : 0;
};

// ---------- Losse voorwerpen ----------
const drops = [];
const spriteCache = {};
function spriteMateriaal(id) {
  if (!spriteCache[id]) {
    const tex = new THREE.TextureLoader().load(icoon(id));
    tex.magFilter = THREE.NearestFilter;
    spriteCache[id] = new THREE.SpriteMaterial({ map: tex });
  }
  return spriteCache[id];
}

function laatVallen(id, aantal, x, y, z, slijt, snelheid) {
  if (!id || aantal <= 0) return;
  if (drops.length > 150) { const weg = drops.shift(); scene.remove(weg.beeld); }
  const beeld = new THREE.Sprite(spriteMateriaal(id));
  beeld.scale.set(0.35, 0.35, 0.35);
  scene.add(beeld);
  drops.push({
    stapel: { id, n: aantal, slijt }, beeld, straal: 0.12, lengte: 0.25, leeftijd: 0, wacht: snelheid ? 1.2 : 0.3,
    pos: new THREE.Vector3(x, y, z),
    v: snelheid || new THREE.Vector3((Math.random() - 0.5) * 2, 3, (Math.random() - 0.5) * 2)
  });
}

function werkDropsBij(dt) {
  for (let i = drops.length - 1; i >= 0; i--) {
    const d = drops[i];
    d.leeftijd += dt;
    d.wacht -= dt;
    if (!chunks.has(sleutel(Math.floor(d.pos.x) >> 4, Math.floor(d.pos.z) >> 4))) continue;
    d.v.y = Math.max(d.v.y - 20 * dt, -20);
    if (vloeistofOp(d.pos.x, d.pos.y, d.pos.z)) d.v.y = 1;
    const doel = speler.pos.clone().setY(speler.pos.y + 0.7);
    const afstand = d.pos.distanceTo(doel);
    const kanPakken = d.wacht <= 0 && !speler.dood && pastErin(d.stapel);
    if (kanPakken && afstand < 2) d.v.copy(doel.sub(d.pos).normalize().multiplyScalar(8));
    verplaats(d, dt);
    if (d.opGrond) { d.v.x *= 0.7; d.v.z *= 0.7; }
    d.beeld.position.set(d.pos.x, d.pos.y + 0.2 + Math.sin(d.leeftijd * 3) * 0.05, d.pos.z);
    if (kanPakken && afstand < 1.1) {
      const rest = geefStapel(d.stapel);
      if (rest < d.stapel.n) geluid('pak');
      d.stapel.n = rest;
    }
    if (d.stapel.n <= 0 || d.leeftijd > 300 || d.pos.y < -10) {
      scene.remove(d.beeld);
      drops.splice(i, 1);
    }
  }
}

// ---------- Wezens (eigen ontwerpen) ----------
// delen: [breedte, hoogte, diepte, x, y, z, kleur, been?]
const SOORT_WEZEN = {
  wolbol: {
    leven: 8, snelheid: 1.6, straal: 0.4, lengte: 1.0, vijand: false, drops: [[31, 1, 2], [261, 1, 2]],
    delen: [[0.8, 0.7, 0.9, 0, 0.65, 0, 0xeee9dc], [0.42, 0.4, 0.34, 0, 0.82, -0.56, 0x6f5b4e],
      [0.08, 0.08, 0.02, -0.1, 0.9, -0.74, 0x111111], [0.08, 0.08, 0.02, 0.1, 0.9, -0.74, 0x111111],
      [0.16, 0.32, 0.16, -0.24, 0.16, -0.26, 0x5a4a40, 1], [0.16, 0.32, 0.16, 0.24, 0.16, -0.26, 0x5a4a40, -1],
      [0.16, 0.32, 0.16, -0.24, 0.16, 0.26, 0x5a4a40, -1], [0.16, 0.32, 0.16, 0.24, 0.16, 0.26, 0x5a4a40, 1]]
  },
  knorhoen: {
    leven: 8, snelheid: 1.8, straal: 0.35, lengte: 0.85, vijand: false, drops: [[261, 1, 3]],
    delen: [[0.6, 0.55, 0.75, 0, 0.55, 0, 0xc98d3d], [0.4, 0.4, 0.4, 0, 0.88, -0.45, 0xd9a04c],
      [0.18, 0.1, 0.18, 0, 0.82, -0.72, 0xe8642c], [0.08, 0.08, 0.02, -0.1, 0.96, -0.66, 0x111111], [0.08, 0.08, 0.02, 0.1, 0.96, -0.66, 0x111111],
      [0.1, 0.3, 0.1, -0.17, 0.15, 0, 0x7a4a22, 1], [0.1, 0.3, 0.1, 0.17, 0.15, 0, 0x7a4a22, -1],
      [0.1, 0.35, 0.3, 0, 0.8, 0.42, 0x8e5a28]]
  },
  schim: {
    leven: 20, snelheid: 2.6, straal: 0.35, lengte: 1.7, vijand: true, schade: 3, brandt: true, drops: [[256, 0, 2]],
    delen: [[0.6, 0.85, 0.4, 0, 0.95, 0, 0x2c2540], [0.5, 0.42, 0.45, 0, 1.6, -0.05, 0x3a3055],
      [0.1, 0.06, 0.02, -0.12, 1.63, -0.29, 0x9dff6a], [0.1, 0.06, 0.02, 0.12, 1.63, -0.29, 0x9dff6a],
      [0.14, 0.9, 0.14, -0.4, 0.85, -0.1, 0x3a3055], [0.14, 0.9, 0.14, 0.4, 0.85, -0.1, 0x3a3055],
      [0.2, 0.55, 0.2, -0.17, 0.28, 0, 0x1d1830, 1], [0.2, 0.55, 0.2, 0.17, 0.28, 0, 0x1d1830, -1]]
  },
  ploffer: {
    leven: 14, snelheid: 2.1, straal: 0.4, lengte: 0.9, vijand: true, ontploft: true, drops: [[268, 1, 2]],
    delen: [[0.8, 0.7, 0.8, 0, 0.55, 0, 0xb0452c], [0.5, 0.2, 0.5, 0, 1.0, 0, 0xd86a38],
      [0.08, 0.2, 0.08, 0, 1.18, 0, 0xffd060], [0.14, 0.14, 0.02, -0.18, 0.66, -0.41, 0xfff2b0], [0.14, 0.14, 0.02, 0.18, 0.66, -0.41, 0xfff2b0],
      [0.18, 0.22, 0.24, -0.22, 0.11, 0, 0x5a2418, 1], [0.18, 0.22, 0.24, 0.22, 0.11, 0, 0x5a2418, -1]]
  }
};
const wezens = [];

function maakWezen(soort, x, y, z) {
  const s = SOORT_WEZEN[soort];
  const beeld = new THREE.Group(), delen = [];
  for (const [b, h, d, px, py, pz, kleur, been] of s.delen) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(b, h, d), new THREE.MeshBasicMaterial({ color: kleur }));
    // benen draaien om hun bovenkant
    if (been) { m.geometry.translate(0, -h / 2, 0); m.position.set(px, py + h / 2, pz); }
    else m.position.set(px, py, pz);
    beeld.add(m);
    delen.push({ m, kleur: new THREE.Color(kleur), been });
  }
  scene.add(beeld);
  wezens.push({
    soort, s, beeld, delen, leven: s.leven, pos: new THREE.Vector3(x, y, z), v: new THREE.Vector3(),
    straal: s.straal, lengte: s.lengte, hoek: Math.random() * 6.28, denk: 0, loopt: false, pijn: 0, vlucht: 0, stap: 0, lont: 0, klap: 0
  });
}

function verwijderWezen(i) {
  const w = wezens[i];
  scene.remove(w.beeld);
  for (const d of w.delen) { d.m.geometry.dispose(); d.m.material.dispose(); }
  wezens.splice(i, 1);
}

function raakWezen(w, schade, van) {
  if (w.pijn > 0.2) return false;
  w.leven -= schade;
  w.pijn = 0.45;
  w.vlucht = w.s.vijand ? 0 : 5;
  const weg = w.pos.clone().sub(van).setY(0).normalize();
  w.v.x = weg.x * 7; w.v.z = weg.z * 7; w.v.y = 5;
  geluid('klap');
  return true;
}

function werkWezensBij(dt) {
  for (let i = wezens.length - 1; i >= 0; i--) {
    const w = wezens[i], s = w.s;
    const ver = Math.hypot(w.pos.x - speler.pos.x, w.pos.z - speler.pos.z);
    if (ver > 96 || w.pos.y < -10) { verwijderWezen(i); continue; }
    if (!chunks.has(sleutel(Math.floor(w.pos.x) >> 4, Math.floor(w.pos.z) >> 4))) continue;

    w.pijn -= dt; w.denk -= dt; w.vlucht -= dt; w.klap -= dt;
    const [zon, lamp] = lichtOp(w.pos.x, w.pos.y + 0.5, w.pos.z);
    if (s.brandt && zon > 12 && daglicht() > 0.8 && !vloeistofOp(w.pos.x, w.pos.y, w.pos.z)) w.leven -= dt * 3;
    if (vloeistofOp(w.pos.x, w.pos.y + 0.2, w.pos.z) === 28) w.leven -= dt * 8;

    const jaagt = s.vijand && !speler.dood && !creatief() && ver < 18;
    if (jaagt) {
      w.hoek = Math.atan2(-(speler.pos.x - w.pos.x), -(speler.pos.z - w.pos.z));
      w.loopt = ver > 0.9;
    } else if (w.vlucht > 0) {
      w.hoek = Math.atan2(speler.pos.x - w.pos.x, speler.pos.z - w.pos.z);
      w.loopt = true;
    } else if (w.denk <= 0) {
      w.denk = 1.5 + Math.random() * 4;
      w.loopt = Math.random() < 0.55;
      w.hoek += (Math.random() - 0.5) * 3;
      if (ver < 12 && Math.random() < 0.08) geluid(s.vijand ? 'schim' : 'dier');
    }

    const tempo = w.loopt ? s.snelheid * (w.vlucht > 0 ? 1.8 : jaagt ? 1 : 0.6) : 0;
    const grip = w.pijn > 0.15 ? 0 : Math.min(1, dt * 10);
    w.v.x += (-Math.sin(w.hoek) * tempo - w.v.x) * grip;
    w.v.z += (-Math.cos(w.hoek) * tempo - w.v.z) * grip;
    const nat = vloeistofOp(w.pos.x, w.pos.y + 0.4, w.pos.z);
    w.v.y = Math.max(w.v.y - 28 * dt, nat ? -2 : -40);
    if (nat) w.v.y = Math.min(w.v.y + 40 * dt, 2);
    verplaats(w, dt);
    if (w.geblokkeerd && w.opGrond && w.loopt) w.v.y = 8.4;

    // aanvallen
    const dichtbij = ver < 1.4 && Math.abs(w.pos.y - speler.pos.y) < 1.5;
    if (jaagt && s.schade && dichtbij && w.klap <= 0) { w.klap = 1; doeSchade(s.schade, w.pos); }
    if (s.ontploft) {
      if (jaagt && ver < 2.5) w.lont += dt; else w.lont = Math.max(0, w.lont - dt);
      if (w.lont > 1.5) { const p = w.pos.clone(); verwijderWezen(i); ontplof(p.x, p.y + 0.5, p.z, 3); continue; }
    }

    if (w.leven <= 0) {
      for (const [id, min, max] of s.drops) {
        laatVallen(id, min + Math.floor(Math.random() * (max - min + 1)), w.pos.x, w.pos.y + 0.5, w.pos.z);
      }
      verwijderWezen(i);
      continue;
    }

    // tekenen
    w.beeld.position.copy(w.pos);
    w.beeld.rotation.y = w.hoek;
    w.stap += dt * tempo * 5;
    const helder = Math.max(HELDER[zon] * daglicht(), HELDER[lamp], 0.12);
    const knippert = w.lont > 0 && Math.floor(w.lont * 8) % 2 === 0;
    for (const d of w.delen) {
      d.m.material.color.copy(d.kleur).multiplyScalar(helder);
      if (w.pijn > 0.15) d.m.material.color.lerp(new THREE.Color(1, 0, 0), 0.6);
      if (knippert) d.m.material.color.lerp(new THREE.Color(1, 1, 1), 0.7);
      if (d.been) d.m.rotation.x = Math.sin(w.stap) * 0.6 * d.been * (tempo ? 1 : 0);
    }
  }
}

// Af en toe nieuwe wezens neerzetten
let spawnKlok = 0;
function spawnWezens(dt) {
  spawnKlok -= dt;
  if (spawnKlok > 0) return;
  spawnKlok = 1.5;
  const vijanden = wezens.filter(w => w.s.vijand).length, dieren = wezens.length - vijanden;
  for (let poging = 0; poging < 12; poging++) {
    const hoek = Math.random() * 6.28, afstand = 20 + Math.random() * 28;
    const x = Math.floor(speler.pos.x + Math.cos(hoek) * afstand), z = Math.floor(speler.pos.z + Math.sin(hoek) * afstand);
    const c = chunks.get(sleutel(x >> 4, z >> 4));
    if (!c || !c.licht) continue;
    // zoek van boven (of rond de speler, voor grotten) een plek om te staan
    let y = Math.random() < 0.5 ? HOOGTE - 3 : Math.min(HOOGTE - 3, Math.floor(speler.pos.y) + 8);
    while (y > 2 && !(BLOKKEN[krijg(x, y - 1, z)].vast && krijg(x, y, z) === 0 && krijg(x, y + 1, z) === 0)) y--;
    if (y <= 2) continue;
    const [zon, lamp] = lichtOp(x, y, z);
    const donker = Math.max(zon * daglicht(), lamp) < 6;
    if (donker && vijanden < (creatief() ? 0 : 8)) {
      maakWezen(Math.random() < 0.72 ? 'schim' : 'ploffer', x + 0.5, y, z + 0.5);
      return;
    }
    if (!donker && dieren < 10 && krijg(x, y - 1, z) === 1 && Math.random() < 0.5) {
      const soort = Math.random() < 0.5 ? 'wolbol' : 'knorhoen';
      for (let k = 0; k < 3; k++) maakWezen(soort, x + 0.5 + (k % 2) * 0.1, y, z + 0.5 + (k > 1 ? 0.1 : 0));
      return;
    }
  }
}

// ---------- Ontploffing ----------
const lonten = [];
function ontplof(x, y, z, kracht) {
  geluid('knal');
  const r = Math.ceil(kracht);
  for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) for (let dz = -r; dz <= r; dz++) {
    if (Math.hypot(dx, dy, dz) > kracht * (0.75 + Math.random() * 0.3)) continue;
    const bx = Math.floor(x) + dx, by = Math.floor(y) + dy, bz = Math.floor(z) + dz;
    const id = krijg(bx, by, bz);
    if (!id || id === 10 || id === 29 || id === 8 || id === 28) continue;
    if (id === 43) { zetRuw(bx, by, bz, 0); ontsteek(bx, by, bz, 0.2 + Math.random() * 0.5); continue; }
    verwijderBlok(bx, by, bz, Math.random() < 0.25);
  }
  const midden = new THREE.Vector3(x, y, z);
  const d = midden.distanceTo(speler.pos);
  if (d < kracht * 2) doeSchade(Math.ceil((1 - d / (kracht * 2)) * 18), midden);
  for (const w of wezens) {
    const dw = midden.distanceTo(w.pos);
    if (dw < kracht * 2) { w.pijn = 0; raakWezen(w, Math.ceil((1 - dw / (kracht * 2)) * 20), midden); }
  }
}

function ontsteek(x, y, z, tijd = 3) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.98, 0.98), new THREE.MeshBasicMaterial({ color: 0xcc3028 }));
  m.position.set(x + 0.5, y + 0.5, z + 0.5);
  scene.add(m);
  lonten.push({ x, y, z, tijd, m });
}
function werkLontenBij(dt) {
  for (let i = lonten.length - 1; i >= 0; i--) {
    const l = lonten[i];
    l.tijd -= dt;
    l.m.material.color.set(Math.floor(l.tijd * 6) % 2 ? 0xcc3028 : 0xffffff);
    if (l.tijd <= 0) {
      scene.remove(l.m);
      lonten.splice(i, 1);
      ontplof(l.x + 0.5, l.y + 0.5, l.z + 0.5, 3.5);
    }
  }
}
// =============================================================
// 6. Speler, inventaris, blokken veranderen, oven en kist
// =============================================================
const speler = {
  pos: new THREE.Vector3(), v: new THREE.Vector3(), straal: 0.3, lengte: 1.75, oog: 1.62,
  opGrond: false, geblokkeerd: false, leven: 20, honger: 20, uitputting: 0, lucht: 10, dood: false,
  vliegt: false, rent: false, sluipt: false, thuis: null, valVan: null, pijn: 0
};
let modus = 'overleven';
const creatief = () => modus === 'creatief';
const inventaris = new Array(36).fill(null);   // 0-8 = hotbar
let gekozen = 0;
const blokData = new Map();                    // "x,y,z" -> inhoud van oven of kist

const stapelMax = id => ITEMS[id].stapel;
const hand = () => inventaris[gekozen];

function pastErin(s) {
  return inventaris.some(v => !v || (v.id === s.id && v.n < stapelMax(s.id)));
}
// Stopt een stapel in de inventaris; geeft terug hoeveel er niet in paste
function geefStapel(s) {
  let n = s.n;
  const max = stapelMax(s.id);
  for (const v of inventaris) {
    if (n && v && v.id === s.id && v.n < max) { const bij = Math.min(n, max - v.n); v.n += bij; n -= bij; }
  }
  for (let i = 0; i < 36 && n; i++) {
    if (!inventaris[i]) { const bij = Math.min(n, max); inventaris[i] = { id: s.id, n: bij, slijt: s.slijt }; n -= bij; }
  }
  uiVuil = true;
  return n;
}
function gebruikUitHand(n = 1) {
  if (creatief()) return;
  const s = hand();
  s.n -= n;
  if (s.n <= 0) inventaris[gekozen] = null;
  uiVuil = true;
}
function slijtGereedschap() {
  const s = hand();
  if (creatief() || !s || !ITEMS[s.id].duur) return;
  s.slijt = (s.slijt || 0) + 1;
  if (s.slijt >= ITEMS[s.id].duur) { inventaris[gekozen] = null; geluid('breek'); }
  uiVuil = true;
}

// ---------- Schade en honger ----------
function doeSchade(n, van) {
  if (speler.dood || creatief() || n <= 0 || speler.pijn > 0) return;
  speler.leven = Math.max(0, speler.leven - n);
  speler.pijn = 0.5;
  speler.uitputting += 0.1;
  if (van) {
    const weg = speler.pos.clone().sub(van).setY(0).normalize();
    speler.duw = { x: weg.x * 8, z: weg.z * 8, tijd: 0.2 };
    speler.v.y = 5;
  }
  geluid('au');
  flits();
  if (speler.leven <= 0) sterf();
}

function sterf() {
  sluitScherm();   // eerst: ook wat aan de muis hangt moet mee vallen
  speler.dood = true;
  const p = speler.pos;
  for (let i = 0; i < 36; i++) {
    const s = inventaris[i];
    if (s) laatVallen(s.id, s.n, p.x, p.y + 1, p.z, s.slijt);
    inventaris[i] = null;
  }
  uiVuil = true;
  toonDood();
}

function veiligeStart(x, z) {
  // zoek een droge plek in de buurt
  for (let r = 0; r < 400; r += 8) {
    for (let a = 0; a < 8; a++) {
      const px = x + Math.round(Math.cos(a * 0.785) * r), pz = z + Math.round(Math.sin(a * 0.785) * r);
      if (kolom(px, pz).h > ZEE) return [px, pz];
    }
  }
  return [x, z];
}

function zetOpGrond(x, z) {
  krijgChunk(x >> 4, z >> 4);
  let y = HOOGTE - 2;
  while (y > 1 && !BLOKKEN[krijg(x, y - 1, z)].vast && !vloeistofOp(x, y - 1, z)) y--;
  speler.pos.set(x + 0.5, y + 0.01, z + 0.5);
  speler.v.set(0, 0, 0);
  speler.valVan = null;
}

function herleef() {
  Object.assign(speler, { leven: 20, honger: 20, lucht: 10, dood: false, uitputting: 0, pijn: 1, duw: null });
  if (speler.thuis) zetOpGrond(speler.thuis[0], speler.thuis[2]);
  else zetOpGrond(...veiligeStart(0, 0));
}

let regenKlok = 0, verdrinkKlok = 0, stapKlok = 0;
function werkSpelerBij(dt, invoer) {
  const p = speler.pos;
  speler.pijn -= dt;
  const water = vloeistofOp(p.x, p.y + 0.4, p.z);
  const kopOnder = vloeistofOp(p.x, p.y + speler.oog, p.z);
  speler.sluipt = invoer.sluip && !speler.vliegt;
  speler.rent = invoer.ren && invoer.vooruit > 0 && !speler.sluipt && (creatief() || speler.honger > 6);

  let tempo = speler.vliegt ? (speler.rent ? 22 : 11) : speler.sluipt ? 1.3 : speler.rent ? 5.6 : 4.3;
  if (water && !speler.vliegt) tempo *= 0.55;
  const yaw = camera.rotation.y;
  const lengte = Math.hypot(invoer.vooruit, invoer.opzij) || 1;
  let vx = (-Math.sin(yaw) * invoer.vooruit + Math.cos(yaw) * invoer.opzij) / lengte * tempo;
  let vz = (-Math.cos(yaw) * invoer.vooruit - Math.sin(yaw) * invoer.opzij) / lengte * tempo;
  if (speler.duw && speler.duw.tijd > 0) { vx += speler.duw.x; vz += speler.duw.z; speler.duw.tijd -= dt; }
  speler.v.x = vx;
  speler.v.z = vz;

  if (speler.vliegt) {
    speler.v.y = (invoer.spring ? 9 : 0) - (invoer.sluip ? 9 : 0);
  } else if (water) {
    speler.v.y = Math.max(speler.v.y - 9 * dt, -3);
    if (invoer.spring) speler.v.y = Math.min(speler.v.y + 30 * dt, speler.geblokkeerd ? 7 : 3.5);
  } else {
    speler.v.y = Math.max(speler.v.y - 30 * dt, -50);
    if (invoer.spring && speler.opGrond) {
      speler.v.y = 8.6;
      speler.uitputting += speler.rent ? 0.2 : 0.05;
    }
  }

  const voorX = p.x, voorZ = p.z;
  verplaats(speler, dt, speler.sluipt);
  const gelopen = Math.hypot(p.x - voorX, p.z - voorZ);
  if (speler.rent) speler.uitputting += gelopen * 0.1;
  if (speler.opGrond && gelopen > 0) {
    stapKlok += gelopen;
    if (stapKlok > 2.2) { stapKlok = 0; geluid('stap'); }
  }
  if (speler.vliegt && speler.opGrond) speler.vliegt = false;

  // valschade
  if (water || speler.vliegt || creatief()) speler.valVan = null;
  else if (!speler.opGrond) speler.valVan = speler.valVan === null ? p.y : Math.max(speler.valVan, p.y);
  else {
    if (speler.valVan !== null) { speler.pijn = 0; doeSchade(Math.floor(speler.valVan - p.y - 3)); }
    speler.valVan = null;
  }

  if (p.y < -20) { speler.pijn = 0; doeSchade(100); if (creatief()) zetOpGrond(Math.floor(p.x), Math.floor(p.z)); }
  if (creatief()) return;

  // lava, cactus, verdrinken
  if (vloeistofOp(p.x, p.y + 0.1, p.z) === 28 || water === 28) doeSchade(4);
  for (const [dx, dz] of [[-0.36, 0], [0.36, 0], [0, -0.36], [0, 0.36]]) {
    if (krijg(Math.floor(p.x + dx), Math.floor(p.y + 0.3), Math.floor(p.z + dz)) === 22) doeSchade(1);
  }
  if (kopOnder === 8) {
    speler.lucht = Math.max(0, speler.lucht - dt * 0.7);
    verdrinkKlok += dt;
    if (speler.lucht === 0 && verdrinkKlok > 1) { verdrinkKlok = 0; doeSchade(2); }
  } else speler.lucht = Math.min(10, speler.lucht + dt * 4);

  // honger
  speler.uitputting += dt * 0.01;
  if (speler.uitputting >= 4) { speler.uitputting -= 4; speler.honger = Math.max(0, speler.honger - 1); }
  regenKlok += dt;
  if (regenKlok > 3) {
    regenKlok = 0;
    if (speler.honger >= 18 && speler.leven < 20) { speler.leven++; speler.uitputting += 3; }
    else if (speler.honger === 0 && speler.leven > 1) { speler.pijn = 0; doeSchade(1); }
  }
}

// ---------- Blokken veranderen ----------
const wachtrij = [];   // plekken die gecontroleerd moeten worden (zand, water, planten)
let versie = 0;

function zetBlok(x, y, z, b) {
  if (!zetRuw(x, y, z, b)) return;
  versie++;
  for (const [dx, dy, dz] of [[0, 0, 0], [0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]]) {
    if (wachtrij.length < 4000) wachtrij.push([x + dx, y + dy, z + dz]);
  }
}

// Breekt een blok; inhoud van kist of oven valt eruit
function verwijderBlok(x, y, z, metDrop) {
  const id = krijg(x, y, z), b = BLOKKEN[id];
  const k = x + ',' + y + ',' + z, inhoud = blokData.get(k);
  if (inhoud) {
    for (const s of inhoud.vakken) if (s) laatVallen(s.id, s.n, x + 0.5, y + 0.5, z + 0.5, s.slijt);
    blokData.delete(k);
  }
  if (metDrop) {
    laatVallen(b.drop, b.aantal, x + 0.5, y + 0.3, z + 0.5);
    if (id === 5) {
      if (Math.random() < 0.06) laatVallen(25, 1, x + 0.5, y + 0.3, z + 0.5);
      if (Math.random() < 0.03) laatVallen(263, 1, x + 0.5, y + 0.3, z + 0.5);
    }
    if (id === 24 && Math.random() < 0.3) laatVallen(266, 1, x + 0.5, y + 0.3, z + 0.5);
    if (id === 39) laatVallen(266, 1 + Math.floor(Math.random() * 3), x + 0.5, y + 0.3, z + 0.5);
  }
  zetBlok(x, y, z, 0);
}

function steunt(id, onder) {
  if (id === 23 || id === 24 || id === 25) return onder === 1 || onder === 2 || onder === 21;
  if (id >= 37 && id <= 39) return onder === 36;
  if (id === 22) return onder === 6 || onder === 22;
  if (id === 20) return BLOKKEN[onder].vast;
  if (BLOKKEN[id].plantOp) return BLOKKEN[id].plantOp.includes(onder);
  return true;
}

function werkWachtrijBij() {
  for (let i = 0; i < 40 && wachtrij.length; i++) {
    const [x, y, z] = wachtrij.shift();
    if (!chunks.has(sleutel(x >> 4, z >> 4))) continue;
    const id = krijg(x, y, z), b = BLOKKEN[id];
    if (b.valt) {
      let ny = y;
      while (ny > 1 && BLOKKEN[krijg(x, ny - 1, z)].vervangbaar) ny--;
      if (ny !== y) { zetBlok(x, y, z, 0); zetBlok(x, ny, z, id); }
    } else if (!steunt(id, krijg(x, y - 1, z))) {
      verwijderBlok(x, y, z, true);
    } else if (id === 0 || id === 24 || id === 20) {
      // water en lava stromen in lege plekken (water alleen tot zeeniveau)
      const buren = [krijg(x, y + 1, z), krijg(x + 1, y, z), krijg(x - 1, y, z), krijg(x, y, z + 1), krijg(x, y, z - 1)];
      if (y <= ZEE && buren.includes(8)) { if (id) verwijderBlok(x, y, z, true); zetBlok(x, y, z, 8); }
      else if (buren[0] === 8) zetBlok(x, y, z, 8);
      else if (buren[0] === 28) zetBlok(x, y, z, 28);
    } else if (id === 28) {
      if ([krijg(x, y + 1, z), krijg(x + 1, y, z), krijg(x - 1, y, z), krijg(x, y, z + 1), krijg(x, y, z - 1)].includes(8)) zetBlok(x, y, z, 29);
    }
  }
}

// Groei van zaailingen, tarwe en gras: willekeurige plekken rond de speler
function groei() {
  for (let i = 0; i < 60; i++) {
    const x = Math.floor(speler.pos.x + (Math.random() - 0.5) * 48), z = Math.floor(speler.pos.z + (Math.random() - 0.5) * 48);
    const c = chunks.get(sleutel(x >> 4, z >> 4));
    if (!c) continue;
    const y = Math.floor(speler.pos.y + (Math.random() - 0.5) * 24);
    const id = krijg(x, y, z);
    if (id === 25 && Math.random() < 0.12) groeiBoom(x, y, z);
    else if ((id === 37 || id === 38) && Math.random() < 0.35) zetBlok(x, y, z, id + 1);
    else if (id === 2 && Math.random() < 0.1 && krijg(x, y + 1, z) === 0) {
      if ([krijg(x + 1, y, z), krijg(x - 1, y, z), krijg(x, y, z + 1), krijg(x, y, z - 1)].includes(1)) zetBlok(x, y, z, 1);
    }
  }
  // gewassen vlakbij groeien ook als de willekeurige plek ze mist
  for (const [s, m] of bewerkt) {
    const c = chunks.get(s);
    if (!c) continue;
    for (const [i, b] of m) {
      if ((b === 25 || b === 37 || b === 38) && Math.random() < 0.012) {
        const x = c.cx * 16 + (i & 15), z = c.cz * 16 + ((i >> 4) & 15), y = i >> 8;
        if (b === 25) groeiBoom(x, y, z); else zetBlok(x, y, z, b + 1);
      }
    }
  }
}

function groeiBoom(x, y, z) {
  const blokken = boomBlokken(4, 4 + Math.floor(Math.random() * 3));
  if (blokken.some(([dx, dy, dz, b]) => b !== 5 && dy > 1 && BLOKKEN[krijg(x + dx, y + dy - 1, z + dz)].vast)) return;
  for (const [dx, dy, dz, b] of blokken) {
    const huidig = krijg(x + dx, y + dy - 1, z + dz);
    if (b !== 5 || huidig === 0) zetBlok(x + dx, y + dy - 1, z + dz, b);
  }
}

// ---------- Oven en kist ----------
function inhoudVan(x, y, z) {
  const k = x + ',' + y + ',' + z;
  let d = blokData.get(k);
  if (!d) {
    const oven = krijg(x, y, z) === 18;
    d = oven ? { soort: 'oven', vakken: [null, null, null], brand: 0, voortgang: 0 } : { soort: 'kist', vakken: new Array(27).fill(null) };
    blokData.set(k, d);
    versie++;
  }
  return d;
}

function werkOvensBij(dt) {
  for (const d of blokData.values()) {
    if (d.soort !== 'oven') continue;
    const [inv, stof, uit] = d.vakken;
    const product = inv && SMELT[inv.id];
    const kan = product && (!uit || (uit.id === product && uit.n < stapelMax(product)));
    // brandt: hoeveel voorwerpen er nog gesmolten kunnen worden
    if (!kan) { d.voortgang = 0; continue; }
    if (d.brand <= 0) {
      if (!stof || !BRANDSTOF[stof.id]) { d.voortgang = 0; continue; }
      d.brand += BRANDSTOF[stof.id];
      if (--stof.n <= 0) d.vakken[1] = null;
      uiVuil = true;
    }
    d.voortgang += dt / 6;
    if (d.voortgang >= 1) {
      d.voortgang = 0;
      d.brand -= 1;
      if (uit) uit.n++; else d.vakken[2] = { id: product, n: 1 };
      if (--inv.n <= 0) d.vakken[0] = null;
      versie++;
      uiVuil = true;
    }
  }
}
// =============================================================
// 7. Schermen: hotbar, balken, inventaris, craften, menu
// =============================================================
const $ = id => document.getElementById(id);
let uiVuil = true;
let scherm = null;               // null | { type, n, raster, data }
let cursor = null;               // stapel die aan de muis hangt
const muisPlek = { x: 0, y: 0 };

function el(tag, klasse, ouder) {
  const e = document.createElement(tag);
  if (klasse) e.className = klasse;
  if (ouder) ouder.appendChild(e);
  return e;
}
const nette = naam => naam.replace(/_/g, ' ').replace(/\d$/, '');

function tekenStapel(vak, s) {
  vak.textContent = '';
  vak.title = s ? nette(ITEMS[s.id].naam) : '';
  if (!s) return;
  el('img', '', vak).src = icoon(s.id);
  if (s.n > 1) el('span', 'aantal', vak).textContent = s.n;
  const it = ITEMS[s.id];
  if (it.duur && s.slijt) {
    const balk = el('i', 'slijt', vak), over = 1 - s.slijt / it.duur;
    balk.style.width = (over * 80) + '%';
    balk.style.background = `hsl(${over * 120},90%,50%)`;
  }
}

// ---------- Balken ----------
function tekenSymbool(g, x, y, rijen, kleur) {
  g.fillStyle = kleur;
  rijen.forEach((r, ry) => [...r].forEach((t, rx) => { if (t === '#') g.fillRect(x + rx * 2, y + ry * 2, 2, 2); }));
}
const HART = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'];
const BROODJE = ['..###..', '.#####.', '#######', '#######', '#######', '.#####.'];
const BEL = ['..###..', '.#...#.', '#.#...#', '#.....#', '.#...#.', '..###..'];

let balkTekst = '';
function tekenBalken() {
  const stand = [speler.leven, speler.honger, Math.ceil(speler.lucht), creatief()].join();
  if (stand === balkTekst) return;
  balkTekst = stand;
  const c = $('balken'), g = c.getContext('2d');
  g.clearRect(0, 0, c.width, c.height);
  if (creatief()) return;
  for (let i = 0; i < 10; i++) {
    const vul = (waarde, x, y, vorm, kleur) => {
      tekenSymbool(g, x, y, vorm, 'rgba(0,0,0,.55)');
      if (waarde >= i * 2 + 2) tekenSymbool(g, x, y, vorm, kleur);
      else if (waarde === i * 2 + 1) tekenSymbool(g, x, y, vorm.map(r => r.slice(0, 4)), kleur);
    };
    vul(speler.leven, i * 18, 22, HART, '#e5343a');
    vul(speler.honger, c.width - 14 - i * 18, 22, BROODJE, '#c88a3a');
    if (speler.lucht < 10 && i < Math.ceil(speler.lucht)) tekenSymbool(g, c.width - 14 - i * 18, 4, BEL, '#bfe8ff');
  }
}

function tekenHotbar() {
  const bar = $('hotbar');
  if (!bar.children.length) for (let i = 0; i < 9; i++) {
    const v = el('div', 'vak', bar);
    v.addEventListener('click', () => kies(i));
  }
  for (let i = 0; i < 9; i++) {
    tekenStapel(bar.children[i], inventaris[i]);
    bar.children[i].classList.toggle('actief', i === gekozen);
  }
}
let naamTimer = 0;
function kies(i) {
  gekozen = (i + 9) % 9;
  uiVuil = true;
  const s = hand();
  $('itemnaam').textContent = s ? nette(ITEMS[s.id].naam) : '';
  naamTimer = 2;
}

function flits() {
  const f = $('flits');
  f.style.transition = 'none';
  f.style.opacity = 0.45;
  requestAnimationFrame(() => { f.style.transition = 'opacity .5s'; f.style.opacity = 0; });
}

function bericht(tekst) {
  const p = el('div', '', $('chat'));
  p.textContent = tekst;
  while ($('chat').children.length > 8) $('chat').firstChild.remove();
  setTimeout(() => p.remove(), 8000);
}

// ---------- Inventarisschermen ----------
// Een "bron" is een lijst + index, zodat alle vakken op dezelfde manier werken
function klikVak(lijst, i, knop, shift, soortVak) {
  const s = lijst[i];
  if (shift && s) { verplaatsSnel(lijst, i); return; }
  if (soortVak === 'brandstof' && cursor && !BRANDSTOF[cursor.id]) return;
  if (knop === 0) {
    if (cursor && s && s.id === cursor.id && !ITEMS[s.id].duur) {
      const bij = Math.min(cursor.n, stapelMax(s.id) - s.n);
      s.n += bij;
      cursor.n -= bij;
      if (!cursor.n) cursor = null;
    } else { lijst[i] = cursor; cursor = s; }
  } else {
    if (!cursor && s) {
      const half = Math.ceil(s.n / 2);
      cursor = { id: s.id, n: half, slijt: s.slijt };
      s.n -= half;
      if (!s.n) lijst[i] = null;
    } else if (cursor && (!s || (s.id === cursor.id && s.n < stapelMax(s.id)))) {
      if (s) s.n++; else lijst[i] = { id: cursor.id, n: 1, slijt: cursor.slijt };
      if (!--cursor.n) cursor = null;
    }
  }
}

function stopIn(lijst, van, tot, s) {
  for (let i = van; i < tot && s.n; i++) {
    const v = lijst[i];
    if (v && v.id === s.id && v.n < stapelMax(s.id)) { const bij = Math.min(s.n, stapelMax(s.id) - v.n); v.n += bij; s.n -= bij; }
  }
  for (let i = van; i < tot && s.n; i++) {
    if (!lijst[i]) { const bij = Math.min(s.n, stapelMax(s.id)); lijst[i] = { id: s.id, n: bij, slijt: s.slijt }; s.n -= bij; }
  }
}

// Shift-klik: naar de andere kant
function verplaatsSnel(lijst, i) {
  const s = lijst[i];
  if (lijst === inventaris) {
    const d = scherm && scherm.data;
    if (d && d.soort === 'kist') stopIn(d.vakken, 0, 27, s);
    else if (d && d.soort === 'oven') {
      if (SMELT[s.id]) stopIn(d.vakken, 0, 1, s);
      else if (BRANDSTOF[s.id]) stopIn(d.vakken, 1, 2, s);
    } else if (i < 9) stopIn(inventaris, 9, 36, s);
    else stopIn(inventaris, 0, 9, s);
  } else stopIn(inventaris, 0, 36, s);
  if (!s.n) lijst[i] = null;
}

// Neemt het resultaat van een recept
function neemResultaat(shift) {
  for (let keer = 0; keer < (shift ? 64 : 1); keer++) {
    const r = zoekRecept(scherm.raster, scherm.n);
    if (!r) return;
    const [id, n] = r.uit;
    if (shift) {
      const ruimte = inventaris.reduce((a, v) => a + (!v ? stapelMax(id) : v.id === id ? stapelMax(id) - v.n : 0), 0);
      if (ruimte < n) return;
      geefStapel({ id, n });
    } else {
      if (cursor && (cursor.id !== id || cursor.n + n > stapelMax(id))) return;
      if (cursor) cursor.n += n; else cursor = { id, n };
    }
    scherm.raster.forEach((s, i) => { if (s && !--s.n) scherm.raster[i] = null; });
    versie++;
  }
}

let vakken = [];   // {el, lijst, i, soort}
function maakVak(ouder, lijst, i, soort) {
  const v = el('div', 'vak', ouder);
  v.addEventListener('mousedown', e => {
    e.preventDefault();
    e.stopPropagation();
    if (soort === 'resultaat') neemResultaat(e.shiftKey);
    else if (soort === 'creatief') {
      const id = lijst[i];
      if (cursor) cursor = null;
      else if (e.shiftKey) geefStapel({ id, n: stapelMax(id) });
      else cursor = { id, n: e.button === 0 ? stapelMax(id) : 1 };
    } else if (soort === 'uitvoer') {
      const s = lijst[i];
      if (s && e.shiftKey) verplaatsSnel(lijst, i);
      else if (s && (!cursor || (cursor.id === s.id && cursor.n + s.n <= stapelMax(s.id)))) {
        cursor = cursor ? { id: s.id, n: cursor.n + s.n } : s;
        lijst[i] = null;
      }
    } else klikVak(lijst, i, e.button, e.shiftKey, soort);
    versie++;
    uiVuil = true;
    tekenScherm();
  });
  vakken.push({ el: v, lijst, i, soort });
  return v;
}

function openScherm(type, data) {
  const n = type === 'werkbank' ? 3 : 2;
  scherm = { type, n, raster: new Array(n * n).fill(null), data };
  vakken = [];
  const doos = $('doos');
  doos.textContent = '';
  const titel = { inventaris: 'Inventaris', werkbank: 'Werkbank', oven: 'Oven', kist: 'Kist' }[type];
  el('h3', '', doos).textContent = titel;

  if (type === 'inventaris' && creatief()) {
    const lijst = Object.keys(ITEMS).map(Number).filter(id => id && ![8, 28, 38, 39, 37].includes(id));
    const raster = el('div', 'raster negen scroll', doos);
    lijst.forEach((id, i) => {
      const v = maakVak(raster, lijst, i, 'creatief');
      tekenStapel(v, { id, n: 1 });
      vakken.pop();
    });
  } else if (type === 'inventaris' || type === 'werkbank') {
    const maak = el('div', 'maak', doos);
    const raster = el('div', 'raster', maak);
    raster.style.gridTemplateColumns = `repeat(${n}, 44px)`;
    for (let i = 0; i < n * n; i++) maakVak(raster, scherm.raster, i);
    el('b', '', maak).textContent = '→';
    maakVak(maak, [null], 0, 'resultaat');
    const knop = el('button', '', maak);
    knop.textContent = 'Recepten';
    knop.addEventListener('click', () => $('recepten').hidden = !$('recepten').hidden);
    maakReceptenboek(el('div', 'scroll', doos));
  } else if (type === 'oven') {
    const maak = el('div', 'maak', doos);
    const kolomEl = el('div', 'kolom', maak);
    maakVak(kolomEl, data.vakken, 0);
    const balk = el('div', 'voortgang', kolomEl);
    el('i', '', balk).id = 'ovenbalk';
    maakVak(kolomEl, data.vakken, 1, 'brandstof');
    el('b', '', maak).textContent = '→';
    maakVak(maak, data.vakken, 2, 'uitvoer');
    el('p', 'klein', doos).textContent = 'Boven: erts, zand, hout of vlees. Onder: brandstof (kool, hout).';
  } else if (type === 'kist') {
    const raster = el('div', 'raster negen', doos);
    for (let i = 0; i < 27; i++) maakVak(raster, data.vakken, i);
  }

  el('p', 'klein', doos).textContent = 'Linksklik: pakken/neerleggen. Rechtsklik: helft/een. Shift: snel verplaatsen.';
  const onder = el('div', 'raster negen', doos);
  for (let i = 9; i < 36; i++) maakVak(onder, inventaris, i);
  const balk = el('div', 'raster negen hb', doos);
  for (let i = 0; i < 9; i++) maakVak(balk, inventaris, i);
  const sluit = el('button', '', doos);
  sluit.textContent = 'Sluiten (E)';
  sluit.addEventListener('click', sluitScherm);
  $('venster').hidden = false;
  tekenScherm();
  if (document.pointerLockElement) { wilSchermLos = true; document.exitPointerLock(); }
}

function maakReceptenboek(ouder) {
  ouder.id = 'recepten';
  ouder.hidden = true;
  for (const r of RECEPTEN) {
    const rijEl = el('div', 'recept', ouder);
    const raster = el('div', 'raster mini', rijEl);
    raster.style.gridTemplateColumns = `repeat(${r.patroon[0].length}, 22px)`;
    for (const regel of r.patroon) for (const t of regel) {
      const v = el('div', 'vak', raster);
      if (t !== ' ') tekenStapel(v, { id: r.sleutel[t], n: 1 });
    }
    el('b', '', rijEl).textContent = '→';
    tekenStapel(el('div', 'vak', rijEl), { id: r.uit[0], n: r.uit[1] });
    el('span', '', rijEl).textContent = nette(ITEMS[r.uit[0]].naam);
  }
}

function tekenScherm() {
  if (!scherm) return;
  for (const v of vakken) {
    if (v.soort === 'resultaat') {
      const r = zoekRecept(scherm.raster, scherm.n);
      tekenStapel(v.el, r ? { id: r.uit[0], n: r.uit[1] } : null);
    } else tekenStapel(v.el, v.lijst[v.i]);
  }
  tekenCursor();
}

function tekenCursor() {
  const c = $('cursor');
  tekenStapel(c, cursor);
  c.style.left = (muisPlek.x - 20) + 'px';
  c.style.top = (muisPlek.y - 20) + 'px';
}

function gooiWeg(s) {
  const richting = new THREE.Vector3();
  camera.getWorldDirection(richting);
  const v = richting.clone().multiplyScalar(6);
  v.y += 2;
  laatVallen(s.id, s.n, speler.pos.x + richting.x * 0.5, speler.pos.y + 1.3, speler.pos.z + richting.z * 0.5, s.slijt, v);
}

function sluitScherm() {
  if (!scherm) return;
  const over = [...scherm.raster, cursor].filter(Boolean);
  for (const s of over) {
    const rest = geefStapel(s);
    if (rest) gooiWeg({ id: s.id, n: rest, slijt: s.slijt });
  }
  cursor = null;
  scherm = null;
  $('venster').hidden = true;
  tekenCursor();
  uiVuil = true;
}

function toonDood() {
  sluitScherm();
  $('dood').hidden = false;
  if (document.pointerLockElement) { wilSchermLos = true; document.exitPointerLock(); }
}
let wilSchermLos = false;
// =============================================================
// 8. Beeld, lucht, besturing, opslaan en de spellus
// =============================================================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
const camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.1, 600);
camera.rotation.order = 'YXZ';
const renderer = new THREE.WebGLRenderer({ antialias: false });
renderer.setSize(innerWidth, innerHeight);
document.body.appendChild(renderer.domElement);
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
maakMaterialen();

let zicht = 5;                     // zichtafstand in chunks
const DAGDUUR = 20 * 60;           // seconden voor een hele dag en nacht
let tijd = DAGDUUR * 0.05, dagNummer = 1;
let wereldNaam = null;

function daglicht() {
  const h = Math.sin(tijd / DAGDUUR * Math.PI * 2);     // hoogte van de zon
  return Math.max(0.18, Math.min(1, h * 2.5 + 0.55));
}

// ---------- Lucht ----------
const hemel = new THREE.Group();
scene.add(hemel);
function hemelVlak(grootte, kleur) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(grootte, grootte), new THREE.MeshBasicMaterial({ color: kleur, fog: false, depthWrite: false }));
  m.renderOrder = -1;
  hemel.add(m);
  return m;
}
const zonBeeld = hemelVlak(34, 0xfff2a8), maanBeeld = hemelVlak(22, 0xdfe6ee);
const sterren = (() => {
  const r = toevalsReeks(7), p = [];
  for (let i = 0; i < 600; i++) {
    const v = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(400);
    p.push(v.x, v.y, v.z);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  const s = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 1.5, sizeAttenuation: false, transparent: true, depthWrite: false }));
  hemel.add(s);
  return s;
})();
const wolken = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  const r = toevalsReeks(3);
  for (let i = 0; i < 90; i++) g.fillRect(Math.floor(r() * 64), Math.floor(r() * 64), 3 + Math.floor(r() * 6), 2 + Math.floor(r() * 4));
  const t = new THREE.CanvasTexture(c);
  t.magFilter = t.minFilter = THREE.NearestFilter;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 2);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  m.position.y = 108;
  scene.add(m);
  return m;
})();

const DAGKLEUR = new THREE.Color(0x87c4f0), NACHTKLEUR = new THREE.Color(0x060a1c), AVONDKLEUR = new THREE.Color(0xe8905a);
function werkLuchtBij(dt) {
  const hoek = tijd / DAGDUUR * Math.PI * 2, l = daglicht();
  const lucht = NACHTKLEUR.clone().lerp(DAGKLEUR, (l - 0.18) / 0.82);
  const schemer = Math.max(0, 1 - Math.abs(Math.sin(hoek)) * 3.5);
  lucht.lerp(AVONDKLEUR, schemer * 0.6);
  const onder = vloeistofOp(camera.position.x, camera.position.y, camera.position.z);
  if (onder === 8) lucht.set(0x1a3f80).multiplyScalar(l);
  if (onder === 28) lucht.set(0xd05010);
  scene.background.copy(lucht);
  uniforms.mist.value.copy(lucht);
  uniforms.dag.value = l;
  uniforms.mistVan.value = onder ? 1 : zicht * 16 * 0.6;
  uniforms.mistTot.value = onder === 28 ? 4 : onder ? 28 : zicht * 16 * 0.97;

  hemel.position.copy(camera.position);
  hemel.visible = !onder;
  zonBeeld.position.set(Math.cos(hoek) * 380, Math.sin(hoek) * 380, 0);
  maanBeeld.position.copy(zonBeeld.position).negate();
  zonBeeld.lookAt(camera.position);
  maanBeeld.lookAt(camera.position);
  sterren.material.opacity = Math.max(0, 1 - (l - 0.18) * 2.2);
  sterren.rotation.z = hoek;

  wolken.visible = !onder;
  wolken.position.x = camera.position.x;
  wolken.position.z = camera.position.z;
  wolken.material.map.offset.x = (camera.position.x + performance.now() / 700) / 600;
  wolken.material.map.offset.y = -camera.position.z / 600;
  wolken.material.color.setScalar(Math.max(0.15, l));
}

// ---------- Chunks laden en opruimen ----------
let volgorde = [], volgordeZicht = 0;
function werkChunksBij(budget) {
  if (volgordeZicht !== zicht) {
    volgorde = [];
    for (let dz = -zicht; dz <= zicht; dz++) for (let dx = -zicht; dx <= zicht; dx++) {
      if (dx * dx + dz * dz <= zicht * zicht + 1) volgorde.push([dx, dz]);
    }
    volgorde.sort((a, b) => (a[0] * a[0] + a[1] * a[1]) - (b[0] * b[0] + b[1] * b[1]));
    volgordeZicht = zicht;
  }
  const px = Math.floor(speler.pos.x) >> 4, pz = Math.floor(speler.pos.z) >> 4;
  const begin = performance.now();
  // eerst de veranderde chunks vlakbij, zodat hakken direct zichtbaar is
  for (const c of chunks.values()) if (c.vuil === 'nu' && c.meshes) bouwChunk(c);
  for (const [dx, dz] of volgorde) {
    if (performance.now() - begin > budget) break;
    const c = krijgChunk(px + dx, pz + dz);
    if (c.vuil) bouwChunk(c);
  }
  for (const [s, c] of chunks) {
    if (Math.abs(c.cx - px) > zicht + 2 || Math.abs(c.cz - pz) > zicht + 2) {
      verwijderMeshes(c);
      chunks.delete(s);
    }
  }
}

// ---------- Kijken en hakken ----------
// Loopt blok voor blok langs de kijkrichting
function straal(o, r, max) {
  let x = Math.floor(o.x), y = Math.floor(o.y), z = Math.floor(o.z);
  const sx = Math.sign(r.x), sy = Math.sign(r.y), sz = Math.sign(r.z);
  const dx = Math.abs(1 / r.x), dy = Math.abs(1 / r.y), dz = Math.abs(1 / r.z);
  let tx = dx * (sx > 0 ? x + 1 - o.x : o.x - x), ty = dy * (sy > 0 ? y + 1 - o.y : o.y - y), tz = dz * (sz > 0 ? z + 1 - o.z : o.z - z);
  let vlak = [0, 0, 0], t = 0;
  while (t <= max) {
    const id = krijg(x, y, z);
    if (id && BLOKKEN[id].vorm !== 'water') return { x, y, z, id, vlak, t };
    if (tx < ty && tx < tz) { x += sx; t = tx; tx += dx; vlak = [-sx, 0, 0]; }
    else if (ty < tz) { y += sy; t = ty; ty += dy; vlak = [0, -sy, 0]; }
    else { z += sz; t = tz; tz += dz; vlak = [0, 0, -sz]; }
  }
  return null;
}
function kijkRichting() {
  const r = new THREE.Vector3();
  camera.getWorldDirection(r);
  return r;
}
function wezenInZicht(max) {
  const ray = new THREE.Ray(camera.position, kijkRichting());
  let beste = null, afstand = max;
  const punt = new THREE.Vector3();
  for (const w of wezens) {
    const doos = new THREE.Box3(
      new THREE.Vector3(w.pos.x - w.straal - 0.1, w.pos.y, w.pos.z - w.straal - 0.1),
      new THREE.Vector3(w.pos.x + w.straal + 0.1, w.pos.y + w.lengte + 0.1, w.pos.z + w.straal + 0.1));
    if (ray.intersectBox(doos, punt)) {
      const d = punt.distanceTo(camera.position);
      if (d < afstand) { afstand = d; beste = w; }
    }
  }
  return beste;
}

const markering = new THREE.LineSegments(
  new THREE.EdgesGeometry(new THREE.BoxGeometry(1.004, 1.004, 1.004)),
  new THREE.LineBasicMaterial({ color: 0x000000 }));
scene.add(markering);
const scheurTexturen = [0, 1, 2, 3, 4].map(s => {
  const c = document.createElement('canvas');
  c.width = c.height = 16;
  tegelPlaatje(c.getContext('2d'), 'scheur' + s, 0, 0, 16, 16);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = t.minFilter = THREE.NearestFilter;
  return t;
});
const scheur = new THREE.Mesh(new THREE.BoxGeometry(1.006, 1.006, 1.006),
  new THREE.MeshBasicMaterial({ map: scheurTexturen[0], transparent: true, depthWrite: false }));
scene.add(scheur);
scheur.visible = false;

let hakken = null;          // { x, y, z, voortgang, tik }
let linksVast = false, rechtsVast = false, plaatsKlok = 0, hakPauze = 0, zwaai = 0;

function hakTijd(b) {
  if (creatief()) return 0;
  const s = hand(), it = s && ITEMS[s.id];
  const juist = it && it.gereedschap === b.gereedschap;
  const oogst = !b.niveau || (juist && it.niveau >= b.niveau);
  let snelheid = juist ? it.snelheid : 1;
  if (!speler.opGrond) snelheid /= 3;
  return b.hard * (oogst ? 1.5 : 5) / snelheid;
}

function hak(dt, doel) {
  hakPauze -= dt;
  if (!linksVast || !doel || BLOKKEN[doel.id].hard < 0) { hakken = null; return; }
  if (hakPauze > 0) return;
  if (!hakken || hakken.x !== doel.x || hakken.y !== doel.y || hakken.z !== doel.z || hakken.slot !== gekozen) {
    hakken = { x: doel.x, y: doel.y, z: doel.z, slot: gekozen, voortgang: 0, tik: 0 };
  }
  const b = BLOKKEN[doel.id], duur = hakTijd(b);
  hakken.voortgang += duur > 0 ? dt / duur : 1;
  hakken.tik -= dt;
  if (hakken.tik <= 0) { hakken.tik = 0.25; zwaai = 0.25; geluid('hak'); }
  if (hakken.voortgang >= 1) {
    const s = hand(), it = s && ITEMS[s.id];
    const oogst = !b.niveau || (it && it.gereedschap === b.gereedschap && it.niveau >= b.niveau);
    verwijderBlok(doel.x, doel.y, doel.z, !creatief() && oogst);
    geluid('breek');
    if (b.hard > 0) { slijtGereedschap(); speler.uitputting += 0.01; }
    hakken = null;
    hakPauze = creatief() ? 0.25 : 0.12;
  }
}

function sla() {
  const w = wezenInZicht(4);
  if (!w) return false;
  const muur = straal(camera.position, kijkRichting(), 4);
  if (muur && muur.t < camera.position.distanceTo(w.pos) - 1) return false;
  const s = hand();
  if (raakWezen(w, (s && ITEMS[s.id].schade) || 1, speler.pos)) {
    slijtGereedschap();
    speler.uitputting += 0.1;
  }
  zwaai = 0.25;
  return true;
}

function gebruik() {
  plaatsKlok = 0.25;
  const doel = straal(camera.position, kijkRichting(), 5);
  const s = hand(), it = s && ITEMS[s.id];
  if (doel && !speler.sluipt) {
    if (doel.id === 17) return openScherm('werkbank');
    if (doel.id === 18) return openScherm('oven', inhoudVan(doel.x, doel.y, doel.z));
    if (doel.id === 19) return openScherm('kist', inhoudVan(doel.x, doel.y, doel.z));
    if (doel.id === 40) {
      speler.thuis = [doel.x, doel.y + 1, doel.z];
      if (daglicht() < 0.5) {
        if (wezens.some(w => w.s.vijand && w.pos.distanceTo(speler.pos) < 10)) return bericht('Je kunt niet slapen, er zijn vijanden dichtbij.');
        tijd = DAGDUUR * 0.02;
        dagNummer++;
        versie++;
        return bericht('Goedemorgen! Je herleeft nu bij dit bed.');
      }
      return bericht('Beginpunt ingesteld. Slapen kan alleen \'s nachts.');
    }
    if (doel.id === 43) { zetBlok(doel.x, doel.y, doel.z, 0); ontsteek(doel.x, doel.y, doel.z); return; }
  }
  if (!s) return;
  if (it.eten) {
    if (speler.honger < 20 && !creatief()) {
      speler.honger = Math.min(20, speler.honger + it.eten);
      gebruikUitHand();
      geluid('eet');
      plaatsKlok = 1;
    }
    return;
  }
  if (!doel) return;
  if (it.gereedschap === 'schoffel' && (doel.id === 1 || doel.id === 2) && krijg(doel.x, doel.y + 1, doel.z) === 0) {
    zetBlok(doel.x, doel.y, doel.z, 36);
    slijtGereedschap();
    geluid('plaats');
    return;
  }
  let id = it.blok;
  if (s.id === 266) id = 37;
  if (!id) return;
  let x = doel.x, y = doel.y, z = doel.z;
  if (!BLOKKEN[doel.id].vervangbaar) { x += doel.vlak[0]; y += doel.vlak[1]; z += doel.vlak[2]; }
  const er = krijg(x, y, z);
  if (y < 1 || y >= HOOGTE - 1 || !BLOKKEN[er].vervangbaar || er === id) return;
  if (!steunt(id, krijg(x, y - 1, z))) return;
  if (BLOKKEN[id].vast) {
    // niet in jezelf of in een wezen bouwen
    const raakt = e => e.pos.x + e.straal > x && e.pos.x - e.straal < x + 1 && e.pos.z + e.straal > z &&
      e.pos.z - e.straal < z + 1 && e.pos.y + e.lengte > y && e.pos.y < y + 1;
    if (raakt(speler) || wezens.some(raakt)) return;
  }
  zetBlok(x, y, z, id);
  gebruikUitHand();
  geluid('plaats');
  zwaai = 0.25;
}

// ---------- Voorwerp in de hand ----------
function tekenHand() {
  const h = $('inhand'), s = hand();
  const src = s ? icoon(s.id) : '';
  if (h.dataset.src !== src) {
    h.dataset.src = src;
    h.style.backgroundImage = src ? `url(${src})` : 'none';
    h.classList.toggle('arm', !s);
  }
  const z = Math.max(0, zwaai);
  h.style.transform = `rotate(${-z * 180}deg) translate(${-z * 200}px, ${z * 80}px)`;
}

// ---------- Besturing ----------
const toetsen = {};
// sleepModus = de muis kan niet vastgezet worden (zoals in Google Apps Script)
let sleepModus = false, sleepSpelen = false, ooitVergrendeld = false;
let muisBijRand = null, laatsteAanraak = -10000;
let laatsteW = 0, laatsteSpatie = 0, dubbelRen = false;
const vergrendeld = () => document.pointerLockElement === renderer.domElement;
const bezig = () => !!wereldNaam && !scherm && !speler.dood && $('menu').hidden && $('opdracht').hidden &&
  (sleepModus ? sleepSpelen : vergrendeld());

function laatLos() {
  for (const t in toetsen) toetsen[t] = false;
  linksVast = rechtsVast = false;
  dubbelRen = false;
  muisBijRand = null;
}
function startSleepModus() {
  sleepModus = true;
  sleepSpelen = true;
  $('menu').hidden = true;
}
function speel() {
  window.focus();
  if (document.activeElement) document.activeElement.blur();
  $('menu').hidden = true;
  if (aanraak) return startSleepModus();
  sleepSpelen = true;      // geldt alleen als vastzetten niet mag
  try {
    const belofte = renderer.domElement.requestPointerLock();
    if (belofte) belofte.catch(() => {});
  } catch (e) { startSleepModus(); }
}
function pauze() {
  sleepSpelen = false;
  laatLos();
  $('menu').hidden = false;
  toonPaneel('p-pauze');
  bewaar();
}
document.addEventListener('pointerlockerror', () => {
  // in het eigen tabblad kan vastzetten wel: dan gewoon nog eens op Spelen klikken
  if (!ooitVergrendeld && !window.blokkenVanGoogle) startSleepModus();
  else { $('menu').hidden = false; $('status').textContent = 'Klik nog een keer op Spelen.'; }
});
document.addEventListener('pointerlockchange', () => {
  if (vergrendeld()) { ooitVergrendeld = true; sleepModus = false; $('menu').hidden = true; wilSchermLos = false; }
  else {
    laatLos();
    if (!wilSchermLos && !scherm && !speler.dood && $('opdracht').hidden) pauze();
    wilSchermLos = false;
  }
});
addEventListener('blur', laatLos);

let gevoeligheid = 1;
function kijk(dx, dy) {
  camera.rotation.y -= dx * 0.0025 * gevoeligheid;
  camera.rotation.x = Math.max(-1.55, Math.min(1.55, camera.rotation.x - dy * 0.0025 * gevoeligheid));
}

addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
  if (['Space', 'F3', 'Tab', 'Slash', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
  if (!wereldNaam) return;
  if (e.code === 'KeyE' && !e.repeat) {
    if (scherm) { sluitScherm(); speel(); } else if (bezig()) { laatLos(); openScherm('inventaris'); }
    return;
  }
  if (e.code === 'Escape') {
    if (scherm) { sluitScherm(); $('menu').hidden = false; sleepSpelen = false; }
    else if (sleepModus && bezig()) pauze();
    return;
  }
  if (e.code === 'F3') { $('debug').hidden = !$('debug').hidden; return; }
  const n = Number(e.key);
  if (scherm) return;
  if (n >= 1 && n <= 9) kies(n - 1);
  if (!bezig()) return;
  toetsen[e.code] = true;
  if (e.repeat) return;
  const nu = performance.now();
  if (e.code === 'KeyW') { if (nu - laatsteW < 300) dubbelRen = true; laatsteW = nu; }
  if (e.code === 'Space' && creatief()) {
    if (nu - laatsteSpatie < 300) { speler.vliegt = !speler.vliegt; speler.v.y = 0; laatsteSpatie = 0; }
    else laatsteSpatie = nu;
  }
  if (e.code === 'KeyQ' && hand()) {
    const s = hand();
    gooiWeg({ id: s.id, n: 1, slijt: s.slijt });
    if (--s.n <= 0) inventaris[gekozen] = null;
    uiVuil = true;
  }
  if (e.code === 'KeyT' || e.code === 'Slash') {
    e.preventDefault();
    laatLos();
    $('opdracht').hidden = false;
    $('opdracht').value = e.code === 'Slash' ? '/' : '';
    if (vergrendeld()) { wilSchermLos = true; document.exitPointerLock(); }
    setTimeout(() => $('opdracht').focus(), 0);
  }
});
addEventListener('keyup', e => {
  toetsen[e.code] = false;
  if (e.code === 'KeyW') dubbelRen = false;
});

addEventListener('mousemove', e => {
  muisPlek.x = e.clientX;
  muisPlek.y = e.clientY;
  if (scherm) { tekenCursor(); return; }
  if (!bezig()) return;
  if (!sleepModus) return kijk(e.movementX, e.movementY);
  // zonder vastgezette muis: gewoon bewegen is genoeg, je hoeft niets ingedrukt te houden
  if (performance.now() - laatsteAanraak < 800) return;   // aanraakscherm heeft eigen besturing
  const grens = v => Math.max(-90, Math.min(90, v));      // geen sprongen als de muis terugkomt
  kijk(grens(e.movementX), grens(e.movementY));
  muisBijRand = { x: e.clientX, y: e.clientY };
});
document.documentElement.addEventListener('mouseleave', () => { muisBijRand = null; });

// Staat de muis tegen de rand, dan draait het beeld door
function draaiBijRand(dt) {
  if (!sleepModus || !muisBijRand || !bezig()) return;
  const kant = (plek, maat, deel) => plek < maat * deel ? -1 : plek > maat * (1 - deel) ? 1 : 0;
  kijk(kant(muisBijRand.x, innerWidth, 0.08) * dt * 800, kant(muisBijRand.y, innerHeight, 0.05) * dt * 450);
}

renderer.domElement.addEventListener('mousedown', e => {
  if (!bezig()) return;
  if (e.button === 0) { if (!sla()) linksVast = true; }
  if (e.button === 2) { rechtsVast = true; gebruik(); }
});
addEventListener('mouseup', e => {
  if (e.button === 0) linksVast = false;
  if (e.button === 2) rechtsVast = false;
});
addEventListener('wheel', e => { if (bezig()) kies(gekozen + Math.sign(e.deltaY)); });
addEventListener('contextmenu', e => e.preventDefault());

// ---------- Opdrachten ----------
function voerUit(tekst) {
  const [naam, ...a] = tekst.trim().replace(/^\//, '').toLowerCase().split(/\s+/);
  if (naam === 'help') return bericht('/tijd dag|nacht, /modus overleven|creatief, /geef <naam> [aantal], /tp x y z, /thuis, /zaad');
  if (naam === 'tijd') { tijd = DAGDUUR * (a[0] === 'nacht' ? 0.7 : 0.1); versie++; return bericht('Tijd aangepast.'); }
  if (naam === 'modus' && (a[0] === 'creatief' || a[0] === 'overleven')) {
    modus = a[0];
    speler.vliegt = false;
    speler.valVan = null;
    versie++;
    uiVuil = true;
    return bericht('Modus: ' + modus);
  }
  if (naam === 'geef') {
    const id = NAAM_ID[a[0]];
    if (!id) return bericht('Onbekend voorwerp. Voorbeeld: /geef fakkel 16');
    geefStapel({ id, n: Math.max(1, Math.min(640, Number(a[1]) || 1)) });
    return bericht('Gegeven: ' + nette(a[0]));
  }
  if (naam === 'tp' && a.length === 3 && a.every(v => Number.isFinite(Number(v)))) {
    speler.pos.set(Number(a[0]) + 0.5, Math.max(1, Math.min(200, Number(a[1]))), Number(a[2]) + 0.5);
    speler.v.set(0, 0, 0);
    speler.valVan = null;
    krijgChunk(Math.floor(speler.pos.x) >> 4, Math.floor(speler.pos.z) >> 4);
    return bericht('Verplaatst.');
  }
  if (naam === 'thuis') {
    if (speler.thuis) zetOpGrond(speler.thuis[0], speler.thuis[2]); else zetOpGrond(...veiligeStart(0, 0));
    return;
  }
  if (naam === 'zaad') return bericht('Zaad: ' + zaad);
  bericht('Onbekende opdracht. Typ /help');
}
$('opdracht').addEventListener('keydown', e => {
  if (e.key !== 'Enter' && e.key !== 'Escape') return;
  if (e.key === 'Enter' && e.target.value.trim()) voerUit(e.target.value);
  e.stopPropagation();
  e.target.hidden = true;
  e.target.blur();
  speel();
});

// ---------- Opslaan en laden ----------
function spelstand() {
  const blokken = {};
  for (const [s, m] of bewerkt) {
    const [cx, cz] = s.split(',').map(Number);
    for (const [i, b] of m) {
      (blokken[BLOKKEN[b].naam] = blokken[BLOKKEN[b].naam] || []).push([cx * 16 + (i & 15), i >> 8, cz * 16 + ((i >> 4) & 15)]);
    }
  }
  const rond = n => Math.round(n * 100) / 100;
  const stapel = s => s ? (s.slijt ? [s.id, s.n, s.slijt] : [s.id, s.n]) : 0;
  // wat nog in het craftraster of aan de muis hangt niet kwijtraken
  const tas = inventaris.map(s => s && { ...s });
  if (scherm) for (const s of [...scherm.raster, cursor]) {
    if (!s) continue;
    const vrij = tas.indexOf(null);
    if (vrij >= 0) tas[vrij] = { ...s };
  }
  const opslag = {};
  for (const [k, d] of blokData) opslag[k] = { soort: d.soort, vakken: d.vakken.map(stapel), brand: d.brand };
  return JSON.stringify({
    versie: 2, zaad, modus, dag: dagNummer, tijd: Math.round(tijd),
    speler: {
      x: rond(speler.pos.x), y: rond(speler.pos.y), z: rond(speler.pos.z),
      draai: rond(camera.rotation.y), kijk: rond(camera.rotation.x),
      gezondheid: speler.dood ? 20 : speler.leven, honger: speler.dood ? 20 : speler.honger,
      gekozen, thuis: speler.thuis, dood: speler.dood, vliegt: speler.vliegt
    },
    inventaris: tas.map(stapel), opslag, blokken
  });
}

function pasStandToe(w) {
  zaad = w.zaad;
  modus = w.modus === 'creatief' ? 'creatief' : 'overleven';
  tijd = w.tijd;
  dagNummer = w.dag;
  for (const naam in w.blokken) {
    const b = NAAM_ID[naam] || 0;
    for (const [x, y, z] of w.blokken[naam]) {
      const s = sleutel(x >> 4, z >> 4);
      if (!bewerkt.has(s)) bewerkt.set(s, new Map());
      bewerkt.get(s).set(idx(x & 15, y, z & 15), b);
    }
  }
  const stapel = s => s && ITEMS[s[0]] ? { id: s[0], n: s[1], slijt: s[2] } : null;
  w.inventaris.forEach((s, i) => inventaris[i] = stapel(s));
  for (const k in w.opslag) {
    const d = w.opslag[k];
    blokData.set(k, { soort: d.soort, vakken: d.vakken.map(stapel), brand: d.brand || 0, voortgang: 0 });
  }
  const p = w.speler;
  speler.pos.set(p.x, p.y, p.z);
  camera.rotation.set(p.kijk, p.draai, 0);
  Object.assign(speler, { leven: p.gezondheid, honger: p.honger, thuis: p.thuis, vliegt: !!p.vliegt });
  gekozen = p.gekozen || 0;
}

// ---------- Muisaanwijzer verbergen tijdens het spelen ----------
el('style', '', document.head).textContent = 'body.speelt, body.speelt * { cursor: none !important; }';

// ---------- Spellus ----------
let vorige = performance.now(), groeiKlok = 0, fps = 0;
function stap(dt) {
  // Menu = pauze. In een inventaris loopt de wereld door.
  const loopt = !!wereldNaam && $('menu').hidden;
  if (loopt) {
    tijd += dt;
    if (tijd >= DAGDUUR) { tijd -= DAGDUUR; dagNummer++; }
    const kan = bezig();
    const t = k => kan && toetsen[k];
    if (!speler.dood && chunks.has(sleutel(Math.floor(speler.pos.x) >> 4, Math.floor(speler.pos.z) >> 4))) {
      werkSpelerBij(dt, {
        vooruit: (t('KeyW') || t('ArrowUp') ? 1 : 0) - (t('KeyS') || t('ArrowDown') ? 1 : 0),
        opzij: (t('KeyD') ? 1 : 0) - (t('KeyA') ? 1 : 0),
        spring: !!t('Space'), sluip: !!t('ShiftLeft') || !!t('ShiftRight'),
        ren: !!t('KeyR') || dubbelRen
      });
    }
    if (kan) kijk(((toetsen.ArrowRight ? 1 : 0) - (toetsen.ArrowLeft ? 1 : 0)) * dt * 800, 0);
    werkWezensBij(dt);
    spawnWezens(dt);
    werkDropsBij(dt);
    werkLontenBij(dt);
    werkWachtrijBij();
    werkOvensBij(dt);
    // oven of kist verdwenen (bv. ontploft): scherm sluiten
    if (scherm && scherm.data && ![...blokData.values()].includes(scherm.data)) { sluitScherm(); speel(); }
    groeiKlok += dt;
    if (groeiKlok > 1) { groeiKlok = 0; groei(); }
  }

  draaiBijRand(dt);
  camera.position.set(speler.pos.x, speler.pos.y + (speler.sluipt ? 1.42 : speler.oog), speler.pos.z);
  const fov = speler.rent ? 85 : 75;
  if (Math.abs(camera.fov - fov) > 0.1) { camera.fov += (fov - camera.fov) * Math.min(1, dt * 10); camera.updateProjectionMatrix(); }
  camera.updateMatrixWorld();

  const doel = wereldNaam && !speler.dood ? straal(camera.position, kijkRichting(), 5) : null;
  markering.visible = !!doel;
  if (doel) markering.position.set(doel.x + 0.5, doel.y + 0.5, doel.z + 0.5);
  if (bezig()) {
    // ingedrukt houden: blijven slaan of plaatsen
    if (linksVast && wezenInZicht(4)) { sla(); hakken = null; }
    else hak(dt, doel);
    plaatsKlok -= dt;
    if (rechtsVast && plaatsKlok <= 0) gebruik();
  } else hakken = null;
  scheur.visible = !!hakken && hakken.voortgang > 0.05;
  if (scheur.visible) {
    scheur.position.set(hakken.x + 0.5, hakken.y + 0.5, hakken.z + 0.5);
    scheur.material.map = scheurTexturen[Math.min(4, Math.floor(hakken.voortgang * 5))];
  }

  document.body.classList.toggle('speelt', bezig());
  zwaai -= dt;
  tekenHand();
  tekenBalken();
  if (uiVuil) { uiVuil = false; tekenHotbar(); if (scherm) tekenScherm(); }
  const balk = $('ovenbalk');
  if (balk && scherm && scherm.data) balk.style.width = (scherm.data.voortgang * 100) + '%';
  naamTimer -= dt;
  $('itemnaam').style.opacity = naamTimer > 0 ? 1 : 0;

  if (!$('debug').hidden) {
    const p = speler.pos, [zon, lamp] = lichtOp(p.x, p.y + 1, p.z);
    $('debug').textContent = `${fps.toFixed(0)} beelden/s | XYZ ${p.x.toFixed(1)} ${p.y.toFixed(1)} ${p.z.toFixed(1)} | ${kolom(Math.floor(p.x), Math.floor(p.z)).bioom} | licht ${zon}/${lamp} | dag ${dagNummer} | wezens ${wezens.length} | chunks ${chunks.size}`;
  }
  werkLuchtBij(dt);
}

function lus(nu) {
  const dt = Math.max(0, Math.min((nu - vorige) / 1000, 0.05));
  fps += ((1000 / Math.max(1, nu - vorige)) - fps) * 0.05;
  vorige = nu;
  if (wereldNaam) werkChunksBij(8);
  stap(dt);
  renderer.render(scene, camera);
  requestAnimationFrame(lus);
}
requestAnimationFrame(lus);
// =============================================================
// 8b. Startscherm, wereldlijst, opslaan en laden
// =============================================================
const PANELEN = ['p-inloggen', 'p-titel', 'p-werelden', 'p-nieuw', 'p-wissen', 'p-pauze', 'p-instellingen', 'p-uitleg', 'p-ander'];
let paneel = 'p-titel', vorigPaneel = 'p-titel';
let werelden = [], keuze = null, lijstGeladen = false, bezigMetLaden = false;

function toonPaneel(id) {
  for (const p of PANELEN) $(p).hidden = p !== id;
  $('titelblok').hidden = id !== 'p-titel' && id !== 'p-inloggen';
  paneel = id;
  $('status').textContent = '';
}

// ---------- Eigen titel in blokletters ----------
const LETTERS = {
  B: ['####.', '#...#', '####.', '#...#', '####.'], L: ['#....', '#....', '#....', '#....', '#####'],
  O: ['.###.', '#...#', '#...#', '#...#', '.###.'], K: ['#...#', '#..#.', '###..', '#..#.', '#...#'],
  E: ['#####', '#....', '####.', '#....', '#####'], N: ['#...#', '##..#', '#.#.#', '#..##', '#...#'],
  W: ['#...#', '#...#', '#.#.#', '##.##', '#...#'], R: ['####.', '#...#', '####.', '#..#.', '#...#'],
  D: ['###..', '#..#.', '#...#', '#..#.', '###..']
};
(() => {
  const woord = 'BLOKKENWERELD', S = 9, c = $('titel'), g = c.getContext('2d');
  c.width = woord.length * 6 * S + S;
  c.height = 5 * S + S;
  g.imageSmoothingEnabled = false;
  const blok = (x, y) => {
    g.fillStyle = '#17140f';                       // schaduw
    g.fillRect(x + 3, y + 5, S, S);
    tegelPlaatje(g, 'steen', x, y, S, S);
    g.fillStyle = 'rgba(255,255,255,.28)';         // lichte rand
    g.fillRect(x, y, S, 1.5); g.fillRect(x, y, 1.5, S);
    g.fillStyle = 'rgba(0,0,0,.38)';               // donkere rand
    g.fillRect(x, y + S - 1.5, S, 1.5); g.fillRect(x + S - 1.5, y, 1.5, S);
  };
  [...woord].forEach((letter, i) => LETTERS[letter].forEach((rij, ry) => [...rij].forEach((t, rx) => {
    if (t === '#') blok(i * 6 * S + rx * S, ry * S);
  })));
})();

// ---------- Eigen onderwaterscène als achtergrond ----------
(() => {
  const c = $('zeebodem'), g = c.getContext('2d');
  c.width = 240; c.height = 135;
  g.imageSmoothingEnabled = false;
  const r = toevalsReeks(21);
  const koraal = Array.from({ length: 16 }, () => ({ x: Math.floor(r() * 236), h: 6 + Math.floor(r() * 16), b: 4 + Math.floor(r() * 6), k: ['#d8487a', '#e8903a', '#8a54c8', '#e6c23a', '#3fb8a0'][Math.floor(r() * 5)] }));
  const vissen = Array.from({ length: 8 }, (_, i) => ({ x: r() * 240, y: 16 + r() * 70, v: (8 + r() * 14) * (i % 2 ? 1 : -1), k: ['#f2a03a', '#e8e8f0', '#48b8e8', '#e85a5a'][i % 4] }));
  const bellen = Array.from({ length: 22 }, () => ({ x: r() * 240, y: r() * 135, v: 6 + r() * 10 }));
  let vorigeT = 0;
  function teken(nu) {
    requestAnimationFrame(teken);
    if (!zeeAan || $('menu').hidden) return;
    const t = nu / 1000, dt = Math.min(0.1, t - vorigeT);
    vorigeT = t;
    const lucht = g.createLinearGradient(0, 0, 0, 135);
    lucht.addColorStop(0, '#3a9ad8'); lucht.addColorStop(1, '#0c3f78');
    g.fillStyle = lucht; g.fillRect(0, 0, 240, 135);
    g.fillStyle = 'rgba(255,255,255,.07)';          // lichtstralen
    for (let i = 0; i < 6; i++) {
      const x = ((i * 52 + t * 4) % 300) - 30;
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 18, 0); g.lineTo(x - 30, 135); g.lineTo(x - 60, 135); g.fill();
    }
    for (let x = 0; x < 240; x += 16) {              // zeebodem
      tegelPlaatje(g, 'zand', x, 119, 16, 16);
      tegelPlaatje(g, 'zand', x, 103, 16, 16);
    }
    g.fillStyle = 'rgba(0,30,70,.45)'; g.fillRect(0, 103, 240, 16);
    for (const k of koraal) {
      g.fillStyle = k.k; g.fillRect(k.x, 103 - k.h, k.b, k.h + 2);
      g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(k.x, 103 - k.h, 1, k.h);
      g.fillStyle = k.k; g.fillRect(k.x - 2, 103 - k.h * 0.6, 2, 3); g.fillRect(k.x + k.b, 103 - k.h * 0.8, 2, 3);
    }
    for (const v of vissen) {
      v.x += v.v * dt;
      if (v.x > 260) v.x = -20; if (v.x < -20) v.x = 260;
      const y = v.y + Math.sin(t * 2 + v.x / 12) * 2, rv = v.v > 0 ? 1 : -1;
      g.fillStyle = v.k; g.fillRect(v.x, y, 7, 3); g.fillRect(v.x - rv * 2, y - 1, 2, 5);
      g.fillStyle = '#101010'; g.fillRect(v.x + (rv > 0 ? 5 : 1), y, 1, 1);
    }
    g.fillStyle = 'rgba(220,245,255,.7)';
    for (const b of bellen) {
      b.y -= b.v * dt; b.x += Math.sin(t + b.y / 9) * 0.15;
      if (b.y < -3) { b.y = 138; b.x = Math.random() * 240; }
      g.fillRect(b.x, b.y, 2, 2);
    }
  }
  requestAnimationFrame(teken);
})();

// ---------- Eigen figuur rechts (verkenner) ----------
(() => {
  const c = $('held'), g = c.getContext('2d');
  c.width = 48; c.height = 96;
  const d = (k, x, y, w, h) => { g.fillStyle = k; g.fillRect(x, y, w, h); };
  d('#2f8f9d', 6, 22, 8, 26); d('#2f8f9d', 34, 22, 8, 26);        // armen
  d('#f2d1b0', 6, 48, 8, 5); d('#f2d1b0', 34, 48, 8, 5);          // handen
  d('#2f8f9d', 14, 20, 20, 30); d('#1f6874', 14, 44, 20, 6);      // lijf
  d('#e8c23a', 14, 40, 20, 3);                                     // riem
  d('#8a5a2c', 14, 20, 3, 20); d('#8a5a2c', 31, 20, 3, 20);       // bandjes
  d('#25305a', 14, 50, 10, 34); d('#25305a', 24, 50, 10, 34);     // benen
  d('#4a2f18', 13, 84, 11, 8); d('#4a2f18', 24, 84, 11, 8);       // laarzen
  d('#e8883a', 14, 2, 20, 18);                                     // helm
  d('#c96a22', 14, 2, 20, 3); d('#c96a22', 12, 8, 2, 8); d('#c96a22', 34, 8, 2, 8);
  d('#17323c', 17, 9, 14, 7); d('#7fe0ee', 19, 10, 4, 2);         // vizier
  d('rgba(0,0,0,.18)', 24, 50, 1, 34);
})();

let zeeAan = true;
// in het pauzemenu blijft de wereld zichtbaar, op het startscherm de onderwaterscène
function achtergrond(aan) {
  zeeAan = aan;
  $('zee').hidden = !aan;
  $('menu').style.background = aan ? '#0b3a6b' : 'rgba(0,0,0,.6)';
}

// ---------- Opslag: Google Spreadsheet, of de browser bij de losse versie ----------
const LOKAAL = 'blokkenwereld2:';
let sessie = null, inlogGegevens = null;
const googleModus = () => !!(window.blokkenVanGoogle ? (window.opener && !window.opener.closed && window.opener.google) : window.google);
const ZONDER_SESSIE = ['registreer', 'inloggen', 'uitloggen'];
const nette_fout = e => String((e && e.message) || e).replace(/^(Error|Exception):\s*/, '');

// Bij Google altijd met je sessie. Is die verlopen, dan log ik stil opnieuw in, zodat je niets kwijtraakt.
async function server(functie, ...gegevens) {
  if (!googleModus() || ZONDER_SESSIE.includes(functie)) return serverRuw(functie, ...gegevens);
  const mee = () => {
    if (!sessie) throw new Error('Sessie verlopen. Log opnieuw in.');
    return [sessie.token, ...gegevens];
  };
  try {
    return await serverRuw(functie, ...mee());
  } catch (e) {
    if (!/Sessie verlopen/.test(nette_fout(e)) || !inlogGegevens) throw e;
    sessie = await serverRuw('inloggen', inlogGegevens.mail, inlogGegevens.ww);
    return serverRuw(functie, ...mee());
  }
}

function serverRuw(functie, ...gegevens) {
  return new Promise((klaar, fout) => {
    // in het eigen tabblad: praten met Google via het eerste tabblad
    const eigenVenster = !!window.blokkenVanGoogle;
    const g = eigenVenster ? (window.opener && !window.opener.closed && window.opener.google) : window.google;
    if (eigenVenster && !g) return fout(new Error('Het eerste tabblad is gesloten. Open het spel opnieuw via je Google-link.'));
    if (g && g.script) {
      g.script.run.withSuccessHandler(klaar).withFailureHandler(fout)[functie](...gegevens);
      return;
    }
    try {
      if (functie === 'lijstWerelden') {
        const uit = [];
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (!k.startsWith(LOKAAL)) continue;
          const naam = k.slice(LOKAAL.length);
          try {
            const w = JSON.parse(localStorage.getItem(k));
            uit.push({ naam, modus: w.modus, dag: w.dag, bijgewerkt: Number(localStorage.getItem('blokkentijd:' + naam)) || 0 });
          } catch (e) { /* kapotte opslag overslaan */ }
        }
        return klaar(uit);
      }
      const naam = gegevens[0].toLowerCase();
      if (functie === 'laadWereld') return klaar(localStorage.getItem(LOKAAL + naam));
      if (functie === 'verwijderWereld') {
        localStorage.removeItem(LOKAAL + naam);
        localStorage.removeItem('blokkentijd:' + naam);
        return klaar(true);
      }
      localStorage.setItem(LOKAAL + naam, gegevens[1]);
      localStorage.setItem('blokkentijd:' + naam, Date.now());
      klaar(true);
    } catch (e) { fout(e); }
  });
}

let bewaardeStand = '', lopendeOpslag = null, laadGelukt = false;
// Geeft true als de huidige stand veilig is opgeslagen
async function bewaar() {
  while (lopendeOpslag) await lopendeOpslag;
  if (!wereldNaam || !laadGelukt) return true;
  const data = spelstand();
  if (data === bewaardeStand) return true;
  $('status').textContent = 'Opslaan...';
  lopendeOpslag = (async () => {
    try {
      await server('bewaarWereld', wereldNaam, data);
      bewaardeStand = data;
      $('status').textContent = 'Opgeslagen.';
      return true;
    } catch (e) {
      $('status').textContent = 'Opslaan mislukt: ' + e.message;
      bericht('Opslaan mislukt: ' + e.message);
      return false;
    }
  })();
  const gelukt = await lopendeOpslag;
  lopendeOpslag = null;
  return gelukt;
}

// ---------- Wereldlijst ----------
const schoneNaam = tekst => tekst.toLowerCase().replace(/[^a-z0-9 _-]/g, '').trim().slice(0, 30).trim();

function tekenLijst() {
  const lijst = $('lijst');
  lijst.textContent = '';
  if (!werelden.length) el('p', 'leeg', lijst).textContent = lijstGeladen ? 'Nog geen werelden. Maak er een!' : 'Laden...';
  for (const w of werelden) {
    const r = el('div', 'wereld' + (w.naam === keuze ? ' gekozen' : ''), lijst);
    const c = el('canvas', '', r);
    c.width = c.height = 16;
    tegelPlaatje(c.getContext('2d'), w.modus === 'creatief' ? 'bankTop' : 'grasZij', 0, 0, 16, 16);
    const tekst = el('div', '', r);
    el('b', '', tekst).textContent = w.naam;
    const wanneer = w.bijgewerkt ? new Date(w.bijgewerkt).toLocaleString('nl-NL', { dateStyle: 'medium', timeStyle: 'short' }) : '';
    el('small', '', tekst).textContent = [w.modus === 'creatief' ? 'Creatief' : 'Overleven', 'dag ' + w.dag, wanneer].filter(Boolean).join(' · ');
    r.addEventListener('click', () => { keuze = w.naam; tekenLijst(); });
    r.addEventListener('dblclick', () => laad(w.naam));
  }
  $('speelwereld').disabled = $('wiswereld').disabled = !keuze;
}

async function openWerelden() {
  toonPaneel('p-werelden');
  werelden = [];
  keuze = null;
  lijstGeladen = false;
  tekenLijst();
  try {
    werelden = (await server('lijstWerelden')).sort((a, b) => b.bijgewerkt - a.bijgewerkt);
    lijstGeladen = true;
    keuze = werelden.length ? werelden[0].naam : null;
    tekenLijst();
  } catch (e) {
    lijstGeladen = true;
    tekenLijst();
    if (/Sessie verlopen/.test(nette_fout(e))) { toonPaneel('p-inloggen'); $('status').textContent = 'Je bent uitgelogd. Log opnieuw in.'; return; }
    $('status').textContent = 'Lijst ophalen mislukt: ' + nette_fout(e);
  }
}

// ---------- Wereld openen en sluiten ----------
function zaadVan(tekst) {
  if (!tekst) return Math.floor(Math.random() * 1000000);
  if (/^\d{1,9}$/.test(tekst)) return Number(tekst);
  let h = 0;
  for (const t of tekst) h = (Math.imul(h, 31) + t.charCodeAt(0)) | 0;
  return Math.abs(h) % 1000000000;
}

function maakLeeg() {
  sluitScherm();
  for (const c of chunks.values()) verwijderMeshes(c);
  chunks.clear();
  bewerkt.clear();
  blokData.clear();
  wachtrij.length = 0;
  while (wezens.length) verwijderWezen(0);
  for (const d of drops) scene.remove(d.beeld);
  drops.length = 0;
  for (const l of lonten) scene.remove(l.m);
  lonten.length = 0;
  inventaris.fill(null);
  Object.assign(speler, { leven: 20, honger: 20, uitputting: 0, lucht: 10, dood: false, vliegt: false, thuis: null, valVan: null, duw: null, pijn: 0, rent: false, sluipt: false });
  speler.pos.set(0, 60, 0);
  speler.v.set(0, 0, 0);
  camera.rotation.set(0, 0, 0);
  tijd = DAGDUUR * 0.05;
  dagNummer = 1;
  gekozen = 0;
  versie = 0;
  hakken = null;
  wereldNaam = null;
  laadGelukt = false;
  bewaardeStand = '';
  $('chat').textContent = '';
  $('dood').hidden = true;
  uiVuil = true;
}

// nieuw = { modus, zaad } voor een nieuwe wereld, anders een bestaande openen
async function laad(naam, nieuw) {
  if (bezigMetLaden) return;
  bezigMetLaden = true;
  $('status').textContent = nieuw ? 'Wereld maken...' : 'Wereld laden...';
  try {
    const tekst = await server('laadWereld', naam);
    if (nieuw && tekst) throw new Error('Er bestaat al een wereld met die naam.');
    if (!nieuw && !tekst) throw new Error('Deze wereld bestaat niet meer.');
    maakLeeg();
    if (tekst) {
      const w = JSON.parse(tekst);
      pasStandToe(w);
      if (w.speler.dood) herleef();
    } else {
      zaad = nieuw.zaad;
      modus = nieuw.modus;
    }
    await new Promise(r => setTimeout(r, 30));
    if (tekst) {
      krijgChunk(Math.floor(speler.pos.x) >> 4, Math.floor(speler.pos.z) >> 4);
      if (raaktVast(speler.pos.x, speler.pos.y, speler.pos.z, speler.straal, speler.lengte)) zetOpGrond(Math.floor(speler.pos.x), Math.floor(speler.pos.z));
    } else zetOpGrond(...veiligeStart(0, 0));
    wereldNaam = naam;
    laadGelukt = true;
    werkChunksBij(1500);
    kies(gekozen);
    $('wereldtitel').textContent = naam;
    achtergrond(false);
    toonPaneel('p-pauze');
    $('zonderopslaan').hidden = true;
    $('status').textContent = nieuw ? 'Nieuwe wereld gemaakt.' : 'Wereld geladen.';
    if (nieuw) await bewaar();   // meteen in de lijst zetten
  } catch (e) {
    // niet doorgaan: anders zou een lege wereld je opgeslagen wereld overschrijven
    $('status').textContent = 'Mislukt: ' + e.message;
  }
  bezigMetLaden = false;
}

async function sluitWereld(zonderOpslaan) {
  if (!zonderOpslaan) {
    $('afsluiten').disabled = true;
    const gelukt = await bewaar();
    $('afsluiten').disabled = false;
    if (!gelukt) { $('zonderopslaan').hidden = false; return; }
  }
  maakLeeg();
  achtergrond(true);
  await openWerelden();
}

// ---------- Knoppen ----------
$('naarwerelden').addEventListener('click', openWerelden);
$('speelwereld').addEventListener('click', () => { if (keuze) laad(keuze); });
$('naarnieuw').addEventListener('click', () => {
  let n = 1;
  while (werelden.some(w => w.naam === 'wereld ' + n)) n++;
  $('naam').value = 'wereld ' + n;
  $('zaadveld').value = '';
  toonPaneel('p-nieuw');
});
$('nieuwterug').addEventListener('click', openWerelden);
function maakNieuw() {
  const naam = schoneNaam($('naam').value);
  if (!naam) { $('status').textContent = 'Vul een naam in (letters of cijfers).'; return; }
  laad(naam, { modus: $('modus').value, zaad: zaadVan($('zaadveld').value.trim()) });
}
$('laden').addEventListener('click', maakNieuw);
for (const id of ['naam', 'zaadveld']) $(id).addEventListener('keydown', e => { if (e.key === 'Enter') maakNieuw(); });

$('wiswereld').addEventListener('click', () => {
  if (!keuze) return;
  $('wisvraag').textContent = '"' + keuze + '" wordt voorgoed verwijderd.';
  toonPaneel('p-wissen');
});
$('wisnee').addEventListener('click', openWerelden);
$('wisja').addEventListener('click', async () => {
  $('wisja').disabled = true;
  try {
    await server('verwijderWereld', keuze);
    await openWerelden();
  } catch (e) { $('status').textContent = 'Verwijderen mislukt: ' + e.message; }
  $('wisja').disabled = false;
});

for (const k of document.querySelectorAll('[data-naar]')) {
  k.addEventListener('click', () => {
    if (k.dataset.naar !== 'p-titel') vorigPaneel = paneel;
    toonPaneel(k.dataset.naar);
  });
}
for (const k of document.querySelectorAll('.terug')) k.addEventListener('click', () => toonPaneel(vorigPaneel));

$('spelen').addEventListener('click', speel);
$('opslaan').addEventListener('click', bewaar);
$('afsluiten').addEventListener('click', () => sluitWereld(false));
$('zonderopslaan').addEventListener('click', () => sluitWereld(true));

// instellingen worden onthouden in de browser (als dat mag)
function zetInstelling(id, waarde) {
  if (id === 'zicht') { zicht = waarde; $('zichtwaarde').textContent = waarde; }
  if (id === 'geluid') volume = waarde / 100;
  if (id === 'gevoel') gevoeligheid = waarde / 100;
}
for (const id of ['zicht', 'geluid', 'gevoel']) {
  try {
    const oud = localStorage.getItem('blokkeninstelling:' + id);
    if (oud !== null) { $(id).value = oud; zetInstelling(id, Number($(id).value)); }
  } catch (e) { /* niet beschikbaar */ }
  $(id).addEventListener('input', () => {
    zetInstelling(id, Number($(id).value));
    try { localStorage.setItem('blokkeninstelling:' + id, $(id).value); } catch (e) { /* niet erg */ }
  });
}
$('herleef').addEventListener('click', () => { $('dood').hidden = true; herleef(); uiVuil = true; speel(); });
$('venster').addEventListener('mousedown', e => {
  // buiten het venster klikken = weggooien
  if (e.target === $('venster') && cursor) { gooiWeg(cursor); cursor = null; tekenCursor(); }
});
setInterval(bewaar, 15000);
// ook opslaan zodra je het venster sluit of naar iets anders gaat
addEventListener('pagehide', () => { bewaar(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) bewaar(); });

// ---------- Inloggen ----------
function naarTitel() {
  $('wie').textContent = sessie ? sessie.email : '';
  toonPaneel('p-titel');
}

async function inlogActie(nieuw) {
  const mail = $('mail').value.trim(), ww = $('wachtwoord').value;
  if (!mail || !ww) { $('status').textContent = 'Vul je e-mailadres en wachtwoord in.'; return; }
  $('inlog').disabled = $('registreer').disabled = true;
  $('status').textContent = nieuw ? 'Account maken...' : 'Inloggen...';
  try {
    sessie = await server(nieuw ? 'registreer' : 'inloggen', mail, ww);
    inlogGegevens = { mail, ww };
    onthoudMail(sessie.email);
    $('wachtwoord').value = '';
    naarTitel();
  } catch (e) {
    $('status').textContent = nette_fout(e);
  }
  $('inlog').disabled = $('registreer').disabled = false;
}
$('inlog').addEventListener('click', () => inlogActie(false));
$('registreer').addEventListener('click', () => inlogActie(true));
for (const id of ['mail', 'wachtwoord']) $(id).addEventListener('keydown', e => { if (e.key === 'Enter') inlogActie(false); });
$('uitlog').addEventListener('click', async () => {
  const token = sessie && sessie.token;
  sessie = null;
  inlogGegevens = null;
  try { if (token) await server('uitloggen', token); } catch (e) { /* sessie verloopt vanzelf */ }
  toonPaneel('p-inloggen');
});

// ---------- Onthouden op dit apparaat ----------
const lokaal = !googleModus();
$('backuprij').hidden = !lokaal;
// je e-mailadres (nooit je wachtwoord) blijft ingevuld
function onthoudMail(mail) { try { localStorage.setItem('blokkenmail', mail); } catch (e) { /* niet erg */ } }
try { const m = localStorage.getItem('blokkenmail'); if (m) $('mail').value = m; } catch (e) { /* niet beschikbaar */ }

// De browser mag opgeslagen gegevens wissen als er weinig ruimte is, tenzij we vragen ze vast te houden
async function vraagVasteOpslag() {
  try {
    if (!navigator.storage || !navigator.storage.persist) return;
    const vast = (await navigator.storage.persisted()) || (await navigator.storage.persist());
    $('opslagstatus').textContent = vast
      ? 'Je werelden worden vast op dit apparaat bewaard.'
      : 'Tip: maak af en toe een back-up (Spelen \u2192 Back-up opslaan).';
  } catch (e) { /* niet beschikbaar */ }
}
if (lokaal) vraagVasteOpslag();

// Back-up als bestand op je computer
$('backupsave').addEventListener('click', () => {
  const werelden = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k.startsWith(LOKAAL)) werelden[k.slice(LOKAAL.length)] = localStorage.getItem(k);
    }
  } catch (e) { $('status').textContent = 'Back-up maken mislukt: ' + e.message; return; }
  const n = Object.keys(werelden).length;
  if (!n) { $('status').textContent = 'Er zijn nog geen werelden om op te slaan.'; return; }
  const blob = new Blob([JSON.stringify({ formaat: 'blokkenwereld-backup', versie: 1, werelden })], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'blokkenwereld-backup.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  $('status').textContent = n + ' wereld(en) opgeslagen in blokkenwereld-backup.json';
});
$('backupload').addEventListener('click', () => $('backupfile').click());
$('backupfile').addEventListener('change', async e => {
  const bestand = e.target.files[0];
  e.target.value = '';
  if (!bestand) return;
  try {
    const d = JSON.parse(await bestand.text());
    if (!d || d.formaat !== 'blokkenwereld-backup' || !d.werelden || typeof d.werelden !== 'object') throw new Error('Dit is geen back-upbestand van Blokkenwereld.');
    let teruggezet = 0, overgeslagen = 0;
    for (const [naam, tekst] of Object.entries(d.werelden)) {
      try {
        const schoon = schoneNaam(naam), w = JSON.parse(tekst);
        if (!schoon || !w || !isFinite(w.zaad) || !w.speler || !w.blokken) throw new Error('ongeldig');
        if (localStorage.getItem(LOKAAL + schoon)) throw new Error('bestaat al');   // nooit iets overschrijven
        localStorage.setItem(LOKAAL + schoon, tekst);
        localStorage.setItem('blokkentijd:' + schoon, Date.now());
        teruggezet++;
      } catch (err) { overgeslagen++; }
    }
    await openWerelden();
    $('status').textContent = teruggezet + ' wereld(en) teruggezet' + (overgeslagen ? ', ' + overgeslagen + ' overgeslagen (bestond al of ongeldig)' : '') + '.';
  } catch (err) {
    $('status').textContent = 'Back-up laden mislukt: ' + err.message;
  }
});

// Beginscherm: met Google eerst inloggen, de losse versie slaat in de browser op en heeft geen account nodig
if (!googleModus()) {
  $('accountbalk').hidden = $('uitlog').hidden = true;
  toonPaneel('p-titel');
} else if (window.blokkenSessie) {
  sessie = window.blokkenSessie;
  inlogGegevens = window.blokkenInlog;
  naarTitel();
} else {
  toonPaneel('p-inloggen');
}
// =============================================================
// 9. Aanraakscherm: vegen om te kijken, knoppen om te lopen
// =============================================================
let aanraak = false;      // wordt waar zodra je het scherm aanraakt
let vinger = null;        // de vinger die over het speelveld beweegt

el('style', '', document.head).textContent = `
  html, body { touch-action: manipulation; overscroll-behavior: none; }
  body > canvas { touch-action: none; -webkit-touch-callout: none; }
  .knop { position: fixed; width: 58px; height: 58px; display: flex; align-items: center; justify-content: center;
    background: rgba(0,0,0,.35); color: white; border: 2px solid rgba(255,255,255,.6); border-radius: 10px;
    font: bold 14px monospace; touch-action: none; -webkit-user-select: none; user-select: none; z-index: 2; }
  .knop.in { background: rgba(255,255,255,.4); }
  @media (max-width: 760px) { #onder { transform: translateX(-50%) scale(.8); transform-origin: bottom center; } }
`;

document.addEventListener('touchstart', () => {
  aanraak = true;
  if (!vergrendeld()) sleepModus = true;
}, { capture: true, passive: true });
for (const soort of ['touchstart', 'touchmove', 'touchend']) {
  document.addEventListener(soort, () => { laatsteAanraak = performance.now(); muisBijRand = null; }, { capture: true, passive: true });
}

const knoppen = el('div', '', document.body);
knoppen.hidden = true;

// weer een echte muis gebruikt (laptop met aanraakscherm): muis weer vastzetten
document.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') aanraak = false; }, { capture: true });

// plek = CSS, neer/op = wat er gebeurt bij indrukken en loslaten
function knop(tekst, plek, neer, op) {
  const k = el('div', 'knop', knoppen);
  k.textContent = tekst;
  k.style.cssText = plek;
  k.addEventListener('touchstart', e => { e.preventDefault(); k.classList.add('in'); neer(); }, { passive: false });
  const los = e => { e.preventDefault(); k.classList.remove('in'); if (op) op(); };
  k.addEventListener('touchend', los, { passive: false });
  k.addEventListener('touchcancel', los, { passive: false });
}
const houd = (tekst, plek, code) => knop(tekst, plek, () => { toetsen[code] = true; }, () => { toetsen[code] = false; });

houd('▲', 'left:74px; bottom:206px', 'KeyW');
houd('◀', 'left:10px; bottom:142px', 'KeyA');
houd('▼', 'left:74px; bottom:78px', 'KeyS');
houd('▶', 'left:138px; bottom:142px', 'KeyD');
knop('Spring', 'right:12px; bottom:142px', () => {
  toetsen.Space = true;
  // creatief: twee keer snel = vliegen aan of uit
  const nu = performance.now();
  if (creatief() && nu - laatsteSpatie < 350) { speler.vliegt = !speler.vliegt; speler.v.y = 0; laatsteSpatie = 0; }
  else laatsteSpatie = nu;
}, () => { toetsen.Space = false; });
knop('Sluip', 'right:12px; bottom:78px', () => { toetsen.ShiftLeft = !toetsen.ShiftLeft; });
knop('Tas', 'right:12px; top:10px', () => { laatLos(); openScherm('inventaris'); });
knop('II', 'right:80px; top:10px', pauze);

// ---------- Vegen = kijken, tikken = plaatsen of slaan, vasthouden = hakken ----------
const veld = renderer.domElement;
function stopVinger() {
  if (!vinger) return;
  clearTimeout(vinger.timer);
  vinger = null;
  linksVast = false;
}
veld.addEventListener('touchstart', e => {
  e.preventDefault();   // geen nagemaakte muisklikken en niet scrollen
  if (vinger || !bezig()) return;
  const t = e.changedTouches[0];
  const v = { id: t.identifier, x: t.clientX, y: t.clientY, weg: 0, begin: performance.now(), hakt: false };
  v.timer = setTimeout(() => {
    if (vinger === v && v.weg < 14 && bezig()) { v.hakt = true; linksVast = true; }
  }, 350);
  vinger = v;
}, { passive: false });

veld.addEventListener('touchmove', e => {
  e.preventDefault();
  for (const t of e.changedTouches) {
    if (!vinger || t.identifier !== vinger.id) continue;
    const dx = t.clientX - vinger.x, dy = t.clientY - vinger.y;
    vinger.x = t.clientX;
    vinger.y = t.clientY;
    vinger.weg += Math.abs(dx) + Math.abs(dy);
    if (bezig()) kijk(dx * 2.2, dy * 2.2);
  }
}, { passive: false });

function eindeVinger(e) {
  e.preventDefault();
  for (const t of e.changedTouches) {
    if (!vinger || t.identifier !== vinger.id) continue;
    const tik = e.type === 'touchend' && !vinger.hakt && vinger.weg < 14 && performance.now() - vinger.begin < 350;
    stopVinger();
    if (tik && bezig() && !sla()) gebruik();
  }
}
veld.addEventListener('touchend', eindeVinger, { passive: false });
veld.addEventListener('touchcancel', eindeVinger, { passive: false });

// knoppen alleen tonen tijdens het spelen op een aanraakscherm
setInterval(() => {
  const toon = aanraak && bezig();
  if (!toon && !knoppen.hidden) {
    // knop verdwijnt onder je vinger: niets ingedrukt laten staan
    stopVinger();
    for (const k of ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space']) toetsen[k] = false;
    knoppen.querySelectorAll('.in').forEach(k => k.classList.remove('in'));
  }
  knoppen.hidden = !toon;
}, 100);
