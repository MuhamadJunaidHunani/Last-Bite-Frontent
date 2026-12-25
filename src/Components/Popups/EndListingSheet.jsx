import { useState } from 'react';
import { toast } from 'react-toastify';
import { closeListing } from '../../Apis/Listing';
import getErrorMessage from '../../Helpers/GetErrorMessage';
import Button from '../Controls/Button';
import Sheet from './Sheet';

const EndListingSheet = ({ listing, onClose, onEnded }) => {
  const [busy, setBusy] = useState(false);

  const end = async () => {
    try {
      setBusy(true);
      const response = await closeListing(listing._id);
      toast.success(response.message);
      onEnded();
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet
      open={Boolean(listing)}
      onClose={onClose}
      title="Take this down?"
      subtitle={listing?.title}
      size="small"
      footer={
        <div className="flex gap-2">
          <Button variant="outline" label="Keep it" action={onClose} />
          <Button variant="danger" label="Take down" loading={busy} action={end} />
        </div>
      }
    >
      <p className="text-sm text-lText">Buyers will no longer see it. Orders already placed stay as they are.</p>
    </Sheet>
  );
};

export default EndListingSheet;
