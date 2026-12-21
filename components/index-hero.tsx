import type { ReactNode } from "react";
/** Collection title with an optional introduction and action. */
export function IndexHero({
  id,
  title,
  lead,
  children,
}: {
  id: string;
  title: string;
  lead?: string;
  children?: ReactNode;
}) {
  return (
    <section className="index-hero" aria-labelledby={id}>
      <div className="container index-hero-layout">
        <h1 id={id} className="page-title">
          {title}
        </h1>
        {lead && <p className="index-hero-lead">{lead}</p>}
        {children}
      </div>
    </section>
  );
}
