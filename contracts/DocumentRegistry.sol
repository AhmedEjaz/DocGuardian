// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// Records which document hashes the university has issued or withdrawn.
/// Only the hash is stored, so no personal data reaches the chain.
contract DocumentRegistry {
    struct Record {
        uint64 registeredAt; // zero means "never registered"
        uint64 withdrawnAt; // zero means "still valid"
    }

    address public immutable issuer;
    mapping(bytes32 => Record) public records;

    event DocumentRegistered(bytes32 indexed documentHash, uint256 timestamp);
    event DocumentWithdrawn(bytes32 indexed documentHash, uint256 timestamp);

    error NotIssuer();
    error AlreadyRegistered();
    error NotRegistered();

    modifier onlyIssuer() {
        if (msg.sender != issuer) revert NotIssuer();
        _;
    }

    constructor() {
        issuer = msg.sender;
    }

    /// A withdrawn document can be registered again.
    function register(bytes32 documentHash) external onlyIssuer {
        if (isValid(documentHash)) revert AlreadyRegistered();

        records[documentHash] = Record(uint64(block.timestamp), 0);
        emit DocumentRegistered(documentHash, block.timestamp);
    }

    function withdraw(bytes32 documentHash) external onlyIssuer {
        if (!isValid(documentHash)) revert NotRegistered();

        records[documentHash].withdrawnAt = uint64(block.timestamp);
        emit DocumentWithdrawn(documentHash, block.timestamp);
    }

    function isValid(bytes32 documentHash) public view returns (bool) {
        Record memory record = records[documentHash];
        return record.registeredAt != 0 && record.withdrawnAt == 0;
    }
}
