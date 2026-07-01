// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {VaultXTreasuryLedger} from "../contracts/VaultXTreasuryLedger.sol";

/**
 * Self-contained Foundry test — no forge-std dependency.
 *
 * The Vm cheatcode interface + address are declared inline so `forge test`
 * runs with zero external libraries (no `forge install`, no network). Test
 * discovery is by `test*` function name; assertions use `require`.
 */
interface Vm {
    function prank(address) external;
    function expectRevert(bytes4) external;
    function expectRevert(bytes calldata) external;
    function expectEmit(bool, bool, bool, bool) external;
}

contract VaultXTreasuryLedgerTest {
    Vm internal constant vm = Vm(0x7109709ECfa91a80626fF3989D68f67F5b1DD12D);

    VaultXTreasuryLedger internal ledger;

    address internal constant ALICE = address(0xA11CE); // non-owner
    address internal constant BOB   = address(0xB0B);   // ownership-transfer target

    // Errors re-declared so we can build expectRevert selectors.
    error EmptyCategory();
    error ZeroAmount();
    error RecordDoesNotExist(uint256 recordId);
    error OwnableUnauthorizedAccount(address account);

    // Events re-declared for expectEmit matching.
    event AllocationRecordCreated(
        uint256 indexed recordId,
        string category,
        uint256 amount,
        bytes32 referenceHash
    );
    event AllocationRecordStatusUpdated(uint256 indexed recordId, bool active);

    function setUp() public {
        ledger = new VaultXTreasuryLedger(); // owner == address(this)
    }

    function _create() internal returns (uint256) {
        return ledger.createAllocationRecord(
            "Staking Reserve",
            250_000_000e18,
            "ipfs://memo",
            keccak256("doc")
        );
    }

    // ── Baseline ─────────────────────────────────────────────

    function test_OwnerIsDeployer() public view {
        require(ledger.owner() == address(this), "owner should be deployer");
        require(ledger.getAllocationRecordCount() == 0, "count starts at 0");
    }

    // ── Create ───────────────────────────────────────────────

    function test_CreateRecord_StoresAndEmits() public {
        vm.expectEmit(true, false, false, true);
        emit AllocationRecordCreated(0, "Staking Reserve", 250_000_000e18, keccak256("doc"));
        uint256 id = _create();

        require(id == 0, "first id is 0");
        require(ledger.getAllocationRecordCount() == 1, "count is 1");

        VaultXTreasuryLedger.AllocationRecord memory r = ledger.getAllocationRecord(0);
        require(keccak256(bytes(r.category)) == keccak256(bytes("Staking Reserve")), "category");
        require(r.amount == 250_000_000e18, "amount");
        require(r.referenceHash == keccak256("doc"), "referenceHash");
        require(r.active, "active defaults true");
        require(r.createdAt == block.timestamp, "createdAt");
    }

    function test_CreateRecord_IncrementsIds() public {
        uint256 a = _create();
        uint256 b = _create();
        require(a == 0 && b == 1, "ids increment");
        require(ledger.getAllocationRecordCount() == 2, "count is 2");
    }

    function test_NonOwnerCannotCreate() public {
        vm.prank(ALICE);
        vm.expectRevert(abi.encodeWithSelector(OwnableUnauthorizedAccount.selector, ALICE));
        ledger.createAllocationRecord("X", 1, "", bytes32(0));
    }

    function test_EmptyCategoryReverts() public {
        vm.expectRevert(EmptyCategory.selector);
        ledger.createAllocationRecord("", 1, "", bytes32(0));
    }

    function test_ZeroAmountReverts() public {
        vm.expectRevert(ZeroAmount.selector);
        ledger.createAllocationRecord("X", 0, "", bytes32(0));
    }

    // ── Update status ────────────────────────────────────────

    function test_UpdateStatus_TogglesAndEmits() public {
        _create();

        vm.expectEmit(true, false, false, true);
        emit AllocationRecordStatusUpdated(0, false);
        ledger.updateAllocationStatus(0, false);
        require(!ledger.getAllocationRecord(0).active, "deactivated");

        ledger.updateAllocationStatus(0, true);
        require(ledger.getAllocationRecord(0).active, "reactivated");
    }

    function test_NonOwnerCannotUpdate() public {
        _create();
        vm.prank(ALICE);
        vm.expectRevert(abi.encodeWithSelector(OwnableUnauthorizedAccount.selector, ALICE));
        ledger.updateAllocationStatus(0, false);
    }

    function test_UpdateNonexistentReverts() public {
        vm.expectRevert(abi.encodeWithSelector(RecordDoesNotExist.selector, uint256(42)));
        ledger.updateAllocationStatus(42, true);
    }

    function test_GetNonexistentReverts() public {
        vm.expectRevert(abi.encodeWithSelector(RecordDoesNotExist.selector, uint256(0)));
        ledger.getAllocationRecord(0);
    }

    // ── Two-step ownership (governance-facing) ───────────────

    function test_TwoStepOwnershipTransfer() public {
        ledger.transferOwnership(BOB);
        require(ledger.pendingOwner() == BOB, "pending set");
        require(ledger.owner() == address(this), "owner unchanged until accept");

        vm.prank(BOB);
        ledger.acceptOwnership();
        require(ledger.owner() == BOB, "owner is bob");
        require(ledger.pendingOwner() == address(0), "pending cleared");

        // Former owner can no longer write.
        vm.expectRevert(abi.encodeWithSelector(OwnableUnauthorizedAccount.selector, address(this)));
        ledger.createAllocationRecord("X", 1, "", bytes32(0));
    }

    function test_OnlyPendingOwnerCanAccept() public {
        ledger.transferOwnership(BOB);
        vm.prank(ALICE);
        vm.expectRevert(abi.encodeWithSelector(OwnableUnauthorizedAccount.selector, ALICE));
        ledger.acceptOwnership();
    }
}
