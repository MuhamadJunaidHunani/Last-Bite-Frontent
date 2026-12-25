import clsx from 'clsx';
import { pictureSource } from '../../Helpers/Images';
import Icon8 from './Icon8';

const initials = (name = '') =>
  name
    .split(' ')
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();

const Avatar = ({ photo, name, icon8, className = 'h-12 w-12' }) =>
  photo ? (
    <img src={pictureSource(photo)} alt={name} className={clsx('shrink-0 rounded-full object-cover', className)} />
  ) : (
    <span aria-label={name} className={clsx('flex shrink-0 items-center justify-center rounded-full bg-card font-extrabold', className)}>
      {icon8 ? <Icon8 name={icon8} size={null} className="h-3/5 w-3/5" /> : initials(name)}
    </span>
  );

export default Avatar;
