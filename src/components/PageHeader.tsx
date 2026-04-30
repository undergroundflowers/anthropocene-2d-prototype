export type Route =
  | 'landing'
  | 'discover'
  | 'stylists'
  | 'stylist'
  | 'looks'
  | 'look'
  | 'remix'
  | 'commission'
  | 'wardrobe'
  | 'catalogue'
  | 'archetypes'
  | 'outfits'
  | 'playground'
  | 'fit'
  | 'manifesto';

type Props = {
  route: Route;
  setRoute: (r: Route) => void;
  showSub?: boolean;
};

type NavItem = { id: Route; label: string };
const NAV: NavItem[] = [
  { id: 'discover', label: 'discover' },
  { id: 'stylists', label: 'stylists' },
  { id: 'looks',    label: 'fits' },
  { id: 'commission', label: 'commission' },
  { id: 'wardrobe', label: 'wardrobe' },
  { id: 'catalogue', label: 'catalogue' },
];

// Routes that should highlight a parent nav item.
const NAV_ALIAS: Partial<Record<Route, Route>> = {
  look: 'looks',
  remix: 'looks',
  outfits: 'looks',
  stylist: 'stylists',
  archetypes: 'discover',
  fit: 'wardrobe',
};

export function PageHeader({ route, setRoute, showSub = true }: Props) {
  const activeNav = NAV_ALIAS[route] ?? route;
  return (
    <header className="page-header">
      <div className="page-header-left">
        <div className="brand" onClick={() => setRoute('landing')}>
          anthropocene
        </div>
        {showSub && <div className="sub">prototype 03 — 2d &amp; live catalogue</div>}
      </div>

      <div className="page-header-center">
        <button className="manifesto-small" onClick={() => setRoute('manifesto')}>
          `manifesto
        </button>
      </div>

      <nav className="page-header-right">
        {NAV.map((n) => (
          <button
            key={n.id}
            className={'nav-link' + (activeNav === n.id ? ' active' : '')}
            onClick={() => setRoute(n.id)}
          >
            {n.label}
          </button>
        ))}
      </nav>
    </header>
  );
}
