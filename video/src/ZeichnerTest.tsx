import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {siWhatsapp, siInstagram, siFacebook, siTiktok} from 'simple-icons';
import {C} from './theme';
import {Fig, Txt, Abs, BoilDefs} from './components/Kit';
import {InkFig, Ink, morphPath, Brand, Prop3D} from './components/Zeichner';

// Probebild für den Zeichner-Baukasten: links alt (Fig), rechts neu (InkFig), Formwandlung, App-Zeichen, 3D-Sticker
const PHONE = 'M 40 0 L 160 0 Q 200 0 200 40 L 200 320 Q 200 360 160 360 L 40 360 Q 0 360 0 320 L 0 40 Q 0 0 40 0 Z';
const HOUSE = 'M 100 0 L 200 110 L 200 360 L 0 360 L 0 110 Z';
export const ZeichnerTest: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const m = (Math.sin(t * 1.5) + 1) / 2;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <BoilDefs f={f} />
      <Abs y={60}><Txt size={54} weight={800} color={C.dim}>alt: Fig  |  neu: InkFig</Txt></Abs>
      <Fig x={300} y={620} s={1.1} arm="phone" face="smile" />
      <InkFig x={540} y={620} s={1.1} arm="wave" face="sad" f={f} seed="b" />
      <InkFig x={780} y={620} s={1.1} arm="phone" face="smile" f={f} p={Math.min(1, t / 1.5)} />
      <svg style={{position: 'absolute', left: 140, top: 720}} width={800} height={200} viewBox="0 0 800 200">
        <Ink d="M 20 150 Q 200 20 400 110 T 780 60" size={16} color={C.gold} f={f} wobble={0.6} p={Math.min(1, t / 1.2)} />
      </svg>
      <svg style={{position: 'absolute', left: 440, top: 960, overflow: 'visible'}} width={200} height={360} viewBox="0 0 200 360">
        <path d={morphPath(PHONE, HOUSE, m)} fill="none" stroke={C.white} strokeWidth={9} strokeLinejoin="round" />
      </svg>
      <Abs y={1340}><Txt size={40} weight={700} color={C.dim}>Formwandlung Handy ↔ Haus</Txt></Abs>
      <Brand icon={siWhatsapp} x={200} y={1500} />
      <Brand icon={siInstagram} x={400} y={1500} />
      <Brand icon={siFacebook} x={600} y={1500} />
      <Brand icon={siTiktok} x={800} y={1500} />
      <Prop3D name="mobile_phone" x={220} y={1740} size={200} lt={t} />
      <Prop3D name="birthday_cake" x={540} y={1740} size={200} lt={t} rot={-6} />
      <Prop3D name="cigarette" x={860} y={1740} size={200} lt={t} rot={8} />
    </AbsoluteFill>
  );
};
