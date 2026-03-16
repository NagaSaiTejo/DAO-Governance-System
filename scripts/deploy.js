const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);

  // 1. Deploy Governance Token
  const GOVToken = await ethers.getContractFactory("GOVToken");
  const govToken = await GOVToken.deploy("Governance Token", "GT", ethers.parseEther("1000000"));
  await govToken.waitForDeployment();
  const govTokenAddress = await govToken.getAddress();
  console.log("GOVToken deployed to:", govTokenAddress);

  // 2. Deploy Timelock Controller
  // Roles for Timelock: Proposer, Executor, Admin
  // We'll set the Governor as the proposer, and anybody (address(0)) can execute for simplicity in this demo.
  const minDelay = 3600; // 1 hour
  const proposers = []; // Will be set to Governor address after deployment
  const executors = [ethers.ZeroAddress]; // Anyone can execute
  const admin = deployer.address;

  const DAOTimelock = await ethers.getContractFactory("DAOTimelock");
  const timelock = await DAOTimelock.deploy(minDelay, proposers, executors, admin);
  await timelock.waitForDeployment();
  const timelockAddress = await timelock.getAddress();
  console.log("DAOTimelock deployed to:", timelockAddress);

  // 3. Deploy Governor
  const DAOGovernor = await ethers.getContractFactory("DAOGovernor");
  const governor = await DAOGovernor.deploy("MyDAO", govTokenAddress, timelockAddress);
  await governor.waitForDeployment();
  const governorAddress = await governor.getAddress();
  console.log("DAOGovernor deployed to:", governorAddress);

  // 4. Deploy Treasury
  const Treasury = await ethers.getContractFactory("Treasury");
  const treasury = await Treasury.deploy();
  await treasury.waitForDeployment();
  const treasuryAddress = await treasury.getAddress();
  console.log("Treasury deployed to:", treasuryAddress);

  // 5. Configuration & Role Setup
  console.log("Setting up roles...");

  // Grant Proposer role to Governor in Timelock
  const PROPOSER_ROLE = await timelock.PROPOSER_ROLE();
  await timelock.grantRole(PROPOSER_ROLE, governorAddress);

  // Transfer ownership of Treasury to Timelock
  await treasury.transferOwnership(timelockAddress);
  console.log("Treasury ownership transferred to Timelock");

  // Relinquish Timelock Admin role from deployer (optional, but good for decentralization)
  // const TIMELOCK_ADMIN_ROLE = await timelock.TIMELOCK_ADMIN_ROLE();
  // await timelock.revokeRole(TIMELOCK_ADMIN_ROLE, deployer.address);
  // console.log("Deployer admin role revoked from Timelock");

  console.log("Deployment and configuration complete!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
