const RISKS = [
  ['Market risk', 'Property values and yields fluctuate with real-estate and macro conditions; returns are not guaranteed.'],
  ['Liquidity risk', 'Tokenized RWA positions may be illiquid; secondary transfer can be limited or restricted.'],
  ['Valuation risk', 'Asset valuations rely on periodic third-party appraisals and may not reflect real-time value.'],
  ['Regulatory risk', 'Securities, tax, and jurisdictional rules may change and affect eligibility or structure.'],
  ['Operational risk', 'Asset performance depends on operators, tenants, and servicing outside VaultX control.'],
  ['Smart-contract risk', 'On-chain contracts may contain undiscovered vulnerabilities despite testing and review.'],
];

// Static RWA risk categories.
export default function RiskDisclosurePanel() {
  return (
    <div>
      <div className="vx-eyebrow" style={{ marginBottom: 18 }}>RWA risk disclosures</div>
      <div className="vx-risk-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14 }}>
        {RISKS.map(([t, d]) => (
          <div key={t} className="vx-card card-lift" style={{ padding: 22 }}>
            <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--text)', marginBottom: 9, letterSpacing: '-.02em' }}>{t}</div>
            <div className="vx-copy" style={{ fontSize: 12.5 }}>{d}</div>
          </div>
        ))}
      </div>
      <style>{`@media(max-width:900px){.vx-risk-grid{grid-template-columns:1fr 1fr!important}}@media(max-width:560px){.vx-risk-grid{grid-template-columns:1fr!important}}`}</style>
    </div>
  );
}
