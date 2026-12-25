const { hexlify, id, randomBytes } = require("ethers");

// The university's signing key. The original project signed with MetaMask in
// the browser; here the server signs, so visitors don't need a wallet.
// ISSUER_SECRET keeps the key the same between restarts. Without it, a new
// key is made each time the server starts.
const secret = process.env.ISSUER_SECRET || hexlify(randomBytes(32));

module.exports = id(`docguardian-issuer:${secret}`);
