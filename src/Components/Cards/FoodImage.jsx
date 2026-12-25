import clsx from 'clsx';
import { category } from '../../Enums/Categories';
import { pictureSource } from '../../Helpers/Images';
import Icon8 from './Icon8';

// The food's photo, or its category picture on a soft tint when there is none
const FoodImage = ({ photo, type, alt = '', className = '', iconSize = 56 }) => {
  const { icon8, tint } = category(type);

  if (photo) {
    return <img src={pictureSource(photo)} alt={alt} loading="lazy" className={clsx('object-cover', className)} />;
  }

  return (
    <div role="img" aria-label={alt} style={{ '--tint': tint }} className={clsx('foodTile flex items-center justify-center', className)}>
      <Icon8 name={icon8} size={iconSize} />
    </div>
  );
};

export default FoodImage;
