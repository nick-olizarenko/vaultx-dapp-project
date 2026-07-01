// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {VaultXDocumentAnchor} from "../contracts/VaultXDocumentAnchor.sol";

/**
 * Self-contained Foundry test — no forge-std (inline Vm cheatcodes).
 * Discovery by `test*` name; assertions via `require`.
 */
interface Vm {
    function prank(address) external;
    function expectRevert(bytes4) external;
    function expectRevert(bytes calldata) external;
    function expectEmit(bool, bool, bool, bool) external;
}

contract VaultXDocumentAnchorTest {
    Vm internal constant vm = Vm(0x7109709ECfa91a80626fF3989D68f67F5b1DD12D);

    VaultXDocumentAnchor internal anchor;

    address internal constant ALICE = address(0xA11CE);
    address internal constant BOB   = address(0xB0B);

    string  internal constant ASSET = "VX-MIA-001";
    string  internal constant DTYPE = "asset_memo";
    string  internal constant URI   = "ipfs://Qm-memo";
    bytes32 internal constant HASH  = keccak256("doc-contents");

    // Errors re-declared for expectRevert selectors.
    error OwnableUnauthorizedAccount(address account);
    error EmptyAssetId();
    error EmptyDocumentType();
    error EmptyMetadataURI();
    error ZeroDocumentHash();
    error DocumentAlreadyExists(bytes32 documentKey);
    error DocumentNotFound(bytes32 documentKey);

    // Events re-declared for expectEmit.
    event DocumentAnchored(string indexed assetId, string documentType, bytes32 indexed documentHash, string metadataURI);
    event DocumentDeactivated(string indexed assetId, string documentType, bytes32 indexed documentHash);

    function setUp() public {
        anchor = new VaultXDocumentAnchor(); // owner == address(this)
    }

    function _key() internal pure returns (bytes32) {
        return keccak256(abi.encodePacked(ASSET, DTYPE, HASH));
    }

    function _anchor() internal returns (bytes32) {
        return anchor.anchorDocument(ASSET, DTYPE, URI, HASH);
    }

    // ── Baseline ─────────────────────────────────────────────

    function test_OwnerIsDeployer() public view {
        require(anchor.owner() == address(this), "owner is deployer");
        require(!anchor.documentExists(_key()), "nothing anchored yet");
    }

    function test_KeyMatchesContract() public view {
        require(anchor.documentKeyOf(ASSET, DTYPE, HASH) == _key(), "key derivation");
    }

    // ── Anchor ───────────────────────────────────────────────

    function test_Anchor_StoresAndEmits() public {
        vm.expectEmit(true, true, false, true);
        emit DocumentAnchored(ASSET, DTYPE, HASH, URI);
        bytes32 key = _anchor();

        require(key == _key(), "returned key");
        require(anchor.documentExists(key), "exists flag");

        VaultXDocumentAnchor.DocumentRecord memory r = anchor.getDocument(ASSET, DTYPE, HASH);
        require(keccak256(bytes(r.assetId)) == keccak256(bytes(ASSET)), "assetId");
        require(keccak256(bytes(r.documentType)) == keccak256(bytes(DTYPE)), "documentType");
        require(keccak256(bytes(r.metadataURI)) == keccak256(bytes(URI)), "metadataURI");
        require(r.documentHash == HASH, "documentHash");
        require(r.active, "active");
        require(r.createdAt == block.timestamp, "createdAt");
    }

    function test_NonOwnerCannotAnchor() public {
        vm.prank(ALICE);
        vm.expectRevert(abi.encodeWithSelector(OwnableUnauthorizedAccount.selector, ALICE));
        anchor.anchorDocument(ASSET, DTYPE, URI, HASH);
    }

    function test_EmptyAssetIdReverts() public {
        vm.expectRevert(EmptyAssetId.selector);
        anchor.anchorDocument("", DTYPE, URI, HASH);
    }

    function test_EmptyDocumentTypeReverts() public {
        vm.expectRevert(EmptyDocumentType.selector);
        anchor.anchorDocument(ASSET, "", URI, HASH);
    }

    function test_EmptyMetadataURIReverts() public {
        vm.expectRevert(EmptyMetadataURI.selector);
        anchor.anchorDocument(ASSET, DTYPE, "", HASH);
    }

    function test_ZeroHashReverts() public {
        vm.expectRevert(ZeroDocumentHash.selector);
        anchor.anchorDocument(ASSET, DTYPE, URI, bytes32(0));
    }

    function test_DuplicateAnchorReverts() public {
        _anchor();
        vm.expectRevert(abi.encodeWithSelector(DocumentAlreadyExists.selector, _key()));
        anchor.anchorDocument(ASSET, DTYPE, URI, HASH);
    }

    // ── Deactivate ───────────────────────────────────────────

    function test_Deactivate_FlipsActiveAndEmits() public {
        _anchor();
        vm.expectEmit(true, true, false, false);
        emit DocumentDeactivated(ASSET, DTYPE, HASH);
        anchor.deactivateDocument(ASSET, DTYPE, HASH);
        require(!anchor.getDocument(ASSET, DTYPE, HASH).active, "deactivated");
    }

    function test_NonOwnerCannotDeactivate() public {
        _anchor();
        vm.prank(ALICE);
        vm.expectRevert(abi.encodeWithSelector(OwnableUnauthorizedAccount.selector, ALICE));
        anchor.deactivateDocument(ASSET, DTYPE, HASH);
    }

    function test_DeactivateNonexistentReverts() public {
        vm.expectRevert(abi.encodeWithSelector(DocumentNotFound.selector, _key()));
        anchor.deactivateDocument(ASSET, DTYPE, HASH);
    }

    // ── Get ──────────────────────────────────────────────────

    function test_GetNonexistentReverts() public {
        vm.expectRevert(abi.encodeWithSelector(DocumentNotFound.selector, _key()));
        anchor.getDocument(ASSET, DTYPE, HASH);
    }

    // ── Two-step ownership (governance-facing) ───────────────

    function test_TwoStepOwnershipTransfer() public {
        anchor.transferOwnership(BOB);
        require(anchor.pendingOwner() == BOB, "pending set");
        require(anchor.owner() == address(this), "owner unchanged until accept");

        vm.prank(BOB);
        anchor.acceptOwnership();
        require(anchor.owner() == BOB, "owner is bob");

        vm.expectRevert(abi.encodeWithSelector(OwnableUnauthorizedAccount.selector, address(this)));
        anchor.anchorDocument(ASSET, DTYPE, URI, HASH);
    }
}
