// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * ┌────────────────────────────────────────────────────────────┐
 * │  VaultXTreasuryLedger          vaultx.io  ©2025             │
 * ├────────────────────────────────────────────────────────────┤
 * │  Standalone, owner-gated ledger of VaultX treasury          │
 * │  allocation categories and off-chain reference hashes.      │
 * │                                                             │
 * │  Each record is a governance-facing accounting entry:       │
 * │    category      — human-readable allocation label          │
 * │    amount        — allocation size (unit interpreted        │
 * │                    off-chain: VTX, USD cents, bps, …)       │
 * │    referenceURI  — off-chain pointer (IPFS / HTTPS)         │
 * │    referenceHash — keccak256 of the referenced document     │
 * │                                                             │
 * │  Records are APPEND-ONLY. The owner may activate or         │
 * │  deactivate a record, but data is never mutated or removed. │
 * │                                                             │
 * │  Independent from VaultXToken, VaultXPresale, and any asset  │
 * │  registry — it holds no tokens and makes no external calls. │
 * └────────────────────────────────────────────────────────────┘
 */

// ─────────────────────────────────────────────────────────────
//  Ownable2Step  (inlined, OpenZeppelin v5 pattern)
//
//  Inlined rather than imported to match this repo's convention
//  of fully self-contained contracts (see VaultXToken.sol /
//  VaultXPresale.sol). Two-step transfer is used deliberately:
//  a treasury/governance artifact must be able to hand ownership
//  to a multisig or DAO WITHOUT the risk of a single mistyped
//  address permanently bricking the ledger's write access.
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

    /// @notice Current owner.
    function owner() public view virtual returns (address) {
        return _owner;
    }

    /// @notice Address that has been nominated but not yet accepted ownership.
    function pendingOwner() public view virtual returns (address) {
        return _pendingOwner;
    }

    /// @notice Nominate `newOwner`. Ownership only moves once they call {acceptOwnership}.
    function transferOwnership(address newOwner) public virtual onlyOwner {
        _pendingOwner = newOwner;
        emit OwnershipTransferStarted(_owner, newOwner);
    }

    /// @notice Called by the pending owner to complete the transfer.
    function acceptOwnership() public virtual {
        if (msg.sender != _pendingOwner) revert OwnableUnauthorizedAccount(msg.sender);
        address previous = _owner;
        _owner = msg.sender;
        delete _pendingOwner;
        emit OwnershipTransferred(previous, msg.sender);
    }

    /// @notice Permanently relinquish ownership. No further records can be created/updated.
    function renounceOwnership() public virtual onlyOwner {
        address previous = _owner;
        _owner = address(0);
        delete _pendingOwner;
        emit OwnershipTransferred(previous, address(0));
    }
}

// ─────────────────────────────────────────────────────────────
//  VaultXTreasuryLedger
// ─────────────────────────────────────────────────────────────

contract VaultXTreasuryLedger is Ownable2Step {

    // ── Data Structures ──────────────────────────────────────

    struct AllocationRecord {
        string  category;      // human-readable allocation label (e.g. "Staking Reserve")
        uint256 amount;        // allocation amount; unit interpreted off-chain
        string  referenceURI;  // off-chain pointer to supporting material (may be empty)
        bytes32 referenceHash; // keccak256 hash of the referenced document/dataset
        uint256 createdAt;     // block timestamp at creation
        bool    active;        // governance-facing status flag
    }

    // ── Storage ──────────────────────────────────────────────

    /// @notice Append-only list of allocation records; index == recordId.
    AllocationRecord[] public allocationRecords;

    // ── Custom Errors ────────────────────────────────────────

    error EmptyCategory();
    error ZeroAmount();
    error RecordDoesNotExist(uint256 recordId);

    // ── Events ───────────────────────────────────────────────

    event AllocationRecordCreated(
        uint256 indexed recordId,
        string category,
        uint256 amount,
        bytes32 referenceHash
    );
    event AllocationRecordStatusUpdated(uint256 indexed recordId, bool active);

    // ── Modifiers ────────────────────────────────────────────

    modifier recordExists(uint256 recordId) {
        if (recordId >= allocationRecords.length) revert RecordDoesNotExist(recordId);
        _;
    }

    // ── Constructor ──────────────────────────────────────────

    constructor() Ownable2Step(msg.sender) {}

    // ── Owner: Mutations ─────────────────────────────────────

    /**
     * @notice Record a new treasury allocation entry.
     * @param category       Non-empty allocation label.
     * @param amount         Allocation amount; must be > 0.
     * @param referenceURI   Off-chain reference pointer (may be empty).
     * @param referenceHash  keccak256 hash of the referenced material.
     * @return recordId      Index of the newly created record.
     */
    function createAllocationRecord(
        string calldata category,
        uint256 amount,
        string calldata referenceURI,
        bytes32 referenceHash
    ) external onlyOwner returns (uint256 recordId) {
        if (bytes(category).length == 0) revert EmptyCategory();
        if (amount == 0) revert ZeroAmount();

        recordId = allocationRecords.length;
        allocationRecords.push(
            AllocationRecord({
                category:      category,
                amount:        amount,
                referenceURI:  referenceURI,
                referenceHash: referenceHash,
                createdAt:     block.timestamp,
                active:        true
            })
        );

        emit AllocationRecordCreated(recordId, category, amount, referenceHash);
    }

    /**
     * @notice Activate or deactivate an existing allocation record.
     * @param recordId  Index of the record to update.
     * @param active    New status flag.
     */
    function updateAllocationStatus(uint256 recordId, bool active)
        external
        onlyOwner
        recordExists(recordId)
    {
        allocationRecords[recordId].active = active;
        emit AllocationRecordStatusUpdated(recordId, active);
    }

    // ── Views ────────────────────────────────────────────────

    /// @notice Retrieve a full allocation record by id.
    function getAllocationRecord(uint256 recordId)
        external
        view
        recordExists(recordId)
        returns (AllocationRecord memory)
    {
        return allocationRecords[recordId];
    }

    /// @notice Total number of allocation records ever created.
    function getAllocationRecordCount() external view returns (uint256) {
        return allocationRecords.length;
    }
}
