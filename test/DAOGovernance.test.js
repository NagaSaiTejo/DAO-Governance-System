const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("DAO Governance System", function () {
  let govToken;
  let timelock;
  let governor;
  let treasury;
  let owner;
  let voter1;
  let voter2;

  const INITIAL_SUPPLY = ethers.parseEther("1000");
  const MIN_DELAY = 3600; // 1 hour
  const VOTING_DELAY = 1;
  const VOTING_PERIOD = 5; // 5 blocks for testing

  beforeEach(async function () {
    [owner, voter1, voter2] = await ethers.getSigners();

    // 1. Deploy contracts
    const GOVToken = await ethers.getContractFactory("GOVToken");
    govToken = await GOVToken.deploy("GovToken", "GT", INITIAL_SUPPLY);
    await govToken.waitForDeployment();

    const DAOTimelock = await ethers.getContractFactory("DAOTimelock");
    timelock = await DAOTimelock.deploy(MIN_DELAY, [], [], owner.address);
    await timelock.waitForDeployment();

    const DAOGovernor = await ethers.getContractFactory("DAOGovernor");
    // Note: We need to adjust parameters for testing if needed, but currently using constructor defaults
    governor = await DAOGovernor.deploy("DAO", await govToken.getAddress(), await timelock.getAddress());
    await governor.waitForDeployment();

    const Treasury = await ethers.getContractFactory("Treasury");
    treasury = await Treasury.deploy();
    await treasury.waitForDeployment();

    // 2. Setup roles
    const PROPOSER_ROLE = await timelock.PROPOSER_ROLE();
    const EXECUTOR_ROLE = await timelock.EXECUTOR_ROLE();
    
    await timelock.grantRole(PROPOSER_ROLE, await governor.getAddress());
    await timelock.grantRole(EXECUTOR_ROLE, ethers.ZeroAddress);
    await treasury.transferOwnership(await timelock.getAddress());

    // 3. Setup voting power
    await govToken.transfer(voter1.address, ethers.parseEther("100"));
    await govToken.transfer(voter2.address, ethers.parseEther("100"));
    
    await govToken.connect(voter1).delegate(voter1.address);
    await govToken.connect(voter2).delegate(voter2.address);
  });

  describe("GOVToken", function () {
    it("should have correct metadata", async function () {
      expect(await govToken.name()).to.equal("GovToken");
      expect(await govToken.symbol()).to.equal("GT");
    });

    it("should track voting power upon delegation", async function () {
      expect(await govToken.getVotes(voter1.address)).to.equal(ethers.parseEther("100"));
    });
  });

  describe("DAOGovernor Lifecycle", function () {
    it("should create a proposal and allow voting", async function () {
      const transferAmount = ethers.parseEther("10");
      const calldata = treasury.interface.encodeFunctionData("withdrawFunds", [owner.address, transferAmount]);
      
      const description = "Withdraw funds from treasury";
      const targets = [await treasury.getAddress()];
      const values = [0];
      const calldatas = [calldata];

      // Propose
      const tx = await governor.propose(targets, values, calldatas, description);
      const receipt = await tx.wait();
      const event = receipt.logs.find(x => x.fragment && x.fragment.name === 'ProposalCreated');
      const proposalId = event.args[0];

      // Move forward to voting period
      for(let i = 0; i <= VOTING_DELAY; i++) {
        await ethers.provider.send("evm_mine");
      }

      // Vote
      await governor.connect(voter1).castVote(proposalId, 1); // 1 = For
      await governor.connect(voter2).castVote(proposalId, 1);

      // Verify state is Active
      expect(await governor.state(proposalId)).to.equal(1); // 1 = Active
    });

    it("should allow simulating off-chain vote results", async function () {
        const description = "Test off-chain";
        const targets = [await treasury.getAddress()];
        const values = [0];
        const calldatas = ["0x"];

        const tx = await governor.propose(targets, values, calldatas, description);
        const receipt = await tx.wait();
        const event = receipt.logs.find(x => x.fragment && x.fragment.name === 'ProposalCreated');
        const proposalId = event.args[0];

        // Should emit event upon submission
        await expect(governor.submitOffchainVoteResult(proposalId, true))
            .to.emit(governor, "OffchainVoteResultSubmitted")
            .withArgs(proposalId, true);
    });
  });

  describe("Treasury", function () {
    it("should only allow owner (Timelock) to withdraw", async function () {
        await owner.sendTransaction({
            to: await treasury.getAddress(),
            value: ethers.parseEther("1")
        });

        await expect(treasury.withdrawFunds(owner.address, ethers.parseEther("0.1")))
            .to.be.revertedWithCustomError(treasury, "OwnableUnauthorizedAccount");
    });
  });
});
