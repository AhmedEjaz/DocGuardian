// An IPFS address (CID) is a hash with a short prefix. For a small file stored
// as one block, the CID is these four bytes followed by the SHA-256 hash:
//   0x01 CID version 1, 0x55 raw data, 0x12 SHA-256, 0x20 hash length (32)
const PREFIX = [0x01, 0x55, 0x12, 0x20];
const ALPHABET = "abcdefghijklmnopqrstuvwxyz234567";

export const cidFromHash = (hash) => {
  const digest = hash.slice(2).match(/../g).map((pair) => parseInt(pair, 16));
  const bits = [...PREFIX, ...digest]
    .map((byte) => byte.toString(2).padStart(8, "0"))
    .join("");
  const groups = bits.match(/.{1,5}/g);
  return `b${groups.map((g) => ALPHABET[parseInt(g.padEnd(5, "0"), 2)]).join("")}`;
};
