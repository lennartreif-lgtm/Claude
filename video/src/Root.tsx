import {Composition} from 'remotion';
import {RateMalHook} from './RateMalHook';
import {W, H, FPS} from './theme';

export const Root: React.FC = () => (
  <>
    <Composition id="RateMalHook" component={RateMalHook} durationInFrames={FPS * 8} fps={FPS} width={W} height={H} />
  </>
);
