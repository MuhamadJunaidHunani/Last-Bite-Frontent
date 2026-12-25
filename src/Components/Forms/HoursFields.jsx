import Field from './Field';

// Opening hours; closing after midnight is fine. The time boxes bring their own clock icon.
const HoursFields = ({ value, onChange, error }) => (
  <div>
    <p className="mb-2 text-sm font-bold">Opening hours</p>
    <div className="grid grid-cols-2 gap-3">
      <Field name="open" type="time" label="Opens" value={value.open} onChange={(event) => onChange({ ...value, open: event.target.value })} />
      <Field name="close" type="time" label="Closes" value={value.close} onChange={(event) => onChange({ ...value, close: event.target.value })} error={error} />
    </div>
  </div>
);

export default HoursFields;
