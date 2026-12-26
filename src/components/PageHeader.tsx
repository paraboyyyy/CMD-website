export function PageHeader({ title, intro, children }: { title: string; intro?: string; children?: React.ReactNode }) {
  return (
    <section>
      <div className="on-dark bg-ink pt-32 pb-12 text-frost md:pt-40 md:pb-14">
        <div className="wrap">
          <h1 className="max-w-4xl text-[2.6rem] md:text-[var(--text-h1)]">{title}</h1>
          {intro && <p className="measure mt-5 text-[1.15rem] leading-relaxed text-frost-muted">{intro}</p>}
          {children}
        </div>
      </div>
      <div aria-hidden className="pixel-edge text-ink" />
    </section>
  );
}
