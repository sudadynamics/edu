import React, { useState } from "react";
import { School, Calendar, Clipboard, CreditCard, LogOut, Check, Plus, MessageSquare, ShieldCheck, Sparkles, CheckCircle, Clock } from "lucide-react";
import { User, Absenteeism, Homework, Appointment, Payment } from "../types";

interface ParentDashboardProps {
  user: User;
  absenteeism: Absenteeism[];
  homeworks: Homework[];
  appointments: Appointment[];
  payments: Payment[];
  onLogout: () => void;
  onAddAppointment: (app: Appointment) => void;
  onMakePayment: (payId: string, amount: number) => void;
}

export default function ParentDashboard({
  user,
  absenteeism,
  homeworks,
  appointments,
  payments,
  onLogout,
  onAddAppointment,
  onMakePayment
}: ParentDashboardProps) {
  const [activeTab, setActiveTab] = useState<"absenteeism" | "homework" | "appointments" | "payments">("absenteeism");
  const institutionId = user.institutionId || "inst-1";
  const studentName = user.studentName || "Caner Can";

  // 1. Appointment States
  const [appDate, setAppDate] = useState("");
  const [appTime, setAppTime] = useState("14:30");
  const [appTopic, setAppTopic] = useState("");
  const [appSuccess, setAppSuccess] = useState(false);

  // 2. Payment States (Mock Credit Card Modal)
  const [payingItem, setPayingItem] = useState<Payment | null>(null);
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentCompleted, setPaymentCompleted] = useState(false);

  // Filters for current student
  const studentAbsenteeism = absenteeism.filter(a => a.studentName === studentName);
  const totalAbsent = studentAbsenteeism.filter(a => a.status === "Gelmedi").length;
  const totalPresent = studentAbsenteeism.filter(a => a.status === "Geldi").length;
  const attendanceRate = studentAbsenteeism.length > 0
    ? Math.round((totalPresent / studentAbsenteeism.length) * 100)
    : 94;

  const studentAppointments = appointments.filter(a => a.studentName === studentName);
  const studentPayments = payments.filter(p => p.parentName === user.name);

  const handleBookAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!appDate || !appTopic.trim()) return;

    const newApp: Appointment = {
      institutionId,
      teacherName: "Selin Demir (Matematik Öğretmeni)",
      parentName: user.name,
      studentName,
      date: appDate,
      time: appTime,
      status: "Bekliyor",
      topic: appTopic.trim()
    };

    onAddAppointment(newApp);
    setAppTopic("");
    setAppSuccess(true);
    setTimeout(() => setAppSuccess(false), 3500);
  };

  const startPayment = (item: Payment) => {
    setPayingItem(item);
    setPaymentCompleted(false);
    setCardNumber("");
    setCardExpiry("");
    setCardCvv("");
  };

  const submitPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingItem) return;

    setPaymentLoading(true);
    setTimeout(() => {
      onMakePayment(payingItem.id || "", payingItem.amount);
      setPaymentLoading(false);
      setPaymentCompleted(true);
      setTimeout(() => {
        setPayingItem(null);
      }, 1500);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans" id="parent-dashboard">
      {/* Navbar */}
      <nav className="bg-slate-900 text-white shadow-md" id="parent-navbar">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-500 rounded-xl text-white shadow">
              <School className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-base leading-none block">Öğrenci Velisi Bilgi Portalı</span>
              <span className="text-[10px] text-amber-400 font-semibold block uppercase tracking-wider">Veli Bilgilendirme Sistemi</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-slate-200">{user.name}</p>
              <p className="text-[10px] text-slate-400">Öğrenci: <b className="text-slate-300">{studentName}</b></p>
            </div>
            <button
              id="parent-logout"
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
        {/* Left Side Info Cards */}
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-1.5">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-3 mb-2.5">VELİ MENÜSÜ</h3>
            
            <button
              id="parent-tab-absenteeism"
              onClick={() => setActiveTab("absenteeism")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "absenteeism"
                  ? "bg-amber-50 text-amber-700 border-l-4 border-amber-500"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Calendar className="w-5 h-5" />
              Devamsızlık Takibi
            </button>

            <button
              id="parent-tab-homework"
              onClick={() => setActiveTab("homework")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "homework"
                  ? "bg-amber-50 text-amber-700 border-l-4 border-amber-500"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Clipboard className="w-5 h-5" />
              Ödevler & Geri Bildirimler
            </button>

            <button
              id="parent-tab-appointments"
              onClick={() => setActiveTab("appointments")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "appointments"
                  ? "bg-amber-50 text-amber-700 border-l-4 border-amber-500"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <MessageSquare className="w-5 h-5" />
              Öğretmen Görüşme Randevusu
            </button>

            <button
              id="parent-tab-payments"
              onClick={() => setActiveTab("payments")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "payments"
                  ? "bg-amber-50 text-amber-700 border-l-4 border-amber-500"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <CreditCard className="w-5 h-5" />
              Taksit & Kayıt Ödemeleri
            </button>
          </div>

          {/* Student stats card widget */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Öğrenci Durum Kartı</h4>
            
            <div className="p-4 bg-amber-50/50 border border-amber-100/60 rounded-2xl text-center space-y-1">
              <span className="text-[10px] uppercase font-bold text-amber-700 tracking-wider">Okul Katılım Oranı</span>
              <p className="text-3xl font-black text-slate-900">%{attendanceRate}</p>
              <p className="text-[10px] text-slate-500">Bu dönem toplam devamsızlık: {totalAbsent} gün</p>
            </div>
          </div>
        </div>

        {/* Right Tab Contents */}
        <div className="lg:col-span-9 space-y-6">
          
          {/* TAB 1: Absenteeism Tracker */}
          {activeTab === "absenteeism" && (
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-5" id="parent-absenteeism">
              <div>
                <h3 className="font-extrabold text-slate-900 text-lg flex items-center gap-2">
                  <Calendar className="text-amber-500 w-5.5 h-5.5" />
                  {studentName} Günü Gününe Devamsızlık Cetveli
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Kurum müdürlüğü ve öğretmenlerin girdikleri günlük ders katılım verileri.</p>
              </div>

              {studentAbsenteeism.length === 0 ? (
                <div className="p-8 text-center text-slate-500 italic">
                  Girilmiş devamsızlık kaydı bulunamadı. Öğrenci derslere eksiksiz katılmıştır.
                </div>
              ) : (
                <div className="space-y-3">
                  {studentAbsenteeism.map((a, idx) => (
                    <div key={idx} className="flex justify-between items-center p-4 bg-slate-50 border border-slate-150 rounded-2xl">
                      <div>
                        <p className="font-bold text-slate-900 text-sm">Katılım Durumu: {a.status}</p>
                        <p className="text-xs text-slate-500 font-medium">Sınıf: {a.className} • {a.date}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        a.status === "Geldi" ? "bg-emerald-50 text-emerald-700" :
                        a.status === "Gelmedi" ? "bg-rose-50 text-rose-700 font-extrabold" : "bg-amber-50 text-amber-700"
                      }`}>
                        {a.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Homeworks & Teacher Feedbacks */}
          {activeTab === "homework" && (
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-5" id="parent-homework">
              <div>
                <h3 className="font-extrabold text-slate-900 text-lg flex items-center gap-2">
                  <Clipboard className="text-amber-500 w-5.5 h-5.5" />
                  Aktif Ödevler ve Öğretmen Geri Bildirimleri
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Öğretmenlerin tanımladığı ödevler, çözümler ve her ödeve özel kişiselleştirilmiş değerlendirme notları.</p>
              </div>

              <div className="space-y-4">
                {homeworks.map((hw, idx) => (
                  <div key={idx} className="p-5 bg-slate-50 hover:bg-slate-100/80 border border-slate-150 rounded-2xl space-y-3 transition-all">
                    <div className="flex justify-between items-start flex-wrap gap-2">
                      <div>
                        <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded uppercase">
                          Sınıf: {hw.className} • Ders: {hw.subject}
                        </span>
                        <h4 className="font-extrabold text-slate-900 text-base mt-1.5">{hw.subject} Çalışması</h4>
                      </div>
                      <span className="text-xs text-slate-500 font-semibold">Teslim: {hw.dueDate}</span>
                    </div>

                    <p className="text-slate-700 text-sm italic font-medium leading-relaxed">"{hw.description}"</p>

                    <div className="border-t border-slate-200/60 pt-3 flex items-start gap-2.5">
                      <div className="p-1.5 bg-indigo-50 text-indigo-700 rounded-lg shrink-0 mt-0.5">
                        <MessageSquare className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-800">Öğretmen Değerlendirme & Geri Bildirimi:</p>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                          {hw.feedback ? hw.feedback : "Henüz öğretmen değerlendirmesi ve geri bildirimi sisteme girilmedi."}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: Book Appointment with Teacher */}
          {activeTab === "appointments" && (
            <div className="grid md:grid-cols-12 gap-6" id="parent-appointments">
              {/* Appointment Request Form */}
              <div className="md:col-span-5 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
                <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                  <Plus className="text-amber-500 w-5 h-5" />
                  Görüşme Randevusu Al
                </h3>

                <form onSubmit={handleBookAppointment} className="space-y-3.5">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Görüşülecek Eğitmen</label>
                    <input
                      type="text"
                      disabled
                      value="Selin Demir (Matematik Öğretmeni)"
                      className="w-full bg-slate-100 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-600 outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Randevu Günü</label>
                    <input
                      type="date"
                      required
                      value={appDate}
                      onChange={(e) => setAppDate(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Saat</label>
                    <select
                      value={appTime}
                      onChange={(e) => setAppTime(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 outline-none"
                    >
                      <option value="14:00">14:00 - 14:30</option>
                      <option value="14:30">14:30 - 15:00</option>
                      <option value="15:30">15:30 - 16:00</option>
                      <option value="16:00">16:00 - 16:30</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Görüşme Konusu (Açıklama)</label>
                    <textarea
                      required
                      rows={4}
                      value={appTopic}
                      onChange={(e) => setAppTopic(e.target.value)}
                      placeholder="Örn: Sınav sonuçlarını ve odaklanma problemini konuşmak istiyoruz."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-800 outline-none"
                    />
                  </div>

                  <button
                    id="book-app-btn"
                    type="submit"
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2.5 rounded-xl cursor-pointer shadow transition-all"
                  >
                    Randevu Talebi Gönder
                  </button>
                </form>

                {appSuccess && (
                  <div className="p-3 bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs rounded-xl flex items-center gap-1.5 animate-pulse">
                    <Check className="w-4 h-4 text-emerald-600" />
                    Talep gönderildi. Öğretmen onayladığında takviminiz güncellenecektir!
                  </div>
                )}
              </div>

              {/* Sent Requests List */}
              <div className="md:col-span-7 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
                <h3 className="font-bold text-slate-900 text-base mb-4 flex items-center gap-2">
                  <Clock className="text-amber-500 w-5 h-5" />
                  Randevu Talepleriniz ve Durumları ({studentAppointments.length})
                </h3>

                <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                  {studentAppointments.map((app, idx) => (
                    <div key={idx} className="p-4 bg-slate-50 border border-slate-150 rounded-2xl text-xs space-y-2.5">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-slate-900 text-sm">{app.teacherName}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                          app.status === "Onaylandı" ? "bg-emerald-50 text-emerald-700" :
                          app.status === "Reddedildi" ? "bg-rose-50 text-rose-700" : "bg-amber-50 text-amber-700"
                        }`}>
                          {app.status}
                        </span>
                      </div>
                      <p className="text-slate-700 italic">Konu: "{app.topic}"</p>
                      <p className="text-[10px] text-slate-500 font-semibold font-mono">Tarih/Saat: {app.date} • {app.time}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: Installment & Payments */}
          {activeTab === "payments" && (
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-6" id="parent-payments">
              <div>
                <h3 className="font-extrabold text-slate-900 text-lg flex items-center gap-2">
                  <CreditCard className="text-amber-500 w-5.5 h-5.5" />
                  Taksit ve Kayıt Ödemeleri
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Kurum kayıt sözleşmenize bağlı aylık okul taksitlerinizi güvenle ödeyin.</p>
              </div>

              {/* Installment Table */}
              <div className="space-y-3.5">
                {studentPayments.map((p, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100 border border-slate-150 rounded-2xl transition-all flex-wrap gap-4"
                  >
                    <div>
                      <h4 className="font-extrabold text-slate-900 text-sm">{p.description}</h4>
                      <p className="text-[10px] text-slate-500 font-semibold mt-0.5">Son Ödeme: {p.dueDate}</p>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="text-base font-black text-slate-900">
                        {p.amount.toLocaleString("tr-TR")} ₺
                      </span>

                      {p.status === "Ödendi" ? (
                        <span className="bg-emerald-50 text-emerald-700 font-bold text-xs px-3 py-1.5 rounded-xl border border-emerald-100 flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" />
                          Ödendi
                        </span>
                      ) : (
                        <button
                          id={`pay-btn-${p.id}`}
                          onClick={() => startPayment(p)}
                          className="bg-amber-500 hover:bg-amber-400 text-slate-900 text-xs font-bold px-4 py-2 rounded-xl shadow-md cursor-pointer transition-all hover:scale-105 active:scale-95"
                        >
                          Taksit Öde
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Interactive payment portal inline modal/drawer */}
              {payingItem && (
                <div className="border border-amber-200 bg-amber-50/20 p-6 rounded-3xl space-y-4 animate-fade-in" id="credit-card-gateway">
                  <div className="flex justify-between items-center border-b border-amber-200/60 pb-2">
                    <h4 className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
                      <ShieldCheck className="text-emerald-600 w-5 h-5" />
                      3D Secure Güvenli Ödeme Geçidi
                    </h4>
                    <span className="text-xs font-bold text-slate-700">Ödenecek Tutar: {payingItem.amount.toLocaleString("tr-TR")} ₺</span>
                  </div>

                  {paymentCompleted ? (
                    <div className="p-6 text-center space-y-3">
                      <div className="mx-auto w-12 h-12 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center animate-bounce">
                        <CheckCircle className="w-8 h-8" />
                      </div>
                      <h4 className="font-black text-emerald-800 text-sm">Ödeme Başarıyla Tamamlandı!</h4>
                      <p className="text-xs text-slate-500">Taksit ödendi olarak işaretlendi, okul muhasebesine işlendi.</p>
                    </div>
                  ) : (
                    <form onSubmit={submitPayment} className="grid sm:grid-cols-3 gap-4 items-end">
                      <div className="space-y-1">
                        <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider">Kart Numarası</label>
                        <input
                          type="text"
                          required
                          maxLength={19}
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          placeholder="4355 2300 1200 4500"
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 outline-none"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider">Son Kullanma (AA/YY)</label>
                        <input
                          type="text"
                          required
                          maxLength={5}
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          placeholder="09/28"
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 outline-none"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider">CVV</label>
                        <input
                          type="text"
                          required
                          maxLength={3}
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value)}
                          placeholder="321"
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 outline-none"
                        />
                      </div>

                      <div className="sm:col-span-3 flex justify-end gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => setPayingItem(null)}
                          className="bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer"
                        >
                          İptal Et
                        </button>

                        <button
                          id="submit-card-payment-btn"
                          type="submit"
                          disabled={paymentLoading}
                          className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-6 py-2.5 rounded-xl shadow-lg cursor-pointer transition-all flex items-center gap-1"
                        >
                          <Sparkles className="w-4 h-4 text-amber-400" />
                          {paymentLoading ? "Ödeme Onaylanıyor..." : "Ödemeyi Güvenli Tamamla"}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
