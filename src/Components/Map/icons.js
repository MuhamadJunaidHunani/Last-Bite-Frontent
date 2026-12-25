import L from 'leaflet';

export const pinIcon = L.divIcon({ className: '', html: '<div class="mapPin">📍</div>', iconSize: [36, 36], iconAnchor: [18, 34] });
export const meIcon = L.divIcon({ className: '', html: '<div class="mapMe"></div>', iconSize: [16, 16], iconAnchor: [8, 8] });

// Only fixed text such as an emoji or a price may go in here, never what a user typed
export const bubbleIcon = (text, selected) => L.divIcon({ className: '', html: `<div class="mapBubble${selected ? ' selected' : ''}">${text}</div>`, iconSize: [0, 0] });
