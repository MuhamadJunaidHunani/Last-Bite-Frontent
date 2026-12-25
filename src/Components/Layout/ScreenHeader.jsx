import clsx from 'clsx';
import { ArrowLeft } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import IconButton from '../Controls/IconButton';

// Title bar of a screen, with a way back
const ScreenHeader = ({ title, subtitle, back = true, fallback = '/', className = 'max-w-3xl', children }) => {
  const navigate = useNavigate();
  const { key } = useLocation();

  // "default" means this was the first screen opened, so there is nothing to go back to
  const goBack = () => (key === 'default' ? navigate(fallback, { replace: true }) : navigate(-1));

  return (
    <header className="sticky top-[var(--top,0px)] z-20 bg-background/92 backdrop-blur-md">
      <div className={clsx('mx-auto flex items-center gap-3 px-4 py-3 sm:px-6', className)}>
        {back && (
          <IconButton label="Back" onClick={goBack}>
            <ArrowLeft size={20} />
          </IconButton>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg font-extrabold">{title}</h1>
          {subtitle && <p className="truncate text-xs text-lText">{subtitle}</p>}
        </div>
        {children}
      </div>
    </header>
  );
};

export default ScreenHeader;
