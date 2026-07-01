const STEPS = [
  ['01', 'Connect wallet', 'Connect a browser wallet (MetaMask, Rabby, Coinbase) so VaultX can associate access with your address.'],
  ['02', 'Request access', 'Submit an access request for the offering you are interested in. Eligibility is reviewed before any allocation.'],
  ['03', 'Review disclosures', 'Read the asset memo, legal wrapper, token terms, and risk disclosures for the offering.'],
  ['04', 'Wait for approval', 'Investor eligibility (accreditation / jurisdiction) is verified off-chain. Approval is required before participation.'],
  ['05', 'Participate when eligible', 'Once approved, participate in the presale or allocation directly through the audited smart contracts.'],
];

// The five-step investor access workflow (static, marketing-safe copy).
export default function InvestorAccessSteps() {
  return (
    <div>
      <div className="vx-eyebrow" style={{ marginBottom: 18 }}>Investor access workflow</div>
      <h2 className="vx-title" style={{ fontSize: 'clamp(32px,4.4vw,52px)', maxWidth: 720, marginBottom: 30 }}>
        From wallet to eligible participation.
      </h2>
      <div className="vx-steps-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 14 }}>
        {STEPS.map(([n, t, d]) => (
          <div key={n} className="vx-card card-lift" style={{ padding: 22 }}>
            <div className="mono" style={{ width: 42, height: 42, display: 'grid', placeItems: 'center', borderRadius: 14, background: 'rgba(215,181,109,.1)', border: '1px solid rgba(215,181,109,.22)', color: 'var(--gold-2)', marginBottom: 18 }}>{n}</div>
            <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: '-.02em', marginBottom: 9 }}>{t}</div>
            <div className="vx-copy" style={{ fontSize: 12.5 }}>{d}</div>
          </div>
        ))}
      </div>
      <style>{`@media(max-width:1100px){.vx-steps-grid{grid-template-columns:repeat(2,1fr)!important}}@media(max-width:560px){.vx-steps-grid{grid-template-columns:1fr!important}}`}</style>
    </div>
  );
}
