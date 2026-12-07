import {Composition} from 'remotion';
import {RateMalHook} from './RateMalHook';
import {Mitlaeufer, MITLAEUFER_DURATION} from './Mitlaeufer';
import {Alibi, ALIBI_DURATION} from './Alibi';
import {Stille, STILLE_DURATION} from './Stille';
import {W, H, FPS} from './theme';

export const Root: React.FC = () => (
  <>
    <Composition id="RateMalHook" component={RateMalHook} durationInFrames={FPS * 8} fps={FPS} width={W} height={H} />
    <Composition id="Mitlaeufer" component={Mitlaeufer} durationInFrames={MITLAEUFER_DURATION} fps={FPS} width={W} height={H} />
    <Composition id="Alibi" component={Alibi} durationInFrames={ALIBI_DURATION} fps={FPS} width={W} height={H} />
    <Composition id="Stille" component={Stille} durationInFrames={STILLE_DURATION} fps={FPS} width={W} height={H} />
  </>
);
