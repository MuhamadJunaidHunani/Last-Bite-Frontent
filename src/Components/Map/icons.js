import L from 'leaflet';
import { iconUrl } from '../../Helpers/Icons';

export const pinIcon = L.divIcon({ className: '', html: `<img class="mapPin" src="${iconUrl('pin')}" alt="" />`, iconSize: [36, 36], iconAnchor: [18, 34] });
export const meIcon = L.divIcon({ className: '', html: '<div class="mapMe"></div>', iconSize: [16, 16], iconAnchor: [8, 8] });

// Only our own picture names and fixed text such as a price may go in here, never what a user typed
export const bubbleIcon = (text, selected, icon8) => L.divIcon({ className: '', html: `<div class="mapBubble${selected ? ' selected' : ''}">${icon8 ? `<img src="${iconUrl(icon8)}" width="16" height="16" alt="" />` : ''}${text}</div>`, iconSize: [0, 0] });
