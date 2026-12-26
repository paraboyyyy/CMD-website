import Link from "next/link";
import { LatticeCanvas } from "@/components/LatticeCanvas";
import { BandExplorer } from "@/components/BandExplorer";
import { ThemeVisual } from "@/components/ThemeVisual";
import { workflow, tools } from "@/data/research";
import { getThemes } from "@/lib/content";
import { publications } from "@/data/publications";
import { getPublishedNews } from "@/lib/news";
import { labEnabled, site } from "@/data/site";

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

// Published news is re-read at most every 5 minutes; approving a post refreshes the page straight away.
export const revalidate = 300;

// Which squares of the 5 × 5 block survive each workflow step: a picture of screening, not real counts.
const KEPT = [
  Array.from({ length: 25 }, (_, i) => i),
  [0, 2, 3, 6, 7, 9, 11, 12, 13, 15, 17, 18, 20, 23],
  [2, 6, 7, 12, 13, 17, 18],
  [7, 12, 18],
  [12],
];

function Candidates({ kept, last }: { kept: number[]; last: boolean }) {
  return (
    <svg viewBox="0 0 98 98" aria-hidden className="h-20 w-20 shrink-0 md:h-24 md:w-24">
      {Array.from({ length: 25 }, (_, i) => (
        <rect
          key={i}
          x={(i % 5) * 20}
          y={Math.floor(i / 5) * 20}
          width="18"
          height="18"
          className={kept.includes(i) ? (last ? "fill-conduction-lt" : "fill-ink-3") : "fill-line/60"}
        />
      ))}
    </svg>
  );
}

export default async function Home() {
  const selected = publications.filter((p) => p.highlight).slice(0, 3);
  const [latest, themes] = await Promise.all([getPublishedNews(3), getThemes()]);

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────── */}
      <section className="on-dark relative overflow-hidden bg-ink text-frost">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background:
              "radial-gradient(60% 70% at 78% 45%, rgba(98,195,216,0.14), transparent 70%), radial-gradient(40% 50% at 85% 70%, rgba(240,178,84,0.10), transparent 70%)",
          }}
        />
        <div className="wrap relative grid min-h-[100svh] items-center gap-6 pt-24 pb-12 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:pt-16">
          <div className="max-w-xl">
            <p className="text-[1rem] text-frost-muted">
              {site.name} {site.tagline}
            </p>
            <h1 className="mt-5 text-[2.75rem] leading-[1.05] sm:text-[3.6rem] lg:text-[var(--text-hero)]">
              We design materials on a computer before they exist in a lab.
            </h1>
            <p className="mt-7 max-w-[34rem] text-[1.15rem] leading-relaxed text-frost-muted">
              CMD uses first-principles quantum mechanics and machine learning to understand and design materials for
              spintronics, quantum devices, sensing and clean energy, and works with experimental partners to test them.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/research" className="btn btn-amber">
                Explore our research
              </Link>
              {labEnabled && (
                <Link href="/lab" className="btn btn-ghost">
                  Try the interactive lab
                </Link>
              )}
            </div>
          </div>
          <LatticeCanvas
            className="h-[380px] sm:h-[480px] lg:-mr-10 lg:h-[640px] xl:-mr-24"
            captionClassName="lg:pr-10 xl:pr-24"
          />
        </div>
      </section>
      <div aria-hidden className="pixel-edge text-ink" />

      {/* ── Statement ────────────────────────────────────── */}
      <section className="pt-12 pb-20 md:pt-16 md:pb-28">
        <div className="wrap">
          <p className="max-w-[56rem] font-display text-[1.5rem] leading-[1.4] font-medium tracking-[-0.015em] md:text-[2.05rem]">
            Every material property, from the colour of a semiconductor to the speed of a battery, is decided by how
            electrons arrange themselves among atoms. We calculate that arrangement directly, then use it to decide
            which materials are worth making.
          </p>
          <p className="mt-8 text-muted">
            Our main codes are {tools.slice(0, -1).join(", ")}
            {tools.length > 1 && " and "}
            {tools.at(-1)}.
          </p>
        </div>
      </section>

      {/* ── Themes ───────────────────────────────────────── */}
      <section className="pb-20 md:pb-28">
        <div className="wrap">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-[2rem] md:text-[var(--text-h2)]">What we work on</h2>
            <Link href="/research" className="link">
              All research themes
            </Link>
          </div>
          <ul className="grid gap-x-8 gap-y-14 md:grid-cols-2">
            {themes.map((t) => (
              <li key={t.id} className="group relative">
                <ThemeVisual id={t.id} className="aspect-[16/10] rounded-[6px]" />
                <h3 className="mt-5 text-[1.35rem] leading-snug md:text-[1.5rem]">
                  <Link href={`/research#${t.id}`} className="after:absolute after:inset-0 group-hover:text-valence">
                    {t.title}
                  </Link>
                </h3>
                <p className="mt-2 max-w-[34rem] text-muted">{t.summary}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Workflow (a real sequence, so it is numbered) ── */}
      <section className="bg-paper-2 py-20 md:py-28">
        <div className="wrap">
          <h2 className="max-w-2xl text-[2rem] md:text-[var(--text-h2)]">How a prediction becomes a material</h2>
          <p className="measure mt-4 text-muted">
            Most candidates are ruled out by the computer long before they cost anyone a synthesis run.
          </p>
          <ol className="mt-14 grid gap-10 md:grid-cols-5 md:gap-6">
            {workflow.map((step, i) => (
              <li key={step.title} className="flex gap-6 md:block">
                <Candidates kept={KEPT[Math.min(i, KEPT.length - 1)]} last={i === workflow.length - 1} />
                <div>
                  <h3 className="text-[1.05rem] font-semibold tracking-normal md:mt-6">
                    {i + 1}. {step.title}
                  </h3>
                  <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Interactive band structure ───────────────────── */}
      {labEnabled && (
        <section className="on-dark bg-ink py-20 text-frost md:py-28">
          <div className="wrap">
            <div className="mb-12 grid gap-6 lg:grid-cols-[1.45fr_1fr]">
              <h2 className="text-[2rem] md:text-[var(--text-h2)]">Open a topological gap yourself</h2>
              <p className="text-frost-muted">
                This is the Haldane model, the simplest recipe for a quantum anomalous Hall insulator and a cousin of
                the Janus materials we study. Move the sliders and watch the bands at K touch and reopen.
              </p>
            </div>
            <BandExplorer showPhase={false} />
            <Link href="/lab" className="btn btn-ghost mt-12">
              Open the full interactive lab
            </Link>
          </div>
        </section>
      )}

      {/* ── Papers and news ──────────────────────────────── */}
      <section className="py-20 md:py-28">
        <div className={`wrap grid gap-16 ${latest.length ? "lg:grid-cols-[1.3fr_1fr]" : ""}`}>
          <div>
            <div className="mb-6 flex items-end justify-between gap-4">
              <h2 className="text-[1.9rem]">Selected papers</h2>
              <Link href="/publications" className="link text-[0.95rem]">
                All publications
              </Link>
            </div>
            <ul className="border-t border-line">
              {selected.map((p) => (
                <li key={p.id} className="border-b border-line py-6">
                  <p className="text-[1.12rem] leading-snug font-medium">
                    {p.doi ? (
                      <a href={`https://doi.org/${p.doi}`} className="hover:text-valence hover:underline">
                        {p.title}
                      </a>
                    ) : (
                      p.title
                    )}
                  </p>
                  <p className="mt-2 text-[0.92rem] text-muted">
                    {p.authors}. <em>{p.venue}</em>, {p.year}
                  </p>
                </li>
              ))}
            </ul>
          </div>
          {latest.length > 0 && (
            <div>
              <div className="mb-6 flex items-end justify-between gap-4">
                <h2 className="text-[1.9rem]">News</h2>
                <Link href="/news" className="link text-[0.95rem]">
                  All news
                </Link>
              </div>
              <ul className="border-t border-line">
                {latest.map((n) => (
                  <li key={n.id} className="border-b border-line py-6">
                    <time dateTime={n.date} className="text-[0.88rem] text-muted">
                      {fmtDate(n.date)}
                    </time>
                    <p className="mt-1 font-medium leading-snug">
                      <Link href={`/news/${n.id}`} className="hover:text-valence hover:underline">
                        {n.title}
                      </Link>
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* ── Join ─────────────────────────────────────────── */}
      <section className="on-dark bg-ink-3 text-frost">
        <div aria-hidden className="pixel-edge text-paper [mask-position:-420px_0]" />
        <div className="wrap grid items-end gap-10 pt-12 pb-20 md:grid-cols-[1fr_auto] md:pt-16 md:pb-28">
          <div>
            <h2 className="max-w-[44rem] text-[2rem] md:text-[2.8rem]">
              We are looking for students and collaborators
            </h2>
            <p className="measure mt-5 text-[1.1rem] text-frost/85">
              If you enjoy physics, chemistry and code in roughly equal parts, there is probably a project here for you.
            </p>
          </div>
          <Link href="/join" className="btn btn-amber justify-self-start">
            See how to join
          </Link>
        </div>
      </section>
    </>
  );
}
