import type { MediaLibrary, SchoolEvent, StudentAchievement } from "@/types/content";
import { ContentImage } from "@/components/media/school-image";
import { Icon, type IconName } from "@/components/ui/icon";

function RecordDate({ value }: { value?: string }) {
  if (!value || Number.isNaN(Date.parse(value))) return null;
  return <time dateTime={value}>{new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date(value))}</time>;
}
function CollectionEmpty({ icon, title, children }: { icon: IconName; title: string; children: string }) {
  return <div className="collection-empty"><span className="collection-empty-icon"><Icon name={icon} /></span><div><h3>{title}</h3><p>{children}</p></div></div>;
}
export function AchievementList({ achievements, library, compact = false }: {
  achievements: readonly StudentAchievement[]; library: MediaLibrary; compact?: boolean;
}) {
  if (!achievements.length) return <CollectionEmpty icon="award" title="Achievements to come">Student achievements will appear here when published by the school.</CollectionEmpty>;
  return <div className={`collection-grid${compact ? " collection-grid--compact" : ""}`}>
    {achievements.map((item) => <article className="collection-card" key={item.id}>
      <ContentImage assetId={item.assetIds[0]} label={item.title} library={library} sizes={compact ? "(min-width: 1200px) 30vw, 92vw" : "(min-width: 900px) 30vw, (min-width: 600px) 44vw, 92vw"} />
      <div className="collection-card-copy"><h3>{item.title}</h3><p>{item.description}</p><RecordDate value={item.date} /></div>
    </article>)}
  </div>;
}
export function EventList({ events, library }: { events: readonly SchoolEvent[]; library: MediaLibrary }) {
  if (!events.length) return <CollectionEmpty icon="calendar" title="School updates to come">Event announcements and dates will appear here when published by the school.</CollectionEmpty>;
  return <div className="collection-grid">
    {events.map((item) => <article className="collection-card" key={item.id}>
      <ContentImage assetId={item.coverAssetId} label={item.title} library={library} sizes="(min-width: 900px) 30vw, (min-width: 600px) 44vw, 92vw" />
      <div className="collection-card-copy"><h3>{item.title}</h3><p>{item.summary}</p><RecordDate value={item.startsAt} /></div>
    </article>)}
  </div>;
}
