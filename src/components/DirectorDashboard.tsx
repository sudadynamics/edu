import React, { useState } from "react";
import { School, TrendingUp, TrendingDown, DollarSign, Calendar, AlertTriangle, LogOut, Check, Plus, BrainCircuit, Activity, BookOpen, Users, Sparkles } from "lucide-react";
import { User, Institution, Ledger, Schedule, Absenteeism } from "../types";

interface DirectorDashboardProps {
  user: User;
  institutions: Institution[];
  ledger: Ledger[];
  schedules: Schedule[];
  absenteeism: Absenteeism[];
  onLogout: () => void;
  onAddLedgerItem: (item: Ledger) => void;
}

export default function DirectorDashboard({
  user,
  institutions,
  ledger,
  schedules,
  absenteeism,
  onLogout,
  onAddLedgerItem
}: DirectorDashboardProps) {
  const [activeTab, setActiveTab] = useState<"finance" | "absenteeism" | "efficiency">("finance");
  
  // Find current director's institution
  const currentInstId = user.institutionId || "inst-1";
  const currentInst = institutions.find(i => i.id === currentInstId) || {
    id: currentInstId,
    name: "Özel Eğitim Kurumu",
    type: "Okul",
    city: "İstanbul",
    studentCount: 150,
    teacherCount: 15,
    revenue: 500000,
    expense: 300000,
    isActive: true
  };

  // Ledger state for adding items
  const [ledgerType, setLedgerType] = useState<"revenue" | "expense">("revenue");
  const [ledgerCategory, setLedgerCategory] = useState("Öğrenci Taksidi");
  const [ledgerAmount, setLedgerAmount] = useState("");
  const [ledgerDesc, setLedgerDesc] = useState("");
  const [ledgerDate, setLedgerDate] = useState(new Date().toISOString().split('T')[0]);
  const [ledgerSuccess, setLedgerSuccess] = useState(false);

  // AI analysis state
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<string | null>(null);

  // Compute stats
  const instLedgers = ledger.filter(l => l.institutionId === currentInstId);
  const totalInflow = instLedgers.filter(l => l.type === "revenue").reduce((sum, l) => sum + l.amount, 0);
  const totalOutflow = instLedgers.filter(l => l.type === "expense").reduce((sum, l) => sum + l.amount, 0);
  const balance = totalInflow - totalOutflow;

  const instAbsenteeism = absenteeism.filter(a => a.institutionId === currentInstId);
  const totalAbsent = instAbsenteeism.filter(a => a.status === "Gelmedi").length;
  const totalPresent = instAbsenteeism.filter(a => a.status === "Geldi").length;
  const attendanceRate = instAbsenteeism.length > 0 
    ? Math.round((totalPresent / instAbsenteeism.length) * 100) 
    : 95;

  const instSchedules = schedules.filter(s => s.institutionId === currentInstId);
  const averageEfficiency = instSchedules.length > 0
    ? Math.round(instSchedules.reduce((sum, s) => sum + s.efficiency, 0) / instSchedules.length)
    : 85;

  // AI Query Handler
  const handleAiAnalysis = async (type: "ledger" | "absenteeism" | "schedule") => {
    setAiLoading(true);
    setAiResult(null);

    let payload: any = [];
    if (type === "ledger") payload = instLedgers;
    if (type === "absenteeism") payload = instAbsenteeism;
    if (type === "schedule") payload = instSchedules;

    try {
      const response = await fetch("/api/gemini/analyze-performance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, data: payload })
      });
      const data = await response.json();
      if (data.success) {
        setAiResult(data.analysis);
      } else {
        setAiResult("Yapay zeka analizi şu anda oluşturulamıyor. Lütfen daha sonra tekrar deneyin.");
      }
    } catch (err) {
      setAiResult("Bir ağ hatası oluştu. Lütfen bütçe veya sunucu bağlantınızı kontrol edin.");
    } finally {
      setAiLoading(false);
    }
  };

  const submitLedger = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ledgerAmount || Number(ledgerAmount) <= 0) return;

    const item: Ledger = {
      institutionId: currentInstId,
      type: ledgerType,
      category: ledgerCategory,
      amount: Number(ledgerAmount),
      date: ledgerDate,
      description: ledgerDesc.trim() || ledgerCategory
    };

    onAddLedgerItem(item);
    setLedgerAmount("");
    setLedgerDesc("");
    setLedgerSuccess(true);
    setTimeout(() => setLedgerSuccess(false), 3000);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans" id="director-dashboard">
      {/* Top Header Navbar */}
      <nav className="bg-slate-900 text-white shadow-md" id="director-navbar">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-600 rounded-xl text-white shadow">
              <School className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-base leading-none block">{currentInst.name}</span>
              <span className="text-[10px] text-emerald-400 font-semibold block uppercase tracking-wider">Müdür Kontrol Paneli</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-slate-200">{user.name}</p>
              <p className="text-[10px] text-slate-400">Okul Müdürü</p>
            </div>
            <button
              id="director-logout"
              onClick={onLogout}
              className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl transition-all cursor-pointer"
              title="Çıkış Yap"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      {/* Main Body Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-grow grid lg:grid-cols-12 gap-8">
        {/* Left Side Navigation & Quick Stats */}
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-1.5">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-3 mb-2.5">Dashboard Menüsü</h3>
            
            <button
              id="dir-tab-finance"
              onClick={() => { setActiveTab("finance"); setAiResult(null); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "finance"
                  ? "bg-emerald-50 text-emerald-700 border-l-4 border-emerald-600"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <DollarSign className="w-5 h-5" />
              Gelir-Gider Dengesi
            </button>

            <button
              id="dir-tab-absenteeism"
              onClick={() => { setActiveTab("absenteeism"); setAiResult(null); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "absenteeism"
                  ? "bg-emerald-50 text-emerald-700 border-l-4 border-emerald-600"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Activity className="w-5 h-5" />
              Devamsızlık Takibi
            </button>

            <button
              id="dir-tab-efficiency"
              onClick={() => { setActiveTab("efficiency"); setAiResult(null); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "efficiency"
                  ? "bg-emerald-50 text-emerald-700 border-l-4 border-emerald-600"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <BookOpen className="w-5 h-5" />
              Program & Verimlilik
            </button>
          </div>

          {/* Quick Metrics Bento Widget */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Kurum Özet Bilgileri</h4>
            
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-slate-100 text-slate-700 rounded-xl">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">Toplam Öğrenci</p>
                <p className="text-base font-bold text-slate-900">{currentInst.studentCount} Kayıt</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-slate-100 text-slate-700 rounded-xl">
                <School className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">Kadrolu Öğretmen</p>
                <p className="text-base font-bold text-slate-900">{currentInst.teacherCount} Aktif</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Dynamic Module Area */}
        <div className="lg:col-span-9 space-y-6">
          {/* Active Tab Header Cards */}
          <div className="grid sm:grid-cols-3 gap-4" id="stats-header-cards">
            <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Mali Bakiye</p>
                <p className={`text-2xl font-black mt-1 ${balance >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                  {balance.toLocaleString("tr-TR")} ₺
                </p>
              </div>
              <div className={`p-3 rounded-xl ${balance >= 0 ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"}`}>
                {balance >= 0 ? <TrendingUp className="w-6 h-6" /> : <TrendingDown className="w-6 h-6" />}
              </div>
            </div>

            <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Devam Oranı</p>
                <p className="text-2xl font-black text-blue-600 mt-1">%{attendanceRate}</p>
              </div>
              <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                <Activity className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Program Verimi</p>
                <p className="text-2xl font-black text-indigo-600 mt-1">%{averageEfficiency}</p>
              </div>
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                <BookOpen className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* TAB 1: Gelir-Gider Dengesi */}
          {activeTab === "finance" && (
            <div className="space-y-6" id="finance-module-container">
              {/* ledger overview split */}
              <div className="grid md:grid-cols-12 gap-6">
                {/* Add Ledger Form */}
                <div className="md:col-span-5 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
                  <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                    <Plus className="w-5 h-5 text-emerald-600" />
                    Yeni Gelir/Gider Girişi
                  </h3>

                  <form onSubmit={submitLedger} className="space-y-3.5">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => { setLedgerType("revenue"); setLedgerCategory("Eğitim Ücretleri"); }}
                        className={`py-2 text-xs font-bold rounded-lg cursor-pointer border ${
                          ledgerType === "revenue"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-400 shadow-sm"
                            : "bg-slate-50 text-slate-600 border-slate-200"
                        }`}
                      >
                        Gelir (+)
                      </button>
                      <button
                        type="button"
                        onClick={() => { setLedgerType("expense"); setLedgerCategory("Personel Maaşları"); }}
                        className={`py-2 text-xs font-bold rounded-lg cursor-pointer border ${
                          ledgerType === "expense"
                            ? "bg-rose-50 text-rose-700 border-rose-300 shadow-sm"
                            : "bg-slate-50 text-slate-600 border-slate-200"
                        }`}
                      >
                        Gider (-)
                      </button>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Kategori</label>
                      <select
                        value={ledgerCategory}
                        onChange={(e) => setLedgerCategory(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 rounded-xl px-3 py-2 text-sm text-slate-800 outline-none"
                      >
                        {ledgerType === "revenue" ? (
                          <>
                            <option value="Eğitim Ücretleri">Eğitim Ücretleri</option>
                            <option value="Kantin & Yemekhane">Kantin & Yemekhane</option>
                            <option value="Servis Ücretleri">Servis Ücretleri</option>
                            <option value="Yayın & Kitap">Yayın & Kitap</option>
                          </>
                        ) : (
                          <>
                            <option value="Öğretmen Maaşları">Öğretmen Maaşları</option>
                            <option value="Kira & Altyapı">Kira & Altyapı</option>
                            <option value="Fatura & Enerji">Fatura & Enerji</option>
                            <option value="Tanıtım & Reklam">Tanıtım & Reklam</option>
                          </>
                        )}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Tutar (TL)</label>
                      <input
                        type="number"
                        required
                        value={ledgerAmount}
                        onChange={(e) => setLedgerAmount(e.target.value)}
                        placeholder="Örn: 25000"
                        className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 rounded-xl px-3 py-2 text-sm text-slate-800 outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Açıklama</label>
                      <input
                        type="text"
                        value={ledgerDesc}
                        onChange={(e) => setLedgerDesc(e.target.value)}
                        placeholder="Örn: Erken kayıt taksidi"
                        className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 rounded-xl px-3 py-2 text-sm text-slate-800 outline-none"
                      />
                    </div>

                    <button
                      id="add-ledger-btn"
                      type="submit"
                      className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2.5 rounded-xl cursor-pointer shadow transition-all"
                    >
                      Bütçeye İşle
                    </button>
                  </form>

                  {ledgerSuccess && (
                    <div className="p-3 bg-emerald-50 border border-emerald-150 text-emerald-800 text-xs rounded-xl flex items-center gap-1.5 animate-pulse">
                      <Check className="w-4 h-4 text-emerald-600" />
                      Mali kayıt bütçeye eklendi!
                    </div>
                  )}
                </div>

                {/* Ledger ledger history */}
                <div className="md:col-span-7 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base mb-4 flex items-center gap-2">
                      <TrendingUp className="text-emerald-600 w-5 h-5" />
                      Son Gelir-Gider İşlemleri ({instLedgers.length})
                    </h3>

                    <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
                      {instLedgers.map((l, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-slate-50 hover:bg-slate-100 border border-slate-100 rounded-xl text-xs transition-all">
                          <div>
                            <p className="font-bold text-slate-800">{l.category}</p>
                            <p className="text-[10px] text-slate-500">{l.description} • {l.date}</p>
                          </div>
                          <span className={`font-black ${l.type === "revenue" ? "text-emerald-600" : "text-rose-600"}`}>
                            {l.type === "revenue" ? "+" : "-"}{l.amount.toLocaleString("tr-TR")} ₺
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-4 mt-4 grid grid-cols-2 gap-4 text-center">
                    <div className="p-2.5 bg-emerald-50/50 rounded-xl">
                      <p className="text-[10px] text-slate-500 font-semibold uppercase">Toplam Giriş</p>
                      <p className="text-base font-extrabold text-emerald-700">+{totalInflow.toLocaleString("tr-TR")} ₺</p>
                    </div>
                    <div className="p-2.5 bg-rose-50/50 rounded-xl">
                      <p className="text-[10px] text-slate-500 font-semibold uppercase">Toplam Çıkış</p>
                      <p className="text-base font-extrabold text-rose-700">-{totalOutflow.toLocaleString("tr-TR")} ₺</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* AI Budget analysis */}
              <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base flex items-center gap-1.5">
                      <BrainCircuit className="text-emerald-600 w-5 h-5" />
                      Yapay Zeka Bütçe ve Tasarruf Danışmanı
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">Gelir-gider tablolarınızı akıllı yapay zeka analizine tabi tutun.</p>
                  </div>
                  <button
                    id="ai-ledger-btn"
                    onClick={() => handleAiAnalysis("ledger")}
                    disabled={aiLoading}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5 shadow transition-all hover:scale-105"
                  >
                    <Sparkles className="w-4 h-4 animate-spin-slow" />
                    {aiLoading ? "Analiz Ediliyor..." : "Yapay Zeka İle Analiz Et"}
                  </button>
                </div>

                {aiResult && (
                  <div className="p-5 bg-emerald-50/40 border border-emerald-100 rounded-2xl text-slate-700 text-sm leading-relaxed max-h-[300px] overflow-y-auto whitespace-pre-wrap font-sans">
                    {aiResult}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: Devamsızlık Takibi */}
          {activeTab === "absenteeism" && (
            <div className="space-y-6" id="absenteeism-module-container">
              <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
                <h3 className="font-bold text-slate-900 text-base mb-4 flex items-center gap-2">
                  <Activity className="text-emerald-600 w-5 h-5" />
                  Günlük Devamsızlık Kayıtları ({instAbsenteeism.length})
                </h3>

                {instAbsenteeism.length === 0 ? (
                  <p className="text-xs text-slate-500 py-6 text-center italic">Henüz devamsızlık kaydı girilmedi.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-600">
                      <thead className="text-xs text-slate-700 bg-slate-50 border-b border-slate-100 uppercase font-semibold">
                        <tr>
                          <th className="py-2.5 px-3">Öğrenci Adı</th>
                          <th className="py-2.5 px-3">Sınıf</th>
                          <th className="py-2.5 px-3">Tarih</th>
                          <th className="py-2.5 px-3 text-right">Durum</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {instAbsenteeism.map((a, index) => (
                          <tr key={index}>
                            <td className="py-3 px-3 font-semibold text-slate-900">{a.studentName}</td>
                            <td className="py-3 px-3">{a.className}</td>
                            <td className="py-3 px-3 text-slate-500">{a.date}</td>
                            <td className="py-3 px-3 text-right">
                              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                                a.status === "Geldi" ? "bg-emerald-50 text-emerald-700" :
                                a.status === "Gelmedi" ? "bg-rose-50 text-rose-700" : "bg-amber-50 text-amber-700"
                              }`}>
                                {a.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* AI Absenteeism prediction */}
              <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base flex items-center gap-1.5">
                      <BrainCircuit className="text-emerald-600 w-5 h-5" />
                      Yapay Zeka Devamsızlık Eğilimi & Erken Uyarı Sistemi
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">Öğrenci devamsızlık davranışlarındaki döngüleri ve risk gruplarını analiz edin.</p>
                  </div>
                  <button
                    id="ai-absent-btn"
                    onClick={() => handleAiAnalysis("absenteeism")}
                    disabled={aiLoading}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5 shadow transition-all hover:scale-105"
                  >
                    <Sparkles className="w-4 h-4" />
                    {aiLoading ? "Analiz Ediliyor..." : "Devamsızlığı Analiz Et"}
                  </button>
                </div>

                {aiResult && (
                  <div className="p-5 bg-emerald-50/40 border border-emerald-100 rounded-2xl text-slate-700 text-sm leading-relaxed max-h-[300px] overflow-y-auto whitespace-pre-wrap">
                    {aiResult}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: Ders Programı Verimliliği */}
          {activeTab === "efficiency" && (
            <div className="space-y-6" id="efficiency-module-container">
              <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
                <h3 className="font-bold text-slate-900 text-base mb-4 flex items-center gap-2">
                  <BookOpen className="text-emerald-600 w-5 h-5" />
                  Haftalık Ders Programı Verimlilik Dağılımı ({instSchedules.length} Saat)
                </h3>

                <div className="grid sm:grid-cols-2 gap-4">
                  {instSchedules.map((sch, index) => (
                    <div key={index} className="p-4 bg-slate-50 border border-slate-150 rounded-2xl flex flex-col justify-between hover:border-emerald-200 hover:shadow-sm transition-all">
                      <div>
                        <div className="flex justify-between items-start mb-2">
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded uppercase">
                            Sınıf: {sch.className}
                          </span>
                          <span className="text-xs text-slate-500 font-medium font-mono">{sch.day} • {sch.time}</span>
                        </div>
                        <h4 className="font-extrabold text-slate-900 text-sm">{sch.subject}</h4>
                        <p className="text-xs text-slate-500 mt-0.5">Eğitmen: {sch.teacherName}</p>
                      </div>

                      {/* Efficiency Progress bar */}
                      <div className="mt-4">
                        <div className="flex justify-between text-[10px] font-semibold text-slate-500 mb-1">
                          <span>Sınıf Verimliliği</span>
                          <span className={`${sch.efficiency >= 85 ? "text-emerald-600" : "text-amber-600"}`}>
                            %{sch.efficiency}
                          </span>
                        </div>
                        <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${sch.efficiency >= 85 ? "bg-emerald-500" : "bg-amber-500"}`}
                            style={{ width: `${sch.efficiency}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* AI Schedule Optimizer */}
              <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base flex items-center gap-1.5">
                      <BrainCircuit className="text-emerald-600 w-5 h-5" />
                      Yapay Zeka Müfredat ve Program Verimliliği Optimizasyonu
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">Ders saatleri ve sınıfların ilgi endeksine göre yapay zekadan ideal dağılım tavsiyesi alın.</p>
                  </div>
                  <button
                    id="ai-schedule-btn"
                    onClick={() => handleAiAnalysis("schedule")}
                    disabled={aiLoading}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5 shadow transition-all hover:scale-105"
                  >
                    <Sparkles className="w-4 h-4" />
                    {aiLoading ? "Analiz Ediliyor..." : "Programı Optimize Et"}
                  </button>
                </div>

                {aiResult && (
                  <div className="p-5 bg-emerald-50/40 border border-emerald-100 rounded-2xl text-slate-700 text-sm leading-relaxed max-h-[300px] overflow-y-auto whitespace-pre-wrap">
                    {aiResult}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
