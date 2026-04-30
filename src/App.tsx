import { useEffect, useState } from 'react';
import type { Route } from './components/PageHeader';
import { Landing } from './pages/Landing';
import { Discover } from './pages/Discover';
import { Stylists } from './pages/Stylists';
import { StylistDetail } from './pages/StylistDetail';
import { Looks } from './pages/Looks';
import { LookDetail } from './pages/LookDetail';
import { Remix } from './pages/Remix';
import { Commission } from './pages/Commission';
import { Wardrobe } from './pages/Wardrobe';
import { Catalogue } from './pages/Catalogue';
import { Archetypes } from './pages/Archetypes';
import { Outfits } from './pages/Outfits';
import { Playground } from './pages/Playground';
import { Fit } from './pages/Fit';
import { Manifesto } from './pages/Manifesto';

const VALID_ROUTES: Route[] = [
  'landing',
  'discover',
  'stylists',
  'stylist',
  'looks',
  'look',
  'remix',
  'commission',
  'wardrobe',
  'catalogue',
  'archetypes',
  'outfits',
  'playground',
  'fit',
  'manifesto',
];

function readRoute(): Route {
  const raw = (window.location.hash || '#landing').replace('#', '') as Route;
  return VALID_ROUTES.includes(raw) ? raw : 'landing';
}

export default function App() {
  const [route, setRouteState] = useState<Route>(readRoute);

  useEffect(() => {
    const onHash = () => setRouteState(readRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const setRoute = (r: Route) => {
    window.location.hash = r;
    setRouteState(r);
  };

  const Page =
    route === 'discover'   ? Discover     :
    route === 'stylists'   ? Stylists     :
    route === 'stylist'    ? StylistDetail:
    route === 'looks'      ? Looks        :
    route === 'look'       ? LookDetail   :
    route === 'remix'      ? Remix        :
    route === 'commission' ? Commission   :
    route === 'wardrobe'   ? Wardrobe     :
    route === 'catalogue'  ? Catalogue    :
    route === 'archetypes' ? Archetypes   :
    route === 'outfits'    ? Outfits      :
    route === 'playground' ? Playground   :
    route === 'fit'        ? Fit          :
    route === 'manifesto'  ? Manifesto    :
    Landing;

  return <Page setRoute={setRoute} key={route} />;
}
