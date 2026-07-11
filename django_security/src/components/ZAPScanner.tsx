import React, { useState, useEffect } from "react";
import { Zap, Play, RotateCcw, AlertOctagon, RefreshCw, FileSpreadsheet, Download, Terminal, ShieldCheck } from "lucide-react";
import { ScanResult, SecuritySettings, FilesState, ZapAlert } from "../types";

interface ZAPScannerProps {
  settings: SecuritySettings;
  filesState: FilesState;
  scanResult: ScanResult;
  onRunScan: () => Promise<void>;
  isScanning: boolean;
}

export default function ZAPScanner({ settings, filesState, scanResult, onRunScan, isScanning }: ZAPScannerProps) {
  const [scanProgress, setScanProgress] = useState(0);
  const [scanPhase, setScanPhase] = useState<string>("");
  const [consoleLogs, setConsoleLogs] = useState<string[]>([]);
  const [expandedAlert, setExpandedAlert] = useState<string | null>(null);

  // Scan simulation logs builder
  useEffect(() => {
    if (isScanning) {
      setScanProgress(0);
      setConsoleLogs([
        "[INFO] Menginisialisasi OWASP ZAP (Zed Attack Proxy) Scanner Daemon...",
        "[INFO] Menyiapkan target audit: Django Security Sandbox (http://localhost:8000)",
        "[ZAP-SPIDER] Memulai penelusuran struktur tautan (Spider mode)...",
      ]);

      const phases = [
        { progress: 15, phase: "ZAP Spider: Menelusuri routing urls.py...", log: "[ZAP-SPIDER] Ditemukan endpoint: /admin/, /dashboard/, /register/" },
        { progress: 30, phase: "ZAP Passive Scan: Membaca header respons HTTP...", log: "[PASSIVE-SCAN] Menganalisis konfigurasi session cookie dan CSP header..." },
        { progress: 50, phase: "ZAP Active Scan: Memulai serangan penetrasi (Active Attack)...", log: "[ACTIVE-SCAN] Melakukan fuzzing muatan SQL Injection pada parameter search '?q='..." },
        { progress: 70, phase: "ZAP Active Scan: Menguji form POST untuk kerentanan CSRF...", log: "[ACTIVE-SCAN] Mencoba mengirim request POST tanpa token CSRF..." },
        { progress: 85, phase: "ZAP Active Scan: Menguji kerentanan Stored & Reflected XSS...", log: "[ACTIVE-SCAN] Menyuntikkan muatan <script>alert(1)</script> pada input bio..." },
        { progress: 100, phase: "ZAP Audit Selesai: Mengkompilasi laporan kerentanan...", log: "[INFO] Scan selesai. Laporan ringkasan kerentanan berhasil dibuat." }
      ];

      let phaseIndex = 0;
      const interval = setInterval(() => {
        if (phaseIndex < phases.length) {
          const current = phases[phaseIndex];
          setScanProgress(current.progress);
          setScanPhase(current.phase);
          setConsoleLogs((prev) => [...prev, current.log]);
          phaseIndex++;
        } else {
          clearInterval(interval);
        }
      }, 800);

      return () => clearInterval(interval);
    }
  }, [isScanning]);

  const handleStartScan = async () => {
    setScanProgress(0);
    setScanPhase("Menginisialisasi...");
    await onRunScan();
  };

  const severityColor = (severity: string) => {
    switch (severity) {
      case "HIGH": return "bg-rose-500/10 text-rose-500 border-rose-500/20";
      case "MEDIUM": return "bg-amber-500/10 text-amber-500 border-amber-500/20";
      case "LOW": return "bg-sky-500/10 text-sky-500 border-sky-500/20";
      default: return "bg-gray-500/10 text-gray-500 border-gray-500/20";
    }
  };

  return (
    <div className="space-y-6">
      {/* Upper scanning dashboard */}
      <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-6 rounded-2xl shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-500 fill-amber-500" />
              Ruang Audit & Pemindaian OWASP ZAP
            </h3>
            <p className="text-xs text-gray-500 mt-1 leading-relaxed">
              OWASP ZAP (Zed Attack Proxy) adalah perkakas pengujian penetrasi standar industri. Jalankan pemindaian interaktif untuk mengaudit keamanan file Django Anda terhadap kerentanan OWASP Top 10.
            </p>
          </div>
          
          <div className="flex items-center gap-2 shrink-0">
            <button
              id="btn-run-zap-scan"
              disabled={isScanning}
              onClick={handleStartScan}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 disabled:bg-amber-300 text-slate-900 font-bold rounded-xl text-xs flex items-center gap-1.5 transition cursor-pointer shadow-md shadow-amber-500/10"
            >
              {isScanning ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Menganalisis...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  Mulai ZAP Scan
                </>
              )}
            </button>
          </div>
        </div>

        {/* Scan progress bar */}
        {isScanning && (
          <div className="space-y-2 mb-6 bg-amber-500/5 border border-amber-500/10 p-4 rounded-xl">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-amber-600 dark:text-amber-400 font-mono animate-pulse">{scanPhase}</span>
              <span className="font-mono text-gray-500">{scanProgress}%</span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-800 h-2 rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-500 rounded-full transition-all duration-300"
                style={{ width: `${scanProgress}%` }}
              ></div>
            </div>
          </div>
        )}

        {/* Console / Terminal output of scanner */}
        {consoleLogs.length > 0 && (
          <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl font-mono text-[11px] leading-relaxed text-slate-300 max-h-52 overflow-y-auto space-y-1 shadow-inner mb-6">
            <div className="flex items-center gap-1.5 text-slate-500 border-b border-slate-900 pb-2 mb-2">
              <Terminal className="w-4 h-4 text-amber-500" />
              <span>ZAP ACTIVE SCANNER CONSOLE</span>
            </div>
            {consoleLogs.map((log, idx) => (
              <div key={idx} className={log.startsWith("[ZAP-") ? "text-amber-300" : log.includes("warning") || log.includes("POST tanpa token") ? "text-rose-400" : "text-slate-300"}>
                {log}
              </div>
            ))}
          </div>
        )}

        {/* Results Overview */}
        {!isScanning && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-4 bg-gray-50 dark:bg-gray-950/40 border border-gray-100 dark:border-gray-800/80 rounded-xl">
            <div className="text-center md:border-r border-gray-200 dark:border-gray-800 p-2">
              <span className="text-[10px] text-gray-400 uppercase tracking-wider block font-bold">Waktu Scan Terakhir</span>
              <span className="text-xs font-semibold text-gray-700 dark:text-gray-300 font-mono mt-1 block">
                {scanResult.timestamp ? new Date(scanResult.timestamp).toLocaleTimeString() : "Belum pernah di-scan"}
              </span>
            </div>
            <div className="text-center md:border-r border-gray-200 dark:border-gray-800 p-2">
              <span className="text-[10px] text-gray-400 uppercase tracking-wider block font-bold">Skor Kepatuhan</span>
              <span className={`text-sm font-bold mt-1 block ${scanResult.score >= 80 ? "text-emerald-500" : "text-rose-500"}`}>
                {scanResult.score} / 100
              </span>
            </div>
            <div className="text-center p-2">
              <span className="text-[10px] text-gray-400 uppercase tracking-wider block font-bold">Total Kerentanan Terdeteksi</span>
              <span className="text-sm font-bold text-gray-700 dark:text-gray-300 mt-1 block">
                {scanResult.alerts.length} Temuan Aktif
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Alert details list */}
      <div className="space-y-4">
        <h4 className="font-bold text-gray-800 dark:text-gray-200 text-sm flex items-center gap-1.5">
          <AlertOctagon className="w-5 h-5 text-rose-500" />
          Detail Alert Kerentanan Temuan ZAP
        </h4>

        {scanResult.alerts.length === 0 ? (
          <div className="p-8 border border-dashed border-gray-200 dark:border-gray-800 rounded-2xl text-center bg-white dark:bg-gray-900">
            <div className="p-4 bg-emerald-500/10 text-emerald-500 rounded-full w-14 h-14 mx-auto flex items-center justify-center mb-3">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <h5 className="font-bold text-gray-800 dark:text-gray-200 text-sm">Tidak Ada Kerentanan Terdeteksi!</h5>
            <p className="text-xs text-gray-400 max-w-sm mx-auto mt-1 leading-relaxed">
              Selamat! Seluruh sistem keamanan Django Anda telah lulus audit OWASP ZAP. Konfigurasi file settings.py, models.py, dan templates sudah berjalan dengan optimal.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {scanResult.alerts.map((alert) => {
              const isExpanded = expandedAlert === alert.id;
              return (
                <div 
                  key={alert.id}
                  className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden shadow-sm"
                >
                  <div 
                    id={`alert-header-${alert.id}`}
                    onClick={() => setExpandedAlert(isExpanded ? null : alert.id)}
                    className="p-4 flex items-center justify-between cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-950/20 transition-colors select-none"
                  >
                    <div className="flex items-center gap-3">
                      <span className={`px-2.5 py-1 text-[10px] font-black rounded-lg border shrink-0 ${severityColor(alert.severity)}`}>
                        {alert.severity}
                      </span>
                      <div>
                        <h5 className="text-xs font-bold text-gray-800 dark:text-gray-200">{alert.title}</h5>
                        <p className="text-[10px] text-gray-400 mt-0.5">{alert.owasp}</p>
                      </div>
                    </div>
                    <span className="text-xs text-sky-500 font-bold">
                      {isExpanded ? "Tutup Detail" : "Lihat Solusi"}
                    </span>
                  </div>

                  {isExpanded && (
                    <div className="px-4 pb-5 pt-1 border-t border-gray-100 dark:border-gray-800/80 bg-gray-50/50 dark:bg-gray-950/20 text-xs text-gray-600 dark:text-gray-300 space-y-4">
                      {/* Description */}
                      <div>
                        <span className="font-bold text-gray-800 dark:text-gray-200 block mb-1">Deskripsi Kerentanan:</span>
                        <p className="leading-relaxed">{alert.description}</p>
                      </div>

                      {/* Impact */}
                      <div>
                        <span className="font-bold text-rose-500 dark:text-rose-400 block mb-1">Dampak Bahaya (Impact):</span>
                        <p className="leading-relaxed">{alert.impact}</p>
                      </div>

                      {/* Secure Remediation Django Code */}
                      <div>
                        <span className="font-bold text-emerald-600 dark:text-emerald-400 block mb-1.5">Rekomendasi Kode Perbaikan (Django Remediation):</span>
                        <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-xl font-mono text-[11px] text-slate-300 leading-relaxed overflow-x-auto">
                          <pre className="whitespace-pre">{alert.remediation}</pre>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
