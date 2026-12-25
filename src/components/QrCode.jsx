import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { qrLink } from "../codes";

export default function QrCode({ document }) {
  const [image, setImage] = useState(null);
  const { hash, signature, student } = document;

  useEffect(() => {
    QRCode.toDataURL(qrLink({ hash, signature }), { width: 480, margin: 3 }).then(setImage);
  }, [hash, signature]);

  if (!image) return null;

  return (
    <div className="qr-code">
      <img src={image} alt={`QR code for ${student.name}'s degree`} />
      <a className="button" href={image} download={`${student.id}-qr-code.png`}>
        Download QR Code
      </a>
    </div>
  );
}
