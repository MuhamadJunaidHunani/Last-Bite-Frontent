import { Building2, MapPin } from 'lucide-react';
import MapPicker from '../Map/MapPicker';
import Field from './Field';

// A pin on the map plus the typed address and city
const LocationFields = ({ value, onChange, errors = {}, addressLabel = 'Area or street (optional)', mapClass = 'h-52' }) => {
  const setPoint = ({ lat, lng }) => {
    onChange('lat', lat);
    onChange('lng', lng);
  };

  return (
    <>
      <MapPicker value={value.lat != null ? { lat: value.lat, lng: value.lng } : null} onChange={setPoint} className={mapClass} />
      <Field name="address" label={addressLabel} autoComplete="street-address" prefix={<MapPin size={18} />} value={value.address} onChange={(event) => onChange('address', event.target.value)} error={errors.address} />
      <Field name="city" label="City" autoComplete="address-level2" prefix={<Building2 size={18} />} value={value.city} onChange={(event) => onChange('city', event.target.value)} error={errors.city} />
    </>
  );
};

export default LocationFields;
