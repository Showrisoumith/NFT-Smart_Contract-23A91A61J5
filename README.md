# NFT-Smart_Contract-23A91A61J5
README — ERC-721 NFT Collection Project
Overview

This project implements a fully functional ERC-721–compatible NFT Collection, designed to meet strict requirements for reliability, security, and reproducibility.
It includes:

A secure NFT smart contract

Full test coverage for minting, transfers, approvals, metadata

Gas usage benchmarking

Dockerized environment for automated evaluation

The contract follows the ERC-721 standard using OpenZeppelin libraries and includes additional business rules such as maximum supply, paused minting, admin-controlled minting, and metadata support.

🚀 Features
✅ ERC-721 Standard Compliance

Unique token IDs

Safe minting & safe transfers

Approvals & operator approvals

Standard events (Transfer, Approval, ApprovalForAll)

✅ Business Logic

Admin-only minting

Max supply enforcement

Minting pause / unpause

Base URI + tokenURI metadata

Validations for zero address, duplicate minting, non-existent tokens

✅ Security

Access control via Ownable

Custom error messages (OpenZeppelin v5)

Revert on invalid operations

Atomic state updates

✅ Test Suite (Hardhat)

Covers:

Minting success & failure cases

Transfer & approval behavior

Operator transfers

Metadata retrieval

Revert scenarios

Gas usage limits (mint + transfer)

✅ Dockerized Execution

Runs all tests automatically inside a clean container

No manual setup required

Ensures reproducibility for evaluators

Project Structure

project-root/
│
├── contracts/
│   └── NftCollection.sol        # Main ERC-721 contract
│
├── test/
│   └── NftCollection.test.js    # Full test suite
│
├── Dockerfile                   # Docker testing environment
├── .dockerignore
├── hardhat.config.js
├── package.json
└── README.md

🔧 Installation & Setup
1. Install dependencies
npm install

2. Compile contracts
npx hardhat compile

3. Run tests
npx hardhat test

🐳 Running Inside Docker (Recommended)
Build the Docker image
docker build -t nft-contract .

Run test suite inside Docker
docker run nft-contract


You should see output similar to:

19 passing
0 failing

📜 Smart Contract: Key Functions
Admin Controls
Function    Description
safeMint(to, tokenId)   Admin-only minting with full validations
pauseMinting()  Pauses minting
unpauseMinting()    Unpauses minting
ERC-721 Core
Function    Description
transferFrom()  Transfers a token
safeTransferFrom()  Safe transfer
approve()   Approve single token transfer
setApprovalForAll() Operator approval
tokenURI()  Returns metadata URL
🧪 Testing Summary

The test suite covers:

✔ Minting

Owner minting

Paused minting

Max supply limit

Duplicate token prevention

Zero address checks

✔ Transfers

Owner transfers

Approved transfers

Operator transfers

Non-existent token transfers

✔ Approvals

Setting and revoking approvals

Operator approval

Transfers after approval

Correct event emission

✔ Metadata

Correct URI format

Base URI concatenation

Invalid tokenId reverts

✔ Gas Usage

Ensures mint + transfer operations remain under 200k gas.

🔒 Security Considerations

Contract uses OpenZeppelin's audited ERC721 & Ownable libraries

Uses custom errors (OpenZeppelin v5 standard)

Prevents:

zero address mint

duplicate minting

unauthorized actions

paused-state minting

All state changes validated before execution

🧱 Technologies Used

Solidity ^0.8.x

Hardhat

Mocha / Chai for testing

OpenZeppelin Contracts v5

Docker (Node.js environment)

📄 License

This project is licensed under the MIT License.

🎉 Conclusion

This project delivers a complete, secure, and reproducible ERC-721 NFT collection system.
It follows best practices for smart contract development, testing, and deployment, and meets all assignment requirements.