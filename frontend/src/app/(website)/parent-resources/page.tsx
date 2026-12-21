import {getPublicContent} from '@/lib/content';
import {pageMetadata} from '@/lib/pages';
import {ResourceFrame} from '@/components/pages/resource-frame';
import {ParentResourcesPage} from '@/components/pages/parent-resources-page';
export const metadata=pageMetadata('parent-resources');
export default async function Page(){const content=await getPublicContent();return <ResourceFrame pageId="parent-resources" library={content.media}><ParentResourcesPage  content={content}/></ResourceFrame>;}
