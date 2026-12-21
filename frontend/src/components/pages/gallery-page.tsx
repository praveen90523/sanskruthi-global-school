"use client";
import { useEffect, useRef, useState } from "react";
import type { PublicContent } from "@/types/content";
import { resolveAsset } from "@/lib/media";
import { ContentImage } from "@/components/media/school-image";
import { ContentVideo } from "@/components/media/content-video";
import { SectionHeading } from "@/components/ui/section-heading";
import { Empty } from "./resource-frame";
export function GalleryPage({content,initialCategory="all",initialAlbum=""}:{content:PublicContent;initialCategory?:string;initialAlbum?:string}) {
  const categories=["all","campus","academics","sports","events","activities"];
  const [category,setCategory]=useState(categories.includes(initialCategory)?initialCategory:"all"),[album,setAlbum]=useState(initialAlbum),[active,setActive]=useState<number|null>(null);
  const dialog=useRef<HTMLDialogElement>(null);
  const albums=content.albums.filter(x=>(category==="all"||x.category===category)&&(!album||x.id===album));
  const photoAlbums = albums.filter(item => item.assetIds.some(id => resolveAsset(content.media, id)?.kind === "image"));
  const ids=[...new Set(albums.flatMap(x=>x.assetIds))];
  const photos=ids.filter(id=>resolveAsset(content.media,id)?.kind==="image");
  const featured = category === "all" && !album && photos.includes("preview/gallery/assembly")
    ? ["assembly","robotics","basketball","swimming","dance"].map(name => "preview/gallery/" + name)
    : photos;
  const videos=ids.map(id=>resolveAsset(content.media,id)).filter(x=>x?.kind==="video");
  useEffect(()=>{if(active!==null)dialog.current?.showModal();else dialog.current?.close();},[active]);
  const move=(by:number)=>setActive(x=>x===null?null:(x+by+photos.length)%photos.length);
  return <>
    <SectionHeading>Our Gallery</SectionHeading><p className="section-introduction">{photos.some(id => id.startsWith("preview/")) ? "Sample albums from the design references." : "Explore school life through approved photographs and films."}</p>
    <div className="resource-filters" role="group" aria-label="Gallery categories">{categories.map(x=><button key={x} aria-pressed={category===x} onClick={()=>{setCategory(x);setAlbum("");}}>{x}</button>)}</div>
    {album&&<button className="resource-action" onClick={()=>setAlbum("")}>Show all albums in this category</button>}
    <section className="interior-section" aria-label="Photo albums">{photoAlbums.length?<div className="album-grid">{photoAlbums.map(x=>{const count=[...new Set(x.assetIds)].filter(id=>resolveAsset(content.media,id)?.kind==="image").length;return <button className="resource-card album-button" key={x.id} onClick={()=>setAlbum(x.id)} aria-label={`Open ${x.title}, ${count} photos`}><ContentImage assetId={[x.coverAssetId,...x.assetIds].find(id=>resolveAsset(content.media,id)?.kind==="image")} library={content.media} label={x.title} sizes="(min-width: 1000px) 23vw, 44vw"/><span className="resource-card-copy"><strong>{x.title}</strong><span>{count} {count===1?"photo":"photos"}</span></span></button>;})}</div>:<Empty>No approved albums are available in this category yet.</Empty>}</section>
    <section className="interior-section"><SectionHeading>Featured Gallery</SectionHeading>{photos.length?<div className="featured-grid">{featured.map(id=><button key={id} className="photo-button" aria-label={`Open photograph ${photos.indexOf(id)+1} of ${photos.length}`} onClick={()=>setActive(photos.indexOf(id))}><ContentImage assetId={id} label="School photograph" library={content.media} sizes="(min-width: 900px) 33vw, 92vw"/></button>)}</div>:<Empty>School photographs will appear here when supplied.</Empty>}</section>
    <section className="interior-section"><SectionHeading>Video Gallery</SectionHeading>{videos.length?<div className="album-grid">{videos.map(x=>x&&<ContentVideo key={x.id} asset={x} poster={albums.find(album=>album.assetIds.includes(x.id))?.coverAssetId} library={content.media}/>)}</div>:<Empty>School videos will appear here when supplied.</Empty>}</section>
    <dialog ref={dialog} className="gallery-dialog" aria-label="School photograph viewer" onCancel={()=>setActive(null)} onClose={()=>setActive(null)} onKeyDown={e=>{if(e.key==="ArrowLeft"){e.preventDefault();move(-1);}if(e.key==="ArrowRight"){e.preventDefault();move(1);}}}>
      <button autoFocus className="resource-action" onClick={()=>setActive(null)}>Close viewer</button>
      {active!==null&&photos[active]&&<ContentImage assetId={photos[active]} library={content.media} label="School photograph" sizes="90vw"/>}
      <div className="lightbox-controls"><button disabled={photos.length<2} onClick={()=>move(-1)}>Previous photograph</button><span aria-live="polite">{active===null?0:active+1} / {photos.length}</span><button disabled={photos.length<2} onClick={()=>move(1)}>Next photograph</button></div>
    </dialog>
  </>;
}
