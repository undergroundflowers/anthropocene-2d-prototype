import type { Item, SwapAlt } from '../data/looks';

type Props = {
  open: boolean;
  forItem: Item | null;
  swaps: SwapAlt[];
  onClose: () => void;
  onPick: (alt: SwapAlt) => void;
};

/**
 * Bottom drawer surfacing same-archetype alternatives for a single slot.
 * The stylist (or AI) pre-approved this graph — anything in here keeps the
 * look coherent. Price delta is signed so the user sees the impact instantly.
 */
export function SwapDrawer({ open, forItem, swaps, onClose, onPick }: Props) {
  if (!open || !forItem) return null;
  const matching = swaps.filter((s) => s.forSlot === forItem.slot);

  return (
    <>
      <div className="swap-scrim" onClick={onClose} />
      <aside className="swap-drawer" role="dialog" aria-label="swap alternatives">
        <header className="swap-head">
          <div>
            <div className="swap-eyebrow">swap · {forItem.slot}</div>
            <div className="swap-title">{forItem.name}</div>
            <div className="swap-sub">{forItem.brand} · €{forItem.price.toLocaleString()}</div>
          </div>
          <button className="swap-close" onClick={onClose} aria-label="close">×</button>
        </header>
        {matching.length === 0 ? (
          <div className="swap-empty">
            no stylist-approved alternatives for this piece yet.
            <br />
            <span className="swap-empty-sub">request one from the stylist →</span>
          </div>
        ) : (
          <ul className="swap-list">
            {matching.map((alt, idx) => (
              <li key={idx}>
                <button className="swap-item" onClick={() => onPick(alt)}>
                  <span className="swap-item-swatch" style={{ background: alt.item.swatch }} />
                  <span className="swap-item-info">
                    <span className="swap-item-name">{alt.item.name}</span>
                    <span className="swap-item-brand">{alt.item.brand}</span>
                  </span>
                  <span className={'swap-item-delta' + (alt.delta < 0 ? ' is-down' : ' is-up')}>
                    {alt.delta < 0 ? '−' : '+'}€{Math.abs(alt.delta).toLocaleString()}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </aside>
    </>
  );
}
