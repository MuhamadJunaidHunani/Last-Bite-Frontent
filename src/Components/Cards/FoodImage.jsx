import clsx from 'clsx';
import { category } from '../../Enums/Categories';
import { pictureSource } from '../../Helpers/Images';

// The food's photo, or its emoji on a soft tint when there is none
const FoodImage = ({ photo, type, alt = '', className = '', emojiClass = 'text-6xl' }) => {
  const { emoji, tint } = category(type);

  if (photo) {
    return <img src={pictureSource(photo)} alt={alt} loading="lazy" className={clsx('object-cover', className)} />;
  }

  return (
    <div role="img" aria-label={alt} style={{ '--tint': tint }} className={clsx('foodTile flex items-center justify-center', className)}>
      <span aria-hidden="true" className={emojiClass}>
        {emoji}
      </span>
    </div>
  );
};

export default FoodImage;
