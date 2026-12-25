import Icon8 from './Icon8';

const Stars = ({ count, label = `${count} stars` }) => (
  <span role="img" aria-label={label} className="inline-flex items-center gap-0.5 align-[-0.2em]">
    {Array.from({ length: count }, (_, index) => (
      <Icon8 key={index} name="star" size={14} />
    ))}
  </span>
);

export default Stars;
