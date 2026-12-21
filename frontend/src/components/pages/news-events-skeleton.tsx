import { ResourceFrame } from "./resource-frame";
import { SectionHeading } from "@/components/ui/section-heading";

export function NewsEventsSkeleton() {
  return <ResourceFrame pageId="news-events" library={{ assets: {}, slots: {} }} hero={{ cleanBackground: true, loading: true }}>
    <section className="interior-section" aria-busy="true" aria-labelledby="updates-loading">
      <SectionHeading id="updates-loading">Latest News &amp; Events</SectionHeading>
      <p className="sr-only" role="status">Loading school updates</p>
      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
        {[1, 2, 3].map(id => <div key={id} className="rounded-2xl border border-(--border) p-6 motion-safe:animate-pulse">
          <div className="mb-6 aspect-video rounded-lg bg-(--tint)" />
          <div className="mb-3 h-4 w-1/3 rounded bg-(--tint)" />
          <div className="h-5 w-3/4 rounded bg-(--tint)" />
        </div>)}
      </div>
    </section>
  </ResourceFrame>;
}
