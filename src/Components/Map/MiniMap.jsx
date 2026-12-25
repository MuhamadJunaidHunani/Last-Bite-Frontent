import clsx from 'clsx';
import 'leaflet/dist/leaflet.css';
import { Circle, MapContainer, Marker, TileLayer } from 'react-leaflet';
import { pinIcon } from './icons';
import { TILES } from './mapSettings';

// A small, still picture of where something is. Shows only the area when the address is private.
const MiniMap = ({ place, className = 'h-36' }) => {
  if (place?.lat == null) return null;
  const point = [place.lat, place.lng];

  return (
    <div className={clsx('pointer-events-none relative isolate z-0 overflow-hidden rounded-2xl', className)}>
      <MapContainer key={point.join()} center={point} zoom={place.approximate ? 13 : 15} zoomControl={false} dragging={false} scrollWheelZoom={false} doubleClickZoom={false} touchZoom={false} keyboard={false} className="h-full w-full">
        <TileLayer {...TILES} />
        {place.approximate ? <Circle center={point} radius={700} pathOptions={{ color: '#789575', fillOpacity: 0.25 }} /> : <Marker position={point} icon={pinIcon} />}
      </MapContainer>
    </div>
  );
};

export default MiniMap;
