import React, { useState } from "react";
import { BookOpen, LogOut, Check, Plus, Clipboard, Award, Sparkles, BookMarked, HelpCircle, Save, CheckCircle2 } from "lucide-react";
import { User, Absenteeism, Exam, Homework, Question } from "../types";

interface TeacherDashboardProps {
  user: User;
  exams: Exam[];
  homeworks: Homework[];
  onLogout: () => void;
  onAddAbsenteeism: (recs: Absenteeism[]) => void;
  onAddExam: (ex: Exam) => void;
  onAddHomework: (hw: Homework) => void;
}

const DEMO_STUDENTS = ["Caner Can", "Defne Şen", "Kerem Tek", "Mert Yüce"];

export default function TeacherDashboard({
  user,
  exams,
  homeworks,
  onLogout,
  onAddAbsenteeism,
  onAddExam,
  onAddHomework
}: TeacherDashboardProps) {
  const [activeTab, setActiveTab] = useState<"attendance" | "exams" | "homework" | "aiband">("attendance");
  const institutionId = user.institutionId || "inst-1";

  // 1. Attendance States
  const [attendanceClass, setAttendanceClass] = useState("12-A");
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceStatuses, setAttendanceStatuses] = useState<Record<string, "Geldi" | "Gelmedi" | "İzinli">>(
    DEMO_STUDENTS.reduce((acc, name) => ({ ...acc, [name]: "Geldi" }), {})
  );
  const [attendanceSuccess, setAttendanceSuccess] = useState(false);

  // 2. Exam States
  const [examClass, setExamClass] = useState("12-A");
  const [examSubject, setExamSubject] = useState("Matematik");
  const [examName, setExamName] = useState("TYT Deneme - 2");
  const [examStudent, setExamStudent] = useState(DEMO_STUDENTS[0]);
  const [examScore, setExamScore] = useState("");
  const [examDate, setExamDate] = useState(new Date().toISOString().split('T')[0]);
  const [examSuccess, setExamSuccess] = useState(false);

  // 3. Homework States
  const [hwClass, setHwClass] = useState("12-A");
  const [hwSubject, setHwSubject] = useState("Matematik");
  const [hwDesc, setHwDesc] = useState("");
  const [hwDueDate, setHwDueDate] = useState("");
  const [hwSuccess, setHwSuccess] = useState(false);

  // 4. AI Question Bank States
  const [aiSubject, setAiSubject] = useState("Matematik");
  const [aiTopic, setAiTopic] = useState("Trigonometri");
  const [aiGrade, setAiGrade] = useState("12");
  const [aiDifficulty, setAiDifficulty] = useState("Orta");
  const [aiCount, setAiCount] = useState(4);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiQuestions, setAiQuestions] = useState<Question[]>([]);
  const [testSaved, setTestSaved] = useState(false);

  // Submissions handlers
  const handleAttendanceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const records: Absenteeism[] = Object.entries(attendanceStatuses).map(([name, status]) => ({
      institutionId,
      studentName: name,
      className: attendanceClass,
      date: attendanceDate,
      status: status as "Geldi" | "Gelmedi" | "İzinli"
    }));

    onAddAbsenteeism(records);
    setAttendanceSuccess(true);
    setTimeout(() => setAttendanceSuccess(false), 3000);
  };

  const handleExamSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!examScore || Number(examScore) < 0 || Number(examScore) > 100) return;

    const newExam: Exam = {
      institutionId,
      className: examClass,
      subject: examSubject,
      examName: examName.trim(),
      studentName: examStudent,
      score: Number(examScore),
      date: examDate
    };

    onAddExam(newExam);
    setExamScore("");
    setExamSuccess(true);
    setTimeout(() => setExamSuccess(false), 3000);
  };

  const handleHomeworkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hwDesc.trim() || !hwDueDate) return;

    const newHw: Homework = {
      institutionId,
      className: hwClass,
      subject: hwSubject,
      description: hwDesc.trim(),
      dueDate: hwDueDate,
      status: "Aktif",
      teacherName: user.name
    };

    onAddHomework(newHw);
    setHwDesc("");
    setHwDueDate("");
    setHwSuccess(true);
    setTimeout(() => setHwSuccess(false), 3000);
  };

  const handleAiQuestionGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setAiLoading(true);
    setAiError(null);
    setAiQuestions([]);
    setTestSaved(false);

    try {
      const response = await fetch("/api/gemini/generate-questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: aiSubject,
          topic: aiTopic,
          grade: aiGrade,
          difficulty: aiDifficulty,
          count: aiCount
        })
      });

      const data = await response.json();
      if (data.success && Array.isArray(data.questions)) {
        setAiQuestions(data.questions);
      } else if (data.error) {
        setAiError(data.error);
      } else {
        setAiError("Geçersiz formatta yapay zeka cevabı alındı. Lütfen tekrar deneyin.");
      }
    } catch (err: any) {
      setAiError("Sunucuya bağlanırken bir hata oluştu. Lütfen bütçenizi ve internetinizi kontrol edin.");
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans" id="teacher-dashboard">
      {/* Navbar */}
      <nav className="bg-slate-900 text-white shadow-md" id="teacher-navbar">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-600 rounded-xl text-white shadow">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-base leading-none block">Akıllı Öğretmen Asistanı</span>
              <span className="text-[10px] text-indigo-400 font-semibold block uppercase tracking-wider">Öğretmen Yönetim Paneli</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-slate-200">{user.name}</p>
              <p className="text-[10px] text-slate-400">Eğitmen / Sınıf Koordinatörü</p>
            </div>
            <button
              id="teacher-logout"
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
        {/* Left Tabs Menu */}
        <div className="lg:col-span-3 space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-1.5">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-3 mb-2.5 font-mono">ASİSTAN MODÜLLERİ</h3>
            
            <button
              id="teach-tab-attend"
              onClick={() => setActiveTab("attendance")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "attendance"
                  ? "bg-indigo-50 text-indigo-700 border-l-4 border-indigo-600"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Clipboard className="w-5 h-5" />
              Sınıf Yoklama Defteri
            </button>

            <button
              id="teach-tab-exam"
              onClick={() => setActiveTab("exams")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "exams"
                  ? "bg-indigo-50 text-indigo-700 border-l-4 border-indigo-600"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Award className="w-5 h-5" />
              Sınav Notları Girişi
            </button>

            <button
              id="teach-tab-hw"
              onClick={() => setActiveTab("homework")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "homework"
                  ? "bg-indigo-50 text-indigo-700 border-l-4 border-indigo-600"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <BookMarked className="w-5 h-5" />
              Ev Ödevleri Tanımlama
            </button>

            <button
              id="teach-tab-ai"
              onClick={() => setActiveTab("aiband")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "aiband"
                  ? "bg-indigo-50 text-indigo-700 border-l-4 border-indigo-600"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Sparkles className="w-5 h-5 text-indigo-600 animate-pulse" />
              Yapay Zeka Soru Bankası
            </button>
          </div>

          <div className="bg-slate-900 text-white p-5 rounded-2xl shadow relative overflow-hidden">
            <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-widest mb-1.5">Eğitmen İpucu</h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              Yapay Zeka Soru Bankası'nda hazırladığınız testlerin çözümlerini veli panelinden anında takip edebilirsiniz.
            </p>
          </div>
        </div>

        {/* Right Active Module Area */}
        <div className="lg:col-span-9 space-y-6">
          
          {/* TAB 1: Attendance List */}
          {activeTab === "attendance" && (
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-6" id="attendance-panel">
              <div className="border-b border-slate-100 pb-3 flex justify-between items-center flex-wrap gap-2">
                <div>
                  <h3 className="font-extrabold text-slate-900 text-lg flex items-center gap-2">
                    <Clipboard className="text-indigo-600 w-5.5 h-5.5" />
                    Dijital Yoklama Defteri
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">Yoklama durumlarını saniyeler içinde işaretleyin ve velileri bilgilendirin.</p>
                </div>
                
                <div className="flex gap-2 text-xs">
                  <select
                    value={attendanceClass}
                    onChange={(e) => setAttendanceClass(e.target.value)}
                    className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-slate-800 font-semibold outline-none"
                  >
                    <option value="12-A">12-A Sınıfı</option>
                    <option value="12-B">12-B Sınıfı</option>
                    <option value="11-A">11-A Sınıfı</option>
                  </select>
                  <input
                    type="date"
                    value={attendanceDate}
                    onChange={(e) => setAttendanceDate(e.target.value)}
                    className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-slate-800 outline-none"
                  />
                </div>
              </div>

              <form onSubmit={handleAttendanceSubmit} className="space-y-6">
                <div className="space-y-2.5">
                  {DEMO_STUDENTS.map((name) => (
                    <div key={name} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-slate-50 hover:bg-slate-100/80 border border-slate-150 rounded-2xl gap-3 transition-colors">
                      <span className="font-extrabold text-slate-900 text-sm">{name}</span>
                      
                      {/* Attendance Buttons Selection */}
                      <div className="flex gap-1.5">
                        {(["Geldi", "Gelmedi", "İzinli"] as const).map((status) => (
                          <button
                            key={status}
                            type="button"
                            onClick={() => setAttendanceStatuses(prev => ({ ...prev, [name]: status }))}
                            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                              attendanceStatuses[name] === status
                                ? status === "Geldi" ? "bg-emerald-600 text-white shadow-sm" :
                                  status === "Gelmedi" ? "bg-rose-600 text-white shadow-sm" : "bg-amber-500 text-white shadow-sm"
                                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                            }`}
                          >
                            {status}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between gap-4 pt-2">
                  <button
                    id="submit-attendance-btn"
                    type="submit"
                    className="bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold px-6 py-3 rounded-xl shadow-lg transition-all cursor-pointer flex items-center gap-2 hover:scale-[1.01]"
                  >
                    Yoklamayı Tamamla & Kaydet
                  </button>

                  {attendanceSuccess && (
                    <div className="p-3 bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs rounded-xl flex items-center gap-1.5 animate-bounce">
                      <Check className="w-4 h-4 text-emerald-600" />
                      Yoklama kaydedildi ve velilere bildirim gönderildi!
                    </div>
                  )}
                </div>
              </form>
            </div>
          )}

          {/* TAB 2: Exam Entry */}
          {activeTab === "exams" && (
            <div className="grid md:grid-cols-12 gap-6" id="exams-panel">
              {/* Add Grade Form */}
              <div className="md:col-span-5 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
                <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                  <Award className="text-indigo-600 w-5 h-5" />
                  Not Girişi Yap
                </h3>

                <form onSubmit={handleExamSubmit} className="space-y-3.5">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Ders</label>
                    <select
                      value={examSubject}
                      onChange={(e) => setExamSubject(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 outline-none"
                    >
                      <option value="Matematik">Matematik</option>
                      <option value="Fizik">Fizik</option>
                      <option value="Geometri">Geometri</option>
                      <option value="Kimya">Kimya</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Sınav Adı</label>
                    <input
                      type="text"
                      required
                      value={examName}
                      onChange={(e) => setExamName(e.target.value)}
                      placeholder="Örn: Klasik Sınav - 2"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Öğrenci</label>
                    <select
                      value={examStudent}
                      onChange={(e) => setExamStudent(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 outline-none"
                    >
                      {DEMO_STUDENTS.map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Puan (0-100)</label>
                    <input
                      type="number"
                      required
                      min={0}
                      max={100}
                      value={examScore}
                      onChange={(e) => setExamScore(e.target.value)}
                      placeholder="Örn: 92"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 outline-none"
                    />
                  </div>

                  <button
                    id="save-exam-btn"
                    type="submit"
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2.5 rounded-xl cursor-pointer shadow transition-all"
                  >
                    Notu Sisteme İşle
                  </button>
                </form>

                {examSuccess && (
                  <div className="p-3 bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs rounded-xl flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-emerald-600" />
                    Sınav notu sisteme işlendi!
                  </div>
                )}
              </div>

              {/* Exam grades overview list */}
              <div className="md:col-span-7 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
                <h3 className="font-bold text-slate-900 text-base mb-4 flex items-center gap-2">
                  <Clipboard className="text-indigo-600 w-5 h-5" />
                  Kayıtlı Sınav Notu Listesi ({exams.length})
                </h3>

                <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                  {exams.map((ex, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3.5 bg-slate-50 hover:bg-slate-100 border border-slate-100 rounded-xl text-xs transition-all">
                      <div>
                        <div className="flex items-center gap-1.5 mb-1">
                          <span className="font-extrabold text-slate-900 text-sm">{ex.studentName}</span>
                          <span className="bg-indigo-50 text-indigo-700 text-[9px] px-1.5 py-0.5 rounded font-bold uppercase">{ex.className}</span>
                        </div>
                        <p className="text-[10px] text-slate-500">{ex.subject} • {ex.examName} • {ex.date}</p>
                      </div>

                      <div className="text-right">
                        <span className={`text-base font-black px-3 py-1.5 rounded-xl ${
                          ex.score >= 85 ? "bg-emerald-50 text-emerald-700" :
                          ex.score >= 60 ? "bg-amber-50 text-amber-700" : "bg-rose-50 text-rose-700"
                        }`}>
                          {ex.score}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Homework Section */}
          {activeTab === "homework" && (
            <div className="grid md:grid-cols-12 gap-6" id="homework-panel">
              {/* Define Homework Form */}
              <div className="md:col-span-5 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
                <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                  <BookMarked className="text-indigo-600 w-5 h-5" />
                  Yeni Ödev Tanımla
                </h3>

                <form onSubmit={handleHomeworkSubmit} className="space-y-3.5">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Sınıf</label>
                    <select
                      value={hwClass}
                      onChange={(e) => setHwClass(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 outline-none"
                    >
                      <option value="12-A">12-A</option>
                      <option value="12-B">12-B</option>
                      <option value="11-A">11-A</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Ders</label>
                    <select
                      value={hwSubject}
                      onChange={(e) => setHwSubject(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 outline-none"
                    >
                      <option value="Matematik">Matematik</option>
                      <option value="Geometri">Geometri</option>
                      <option value="Fizik">Fizik</option>
                      <option value="Kimya">Kimya</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Son Teslim Tarihi</label>
                    <input
                      type="date"
                      required
                      value={hwDueDate}
                      onChange={(e) => setHwDueDate(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Ödev Detayı ve Açıklaması</label>
                    <textarea
                      required
                      rows={4}
                      value={hwDesc}
                      onChange={(e) => setHwDesc(e.target.value)}
                      placeholder="Örn: Trigonometri sayfa 45'teki ilk 10 soruyu çözüp deftere yazın."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-800 outline-none"
                    />
                  </div>

                  <button
                    id="save-hw-btn"
                    type="submit"
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2.5 rounded-xl cursor-pointer shadow transition-all"
                  >
                    Ödevi Yayınla
                  </button>
                </form>

                {hwSuccess && (
                  <div className="p-3 bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs rounded-xl flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-emerald-600" />
                    Ev ödevi başarıyla yayınlandı!
                  </div>
                )}
              </div>

              {/* Homework listings */}
              <div className="md:col-span-7 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
                <h3 className="font-bold text-slate-900 text-base mb-4 flex items-center gap-2">
                  <BookMarked className="text-indigo-600 w-5 h-5" />
                  Yayınlanan Ev Ödevleri ({homeworks.length})
                </h3>

                <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                  {homeworks.map((hw, idx) => (
                    <div key={idx} className="p-4 bg-slate-50 hover:bg-slate-100/80 border border-slate-150 rounded-2xl text-xs space-y-2 transition-colors">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-slate-900 text-sm">{hw.subject} Ödevi</span>
                          <span className="bg-indigo-50 text-indigo-700 text-[9px] px-1.5 py-0.5 rounded font-bold uppercase">{hw.className}</span>
                        </div>
                        <span className="text-slate-500 font-semibold text-[10px]">Teslim: {hw.dueDate}</span>
                      </div>
                      <p className="text-slate-700 italic font-medium leading-relaxed">"{hw.description}"</p>
                      {hw.feedback && (
                        <div className="bg-indigo-50 text-indigo-800 p-2 rounded-xl text-[10px]">
                          <b>Öğretmen Geri Bildirimi:</b> {hw.feedback}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: AI Question Generator */}
          {activeTab === "aiband" && (
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-6" id="aiband-panel">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="font-extrabold text-slate-900 text-lg flex items-center gap-2">
                  <Sparkles className="text-indigo-600 w-5.5 h-5.5" />
                  Yapay Zeka Destekli Soru Bankası Modülü
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Saniyeler içinde branş, konu ve seviyeye uygun özelleştirilmiş test soruları ve çözümleri oluşturun.</p>
              </div>

              {/* Generator selection form */}
              <form onSubmit={handleAiQuestionGenerate} className="grid sm:grid-cols-5 gap-3 items-end bg-slate-50 p-4 border border-slate-200/60 rounded-2xl">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider">Ders</label>
                  <select
                    value={aiSubject}
                    onChange={(e) => setAiSubject(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-800 outline-none"
                  >
                    <option value="Matematik">Matematik</option>
                    <option value="Fizik">Fizik</option>
                    <option value="Kimya">Kimya</option>
                    <option value="Biyoloji">Biyoloji</option>
                    <option value="Geometri">Geometri</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider">Konu</label>
                  <input
                    type="text"
                    required
                    value={aiTopic}
                    onChange={(e) => setAiTopic(e.target.value)}
                    placeholder="Örn: Türev"
                    className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-800 outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider">Sınıf</label>
                  <select
                    value={aiGrade}
                    onChange={(e) => setAiGrade(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-800 outline-none"
                  >
                    <option value="12">12. Sınıf</option>
                    <option value="11">11. Sınıf</option>
                    <option value="10">10. Sınıf</option>
                    <option value="9">9. Sınıf</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider">Zorluk Seviyesi</label>
                  <select
                    value={aiDifficulty}
                    onChange={(e) => setAiDifficulty(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-800 outline-none"
                  >
                    <option value="Kolay">Kolay Seviye</option>
                    <option value="Orta">Orta Seviye</option>
                    <option value="Zor">Zor Seviye</option>
                    <option value="Olimpiyat">İleri (Olimpiyat)</option>
                  </select>
                </div>

                <button
                  id="generate-ai-questions"
                  type="submit"
                  disabled={aiLoading}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-2.5 rounded-xl cursor-pointer shadow transition-all flex items-center justify-center gap-1"
                >
                  <Sparkles className="w-4 h-4 shrink-0" />
                  {aiLoading ? "Üretiliyor..." : "Soru Üret"}
                </button>
              </form>

              {/* Error messages */}
              {aiError && (
                <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl flex items-center gap-2">
                  <span><b>Hata:</b> {aiError}</span>
                </div>
              )}

              {/* Generated questions mockup rendering */}
              {aiQuestions.length > 0 && (
                <div className="space-y-6 border border-slate-200 rounded-3xl p-6 bg-slate-50/50" id="exam-sheet-preview">
                  <div className="flex justify-between items-center border-b border-slate-200 pb-3">
                    <div>
                      <h4 className="font-extrabold text-slate-900 text-sm uppercase">Yapay Zeka Sınav Kağıdı Önizlemesi</h4>
                      <p className="text-[10px] text-slate-500 mt-0.5">{aiSubject} Sınavı • {aiTopic} • Seviye: {aiDifficulty}</p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        id="save-ai-test-btn"
                        onClick={() => setTestSaved(true)}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 shadow cursor-pointer transition-all"
                      >
                        <Save className="w-3.5 h-3.5" />
                        {testSaved ? "Sınav Kaydedildi" : "Soru Bankasına Ekle"}
                      </button>
                    </div>
                  </div>

                  {testSaved && (
                    <div className="p-3 bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs rounded-xl flex items-center gap-1.5 animate-pulse">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Test başarıyla kurumun dijital soru bankasına kaydedildi!
                    </div>
                  )}

                  {/* Render list of multiple choices */}
                  <div className="space-y-5">
                    {aiQuestions.map((q, qidx) => (
                      <div key={qidx} className="bg-white p-4 sm:p-5 border border-slate-150 rounded-2xl space-y-3 shadow-sm">
                        <p className="font-bold text-slate-900 text-sm">
                          Soru {qidx + 1}: {q.question}
                        </p>

                        <div className="grid sm:grid-cols-2 gap-2">
                          {q.options.map((opt, oidx) => {
                            const isCorrect = opt === q.correctAnswer;
                            return (
                              <div
                                key={oidx}
                                className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
                                  isCorrect
                                    ? "bg-emerald-50 border-emerald-300 text-emerald-800 font-bold"
                                    : "bg-slate-50 border-slate-150 text-slate-700"
                                }`}
                              >
                                <span className="w-5 h-5 bg-white border border-slate-300 text-slate-600 rounded-full flex items-center justify-center font-bold text-[10px]">
                                  {String.fromCharCode(65 + oidx)}
                                </span>
                                {opt}
                              </div>
                            );
                          })}
                        </div>

                        {/* Explanations */}
                        <div className="mt-3.5 pt-3.5 border-t border-dashed border-slate-200 text-xs">
                          <p className="text-emerald-700 font-bold flex items-center gap-1">
                            <Check className="w-4 h-4" />
                            Doğru Cevap: {q.correctAnswer}
                          </p>
                          <p className="text-slate-500 mt-1 leading-relaxed">
                            <b>Çözüm Analizi:</b> {q.explanation}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
