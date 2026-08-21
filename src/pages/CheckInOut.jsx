import React, { useState, useRef, useEffect, useCallback } from "react";
import { FiCamera, FiX } from "react-icons/fi";
import {
  getOrgId,
  scanVisitorQr,
  checkOutVisitor,
  fetchVisitors,
  formatDateTime,
  normalizeVisitor,
} from "../service/Checkinout";
import { loadHtml5QrcodeScript } from "../service/Qrcamerautils";
import "../Styles/Checkinout.css";

/**
 * Check In / Check Out screen — wired to the Django API via checkinout.js.
 *
 * - QR Scanner button, top right, always visible.
 * - Click opens the scanner box (live camera via html5-qrcode).
 * - Every decoded QR (or manually typed code) is sent to POST /visitor/scan/.
 *   The backend itself decides check-in vs check-out and returns the result.
 * - The table always reflects the backend: after every scan or manual
 *   check-out, the visitor list is re-fetched from GET /visitors/<org_id>/getAll/.
 */
export default function CheckInOut() {
  const [orgId, setOrgId] = useState(getOrgId());
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [manualValue, setManualValue] = useState("");
  const [scanning, setScanning] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);
  const [toastKind, setToastKind] = useState("in"); // in | out | warn | err
  const [cameraError, setCameraError] = useState(null);

  const readerRef = useRef(null);
  const html5QrRef = useRef(null);
  const cameraRunningRef = useRef(false);
  const toastTimerRef = useRef(null);
  const [scanLocked, setScanLocked] = useState(false);

  const showToast = useCallback((msg, kind) => {
    setToastMsg(msg);
    setToastKind(kind);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 3600);
  }, []);

  // ---- Load visitor list -------------------------------------------------
  const loadVisitors = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchVisitors(orgId);
      const list = Array.isArray(res.data) ? res.data : res.data?.results || [];
      const normalized = list
        .map(normalizeVisitor)
        .filter((v) => v && v.checkIn) // only show visitors who have checked in
        .sort((a, b) => new Date(b.checkIn) - new Date(a.checkIn));
      setRows(normalized);
    } catch (err) {
      showToast(
        err?.response?.data?.message || "Could not load visitors for this org.",
        "err"
      );
    } finally {
      setLoading(false);
    }
  }, [orgId, showToast]);

  useEffect(() => {
    loadVisitors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orgId]);

  // ---- Scan handling ------------------------------------------------------
  const processScan = useCallback(
    async (rawText) => {
      const qr_code = (rawText || "").trim();

      if (scanLocked || !qr_code || scanning) return;

      setScanLocked(true);
      try {
        const res = await scanVisitorQr(qr_code);
        const data = res.data;

        if (data.action === "checkin") {
          showToast("Check-In Successful", "in");
        } else if (data.action === "completed") {
          showToast("Check-Out Successful", "out");
        }

        await loadVisitors();

        // Scanner auto close after successful scan
        const instance = html5QrRef.current;

        if (instance && cameraRunningRef.current) {
          try {
            await instance.stop();
            instance.clear();
          } catch (e) {}

          cameraRunningRef.current = false;
        }

        setTimeout(async () => {
          const instance = html5QrRef.current;

          if (instance && cameraRunningRef.current) {
            try {
              await instance.stop();
              instance.clear();
            } catch (e) {}
            cameraRunningRef.current = false;
          }

          setPanelOpen(false);
        }, 5000);
      } catch (err) {
        showToast(
          err?.response?.data?.message || "Scan failed",
          "err"
        );
      } finally {
        setScanLocked(false);
      }
    },
    [scanLocked, scanning, loadVisitors, showToast]
  );

  const handleManualCheckout = async (visitorId) => {
    try {
      const res = await checkOutVisitor(orgId, visitorId);
      showToast(res.data?.message || "Visitor checked out", "out");
      await loadVisitors();
    } catch (err) {
      showToast(err?.response?.data?.message || "Check-out failed", "err");
    }
  };

  // ---- Camera lifecycle -----------------------------------------------------
  const startCamera = useCallback(async () => {
    setCameraError(null);
    try {
      const Html5Qrcode = await loadHtml5QrcodeScript();
      if (!readerRef.current) return;
      const instance = new Html5Qrcode(readerRef.current.id);
      html5QrRef.current = instance;
      const devices = await Html5Qrcode.getCameras();
      if (!devices || !devices.length) {
        setCameraError("No camera found. Use the manual field below.");
        return;
      }
      await instance.start(
        devices[0].id,
        { fps: 10, qrbox: { width: 240, height: 240 } },
        (decodedText) => processScan(decodedText),
        () => {}
      );
      cameraRunningRef.current = true;
    } catch (err) {
      setCameraError("Camera unavailable. Use the manual field below.");
    }
  }, [processScan]);

  const stopCamera = useCallback(async () => {
    const instance = html5QrRef.current;
    if (instance && cameraRunningRef.current) {
      try {
        await instance.stop();
        instance.clear();
      } catch (e) {
        /* ignore */
      }
      cameraRunningRef.current = false;
    }
  }, []);

  useEffect(() => {
    if (panelOpen) startCamera();
    else stopCamera();
    return () => {
      stopCamera();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [panelOpen]);

  const handleManualScan = () => {
    if (manualValue.trim()) {
      processScan(manualValue);
      setManualValue("");
    }
  };

  return (
    <div className="cio-page">
      {/* Top bar */}
      <div className="cio-topbar">
        <div className="cio-topbar-right">
          <button className="cio-scan-btn" onClick={() => setPanelOpen((v) => !v)}>
            <FiCamera size={18} />
            {panelOpen ? "Close scanner" : "QR Scanner"}
          </button>
        </div>
      </div>

      <div className="cio-wrap">
        {/* Scanner panel */}
        {panelOpen && (
          <div className="cio-scanner-panel">
            <div className="cio-head">
              <div className="cio-label">
                <span className="cio-dot" />
                QR Scanner Box
              </div>
              <button className="cio-close-x" onClick={() => setPanelOpen(false)} aria-label="Close scanner">
                <FiX size={18} />
              </button>
            </div>

            <div id="qr-reader" ref={readerRef} className="cio-qr-reader" />
            {cameraError && <div className="cio-camera-error">{cameraError}</div>}
            <div className="cio-scan-hint">
              Point a visitor's QR code at the camera to check in or check out.
            </div>

            <div className="cio-scan-fallback">
              <input
                type="text"
                value={manualValue}
                onChange={(e) => setManualValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleManualScan();
                }}
                placeholder="No camera? Paste the approval code and press Scan"
              />
              <button onClick={handleManualScan} disabled={scanning}>
                {scanning ? "Scanning\u2026" : "Scan"}
              </button>
            </div>

            {toastMsg && <div className={`cio-toast ${toastKind}`}>{toastMsg}</div>}
          </div>
        )}

        {/* Table */}
        <div className="cio-table-card">
          <table className="cio-table">
            <thead>
              <tr>
                <th>Visitor name</th>
                <th>Appointment code</th>
                <th>Status</th>
                <th>Check in</th>
                <th>Check out</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr className="cio-empty-row">
                  <td colSpan={6}>
                    {loading
                      ? "Loading visitors\u2026"
                      : 'No visitors checked in yet for this org. Tap "QR Scanner" to check someone in.'}
                  </td>
                </tr>
              ) : (
                rows.map((v) => {
                  const isOpen = v.status === "checked_in";
                  const isClosed = v.status === "closed";
                  return (
                    <tr key={v.visitorId}>
                      <td className="cio-name-cell">{v.name}</td>
                      <td className="cio-code-cell">{v.visitorCode}</td>
                      <td>
                        <span className={`cio-status-pill ${isClosed ? "closed" : "open"}`}>
                          <span className="cio-sdot" />
                          {isClosed ? "Closed" : "Checked in"}
                        </span>
                      </td>
                      <td>
                        <span className={`cio-time-cell ${v.checkIn ? "filled" : ""}`}>
                          {v.checkIn ? formatDateTime(v.checkIn) : "\u2014"}
                        </span>
                      </td>
                      <td>
                        <span className={`cio-time-cell ${v.checkOut ? "filled" : ""}`}>
                          {v.checkOut ? formatDateTime(v.checkOut) : "\u2014"}
                        </span>
                      </td>
                      <td className="cio-action-cell">
                        {isOpen ? (
                          <button onClick={() => handleManualCheckout(v.visitorId)}>Check out</button>
                        ) : (
                          <button disabled>Completed</button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}