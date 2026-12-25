import clsx from 'clsx';
import { iconUrl } from '../../Helpers/Icons';

// Decorative: the words beside it say what it means. Pass size={null} to size it with classes.
const Icon8 = ({ name, size = 20, className = '' }) => <img src={iconUrl(name)} alt="" draggable={false} style={size ? { width: size, height: size } : undefined} className={clsx('inline-block shrink-0 align-[-0.2em]', className)} />;

export default Icon8;
