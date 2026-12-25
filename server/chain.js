const {
  BrowserProvider,
  Contract,
  ContractFactory,
  Wallet,
  getAddress,
  verifyMessage,
} = require("ethers");
const { network } = require("hardhat");
const issuerKey = require("./issuerKey");
const { abi, bytecode } = require("../build-contract/DocumentRegistry.json");

const provider = new BrowserProvider(network.provider, undefined, {
  cacheTimeout: -1,
});
const issuer = new Wallet(issuerKey, provider);

let registry;
let queue = Promise.resolve();

const start = async () => {
  const factory = new ContractFactory(abi, bytecode, issuer);
  const deployed = await factory.deploy();
  await deployed.waitForDeployment();
  registry = new Contract(await deployed.getAddress(), abi, issuer);
};

const findRecord = async (hash) => {
  const { registeredAt, withdrawnAt } = await registry.records(hash);
  if (registeredAt === 0n) return null;
  return {
    registeredAt: Number(registeredAt),
    withdrawnAt: withdrawnAt === 0n ? null : Number(withdrawnAt),
  };
};

// Transactions from one account must be sent in order, so they run one by one.
const inOrder = (task) => {
  const result = queue.then(task);
  queue = result.catch(() => {});
  return result;
};

// Signs the hash and records it on the chain. Issuing the same file twice
// returns the first record, unless it was withdrawn.
const issue = (hash) =>
  inOrder(async () => {
    const signature = await issuer.signMessage(hash);
    if (!(await registry.isValid(hash))) {
      const transaction = await registry.register(hash);
      await transaction.wait();
    }
    const { registeredAt } = await findRecord(hash);
    return { signature, registeredAt };
  });

// Visitors share one chain and may have issued the same sample file, so a
// record is withdrawn only when nobody else is still using it.
const withdraw = (hash, isStillUsed) =>
  inOrder(async () => {
    if (isStillUsed() || !(await registry.isValid(hash))) return;
    const transaction = await registry.withdraw(hash);
    await transaction.wait();
  });

const signedByIssuer = (hash, signature) => {
  try {
    return getAddress(verifyMessage(hash, signature)) === issuer.address;
  } catch {
    return false;
  }
};

module.exports = { start, issue, withdraw, findRecord, signedByIssuer };
