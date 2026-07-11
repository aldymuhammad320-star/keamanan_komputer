import React, { useState, useEffect } from "react";
import { Shield, Settings, Zap, Play, Terminal, Cpu, Lock, HelpCircle, AlertCircle, Sparkles, BookOpen } from "lucide-react";
import { SecuritySettings, FilesState, ScanResult, TabType } from "./types";
import SecurityDashboard from "./components/SecurityDashboard";
import CodeEditor from "./components/CodeEditor";
import ZAPScanner from "./components/ZAPScanner";
import AttackSimulator from "./components/AttackSimulator";
import AiAuditor from "./components/AiAuditor";
import LoginSim from "./components/LoginSim";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType | "login">("dashboard");

  // Share security state reactively
  const [settings, setSettings] = useState<SecuritySettings>({
    debug: false,
    allowedHostsEmpty: false,
    secureSslRedirect: true,
    csrfCookieSecure: true,
    sessionCookieSecure: true,
    xFrameOptions: "DENY",
    secretKeySafe: true,
  });

  const [filesState, setFilesState] = useState<FilesState>({
    modelsSecure: true,
    formsSecure: true,
    templatesSecure: true,
  });

  const [scanResult, setScanResult] = useState<ScanResult>({
    score: 100,
    alerts: [],
    timestamp: new Date().toISOString(),
  });

  const [isScanning, setIsScanning] = useState(false);

  // Recalculate scan scores and warnings automatically when editor toggles are adjusted
  const triggerScanCalculation = async () => {
    setIsScanning(true);
    try {
      const response = await fetch("/api/zap-scan-simulation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings, filesState }),
      });
      if (response.ok) {
        const data = await response.json();
        setScanResult(data);
      }
    } catch (err) {
      console.error("Gagal melakukan kalkulasi scan otomatis", err);
    } finally {
      setIsScanning(false);
    }
  };

  // Run the initial scan once on mount and trigger on state changes
  useEffect(() => {
    triggerScanCalculation();
  }, [settings, filesState]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col font-sans transition-all">
      {/* Top Main Navigation Header */}
      <header className="bg-slate-900 text-white px-6 py-4 flex flex-col md:flex-row items-center justify-between border-b border-slate-800/80 sticky top-0 z-50 shadow-md">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-600/30">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-md font-extrabold tracking-tight">Django SecOps Lab</h1>
            <p className="text-[10px] text-gray-400 font-mono">LABORATORIUM KEAMANAN KOMPUTER & AUDIT OWASP ZAP</p>
          </div>
        </div>

        {/* Info badges */}
        <div className="flex items-center gap-3 mt-4 md:mt-0 text-[11px] font-mono">
          <div className="bg-slate-800 border border-slate-700/50 px-3 py-1 rounded-lg text-slate-300">
            Target Host: <span className="text-sky-400 font-bold">Localhost:8000</span>
          </div>
          <div className="bg-slate-800 border border-slate-700/50 px-3 py-1 rounded-lg text-slate-300">
            Framework: <span className="text-emerald-400 font-bold">Django 5.0</span>
          </div>
        </div>
      </header>

      {/* Main Container Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 flex flex-col gap-6">
        
        {/* Secondary Navigation Ribbon */}
        <div className="flex items-center overflow-x-auto gap-1 bg-white dark:bg-gray-900 p-1.5 rounded-2xl border border-gray-100 dark:border-gray-800/60 shadow-sm scrollbar-hide">
          {[
            { id: "dashboard", label: "Dashboard", icon: Shield },
            { id: "editor", label: "Django Code Configurator", icon: Settings },
            { id: "zap", label: "OWASP ZAP Auditor", icon: Zap },
            { id: "simulator", label: "Vulnerability Playground", icon: Terminal },
            { id: "login", label: "Secure Authentication", icon: Lock },
            { id: "ai", label: "AI Code Auditor", icon: Cpu },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`btn-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer ${
                  isActive
                    ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950 shadow-md"
                    : "text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-950/20"
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Dynamic active tab viewport */}
        <div className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.15 }}
            >
              {activeTab === "dashboard" && (
                <SecurityDashboard
                  scanResult={scanResult}
                  settings={settings}
                  filesState={filesState}
                  onNavigate={(tab) => setActiveTab(tab)}
                />
              )}

              {activeTab === "editor" && (
                <CodeEditor
                  settings={settings}
                  setSettings={setSettings}
                  filesState={filesState}
                  setFilesState={setFilesState}
                />
              )}

              {activeTab === "zap" && (
                <ZAPScanner
                  settings={settings}
                  filesState={filesState}
                  scanResult={scanResult}
                  onRunScan={triggerScanCalculation}
                  isScanning={isScanning}
                />
              )}

              {activeTab === "simulator" && (
                <AttackSimulator
                  settings={settings}
                  filesState={filesState}
                />
              )}

              {activeTab === "login" && (
                <LoginSim
                  settings={settings}
                />
              )}

              {activeTab === "ai" && (
                <AiAuditor />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Cybersecurity Learning Guide and Guidelines Section (Static Accordion / Visual Help) */}
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-6 rounded-2xl shadow-sm mt-4">
          <h4 className="font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2 mb-4 text-sm">
            <BookOpen className="w-5 h-5 text-indigo-500" />
            Panduan Edukasi Keamanan Komputer Django & OWASP ZAP
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-gray-600 dark:text-gray-300">
            <div className="space-y-2">
              <span className="font-bold text-gray-800 dark:text-gray-200 block">1. Security Misconfiguration</span>
              <p className="leading-relaxed">
                Selalu pisahkan berkas pengaturan lokal dan produksi. Mencegah kebocoran kunci rahasia (<code className="font-mono text-indigo-600 dark:text-indigo-400">SECRET_KEY</code>) adalah langkah utama. Pastikan <code className="font-mono text-rose-500">DEBUG = False</code> di produksi agar traceback error sistem tidak dapat diintip oleh penyerang siber.
              </p>
            </div>

            <div className="space-y-2">
              <span className="font-bold text-gray-800 dark:text-gray-200 block">2. Mengapa Menggunakan OWASP ZAP?</span>
              <p className="leading-relaxed">
                OWASP Zed Attack Proxy secara aktif memetakan kerentanan runtime seperti header respons keamanan yang hilang (misal <code className="font-mono text-indigo-600 dark:text-indigo-400">X-Frame-Options</code>), cookies tanpa atribut HttpOnly atau Secure, serta kerentanan injeksi berbahaya lainnya.
              </p>
            </div>

            <div className="space-y-2">
              <span className="font-bold text-gray-800 dark:text-gray-200 block">3. Pertahanan Berlapis Django</span>
              <p className="leading-relaxed">
                Gunakan decorator built-in Django seperti <code className="font-mono text-indigo-600 dark:text-indigo-400">@require_POST</code>, filter sanitasi bawaan template, ORM yang aman secara default, middleware proteksi clickjacking, serta mekanisme proteksi serangan brute force otentikasi login.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Visual Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 text-gray-500 text-center py-6 text-xs font-mono">
        <p>&copy; 2026 Django Security & OWASP ZAP Lab. Dibuat untuk simulasi keamanan komputer siber interaktif.</p>
        <p className="text-[10px] text-gray-600 mt-1">Platform berjalan di sandbox container penuh waktu | Status Node: AKTIF</p>
      </footer>
    </div>
  );
}
