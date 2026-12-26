import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { PublicationList } from "@/components/PublicationList";
import { publications } from "@/data/publications";
import { getThemes } from "@/lib/content";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Publications",
  description: "Peer-reviewed publications from the Computational Material Design group.",
};

export default async function PublicationsPage({
  searchParams,
}: {
  searchParams: Promise<{ theme?: string }>;
}) {
  const [{ theme }, themes] = await Promise.all([searchParams, getThemes()]);
  return (
    <>
      <PageHeader title="Publications">
        <p className="measure mt-5 text-[1.15rem] leading-relaxed text-frost-muted">
          Papers from the group, newest first. A complete and always up-to-date list is on{" "}
          <a className="link" href={site.scholar}>
            Google Scholar
          </a>
          .
        </p>
      </PageHeader>
      <section className="pt-4 pb-16 md:pt-6">
        <div className="wrap">
          <PublicationList publications={publications} themes={themes} initialTheme={theme} />
        </div>
      </section>
    </>
  );
}
