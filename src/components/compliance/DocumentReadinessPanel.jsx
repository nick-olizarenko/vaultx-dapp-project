const DOCS = [
  ['Asset memo', 'asset_memo', 'Summary of the asset, strategy, and return assumptions.'],
  ['Legal wrapper', 'legal_wrapper', 'The entity and structure that holds the underlying asset.'],
  ['Token terms', 'token_terms', 'Rights, restrictions, and mechanics of the token.'],
  ['Risk disclosure', 'risk_disclosure', 'Consolidated risk factors for the offering.'],
];

// Static document-readiness placeholders. Frontend-only: this does NOT
// call any documents API; each item is a static placeholder for the PoC.
export default function DocumentReadinessPanel() {
  return (
    <div className="vx-card-strong" style={{ padding: 28 }}>
      <div className="mono" style={{ fontSize: 10, color: 'var(--gold-2)', letterSpacing: '.16em', textTransform: 'uppercase', marginBottom: 6 }}>Document readiness</div>
      <p className="vx-copy" style={{ fontSize: 13, marginTop: 0, marginBottom: 20, maxWidth: 640 }}>
        Disclosure documents are represented as placeholders in this PoC. No files are served yet; each will be published and hash-anchored before launch.
      </p>

      <div className="vx-doc-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 14 }}>
        {DOCS.map(([t, cat, d]) => (
          <div key={cat} style={{ padding: '18px 18px', borderRadius: 16, background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.07)', display: 'flex', justifyContent: 'space-between', gap: 14, alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--text)', marginBottom: 6 }}>{t}</div>
              <div className="vx-copy" style={{ fontSize: 12.5 }}>{d}</div>
              <div className="mono" style={{ fontSize: 8, color: 'var(--dim)', letterSpacing: '.12em', textTransform: 'uppercase', marginTop: 10 }}>{cat}</div>
            </div>
            <span className="mono" style={{ flexShrink: 0, fontSize: 8, letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--gold-2)', background: 'rgba(215,181,109,.08)', border: '1px solid rgba(215,181,109,.18)', borderRadius: 999, padding: '6px 10px' }}>Placeholder</span>
          </div>
        ))}
      </div>
      <style>{`@media(max-width:720px){.vx-doc-grid{grid-template-columns:1fr!important}}`}</style>
    </div>
  );
}
