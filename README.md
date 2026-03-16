# DAO Governance System with Off-Chain Voting Integration

## Overview
This project implements a robust Decentralized Autonomous Organization (DAO) governance system on an EVM-compatible blockchain. It leverages battle-tested OpenZeppelin contracts to provide a secure and modular infrastructure for proposal creation, token-weighted voting, and delayed execution via a timelock. A unique feature is the conceptual integration of off-chain voting results, allowing for a hybrid governance model.

## Key Components
- **GOVToken**: An ERC-20 token (`ERC20Votes`, `ERC20Permit`) that tracks historical voting power.
- **DAOTimelock**: A `TimelockController` that enforces a mandatory delay before executing approved proposals.
- **DAOGovernor**: The core logic orchestrating the proposal lifecycle and off-chain result attestation.
- **Treasury**: A vault contract managed by the DAO for protocol or treasury decisions.

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- Docker & Docker Compose

### Installation
1. Clone the repository and navigate to the project directory:
   ```bash
   cd dao-governance
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables (copy `.env.example` to `.env` and update):
   ```bash
   cp .env.example .env
   ```

## Usage

### Local Development
Start a local Hardhat node:
```bash
npx hardhat node
```

Deploy the contracts to the local network:
```bash
npx hardhat run scripts/deploy.js --network localhost
```

### Running Tests
Execute the unit test suite:
```bash
npx hardhat test
```

Generate a coverage report:
```bash
npx hardhat coverage
```

### Docker Setup
A one-command setup for development, testing, and deployment:
```bash
docker-compose up
```
This will start a local node, run the tests, and deploy the contracts within containerized environments.

## Architecture
The system follows a standard modular governance pattern:
1. **Delegation**: Token holders delegate voting power to themselves or others.
2. **Proposal**: A proposer with sufficient votes creates a proposal for a specific action (e.g., withdrawing funds from the Treasury).
3. **Voting**: Token holders cast votes (For, Against, Abstain) during the voting period.
4. **Queueing**: If the proposal passes (meets quorum and majority), it is queued in the Timelock.
5. **Execution**: After the timelock delay, anyone can execute the proposal, triggering the actual on-chain action.

## Off-Chain Integration
The `DAOGovernor` contract includes a `submitOffchainVoteResult` function. This allows a designated role to attest to the outcome of an off-chain vote (e.g., from Snapshot). While OpenZeppelin's standard Governor manages state internally, this function demonstrates how hybrid models can bridge off-chain sentiment with on-chain execution.

## Security Considerations
- **Access Control**: Critical functions are protected by roles (`proposer`, `executor`, `admin`).
- **Timelock**: Prevents "governance attacks" by giving stakeholders time to react to malicious proposals.
- **Audited Libraries**: Extensive use of OpenZeppelin ensure protection against reentrancy, integer issues, and other common vulnerabilities.
