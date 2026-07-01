// Deploy the standalone VaultXDocumentAnchor.
//
// Independent of the token/presale/treasury migrations: the anchor holds no
// tokens and needs no constructor wiring — the deployer becomes the initial
// owner via Ownable2Step(msg.sender). Numbered 5_.
const VaultXDocumentAnchor = artifacts.require('VaultXDocumentAnchor');

module.exports = function deploy(deployer) {
  deployer.deploy(VaultXDocumentAnchor);
};
