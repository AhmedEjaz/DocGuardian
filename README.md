# DocGuardian

A university issues a degree as a PDF and gets a signed QR code for it. Anyone can then check the QR code or the PDF, and a changed document fails the check.

**[Try the live demo](https://docguardian.onrender.com)** or **[watch the original project](https://youtu.be/7UzK3baldhw)**. The first visit to the demo can take about a minute while the free server wakes up.

![DocGuardian admin dashboard with a welcome card and a jellyfish illustration](docs/dashboard.jpg)

## About this version

DocGuardian was a university team project in 2024. The original source code is lost, so this is a rebuild that follows a recording of the working system.

**Who did what on the original:**
- **Ahmed Ejaz:** front end development and front end integration, built on the Vision UI Dashboard template
- **Rameen:** Ethereum and blockchain work
- **Wardah:** database and integration

The server and smart contract in this repository were written for the rebuild. They are not Rameen's or Wardah's original code. The styles and artwork are new too, and follow the look of the original.

## What's real and what's a demo version

The core of the project works for real: hashing, signing, the smart contract, QR codes, verifying and withdrawing degrees. The parts below look like the original but are simplified, so the demo is free to run and collects no personal data. The video shows how they worked in the original.

| Part | In the original | In this demo |
| :-- | :-- | :-- |
| **Sign-up and sign-in** | Real accounts | Ready-made accounts. Nothing typed into the forms is sent or saved |
| **Payments** | Stripe in test mode | A sample payment page. Nothing is charged |
| **Chatbot** | An AI model | Prepared answers, in the browser |
| **IPFS** | Files stored on IPFS | The IPFS address is calculated and signed, but the file isn't published |
| **Wallet** | MetaMask | A demo wallet with the same two steps. The server holds the key |
| **Blockchain** | Sepolia test network | Hardhat's test network, running inside the server |

Checking the PDF itself is new. The original checked only the QR code.

## How it works

1. **Hash.** The server makes a SHA-256 hash of the PDF. The file's IPFS address is made from the same hash.
2. **Sign.** The university's private key signs the IPFS address.
3. **Record.** The [`DocumentRegistry`](contracts/DocumentRegistry.sol) contract stores the hash and the time. Only the university's address can add or withdraw records.
4. **Verify.** The QR code is a link with the hash and signature. The server recovers who signed it and looks for the record.

If the admin deletes a degree, the contract marks it as withdrawn and it no longer verifies.

The document and the student's name are never put on the blockchain. When someone checks a PDF, the browser calculates the hash, so the file isn't uploaded.

![Tables page listing verifiers with their plans, and students with their QR codes and files](docs/tables.jpg)

## Try it

1. Sign in as **Admin**, open **Upload** and use the sample degree. Approve the two wallet steps and download the QR code.
2. Sign in as **Verifier** and check the QR code on the **Verify** page. The Free Plan allows one check, so a second one asks you to upgrade.
3. On the same page, check the sample PDF with a changed grade. It fails.
4. Sign in as **Student** to see the degree and its QR code.
5. Go back to **Admin**, delete the degree under **Tables** and check its QR code again. It now shows as withdrawn.

All people and degrees in the demo are made up.

## Built with

React, React Router, Vite, Node.js, Express, Solidity, ethers and Hardhat.

## Run it

You need Node.js 22.12 or later.

```bash
git clone https://github.com/AhmedEjaz/DocGuardian.git
cd DocGuardian
npm install
npm run build
npm start
```

The app opens at `http://localhost:4000`. While changing the front end, keep `npm start` running and use `npm run dev` in a second terminal.

## Limits of the demo

- The blockchain runs inside the app and resets when the server restarts. It shows how the contract works, but it isn't a public, independent record.
- The server holds the signing key. A real university would keep it in a key vault or hardware device.
- Each visitor gets a private workspace that is removed after an hour without use.
- Visitors share one blockchain. If someone else has issued the same file, your copy still verifies after you delete it, until they delete theirs or their workspace is removed.
