import {getPublicContent} from '@/lib/content';
import {pageMetadata} from '@/lib/pages';
import {ResourceFrame} from '@/components/pages/resource-frame';
import {GalleryPage} from '@/components/pages/gallery-page';
export const metadata=pageMetadata('gallery');
export default async function Page({searchParams}:{searchParams:Promise<{category?:string;album?:string}>}){const content=await getPublicContent();const query=await searchParams;return <ResourceFrame pageId="gallery" library={content.media}><GalleryPage key={JSON.stringify(query)} content={content} initialCategory={query.category} initialAlbum={query.album}/></ResourceFrame>;}
