import { useMemo, useState } from 'react';
import { GridBackdrop } from '../components/GridBackdrop';
import { PageHeader, type Route } from '../components/PageHeader';
import { Mannequin3DStage } from '../components/Mannequin3D';
import { FitDNA } from '../components/FitDNA';
import { ARCHETYPES } from '../data/archetypes';
import { LOOKS, lookById, lookTotal, type Item, type ItemSlot } from '../data/looks';
import { stylistById } from '../data/stylists';
import { addRemix, useProfile } from '../state/profile';

type Props = { setRoute: (r: Route) => void };

const SLOTS: ItemSlot[] = ['outerwear', 'top', 'bottom', 'shoes', 'bag', 'accessory'];

/**
 * Remix Studio. Open with a base look (#remix + window.__remixBase = lookId).
 * The user can swap any slot with an item from another look in the catalogue
 * — same archetype is suggested, but cross-archetype swaps are allowed (the
 * point of remixing is breaking convention).
 *
 * Saving creates a Remix in profile state. Attribution chain links the remix
 * back to its base. Future: chain across remixes-of-remixes.
 */
export function Remix({ setRoute }: Props) {
  const profile = useProfile();
  const baseId = ((window as any).__remixBase as string | undefined) ?? LOOKS[0].id;
  const base = lookById(baseId) ?? LOOKS[0];
  const baseStylist = stylistById(base.stylistId)!;
  const baseArch = ARCHETYPES.find((a) => a.id === base.archetypeId)!;

  const [title, setTitle] = useState(`${base.title} · remix`);
  const [archetypeId, setArchetypeId] = useState(base.archetypeId);
  const [swapped, setSwapped] = useState<Record<string, Item>>({});
  const [openSlot, setOpenSlot] = useState<ItemSlot | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  const items = useMemo(() => {
    return base.items.map((it) => swapped[it.slot] ?? it);
  }, [base.items, swapped]);
  const total = items.reduce((s, it) => s + it.price, 0);
  const baseTotal = lookTotal(base);

  // Pool of swap candidates for a given slot — every item in the catalogue
  // wearing that slot, deduplicated by name+brand.
  const candidatesForSlot = (slot: ItemSlot): Item[] => {
    const seen = new Set<string>();
    const out: Item[] = [];
    for (const l of LOOKS) {
      for (const it of l.items) {
        if (it.slot !== slot) continue;
        const k = it.name + '|' + it.brand;
        if (seen.has(k)) continue;
        seen.add(k);
        out.push(it);
      }
    }
    return out;
  };

  const onSave = () => {
    const r = addRemix({
      baseLookId: base.id,
      title,
      archetypeId,
      swappedItems: swapped,
    });
    setSaved(r.id);
  };

  const palette: [string, string, string] = [
    items[0]?.swatch ?? base.palette[0],
    items[1]?.swatch ?? base.palette[1],
    items[2]?.swatch ?? base.palette[2],
  ];

  if (saved) {
    return (
      <div className="page page-active remix-page">
        <GridBackdrop />
        <PageHeader route="remix" setRoute={setRoute} showSub={false} />
        <div className="remix-saved">
          <div className="commission-confirm-eyebrow">remix saved · {saved}</div>
          <h1 className="commission-confirm-title">
            <em>{title}</em> is in your wardrobe.
          </h1>
          <p className="remix-saved-copy">
            attribution chain: <strong>{base.title}</strong> by {baseStylist.name} → your remix.
            if anyone buys it, the original stylist gets a cut.
          </p>
          <div className="commission-confirm-actions">
            <button className="cta-pill" onClick={() => setRoute('wardrobe')}>
              see in wardrobe →
            </button>
            <button className="cta-pill is-ghost" onClick={() => setRoute('looks')}>
              back to fits
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page page-active remix-page">
      <GridBackdrop />
      <PageHeader route="remix" setRoute={setRoute} showSub={false} />

      <div className="remix-frame">
        <button className="lookdetail-back" onClick={() => setRoute('look')}>← back to fit</button>

        <aside className="remix-controls">
          <div className="remix-attribution">
            <div className="lookdetail-eyebrow">remixing —</div>
            <div className="remix-attribution-base">
              {base.title}<br />
              <span className="remix-attribution-by">by {baseStylist.name}</span>
            </div>
          </div>

          <div className="brief-field">
            <label className="brief-label">title your remix</label>
            <input
              className="remix-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="brief-field">
            <label className="brief-label">re-cast archetype</label>
            <div className="brief-chip-row">
              {ARCHETYPES.map((a) => (
                <button
                  key={a.id}
                  className={'tier-chip' + (archetypeId === a.id ? ' is-active' : '')}
                  onClick={() => setArchetypeId(a.id)}
                >
                  <span className="affinity-dot" style={{ background: a.color }} />
                  {a.name.replace('The ', '').toLowerCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="brief-field">
            <label className="brief-label">items · click to swap</label>
            <ul className="item-list">
              {items.map((it) => {
                const wasSwapped = !!swapped[it.slot];
                return (
                  <li key={it.slot} className="item-row" data-swapped={wasSwapped}>
                    <span className="item-swatch" style={{ background: it.swatch }} />
                    <div className="item-info">
                      <div className="item-name">{it.name}</div>
                      <div className="item-brand">{it.brand}</div>
                    </div>
                    <div className="item-price">€{it.price.toLocaleString()}</div>
                    <button className="item-swap" onClick={() => setOpenSlot(it.slot)}>swap</button>
                  </li>
                );
              })}
            </ul>
          </div>

          <button className="cta-pill is-block is-large" onClick={onSave}>
            save remix · €{total.toLocaleString()} {total !== baseTotal && (
              <span className="remix-delta-inline">
                ({total < baseTotal ? '−' : '+'}€{Math.abs(total - baseTotal).toLocaleString()})
              </span>
            )}
          </button>
        </aside>

        <div className="remix-stage">
          <div className="lookdetail-stage-inner">
            <Mannequin3DStage color={palette[0]} accent speed={0.4} figureHeight={3.4} />
          </div>
          <div className="remix-stage-meta">
            <FitDNA palette={palette} silhouette={base.silhouette} texture={base.texture} />
            <span className="archetype-badge" style={{ borderColor: baseArch.color }}>
              <span className="affinity-dot" style={{ background: ARCHETYPES.find((a) => a.id === archetypeId)!.color }} />
              {ARCHETYPES.find((a) => a.id === archetypeId)!.name.replace('The ', '').toLowerCase()}
            </span>
          </div>
        </div>
      </div>

      {/* Slot picker — full-pane overlay listing every item for that slot */}
      {openSlot && (
        <>
          <div className="swap-scrim" onClick={() => setOpenSlot(null)} />
          <aside className="swap-drawer remix-picker" role="dialog">
            <header className="swap-head">
              <div>
                <div className="swap-eyebrow">swap · {openSlot}</div>
                <div className="swap-title">pick any piece</div>
                <div className="swap-sub">cross-archetype is allowed — that's the point.</div>
              </div>
              <button className="swap-close" onClick={() => setOpenSlot(null)}>×</button>
            </header>
            <ul className="swap-list">
              {candidatesForSlot(openSlot).map((it, i) => (
                <li key={i}>
                  <button
                    className="swap-item"
                    onClick={() => {
                      setSwapped((s) => ({ ...s, [openSlot]: it }));
                      setOpenSlot(null);
                    }}
                  >
                    <span className="swap-item-swatch" style={{ background: it.swatch }} />
                    <span className="swap-item-info">
                      <span className="swap-item-name">{it.name}</span>
                      <span className="swap-item-brand">{it.brand}</span>
                    </span>
                    <span className="swap-item-delta is-up">€{it.price.toLocaleString()}</span>
                  </button>
                </li>
              ))}
            </ul>
            {/* keep the prop quieted */}
            <div style={{ display: 'none' }}>{profile.primary}</div>
          </aside>
        </>
      )}
    </div>
  );
}
