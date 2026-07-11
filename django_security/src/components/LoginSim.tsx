import React, { useState, useEffect } from "react";
import { Lock, ShieldAlert, KeyRound, Server, ShieldCheck, ToggleLeft, ToggleRight, Check, X } from "lucide-react";
import { SecuritySettings } from "../types";

interface LoginSimProps {
  settings: SecuritySettings;
}

export default function LoginSim({ settings }: LoginSimProps) {
  const [email, setEmail] = useState("aldymuhammad320@gmail.com");
  const [password, setPassword] = useState("");
  const [isBruteForcing, setIsBruteForcing] = useState(false);
  const [authLogs, setAuthLogs] = useState<string[]>([]);
  const [loginStep, setLoginStep] = useState<number>(0); // 0 idle, 1 checking, 2 hashing, 3 done
  const [isRateLimited, setIsRateLimited] = useState(false);

  // PBKDF2 representation
  const [hashedPass, setHashedPass] = useState("");

  const handleManualLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;

    setLoginStep(1);
    setAuthLogs(["[CLIENT] Menyiapkan payload request POST /accounts/login/"]);

    setTimeout(() => {
      // Step 1: CSRF
      setAuthLogs((prev) => [...prev, "[SERVER] Memverifikasi CSRF Token... LULUS"]);
      setLoginStep(2);
    }, 600);

    setTimeout(() => {
      // Step 2: Hashing
      const fakeHash = "pbkdf2_sha256$260000$" + btoa(password).slice(0, 15) + "..." + btoa(password + "salt").slice(0, 20);
      setHashedPass(fakeHash);
      setAuthLogs((prev) => [
        ...prev,
        `[HASH] Meng-hash password menggunakan PBKDF2-HMAC-SHA256 (260,000 iterasi)...`,
        `[HASH] Hasil salt hash: ${fakeHash}`,
        `[SERVER] Mencocokkan kueri hash dengan database... Cocok!`
      ]);
      setLoginStep(3);
    }, 1500);

    setTimeout(() => {
      // Step 3: Cookies
      setAuthLogs((prev) => [
        ...prev,
        `[COOKIE] Membuat Session ID kriptografis.`,
        `[COOKIE] HTTP Header: Set-Cookie: sessionid=8a8f19...; Secure=${settings.sessionCookieSecure ? "True" : "False"}; HttpOnly=True; SameSite=Lax`,
        `[CLIENT] Otentikasi Berhasil! Login terjamin.`
      ]);
      setLoginStep(4);
    }, 2400);
  };

  // Simulate Brute Force Dictionary Attack
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isBruteForcing) {
      setAuthLogs(["[HACKER] Memulai serangan Brute Force (Dictionary Attack) dengan 50 sandi populer..."]);
      setIsRateLimited(false);
      let attempt = 1;
      const passwordsList = ["123456", "qwerty", "password", "superman", "ganteng123", "bismillah", "django123", "rahasia123", "computersec"];

      interval = setInterval(() => {
        if (attempt > passwordsList.length) {
          setIsBruteForcing(false);
          setAuthLogs((prev) => [...prev, "[HACKER] Kamus kata habis. Serangan gagal."]);
          return;
        }

        const currentPass = passwordsList[attempt - 1];
        setAuthLogs((prev) => [
          ...prev,
          `[UPAYA ${attempt}] POST login. Sandi dicoba: '${currentPass}'`
        ]);

        // Django Security check
        if (attempt >= 5) {
          setIsBruteForcing(false);
          setIsRateLimited(true);
          setAuthLogs((prev) => [
            ...prev,
            `[BLOCKED] 🚨 RATE LIMIT TERPICU! Terdeteksi aktivitas brute force dari IP Penyerang.`,
            `[SERVER] Status 429: Too Many Requests. IP penyerang diblokir sementara selama 15 menit.`
          ]);
          clearInterval(interval);
          return;
        }

        attempt++;
      }, 500);
    }
    return () => clearInterval(interval);
  }, [isBruteForcing]);

  const resetSim = () => {
    setPassword("");
    setLoginStep(0);
    setIsBruteForcing(false);
    setIsRateLimited(false);
    setAuthLogs([]);
    setHashedPass("");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Visual Form Panel */}
      <div className="lg:col-span-5 space-y-4">
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-6 rounded-2xl shadow-sm space-y-4">
          <h4 className="font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2 text-sm">
            <Lock className="w-4 h-4 text-sky-500" />
            Simulasi Login Django Aman
          </h4>
          
          <form onSubmit={handleManualLogin} className="space-y-4">
            <div>
              <label className="text-xs text-gray-400 block mb-1">Email / Username</label>
              <input
                type="email"
                disabled={loginStep > 0}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 rounded-xl text-xs text-gray-800 dark:text-gray-200 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs text-gray-400 block mb-1">Password</label>
              <input
                type="password"
                disabled={loginStep > 0}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-3 py-2 border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 rounded-xl text-xs text-gray-800 dark:text-gray-200 focus:outline-none"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                id="btn-login-submit"
                disabled={loginStep > 0 || isBruteForcing || !password}
                className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold rounded-xl text-xs cursor-pointer transition text-center"
              >
                Masuk
              </button>
              
              <button
                type="button"
                id="btn-bruteforce-submit"
                disabled={loginStep > 0 || isBruteForcing}
                onClick={() => setIsBruteForcing(true)}
                className="px-3.5 py-2 bg-rose-100 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 font-bold rounded-xl text-xs hover:bg-rose-200 cursor-pointer transition flex items-center gap-1.5"
              >
                Brute Force
              </button>
            </div>
          </form>

          {/* Settings visual indicators */}
          <div className="border-t border-gray-100 dark:border-gray-800 pt-3.5 space-y-2">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Status Proteksi Akun</span>
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-gray-500">Rate Limiter (django-axes)</span>
              <span className="text-emerald-500 font-bold flex items-center gap-0.5"><Check className="w-3.5 h-3.5" /> AKTIF</span>
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-gray-500">Password Hashing Salt</span>
              <span className="text-emerald-500 font-bold flex items-center gap-0.5"><Check className="w-3.5 h-3.5" /> PBKDF2 (Aman)</span>
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-gray-500">HttpOnly Flag Session</span>
              <span className="text-emerald-500 font-bold flex items-center gap-0.5"><Check className="w-3.5 h-3.5" /> HttpOnly (Aktif)</span>
            </div>
          </div>
        </div>

        {loginStep > 0 && (
          <button 
            id="btn-reset-login-sim"
            onClick={resetSim}
            className="w-full py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-bold rounded-xl text-xs cursor-pointer transition text-center"
          >
            Bersihkan Simulasi Login
          </button>
        )}
      </div>

      {/* Terminal Realtime Cryptography Visualization */}
      <div className="lg:col-span-7 flex flex-col bg-slate-950 border border-slate-800 rounded-2xl shadow-xl overflow-hidden min-h-[360px]">
        <div className="bg-slate-900 border-b border-slate-800 px-4 py-2.5 flex items-center gap-2 text-xs font-mono text-slate-400">
          <Server className="w-4 h-4 text-sky-500" />
          <span>SECURITY CONSOLE DIAGNOSTICS</span>
        </div>

        <div className="flex-1 p-5 font-mono text-[11px] leading-relaxed text-slate-300 space-y-2.5 overflow-y-auto">
          {authLogs.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-slate-600">
              <KeyRound className="w-10 h-10 mb-2" />
              <span>Gunakan form login atau jalankan Brute Force untuk memulai simulasi siber.</span>
            </div>
          ) : (
            <div className="space-y-2">
              {authLogs.map((log, idx) => (
                <div key={idx} className={log.startsWith("[BLOCKED") || log.startsWith("[HACKER") ? "text-rose-400" : log.startsWith("[HASH") ? "text-amber-300" : log.startsWith("[COOKIE") ? "text-sky-400" : "text-slate-300"}>
                  {log}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Diagnostic footer bar */}
        <div className="bg-slate-900 border-t border-slate-800 px-4 py-2 flex items-center justify-between text-[10px] font-mono text-slate-500">
          <span>Otentikasi Django</span>
          {isRateLimited ? (
            <span className="text-rose-500 font-bold animate-pulse flex items-center gap-1"><ShieldAlert className="w-3 h-3" /> IPS_BLOCK_ACTIVE</span>
          ) : loginStep === 4 ? (
            <span className="text-emerald-500 font-bold flex items-center gap-1"><ShieldCheck className="w-3 h-3" /> SECURE_AUTHENTICATED</span>
          ) : (
            <span>IDLE</span>
          )}
        </div>
      </div>
    </div>
  );
}
