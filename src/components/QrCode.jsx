import { useEffect, useState } from "react";
import { downloadQrCode, qrImage } from "../codes";

export default function QrCode({ document, studentName }) {
  const [image, setImage] = useState(null);

  useEffect(() => {
    qrImage(document).then(setImage);
  }, [document]);

  if (!image) return null;

  return (
    <div className="qr-code">
      <img src={image} alt={`QR code for ${studentName}'s degree`} />
      <button className="button" onClick={() => downloadQrCode(document, studentName)}>
        Download QR Code
      </button>
    </div>
  );
}
