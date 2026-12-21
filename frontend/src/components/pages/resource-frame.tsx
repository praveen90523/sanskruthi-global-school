import "./interior-pages.css";
import "./resource-pages.css";
import type { ReactNode } from "react";
import type { MediaLibrary } from "@/types/content";
import { pages, type PageId } from "@/lib/pages";
import { PageHero } from "@/components/layout/page-hero";
export function ResourceFrame({pageId,library,children,hero}:{pageId:PageId;library:MediaLibrary;children:ReactNode;hero?: { description?: string; cleanBackground?: boolean; fallbackAssetId?: string; loading?: boolean }}) {
  return <main id="main-content" className="interior-page resource-page" tabIndex={-1}><PageHero title={pages[pageId].title} slotId={pages[pageId].heroSlot} library={library} {...hero}/><div className="container interior-content">{children}</div></main>;
}
export function Empty({children}:{children:ReactNode}) { return <p className="resource-empty">{children}</p>; }
