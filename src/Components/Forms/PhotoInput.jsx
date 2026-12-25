import clsx from 'clsx';
import { Camera, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'react-toastify';
import { pictureSource, resizeImage } from '../../Helpers/Images';

const shapes = {
  wide: 'aspect-[4/3] w-full rounded-3xl sm:aspect-[2/1]',
  cover: 'aspect-[16/7] w-full rounded-3xl',
  circle: 'h-24 w-24 shrink-0 rounded-full',
};

// Pick or drop a picture. value is a new picture or the id of a saved one.
const PhotoInput = ({ value, onChange, shape = 'wide', label = 'Add a photo', hint, maxSize = 960 }) => {
  const [dragging, setDragging] = useState(false);
  const source = pictureSource(value);
  const small = shape === 'circle';

  const read = async (file) => {
    if (!file) return;
    try {
      onChange(await resizeImage(file, maxSize));
    } catch (error) {
      toast.error(error.message);
    }
  };

  const picker = (
    <input
      type="file"
      accept="image/*"
      aria-label={label}
      className="sr-only"
      onChange={(event) => {
        read(event.target.files?.[0]);
        event.target.value = '';
      }}
    />
  );

  return (
    <div className={clsx('relative', small ? 'w-24' : 'w-full')}>
      <label
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          read(event.dataTransfer.files?.[0]);
        }}
        className={clsx('flex cursor-pointer flex-col items-center justify-center overflow-hidden border-2 text-center transition-colors focus-within:border-accent', shapes[shape], source ? 'border-transparent' : 'border-dashed border-lText/30 bg-primary hover:border-accent', dragging && 'border-accent')}
      >
        {source ? (
          <img src={source} alt={label} className="h-full w-full object-cover" />
        ) : (
          <>
            <Camera size={small ? 22 : 30} className="text-brand" />
            <span className={clsx('mt-1.5 px-2 font-bold', small ? 'text-[11px]' : 'text-sm')}>{label}</span>
            {hint && !small && <span className="mt-0.5 px-4 text-xs text-lText">{hint}</span>}
          </>
        )}
        {picker}
      </label>

      {source && (
        <button type="button" onClick={() => onChange(null)} aria-label={`Remove ${label.toLowerCase()}`} className="softShadow absolute top-1.5 right-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-primary cursor-pointer">
          <Trash2 size={15} />
        </button>
      )}
    </div>
  );
};

export default PhotoInput;
