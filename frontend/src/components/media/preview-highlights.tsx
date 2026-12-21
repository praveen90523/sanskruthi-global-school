import type { MediaLibrary } from "@/types/content";
import { ContentImage } from "./school-image";

export function PreviewHighlights({ library }: { library: MediaLibrary }) {
  if (!library.assets["preview/news-events/race"]) return null;
  return <div className="preview-highlights">
    <p>Reference photos only · No event records</p>
    <div className="highlight-photos">
      {["race", "science", "performance"].map(name =>
        <ContentImage key={name} library={library} assetId={"preview/news-events/" + name} label="Reference preview" sizes="30vw" />)}
    </div>
  </div>;
}
