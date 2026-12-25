// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// Records which document hashes the university has issued.
/// Only the hash is stored, so no personal data reaches the chain.
contract DocumentRegistry {
    address public immutable issuer;

    /// Document hash => time it was registered. Zero means "not registered".
    mapping(bytes32 => uint256) public registeredAt;

    event DocumentRegistered(bytes32 indexed documentHash, uint256 timestamp);

    error NotIssuer();
    error AlreadyRegistered();

    constructor() {
        issuer = msg.sender;
    }

    function register(bytes32 documentHash) external {
        if (msg.sender != issuer) revert NotIssuer();
        if (registeredAt[documentHash] != 0) revert AlreadyRegistered();

        registeredAt[documentHash] = block.timestamp;
        emit DocumentRegistered(documentHash, block.timestamp);
    }
}
