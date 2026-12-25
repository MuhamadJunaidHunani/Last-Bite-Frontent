// Pictures from Icons8 (icons8.com), kept in the project so they load without a third party
const files = import.meta.glob('../Assets/Icons/*.png', { eager: true, query: '?no-inline', import: 'default' });

export const iconUrl = (name) => files[`../Assets/Icons/${name}.png`];
