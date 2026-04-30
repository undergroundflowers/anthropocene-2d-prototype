import type { Stylist } from '../data/stylists';

type Props = {
  stylist: Stylist;
  onClick?: () => void;
  size?: 'sm' | 'md';
};

const tierLabel: Record<Stylist['tier'], string> = {
  featured: 'featured',
  house: 'house',
  community: 'community',
  ai: 'ai persona',
};

/** Avatar (initials) + name + tier badge. Stand-in for a profile chip. */
export function StylistCredit({ stylist, onClick, size = 'md' }: Props) {
  const initials = stylist.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  return (
    <button
      type="button"
      className={'stylist-credit' + (size === 'sm' ? ' is-sm' : '')}
      onClick={onClick}
      data-tier={stylist.tier}
    >
      <span className="stylist-credit-avatar">{initials}</span>
      <span className="stylist-credit-meta">
        <span className="stylist-credit-name">{stylist.name}</span>
        <span className="stylist-credit-tier">{tierLabel[stylist.tier]} · {stylist.handle}</span>
      </span>
    </button>
  );
}
