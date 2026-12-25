import clsx from 'clsx';
import 'leaflet/dist/leaflet.css';
import { LocateFixed } from 'lucide-react';
import { useEffect, useState } from 'react';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { toast } from 'react-toastify';
import { getCurrentPosition } from '../../Helpers/Location';
import Button from '../Controls/Button';
import { pinIcon } from './icons';
import { DEFAULT_CENTER, TILES } from './mapSettings';

// Moves the map when the point changes, and keeps it sized while sheets and steps animate
const Follow = ({ point }) => {
  const map = useMap();

  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);

  useEffect(() => {
    if (point) map.setView([point.lat, point.lng], Math.max(map.getZoom(), 15));
  }, [map, point?.lat, point?.lng]); // eslint-disable-line react-hooks/exhaustive-deps

  return null;
};

const Click = ({ onPick }) => {
  useMapEvents({ click: ({ latlng }) => onPick({ lat: latlng.lat, lng: latlng.lng }) });
  return null;
};

// Choose a point: use the phone's location, tap the map, or drag the pin
const MapPicker = ({ value, onChange, className = 'h-52' }) => {
  const [locating, setLocating] = useState(false);

  const locate = async () => {
    try {
      setLocating(true);
      onChange(await getCurrentPosition());
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLocating(false);
    }
  };

  return (
    <div>
      <div className={clsx('relative isolate z-0 overflow-hidden rounded-3xl border border-border', className)}>
        <MapContainer center={value ?? DEFAULT_CENTER} zoom={value ? 15 : 11} scrollWheelZoom={false} className="h-full w-full">
          <TileLayer {...TILES} />
          <Follow point={value} />
          <Click onPick={onChange} />
          {value && <Marker position={value} icon={pinIcon} draggable eventHandlers={{ dragend: ({ target }) => onChange({ lat: target.getLatLng().lat, lng: target.getLatLng().lng }) }} />}
        </MapContainer>
      </div>
      <Button variant={value ? 'outline' : 'soft'} size="medium" label={value ? 'Use my current location again' : 'Use my current location'} icon={<LocateFixed size={18} />} loading={locating} action={locate} className="mt-2 w-full" />
      <p className="mt-1.5 text-center text-xs text-lText">{value ? 'Pin added. Tap the map or drag the pin to move it.' : 'Or tap the map to drop a pin.'}</p>
    </div>
  );
};

export default MapPicker;
