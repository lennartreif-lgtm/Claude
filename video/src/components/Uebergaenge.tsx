// Übergänge des Cutters in CI 2.0 "Tusche auf Papier" (23.12.2026). Eigener Code, keine Fremdquellen.
// Jeder Übergang bekommt p = 0..1 (linear in der Zeit, das Easing steckt innen). p <= 0 zeigt genau die alte Szene,
// p >= 1 genau die neue. Übungsszenen und Probe-Video: src/uebung/cutter.tsx. Wann welcher: .claude/skills/videoteam/wissen/CUTTER.md
import React from 'react';
import {AbsoluteFill, Freeze, useCurrentFrame} from 'remotion';
import {getLength, getPointAtLength} from '@remotion/paths';
import {noise2D} from '@remotion/noise';
import {Ink} from './Zeichner';
import {Kamera, Pt, MITTE, cl, mix, mixP, mixZ, io, sanft, seg, umPunkt} from './Kamera';

const P = '#F3EEE4', K = '#1B1916', G = '#8E877C';
const n1 = (v: number) => Number(v.toFixed(1));

// Bewährte Längen in Frames bei 30 fps
export const DAUER = {zoom: 18, form: 18, zahl: 20, faden: 20, blatt: 18, stehen: 18, klecks: 18, vorbei: 16} as const;

export const Vollbild: React.FC<{children?: React.ReactNode; clip?: string}> = ({children, clip}) =>
  <AbsoluteFill style={{overflow: 'hidden', ...(clip ? {clipPath: clip, WebkitClipPath: clip} : {})}}>{children}</AbsoluteFill>;
const Svg: React.FC<{children: React.ReactNode}> = ({children}) =>
  <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>{children}</svg>;

// Gleichmäßige Linie (CI 2.0). tusche: Strich mit Druck wie in den Figuren (Ink), nur für dünne offene Linien,
// geschlossene oder dicke Striche bekommen damit spitze Enden und eine Lücke.
export const Strich: React.FC<{d: string; s?: number; c?: string; z?: number; tusche?: boolean; seed?: string}> = ({d, s = 6, c = K, z = 1, tusche, seed = 'st'}) =>
  z <= 0 ? null : tusche ? <Ink d={d} size={s} color={c} p={z} seed={seed} />
    : <path d={d} fill="none" stroke={c} strokeWidth={s} strokeLinecap="round" strokeLinejoin="round" pathLength={z < 1 ? 1 : undefined} strokeDasharray={z < 1 ? `${z.toFixed(4)} 2` : undefined} />;

// ---------- Bewegungsunschärfe ohne Farbstich ----------
// CameraMotionBlur addiert Bilder mit Deckkraft 1/n, dabei rundet der Browser ab und das Papier wird sichtbar grünlich
// (in schon33_v3 gemessen: 239/233/224 wird 238/237/228). Auch 1/(i+1) nacheinander rundet sich bei 18 Bildern um 5 Stufen weg
// (Paket 36 gemessen). Darum paarweise: immer zwei Hälften mit Deckkraft 0,5, n wird auf 2, 4, 8, 16 oder 32 aufgerundet.
export const Weichzug: React.FC<{an: boolean; n?: number; verschluss?: number; children: React.ReactNode}> = ({an, n = 16, verschluss = 0.5, children}) => {
  const f = useCurrentFrame();
  if (!an) return <>{children}</>;
  const N = Math.pow(2, Math.ceil(Math.log2(Math.max(2, n))));
  const paar = (von: number, zahl: number): React.ReactNode => zahl === 1
    ? <AbsoluteFill><Freeze frame={Math.max(0, f + ((von + 0.5) / N - 0.5) * verschluss)}>{children}</Freeze></AbsoluteFill>
    : <AbsoluteFill style={{isolation: 'isolate'}}>{paar(von, zahl / 2)}<AbsoluteFill style={{opacity: 0.5}}>{paar(von + zahl / 2, zahl / 2)}</AbsoluteFill></AbsoluteFill>;
  return <>{paar(0, N)}</>;
};

// ---------- Kurven-Morph über Richtung und Länge ----------
// Mischt nicht die Punkte, sondern Richtung und Länge jedes Teilstücks. So biegt sich ein Strich wie Draht,
// statt durch sich selbst zu laufen (das Knäuel beim Klopfer in Paket 33 kam vom Mischen der Punkte).
const ABT = new Map<string, Pt[]>();
export const punkte = (d: string, n = 120): Pt[] => {
  const key = n + d;
  const da = ABT.get(key);
  if (da) return da;
  const Lg = getLength(d), pts: Pt[] = [];
  for (let i = 0; i <= n; i++) { const q = getPointAtLength(d, Math.min(Lg - 1e-3, (Lg * i) / n)); pts.push(q ? [q.x, q.y] : pts[pts.length - 1]); }
  if (ABT.size > 400) ABT.clear();
  ABT.set(key, pts);
  return pts;
};
const winkel = (a: Pt[]) => {
  const w: number[] = [];
  for (let i = 0; i < a.length - 1; i++) {
    let v = Math.atan2(a[i + 1][1] - a[i][1], a[i + 1][0] - a[i][0]);
    if (i) { while (v - w[i - 1] > Math.PI) v -= 2 * Math.PI; while (v - w[i - 1] < -Math.PI) v += 2 * Math.PI; }
    w.push(v);
  }
  return w;
};
const schwer = (a: Pt[]): Pt => [a.reduce((s, q) => s + q[0], 0) / a.length, a.reduce((s, q) => s + q[1], 0) / a.length];
const abst = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
// uL: eigener Fortschritt für die Länge (kleiner als u: erst biegen, dann wachsen)
// uP: eigener Fortschritt für den Ort (größer als u: erst auseinanderrücken, dann verformen, damit sich Striche nicht verhaken)
export const biegePunkte = (A: Pt[], B: Pt[], u: number, uL = u, uP = u): Pt[] => {
  if (u <= 0) return A;
  if (u >= 1) return B;
  const wa = winkel(A), wb = winkel(B);
  const diff = wb.reduce((s, v, i) => s + v - wa[i], 0) / wa.length;
  const kor = Math.round(diff / (2 * Math.PI)) * 2 * Math.PI; // keine unnötige volle Drehung
  const out: Pt[] = [[0, 0]];
  for (let i = 0; i < wa.length; i++) {
    const w = mix(wa[i], wb[i] - kor, u), l = mix(abst(A[i], A[i + 1]), abst(B[i], B[i + 1]), uL);
    out.push([out[i][0] + Math.cos(w) * l, out[i][1] + Math.sin(w) * l]);
  }
  const N = out.length - 1;
  // Schlussfehler verteilen: geschlossene Formen bleiben geschlossen, offene bekommen den richtigen Endabstand
  const zuA = abst(A[0], A[N]) < 1, zuB = abst(B[0], B[N]) < 1;
  if (zuA && zuB) { const ex = out[N][0], ey = out[N][1]; for (let i = 0; i <= N; i++) out[i] = [out[i][0] - (ex * i) / N, out[i][1] - (ey * i) / N]; }
  const s = schwer(out), z = mixP(schwer(A), schwer(B), uP);
  return out.map(([x, y]) => [x - s[0] + z[0], y - s[1] + z[1]]);
};
export const alsPfad = (a: Pt[], zu = false) => 'M ' + a.map(([x, y]) => `${n1(x)} ${n1(y)}`).join(' L ') + (zu ? ' Z' : '');
export const biege = (a: string, b: string, u: number, n = 120, uL = u) => (u <= 0 ? a : u >= 1 ? b : alsPfad(biegePunkte(punkte(a, n), punkte(b, n), u, uL)));

// =====================================================================================================
// 1. ZOOM DURCH EIN OBJEKT (Pupille, Nabe, Display). Die neue Szene sitzt verkleinert in der Öffnung, die Kamera fährt hinein.
//    raus = umgekehrt: aus einem Detail der neuen Szene herausfahren (dann liegt die Öffnung in der neuen Szene).
//    iris: Öffnung ist zuerst zu (Pupille, Nabe) und geht im ersten Teil der Fahrt auf. Beim Display iris={false} und die
//    neue Szene schon vorher mit <InOeffnung> ins Display legen.
// =====================================================================================================
export type Oeffnung = {x: number; y: number; r: number} | {x: number; y: number; w: number; h: number; rx?: number};
const oeffMass = (o: Oeffnung) => ('r' in o ? o.r / 1106 : Math.min(o.w / 1080, o.h / 1920));
const oeffClip = (o: Oeffnung, q: number) => 'r' in o
  ? `circle(${n1(o.r * q)}px at ${n1(o.x)}px ${n1(o.y)}px)`
  : `inset(${n1(o.y - (o.h / 2) * q)}px ${n1(1080 - o.x - (o.w / 2) * q)}px ${n1(1920 - o.y - (o.h / 2) * q)}px ${n1(o.x - (o.w / 2) * q)}px round ${o.rx ?? 0}px)`;
// grund = Grundfarbe der inneren Szene, füllt die Öffnung auch dort, wo die Szene (9:16) nicht hinreicht
export const InOeffnung: React.FC<{o: Oeffnung; q?: number; grund?: string; children: React.ReactNode}> = ({o, q = 1, grund = P, children}) => {
  const m = oeffMass(o);
  if (q <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, background: grund, clipPath: oeffClip(o, q)}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: '0 0', transform: `translate(${o.x - 540 * m}px, ${o.y - 960 * m}px) scale(${m})`}}>{children}</div>
    </div>
  );
};
export const zoomKamera = (o: Oeffnung, p: number) => {
  const u = cl(p);
  // Schwenk früh (solange das Bild weit ist, kostet er kaum Bildbewegung), Zoom logarithmisch über die ganze Zeit
  return umPunkt([o.x, o.y], mixP([o.x, o.y], MITTE, seg(u, 0, 0.6, io)), mixZ(1, 1 / oeffMass(o), 0.6 * sanft(u) + 0.4 * io(u)));
};
export const ZoomDurch: React.FC<{p: number; alt: React.ReactNode; neu: React.ReactNode; o: Oeffnung; iris?: boolean; raus?: boolean; grund?: string}> = ({p, alt, neu, o, iris = true, raus, grund}) => {
  if (p <= 0) return <Vollbild>{alt}</Vollbild>;
  if (p >= 1) return <Vollbild>{neu}</Vollbild>;
  const u = raus ? 1 - p : p;
  const aussen = raus ? neu : alt, innen = raus ? alt : neu;
  return (
    <Vollbild>
      <Kamera k={zoomKamera(o, u)}>
        {aussen}
        <InOeffnung o={'r' in o ? o : {...o, rx: (o.rx ?? 0) * (1 - seg(u, 0.88, 1, io))}} grund={grund} q={iris ? seg(u, 0.12, 0.62, sanft) : 1}>{innen}</InOeffnung>
      </Kamera>
    </Vollbild>
  );
};

// =====================================================================================================
// 2. FORM WIRD GEGENSTAND (Lenkrad wird Tacho, Uhr oder Bettgestell). Jeder Strich der alten Form hat einen Partner in der neuen.
//    a fehlt: Strich zeichnet sich neu. b fehlt: Strich zieht sich zurück. ab/bis staffeln die Teile (Anteil von p).
//    Das Hauptteil (Kreis, Rahmen) zuerst bewegen, Kleinteile 10 bis 20 Prozent später.
// =====================================================================================================
export type Teil = {a?: string; b?: string; wa?: number; wb?: number; ab?: number; bis?: number; fuell?: string; c?: string; seed?: string; tusche?: boolean};
export const FormWird: React.FC<{p: number; teile: Teil[]; hinterAlt?: (z: number) => React.ReactNode; hinterNeu?: (z: number) => React.ReactNode}> = ({p, teile, hinterAlt, hinterNeu}) => (
  <>
    {p < 0.5 && hinterAlt?.(1 - seg(p, 0, 0.4, io))}
    {p > 0.5 && hinterNeu?.(seg(p, 0.55, 1, io))}
    <Svg>{teile.map((q, i) => {
      const {a, b, wa = 6, wb = wa, ab = 0, bis = 1, fuell, c = K, tusche, seed = 'fw' + i} = q;
      if (a && b) {
        const d = biege(a, b, seg(p, ab, bis, io));
        return <g key={i}>{fuell && <path d={d} fill={fuell} />}<Strich d={d} s={mix(wa, wb, seg(p, ab, bis, io))} c={c} seed={seed} tusche={tusche} /></g>;
      }
      const z = a ? 1 - seg(p, ab, bis, io) : seg(p, ab, bis, io);
      return z <= 0 ? null : <g key={i}>{fuell && z >= 1 && <path d={(a ?? b)!} fill={fuell} />}<Strich d={(a ?? b)!} z={z} s={a ? wa : wb} c={c} seed={seed} tusche={tusche} /></g>;
    })}</Svg>
  </>
);

// =====================================================================================================
// 3. ZEICHEN WIRD ZAHL (§ wird 50). Drei Stufen, die ineinander laufen: Striche biegen sich (Kurven-Morph), werden dick,
//    und das letzte Drittel gleicht die Kontur an die echte Ziffer aus Inter Tight 800 an (Abstandsfelder gemischt,
//    daher nie Knicke oder Selbstüberschneidung). Bei p = 1 steht genau die Schriftziffer.
// =====================================================================================================
// Umrisse Inter Tight 800, Einheiten 1/1000 Schriftgröße, Grundlinie y = 0 (aus public/fonts/InterTight-var.woff2 abgetastet)
const ZIFFER: Record<string, {w: number; k: string[]}> = {
  '0': {w: 681, k: ['348,10 316,9 292,7 254,0 228,-8 194,-23 174,-35 144,-57 127,-74 107,-98 90,-122 78,-144 61,-182 52,-210 42,-254 35,-306 33,-338 33,-384 35,-420 41,-468 47,-498 60,-542 69,-564 85,-596 102,-622 123,-648 144,-669 174,-692 194,-704 212,-713 250,-726 288,-734 322,-737 360,-737 394,-734 432,-726 450,-720 476,-710 506,-693 536,-671 554,-654 578,-624 592,-604 611,-566 621,-542 633,-502 639,-474 644,-440 648,-392 648,-338 646,-306 640,-258 634,-228 621,-184 612,-162 595,-128 579,-104 558,-78 540,-59 514,-39 488,-23 456,-9 426,0 388,7', '352,-134 378,-140 388,-145 402,-154 423,-174 434,-192 441,-206 453,-238 462,-280 467,-334 467,-386 464,-432 456,-476 445,-512 430,-542 420,-556 410,-568 390,-582 368,-591 340,-594 328,-594 312,-591 298,-586 286,-579 270,-567 262,-558 250,-540 243,-528 229,-492 220,-452 215,-406 214,-344 217,-296 225,-250 236,-214 251,-184 263,-168 272,-160 282,-151 294,-144 318,-136 332,-134']},
  '1': {w: 414, k: ['372,0 197,0 197,-564 192,-563 31,-464 31,-616 210,-727 372,-728 373,-726']},
  '2': {w: 610, k: ['578,0 39,0 40,-126 306,-360 344,-397 365,-418 381,-442 393,-466 398,-490 399,-510 396,-530 389,-550 378,-566 360,-582 340,-593 320,-598 296,-600 272,-598 254,-593 240,-586 224,-573 211,-558 202,-538 197,-518 196,-497 30,-496 29,-516 33,-548 41,-580 54,-610 70,-636 89,-660 112,-681 130,-693 156,-708 174,-716 204,-726 238,-733 262,-736 298,-737 334,-736 360,-733 408,-722 440,-710 466,-697 486,-684 507,-666 526,-646 536,-632 551,-606 561,-578 567,-550 569,-528 568,-494 563,-466 553,-436 542,-414 529,-392 513,-370 491,-342 470,-320 424,-274 284,-147 283,-142 284,-141 578,-141']},
  '3': {w: 639, k: ['336,10 296,10 274,8 244,4 220,-1 202,-6 170,-18 146,-30 126,-42 110,-53 88,-74 68,-96 58,-112 48,-130 40,-152 35,-170 31,-198 32,-214 206,-213 209,-196 215,-182 222,-172 240,-155 260,-143 272,-139 298,-134 316,-133 348,-136 372,-144 384,-150 396,-159 407,-172 415,-184 419,-194 422,-208 422,-226 420,-242 415,-254 408,-266 399,-276 388,-285 364,-297 352,-301 328,-306 302,-307 232,-307 231,-308 232,-432 318,-433 346,-438 364,-446 380,-456 390,-464 401,-478 407,-492 410,-502 411,-518 410,-532 404,-552 396,-566 386,-577 366,-590 344,-598 318,-600 290,-598 276,-594 262,-589 246,-579 234,-569 226,-560 219,-548 215,-536 212,-517 44,-518 45,-534 49,-562 59,-594 71,-618 80,-632 98,-654 110,-666 134,-685 148,-694 176,-709 194,-716 220,-725 242,-730 264,-734 298,-737 338,-737 378,-733 422,-723 456,-710 484,-695 512,-674 536,-650 556,-622 567,-600 573,-584 578,-562 580,-544 580,-514 578,-498 575,-486 566,-462 550,-438 540,-427 520,-410 504,-400 482,-390 464,-384 438,-379 437,-374 438,-373 478,-366 508,-356 530,-345 556,-327 574,-308 591,-280 601,-254 605,-236 607,-214 605,-176 598,-148 592,-132 579,-108 569,-94 550,-72 534,-58 514,-43 496,-32 468,-18 448,-10 398,3 370,7']},
  '4': {w: 662, k: ['550,0 382,0 382,-120 380,-120 32,-120 31,-122 31,-258 330,-728 550,-728 550,-726 550,-260 637,-258 637,-122 636,-120 550,-120', '385,-260 385,-540 380,-541 205,-266 205,-260']},
  '5': {w: 633, k: ['328,10 278,8 230,0 192,-12 176,-19 152,-32 136,-42 118,-55 89,-84 68,-114 59,-132 52,-150 44,-184 42,-214 212,-214 213,-212 217,-188 225,-170 238,-156 252,-144 272,-134 296,-127 318,-126 346,-128 362,-133 376,-139 392,-151 404,-162 414,-176 422,-192 427,-208 430,-228 430,-250 428,-270 423,-288 414,-306 404,-321 388,-336 372,-347 358,-353 342,-357 318,-359 292,-357 276,-353 258,-345 240,-334 223,-318 214,-306 59,-336 90,-726 91,-728 556,-728 557,-726 556,-585 236,-585 235,-584 220,-414 223,-414 240,-435 262,-453 292,-469 312,-476 336,-481 374,-483 410,-481 446,-473 476,-461 502,-445 528,-425 545,-406 562,-384 578,-354 589,-326 596,-296 600,-264 600,-232 598,-208 592,-178 586,-158 573,-128 556,-100 540,-80 520,-60 496,-41 468,-24 448,-14 416,-3 396,2 358,8']},
  '6': {w: 650, k: ['346,10 310,9 276,5 248,-1 220,-10 194,-21 168,-36 146,-52 122,-74 104,-94 87,-120 71,-150 57,-184 47,-218 39,-258 35,-294 33,-328 33,-374 36,-418 41,-456 49,-494 60,-530 73,-564 89,-594 105,-620 124,-644 150,-670 172,-687 198,-704 226,-717 256,-727 292,-734 322,-737 376,-736 406,-731 428,-726 448,-719 474,-708 496,-695 516,-682 534,-667 549,-652 569,-626 583,-604 593,-582 601,-560 607,-534 609,-518 438,-517 436,-518 429,-540 420,-554 408,-565 390,-577 366,-585 348,-587 324,-587 300,-582 280,-573 268,-564 259,-556 244,-538 231,-514 219,-480 211,-442 207,-402 207,-376 211,-376 219,-390 229,-406 241,-420 254,-432 286,-453 318,-467 352,-476 376,-479 414,-479 444,-475 458,-472 476,-466 496,-458 522,-443 546,-424 568,-400 589,-368 602,-340 613,-298 617,-264 617,-228 615,-208 609,-176 604,-160 593,-134 581,-112 563,-86 550,-73 534,-57 512,-40 490,-26 464,-14 434,-3 410,3 376,8', '352,-126 372,-131 394,-141 410,-154 425,-170 436,-188 444,-210 447,-232 446,-262 442,-280 433,-300 422,-316 404,-334 388,-345 368,-353 344,-357 318,-356 300,-352 280,-343 262,-331 245,-312 233,-292 226,-272 223,-248 223,-226 228,-202 236,-184 249,-164 264,-149 284,-137 304,-129 326,-126']},
  '7': {w: 563, k: ['252,0 71,0 362,-578 364,-584 362,-585 22,-585 21,-586 21,-726 22,-728 546,-727 546,-584']},
  '8': {w: 653, k: ['346,10 308,10 282,8 250,4 226,-1 204,-7 176,-17 146,-31 130,-40 114,-50 92,-69 71,-90 62,-102 48,-126 42,-142 35,-168 34,-182 34,-218 41,-250 55,-280 74,-308 100,-333 116,-344 132,-354 164,-367 196,-376 196,-380 168,-387 144,-398 130,-407 108,-424 97,-436 80,-460 70,-482 64,-500 60,-524 59,-540 62,-572 67,-592 73,-608 86,-632 105,-656 128,-677 156,-696 188,-712 220,-723 254,-731 288,-736 346,-737 364,-736 400,-731 418,-727 448,-718 470,-709 494,-697 518,-682 532,-670 550,-652 567,-630 580,-606 585,-594 589,-580 593,-556 593,-526 588,-496 578,-470 562,-444 544,-424 522,-406 510,-399 488,-388 458,-380 457,-376 480,-370 500,-363 520,-354 538,-343 556,-330 573,-314 587,-296 597,-282 604,-268 612,-250 617,-230 620,-208 620,-184 618,-168 613,-148 606,-128 591,-102 572,-80 560,-67 538,-50 510,-32 478,-17 440,-4 390,6', '341,-434 362,-438 376,-444 394,-457 409,-474 416,-488 421,-508 422,-522 419,-546 415,-556 403,-576 394,-585 376,-597 354,-605 342,-607 322,-608 298,-605 276,-597 266,-590 250,-576 243,-566 237,-554 232,-536 231,-516 234,-496 243,-476 250,-466 264,-452 276,-444 288,-439 306,-434 326,-433', '344,-116 364,-119 386,-128 406,-142 422,-162 431,-180 435,-198 435,-224 432,-238 425,-256 414,-272 404,-282 382,-296 364,-303 344,-307 318,-308 292,-304 272,-297 258,-289 240,-272 230,-260 222,-242 218,-226 217,-206 220,-186 228,-166 239,-150 252,-138 270,-127 290,-119 304,-116 326,-115']},
  '9': {w: 650, k: ['332,11 294,11 270,9 244,5 224,0 206,-6 178,-18 160,-28 136,-44 114,-63 99,-78 84,-98 72,-116 60,-140 50,-166 46,-182 41,-210 214,-211 219,-194 226,-180 236,-168 248,-157 262,-149 278,-143 292,-140 312,-139 328,-139 350,-144 364,-150 378,-158 392,-170 402,-182 411,-196 419,-212 431,-246 439,-282 443,-320 444,-353 440,-352 424,-326 403,-302 382,-285 352,-268 328,-259 294,-251 256,-248 216,-251 182,-259 154,-270 128,-286 105,-304 83,-328 64,-356 49,-388 40,-416 35,-446 33,-476 34,-506 38,-536 47,-570 57,-594 70,-618 88,-642 112,-667 126,-679 152,-697 170,-707 198,-720 220,-727 252,-734 288,-738 320,-739 352,-737 388,-731 416,-724 440,-715 468,-702 492,-686 516,-667 536,-646 556,-620 572,-594 586,-564 598,-530 604,-508 612,-466 616,-424 617,-376 616,-330 612,-290 606,-254 596,-214 584,-180 570,-148 552,-118 535,-94 512,-68 488,-46 460,-27 426,-10 394,1 364,7', '329,-372 352,-376 372,-385 390,-398 405,-414 417,-434 425,-456 428,-478 427,-506 422,-526 413,-546 403,-562 386,-579 368,-590 348,-598 324,-602 300,-601 278,-596 260,-588 242,-575 224,-556 214,-538 207,-518 204,-494 204,-470 209,-448 218,-426 229,-410 244,-395 264,-382 282,-375 304,-371']},
};
// Mittellinien der Ziffern (Zielstriche des Morphs), Strichstärke etwa 150
const SECHS = 'M 530 -535 C 505 -620 430 -662 340 -662 C 190 -662 110 -540 110 -340 C 110 -160 190 -65 330 -65 C 460 -65 545 -140 545 -235 C 545 -335 460 -400 345 -400 C 240 -400 150 -340 120 -260';
const MITTELLINIE: Record<string, string[]> = {
  '0': ['M 340 -655 C 180 -655 110 -540 110 -364 C 110 -188 180 -72 340 -72 C 500 -72 571 -188 571 -364 C 571 -540 500 -655 340 -655'],
  '1': ['M 80 -565 L 262 -650 L 262 -75'],
  '2': ['M 115 -500 C 115 -600 190 -662 300 -662 C 420 -662 490 -600 490 -510 C 490 -420 420 -370 130 -75 L 510 -75'],
  '3': ['M 110 -530 C 130 -620 210 -662 310 -662 C 420 -662 495 -610 495 -530 C 495 -450 430 -390 270 -385 C 440 -380 530 -320 530 -215 C 530 -120 440 -65 315 -65 C 200 -65 115 -115 95 -205'],
  '4': ['M 370 -660 L 100 -215 L 590 -215', 'M 450 -650 L 450 -75'],
  '5': ['M 520 -655 L 170 -655 L 140 -360 C 190 -420 250 -430 320 -430 C 460 -430 545 -360 545 -245 C 545 -130 450 -65 320 -65 C 200 -65 120 -115 100 -200'],
  '6': [SECHS],
  '7': ['M 75 -655 L 480 -655 L 205 -75'],
  '8': ['M 327 -385 C 200 -385 125 -450 125 -530 C 125 -610 200 -662 327 -662 C 455 -662 530 -610 530 -530 C 530 -450 455 -385 327 -385 C 180 -385 95 -310 95 -215 C 95 -125 180 -65 327 -65 C 475 -65 560 -125 560 -215 C 560 -310 475 -385 327 -385'],
  '9': [SECHS.replace(/(-?\d+) (-?\d+)/g, (_, x, y) => `${650 - Number(x)} ${-727 - Number(y)}`)],
};
// Paragraf als zwei verschränkte S, gleiche Einheiten (Breite 580). Eigene Zeichen: Striche oben beginnen lassen.
// kern: Anteil je Strich, der zur Ziffer wird; der Rest zieht sich vorher ein (beim § wird aus dem Bogen unten links die 0,
// der Haken verschwindet; ein S, das sich ganz zum O biegen muss, liefe in der Mitte durch eine gerade Linie).
export type Zeichen = {w: number; striche: string[]; kern?: number[]};
export const PARAGRAF: Zeichen = {w: 580, kern: [1, 0.42], striche: [
  'M 435 -615 C 420 -690 360 -727 290 -727 C 200 -727 140 -675 140 -600 C 140 -510 230 -470 310 -425 C 400 -375 450 -330 450 -275 C 450 -230 405 -198 342 -194',
  'M 238 -466 C 175 -462 130 -430 130 -385 C 130 -330 180 -285 270 -235 C 350 -190 440 -150 440 -60 C 440 15 380 67 290 67 C 220 67 160 30 145 -45',
]};
// Zeichen als ruhende oder sich zeichnende Striche (z = 0..1), deckungsgleich mit ZeichenWirdZahl bei p = 0
export const ZeichenStriche: React.FC<{x: number; y: number; size?: number; zeichen?: Zeichen; strich?: number; c?: string; z?: number}> =
  ({x, y, size = 320, zeichen = PARAGRAF, strich = 26, c = K, z = 1}) => (
    <Svg>{zeichen.striche.map((d, i) => {
      const q = cl(z * zeichen.striche.length - i);
      const pts = punkte(d, 100).slice(0, Math.max(2, Math.ceil(101 * q))).map(([a, b]): Pt => [x + ((a - zeichen.w / 2) * size) / 1000, y + (b * size) / 1000]);
      return q <= 0 ? null : <path key={i} d={alsPfad(pts)} fill="none" stroke={c} strokeWidth={strich} strokeLinecap="round" strokeLinejoin="round" />;
    })}</Svg>
  );
const neuTeilen = (q: Pt[], n: number): Pt[] => Array.from({length: n + 1}).map((_, i) => {
  const v = (i * (q.length - 1)) / n, a = Math.min(q.length - 2, Math.floor(v));
  return mixP(q[a], q[a + 1], v - a);
});
const zahlen = (s: string): Pt[] => s.split(' ').map((q) => q.split(',').map(Number) as Pt);
const segAbst = (x: number, y: number, a: Pt, b: Pt) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy;
  const t = L2 ? cl(((x - a[0]) * dx + (y - a[1]) * dy) / L2) : 0;
  const ex = x - a[0] - t * dx, ey = y - a[1] - t * dy;
  return ex * ex + ey * ey;
};
const SCHRITT = 9, FX0 = -108, FY0 = -855, FNX = 108, FNY = 116;
const FELD = new Map<string, Float32Array>();
const zifferFeld = (z: string) => {
  const da = FELD.get(z);
  if (da) return da;
  const ks = ZIFFER[z].k.map(zahlen), f = new Float32Array(FNX * FNY);
  for (let j = 0; j < FNY; j++) for (let i = 0; i < FNX; i++) {
    const x = FX0 + i * SCHRITT, y = FY0 + j * SCHRITT;
    let d = 1e9, innen = false;
    for (const k of ks) for (let q = 0; q < k.length; q++) {
      const a = k[q], b = k[(q + 1) % k.length];
      d = Math.min(d, segAbst(x, y, a, b));
      if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) innen = !innen;
    }
    f[j * FNX + i] = innen ? -Math.sqrt(d) : Math.sqrt(d);
  }
  FELD.set(z, f);
  return f;
};
// Höhenlinie phi = 0 als geschlossene Pfade (Marching Squares, Innenseite immer links)
const hoehenlinie = (f: Float32Array) => {
  const naechste = new Map<number, {zu: number; x: number; y: number}>();
  const ka = (i: number, j: number, senk: boolean) => (j * FNX + i) * 2 + (senk ? 1 : 0);
  for (let j = 0; j < FNY - 1; j++) for (let i = 0; i < FNX - 1; i++) {
    const a = f[j * FNX + i], b = f[j * FNX + i + 1], c = f[(j + 1) * FNX + i + 1], d = f[(j + 1) * FNX + i];
    const fall = (a < 0 ? 1 : 0) | (b < 0 ? 2 : 0) | (c < 0 ? 4 : 0) | (d < 0 ? 8 : 0);
    if (fall === 0 || fall === 15) continue;
    const O = {k: ka(i, j, false), x: i + a / (a - b), y: j}, U = {k: ka(i, j + 1, false), x: i + d / (d - c), y: j + 1};
    const Li = {k: ka(i, j, true), x: i, y: j + a / (a - d)}, Re = {k: ka(i + 1, j, true), x: i + 1, y: j + b / (b - c)};
    const s = (v: typeof O, n: typeof O) => naechste.set(v.k, {zu: n.k, x: v.x, y: v.y});
    switch (fall) {
      case 1: s(O, Li); break; case 2: s(Re, O); break; case 3: s(Re, Li); break; case 4: s(U, Re); break;
      case 5: s(O, Li); s(U, Re); break; case 6: s(U, O); break; case 7: s(U, Li); break; case 8: s(Li, U); break;
      case 9: s(O, U); break; case 10: s(Re, O); s(Li, U); break; case 11: s(Re, U); break; case 12: s(Li, Re); break;
      case 13: s(O, Re); break; case 14: s(Li, O); break;
    }
  }
  let d = '';
  while (naechste.size) {
    const start = naechste.keys().next().value as number;
    let k = start, erst = true;
    for (;;) {
      const e = naechste.get(k);
      if (!e) break;
      naechste.delete(k);
      d += `${erst ? 'M' : 'L'} ${(FX0 + e.x * SCHRITT).toFixed(1)} ${(FY0 + e.y * SCHRITT).toFixed(1)} `;
      erst = false;
      k = e.zu;
    }
    d += 'Z ';
  }
  return d;
};
export const zahlBreite = (zahl: string, size: number) => [...zahl].reduce((s, z) => s + ZIFFER[z].w * (size / 1000), 0);
// x = Mitte, y = Grundlinie. zeichen in 1/1000 von zSize. Zeichen und Zahl dürfen an verschiedenen Orten stehen.
export const ZeichenWirdZahl: React.FC<{p: number; zahl: string; x: number; y: number; size?: number; zeichen?: Zeichen; zx?: number; zy?: number; zSize?: number; zStrich?: number; c?: string}> =
  ({p, zahl, x, y, size = 320, zeichen = PARAGRAF, zx = x, zy = y, zSize = size, zStrich = 26, c = K}) => {
    const s = size / 1000, zs = zSize / 1000;
    let lauf = x - zahlBreite(zahl, size) / 2;
    const ziffern = [...zahl].map((z) => { const q = {z, x: lauf}; lauf += ZIFFER[z].w * s; return q; });
    if (p >= 1) return <Svg>{ziffern.map((q, i) => <path key={i} transform={`translate(${q.x} ${y}) scale(${s})`} fillRule="evenodd" fill={c} d={ZIFFER[q.z].k.map((k) => `M ${k} Z`).join(' ')} />)}</Svg>;
    const quellen = zeichen.striche.map((d) => punkte(d, 100).map(([a, b]): Pt => [zx + (a - zeichen.w / 2) * zs, zy + b * zs]));
    const ziele = ziffern.flatMap((q, zi) => MITTELLINIE[q.z].map((d) => ({zi, pts: punkte(d, 100).map(([a, b]): Pt => [q.x + a * s, y + b * s])})));
    const n = Math.max(quellen.length, ziele.length);
    const u = seg(p, 0.08, 0.8, io);
    const uP = seg(p, 0, 0.55, io);
    const w = mix(zStrich, 150 * s, seg(p, 0.3, 0.85, io));
    const b = seg(p, 0.66, 1, io);
    // Mehr Ziele als Quellen: ein Strich teilt sich. Mehr Quellen als Ziele: Striche verschmelzen.
    const paare = Array.from({length: n}).map((_, i) => {
      const qi = Math.min(quellen.length - 1, Math.floor((i * quellen.length) / n)), zi = Math.min(ziele.length - 1, Math.floor((i * ziele.length) / n));
      const Q = quellen[qi], kern = zeichen.kern?.[qi] ?? 1, k = Math.round(100 * kern);
      if (kern >= 1) return {zi: ziele[zi].zi, pts: biegePunkte(Q, ziele[zi].pts, u, u, uP)};
      // Haken hängt am Ende des Kernstücks und zieht sich im ersten Viertel dorthin zurück
      const rest = Q.slice(k, k + 1 + Math.round((100 - k) * (1 - seg(p, 0, 0.26, io))));
      const pts = biegePunkte(neuTeilen(Q.slice(0, k + 1), 100), ziele[zi].pts, u, u, uP), e = pts[pts.length - 1];
      return {zi: ziele[zi].zi, pts: rest.length > 1 ? [...pts, ...rest.slice(1).map(([a, b]): Pt => [a - rest[0][0] + e[0], b - rest[0][1] + e[1]])] : pts};
    });
    if (b <= 0) return <Svg>{paare.map((q, i) => <path key={i} d={alsPfad(q.pts)} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />)}</Svg>;
    return (
      <Svg>{ziffern.map((q, i) => {
        const Z = zifferFeld(q.z), f = new Float32Array(FNX * FNY);
        const st = paare.filter((r) => r.zi === i).map((r) => r.pts.map(([a, e]): Pt => [(a - q.x) / s, (e - y) / s]));
        for (let j = 0; j < FNY; j++) for (let k = 0; k < FNX; k++) {
          const X = FX0 + k * SCHRITT, Y = FY0 + j * SCHRITT;
          let d = 1e9;
          for (const r of st) for (let m = 0; m < r.length - 1; m++) d = Math.min(d, segAbst(X, Y, r[m], r[m + 1]));
          f[j * FNX + k] = mix(Math.sqrt(d) - w / s / 2, Z[j * FNX + k], b) || 1e-4;
        }
        return <path key={i} transform={`translate(${n1(q.x)} ${y}) scale(${s})`} fillRule="evenodd" fill={c} d={hoehenlinie(f)} />;
      })}</Svg>
    );
  };

// =====================================================================================================
// 4. FADEN: eine Linie der alten Szene bleibt stehen, biegt sich in die neue Szene und zieht deren Zeichnung nach sich.
//    alt(z) und neu(z) zeichnen sich mit z = 0..1 (gleiche Vereinbarung wie "zeichnen" in TiereWelt/StartWelt), ohne den Faden.
// =====================================================================================================
// Szene versinkt hinter einer waagrechten Linie (z 1 = steht, 0 = weg). Sauberer als viele Striche gleichzeitig zurückzuziehen,
// das hinterlässt in der Mitte Krümel.
export const Versinken: React.FC<{z: number; y: number; hoehe: number; children: React.ReactNode}> = ({z, y, hoehe, children}) =>
  z <= 0 ? null : z >= 1 ? <>{children}</> : <Vollbild clip={`inset(0px 0px ${1920 - y}px 0px)`}><div style={{position: 'absolute', inset: 0, transform: `translateY(${n1((1 - z) * hoehe)}px)`}}>{children}</div></Vollbild>;
export const Faden: React.FC<{p: number; alt: (z: number) => React.ReactNode; neu: (z: number) => React.ReactNode; a: string; b: string; wa?: number; wb?: number; c?: string; fuell?: string; tusche?: boolean}> =
  ({p, alt, neu, a, b, wa = 6, wb = wa, c = K, fuell, tusche}) => {
    const u = seg(p, 0.2, 0.8, io);
    const d = biege(a, b, u, 160, u * u); // erst biegen, dann wachsen, sonst läuft der Strich aus dem Bild
    const zA = 1 - seg(p, 0, 0.34, io), zN = seg(p, 0.6, 1, io);
    return (
      <Vollbild>
        {zA > 0 && alt(zA)}
        <Svg>{fuell && u >= 1 && <path d={b} fill={fuell} />}</Svg>
        {zN > 0 && neu(zN)}
        <Svg><Strich d={d} s={mix(wa, wb, u)} c={c} seed="faden" tusche={tusche} /></Svg>
      </Vollbild>
    );
  };

// =====================================================================================================
// 5. BLATT UMBLÄTTERN: Falzlinie läuft schräg von der Ecke unten rechts nach links und richtet sich auf.
//    Die Rückseite ist die echte Spiegelung an der Falz, Schattierung nur als Tuschelinien (keine Schatten, CI 2.0).
// =====================================================================================================
const halbebene = (q: Pt[], n: Pt, c: number): Pt[] => { // Teil des Vielecks mit punkt·n > c
  const out: Pt[] = [];
  q.forEach((a, i) => {
    const b = q[(i + 1) % q.length], da = a[0] * n[0] + a[1] * n[1] - c, db = b[0] * n[0] + b[1] * n[1] - c;
    if (da > 0) out.push(a);
    if (da > 0 !== db > 0) out.push(mixP(a, b, da / (da - db)));
  });
  return out;
};
const vieleck = (q: Pt[]) => (q.length < 3 ? 'polygon(0px 0px, 0px 0px, 0px 0px)' : `polygon(${q.map(([x, y]) => `${n1(x)}px ${n1(y)}px`).join(', ')})`);
export const Umblaettern: React.FC<{p: number; alt: React.ReactNode; neu: React.ReactNode; box?: {x: number; y: number; w: number; h: number}; neigung?: number}> =
  ({p, alt, neu, box = {x: 0, y: 0, w: 1080, h: 1920}, neigung = 24}) => {
    if (p <= 0) return <Vollbild>{alt}</Vollbild>;
    if (p >= 1) return <Vollbild>{neu}</Vollbild>;
    const u = 0.5 * Math.pow(p, 1.7) + 0.25 * (1 - Math.cos(Math.PI * p)); // weich los, kaum bremsen: das Blatt verlässt das Bild
    const th = (neigung * Math.pow(1 - u, 1.2) * Math.PI) / 180;
    const n: Pt = [Math.cos(th), Math.sin(th)], t: Pt = [-n[1], n[0]];
    const {x, y, w, h} = box;
    const blatt: Pt[] = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
    const ecke = (x + w) * n[0] + (y + h) * n[1];
    const c = mix(ecke, (x - 40) / 2, u);
    const spiegel = ([a, b]: Pt): Pt => { const d = 2 * (a * n[0] + b * n[1] - c); return [a - d * n[0], b - d * n[1]]; };
    const vorn = halbebene(blatt, [-n[0], -n[1]], -c), lappen = halbebene(blatt, n, c).map(spiegel);
    const falz = (ab: number) => { const q: Pt = [n[0] * (c - ab), n[1] * (c - ab)]; const l = 2600; return `M ${n1(q[0] - t[0] * l)} ${n1(q[1] - t[1] * l)} L ${n1(q[0] + t[0] * l)} ${n1(q[1] + t[1] * l)}`; };
    const id = 'lap' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
    return (
      <Vollbild>
        {neu}
        <Vollbild clip={vieleck(vorn)}>{alt}</Vollbild>
        {lappen.length > 2 && <Svg>
          <clipPath id={id}><path d={alsPfad(lappen, true)} /></clipPath>
          <path d={alsPfad(lappen, true)} fill={P} />
          <g clipPath={`url(#${id})`}>{[14, 30, 50, 76].map((ab, i) => <path key={ab} d={falz(ab)} stroke={G} strokeWidth={3 - i * 0.5} fill="none" />)}</g>
          <path d={alsPfad(lappen, true)} fill="none" stroke={K} strokeWidth={6} strokeLinejoin="round" />
        </Svg>}
      </Vollbild>
    );
  };

// =====================================================================================================
// 6. OBJEKT BLEIBT, WELT GLEITET: das Leitmotiv steht im Bild, die alte Welt fährt hinaus, die neue herein.
//    Beide Welten ohne das Objekt zeichnen. Eine gemeinsame Boden- oder Horizontlinie auf gleicher Höhe hält beide zusammen.
//    Das Objekt neigt sich leicht gegen die Fahrt (höchstens neige Grad) und steht am Ende wieder gerade.
// =====================================================================================================
export const ObjektBleibt: React.FC<{p: number; alt: React.ReactNode; neu: React.ReactNode; objekt: React.ReactNode; fuss: Pt; richtung?: 1 | -1; neige?: number; vonFuss?: Pt; grund?: string}> =
  ({p, alt, neu, objekt, fuss, richtung = 1, neige = 3, vonFuss = fuss, grund = P}) => {
    const u = seg(p, 0, 1, (v) => 0.5 * io(v) + 0.5 * sanft(v));
    const tempo = Math.sin(Math.PI * cl(p)) ** 2;
    const nach = p > 0.7 && p < 1 ? -0.35 * Math.sin((Math.PI * (p - 0.7)) / 0.3) : 0; // schwingt kurz nach
    const f = mixP(vonFuss, fuss, u);
    return (
      <Vollbild>
        <AbsoluteFill style={{background: grund}} />
        {p < 1 && <div style={{position: 'absolute', inset: 0, transform: `translateX(${-Math.round(1080 * u) * richtung}px)`}}><Vollbild>{alt}</Vollbild></div>}
        {p > 0 && <div style={{position: 'absolute', inset: 0, transform: `translateX(${(1080 - Math.round(1080 * u)) * richtung}px)`}}><Vollbild>{neu}</Vollbild></div>}
        <div style={{position: 'absolute', inset: 0, transformOrigin: `${fuss[0]}px ${fuss[1]}px`, transform: `translate(${n1(f[0] - fuss[0])}px, ${n1(f[1] - fuss[1])}px) rotate(${(neige * (tempo + nach) * richtung).toFixed(3)}deg)`}}>{objekt}</div>
      </Vollbild>
    );
  };

// =====================================================================================================
// 7. TUSCHEFLÄCHE: ein Klecks wächst aus einem Punkt und wird zur neuen Szene. Die Tusche läuft voraus (band),
//    die neue Szene öffnet sich darin. Bei der Umkehrung (neue Szene auf Tuschegrund) ist die innere Kante unsichtbar.
// =====================================================================================================
const klecks = (m: Pt, r: number, rau: number, seed: string) => {
  const N = 72, pts: Pt[] = [];
  for (let i = 0; i < N; i++) {
    const w = (i / N) * 2 * Math.PI, cx = Math.cos(w), cy = Math.sin(w);
    const finger = Math.pow(cl(0.5 + 0.5 * noise2D(seed + 'f', cx * 1.7, cy * 1.7)), 2) * 0.8;
    const q = Math.max(0, r * (1 + rau * (0.35 * noise2D(seed, cx * 1.3, cy * 1.3) + finger)));
    pts.push([m[0] + cx * q, m[1] + cy * q]);
  }
  // geschlossene glatte Kurve durch die Punkte
  let d = `M ${n1((pts[N - 1][0] + pts[0][0]) / 2)} ${n1((pts[N - 1][1] + pts[0][1]) / 2)}`;
  for (let i = 0; i < N; i++) { const a = pts[i], b = pts[(i + 1) % N]; d += ` Q ${n1(a[0])} ${n1(a[1])} ${n1((a[0] + b[0]) / 2)} ${n1((a[1] + b[1]) / 2)}`; }
  return d + ' Z';
};
export const Tuscheflaeche: React.FC<{p: number; alt: React.ReactNode; neu: React.ReactNode; von: Pt; band?: number; start?: number; seed?: string}> = ({p, alt, neu, von, band = 0.22, start = 0, seed = 'tf'}) => {
  if (p <= 0) return <Vollbild>{alt}</Vollbild>;
  if (p >= 1) return <Vollbild>{neu}</Vollbild>;
  const weit = Math.max(...([[0, 0], [1080, 0], [0, 1920], [1080, 1920]] as Pt[]).map((e) => abst(e, von))) * 1.12;
  // Radius wächst mit p hoch 1,8: zögerlicher Tropfen, dann Schwung
  const r = (q: number) => start * Math.min(1, q * 8) + (weit - start) * Math.pow(cl(q), 1.8);
  const rau = (q: number) => 0.5 * (1 - 0.55 * cl(q));
  const q1 = p / (1 - band / 2), q2 = band > 0 ? (p - band) / (1 - band) : p;
  return (
    <Vollbild>
      {alt}
      {band > 0 && <Svg><path d={klecks(von, r(cl(q1)), rau(q1), seed)} fill={K} /></Svg>}
      {q2 > 0 && <Vollbild clip={`path('${klecks(von, r(cl(q2)), rau(q2), seed + '2')}')`}>{neu}</Vollbild>}
    </Vollbild>
  );
};

// =====================================================================================================
// 8. VORBEIFAHRT (verdeckter Schnitt): ein großer Gegenstand fährt dicht an der Kamera vorbei, hinter ihm steht die neue Szene.
//    naht = x-Lage im Gegenstand (0 bis breite), an der er die volle Bildhöhe verdeckt; dort wird umgeschaltet.
// =====================================================================================================
export const Vorbeifahrt: React.FC<{p: number; alt: React.ReactNode; neu: React.ReactNode; gegenstand: React.ReactNode; breite: number; naht?: number; richtung?: 1 | -1}> =
  ({p, alt, neu, gegenstand, breite, naht = breite / 2, richtung = 1}) => {
    if (p <= 0) return <Vollbild>{alt}</Vollbild>;
    if (p >= 1) return <Vollbild>{neu}</Vollbild>;
    const u = 0.7 * p + 0.3 * io(p); // fast gleichmäßig: Fahrzeuge bremsen nicht im Bild
    const x = richtung === 1 ? mix(-breite, 1080, u) : mix(1080, -breite, u);
    const s = Math.round(cl((x + naht) / 1080) * 1080);
    const links = richtung === 1 ? neu : alt, rechts = richtung === 1 ? alt : neu;
    return (
      <Vollbild>
        {links}
        <Vollbild clip={`inset(0px 0px 0px ${s}px)`}>{rechts}</Vollbild>
        <div style={{position: 'absolute', left: 0, top: 0, width: breite, height: 1920, transform: `translateX(${n1(x)}px)`}}>{gegenstand}</div>
      </Vollbild>
    );
  };
