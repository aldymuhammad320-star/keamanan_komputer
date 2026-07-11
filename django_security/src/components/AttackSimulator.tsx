import React, { useState } from "react";
import { Terminal, Shield, AlertTriangle, Monitor, RotateCcw, HelpCircle, ArrowRight, Skull, Eye } from "lucide-react";
import { SecuritySettings, FilesState } from "../types";

interface AttackSimulatorProps {
  settings: SecuritySettings;
  filesState: FilesState;
}

export default function AttackSimulator({ settings, filesState }: AttackSimulatorProps) {
  const [activeAttack, setActiveAttack] = useState<"sqli" | "csrf" | "xss" | "clickjacking">("sqli");
  
  // SQL Injection States
  const [sqliInput, setSqliInput] = useState("admin' OR '1'='1");
  const [sqliResults, setSqliResults] = useState<any[]>([]);
  const [sqliExploited, setSqliExploited] = useState(false);
  
  // CSRF States
  const [csrfExploited, setCsrfExploited] = useState<boolean | null>(null);
  
  // XSS States
  const [xssInput, setXssInput] = useState("<script>alert('Session Stolen: ' + document.cookie)</script>");
  const [xssResult, setXssResult] = useState<string | null>(null);
  const [xssPopup, setXssPopup] = useState(false);
  
  // Clickjacking States
  const [clickjackingSuccess, setClickjackingSuccess] = useState(false);

  // Trigger simulated SQL Injection
  const handleSqliSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (filesState.modelsSecure) {
      setSqliExploited(false);
      // Secure behavior: search term is treated literally
      if (sqliInput.toLowerCase() === "admin") {
        setSqliResults([{ id: 1, username: "admin", email: "admin@myproject.com", bio: "Administrator Django" }]);
      } else {
        setSqliResults([]); // No matching literal username
      }
    } else {
      // Insecure behavior: string interpolation lets us bypass checks
      setSqliExploited(true);
      setSqliResults([
        { id: 1, username: "admin", email: "admin@myproject.com", bio: "HASH: $2b$12$K7w3B... (DOCKER_ENV_PASS: SuperSecret99)" },
        { id: 2, username: "aldy", email: "aldymuhammad320@gmail.com", bio: "HASH: $2b$12$W9u4C... (Developer)" },
        { id: 3, username: "doni_hr", email: "doni@hr.com", bio: "HASH: $2b$12$R1a2B... (Gaji: Rp15jt/bln)" },
        { id: 4, username: "keuangan_api", email: "finance@api.com", bio: "API_KEY: live_98c1b2b8d0a76c1... (Server)" }
      ]);
    }
  };

  // Trigger simulated CSRF POST
  const handleCsrfAttack = () => {
    if (filesState.formsSecure) {
      setCsrfExploited(false);
    } else {
      setCsrfExploited(true);
    }
  };

  // Trigger simulated Stored XSS
  const handleXssSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (filesState.templatesSecure) {
      setXssResult(xssInput); // Will render safely
      setXssPopup(false);
    } else {
      setXssResult(xssInput);
      setXssPopup(true); // Triggers the javascript popup alert simulation
    }
  };

  // Trigger Clickjacking decoy
  const handleClickjackingClick = () => {
    if (settings.xFrameOptions === "ALLOW") {
      setClickjackingSuccess(true);
    } else {
      setClickjackingSuccess(false);
    }
  };

  const resetAll = () => {
    setSqliResults([]);
    setSqliExploited(false);
    setCsrfExploited(null);
    setXssResult(null);
    setXssPopup(false);
    setClickjackingSuccess(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Attack vectors navigation selector */}
      <div className="lg:col-span-4 space-y-4">
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-5 rounded-2xl shadow-sm">
          <h4 className="font-bold text-gray-800 dark:text-gray-100 mb-3 flex items-center gap-2">
            <Skull className="w-5 h-5 text-rose-500" />
            Pilih Vektor Serangan
          </h4>
          <p className="text-xs text-gray-500 mb-4 leading-relaxed">
            Pilih jenis serangan dunia nyata di bawah ini untuk disimulasikan terhadap struktur aplikasi Django Anda yang aktif saat ini.
          </p>

          <div className="space-y-2">
            {[
              { id: "sqli", label: "SQL Injection (SQLi)", desc: "Menembus filter parameter database" },
              { id: "csrf", label: "Cross-Site Request Forgery", desc: "Memalsukan transaksi atas nama user" },
              { id: "xss", label: "Cross-Site Scripting (XSS)", desc: "Menyuntikkan skrip JS berbahaya" },
              { id: "clickjacking", label: "Clickjacking (Iframe Overlap)", desc: "Membajak klik dengan overlay iframe" },
            ].map((attack) => (
              <button
                key={attack.id}
                id={`btn-select-attack-${attack.id}`}
                onClick={() => { setActiveAttack(attack.id as any); resetAll(); }}
                className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                  activeAttack === attack.id
                    ? "bg-rose-500/5 border-rose-500/30 text-rose-600 dark:text-rose-400"
                    : "border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-950/20"
                }`}
              >
                <span className="block text-xs font-bold">{attack.label}</span>
                <span className="text-[10px] text-gray-400 mt-0.5 block">{attack.desc}</span>
              </button>
            ))}
          </div>
        </div>

        <button 
          id="btn-reset-simulator"
          onClick={resetAll}
          className="w-full py-2.5 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          Reset Simulator Serangan
        </button>
      </div>

      {/* Lab Simulation Visual Stage (Right Column) */}
      <div className="lg:col-span-8 flex flex-col bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-inner min-h-[500px]">
        {/* Virtual browser chrome container */}
        <div className="bg-slate-200 dark:bg-slate-900 px-4 py-2.5 flex items-center gap-2 border-b border-slate-300 dark:border-slate-800">
          <div className="flex gap-1.5 shrink-0">
            <span className="w-3 h-3 rounded-full bg-rose-400 block"></span>
            <span className="w-3 h-3 rounded-full bg-amber-400 block"></span>
            <span className="w-3 h-3 rounded-full bg-emerald-400 block"></span>
          </div>
          {/* Virtual URL bar */}
          <div className="bg-white dark:bg-slate-950 px-3.5 py-1 rounded-lg text-[11px] font-mono text-gray-500 dark:text-slate-400 flex-1 flex items-center justify-between border border-slate-300/30">
            <span>
              {activeAttack === "csrf" && !csrfExploited ? "https://evil-hacker-site.com/attack-payload" : "https://my-secure-django-app.com/dashboard/"}
            </span>
            <Eye className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Dynamic simulator workspace body */}
        <div className="flex-1 p-6 flex flex-col items-center justify-center relative">
          
          {/* SQL INJECTION LAB */}
          {activeAttack === "sqli" && (
            <div className="w-full max-w-md space-y-4">
              <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-5 rounded-2xl shadow-sm space-y-3">
                <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-bold text-xs">
                  <Monitor className="w-4 h-4" />
                  <span>HALAMAN PENCARIAN ANGGOTA DJANGO</span>
                </div>
                <p className="text-[11px] text-gray-400">
                  Ketik string pencarian nama pengguna. Coba suntikkan muatan hacker: <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded font-mono text-rose-500">{`admin' OR '1'='1`}</code>
                </p>

                <form onSubmit={handleSqliSubmit} className="flex gap-2">
                  <input
                    type="text"
                    id="input-sqli-payload"
                    value={sqliInput}
                    onChange={(e) => setSqliInput(e.target.value)}
                    placeholder="Masukkan nama..."
                    className="flex-1 px-3 py-2 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl text-xs text-gray-800 dark:text-gray-100 font-mono focus:outline-none focus:ring-1 focus:ring-sky-500"
                  />
                  <button
                    type="submit"
                    id="btn-submit-sqli"
                    className="px-4 py-2 bg-indigo-600 text-white font-bold rounded-xl text-xs hover:bg-indigo-700 cursor-pointer transition"
                  >
                    Cari
                  </button>
                </form>

                {/* Simulated database results container */}
                <div className="border border-gray-100 dark:border-gray-800 rounded-xl overflow-hidden text-xs">
                  <div className="bg-gray-50 dark:bg-gray-950 px-3 py-1.5 font-bold border-b border-gray-100 dark:border-gray-800 text-[10px] text-gray-400 flex justify-between">
                    <span>DB QUERY: {filesState.modelsSecure ? "Parameterized ORM" : "Raw Interpolated SQL"}</span>
                    <span className={filesState.modelsSecure ? "text-emerald-500" : "text-rose-500 animate-pulse"}>
                      {filesState.modelsSecure ? "PROTECTED" : "VULNERABLE"}
                    </span>
                  </div>

                  {sqliResults.length === 0 ? (
                    <div className="p-4 text-center text-gray-400 text-[11px]">
                      Tidak ada data. Coba jalankan pencarian.
                    </div>
                  ) : (
                    <div className="divide-y divide-gray-100 dark:divide-gray-800 max-h-48 overflow-y-auto">
                      {sqliResults.map((user) => (
                        <div key={user.id} className="p-3 bg-white dark:bg-gray-900 space-y-1">
                          <div className="flex justify-between font-bold">
                            <span className="text-gray-700 dark:text-gray-200">@{user.username}</span>
                            <span className="text-gray-400 font-normal">{user.email}</span>
                          </div>
                          <p className={`font-mono text-[10px] break-all p-1.5 rounded ${sqliExploited ? "bg-rose-500/10 text-rose-500" : "bg-gray-50 dark:bg-gray-950 text-gray-500"}`}>
                            {user.bio}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Security feedback log */}
              {sqliResults.length > 0 && (
                <div className={`p-4 rounded-xl border flex items-start gap-3 text-xs ${
                  sqliExploited 
                    ? "bg-rose-500/10 border-rose-500/20 text-rose-800 dark:text-rose-300"
                    : "bg-emerald-500/10 border-emerald-500/20 text-emerald-800 dark:text-emerald-300"
                }`}>
                  {sqliExploited ? (
                    <>
                      <AlertTriangle className="w-5 h-5 shrink-0 text-rose-500 animate-bounce" />
                      <div>
                        <span className="font-bold block">🚨 EKSPLOITASI SQL INJECTION BERHASIL!</span>
                        <p className="mt-1 leading-relaxed">
                          Penyerang memasukkan kutipan tunggal (<code className="font-mono bg-black/10 px-1 rounded">'</code>) yang menutup instruksi SQL awal dan menambahkan kondisi logis <code className="font-mono bg-black/10 px-1 rounded">OR '1'='1</code> yang selalu bernilai benar. Seluruh isi tabel pengguna bocor termasuk hash password administrator!
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <Shield className="w-5 h-5 shrink-0 text-emerald-500" />
                      <div>
                        <span className="font-bold block">🛡️ PROTEKSI SQL INJECTION AKTIF</span>
                        <p className="mt-1 leading-relaxed">
                          Sistem Django Anda menggunakan prepared parameter kueri dari ORM secara otomatis. Input berbahaya disanitasi dan diperlakukan murni sebagai string pencarian biasa, bukan kode instruksi SQL tambahan. SQL Injection berhasil digagalkan!
                        </p>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          {/* CSRF INJECTION LAB */}
          {activeAttack === "csrf" && (
            <div className="w-full max-w-md space-y-4">
              {csrfExploited === null ? (
                <div className="bg-rose-500/10 border border-rose-500/20 p-5 rounded-2xl text-center space-y-3">
                  <Skull className="w-10 h-10 text-rose-500 mx-auto animate-pulse" />
                  <h5 className="font-bold text-rose-500 text-sm">Skenario Serangan CSRF</h5>
                  <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
                    Pengguna telah masuk (logged in) di situs bank terpercaya. Penyerang memancing pengguna untuk mengklik tautan diskon hadiah di situs jahat <code className="bg-black/10 px-1 rounded">evil-site.com</code>. Situs jahat diam-diam meluncurkan transaksi pengiriman dana secara POST ke server bank.
                  </p>
                  <button
                    id="btn-trigger-csrf"
                    onClick={handleCsrfAttack}
                    className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs cursor-pointer transition shadow-md shadow-rose-600/10"
                  >
                    Simulasikan Klik Hadiah Hacker!
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Visual attack result representation */}
                  <div className={`p-5 rounded-2xl border ${
                    csrfExploited 
                      ? "bg-rose-500/15 border-rose-500/30 text-rose-900 dark:text-rose-400"
                      : "bg-emerald-500/15 border-emerald-500/30 text-emerald-900 dark:text-emerald-400"
                  }`}>
                    <div className="flex items-center gap-2 mb-2 font-bold text-sm">
                      {csrfExploited ? <AlertTriangle className="w-5 h-5 text-rose-500" /> : <Shield className="w-5 h-5 text-emerald-500" />}
                      <span>{csrfExploited ? "CSRF ATTACK SUCCESSFUL (HIGH RISK)" : "CSRF ATTACK BLOCKED (SUCCESS)"}</span>
                    </div>
                    
                    {csrfExploited ? (
                      <p className="text-xs leading-relaxed text-gray-600 dark:text-gray-300">
                        Hacker berhasil memicu request POST transfer dana sebesar Rp100.000.000 ke rekening penyerang atas nama sesi pengguna yang valid! Karena form input Django Anda tidak menggunakan tag <code className="bg-black/10 dark:bg-white/10 px-1 rounded">{"{% csrf_token %}"}</code> dan tidak memvalidasi forms API, transaksi ilegal berhasil dilakukan tanpa disadari oleh korban.
                      </p>
                    ) : (
                      <p className="text-xs leading-relaxed text-gray-600 dark:text-gray-300">
                        ZAP Security Scanner mendeteksi ketiadaan token valid. Di sisi server, middleware Django <code className="bg-black/10 dark:bg-white/10 px-1 rounded">CsrfViewMiddleware</code> menangkap request POST dari asal situs jahat yang tidak memiliki CSRF Token kriptografis yang valid, lalu memblokir request tersebut dan menampilkan error <code className="font-mono text-rose-500 font-bold">403 Forbidden - CSRF Verification Failed</code>! Keuangan aman!
                      </p>
                    )}
                  </div>

                  <button
                    id="btn-retry-csrf"
                    onClick={() => setCsrfExploited(null)}
                    className="text-xs text-sky-500 hover:underline mx-auto block font-semibold cursor-pointer"
                  >
                    Ulangi Simulasi CSRF
                  </button>
                </div>
              )}
            </div>
          )}

          {/* CROSS SITE SCRIPTING (XSS) LAB */}
          {activeAttack === "xss" && (
            <div className="w-full max-w-md space-y-4">
              <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-5 rounded-2xl shadow-sm space-y-3">
                <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-bold text-xs">
                  <Monitor className="w-4 h-4" />
                  <span>KOLOM BIO PENGGUNA (STORED XSS TEST)</span>
                </div>
                <p className="text-[11px] text-gray-400">
                  Tulis isi bio profil dengan tag skrip berbahaya. Coba tekan simpan bio:
                </p>

                <form onSubmit={handleXssSubmit} className="space-y-3">
                  <textarea
                    id="input-xss-payload"
                    value={xssInput}
                    onChange={(e) => setXssInput(e.target.value)}
                    rows={2}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl text-xs text-gray-800 dark:text-gray-100 font-mono focus:outline-none focus:ring-1 focus:ring-sky-500"
                  />
                  <button
                    type="submit"
                    id="btn-submit-xss"
                    className="px-4 py-2 bg-indigo-600 text-white font-bold rounded-xl text-xs hover:bg-indigo-700 cursor-pointer transition w-full"
                  >
                    Simpan Perubahan Bio Profil
                  </button>
                </form>

                {/* Simulated rendering target */}
                {xssResult && (
                  <div className="border border-gray-100 dark:border-gray-800 rounded-xl overflow-hidden text-xs">
                    <div className="bg-gray-50 dark:bg-gray-950 px-3 py-1.5 font-bold border-b border-gray-100 dark:border-gray-800 text-[10px] text-gray-400 flex justify-between">
                      <span>RENDER TEMPLATE: {filesState.templatesSecure ? "Auto-Escaping (Safe)" : "Unescaped (|safe filter)"}</span>
                      <span className={filesState.templatesSecure ? "text-emerald-500" : "text-rose-500 animate-pulse"}>
                        {filesState.templatesSecure ? "PROTECTED" : "XSS VULNERABLE"}
                      </span>
                    </div>
                    <div className="p-3 bg-white dark:bg-gray-900 font-mono text-[11px] text-gray-700 dark:text-gray-300">
                      {filesState.templatesSecure ? (
                        // Rendered safe via auto escaping
                        <code className="text-gray-500 break-all">{xssResult}</code>
                      ) : (
                        // Vulnerable rendering showing raw script execution simulation
                        <div className="text-rose-500 flex items-center gap-1.5 break-all">
                          <span>[SCRIPT EXECUTED IN BROWSER]</span>
                          <span className="text-gray-400 italic">Script dimuat secara tidak aman di dalam browser.</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Secure feedback indicator */}
              {xssResult && (
                <div className={`p-4 rounded-xl border flex items-start gap-3 text-xs ${
                  !filesState.templatesSecure 
                    ? "bg-rose-500/10 border-rose-500/20 text-rose-800 dark:text-rose-300"
                    : "bg-emerald-500/10 border-emerald-500/20 text-emerald-800 dark:text-emerald-300"
                }`}>
                  {!filesState.templatesSecure ? (
                    <>
                      <AlertTriangle className="w-5 h-5 shrink-0 text-rose-500 animate-bounce" />
                      <div>
                        <span className="font-bold block">🚨 EXPLOITASI STORED XSS BERHASIL!</span>
                        <p className="mt-1 leading-relaxed">
                          Karena menggunakan filter <code className="font-mono bg-black/10 px-1 rounded">|safe</code> pada template HTML, browser memproses input teks murni sebagai tag elemen HTML & skrip JavaScript aktif. Penyerang dapat mencuri cookie otentikasi pengguna lain yang mengunjungi halaman ini!
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <Shield className="w-5 h-5 shrink-0 text-emerald-500" />
                      <div>
                        <span className="font-bold block">🛡️ PROTEKSI AUTO-ESCAPING DJANGO AKTIF</span>
                        <p className="mt-1 leading-relaxed">
                          Django secara otomatis mengonversi karakter berbahaya seperti <code className="font-mono bg-black/10 px-1 rounded">&lt;</code> menjadi entitas teks aman (<code className="font-mono bg-black/10 px-1 rounded">&amp;lt;</code>) sehingga browser hanya merendernya sebagai tulisan biasa tanpa mengeksekusinya. Ancaman XSS diredam!
                        </p>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Simulated browser JS alert popup */}
              {xssPopup && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-50 p-4">
                  <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-2xl max-w-sm w-full space-y-4">
                    <div className="flex items-center gap-2 text-rose-500 font-bold text-xs">
                      <AlertTriangle className="w-4 h-4 animate-bounce" />
                      <span>SIMULATED BROWSER POPUP</span>
                    </div>
                    <p className="text-xs text-gray-700 dark:text-gray-300 font-mono p-3 bg-gray-50 dark:bg-gray-950 rounded-lg border border-gray-100 dark:border-gray-800">
                      Vulnerable script executed! Cookie stolen: sessionid=3hjg98d8h98f1h20f9asd;
                    </p>
                    <button
                      id="btn-close-xss-popup"
                      onClick={() => setXssPopup(false)}
                      className="w-full py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs cursor-pointer transition"
                    >
                      Oke, Saya Mengerti Bahayanya
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* CLICKJACKING LAB */}
          {activeAttack === "clickjacking" && (
            <div className="w-full max-w-md space-y-4">
              <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-5 rounded-2xl shadow-sm space-y-3">
                <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-bold text-xs">
                  <Monitor className="w-4 h-4" />
                  <span>DECOY PAGE (SITUS JAHAT HADIAH HACKER)</span>
                </div>
                <p className="text-[11px] text-gray-400 leading-relaxed">
                  Di bawah ini adalah halaman penyerang yang membungkus situs Django Anda dalam iframe transparan di atas tombol diskon.
                </p>

                <div className="border border-dashed border-gray-200 dark:border-gray-800 rounded-xl p-4 text-center relative bg-gray-50 dark:bg-gray-950 overflow-hidden">
                  
                  {settings.xFrameOptions === "ALLOW" ? (
                    // Iframe is allowed to render (Vulnerable clickjacking)
                    <div className="space-y-3">
                      <div className="p-3 bg-yellow-500 text-slate-900 font-black rounded-lg text-xs animate-bounce">
                        🎉 ANDA BERUNTUNG! MENANGKAN IPHONE 15 PRO GRATIS! 🎉
                      </div>
                      
                      {/* Decoy trigger action button */}
                      <button
                        id="btn-trigger-clickjacking"
                        onClick={handleClickjackingClick}
                        className="px-6 py-3 bg-red-600 text-white font-black rounded-xl text-xs hover:bg-red-700 cursor-pointer transition shadow-lg w-full relative z-10"
                      >
                        KLIK DISINI UNTUK KLAIM SEKARANG!
                      </button>
                      
                      <p className="text-[10px] text-gray-400 font-serif italic">
                        *Dengan mengklik, Anda mengklaim bonus instan.
                      </p>

                      {/* Floating transparent representation of the Django delete account buttons */}
                      <div className="absolute inset-0 bg-indigo-500/10 pointer-events-none flex items-center justify-center opacity-30">
                        <span className="px-3 py-1 bg-rose-500 text-white text-[10px] rounded font-mono font-bold uppercase">
                          IFRAME DJANGO TARGET: [DELETE_ACCOUNT_SUBMIT]
                        </span>
                      </div>
                    </div>
                  ) : (
                    // Iframe is blocked by X-Frame-Options DENY
                    <div className="py-8 space-y-2">
                      <div className="w-12 h-12 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-2">
                        <Shield className="w-6 h-6" />
                      </div>
                      <h5 className="text-xs font-bold text-gray-800 dark:text-gray-200">Koneksi Iframe Ditolak!</h5>
                      <p className="text-[10px] text-gray-400 max-w-xs mx-auto leading-relaxed">
                        Browser menolak memuat aplikasi Django di dalam iframe karena header respon <code className="bg-black/10 dark:bg-white/10 px-1 rounded font-mono text-emerald-600">X-Frame-Options: DENY</code> aktif di settings.py. Serangan Clickjacking digagalkan total!
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Clickjacking feedback status */}
              {clickjackingSuccess && (
                <div className="p-4 rounded-xl border bg-rose-500/10 border-rose-500/20 text-rose-800 dark:text-rose-300 text-xs">
                  <span className="font-bold block">🚨 AKUN KORBAN BERHASIL DIHAPUS (Clickjacking Berhasil!)</span>
                  <p className="mt-1 leading-relaxed">
                    Korban mengklik tombol klaim hadiah gratis, namun secara fisik klik tersebut dikirim ke tombol transparan "Hapus Akun Permanen" milik aplikasi Django Anda yang ditumpangkan tepat di atasnya. Mengamankan settings.py dengan header X-Frame-Options adalah kunci mutlak!
                  </p>
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
