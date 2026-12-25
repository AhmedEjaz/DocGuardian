const issuerKey = require("./server/issuerKey");

// The app runs Hardhat's test network in memory. Nothing here has real value.
module.exports = {
  solidity: "0.8.28",
  networks: {
    hardhat: {
      hardfork: "cancun",
      accounts: [{ privateKey: issuerKey, balance: "1000000000000000000000" }],
    },
  },
};
