// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * ┌────────────────────────────────────────────────────────────┐
 * │  VaultXDocumentAnchor          vaultx.io  ©2025             │
 * ├────────────────────────────────────────────────────────────┤
 * │  Standalone proof-of-existence anchor for VaultX RWA         │
 * │  document metadata. Records the keccak256 hash of an         │
 * │  off-chain document (asset memo, disclosure, legal wrapper)  │
 * │  together with a metadata URI, so its existence and time     │
 * │  are permanently verifiable on-chain.                        │
 * │                                                             │
 * │  A document is addressed by a composite key:                 │
 * │    key = keccak256(abi.encodePacked(                         │
 * │            assetId, documentType, documentHash))             │
 * │                                                             │
 * │  Anchors are owner-gated and duplicate keys are rejected.    │
 * │  The owner may deactivate an anchor; records are never       │
 * │  deleted or mutated beyond the active flag.                  │
 * │                                                             │
 * │  Independent from VaultXToken/Presale/TreasuryLedger — it    │
 * │  holds no tokens and makes no external calls.                │
 * └────────────────────────────────────────────────────────────┘
 */

// ─────────────────────────────────────────────────────────────
//  Ownable2Step  (inlined, OpenZeppelin v5 pattern)
//
//  Inlined (not imported) so this contract is fully self-contained
//  and independent of the other VaultX contracts — deleting any of
//  them must not break this one. Two-step transfer lets ownership
//  move safely to a multisig/DAO without a mistyped address
//  permanently bricking anchoring.
// ─────────────────────────────────────────────────────────────

abstract contract Ownable2Step {
    address private _owner;
    address private _pendingOwner;

    error OwnableUnauthorizedAccount(address account);
    error OwnableInvalidOwner(address owner);

    event OwnershipTransferStarted(address indexed previousOwner, address indexed newOwner);
    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);

    constructor(address initialOwner) {
        if (initialOwner == address(0)) revert OwnableInvalidOwner(address(0));
        _owner = initialOwner;
        emit OwnershipTransferred(address(0), initialOwner);
    }

    modifier onlyOwner() {
        if (msg.sender != _owner) revert OwnableUnauthorizedAccount(msg.sender);
        _;
    }

    function owner() public view virtual returns (address) {
        return _owner;
    }

    function pendingOwner() public view virtual returns (address) {
        return _pendingOwner;
    }

    function transferOwnership(address newOwner) public virtual onlyOwner {
        _pendingOwner = newOwner;
        emit OwnershipTransferStarted(_owner, newOwner);
    }

    function acceptOwnership() public virtual {
        if (msg.sender != _pendingOwner) revert OwnableUnauthorizedAccount(msg.sender);
        address previous = _owner;
        _owner = msg.sender;
        delete _pendingOwner;
        emit OwnershipTransferred(previous, msg.sender);
    }

    function renounceOwnership() public virtual onlyOwner {
        address previous = _owner;
        _owner = address(0);
        delete _pendingOwner;
        emit OwnershipTransferred(previous, address(0));
    }
}

// ─────────────────────────────────────────────────────────────
//  VaultXDocumentAnchor
// ─────────────────────────────────────────────────────────────

contract VaultXDocumentAnchor is Ownable2Step {

    // ── Data Structures ──────────────────────────────────────

    struct DocumentRecord {
        string  assetId;       // RWA asset identifier (e.g. "VX-MIA-001")
        string  documentType;  // e.g. "asset_memo", "legal_wrapper"
        string  metadataURI;   // off-chain pointer (IPFS/HTTPS) to the document
        bytes32 documentHash;  // keccak256 of the document contents
        uint256 createdAt;     // block timestamp at anchoring
        bool    active;        // false after deactivation
    }

    // ── Storage ──────────────────────────────────────────────

    mapping(bytes32 => DocumentRecord) public documents;
    mapping(bytes32 => bool)           public documentExists;

    // ── Custom Errors ────────────────────────────────────────

    error EmptyAssetId();
    error EmptyDocumentType();
    error EmptyMetadataURI();
    error ZeroDocumentHash();
    error DocumentAlreadyExists(bytes32 documentKey);
    error DocumentNotFound(bytes32 documentKey);

    // ── Events ───────────────────────────────────────────────

    event DocumentAnchored(
        string indexed assetId,
        string documentType,
        bytes32 indexed documentHash,
        string metadataURI
    );
    event DocumentDeactivated(
        string indexed assetId,
        string documentType,
        bytes32 indexed documentHash
    );

    // ── Constructor ──────────────────────────────────────────

    constructor() Ownable2Step(msg.sender) {}

    // ── Key derivation ───────────────────────────────────────

    /**
     * @dev Composite document key.
     *
     * NOTE: `abi.encodePacked` over two dynamic strings can collide at the
     * string boundary ("ab"+"c" packs identically to "a"+"bc"). The spec
     * mandates encodePacked; anchoring is owner-only and `documentHash` is a
     * fixed-size 32-byte tail, which bounds practical collision risk. If
     * stricter guarantees are ever required, switch to `abi.encode(...)`.
     */
    function documentKeyOf(
        string calldata assetId,
        string calldata documentType,
        bytes32 documentHash
    ) public pure returns (bytes32) {
        return keccak256(abi.encodePacked(assetId, documentType, documentHash));
    }

    // ── Owner: Mutations ─────────────────────────────────────

    /**
     * @notice Anchor a new document hash for an RWA asset.
     * @return documentKey  The composite key the record is stored under.
     */
    function anchorDocument(
        string calldata assetId,
        string calldata documentType,
        string calldata metadataURI,
        bytes32 documentHash
    ) external onlyOwner returns (bytes32 documentKey) {
        if (bytes(assetId).length == 0)      revert EmptyAssetId();
        if (bytes(documentType).length == 0) revert EmptyDocumentType();
        if (bytes(metadataURI).length == 0)  revert EmptyMetadataURI();
        if (documentHash == bytes32(0))      revert ZeroDocumentHash();

        documentKey = keccak256(abi.encodePacked(assetId, documentType, documentHash));
        if (documentExists[documentKey]) revert DocumentAlreadyExists(documentKey);

        documents[documentKey] = DocumentRecord({
            assetId:      assetId,
            documentType: documentType,
            metadataURI:  metadataURI,
            documentHash: documentHash,
            createdAt:    block.timestamp,
            active:       true
        });
        documentExists[documentKey] = true;

        emit DocumentAnchored(assetId, documentType, documentHash, metadataURI);
    }

    /**
     * @notice Deactivate an existing anchor. Record data is preserved.
     */
    function deactivateDocument(
        string calldata assetId,
        string calldata documentType,
        bytes32 documentHash
    ) external onlyOwner {
        bytes32 documentKey = keccak256(abi.encodePacked(assetId, documentType, documentHash));
        if (!documentExists[documentKey]) revert DocumentNotFound(documentKey);

        documents[documentKey].active = false;
        emit DocumentDeactivated(assetId, documentType, documentHash);
    }

    // ── Views ────────────────────────────────────────────────

    /// @notice Retrieve an anchored document record by its identifying tuple.
    function getDocument(
        string calldata assetId,
        string calldata documentType,
        bytes32 documentHash
    ) external view returns (DocumentRecord memory) {
        bytes32 documentKey = keccak256(abi.encodePacked(assetId, documentType, documentHash));
        if (!documentExists[documentKey]) revert DocumentNotFound(documentKey);
        return documents[documentKey];
    }
}
