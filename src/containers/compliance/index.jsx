import ComplianceHero from '../../components/compliance/ComplianceHero';
import InvestorAccessSteps from '../../components/compliance/InvestorAccessSteps';
import JurisdictionNoticePanel from '../../components/compliance/JurisdictionNoticePanel';
import RiskDisclosurePanel from '../../components/compliance/RiskDisclosurePanel';
import DocumentReadinessPanel from '../../components/compliance/DocumentReadinessPanel';

// Standalone Compliance Center page. Static frontend content only:
// no backend calls, no Solidity. Public address comes from the same env var
// the Contracts modal uses.
const PUBLIC_ADDRESS = import.meta.env.VITE_PUBLIC_VAULTX_ADDRESS || '0xBb569C738f56348B21a84D520f679fe41Fd01cc5';
const STATUS_LABEL = 'Pre-launch compliance review';

export default function Compliance() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <ComplianceHero publicAddress={PUBLIC_ADDRESS} statusLabel={STATUS_LABEL} />

      <div className="vx-section">
        <div className="vx-container">
          <InvestorAccessSteps />
        </div>
      </div>

      <div className="vx-section-soft">
        <div className="vx-container" style={{ display: 'grid', gap: 22 }}>
          <JurisdictionNoticePanel />
          <RiskDisclosurePanel />
          <DocumentReadinessPanel />
        </div>
      </div>
    </div>
  );
}
