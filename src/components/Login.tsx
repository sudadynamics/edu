import React, { useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { GraduationCap, ShieldAlert, Key, UserCheck, Sparkles, ArrowLeft, ArrowRight, Eye, EyeOff } from "lucide-react";
import { db } from "../firebase";
import { User, UserRole } from "../types";

interface LoginProps {
  onLoginSuccess: (user: User) => void;
  onBackToLanding: () => void;
}

// Demo credentials shown on the login screen. Passwords are never fetched
// from Firestore here; they're only used to prefill the form so the user
// can review them before submitting like a normal login attempt.
const DEMO_ACCOUNTS: Record<UserRole, { username: string; password: string }> = {
  sistem_admin: { username: "admin", password: "123" },
  mudur: { username: "mudur", password: "123" },
  ogretmen: { username: "ogretmen", password: "123" },
  veli: { username: "veli", password: "123" }
};

export default function Login({ onLoginSuccess, onBackToLanding }: LoginProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedUsername = username.trim().toLowerCase();
    if (!trimmedUsername || !password.trim()) {
      setError("Lütfen kullanıcı adı ve şifrenizi giriniz.");
      return;
    }

    setChecking(true);
    try {
      // Users are stored with their username as the document ID (see seed.ts),
      // so we fetch only the single matching document instead of downloading
      // every user (and every password) in the system.
      const userSnap = await getDoc(doc(db, "users", trimmedUsername));

      if (userSnap.exists()) {
        const data = userSnap.data() as User;
        if (data.password === password) {
          const foundUser: User = { id: userSnap.id, ...data };
          setSuccessMsg(`Giriş Başarılı! Hoş geldiniz, ${foundUser.name}.`);
          setTimeout(() => {
            onLoginSuccess(foundUser);
          }, 800);
          return;
        }
      }

      setError("Kullanıcı adı veya şifre hatalı. Lütfen demo hesapları deneyin.");
    } catch (err) {
      console.error("Login error:", err);
      setError("Giriş sırasında bir bağlantı hatası oluştu. Lütfen tekrar deneyin.");
    } finally {
      setChecking(false);
    }
  };

  const selectDemoAccount = (role: UserRole) => {
    setError(null);
    const demo = DEMO_ACCOUNTS[role];
    setUsername(demo.username);
    setPassword(demo.password);
    setSuccessMsg(`${demo.username} hesabı dolduruldu, "Giriş Yap" ile devam edin.`);
    setTimeout(() => setSuccessMsg(null), 2500);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans" id="login-container">
      <div className="max-w-md w-full mx-auto px-4">
        {/* Back Button */}
        <button
          onClick={onBackToLanding}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900 mb-6 transition-colors cursor-pointer group"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          Ana Sayfaya Dön
        </button>

        {/* Brand Header */}
        <div className="text-center mb-8" id="login-brand-header">
          <div className="mx-auto w-16 h-16 bg-emerald-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-600/10 mb-4">
            <GraduationCap className="w-10 h-10" />
          </div>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Portala Giriş Yapın</h2>
          <p className="mt-2 text-sm text-slate-600">Premium Yönetim ve Rol Tabanlı Yetkilendirme Paneli</p>
        </div>

        {/* Login Card */}
        <div className="bg-white border border-slate-200/80 p-6 sm:p-8 rounded-3xl shadow-xl space-y-6">
          <form className="space-y-5" onSubmit={handleLoginSubmit} id="login-form">
            {error && (
              <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl text-sm flex items-start gap-2.5">
                <ShieldAlert className="w-5 h-5 shrink-0 text-rose-600 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {successMsg && (
              <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-sm flex items-start gap-2.5">
                <Sparkles className="w-5 h-5 shrink-0 text-emerald-600 mt-0.5" />
                <span>{successMsg}</span>
              </div>
            )}

            <div className="space-y-1">
              <label htmlFor="username-input" className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Kullanıcı Adı
              </label>
              <div className="relative">
                <input
                  id="username-input"
                  name="username"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Demo için 'mudur' veya 'ogretmen'"
                  className="w-full bg-slate-50 border border-slate-200 hover:border-slate-300 focus:border-emerald-500 focus:bg-white rounded-xl px-4 py-3 text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="password-input" className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Şifre
              </label>
              <div className="relative">
                <input
                  id="password-input"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Şifreniz"
                  className="w-full bg-slate-50 border border-slate-200 hover:border-slate-300 focus:border-emerald-500 focus:bg-white rounded-xl pl-4 pr-10 py-3 text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3.5 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              id="login-submit-btn"
              type="submit"
              disabled={checking}
              className="w-full bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-semibold py-3 px-4 rounded-xl shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              {checking ? "Kontrol Ediliyor..." : "Giriş Yap"}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Selector */}
          <div className="border-t border-slate-100 pt-6" id="demo-selector-section">
            <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-3 flex items-center gap-1.5 justify-center">
              <Sparkles className="w-4 h-4 text-amber-500" />
              Demo Hesaplarla Hızlı Giriş Yapın
            </h4>
            
            <div className="grid grid-cols-2 gap-2.5">
              <button
                id="demo-btn-admin"
                onClick={() => selectDemoAccount("sistem_admin")}
                className="p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200/60 rounded-xl text-left transition-all cursor-pointer hover:scale-[1.01]"
              >
                <p className="text-xs font-bold text-slate-800">Sistem Admin</p>
                <p className="text-[10px] text-slate-500">username: <b className="text-slate-700">admin</b></p>
                <p className="text-[10px] text-slate-500">password: <b className="text-slate-700">123</b></p>
              </button>

              <button
                id="demo-btn-mudur"
                onClick={() => selectDemoAccount("mudur")}
                className="p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200/60 rounded-xl text-left transition-all cursor-pointer hover:scale-[1.01]"
              >
                <p className="text-xs font-bold text-emerald-800">Okul Müdürü</p>
                <p className="text-[10px] text-slate-500">username: <b className="text-slate-700">mudur</b></p>
                <p className="text-[10px] text-slate-500">password: <b className="text-slate-700">123</b></p>
              </button>

              <button
                id="demo-btn-ogretmen"
                onClick={() => selectDemoAccount("ogretmen")}
                className="p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200/60 rounded-xl text-left transition-all cursor-pointer hover:scale-[1.01]"
              >
                <p className="text-xs font-bold text-indigo-800">Öğretmen</p>
                <p className="text-[10px] text-slate-500">username: <b className="text-slate-700">ogretmen</b></p>
                <p className="text-[10px] text-slate-500">password: <b className="text-slate-700">123</b></p>
              </button>

              <button
                id="demo-btn-veli"
                onClick={() => selectDemoAccount("veli")}
                className="p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200/60 rounded-xl text-left transition-all cursor-pointer hover:scale-[1.01]"
              >
                <p className="text-xs font-bold text-amber-800">Veli</p>
                <p className="text-[10px] text-slate-500">username: <b className="text-slate-700">veli</b></p>
                <p className="text-[10px] text-slate-500">password: <b className="text-slate-700">123</b></p>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
