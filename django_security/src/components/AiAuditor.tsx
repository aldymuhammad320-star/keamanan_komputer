import React, { useState } from "react";
import { Terminal, Shield, AlertTriangle, Cpu, Sparkles, Send, FileCode, CheckCircle } from "lucide-react";
import ReactMarkdown from "react-markdown";

const PRESET_EXAMPLES = [
  {
    title: "SQL Injection di Kueri Mentah (Raw SQL)",
    fileType: "models.py",
    code: `from django.db import connection

def get_user_data(request):
    username = request.GET.get('user', '')
    # Menggabungkan input mentah langsung ke kueri SQL
    query = "SELECT * FROM users WHERE username = '" + username + "'"
    
    with connection.cursor() as cursor:
        cursor.execute(query)
        row = cursor.fetchone()
    return row`
  },
  {
    title: "Pengaturan Produksi Bocor (Settings)",
    fileType: "settings.py",
    code: `# settings.py untuk Production
SECRET_KEY = "django-insecure-$#*@)($*#@()$_hardcoded_production_key"
DEBUG = True
ALLOWED_HOSTS = ['*']

SECURE_SSL_REDIRECT = False
SESSION_COOKIE_SECURE = False
CSRF_COOKIE_SECURE = False
X_FRAME_OPTIONS = 'ALLOW'`
  },
  {
    title: "Stored XSS via Templating Engine",
    fileType: "templates/dashboard.html",
    code: `{% extends "base.html" %}

{% block content %}
<div class="user-comments">
    <h3>Komentar Pengunjung:</h3>
    {% for comment in comments %}
        <!-- Menggunakan filter 'safe' untuk merender markup dinamis dari input user -->
        <div class="comment-box">
            <p>{{ comment.text|safe }}</p>
        </div>
    {% endfor %}
</div>
{% endblock %}`
  }
];

export default function AiAuditor() {
  const [code, setCode] = useState(PRESET_EXAMPLES[0].code);
  const [fileType, setFileType] = useState(PRESET_EXAMPLES[0].fileType);
  const [auditResult, setAuditResult] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePresetSelect = (example: typeof PRESET_EXAMPLES[0]) => {
    setCode(example.code);
    setFileType(example.fileType);
  };

  const handleAuditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;

    setIsLoading(true);
    setError(null);
    setAuditResult(null);

    try {
      const response = await fetch("/api/audit-code", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ code, fileType }),
      });

      if (!response.ok) {
        throw new Error("Gagal terhubung dengan server auditor AI.");
      }

      const data = await response.json();
      setAuditResult(data.analysis);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Terjadi kesalahan saat menghubungi server AI.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Code Input and Controls */}
      <div className="lg:col-span-6 space-y-4">
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-5 rounded-2xl shadow-sm">
          <h3 className="font-bold text-gray-800 dark:text-gray-100 mb-3 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-500 fill-indigo-500/10" />
            AI Cybersecurity Code Auditor
          </h3>
          <p className="text-xs text-gray-500 mb-4 leading-relaxed">
            Pilih contoh kode Django rentan di bawah ini, atau ketik/tempel kode Python Anda sendiri. Kecerdasan buatan Gemini AI akan mengaudit kodenya dari celah keamanan komputer.
          </p>

          {/* Presets Grid */}
          <div className="space-y-2 mb-4">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Pilih Templat Celah:</span>
            <div className="grid grid-cols-1 gap-2">
              {PRESET_EXAMPLES.map((example, idx) => (
                <button
                  key={idx}
                  id={`btn-preset-ai-${idx}`}
                  type="button"
                  onClick={() => handlePresetSelect(example)}
                  className={`text-left p-2.5 rounded-xl border text-xs transition-all flex items-center justify-between cursor-pointer ${
                    code === example.code
                      ? "bg-indigo-500/5 border-indigo-500/20 text-indigo-600 dark:text-indigo-400 font-semibold"
                      : "border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-950/20"
                  }`}
                >
                  <span className="truncate">{example.title}</span>
                  <span className="text-[9px] bg-gray-100 dark:bg-gray-800 text-gray-500 px-1.5 py-0.5 rounded font-mono font-normal">
                    {example.fileType}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Active input form */}
          <form onSubmit={handleAuditSubmit} className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300">Target File Kode:</label>
                <input
                  type="text"
                  value={fileType}
                  onChange={(e) => setFileType(e.target.value)}
                  placeholder="Contoh: models.py"
                  className="px-2 py-1 text-[11px] font-mono border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 rounded focus:outline-none"
                />
              </div>
              <textarea
                id="textarea-ai-code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                rows={12}
                className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 font-mono focus:outline-none focus:ring-1 focus:ring-indigo-500"
                placeholder="Masukkan kode Python/Django di sini..."
              />
            </div>

            <button
              id="btn-submit-ai-audit"
              type="submit"
              disabled={isLoading || !code.trim()}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition cursor-pointer shadow-md shadow-indigo-500/10"
            >
              {isLoading ? (
                <>
                  <Cpu className="w-4 h-4 animate-spin" />
                  Mengaudit dengan AI...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Kirim Kode ke Auditor AI
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Audit feedback and detailed results (Right column) */}
      <div className="lg:col-span-6 flex flex-col bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-5 rounded-2xl shadow-sm min-h-[480px]">
        <div className="border-b border-gray-100 dark:border-gray-800 pb-3 mb-4 flex items-center justify-between">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Hasil Audit Siber AI</span>
          <div className="flex items-center gap-1.5 text-[10px] text-gray-400 bg-gray-50 dark:bg-gray-950 px-2.5 py-0.5 rounded font-mono">
            <span className="h-2 w-2 rounded-full bg-indigo-500 animate-pulse"></span>
            <span>Gemini 3.5-Flash</span>
          </div>
        </div>

        {isLoading && (
          <div className="flex-1 flex flex-col items-center justify-center text-center space-y-3 p-8 animate-pulse">
            <div className="p-4 bg-indigo-500/10 text-indigo-500 rounded-full w-14 h-14 flex items-center justify-center">
              <Cpu className="w-8 h-8 animate-spin" />
            </div>
            <h5 className="font-bold text-gray-800 dark:text-gray-200 text-sm">Menghubungkan ke Gemini SecOps Auditor...</h5>
            <p className="text-xs text-gray-400 max-w-xs leading-relaxed">
              Mengevaluasi parameter kontrol, kepatuhan OWASP Top 10, kueri database SQL, dan sanitasi variable JavaScript. Mohon tunggu sejenak...
            </p>
          </div>
        )}

        {error && (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-rose-500 space-y-2">
            <AlertTriangle className="w-12 h-12" />
            <h5 className="font-bold text-sm">Gagal Melakukan Audit Kode</h5>
            <p className="text-xs opacity-80 max-w-xs leading-relaxed">{error}</p>
          </div>
        )}

        {!isLoading && !error && !auditResult && (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-gray-400 space-y-3">
            <Terminal className="w-12 h-12 text-gray-300 dark:text-gray-700" />
            <h5 className="font-bold text-gray-800 dark:text-gray-200 text-sm">Menunggu Unggahan Kode</h5>
            <p className="text-xs leading-relaxed max-w-xs">
              Hasil laporan audit akan ditampilkan secara mendalam di panel ini setelah Anda mengirimkan kodenya.
            </p>
          </div>
        )}

        {!isLoading && !error && auditResult && (
          <div className="flex-1 overflow-y-auto max-h-[500px] prose dark:prose-invert prose-xs p-2 space-y-4">
            <div className="markdown-body text-xs leading-relaxed text-gray-700 dark:text-gray-300">
              <ReactMarkdown>{auditResult}</ReactMarkdown>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
