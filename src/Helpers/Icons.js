const files = import.meta.glob('../Assets/Icons/*.png', { eager: true, query: '?no-inline', import: 'default' });

export const iconUrl = (name) => files[`../Assets/Icons/${name}.png`];
