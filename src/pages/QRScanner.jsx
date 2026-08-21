import React, { useEffect, useRef } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import { toast } from "react-toastify";
import { scanVisitorQR } from "../service/Visitors";

function QRScanner() {
  const scanned = useRef(false);

  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      "reader",
      {
        fps: 10,
        qrbox: { width: 250, height: 250 },
      },
      false
    );

    scanner.render(
      async (decodedText) => {
        if (scanned.current) return;

        scanned.current = true;

        try {
          const res = await scanVisitorQR(decodedText);

          toast.success(
            `${res.data.action.toUpperCase()} : ${res.data.visitor_name}`
          );
        } catch (err) {
          toast.error(
            err.response?.data?.message || "Invalid QR Code"
          );
        }

        setTimeout(() => {
          scanned.current = false;
        }, 3000);
      },
      () => {
        // Ignore scan errors while searching for a QR code
      }
    );

    return () => {
      scanner.clear().catch(() => {});
    };
  }, []);

  return (
    <div style={{ padding: 20 }}>
      <h2>QR Scanner</h2>
      <div id="reader"></div>
    </div>
  );
}

export default QRScanner;