// The original chatbot used an AI model. This demo answers from this list, in
// the browser, so it costs nothing to run and no question is sent anywhere.
const answers = [
  [/metamask|wallet/i, "A wallet holds the key that signs documents. The original DocGuardian used MetaMask. This demo signs with a key on the server, so you don't need a wallet."],
  [/smart ?contract|solidity/i, "A smart contract is a program that runs on a blockchain. DocGuardian's contract stores the hash of every degree the university issues, and only the university can add or withdraw one."],
  [/ipfs/i, "IPFS is a file network where a file's address is made from its content. If the file changes, so does its address. DocGuardian signs that address."],
  [/block ?chain|ethereum/i, "A blockchain is a shared list of records that is very hard to change afterwards. DocGuardian uses one to record which degrees were issued."],
  [/hash|fingerprint|sha/i, "A hash is a short fingerprint of a file. Changing even one character of the file gives a completely different hash, which is how DocGuardian spots an edited degree."],
  [/signature|sign(ed|ing)/i, "The university signs each degree with its private key. Anyone can check the signature, but only the university could have made it."],
  [/qr/i, "The QR code holds the degree's hash and the university's signature. Scan it with a phone, or upload it on the Verify page."],
  [/plan|pro\b|upgrade|price|pay/i, "The Free Plan lets a verifier check one QR code. The Pro Plan allows 50. This is a demo, so no real payment is taken."],
  [/verif|check|genuine|fake/i, "Sign in as a verifier, open Verify and choose a QR code image or the degree's PDF. You'll see if the university issued it."],
  [/upload|issue/i, "Sign in as the admin, open Upload, choose a student and add a PDF. You'll get a QR code for that degree."],
];

export const answerQuestion = (question) =>
  answers.find(([pattern]) => pattern.test(question))?.[1] ||
  "I can answer questions about DocGuardian, such as how verification works, what a smart contract is, or what the QR code contains.";
