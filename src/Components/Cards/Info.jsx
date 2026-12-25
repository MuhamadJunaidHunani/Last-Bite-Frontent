// A small labelled fact, such as when to collect
const Info = ({ Icon, title, children }) => (
  <div className="rounded-2xl border border-border bg-primary p-3">
    <p className="flex items-center gap-1.5 text-xs text-lText">
      <Icon size={13} /> {title}
    </p>
    <div className="mt-0.5 text-sm font-extrabold">{children}</div>
  </div>
);

export default Info;
