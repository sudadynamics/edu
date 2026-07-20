import React from "react";
import { School, Award, Users, BookOpen, GraduationCap, ChevronRight, LogIn, Sparkles } from "lucide-react";
import { PortalContent } from "../types";

interface LandingPageProps {
  portalContent: PortalContent[];
  onLoginClick: () => void;
}

export default function LandingPage({ portalContent, onLoginClick }: LandingPageProps) {
  const getVal = (key: string, fallback: string) => {
    const item = portalContent.find(c => c.key === key);
    return item ? item.value : fallback;
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans" id="landing-page-root">
      {/* Navbar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm" id="landing-navbar">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-600 text-white rounded-xl shadow-md">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <span className="font-bold text-xl tracking-tight text-slate-900 block leading-tight">PREMİUM</span>
              <span className="text-xs font-semibold text-emerald-600 tracking-widest block uppercase -mt-0.5">Eğitim Portalı</span>
            </div>
          </div>
          
          <button
            id="nav-login-btn"
            onClick={onLoginClick}
            className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-all shadow-md cursor-pointer hover:scale-105 active:scale-95"
          >
            <LogIn className="w-4 h-4" />
            Portala Giriş Yap
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-16 lg:py-24 bg-gradient-to-b from-white to-slate-50 border-b border-slate-100" id="landing-hero">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="lg:grid lg:grid-cols-12 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200/60 px-3 py-1.5 rounded-full text-emerald-700 text-xs font-semibold shadow-sm animate-pulse">
                <Sparkles className="w-3.5 h-3.5" />
                Yapay Zeka Destekli Analiz Modülü Aktif
              </div>
              
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-tight">
                {getVal("hero_title", "Eğitimde Premium Yönetim ve Yapay Zeka Dönemi")}
              </h1>
              
              <p className="text-lg text-slate-600 max-w-2xl mx-auto lg:mx-0">
                {getVal("hero_subtitle", "Özel okullar, kurslar ve dershaneler için geliştirilmiş; müdür, öğretmen ve velileri buluşturan yapay zeka destekli yeni nesil portal.")}
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-4">
                <button
                  id="hero-primary-btn"
                  onClick={onLoginClick}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-6 py-3.5 rounded-2xl shadow-lg shadow-emerald-600/20 transition-all cursor-pointer hover:scale-[1.02]"
                >
                  Yönetim Sistemini Keşfet
                  <ChevronRight className="w-5 h-5" />
                </button>
                <a
                  href="#features"
                  className="text-sm font-semibold text-slate-600 hover:text-slate-900 px-4 py-2 transition-colors"
                >
                  Daha Fazla Bilgi Edinin
                </a>
              </div>
            </div>

            {/* Dynamic Card Dashboard Mockup */}
            <div className="lg:col-span-5 mt-12 lg:mt-0" id="hero-preview-cards">
              <div className="bg-white border border-slate-200/80 p-6 rounded-3xl shadow-xl relative space-y-6">
                <div className="absolute -top-4 -right-4 bg-amber-500 text-white p-2.5 rounded-2xl shadow-lg rotate-12">
                  <Award className="w-6 h-6" />
                </div>
                
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
                  <School className="text-emerald-600 w-5 h-5" />
                  Premium Aktif Kurumlar
                </h3>

                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-100 rounded-2xl">
                    <div className="flex items-center gap-3">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                      <div>
                        <p className="font-semibold text-sm text-slate-800">Atatürk Anadolu Lisesi</p>
                        <p className="text-xs text-slate-500">Özel Lise • İstanbul</p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">Aktif</span>
                  </div>
                  <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-100 rounded-2xl">
                    <div className="flex items-center gap-3">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                      <div>
                        <p className="font-semibold text-sm text-slate-800">Bilim Kurs Merkezi</p>
                        <p className="text-xs text-slate-500">Özel Kurs • Ankara</p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">Aktif</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-2 text-center">
                  <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl">
                    <p className="text-xs text-slate-500 font-medium">Toplam Veli</p>
                    <p className="text-lg font-bold text-slate-900">450+</p>
                  </div>
                  <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl">
                    <p className="text-xs text-slate-500 font-medium">Öğretmen</p>
                    <p className="text-lg font-bold text-slate-900">32+</p>
                  </div>
                  <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl">
                    <p className="text-xs text-slate-500 font-medium">AI Analiz</p>
                    <p className="text-lg font-bold text-emerald-600">%99</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Announcement banner */}
      <section className="bg-emerald-50 border-y border-emerald-100 py-4 text-center px-4" id="landing-announcement">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-2">
          <span className="bg-emerald-600 text-white text-xs uppercase px-2 py-0.5 rounded font-bold tracking-wider">
            {getVal("announcement_title", "DUYURU")}
          </span>
          <p className="text-sm font-semibold text-emerald-800">
            {getVal("announcement_text", "Yeni Eğitim Dönemi Erken Kayıt Avantajları Başladı! Kurumlarımızdan teklif alın.")}
          </p>
        </div>
      </section>

      {/* Capabilities Section */}
      <section className="py-16 bg-white" id="features">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Tek Çatı Altında Kusursuz Uyum</h2>
            <p className="text-slate-600">Her paydaşın ihtiyacına özel olarak tasarlanmış kullanıcı arayüzleri ve yapay zeka entegrasyonu.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Director Feature */}
            <div className="p-8 bg-slate-50 border border-slate-100 rounded-3xl space-y-4 shadow-sm hover:shadow-md transition-all">
              <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center shadow-inner">
                <School className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">Yönetici Kontrol Paneli</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Kurum genelindeki bütçeyi, devamsızlık durumlarını ve haftalık ders programlarının verimliliğini gerçek zamanlı olarak izleyin. Yapay zeka ile bütçe tasarruf analizi yapın.
              </p>
            </div>

            {/* Teacher Feature */}
            <div className="p-8 bg-slate-50 border border-slate-100 rounded-3xl space-y-4 shadow-sm hover:shadow-md transition-all">
              <div className="w-12 h-12 bg-indigo-100 text-indigo-700 rounded-2xl flex items-center justify-center shadow-inner">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">Öğretmen Asistanı</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Saniyeler içinde dijital yoklama alın, sınav notlarını girin, ödev tanımlayın ve zengin yapay zeka destekli soru bankası modülü ile özelleştirilmiş testler hazırlayın.
              </p>
            </div>

            {/* Parent Feature */}
            <div className="p-8 bg-slate-50 border border-slate-100 rounded-3xl space-y-4 shadow-sm hover:shadow-md transition-all">
              <div className="w-12 h-12 bg-amber-100 text-amber-700 rounded-2xl flex items-center justify-center shadow-inner">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">Veli Bilgilendirme Portalı</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Öğrencinin devamsızlığını günü gününe takip edin, öğretmen geri bildirimlerini okuyun, anında randevu alın ve güvenli ödeme ekranından taksitlerinizi ödeyin.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12 mt-auto border-t border-slate-800" id="landing-footer">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <div className="flex items-center justify-center gap-2">
            <GraduationCap className="w-6 h-6 text-emerald-500" />
            <span className="font-bold text-lg text-white tracking-wider">PREMİUM EĞİTİM</span>
          </div>
          <p className="text-sm">
            {getVal("footer_text", "© 2026 Premium Eğitim Yönetim Portalı. Tüm hakları saklıdır.")}
          </p>
        </div>
      </footer>
    </div>
  );
}
