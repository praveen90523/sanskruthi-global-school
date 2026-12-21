import type { SchoolDocument } from "@/types/content";
import { isPublicMediaUrl } from "@/lib/media";
export function validDocuments(items: readonly SchoolDocument[]) { return items.filter(x=>isPublicMediaUrl(x.url) && x.mimeType==="application/pdf"); }
export function DocumentList({items}:{items:readonly SchoolDocument[]}) {
  const files=validDocuments(items);
  return files.length ? <ul className="document-links">{files.map(x=><li key={x.id}><span>{x.title}<small>PDF document</small></span><span><a href={x.url} target="_blank" rel="noopener noreferrer">View PDF<span className="sr-only">: {x.title} (new tab)</span></a><a href={x.url} download data-analytics={x.category === "circular" ? "circular-download" : undefined}>Download<span className="sr-only">: {x.title}</span></a></span></li>)}</ul>:<p className="resource-empty">Approved PDF files are awaited. Please contact the school for current information.</p>;
}
