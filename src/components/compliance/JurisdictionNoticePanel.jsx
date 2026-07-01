const NOTICES = [
  ['Reg D · Rule 506(c)', 'US offerings are intended for verified accredited investors under Regulation D Rule 506(c). Accreditation is verified before any allocation.'],
  ['Reg S · Offshore', 'Non-US participation is contemplated under Regulation S for offshore investors, subject to applicable local law.'],
  ['Restricted jurisdictions', 'Access may be unavailable in restricted or sanctioned jurisdictions. Availability depends on the final legal wrapper for each asset.'],
];

// Static jurisdiction-readiness notices (placeholders, not legal advice).
export default function JurisdictionNoticePanel() {
  return (
    <div className="vx-card-strong" style={{ padding: 28 }}>
      <div className="mono" style={{ fontSize: 10, color: 'var(--gold-2)', letterSpacing: '.16em', textTransform: 'uppercase', marginBottom: 18 }}>Jurisdiction readiness</div>

      <div className="vx-juris-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14 }}>
        {NOTICES.map(([t, d]) => (
          <div key={t} style={{ padding: '18px 18px', borderRadius: 16, background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.07)' }}>
            <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--text)', marginBottom: 8 }}>{t}</div>
            <div className="vx-copy" style={{ fontSize: 12.5 }}>{d}</div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 18, padding: '12px 16px', borderRadius: 14, border: '1px solid rgba(229,111,111,.22)', background: '#211716' }}>
        <p className="vx-copy" style={{ fontSize: 12, color: '#ffd2d2', margin: 0, lineHeight: 1.7 }}>
          These notices are static placeholders for the PoC and are not legal advice, an offer, or a solicitation. Final terms are governed by each asset's legal documentation.
        </p>
      </div>
      <style>{`@media(max-width:820px){.vx-juris-grid{grid-template-columns:1fr!important}}`}</style>
    </div>
  );
}
