import React, { useState, useEffect } from "react";
import { Shield, AlertTriangle, CheckCircle, Database, Terminal, Users, Award, HelpCircle } from "lucide-react";
import { ScanResult, SecuritySettings, FilesState } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface DashboardProps {
  scanResult: ScanResult;
  settings: SecuritySettings;
  filesState: FilesState;
  onNavigate: (tab: "editor" | "zap" | "simulator") => void;
}

export default function SecurityDashboard({ scanResult, settings, filesState, onNavigate }: DashboardProps) {
  const [logs, setLogs] = useState<Array<{ id: number; time: string; msg: string; type: "info" | "warn" | "error" | "success" }>>([]);

  // Generate simulated cybersecurity log events
  useEffect(() => {
    const initialLogs = [
      { id: 1, time: "22:41:00", msg: "Security middleware Django initialized.", type: "info" as const },
      { id: 2, time: "22:41:15", msg: "Database connection established via psycopg2.", type: "success" as const },
      { id: 3, time: "22:41:30", msg: "ZAP Passive Scan Agent connected.", type: "info" as const },
    ];
    setLogs(initialLogs);

    const interval = setInterval(() => {
      const hours = new Date().getHours().toString().padStart(2, "0");
      const minutes = new Date().getMinutes().toString().padStart(2, "0");
      const seconds = new Date().getSeconds().toString().padStart(2, "0");
      const timeStr = `${hours}:${minutes}:${seconds}`;

      const alertsPossible = [
        { msg: "Rate-limiting triggered on /accounts/login/ from IP 192.168.1.105", type: "warn" as const },
        { msg: "CSRF verification failed: Referer header missing or invalid.", type: "error" as const },
        { msg: "X-Frame-Options blocked attempts to load login page in foreign iframe.", type: "success" as const },
        { msg: "Brute force defense active: IP 203.0.113.4 blacklisted temporarily.", type: "error" as const },
        { msg: "SQL parameter query generated securely for search term.", type: "success" as const },
        { msg: "Secure Session Cookie verified for user: 'admin'.", type: "info" as const },
      ];

      const randomAlert = alertsPossible[Math.floor(Math.random() * alertsPossible.length)];
      setLogs((prev) => [
        { id: Date.now(), time: timeStr, msg: randomAlert.msg, type: randomAlert.type },
        ...prev.slice(0, 15),
      ]);
    }, 6000);

    return () => clearInterval(interval);
  }, []);

  const totalAlerts = scanResult.alerts.length;
  const highAlerts = scanResult.alerts.filter((a) => a.severity === "HIGH").length;
  const medAlerts = scanResult.alerts.filter((a) => a.severity === "MEDIUM").length;
  const lowAlerts = scanResult.alerts.filter((a) => a.severity === "LOW").length;

  // Visual status indicators
  const getScoreColor = (score: number) => {
    if (score >= 85) return "text-emerald-500 border-emerald-500/30 bg-emerald-500/5";
    if (score >= 60) return "text-amber-500 border-amber-500/30 bg-amber-500/5";
    return "text-rose-500 border-rose-500/30 bg-rose-500/5";
  };

  const getScoreBg = (score: number) => {
    if (score >= 85) return "bg-emerald-500";
    if (score >= 60) return "bg-amber-500";
    return "bg-rose-500";
  };

  return (
    <div className="space-y-6">
      {/* Header section with overall score and core KPIs */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Security Score Widget */}
        <div className={`p-6 rounded-2xl border flex flex-col items-center justify-center text-center relative overflow-hidden backdrop-blur-md ${getScoreColor(scanResult.score)}`}>
          <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full opacity-10 bg-current"></div>
          <Shield className="w-12 h-12 mb-2 animate-pulse" />
          <span className="text-xs uppercase tracking-widest font-semibold opacity-80">Skor Keamanan</span>
          <span className="text-5xl font-black my-2 font-sans tracking-tight">{scanResult.score}%</span>
          <div className="w-full bg-black/10 dark:bg-white/10 rounded-full h-2 mt-2 max-w-xs overflow-hidden">
            <div className={`h-full rounded-full transition-all duration-1000 ${getScoreBg(scanResult.score)}`} style={{ width: `${scanResult.score}%` }}></div>
          </div>
          <button 
            id="btn-goto-zap-dashboard"
            onClick={() => onNavigate("zap")}
            className="mt-4 text-xs font-semibold underline hover:opacity-80 transition cursor-pointer"
          >
            Jalankan OWASP ZAP Audit
          </button>
        </div>

        {/* Alert Summary Card */}
        <div className="p-6 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-gray-900/50 backdrop-blur-md flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">Alert Kerentanan</p>
              <h3 className="text-3xl font-black text-gray-800 dark:text-gray-100 mt-1">{totalAlerts} Temuan</h3>
            </div>
            <div className="p-3 bg-rose-500/10 text-rose-500 rounded-xl">
              <AlertTriangle className="w-6 h-6" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 mt-4 text-center">
            <div className="bg-rose-500/5 border border-rose-500/10 p-2 rounded-xl">
              <span className="block text-xs text-rose-400 font-bold">HIGH</span>
              <span className="text-lg font-black text-rose-500">{highAlerts}</span>
            </div>
            <div className="bg-amber-500/5 border border-amber-500/10 p-2 rounded-xl">
              <span className="block text-xs text-amber-400 font-bold">MED</span>
              <span className="text-lg font-black text-amber-500">{medAlerts}</span>
            </div>
            <div className="bg-sky-500/5 border border-sky-500/10 p-2 rounded-xl">
              <span className="block text-xs text-sky-400 font-bold">LOW</span>
              <span className="text-lg font-black text-sky-500">{lowAlerts}</span>
            </div>
          </div>
        </div>

        {/* Security Parameters Checklist Status */}
        <div className="p-6 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-gray-900/50 backdrop-blur-md flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">Status Settings.py</p>
            <div className="space-y-2 mt-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">DEBUG Mode (False)</span>
                {settings.debug ? (
                  <span className="px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-500 font-bold">RAW / RENTAN</span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 font-bold">AMAN</span>
                )}
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">Security Cookies</span>
                {settings.csrfCookieSecure && settings.sessionCookieSecure ? (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 font-bold">AKTIF</span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-500 font-bold">NONAKTIF</span>
                )}
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">X-Frame-Options Header</span>
                {settings.xFrameOptions !== "ALLOW" ? (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 font-bold">DENY/SAME</span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-500 font-bold">MISKONFIG</span>
                )}
              </div>
            </div>
          </div>
          <button 
            id="btn-goto-editor-settings"
            onClick={() => onNavigate("editor")}
            className="mt-3 text-xs font-semibold text-sky-500 hover:text-sky-600 dark:hover:text-sky-400 flex items-center justify-center gap-1 cursor-pointer"
          >
            Konfigurasi File Django &rarr;
          </button>
        </div>

        {/* Database & Code Architecture Status */}
        <div className="p-6 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-gray-900/50 backdrop-blur-md flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">Status Proteksi Kode</p>
            <div className="space-y-2 mt-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">SQL Injection Defense</span>
                {filesState.modelsSecure ? (
                  <span className="text-emerald-500 font-bold flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" /> Parameterized
                  </span>
                ) : (
                  <span className="text-rose-500 font-bold flex items-center gap-1 animate-pulse">
                    <AlertTriangle className="w-3.5 h-3.5" /> Unsanitized Raw
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">CSRF Protection</span>
                {filesState.formsSecure ? (
                  <span className="text-emerald-500 font-bold flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" /> Token Enforced
                  </span>
                ) : (
                  <span className="text-rose-500 font-bold flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> Missing Token
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">XSS Shield (Templates)</span>
                {filesState.templatesSecure ? (
                  <span className="text-emerald-500 font-bold flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" /> Auto-Escaping
                  </span>
                ) : (
                  <span className="text-rose-500 font-bold flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> Raw Render (|safe)
                  </span>
                )}
              </div>
            </div>
          </div>
          <button 
            id="btn-goto-simulator"
            onClick={() => onNavigate("simulator")}
            className="mt-3 text-xs font-semibold text-sky-500 hover:text-sky-600 dark:hover:text-sky-400 flex items-center justify-center gap-1 cursor-pointer"
          >
            Simulasi Serangan Hacker &rarr;
          </button>
        </div>
      </div>

      {/* Main body of Dashboard: OWASP Mapping and Security Terminal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Compliance checklist mapping based on OWASP Top 10 */}
        <div className="lg:col-span-7 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800/80 p-6 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
              <Award className="w-5 h-5 text-indigo-500" />
              Matriks Kepatuhan OWASP Top 10 (Django)
            </h4>
            <span className="text-xs text-gray-400">Kerangka Keamanan Standar Industri</span>
          </div>

          <div className="space-y-4">
            {/* A01: Broken Access Control */}
            <div className="p-3.5 rounded-xl border border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-950/40 flex items-start gap-3">
              <div className={`p-1.5 rounded-lg mt-0.5 ${filesState.formsSecure && settings.sessionCookieSecure ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
                {filesState.formsSecure && settings.sessionCookieSecure ? <CheckCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-800 dark:text-gray-200">A01:2021-Broken Access Control</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${filesState.formsSecure && settings.sessionCookieSecure ? 'bg-emerald-500/10 text-emerald-600' : 'bg-rose-500/10 text-rose-600'}`}>
                    {filesState.formsSecure && settings.sessionCookieSecure ? 'LULUS' : 'GAGAL'}
                  </span>
                </div>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1">
                  Proteksi sesi pengguna, cookie HttpOnly, pengalihan otorisasi view, dan validasi token CSRF.
                </p>
              </div>
            </div>

            {/* A03: Injection */}
            <div className="p-3.5 rounded-xl border border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-950/40 flex items-start gap-3">
              <div className={`p-1.5 rounded-lg mt-0.5 ${filesState.modelsSecure && filesState.templatesSecure ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
                {filesState.modelsSecure && filesState.templatesSecure ? <CheckCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-800 dark:text-gray-200">A03:2021-Injection (SQLi & XSS)</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${filesState.modelsSecure && filesState.templatesSecure ? 'bg-emerald-500/10 text-emerald-600' : 'bg-rose-500/10 text-rose-600'}`}>
                    {filesState.modelsSecure && filesState.templatesSecure ? 'LULUS' : 'GAGAL'}
                  </span>
                </div>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1">
                  Mencegah SQL Injection dengan Django ORM, dan XSS dengan auto-escaping template engine tanpa penyalahgunaan filter `|safe`.
                </p>
              </div>
            </div>

            {/* A05: Security Misconfiguration */}
            <div className="p-3.5 rounded-xl border border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-950/40 flex items-start gap-3">
              <div className={`p-1.5 rounded-lg mt-0.5 ${!settings.debug && !settings.allowedHostsEmpty && settings.xFrameOptions !== "ALLOW" ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
                {!settings.debug && !settings.allowedHostsEmpty && settings.xFrameOptions !== "ALLOW" ? <CheckCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-800 dark:text-gray-200">A05:2021-Security Misconfiguration</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${!settings.debug && !settings.allowedHostsEmpty && settings.xFrameOptions !== "ALLOW" ? 'bg-emerald-500/10 text-emerald-600' : 'bg-rose-500/10 text-rose-600'}`}>
                    {!settings.debug && !settings.allowedHostsEmpty && settings.xFrameOptions !== "ALLOW" ? 'LULUS' : 'GAGAL'}
                  </span>
                </div>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1">
                  Memastikan `DEBUG = False`, `ALLOWED_HOSTS` tidak menggunakan wildcard, dan X-Frame-Options disetel dengan aman.
                </p>
              </div>
            </div>

            {/* A02: Cryptographic Failures */}
            <div className="p-3.5 rounded-xl border border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-950/40 flex items-start gap-3">
              <div className={`p-1.5 rounded-lg mt-0.5 ${settings.secureSslRedirect ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
                {settings.secureSslRedirect ? <CheckCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-800 dark:text-gray-200">A02:2021-Cryptographic Failures</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${settings.secureSslRedirect ? 'bg-emerald-500/10 text-emerald-600' : 'bg-rose-500/10 text-rose-600'}`}>
                    {settings.secureSslRedirect ? 'LULUS' : 'GAGAL'}
                  </span>
                </div>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1">
                  Memaksa enkripsi transit data menggunakan pengalihan paksa HTTPS (`SECURE_SSL_REDIRECT`) dan HSTS.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Security Logs / Live Console Simulation */}
        <div className="lg:col-span-5 flex flex-col bg-gray-950 border border-gray-800 rounded-2xl shadow-xl overflow-hidden h-[450px]">
          <div className="bg-gray-900 border-b border-gray-800 px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-mono text-gray-400 font-bold">
              <Terminal className="w-4 h-4 text-emerald-500" />
              <span>LOG AKTIVITAS COMPUTER SECURITY LAB</span>
            </div>
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
          </div>

          <div className="flex-1 p-4 font-mono text-[11px] leading-relaxed overflow-y-auto space-y-2.5 text-gray-300">
            <AnimatePresence initial={false}>
              {logs.map((log) => {
                let color = "text-gray-400";
                let prefix = "[INFO]";
                if (log.type === "warn") {
                  color = "text-amber-400";
                  prefix = "[WARN]";
                } else if (log.type === "error") {
                  color = "text-rose-500 font-bold";
                  prefix = "[ALERT]";
                } else if (log.type === "success") {
                  color = "text-emerald-400";
                  prefix = "[PASS]";
                }

                return (
                  <motion.div
                    key={log.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-start gap-1.5"
                  >
                    <span className="text-gray-600 shrink-0">{log.time}</span>
                    <span className={`${color} shrink-0`}>{prefix}</span>
                    <span className="text-gray-300 break-all">{log.msg}</span>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          <div className="bg-gray-900 border-t border-gray-800 px-4 py-2 flex items-center justify-between text-[10px] font-mono text-gray-500">
            <span>Buffer: 15 logs</span>
            <span>SIMULASI DETEKSI AKTIF</span>
          </div>
        </div>
      </div>
    </div>
  );
}
