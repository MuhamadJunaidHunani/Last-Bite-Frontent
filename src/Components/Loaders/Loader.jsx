import { LoaderCircle } from 'lucide-react';

const Loader = () => {
  return (
    <div role="status" className="flex flex-col items-center justify-center gap-3 min-h-screen bg-background">
      <LoaderCircle size={32} className="animate-spin text-brand" />
      <span className="text-sm text-lText">Loading Last Bite...</span>
    </div>
  );
};

export default Loader;
