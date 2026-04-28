"use client";

// Live barcode scanner. Tries the native BarcodeDetector API first (Chrome / Android),
// falls back to @zxing/browser (works on iOS Safari, all desktop browsers, and as a
// general fallback). Calls onCode(string) once when a code is decoded.

import { useEffect, useRef, useState } from "react";

interface Props {
  open: boolean;
  onClose: () => void;
  onCode: (barcode: string) => void;
}

export default function BarcodeScanner({ open, onClose, onCode }: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const stopRef = useRef<(() => void) | null>(null);
  const [status, setStatus] = useState<"idle" | "starting" | "scanning" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [manualCode, setManualCode] = useState("");

  useEffect(() => {
    if (!open) return;
    let cancelled = false;

    async function start() {
      setStatus("starting");
      setError(null);
      const video = videoRef.current;
      if (!video) return;

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false
        });
        if (cancelled) {
          stream.getTracks().forEach(t => t.stop());
          return;
        }
        video.srcObject = stream;
        await video.play();
        setStatus("scanning");

        // Cleanup that always runs.
        const stopStream = () => stream.getTracks().forEach(t => t.stop());

        // 1) Native BarcodeDetector
        const NativeBD = (window as unknown as { BarcodeDetector?: { new (...args: unknown[]): { detect: (s: HTMLVideoElement) => Promise<{ rawValue: string }[]> } } }).BarcodeDetector;
        if (NativeBD) {
          const detector = new NativeBD({
            formats: ["ean_13", "ean_8", "upc_a", "upc_e", "code_128", "code_39"]
          });
          let raf = 0;
          const tick = async () => {
            if (cancelled) return;
            try {
              const codes = await detector.detect(video);
              if (codes.length > 0 && codes[0].rawValue) {
                stopStream();
                cancelAnimationFrame(raf);
                onCode(codes[0].rawValue);
                return;
              }
            } catch {
              /* swallow per-frame errors */
            }
            raf = requestAnimationFrame(tick);
          };
          raf = requestAnimationFrame(tick);
          stopRef.current = () => {
            cancelAnimationFrame(raf);
            stopStream();
          };
          return;
        }

        // 2) ZXing fallback
        const { BrowserMultiFormatReader } = await import("@zxing/browser");
        const reader = new BrowserMultiFormatReader();
        const controls = await reader.decodeFromVideoElement(video, (result, _err, ctrl) => {
          if (cancelled) {
            ctrl.stop();
            return;
          }
          if (result) {
            ctrl.stop();
            stopStream();
            onCode(result.getText());
          }
        });
        stopRef.current = () => {
          controls.stop();
          stopStream();
        };
      } catch (e) {
        if (cancelled) return;
        setStatus("error");
        setError(e instanceof Error ? e.message : "Camera unavailable");
      }
    }

    start();

    return () => {
      cancelled = true;
      stopRef.current?.();
      stopRef.current = null;
    };
  }, [open, onCode]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[200] flex flex-col"
      style={{ background: "rgba(0,0,0,0.92)" }}
    >
      {/* Top bar */}
      <div className="flex items-center justify-between px-5 pt-12 pb-3 text-white">
        <button onClick={onClose} className="text-sm font-semibold opacity-80">← Cancel</button>
        <div className="font-display font-bold">Scan barcode</div>
        <div className="w-12" />
      </div>

      {/* Video viewport */}
      <div className="flex-1 relative overflow-hidden">
        <video
          ref={videoRef}
          playsInline
          muted
          className="absolute inset-0 w-full h-full object-cover"
        />
        {/* Aiming reticle */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div
            className="rounded-2xl"
            style={{
              width: "75%",
              height: "30%",
              border: "2px solid rgba(34,211,165,0.85)",
              boxShadow: "0 0 0 9999px rgba(0,0,0,0.45)"
            }}
          />
        </div>
        {status === "scanning" && (
          <div className="absolute bottom-6 left-0 right-0 text-center text-white text-sm opacity-90">
            Hold the barcode inside the frame
          </div>
        )}
        {status === "starting" && (
          <div className="absolute inset-0 flex items-center justify-center text-white text-sm">
            Starting camera…
          </div>
        )}
        {status === "error" && (
          <div className="absolute inset-0 flex items-center justify-center px-6 text-center">
            <div>
              <div className="text-white text-base font-semibold mb-2">Can&apos;t open camera</div>
              <div className="text-white/70 text-sm mb-4">{error}</div>
              <div className="text-white/70 text-xs">
                Try allowing camera access in your browser settings, or type the barcode below.
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Manual entry */}
      <div className="bg-bg2 px-5 py-4">
        <div className="text-[11px] text-textDim uppercase tracking-[0.4px] font-semibold mb-2">
          Or type it
        </div>
        <div className="flex gap-2">
          <input
            value={manualCode}
            onChange={e => setManualCode(e.target.value.replace(/\D/g, ""))}
            placeholder="8-14 digits"
            inputMode="numeric"
            className="flex-1 px-3 py-2.5 bg-surface1 border border-line2 rounded-lg text-base outline-none focus:border-protein"
          />
          <button
            onClick={() => {
              if (/^\d{8,14}$/.test(manualCode)) onCode(manualCode);
            }}
            disabled={!/^\d{8,14}$/.test(manualCode)}
            className="px-4 py-2.5 rounded-lg bg-protein text-bg font-semibold text-sm disabled:opacity-40"
          >
            Look up
          </button>
        </div>
      </div>
    </div>
  );
}
