import {Team, TEAM_W, TEAM_H} from './Team';
import {Composition} from 'remotion';
import {RateMalHook} from './RateMalHook';
import {Mitlaeufer, MITLAEUFER_DURATION} from './Mitlaeufer';
import {Alibi, ALIBI_DURATION} from './Alibi';
import {Stille, STILLE_DURATION} from './Stille';
import {Groesse, GROESSE_DURATION} from './Groesse';
import {Raum, RAUM_DURATION} from './Raum';
import {Optimist, OPTIMIST_DURATION} from './Optimist';
import {Neid, NEID_DURATION} from './Neid';
import {Zuschauer, ZUSCHAUER_DURATION} from './Zuschauer';
import {Luegen, LUEGEN_DURATION} from './Luegen';
import {Doom, DOOM_DURATION} from './Doom';
import {Doom30, DOOM30_DURATION} from './Doom30';
import {CoverDoom, CoverLisa, CoverAllein, CoverKinder, CoverEltern, COVERS} from './Cover';
import {Lisa30, LISA30_DURATION} from './Lisa30';
import {Allein30, ALLEIN30_DURATION} from './Allein30';
import {Kinder31, KINDER31_DURATION} from './Kinder31';
import {Eltern32, ELTERN32_DURATION} from './Eltern32';
import {Schon33, SCHON_FRAMES, CoverSchon, CoverLuegner, CoverWegschauen} from './Schon33';
import {ZeichnerTest} from './ZeichnerTest';
import {Test31Figuren} from './Test31Figuren';
import {Test31Welt} from './Test31Welt';
import {TestErwachsene} from './TestErwachsene';
import {TestStartFiguren} from './TestStartFiguren';
import {TestSchonWelt} from './TestSchonWelt';
import {TestStartWelt} from './TestStartWelt';
import {TestTiereFiguren, TEST_TIERE_FRAMES} from './TestTiereFiguren';
import {CoverStart} from './components/StartWelt';
import {TestTiereWelt} from './TestTiereWelt';
import {CoverTiere} from './components/TiereWelt';
import {Start34, START_FRAMES} from './Start34';
import {Tiere35, TIERE_FRAMES} from './Tiere35';
import {CoverAuto} from './components/AutoWelt';
import {Auto36, AUTO_FRAMES} from './Auto36';
import {CoverTeller} from './components/TellerWelt';
import {Teller37, TELLER_FRAMES} from './Teller37';
import {TestSpass} from './TestSpass';
import {Code40, CoverCode, CODE_FRAMES} from './Code40';
import {StoryWeihnacht, STORY_W_FRAMES} from './StoryWeihnacht';
import {StoryMorgen, MORGEN_FRAMES} from './StoryMorgen';
import {StoryGuck} from './StoryGuck';
import {StoryTreu} from './StoryTreu';
import {StoryKlein} from './StoryKlein';
import {StoryEx} from './StoryEx';
import {StoryVorsatz} from './StoryVorsatz';
import {CoverFreunde21, StoryNeujahr} from './Freunde21';
import {Meldet51, CoverMeldet, MELDET_FRAMES} from './Meldet51';
import {Drogen49, Drogen49Joint, CoverDrogen49, DROGEN49_FRAMES} from './Drogen49';
import {Spass39, CoverSpass, SPASS_FRAMES} from './Spass39';
import {StickerBild, STICKER} from './components/SpassSticker';
import {Familie38V} from './Familie38V';
import {CoverFamilie as CoverFamilieFlach} from './components/FamilieWelt';
import {Familie38, Familie38Strich, CoverFamilie, FAMILIE_FRAMES} from './Familie38';
import {TestFolgen} from './components/Folgen';
import {Story35, STORY35_FRAMES, StoryBild35, StoryBeipack, StoryMarke, StoryFolgen} from './Story35';
import {Avatar, Banner} from './Profil';
import {Story1, Story2, Story3, Story4} from './Story';
import {CIBoard} from './CIBoard';
import {Maenner44, CoverMaenner, MAENNER_FRAMES} from './Maenner44';
import {Werte50, CoverWerte, WERTE_FRAMES} from './Werte50';
import {Boeller60, CoverBoeller60, BOELLER60_FRAMES} from './Boeller60';
import {Boeller45, CoverBoeller, BOELLER_FRAMES} from './Boeller45';
import {Drogen43, CoverDrogen, DROGEN_FRAMES} from './Drogen43';
import {SilvesterTafel} from './SilvesterTafel';
import {Treu42, CoverTreu, TREU_FRAMES} from './Treu42';
import {Witz41, CoverWitz, WITZ_FRAMES} from './Witz41';
import {Muster, MUSTER_FRAMES} from './Muster';
import {Figurentafel} from './Figurentafel';
import {W, H, FPS} from './theme';

export const Root: React.FC = () => (
  <>
      {(['form', 'papier', 'flaeche'] as const).map((stil) => <Composition key={stil} id={'Muster-' + stil} component={Muster} defaultProps={{stil}} durationInFrames={MUSTER_FRAMES} fps={FPS} width={W} height={H} />)}
      {(['leute', 'posen'] as const).map((art) => <Composition key={art} id={'Figuren-' + art} component={Figurentafel} defaultProps={{art}} durationInFrames={90} fps={FPS} width={W} height={H} />)}
      <Composition id="Maenner44" component={Maenner44} durationInFrames={MAENNER_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="CoverMaenner" component={CoverMaenner} durationInFrames={1} fps={FPS} width={W} height={H} />
      <Composition id="Werte50" component={Werte50} durationInFrames={WERTE_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Boeller45" component={Boeller45} durationInFrames={BOELLER_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="CoverWerte" component={CoverWerte} durationInFrames={1} fps={FPS} width={W} height={H} />
      <Composition id="CoverBoeller" component={CoverBoeller} durationInFrames={1} fps={FPS} width={W} height={H} />
      <Composition id="Drogen43" component={Drogen43} durationInFrames={DROGEN_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="CoverDrogen" component={CoverDrogen} durationInFrames={1} fps={FPS} width={W} height={H} />
      <Composition id="SilvesterTafel" component={SilvesterTafel} durationInFrames={4} fps={FPS} width={W} height={H} />
      <Composition id="Treu42" component={Treu42} durationInFrames={TREU_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Boeller60" component={Boeller60} durationInFrames={BOELLER60_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="CoverBoeller60" component={CoverBoeller60} durationInFrames={1} fps={FPS} width={W} height={H} />
      <Composition id="Drogen49" component={Drogen49} durationInFrames={DROGEN49_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Drogen49Joint" component={Drogen49Joint} durationInFrames={DROGEN49_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="CoverDrogen49" component={CoverDrogen49} durationInFrames={1} fps={FPS} width={W} height={H} />
      <Composition id="Meldet51" component={Meldet51} durationInFrames={MELDET_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="CoverMeldet" component={CoverMeldet} durationInFrames={1} fps={FPS} width={W} height={H} />
      <Composition id="CoverTreu" component={CoverTreu} durationInFrames={1} fps={FPS} width={W} height={H} />
      <Composition id="Witz41" component={Witz41} durationInFrames={WITZ_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="CoverWitz" component={CoverWitz} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="RateMalHook" component={RateMalHook} durationInFrames={FPS * 8} fps={FPS} width={W} height={H} />
    <Composition id="Mitlaeufer" component={Mitlaeufer} durationInFrames={MITLAEUFER_DURATION} fps={FPS} width={W} height={H} />
    <Composition id="Alibi" component={Alibi} durationInFrames={ALIBI_DURATION} fps={FPS} width={W} height={H} />
    <Composition id="Groesse" component={Groesse} durationInFrames={GROESSE_DURATION} fps={FPS} width={W} height={H} />
    <Composition id="Raum" component={Raum} durationInFrames={RAUM_DURATION} fps={FPS} width={W} height={H} />
    <Composition id="Optimist" component={Optimist} durationInFrames={OPTIMIST_DURATION} fps={FPS} width={W} height={H} />
    <Composition id="Neid" component={Neid} durationInFrames={NEID_DURATION} fps={FPS} width={W} height={H} />
    <Composition id="Zuschauer" component={Zuschauer} durationInFrames={ZUSCHAUER_DURATION} fps={FPS} width={W} height={H} />
    <Composition id="Luegen" component={Luegen} durationInFrames={LUEGEN_DURATION} fps={FPS} width={W} height={H} />
    <Composition id="Doom" component={Doom} durationInFrames={DOOM_DURATION} fps={FPS} width={W} height={H} />
    <Composition id="Doom30" component={Doom30} durationInFrames={DOOM30_DURATION} fps={FPS} width={W} height={H} />
    <Composition id="ZeichnerTest" component={ZeichnerTest} durationInFrames={90} fps={FPS} width={W} height={H} />
    <Composition id="Test31Figuren" component={Test31Figuren} durationInFrames={300} fps={FPS} width={W} height={H} />
    <Composition id="TestStartFiguren" component={TestStartFiguren} durationInFrames={600} fps={FPS} width={W} height={H} />
    <Composition id="TestErwachsene" component={TestErwachsene} durationInFrames={600} fps={FPS} width={W} height={H} />
    <Composition id="StoryFolgen" component={StoryFolgen} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="StoryMarke" component={StoryMarke} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="StoryBeipack" component={StoryBeipack} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="StoryBild35" component={StoryBild35} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Story35" component={Story35} durationInFrames={STORY35_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="TestFolgen" component={TestFolgen} durationInFrames={66} fps={FPS} width={W} height={H} />
    <Composition id="TestTiereFiguren" component={TestTiereFiguren} durationInFrames={TEST_TIERE_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="TestStartWelt" component={TestStartWelt} durationInFrames={130} fps={FPS} width={W} height={H} />
    <Composition id="Start34" component={Start34} durationInFrames={START_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Tiere35" component={Tiere35} durationInFrames={TIERE_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="CoverStart" component={CoverStart} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="TestTiereWelt" component={TestTiereWelt} durationInFrames={130} fps={FPS} width={W} height={H} />
    <Composition id="Auto36" component={Auto36} durationInFrames={AUTO_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="CoverAuto" component={CoverAuto} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Teller37" component={Teller37} durationInFrames={TELLER_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="CoverTeller" component={CoverTeller} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Familie38" component={Familie38} durationInFrames={FAMILIE_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Familie38Strich" component={Familie38Strich} durationInFrames={FAMILIE_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Spass39" component={Spass39} durationInFrames={SPASS_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="CoverSpass" component={CoverSpass} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Code40" component={Code40} durationInFrames={CODE_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="CoverCode" component={CoverCode} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="StoryWeihnacht" component={StoryWeihnacht} durationInFrames={STORY_W_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="StoryMorgen" component={StoryMorgen} defaultProps={{tag: 't15' as const}} durationInFrames={MORGEN_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="StoryGuck" component={StoryGuck} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="StoryTreu" component={StoryTreu} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="StoryKlein" component={StoryKlein} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="StoryEx" component={StoryEx} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="StoryVorsatz" component={StoryVorsatz} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="StoryNeujahr" component={StoryNeujahr} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="CoverFreunde21" component={CoverFreunde21} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="StickerBild" component={StickerBild} durationInFrames={Object.keys(STICKER).length} fps={30} width={720} height={720} />
    <Composition id="TestSpass" component={TestSpass} durationInFrames={90} fps={30} width={1080} height={1920} />
      <Composition id="Familie38V" component={Familie38V} durationInFrames={FAMILIE_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="CoverFamilie" component={CoverFamilie} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="CoverFamilieFlach" component={CoverFamilieFlach} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="CoverTiere" component={CoverTiere} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="TestSchonWelt" component={TestSchonWelt} durationInFrames={190} fps={FPS} width={W} height={H} />
    <Composition id="Test31Welt" component={Test31Welt} durationInFrames={300} fps={FPS} width={W} height={H} />
    <Composition id="Allein30" component={Allein30} durationInFrames={ALLEIN30_DURATION} fps={FPS} width={W} height={H} />
    <Composition id="Kinder31" component={Kinder31} durationInFrames={KINDER31_DURATION} fps={FPS} width={W} height={H} />
    <Composition id="Eltern32" component={Eltern32} durationInFrames={ELTERN32_DURATION} fps={FPS} width={W} height={H} />
    <Composition id="Schon33" component={Schon33} durationInFrames={SCHON_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="CoverSchon" component={CoverSchon} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="CoverLuegner" component={CoverLuegner} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="CoverWegschauen" component={CoverWegschauen} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="CoverEltern" component={CoverEltern} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Lisa30" component={Lisa30} durationInFrames={LISA30_DURATION} fps={FPS} width={W} height={H} />
    <Composition id="CoverAllein" component={CoverAllein} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="CoverKinder" component={CoverKinder} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="CoverLisa" component={CoverLisa} durationInFrames={1} fps={FPS} width={W} height={H} />
    {Object.entries(COVERS).map(([k, C0]) => <Composition key={k} id={`Cover${k}`} component={C0} durationInFrames={1} fps={FPS} width={W} height={H} />)}
    <Composition id="CoverDoom" component={CoverDoom} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Story1" component={Story1} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Story2" component={Story2} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Story3" component={Story3} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Story4" component={Story4} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Avatar" component={Avatar} durationInFrames={1} fps={FPS} width={1080} height={1080} />
    <Composition id="Banner" component={Banner} durationInFrames={1} fps={FPS} width={1920} height={640} />
    <Composition id="Team" component={Team} durationInFrames={1} fps={FPS} width={TEAM_W} height={TEAM_H} />
    <Composition id="CIBoard" component={CIBoard} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Stille" component={Stille} durationInFrames={STILLE_DURATION} fps={FPS} width={W} height={H} />
  </>
);
