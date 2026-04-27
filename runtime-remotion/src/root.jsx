import {registerRoot} from 'remotion';
import {MixcutComposition} from './mixcut.jsx';

const Root = () => {
  return <MixcutComposition />;
};

registerRoot(Root);
