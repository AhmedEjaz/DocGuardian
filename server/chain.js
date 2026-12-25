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
  const registeredAt = Number(await registry.registeredAt(hash));
  return registeredAt === 0 ? null : { registeredAt };
};

// Transactions from one account must be sent in order, so they run one by one.
const inOrder = (task) => {
  const result = queue.then(task);
  queue = result.catch(() => {});
  return result;
};

// Signs the hash and records it on the chain. Issuing the same file twice
// returns the first record.
const issue = (hash) =>
  inOrder(async () => {
    const signature = await issuer.signMessage(hash);
    if (!(await findRecord(hash))) {
      const transaction = await registry.register(hash);
      await transaction.wait();
    }
    return { signature, ...(await findRecord(hash)) };
  });

const signedByIssuer = (hash, signature) => {
  try {
    return getAddress(verifyMessage(hash, signature)) === issuer.address;
  } catch {
    return false;
  }
};

module.exports = { start, issue, findRecord, signedByIssuer };
