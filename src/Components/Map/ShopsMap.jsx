import 'leaflet/dist/leaflet.css';
import { useEffect, useRef } from 'react';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { businessType } from '../../Enums/BusinessTypes';
import { bubbleIcon, meIcon } from './icons';
import { DEFAULT_CENTER, TILES } from './mapSettings';

// Shows every shop the first time they arrive, then leaves the map where the user put it
const FitOnce = ({ points }) => {
  const map = useMap();
  const done = useRef(false);

  useEffect(() => {
    if (done.current || !points.length) return;
    done.current = true;
    map.fitBounds(points, { padding: [60, 60], maxZoom: 14 });
  }, [map, points]);

  return null;
};

const FlyTo = ({ point }) => {
  const map = useMap();

  useEffect(() => {
    if (point) map.flyTo([point.lat, point.lng], Math.max(map.getZoom(), 14), { duration: 0.8 });
  }, [map, point]);

  return null;
};

const ClickAway = ({ onClick }) => {
  useMapEvents({ click: onClick });
  return null;
};

// shops: [{ shop, place, label }]
const ShopsMap = ({ shops, selected, onSelect, me, focus }) => {
  const points = [...shops.map(({ place }) => [place.lat, place.lng]), ...(me ? [[me.lat, me.lng]] : [])];

  return (
    <MapContainer center={me ?? DEFAULT_CENTER} zoom={12} zoomControl={false} className="h-full w-full">
      <TileLayer {...TILES} />
      <FitOnce points={points} />
      <FlyTo point={focus} />
      <ClickAway onClick={() => onSelect(null)} />
      {shops.map(({ shop, place, label }) => (
        <Marker key={shop._id} position={[place.lat, place.lng]} icon={bubbleIcon(`${businessType(shop.category).emoji} ${label}`, selected === shop._id)} zIndexOffset={selected === shop._id ? 1000 : 0} eventHandlers={{ click: () => onSelect(shop._id) }} />
      ))}
      {me && <Marker position={me} icon={meIcon} interactive={false} />}
    </MapContainer>
  );
};

export default ShopsMap;
