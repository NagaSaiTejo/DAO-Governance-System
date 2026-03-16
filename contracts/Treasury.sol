// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title Treasury
 * @dev A simple vault contract that stores funds and allows the owner (the DAO Timelock) to manage them.
 */
contract Treasury is Ownable {
    constructor() Ownable(msg.sender) {}

    /**
     * @dev Allows the contract to receive ETH.
     */
    receive() external payable {}

    /**
     * @dev Allows the owner to withdraw funds from the treasury.
     * @param recipient The address that will receive the funds.
     * @param amount The amount of ETH (in wei) to withdraw.
     */
    function withdrawFunds(address payable recipient, uint256 amount) public onlyOwner {
        require(address(this).balance >= amount, "Treasury: insufficient balance");
        recipient.transfer(amount);
    }

    /**
     * @dev Returns the current balance of the treasury.
     */
    function getBalance() public view returns (uint256) {
        return address(this).balance;
    }
}
