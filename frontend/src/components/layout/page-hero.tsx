import Link from "next/link";
import { pages } from "@/lib/pages";
import { PageSchema } from "./structured-data";
import type { ImageSlotId } from "@/data/media-slots";
import type { MediaLibrary } from "@/types/content";
import { ContentImage, SchoolImage } from "@/components/media/school-image";
import { resolveAsset, resolveMedia } from "@/lib/media";

export function PageHero({ title, slotId, library, description, cleanBackground = false, fallbackAssetId, loading = false }: {
  title: string; slotId: ImageSlotId; library: MediaLibrary; description?: string; cleanBackground?: boolean; fallbackAssetId?: string; loading?: boolean;
}) {
  const slotImage = resolveMedia(library, slotId)?.kind === "image";
  const fallbackImage = resolveAsset(library, fallbackAssetId)?.kind === "image";
  const page = Object.entries(pages).find(([, definition]) => definition.heroSlot === slotId);
  const Heading = loading ? "p" : "h1";
  const headingId = loading ? "page-title-loading" : "page-title";
  return (
    <section className={`page-hero${cleanBackground ? " page-hero--clean" : ""}`} aria-labelledby={headingId}>
      {!loading && page && <PageSchema trail={[{ path: "/" + page[0], name: title }]} type={page[0] === "about" ? "AboutPage" : page[0] === "contact" ? "ContactPage" : "WebPage"} />}
      {slotImage || !cleanBackground ? <SchoolImage slotId={slotId} library={library} className="page-hero-image" sizes="100vw" preload hideUnavailable={cleanBackground} /> :
        fallbackImage && <ContentImage assetId={fallbackAssetId} library={library} label="School event" className="page-hero-image" sizes="100vw" hideUnavailable />}
      <div className="container page-hero-copy"><Heading id={headingId} className="page-hero-title">{title}</Heading><nav aria-label="Breadcrumb"><ol><li><Link href="/">Home</Link></li><li aria-current="page">{title}</li></ol></nav>
        {description && <p className="page-hero-description">{description}</p>}
      </div>
    </section>
  );
}
