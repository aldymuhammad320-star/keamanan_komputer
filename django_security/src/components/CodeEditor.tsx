import React, { useState } from "react";
import { FileCode, Shield, ShieldAlert, CheckCircle2, XCircle, Info, Settings, Code, FileText, ToggleLeft, ToggleRight } from "lucide-react";
import { SecuritySettings, FilesState } from "../types";

interface CodeEditorProps {
  settings: SecuritySettings;
  setSettings: React.Dispatch<React.SetStateAction<SecuritySettings>>;
  filesState: FilesState;
  setFilesState: React.Dispatch<React.SetStateAction<FilesState>>;
}

type FileKey = "settings" | "models" | "forms" | "views" | "urls" | "templates";

export default function CodeEditor({ settings, setSettings, filesState, setFilesState }: CodeEditorProps) {
  const [activeFile, setActiveFile] = useState<FileKey>("settings");

  // Helper toggle functions
  const toggleSetting = (key: keyof SecuritySettings) => {
    setSettings((prev) => {
      if (key === "xFrameOptions") {
        return { ...prev, xFrameOptions: prev.xFrameOptions === "ALLOW" ? "DENY" : "ALLOW" };
      }
      return { ...prev, [key]: !prev[key] } as SecuritySettings;
    });
  };

  const toggleFileState = (key: keyof FilesState) => {
    setFilesState((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Generate python code strings based on active toggles
  const getSettingsCode = () => {
    return `# myproject/settings.py
import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

# ==============================================================================
# SECURITY WARNING: keep the secret key used in production secret!
# ==============================================================================
${settings.secretKeySafe ? "SECRET_KEY = os.environ.get('DJANGO_SECRET_KEY', 'django-insecure-prod-key-safe-1234')" : "SECRET_KEY = 'django-insecure-32!k3hj1@_#_direct-hardcoded-secret-key'"}

# ==============================================================================
# SECURITY WARNING: don't run with debug turned on in production!
# ==============================================================================
${settings.debug ? "DEBUG = True  # <--- SANGAT RENTAN! Membocorkan data debug" : "DEBUG = False  # <--- AMAN untuk lingkungan produksi"}

${settings.allowedHostsEmpty ? "ALLOWED_HOSTS = ['*']  # <--- RENTAN! Mengizinkan Host header apa saja" : "ALLOWED_HOSTS = ['aman-security.com', 'www.aman-security.com']  # <--- AMAN! Membatasi host domain"}

INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'myapp',
]

MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',  # Mengatur X-Frame-Options, SSL, dll.
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',  # <--- Proteksi CSRF Django
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware', # <--- Proteksi Clickjacking
]

# ==============================================================================
# CONFIGURASI KEAMANAN TAMBAHAN (SSL & COOKIES)
# ==============================================================================
${settings.secureSslRedirect ? "SECURE_SSL_REDIRECT = True  # Memaksa HTTP dialihkan ke HTTPS" : "SECURE_SSL_REDIRECT = False  # RENTAN: Mengizinkan komunikasi HTTP tanpa enkripsi"}
${settings.csrfCookieSecure ? "CSRF_COOKIE_SECURE = True  # Cookie CSRF hanya dikirim via HTTPS" : "CSRF_COOKIE_SECURE = False  # RENTAN: Cookie CSRF bisa disadap"}
${settings.sessionCookieSecure ? "SESSION_COOKIE_SECURE = True  # Cookie Sesi hanya dikirim via HTTPS" : "SESSION_COOKIE_SECURE = False  # RENTAN: Cookie Sesi rentan pencurian"}
SESSION_COOKIE_HTTPONLY = True  # Mencegah akses cookie via JavaScript (XSS)

${settings.xFrameOptions === "ALLOW" ? "X_FRAME_OPTIONS = 'ALLOW'  # RENTAN: Mengizinkan clickjacking via iframe" : "X_FRAME_OPTIONS = 'DENY'  # AMAN: Melarang rendering dalam iframe"}
`;
  };

  const getModelsCode = () => {
    if (filesState.modelsSecure) {
      return `# myapp/models.py
from django.db import models

class UserProfile(models.Model):
    username = models.CharField(max_length=150, unique=True)
    email = models.EmailField(unique=True)
    bio = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.username

# Pencarian aman menggunakan ORM Django (Parameterized Query secara bawaan)
def search_users_safe(search_term):
    # Django secara otomatis menggunakan prepared statement untuk parameter filter.
    # Penyerang TIDAK BISA menyuntikkan perintah SQL jahat.
    return UserProfile.objects.filter(username__icontains=search_term)
`;
    } else {
      return `# myapp/models.py
from django.db import models
from django.db import connection

class UserProfile(models.Model):
    username = models.CharField(max_length=150, unique=True)
    email = models.EmailField(unique=True)
    bio = models.TextField(blank=True)

# !!! SANGAT RENTAN TERHADAP SQL INJECTION !!!
def search_users_unsafe(search_term):
    # Menggunakan f-string langsung ke dalam query SQL mentah.
    # Ini adalah anti-pattern keamanan komputer yang fatal!
    query = f"SELECT * FROM myapp_userprofile WHERE username LIKE '%{search_term}%'"
    
    with connection.cursor() as cursor:
        cursor.execute(query) # <--- JALUR SQL INJECTION TERBUKA LEBAR
        return cursor.fetchall()
`;
    }
  };

  const getFormsCode = () => {
    if (filesState.formsSecure) {
      return `# myapp/forms.py
from django import forms

class SecureUserRegistrationForm(forms.Form):
    # Menggunakan kelas Form Django otomatis menyertakan validasi tipe data,
    # penanganan spasi kosong, sanitasi email, dan panjang karakter maksimum.
    username = forms.CharField(max_length=150, min_length=4, label="Username")
    email = forms.EmailField(label="Email")
    password = forms.CharField(widget=forms.PasswordInput(), min_length=8, label="Password")

    def clean_username(self):
        username = self.cleaned_data.get("username")
        # Logika validasi kustom: mencegah karakter non-alphanumeric berbahaya
        if not username.isalnum():
            raise forms.ValidationError("Username hanya boleh berisi huruf dan angka.")
        return username
`;
    } else {
      return `# myapp/forms.py
# !!! RENTAN: Memproses Data POST Mentah Tanpa Validasi Form Django !!!

def register_user_unsafe(request):
    # Membaca variabel langsung dari request.POST tanpa validasi skema,
    # tanpa pembersihan karakter berbahaya (XSS), dan tanpa proteksi CSRF.
    username = request.POST.get('username')
    email = request.POST.get('email')
    password = request.POST.get('password')
    
    # Tidak ada pengecekan panjang sandi, tipe email, ataupun sanitasi karakter.
    # Data disimpan langsung apa adanya. Kerentanan SQLi & XSS dapat terjadi.
    return {"username": username, "email": email}
`;
    }
  };

  const getViewsCode = () => {
    return `# myapp/views.py
from django.shortcuts import render, redirect
from django.contrib.auth import authenticate, login
${filesState.formsSecure ? "from .forms import SecureUserRegistrationForm" : ""}
${filesState.modelsSecure ? "from .models import search_users_safe" : "from .models import search_users_unsafe"}

def dashboard_view(request):
    # Django secara bawaan memproteksi halaman dari CSRF
    # jika middleware CsrfViewMiddleware aktif di settings.py
    if not request.user.is_authenticated:
        return redirect('login')
        
    search_query = request.GET.get('q', '')
    if search_query:
        ${filesState.modelsSecure ? "results = search_users_safe(search_query)" : "results = search_users_unsafe(search_query)"}
    else:
        results = []
        
    return render(request, 'dashboard.html', {
        'results': results,
        'query': search_query,
        'user_profile': request.user
    })
`;
  };

  const getUrlsCode = () => {
    return `# myproject/urls.py
from django.contrib import admin
from django.urls import path
from myapp import views

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', views.dashboard_view, name='dashboard'),
    # Django mencocokkan URL dengan regex/pola tertentu secara kaku.
    # Ini melindungi aplikasi dari upaya manipulasi path URL yang aneh.
]
`;
  };

  const getTemplatesCode = () => {
    if (filesState.templatesSecure) {
      return `<!-- templates/dashboard.html -->
{% extends "base.html" %}

{% block content %}
<h2>Selamat Datang, {{ user_profile.username }}</h2>

<!-- Formulir Pencarian dengan Proteksi CSRF -->
<form method="GET" action="">
    <input type="text" name="q" value="{{ query }}" placeholder="Cari pengguna...">
    <button type="submit">Cari</button>
</form>

<div class="search-results">
    <h3>Hasil Pencarian:</h3>
    <ul>
    {% for user in results %}
        <!-- AMAN: Secara default Django melakukan auto-escaping terhadap HTML tags.
             Karakter <, >, &, ", ' diubah menjadi entitas HTML aman, mencegah Stored XSS. -->
        <li>{{ user.username }} - {{ user.bio }}</li>
    {% empty %}
        <li>Tidak ada hasil.</li>
    {% endfor %}
    </ul>
</div>
{% endblock %}
`;
    } else {
      return `<!-- templates/dashboard.html -->
{% extends "base.html" %}

{% block content %}
<h2>Selamat Datang, {{ user_profile.username }}</h2>

<!-- !!! RENTAN TERHADAP CLICKJACKING & XSS !!! -->
<form method="GET" action="">
    <input type="text" name="q" value="{{ query }}">
    <button type="submit">Cari</button>
</form>

<div class="search-results">
    <h3>Hasil Pencarian:</h3>
    <ul>
    {% for user in results %}
        <!-- !!! SANGAT RENTAN XSS !!!
             Penggunaan filter '|safe' mematikan fitur auto-escaping Django.
             Jika 'user.bio' berisi tag <script>, browser akan mengeksekusinya langsung! -->
        <li>{{ user.username }} - {{ user.bio|safe }}</li>
    {% empty %}
        <li>Tidak ada hasil.</li>
    {% endfor %}
    </ul>
</div>
{% endblock %}
`;
    }
  };

  const getActiveCode = () => {
    switch (activeFile) {
      case "settings": return getSettingsCode();
      case "models": return getModelsCode();
      case "forms": return getFormsCode();
      case "views": return getViewsCode();
      case "urls": return getUrlsCode();
      case "templates": return getTemplatesCode();
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Interactive Controls panel (Left column) */}
      <div className="lg:col-span-4 space-y-6">
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-5 rounded-2xl shadow-sm">
          <h3 className="font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center gap-2">
            <Settings className="w-5 h-5 text-sky-500" />
            Konfigurator Keamanan
          </h3>
          <p className="text-xs text-gray-500 mb-5 leading-relaxed">
            Aktifkan atau matikan sakelar di bawah untuk mengubah parameter konfigurasi sistem Django Anda secara interaktif dan lihat perubahannya pada file kode di sebelah kanan.
          </p>

          {/* Settings.py parameters toggles */}
          <div className="space-y-4">
            <div className="border-b border-gray-100 dark:border-gray-800 pb-3">
              <span className="text-xs font-bold text-indigo-500 uppercase tracking-wider block mb-3">Global (settings.py)</span>
              
              <div className="space-y-3">
                {/* Debug Mode Toggle */}
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block">DEBUG Mode (False)</label>
                    <span className="text-[10px] text-gray-400">Nonaktifkan untuk production</span>
                  </div>
                  <button 
                    id="toggle-debug"
                    onClick={() => toggleSetting("debug")}
                    className="cursor-pointer text-gray-400 hover:text-sky-500 transition"
                  >
                    {settings.debug ? (
                      <ToggleRight className="w-10 h-10 text-rose-500" />
                    ) : (
                      <ToggleLeft className="w-10 h-10 text-emerald-500" />
                    )}
                  </button>
                </div>

                {/* Allowed Hosts Toggle */}
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block">Strict Hosts Only</label>
                    <span className="text-[10px] text-gray-400">Batasi domain ALLOWED_HOSTS</span>
                  </div>
                  <button 
                    id="toggle-allowed-hosts"
                    onClick={() => toggleSetting("allowedHostsEmpty")}
                    className="cursor-pointer text-gray-400 hover:text-sky-500 transition"
                  >
                    {settings.allowedHostsEmpty ? (
                      <ToggleRight className="w-10 h-10 text-rose-500" />
                    ) : (
                      <ToggleLeft className="w-10 h-10 text-emerald-500" />
                    )}
                  </button>
                </div>

                {/* SSL Redirect Toggle */}
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block">HTTPS Enforce (SSL Redirect)</label>
                    <span className="text-[10px] text-gray-400">Paksa semua request via HTTPS</span>
                  </div>
                  <button 
                    id="toggle-ssl-redirect"
                    onClick={() => toggleSetting("secureSslRedirect")}
                    className="cursor-pointer text-gray-400 hover:text-sky-500 transition"
                  >
                    {settings.secureSslRedirect ? (
                      <ToggleLeft className="w-10 h-10 text-emerald-500" />
                    ) : (
                      <ToggleRight className="w-10 h-10 text-rose-500" />
                    )}
                  </button>
                </div>

                {/* Session & CSRF Cookies secure toggles */}
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block">Cookies Secure Flags</label>
                    <span className="text-[10px] text-gray-400">Hanya kirim cookie lewat SSL</span>
                  </div>
                  <button 
                    id="toggle-cookies-secure"
                    onClick={() => {
                      setSettings(prev => ({
                        ...prev,
                        csrfCookieSecure: !prev.csrfCookieSecure,
                        sessionCookieSecure: !prev.sessionCookieSecure
                      }));
                    }}
                    className="cursor-pointer text-gray-400 hover:text-sky-500 transition"
                  >
                    {settings.csrfCookieSecure && settings.sessionCookieSecure ? (
                      <ToggleLeft className="w-10 h-10 text-emerald-500" />
                    ) : (
                      <ToggleRight className="w-10 h-10 text-rose-500" />
                    )}
                  </button>
                </div>

                {/* Clickjacking Frame Options */}
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block">Clickjacking Shield</label>
                    <span className="text-[10px] text-gray-400">Setel X-Frame-Options ke DENY</span>
                  </div>
                  <button 
                    id="toggle-frame-options"
                    onClick={() => toggleSetting("xFrameOptions")}
                    className="cursor-pointer text-gray-400 hover:text-sky-500 transition"
                  >
                    {settings.xFrameOptions !== "ALLOW" ? (
                      <ToggleLeft className="w-10 h-10 text-emerald-500" />
                    ) : (
                      <ToggleRight className="w-10 h-10 text-rose-500" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Code level toggles */}
            <div>
              <span className="text-xs font-bold text-sky-500 uppercase tracking-wider block mb-3">Model & Validasi Kode</span>
              
              <div className="space-y-4">
                {/* Database query protection */}
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block">Database Query (ORM)</label>
                    <span className="text-[10px] text-gray-400">Gunakan parameterized ORM</span>
                  </div>
                  <button 
                    id="toggle-models-secure"
                    onClick={() => toggleFileState("modelsSecure")}
                    className="cursor-pointer text-gray-400 hover:text-sky-500 transition"
                  >
                    {filesState.modelsSecure ? (
                      <ToggleLeft className="w-10 h-10 text-emerald-500" />
                    ) : (
                      <ToggleRight className="w-10 h-10 text-rose-500" />
                    )}
                  </button>
                </div>

                {/* Form validations and CSRF */}
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block">Form Validation & CSRF</label>
                    <span className="text-[10px] text-gray-400">Gunakan Django Forms API</span>
                  </div>
                  <button 
                    id="toggle-forms-secure"
                    onClick={() => toggleFileState("formsSecure")}
                    className="cursor-pointer text-gray-400 hover:text-sky-500 transition"
                  >
                    {filesState.formsSecure ? (
                      <ToggleLeft className="w-10 h-10 text-emerald-500" />
                    ) : (
                      <ToggleRight className="w-10 h-10 text-rose-500" />
                    )}
                  </button>
                </div>

                {/* XSS template auto-escaping */}
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block">Auto-Escape Templates</label>
                    <span className="text-[10px] text-gray-400">Hindari tag berbahaya |safe</span>
                  </div>
                  <button 
                    id="toggle-templates-secure"
                    onClick={() => toggleFileState("templatesSecure")}
                    className="cursor-pointer text-gray-400 hover:text-sky-500 transition"
                  >
                    {filesState.templatesSecure ? (
                      <ToggleLeft className="w-10 h-10 text-emerald-500" />
                    ) : (
                      <ToggleRight className="w-10 h-10 text-rose-500" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic file audit quick advice card */}
        <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 dark:from-indigo-950/20 dark:to-indigo-900/10 border border-indigo-200/50 dark:border-indigo-800/30 p-5 rounded-2xl">
          <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-400 font-bold mb-2 text-xs">
            <Info className="w-4 h-4" />
            <span>EDU-TIP KEAMANAN JALUR DATA</span>
          </div>
          <p className="text-xs text-indigo-900/80 dark:text-gray-300 leading-relaxed">
            {activeFile === "settings" && "SECRET_KEY bertindak sebagai salt kriptografis untuk hash sandi, token reset password, dan tanda tangan digital cookie. Jangan pernah membocorkannya ke VCS!"}
            {activeFile === "models" && "Django ORM secara otomatis menggunakan parameterized query untuk menangkal serangan SQL Injection (SQLi). Jangan pernah membuat string SQL mentah secara f-string!"}
            {activeFile === "forms" && "CSRF token mencegah ancaman Cross-Site Request Forgery dengan memvalidasi kunci kriptografis sekali-pakai pada request POST."}
            {activeFile === "templates" && "Django secara default melakukan auto-escaping HTML. Penggunaan filter `|safe` yang serampangan sering kali membuka celah Cross-Site Scripting (XSS)."}
            {activeFile === "views" && "Views harus memverifikasi hak akses pengguna menggunakan decorator `@login_required` atau class-based Mixins."}
            {activeFile === "urls" && "Django Router memetakan request URL ke kode view secara deterministik untuk meredam risiko directory traversal attacks."}
          </p>
        </div>
      </div>

      {/* Code Editor Screen (Right column) */}
      <div className="lg:col-span-8 flex flex-col bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden min-h-[580px]">
        {/* Code tabs */}
        <div className="bg-slate-950 border-b border-slate-800 flex overflow-x-auto">
          {[
            { key: "settings", label: "settings.py" },
            { key: "models", label: "models.py" },
            { key: "forms", label: "forms.py" },
            { key: "views", label: "views.py" },
            { key: "urls", label: "urls.py" },
            { key: "templates", label: "templates/dashboard.html" },
          ].map((tab) => (
            <button
              key={tab.key}
              id={`tab-code-${tab.key}`}
              onClick={() => setActiveFile(tab.key as FileKey)}
              className={`px-4 py-3.5 border-r border-slate-800 font-mono text-xs flex items-center gap-1.5 shrink-0 transition-all cursor-pointer ${
                activeFile === tab.key
                  ? "bg-slate-900 text-sky-400 border-b-2 border-b-sky-500 font-semibold"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/50"
              }`}
            >
              {tab.key === "templates" ? (
                <FileText className="w-3.5 h-3.5" />
              ) : (
                <FileCode className="w-3.5 h-3.5" />
              )}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Active state indicator */}
        <div className="bg-slate-950/40 border-b border-slate-800 px-5 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-mono text-slate-500">
            <span>Status File Saat Ini:</span>
            {activeFile === "settings" && (
              !settings.debug && !settings.allowedHostsEmpty && settings.secureSslRedirect ? (
                <span className="text-emerald-500 flex items-center gap-1 font-semibold"><Shield className="w-3.5 h-3.5" /> AMAN (Optimal)</span>
              ) : (
                <span className="text-rose-400 flex items-center gap-1 font-semibold animate-pulse"><ShieldAlert className="w-3.5 h-3.5" /> TERDAPAT CELAH MISKONFIGURASI</span>
              )
            )}
            {activeFile === "models" && (
              filesState.modelsSecure ? (
                <span className="text-emerald-500 flex items-center gap-1 font-semibold"><Shield className="w-3.5 h-3.5" /> BEBAS SQL INJECTION</span>
              ) : (
                <span className="text-rose-400 flex items-center gap-1 font-semibold animate-pulse"><ShieldAlert className="w-3.5 h-3.5" /> RAW SQL INJECTION RISK</span>
              )
            )}
            {activeFile === "forms" && (
              filesState.formsSecure ? (
                <span className="text-emerald-500 flex items-center gap-1 font-semibold"><Shield className="w-3.5 h-3.5" /> CSRF & VALIDASI AMAN</span>
              ) : (
                <span className="text-rose-400 flex items-center gap-1 font-semibold animate-pulse"><ShieldAlert className="w-3.5 h-3.5" /> TANPA FILTER CSRF & VALIDASI</span>
              )
            )}
            {activeFile === "templates" && (
              filesState.templatesSecure ? (
                <span className="text-emerald-500 flex items-center gap-1 font-semibold"><Shield className="w-3.5 h-3.5" /> AUTO-ESCAPE AKTIF</span>
              ) : (
                <span className="text-rose-400 flex items-center gap-1 font-semibold animate-pulse"><ShieldAlert className="w-3.5 h-3.5" /> RENTAN STORED XSS (|safe)</span>
              )
            )}
            {activeFile === "views" && (
              <span className="text-slate-400 flex items-center gap-1 font-semibold"><Code className="w-3.5 h-3.5" /> PENANGANAN KODE AKTIF</span>
            )}
            {activeFile === "urls" && (
              <span className="text-emerald-500 flex items-center gap-1 font-semibold"><CheckCircle2 className="w-3.5 h-3.5" /> POLA URL AMAN</span>
            )}
          </div>
          <span className="text-[10px] bg-slate-800 text-slate-300 font-mono px-2 py-0.5 rounded uppercase">PYTHON / DJANGO</span>
        </div>

        {/* Code Content Window */}
        <div className="flex-1 p-5 overflow-auto font-mono text-xs text-slate-300 leading-relaxed bg-slate-900 select-all">
          <pre className="whitespace-pre">{getActiveCode()}</pre>
        </div>

        {/* Code editor footer bar */}
        <div className="bg-slate-950 border-t border-slate-800 px-5 py-3 flex items-center justify-between text-[11px] text-slate-500">
          <span>Tekan sakelar di sebelah kiri untuk melihat modifikasi kode secara instan.</span>
          <span>UTF-8 | LF</span>
        </div>
      </div>
    </div>
  );
}
