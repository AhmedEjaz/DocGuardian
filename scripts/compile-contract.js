// Compiles contracts/DocumentRegistry.sol to build-contract/DocumentRegistry.json
const fs = require("fs");
const path = require("path");
const solc = require("solc");

const root = path.join(__dirname, "..");
const file = "DocumentRegistry.sol";

const output = JSON.parse(
  solc.compile(
    JSON.stringify({
      language: "Solidity",
      sources: {
        [file]: {
          content: fs.readFileSync(path.join(root, "contracts", file), "utf8"),
        },
      },
      settings: {
        evmVersion: "cancun",
        optimizer: { enabled: true, runs: 200 },
        outputSelection: { "*": { "*": ["abi", "evm.bytecode.object"] } },
      },
    })
  )
);

const errors = (output.errors || []).filter((e) => e.severity === "error");
if (errors.length > 0) {
  errors.forEach((e) => console.error(e.formattedMessage));
  process.exit(1);
}

const { abi, evm } = output.contracts[file].DocumentRegistry;
const outDir = path.join(root, "build-contract");
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(
  path.join(outDir, "DocumentRegistry.json"),
  JSON.stringify({ abi, bytecode: `0x${evm.bytecode.object}` }, null, 2)
);
console.log("Compiled DocumentRegistry.sol");
