// Deploy the standalone VaultXTreasuryLedger.
//
// Independent of the token/presale migration (2_deploy_contracts.js): the
// ledger holds no tokens and needs no constructor wiring — the deployer
// becomes the initial owner via Ownable2Step(msg.sender). Numbered 4_; there
// is intentionally no 3_ migration in this PoC.
const VaultXTreasuryLedger = artifacts.require('VaultXTreasuryLedger');

module.exports = function deploy(deployer) {
  deployer.deploy(VaultXTreasuryLedger);
};
