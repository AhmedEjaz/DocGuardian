const {
  BrowserProvider,
  Contract,
  ContractFactory,
  Wallet,
  verifyMessage,
} = require("ethers");
const { network } = require("hardhat");
const issuerKey = require("./issuerKey");
const { cidFromHash } = require("../shared/cid.mjs");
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

// The transaction that last registered this document.
const findTransaction = async (hash) => {
  const events = await registry.queryFilter(
    registry.filters.DocumentRegistered(hash)
  );
  return events.at(-1).transactionHash;
};

// Transactions from one account must be sent in order, so they run one by one.
const inOrder = (task) => {
  const result = queue.then(task);
  queue = result.catch(() => {});
  return result;
};

// Signs the document's IPFS address and records its hash on the chain. Issuing
// the same file twice returns the first record, unless it was withdrawn.
const issue = (hash) =>
  inOrder(async () => {
    const signature = await issuer.signMessage(cidFromHash(hash));
    if (!(await registry.isValid(hash))) {
      const transaction = await registry.register(hash);
      await transaction.wait();
    }
    const { registeredAt } = await findRecord(hash);
    const transactionHash = await findTransaction(hash);
    return { signature, registeredAt, transactionHash };
  });

// Visitors share one chain and may have issued the same sample file, so a
// record is withdrawn only when nobody else is still using it.
const withdraw = (hash, isStillUsed) =>
  inOrder(async () => {
    if (isStillUsed() || !(await registry.isValid(hash))) return;
    const transaction = await registry.withdraw(hash);
    await transaction.wait();
  });

const recoverSigner = (hash, signature) => {
  try {
    return verifyMessage(cidFromHash(hash), signature);
  } catch {
    return null;
  }
};

module.exports = {
  issuerAddress: issuer.address,
  start,
  issue,
  withdraw,
  findRecord,
  recoverSigner,
};
