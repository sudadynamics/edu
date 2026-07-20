import React, { useState } from "react";
import { Plus, Edit3, Check, Trash2, School, TextSelect, LogOut, ShieldCheck, RefreshCw, Layers } from "lucide-react";
import { Institution, PortalContent, User } from "../types";

interface SuperAdminDashboardProps {
  user: User;
  institutions: Institution[];
  portalContent: PortalContent[];
  onLogout: () => void;
  onAddInstitution: (inst: Institution) => void;
  onUpdatePortalContent: (key: string, value: string) => void;
}

export default function SuperAdminDashboard({
  user,
  institutions,
  portalContent,
  onLogout,
  onAddInstitution,
  onUpdatePortalContent
}: SuperAdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<"institutions" | "content">("institutions");

  // Institution Form States
  const [instName, setInstName] = useState("");
  const [instType, setInstType] = useState("Okul");
  const [instCity, setInstCity] = useState("İstanbul");
  const [instStudents, setInstStudents] = useState(100);
  const [instTeachers, setInstTeachers] = useState(10);
  const [successInst, setSuccessInst] = useState(false);

  // Content Edit States
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState("");

  const handleCreateInstitution = (e: React.FormEvent) => {
    e.preventDefault();
    if (!instName.trim()) return;

    const newInst: Institution = {
      id: "inst-" + Date.now(),
      name: instName.trim(),
      type: instType,
      city: instCity,
      studentCount: Number(instStudents),
      teacherCount: Number(instTeachers),
      revenue: 0,
      expense: 0,
      isActive: true
    };

    onAddInstitution(newInst);
    setSuccessInst(true);
    setInstName("");
    setTimeout(() => setSuccessInst(false), 3000);
  };

  const startEditContent = (content: PortalContent) => {
    setEditingKey(content.key);
    setEditingValue(content.value);
  };

  const saveContentEdit = (key: string) => {
    onUpdatePortalContent(key, editingValue);
    setEditingKey(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans" id="superadmin-dashboard">
      {/* Top Navbar */}
      <nav className="bg-slate-900 text-white shadow-md" id="superadmin-navbar">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-600 rounded-xl text-white shadow">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-lg leading-none block">Sistem Yönetim Paneli</span>
              <span className="text-xs text-indigo-400 font-semibold block uppercase">Süper Admin</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-slate-200">{user.name}</p>
              <p className="text-[10px] text-slate-400">Sistem Genel Kontrol</p>
            </div>
            <button
              id="superadmin-logout"
              onClick={onLogout}
              className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl transition-all cursor-pointer"
              title="Çıkış Yap"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 grid lg:grid-cols-12 gap-8">
        {/* Left Sidebar Menu */}
        <aside className="lg:col-span-3 space-y-4">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm space-y-1.5">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-3 mb-3">Yönetim Menüsü</h3>
            
            <button
              id="tab-institutions"
              onClick={() => setActiveTab("institutions")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "institutions"
                  ? "bg-indigo-50 text-indigo-700 border-l-4 border-indigo-600"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <School className="w-5 h-5" />
              Kurum Yönetimi
            </button>

            <button
              id="tab-content"
              onClick={() => setActiveTab("content")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "content"
                  ? "bg-indigo-50 text-indigo-700 border-l-4 border-indigo-600"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <TextSelect className="w-5 h-5" />
              Site İçerik Yönetimi
            </button>
          </div>

          <div className="bg-gradient-to-br from-indigo-900 to-slate-900 text-white p-5 rounded-2xl shadow-md relative overflow-hidden">
            <div className="absolute right-0 bottom-0 translate-x-4 translate-y-4 text-indigo-800/40">
              <Layers className="w-32 h-32" />
            </div>
            <p className="text-xs font-bold text-indigo-300 uppercase tracking-widest">Sistem Bilgisi</p>
            <h4 className="text-lg font-bold mt-1">Multi-Tenant Altyapı</h4>
            <p className="text-xs text-slate-300 mt-2 leading-relaxed">
              Bu panelden eklediğiniz tüm kurumlar veritabanında izole edilir. Eklenen kurumun müdürü, kendi paneline giriş yaparak bağımsız yönetime sahip olur.
            </p>
          </div>
        </aside>

        {/* Right Content Area */}
        <main className="lg:col-span-9 space-y-6">
          {activeTab === "institutions" ? (
            <div className="space-y-6" id="institutions-tab-panel">
              {/* Add Institution Form */}
              <div className="bg-white border border-slate-200 p-6 rounded-3xl shadow-sm space-y-5">
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Plus className="text-indigo-600 w-5 h-5" />
                  Yeni Kurum Ekle
                </h3>

                <form onSubmit={handleCreateInstitution} className="grid sm:grid-cols-3 gap-4 items-end">
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Kurum Adı</label>
                    <input
                      type="text"
                      required
                      value={instName}
                      onChange={(e) => setInstName(e.target.value)}
                      placeholder="Örn: Final Kurs Merkezi"
                      className="w-full bg-slate-50 border border-slate-200 hover:border-slate-300 focus:border-indigo-500 focus:bg-white rounded-xl px-3 py-2 text-sm text-slate-900 outline-none transition-all"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Türü</label>
                    <select
                      value={instType}
                      onChange={(e) => setInstType(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 hover:border-slate-300 focus:border-indigo-500 focus:bg-white rounded-xl px-3 py-2 text-sm text-slate-900 outline-none transition-all"
                    >
                      <option value="Okul">Özel Okul / Lise</option>
                      <option value="Kurs">Kurs Merkezi</option>
                      <option value="Dershane">Dershane</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Şehir</label>
                    <input
                      type="text"
                      required
                      value={instCity}
                      onChange={(e) => setInstCity(e.target.value)}
                      placeholder="Örn: İzmir"
                      className="w-full bg-slate-50 border border-slate-200 hover:border-slate-300 focus:border-indigo-500 focus:bg-white rounded-xl px-3 py-2 text-sm text-slate-900 outline-none transition-all"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Öğrenci Kontenjanı</label>
                    <input
                      type="number"
                      value={instStudents}
                      onChange={(e) => setInstStudents(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 hover:border-slate-300 focus:border-indigo-500 focus:bg-white rounded-xl px-3 py-2 text-sm text-slate-900 outline-none transition-all"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Öğretmen Kontenjanı</label>
                    <input
                      type="number"
                      value={instTeachers}
                      onChange={(e) => setInstTeachers(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 hover:border-slate-300 focus:border-indigo-500 focus:bg-white rounded-xl px-3 py-2 text-sm text-slate-900 outline-none transition-all"
                    />
                  </div>

                  <button
                    id="create-inst-btn"
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2.5 px-4 rounded-xl shadow-md cursor-pointer transition-all flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Kurumu Kaydet
                  </button>
                </form>

                {successInst && (
                  <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600" />
                    Yeni kurum sisteme kaydedildi! Müdür ve öğretmenler artık bu kuruma bağlanabilir.
                  </div>
                )}
              </div>

              {/* Institution List */}
              <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
                <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <School className="text-indigo-600 w-5 h-5" />
                  Sistemdeki Kayıtlı Kurumlar ({institutions.length})
                </h3>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-slate-600">
                    <thead className="text-xs text-slate-700 bg-slate-50 border-b border-slate-100 uppercase tracking-wider">
                      <tr>
                        <th className="py-3 px-4 font-bold">Kurum Adı</th>
                        <th className="py-3 px-4 font-bold">Tür</th>
                        <th className="py-3 px-4 font-bold">Şehir</th>
                        <th className="py-3 px-4 font-bold text-center">Öğrenci</th>
                        <th className="py-3 px-4 font-bold text-center">Öğretmen</th>
                        <th className="py-3 px-4 font-bold text-right">Durum</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {institutions.map((inst) => (
                        <tr key={inst.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-4 px-4 font-semibold text-slate-900">{inst.name}</td>
                          <td className="py-4 px-4">
                            <span className="bg-indigo-50 text-indigo-700 text-xs px-2.5 py-1 rounded-full font-bold">
                              {inst.type}
                            </span>
                          </td>
                          <td className="py-4 px-4">{inst.city}</td>
                          <td className="py-4 px-4 text-center font-medium">{inst.studentCount}</td>
                          <td className="py-4 px-4 text-center font-medium">{inst.teacherCount}</td>
                          <td className="py-4 px-4 text-right">
                            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2.5 py-0.5 rounded-full">
                              Aktif
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : (
            /* Site Copy Content Management Tab */
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-6 animate-fade-in" id="content-tab-panel">
              <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <TextSelect className="text-indigo-600 w-5 h-5" />
                  Site Genel Yazı ve İçerik Kontrolü
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  Buradan yapacağınız değişiklikler, ana sayfada (landing page) tüm ziyaretçilere anında yansır.
                </p>
              </div>

              <div className="space-y-4">
                {portalContent.map((content) => {
                  const isEditing = editingKey === content.key;
                  return (
                    <div
                      key={content.key}
                      className="border border-slate-200/80 rounded-2xl p-4 sm:p-5 hover:border-indigo-200 hover:shadow-sm transition-all bg-slate-50/50"
                    >
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-2.5">
                        <span className="bg-slate-200/80 text-slate-800 text-[10px] font-bold font-mono px-2 py-1 rounded uppercase">
                          Anahtar: {content.key}
                        </span>
                        <span className="text-xs text-slate-500">Alan: {content.section}</span>
                      </div>

                      {isEditing ? (
                        <div className="space-y-3">
                          <textarea
                            className="w-full bg-white border border-slate-200 focus:border-indigo-500 rounded-xl p-3 text-sm text-slate-900 outline-none transition-all"
                            rows={3}
                            value={editingValue}
                            onChange={(e) => setEditingValue(e.target.value)}
                          />
                          <div className="flex gap-2">
                            <button
                              id={`save-${content.key}`}
                              onClick={() => saveContentEdit(content.key)}
                              className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3.5 py-2 rounded-lg cursor-pointer flex items-center gap-1 shadow-sm"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Kaydet
                            </button>
                            <button
                              id={`cancel-${content.key}`}
                              onClick={() => setEditingKey(null)}
                              className="bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold px-3 py-2 rounded-lg cursor-pointer"
                            >
                              İptal
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-start justify-between gap-4">
                          <p className="text-sm text-slate-700 italic font-semibold">"{content.value}"</p>
                          <button
                            id={`edit-${content.key}`}
                            onClick={() => startEditContent(content)}
                            className="p-2 bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 text-slate-600 hover:text-indigo-600 rounded-lg cursor-pointer transition-colors"
                            title="Yazıyı Düzenle"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
