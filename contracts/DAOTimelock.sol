// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/governance/TimelockController.sol";

/**
 * @title DAOTimelock
 * @dev TimelockController to manage execution delays for DAO proposals.
 */
contract DAOTimelock is TimelockController {
    /**
     * @param minDelay_ Minimum delay (in seconds) that must pass before a proposal can be executed.
     * @param proposers_ List of addresses granted the proposer role.
     * @param executors_ List of addresses granted the executor role.
     * @param admin_ Initial admin for the timelock.
     */
    constructor(
        uint256 minDelay_,
        address[] memory proposers_,
        address[] memory executors_,
        address admin_
    ) TimelockController(minDelay_, proposers_, executors_, admin_) {}
}
