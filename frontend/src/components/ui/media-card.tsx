import Link from "next/link";
import type { ImageSlotId } from "@/data/media-slots";
import type { MediaLibrary } from "@/types/content";
import { SchoolImage } from "@/components/media/school-image";
import { Icon } from "./icon";

export function MediaCard({ title, description, href, slotId, library }: {
  title: string;
  description: string;
  href: string;
  slotId: ImageSlotId;
  library: MediaLibrary;
}) {
  return (
    <Link className="media-card" href={href}>
      <SchoolImage slotId={slotId} library={library} sizes="(min-width: 1200px) 18vw, (min-width: 768px) 30vw, (min-width: 480px) 45vw, 90vw" />
      <div className="media-card-copy"><div><h3>{title}</h3><p>{description}</p></div><Icon name="compass" /></div>
    </Link>
  );
}
