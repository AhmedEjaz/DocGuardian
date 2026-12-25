import { useEffect, useRef } from "react";

const shorten = (address) => `${address.slice(0, 7)}…${address.slice(-5)}`;

// Stands in for the MetaMask pop-ups of the original project, so visitors can
// see the same two steps without installing a wallet.
export default function WalletPrompt({ step, cid, address, onConfirm, onReject }) {
  const dialogRef = useRef();
  const signing = step === "sign";

  useEffect(() => {
    dialogRef.current.showModal();
  }, []);

  return (
    <dialog ref={dialogRef} className="wallet" onCancel={onReject} aria-labelledby="wallet-title">
      <p className="wallet-label">Demo wallet · {shorten(address)}</p>
      <h2 id="wallet-title">{signing ? "Signature request" : "Contract interaction"}</h2>
      {signing ? (
        <>
          <p>The university signs the document's IPFS address:</p>
          <code>{cid}</code>
        </>
      ) : (
        <dl>
          <dt>Contract</dt>
          <dd>DocumentRegistry</dd>
          <dt>Action</dt>
          <dd>Register the document's hash</dd>
          <dt>Estimated fee</dt>
          <dd>Free, on a private test network</dd>
        </dl>
      )}
      <div className="actions">
        <button className="button outline" onClick={onReject}>Reject</button>
        <button className="button" onClick={onConfirm}>{signing ? "Sign" : "Confirm"}</button>
      </div>
    </dialog>
  );
}
