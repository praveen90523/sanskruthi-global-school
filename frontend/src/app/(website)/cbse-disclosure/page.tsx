import {getPublicContent} from '@/lib/content';
import {pageMetadata} from '@/lib/pages';
import {ResourceFrame} from '@/components/pages/resource-frame';
import {DisclosurePage} from '@/components/pages/disclosure-page';
export const metadata=pageMetadata('cbse-disclosure');
export default async function Page(){const content=await getPublicContent();return <ResourceFrame pageId="cbse-disclosure" library={content.media}><DisclosurePage  content={content}/></ResourceFrame>;}
