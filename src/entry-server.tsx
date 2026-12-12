import { renderToString } from 'react-dom/server';
import SiteRoot from './SiteRoot';

import { getRouteMeta, getStructuredData, prerenderRoutes, stagingRoutes } from './lib/seo';
export { MAINTENANCE_MODE } from './siteMode';

export { prerenderRoutes, stagingRoutes };

export function render(pathname = '/') {
  return {
    appHtml: renderToString(<SiteRoot pathname={pathname} />),
    metadata: getRouteMeta(pathname),
    structuredData: getStructuredData(pathname),
  };
}
