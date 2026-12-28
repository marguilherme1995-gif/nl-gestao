export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <span className="brand">
      <b>N<span>&amp;</span>L</b>
      {!compact && <span>Locações</span>}
    </span>
  );
}
