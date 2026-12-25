import jsQR from "jsqr";

// Hashes a file in the browser, so checking a document never uploads it.
export const hashFile = async (file) => {
  const digest = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
  const bytes = Array.from(new Uint8Array(digest));
  return `0x${bytes.map((b) => b.toString(16).padStart(2, "0")).join("")}`;
};

// The QR code holds a link to the verify page with the hash and signature.
// Any phone camera can open it.
export const qrLink = ({ hash, signature }) =>
  `${window.location.origin}/verify?${new URLSearchParams({ hash, signature })}`;

export const readQrLink = (text) => {
  try {
    const { searchParams } = new URL(text);
    const hash = searchParams.get("hash");
    const signature = searchParams.get("signature");
    return hash && signature ? { hash, signature } : null;
  } catch {
    return null;
  }
};

const MAX_IMAGE_SIDE = 1200;

export const readQrImage = async (file) => {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);

  const context = canvas.getContext("2d");
  context.fillStyle = "#fff"; // transparent images would otherwise turn black
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);

  const { data, width, height } = context.getImageData(0, 0, canvas.width, canvas.height);
  const code = jsQR(data, width, height);
  return code && readQrLink(code.data);
};
