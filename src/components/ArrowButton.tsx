type Props = {
  dir?: 'left' | 'right';
  onClick?: () => void;
  ariaLabel?: string;
};

export function ArrowButton({ dir = 'right', onClick, ariaLabel }: Props) {
  const flip = dir === 'left' ? 'rotate(180deg)' : 'none';
  return (
    <button className="arrow-btn" onClick={onClick} aria-label={ariaLabel}>
      <svg viewBox="0 0 24 24" fill="none" style={{ transform: flip }}>
        <path
          d="M5 12h14M13 6l6 6-6 6"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
