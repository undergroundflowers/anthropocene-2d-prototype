import { useEffect, useRef, useState } from 'react';
import { FitDNA } from './FitDNA';
import { StylistCredit } from './StylistCredit';
import { ARCHETYPES } from '../data/archetypes';
import { stylistById } from '../data/stylists';
import { lookTotal, type Look } from '../data/looks';
import { toggleSavedLook, useProfile } from '../state/profile';

type Variant = 'feed' | 'mini';

type Props = {
  look: Look;
  variant?: Variant;
  onOpen?: () => void;
  onArchetypeClick?: (archetypeId: string) => void;
  onStylistClick?: (stylistId: string) => void;
};

/**
 * Atomic shopping unit. The hero is now a real product photo (the look's
 * primary item — usually the top or outerwear) cycled through its angles on
 * hover. Reverts to the first frame when the cursor leaves.
 *
 * Click targets:
 *   - the card stage opens the look detail
 *   - the archetype chip filters the feed
 *   - the stylist credit jumps to that stylist's profile
 *   - the bookmark toggles save
 */
export function LookCard({ look, variant = 'feed', onOpen, onArchetypeClick, onStylistClick }: Props) {
  const profile = useProfile();
  const arch = ARCHETYPES.find((a) => a.id === look.archetypeId)!;
  const stylist = stylistById(look.stylistId)!;
  const total = lookTotal(look);
  const saved = profile.savedLookIds.includes(look.id);

  // Pick the primary visual: prefer outerwear → top → first item with images.
  const heroItem =
    look.items.find((i) => i.slot === 'outerwear' && i.images?.length) ||
    look.items.find((i) => i.slot === 'top' && i.images?.length) ||
    look.items.find((i) => i.images?.length) ||
    look.items[0];

  const images = heroItem?.images ?? [];
  const [imgIdx, setImgIdx] = useState(0);
  const hoverTimer = useRef<number | null>(null);

  useEffect(() => () => {
    if (hoverTimer.current) window.clearInterval(hoverTimer.current);
  }, []);

  const startHoverCycle = () => {
    if (images.length <= 1 || hoverTimer.current) return;
    hoverTimer.current = window.setInterval(() => {
      setImgIdx((i) => (i + 1) % images.length);
    }, 700);
  };
  const stopHoverCycle = () => {
    if (hoverTimer.current) {
      window.clearInterval(hoverTimer.current);
      hoverTimer.current = null;
    }
    setImgIdx(0);
  };

  const stop = (e: React.MouseEvent) => e.stopPropagation();

  const heroSrc = images.length ? `${import.meta.env.BASE_URL}${images[imgIdx]}` : null;

  return (
    <article
      className={'lookcard' + (variant === 'mini' ? ' is-mini' : '')}
      onClick={onOpen}
      onMouseEnter={startHoverCycle}
      onMouseLeave={stopHoverCycle}
    >
      <div className="lookcard-stage" style={{ background: look.palette[2] + '11' }}>
        {heroSrc ? (
          <img
            src={heroSrc}
            alt={`${look.title} — ${heroItem?.name ?? ''}`}
            className="lookcard-hero-img"
            loading="lazy"
          />
        ) : (
          <div className="lookcard-hero-fallback" style={{ background: look.palette[0] }} />
        )}
        <button
          type="button"
          className="lookcard-archetype"
          style={{ borderColor: arch.color }}
          onClick={(e) => { stop(e); onArchetypeClick?.(arch.id); }}
          title="see all looks in this archetype"
        >
          <span className="lookcard-archetype-dot" style={{ background: arch.color }} />
          {arch.name.replace('The ', '').toLowerCase()}
        </button>
        <button
          type="button"
          className={'lookcard-save' + (saved ? ' is-saved' : '')}
          onClick={(e) => { stop(e); toggleSavedLook(look.id); }}
          title={saved ? 'remove from wardrobe' : 'save to wardrobe'}
          aria-label={saved ? 'remove from wardrobe' : 'save to wardrobe'}
        >
          {saved ? '★' : '☆'}
        </button>
        {images.length > 1 && (
          <div className="lookcard-angle-counter">
            {imgIdx + 1} / {images.length}
          </div>
        )}
      </div>
      <div className="lookcard-body">
        <header className="lookcard-head">
          <h3 className="lookcard-title">{look.title}</h3>
          <span className="lookcard-price">€{total.toLocaleString()}</span>
        </header>
        <FitDNA palette={look.palette} silhouette={look.silhouette} texture={look.texture} />
        {variant === 'feed' && (
          <div className="lookcard-foot">
            <div onClick={(e) => { stop(e); onStylistClick?.(stylist.id); }}>
              <StylistCredit stylist={stylist} size="sm" />
            </div>
            <span className="lookcard-saves">
              {(look.saves + (saved ? 1 : 0)).toLocaleString()} saved
            </span>
          </div>
        )}
      </div>
    </article>
  );
}
