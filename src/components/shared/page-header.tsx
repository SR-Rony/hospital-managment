export function PageHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="border-b border-border bg-secondary/30">
      <div className="container flex flex-col gap-2 py-14">
        {eyebrow ? <span className="text-sm font-medium text-primary">{eyebrow}</span> : null}
        <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
        {description ? <p className="max-w-2xl text-muted-foreground">{description}</p> : null}
      </div>
    </div>
  );
}
