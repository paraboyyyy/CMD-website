/* eslint-disable @next/next/no-img-element */
export function PageHeader({ title, intro, children }: { title: string; intro?: string; children?: React.ReactNode }) {
  return (
    <section className="on-dark relative overflow-hidden bg-ink pt-32 pb-14 text-frost md:pt-40 md:pb-20">
      {/* The squares that break away from the C in the logo */}
      <img
        src="/pixels.svg"
        alt=""
        className="pointer-events-none absolute top-0 right-0 h-full w-[34rem] object-cover object-right opacity-40 max-lg:hidden"
      />
      <div className="wrap relative">
        <h1 className="max-w-4xl text-[2.6rem] md:text-[var(--text-h1)]">{title}</h1>
        {intro && <p className="measure mt-5 text-[1.15rem] leading-relaxed text-frost-muted">{intro}</p>}
        {children}
      </div>
    </section>
  );
}
