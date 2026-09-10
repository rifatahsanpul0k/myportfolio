export function PageHeading({
  number,
  label,
  title,
  emphasis,
  description,
}: {
  number: string;
  label: string;
  title: string;
  emphasis: string;
  description: string;
}) {
  return (
    <div className="page-heading wrap">
      <p className="eyebrow">
        <span>{number}</span> {label}
      </p>
      <h1>
        {title}
        <br />
        <em>{emphasis}</em>
      </h1>
      <p className="page-description">{description}</p>
    </div>
  );
}
