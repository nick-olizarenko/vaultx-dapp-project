import { brandImages } from 'assets/remoteImages';

// Compliance positioning hero. Mirrors the About-page hero language.
export default function ComplianceHero({ publicAddress, statusLabel }) {
  return (
    <section style={{ position: 'relative', paddingTop: 140, paddingBottom: 80, overflow: 'hidden' }}>
      <div className="grid-bg" style={{ position: 'absolute', inset: 0 }} />
      <img src={brandImages.dashboard} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.5, pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(100deg, rgba(8,19,17,.66) 30%, rgba(8,19,17,.34) 100%)', pointerEvents: 'none' }} />

      <div className="vx-container" style={{ position: 'relative', zIndex: 2 }}>
        <div className="vx-eyebrow" style={{ marginBottom: 20 }}>VaultX — Compliance Center</div>
        <h1 className="vx-title" style={{ fontSize: 'clamp(46px,7vw,88px)', maxWidth: 840 }}>
          Compliance-ready access for tokenized real-world assets.
        </h1>
        <p className="vx-copy" style={{ fontSize: 16, maxWidth: 660, marginTop: 22 }}>
          VaultX pairs an institutional RWA product with a clear investor-access, disclosure, and jurisdiction-readiness workflow. This page presents the compliance posture in plain terms — before full backend verification or on-chain allowlist logic is connected.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 30 }}>
          <div className="vx-card" style={{ padding: '16px 20px' }}>
            <div className="mono" style={{ fontSize: 9, color: 'var(--dim)', letterSpacing: '.14em', textTransform: 'uppercase', marginBottom: 8 }}>Public VaultX address</div>
            <div className="mono" style={{ fontSize: 13, color: 'var(--gold-2)', wordBreak: 'break-all' }}>{publicAddress}</div>
          </div>
          <div className="vx-card" style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <div className="mono" style={{ fontSize: 9, color: 'var(--dim)', letterSpacing: '.14em', textTransform: 'uppercase', marginBottom: 8 }}>Compliance status</div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <span className="live-dot" />
              <span style={{ fontSize: 14, fontWeight: 800, color: 'var(--text)' }}>{statusLabel}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
