export const getCurrentPosition = () =>
  new Promise((resolve, reject) => {
    const fail = () => reject(new Error('Could not get your location. Tap the map or type it instead.'));
    if (!navigator.geolocation) return fail();

    navigator.geolocation.getCurrentPosition(({ coords }) => resolve({ lat: coords.latitude, lng: coords.longitude }), fail, { enableHighAccuracy: true, timeout: 10000 });
  });

// Drops empty values before sending
export const toLocation = ({ address = '', city = '', lat, lng }) => ({ address: address.trim(), city: city.trim(), ...(lat != null && { lat, lng }) });

// Opens the place in Google Maps
export const directionsUrl = ({ lat, lng, address, city } = {}) => {
  const place = lat != null ? `${lat},${lng}` : [address, city].filter(Boolean).join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`;
};
