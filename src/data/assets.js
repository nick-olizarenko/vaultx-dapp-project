// Normalized, FRONTEND-ONLY RWA asset model.
//
// Single source of truth that both the gallery grid and the investor Asset
// Detail Drawer read. Field names align with the existing gallery cards
// (id/name/location/type/img/min/apy/funded/status) and ADD the investor
// fields the drawer needs (occupancy, riskLevel, memo). No backend or Solidity
// data is involved — this is static frontend content only.

import { galleryImages } from 'assets/remoteImages';

// Risk taxonomy used by AssetRiskSummary for coloring.
export const RISK_LEVELS = ['Conservative', 'Moderate', 'Elevated'];

export const galleryAssets = [
  {
    id: 'VX-101',
    name: 'Brickell Residence Fund',
    location: 'Miami, Florida',
    type: 'Residential',
    img: galleryImages[0],
    min: '$500',
    apy: '8.4%',
    funded: 76,
    status: 'Open',
    occupancy: '93%',
    riskLevel: 'Moderate',
    memo: 'Stabilized Brickell multifamily residence with a seasoned operator and long-dated leases underpinning quarterly distributions.',
  },
  {
    id: 'VX-205',
    name: 'Downtown Office Core',
    location: 'Chicago, Illinois',
    type: 'Commercial',
    img: galleryImages[1],
    min: '$1,000',
    apy: '9.1%',
    funded: 63,
    status: 'Open',
    occupancy: '88%',
    riskLevel: 'Elevated',
    memo: 'Class-A downtown office with a re-leasing plan in progress; higher target yield reflects near-term occupancy risk.',
  },
  {
    id: 'VX-317',
    name: 'Golden Gate Apartments',
    location: 'San Francisco, California',
    type: 'Multifamily',
    img: galleryImages[2],
    min: '$750',
    apy: '7.8%',
    funded: 82,
    status: 'Allocation',
    occupancy: '96%',
    riskLevel: 'Conservative',
    memo: 'High-occupancy multifamily in a supply-constrained market; conservative leverage and steady rent roll.',
  },
  {
    id: 'VX-412',
    name: 'Austin Growth Portfolio',
    location: 'Austin, Texas',
    type: 'Mixed-use',
    img: galleryImages[3],
    min: '$500',
    apy: '8.7%',
    funded: 69,
    status: 'Open',
    occupancy: '90%',
    riskLevel: 'Moderate',
    memo: 'Diversified mixed-use portfolio across fast-growing Austin submarkets, blending residential and retail income.',
  },
  {
    id: 'VX-518',
    name: 'Distribution Hub I',
    location: 'Dallas, Texas',
    type: 'Logistics',
    img: galleryImages[4],
    min: '$1,250',
    apy: '9.6%',
    funded: 58,
    status: 'Open',
    occupancy: '100%',
    riskLevel: 'Conservative',
    memo: 'Single-tenant logistics asset on a long triple-net lease to an investment-grade operator; fully occupied.',
  },
  {
    id: 'VX-624',
    name: 'Manhattan Income Tower',
    location: 'New York, New York',
    type: 'Office',
    img: galleryImages[5],
    min: '$2,000',
    apy: '8.2%',
    funded: 88,
    status: 'Priority',
    occupancy: '84%',
    riskLevel: 'Elevated',
    memo: 'Trophy Manhattan office repositioning; priority allocation round with an active capital-improvement program.',
  },
];

// Map a home-hero `showcaseAsset` (assets/remoteImages.js) into the drawer's
// normalized shape so the same drawer works from the hero carousel.
export function normalizeShowcaseAsset(a) {
  if (!a) return null;
  return {
    id: a.id,
    name: a.name,
    location: a.location,
    type: a.tags?.[0] || 'RWA',
    img: a.img,
    min: a.min || '$1,000',
    apy: a.specs?.yield || '—',
    funded: parseInt(a.raise, 10) || 0,
    status: 'Open',
    occupancy: a.specs?.occupancy || '—',
    riskLevel: a.riskLevel || 'Moderate',
    memo:
      a.memo ||
      `${a.name} — ${(a.tags || []).join(' · ')}. Tokenized real-world asset offering on VaultX (${a.price} asset value, ${a.tokenPrice}).`,
  };
}
