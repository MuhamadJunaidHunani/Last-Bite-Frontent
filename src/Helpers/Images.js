import BASE_URL from '../Enums/Config';

export const imageUrl = (id) => `${BASE_URL}/images/${id}`;

export const pictureSource = (value) => {
  if (!value) return null;
  return value.startsWith('data:') || value.startsWith('https://') ? value : imageUrl(value);
};

export const resizeImage = (file, maxSize = 960) =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);
      const context = canvas.getContext('2d');
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.74));
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('That file is not a picture'));
    };
    image.src = url;
  });
