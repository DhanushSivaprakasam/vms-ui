// qrCameraUtils.js
// Loads the html5-qrcode library (from CDN) on demand so CheckInOut.jsx
// can open a live camera scanner without adding a permanent dependency.

const HTML5_QRCODE_SRC = "https://cdnjs.cloudflare.com/ajax/libs/html5-qrcode/2.3.8/html5-qrcode.min.js";

export function loadHtml5QrcodeScript() {
  return new Promise((resolve, reject) => {
    if (window.Html5Qrcode) { resolve(window.Html5Qrcode); return; }
    const existing = document.querySelector(`script[src="${HTML5_QRCODE_SRC}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve(window.Html5Qrcode));
      existing.addEventListener("error", reject);
      return;
    }
    const script = document.createElement("script");
    script.src = HTML5_QRCODE_SRC;
    script.async = true;
    script.onload = () => resolve(window.Html5Qrcode);
    script.onerror = reject;
    document.head.appendChild(script);
  });
}