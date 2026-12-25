# DocGuardian

A university issues a degree as a PDF and gets a signed QR code for it. Anyone can then check the QR code or the PDF, and a changed document fails the check.

**[Try the live demo](https://docguardian.onrender.com)**. The first visit can take about a minute while the free server wakes up.

![DocGuardian upload page showing a newly issued degree with its QR code, fingerprint and signature](docs/upload.png)

## About this version

DocGuardian was a university team project in 2024. The original source code is lost, so this is a rebuild of its main flow, based on a recording of the working system.

**Who did what on the original:**
- **Ahmed Ejaz:** front end development and front end integration, built on the Vision UI Dashboard template
- **Rameen:** Ethereum and blockchain work
- **Wardah:** database and integration

An [early version of the original front end](https://github.com/AhmedEjaz/DocumentVerificationSystem) is still available.

The server and smart contract in this repository were written for the rebuild. They are not Rameen's or Wardah's original code. The styles are new too, and follow the look of the original.

| | Original | Rebuild |
| :-- | :-- | :-- |
| **Signing** | MetaMask in the browser | A key on the server, so visitors don't need a wallet |
| **Blockchain** | Sepolia test network | Hardhat's test network, running inside the server |
| **Files** | IPFS | Server memory, private to each visitor |
| **Verifying** | QR code | QR code, and the PDF itself |
| **Accounts** | Sign-up for each role | Ready-made demo accounts |
| **Payments and chatbot** | Yes | Left out |

## How it works

1. **Hash.** The server makes a SHA-256 fingerprint of the PDF.
2. **Sign.** The university's private key signs the fingerprint.
3. **Record.** The [`DocumentRegistry`](contracts/DocumentRegistry.sol) contract stores the fingerprint and the time. Only the university's address can add or withdraw records.
4. **Verify.** The QR code is a link with the fingerprint and signature. The server checks who signed it and looks for the record.

If the university deletes a degree, the contract marks it as withdrawn and it no longer verifies.

The document and the student's name are never put on the blockchain. When someone checks a PDF, the browser calculates the fingerprint, so the file isn't uploaded.

![Verify page rejecting a degree whose grade was changed](docs/verify.png)

## Try it

1. Sign in as **Example University**, open **Upload** and use the sample degree.
2. Download the QR code, then check it on the **Verify** page.
3. On the same page, check the sample with a changed grade. It fails.
4. Open **Tables**, delete the degree you issued and check its QR code again. It now shows as withdrawn.
5. Sign in as **Bright Hiring** or **Amina Rahman** to see the verifier and student dashboards.

All students and degrees are made up.

## Built with

React, React Router, Vite, Node.js, Express, Solidity, ethers and Hardhat.

## Run it

You need Node.js 22 or later.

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
- Demo accounts have no passwords. Each visitor gets a private workspace that is removed after an hour without use.
- Visitors share one blockchain. If someone else has issued the same file, your copy still verifies after you delete it, until they delete theirs or their workspace is removed.
