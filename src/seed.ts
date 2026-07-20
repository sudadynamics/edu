import { getDoc, setDoc, doc } from "firebase/firestore";
import { db } from "./firebase";
import { Institution, User, PortalContent, Ledger, Schedule, Absenteeism, Exam, Homework, Appointment, Payment } from "./types";

const INITIAL_INSTITUTIONS: Institution[] = [
  {
    id: "inst-1",
    name: "Atatürk Anadolu Lisesi",
    type: "Okul",
    city: "İstanbul",
    studentCount: 450,
    teacherCount: 32,
    revenue: 1540000,
    expense: 980000,
    isActive: true
  },
  {
    id: "inst-2",
    name: "Bilim Kurs Merkezi",
    type: "Kurs",
    city: "Ankara",
    studentCount: 240,
    teacherCount: 18,
    revenue: 840000,
    expense: 520000,
    isActive: true
  },
  {
    id: "inst-3",
    name: "Delta Dershanesi",
    type: "Dershane",
    city: "İzmir",
    studentCount: 310,
    teacherCount: 22,
    revenue: 1120000,
    expense: 710000,
    isActive: true
  }
];

const INITIAL_USERS: User[] = [
  {
    username: "admin",
    password: "123",
    role: "sistem_admin",
    name: "Ahmet Yılmaz (Sistem Yöneticisi)"
  },
  {
    username: "mudur",
    password: "123",
    role: "mudur",
    name: "Mustafa Kaya (Okul Müdürü)",
    institutionId: "inst-1"
  },
  {
    username: "ogretmen",
    password: "123",
    role: "ogretmen",
    name: "Selin Demir (Matematik Öğretmeni)",
    institutionId: "inst-1"
  },
  {
    username: "veli",
    password: "123",
    role: "veli",
    name: "Hakan Can (Veli)",
    institutionId: "inst-1",
    studentName: "Caner Can"
  }
];

const INITIAL_PORTAL_CONTENT: PortalContent[] = [
  { key: "hero_title", value: "Eğitimde Premium Yönetim ve Yapay Zeka Dönemi", section: "homepage" },
  { key: "hero_subtitle", value: "Özel okullar, kurslar ve dershaneler için geliştirilmiş; müdür, öğretmen ve velileri buluşturan yapay zeka destekli yeni nesil portal.", section: "homepage" },
  { key: "footer_text", value: "© 2026 Premium Eğitim Yönetim Portalı. Tüm hakları saklıdır.", section: "homepage" },
  { key: "announcement_title", value: "Yeni Eğitim Dönemi Kayıtları Başladı", section: "homepage" },
  { key: "announcement_text", value: "Kurumlarımız bünyesinde 2026-2027 eğitim-öğretim yılı erken kayıt dönemi avantajlı fiyatlarla başlamıştır.", section: "homepage" }
];

const INITIAL_LEDGER: Ledger[] = [
  { institutionId: "inst-1", type: "revenue", category: "Eğitim Ücretleri", amount: 1200000, date: "2026-06-15", description: "Yıllık kayıt ödemeleri" },
  { institutionId: "inst-1", type: "revenue", category: "Yemekhane", amount: 240000, date: "2026-06-20", description: "Yemekhane abonelikleri" },
  { institutionId: "inst-1", type: "revenue", category: "Servis Gelirleri", amount: 100000, date: "2026-06-25", description: "Servis anlaşmaları" },
  { institutionId: "inst-1", type: "expense", category: "Öğretmen Maaşları", amount: 650000, date: "2026-07-01", description: "Haziran ayı personel gideri" },
  { institutionId: "inst-1", type: "expense", category: "Kira Bedeli", amount: 180000, date: "2026-07-01", description: "Bina kira ödemesi" },
  { institutionId: "inst-1", type: "expense", category: "Fatura & Enerji", amount: 50000, date: "2026-07-05", description: "Elektrik, su, internet faturaları" },
  { institutionId: "inst-1", type: "expense", category: "Tanıtım & Reklam", amount: 100000, date: "2026-07-10", description: "Dijital pazarlama kampanyaları" }
];

const INITIAL_SCHEDULES: Schedule[] = [
  { institutionId: "inst-1", className: "12-A", teacherName: "Selin Demir", subject: "Matematik", day: "Pazartesi", time: "09:00 - 09:40", efficiency: 92 },
  { institutionId: "inst-1", className: "12-A", teacherName: "Selin Demir", subject: "Matematik", day: "Pazartesi", time: "09:50 - 10:30", efficiency: 88 },
  { institutionId: "inst-1", className: "12-B", teacherName: "Selin Demir", subject: "Geometri", day: "Salı", time: "10:40 - 11:20", efficiency: 85 },
  { institutionId: "inst-1", className: "11-A", teacherName: "Hakan Yurt", subject: "Fizik", day: "Çarşamba", time: "11:30 - 12:10", efficiency: 78 },
  { institutionId: "inst-1", className: "12-A", teacherName: "Selin Demir", subject: "Matematik", day: "Perşembe", time: "13:30 - 14:10", efficiency: 95 },
  { institutionId: "inst-1", className: "10-C", teacherName: "Merve Koç", subject: "Kimya", day: "Cuma", time: "14:20 - 15:00", efficiency: 74 }
];

const INITIAL_ABSENTEEISM: Absenteeism[] = [
  { institutionId: "inst-1", studentName: "Caner Can", date: "2026-07-15", status: "Gelmedi", className: "12-A" },
  { institutionId: "inst-1", studentName: "Defne Şen", date: "2026-07-15", status: "Geldi", className: "12-A" },
  { institutionId: "inst-1", studentName: "Kerem Tek", date: "2026-07-15", status: "İzinli", className: "12-A" },
  { institutionId: "inst-1", studentName: "Caner Can", date: "2026-07-16", status: "Geldi", className: "12-A" },
  { institutionId: "inst-1", studentName: "Mert Yüce", date: "2026-07-16", status: "Gelmedi", className: "12-A" }
];

const INITIAL_EXAMS: Exam[] = [
  { institutionId: "inst-1", className: "12-A", subject: "Matematik", examName: "TYT Deneme - 1", studentName: "Caner Can", score: 85, date: "2026-07-10" },
  { institutionId: "inst-1", className: "12-A", subject: "Matematik", examName: "TYT Deneme - 1", studentName: "Defne Şen", score: 94, date: "2026-07-10" },
  { institutionId: "inst-1", className: "12-A", subject: "Matematik", examName: "TYT Deneme - 1", studentName: "Kerem Tek", score: 72, date: "2026-07-10" },
  { institutionId: "inst-1", className: "12-A", subject: "Matematik", examName: "Klasik Sınav - 1", studentName: "Caner Can", score: 90, date: "2026-07-12" }
];

const INITIAL_HOMEWORKS: Homework[] = [
  { institutionId: "inst-1", className: "12-A", subject: "Matematik", description: "Trigonometri sayfa 45-50 arasındaki tüm sorular çözülecek.", dueDate: "2026-07-22", status: "Aktif", teacherName: "Selin Demir", feedback: "Caner ödevi zamanında tamamladı, çözümler çok başarılı." },
  { institutionId: "inst-1", className: "12-A", subject: "Geometri", description: "Çemberde açılar konusu çalışma kağıdı teslimi.", dueDate: "2026-07-24", status: "Aktif", teacherName: "Selin Demir" }
];

const INITIAL_APPOINTMENTS: Appointment[] = [
  { institutionId: "inst-1", teacherName: "Selin Demir", parentName: "Hakan Can", studentName: "Caner Can", date: "2026-07-23", time: "15:30", status: "Bekliyor", topic: "Matematik Dersindeki Gelişim ve Deneme Sonuçları" },
  { institutionId: "inst-1", teacherName: "Selin Demir", parentName: "Hakan Can", studentName: "Caner Can", date: "2026-07-18", time: "14:00", status: "Onaylandı", topic: "Genel ders içi durum ve odaklanma konusu" }
];

const INITIAL_PAYMENTS: Payment[] = [
  { institutionId: "inst-1", parentName: "Hakan Can", amount: 15000, dueDate: "2026-08-01", status: "Bekliyor", description: "Ağustos Ayı Taksit Ödemesi" },
  { institutionId: "inst-1", parentName: "Hakan Can", amount: 15000, dueDate: "2026-07-01", status: "Ödendi", description: "Temmuz Ayı Taksit Ödemesi" }
];

export async function seedDatabase() {
  // The seed flag lives in Firestore (not localStorage) so that ALL visitors
  // share the same "already seeded" state. A localStorage flag only prevents
  // reseeding in the browser that ran it once; anyone opening the site in a
  // new browser/incognito window would re-run seedDatabase() and overwrite
  // live revenue/expense/attendance data that users had already added.
  const seedFlagRef = doc(db, "meta", "seed_v1");
  const seedFlagSnap = await getDoc(seedFlagRef);
  if (seedFlagSnap.exists()) {
    return;
  }

  console.log("Seeding Database...");

  try {
    // Seed Institutions
    for (const inst of INITIAL_INSTITUTIONS) {
      await setDoc(doc(db, "institutions", inst.id), inst);
    }

    // Seed Users
    for (const user of INITIAL_USERS) {
      // Use username as doc ID for simplicity in credentials auth
      await setDoc(doc(db, "users", user.username), user);
    }

    // Seed Portal Content
    for (const content of INITIAL_PORTAL_CONTENT) {
      await setDoc(doc(db, "portal_content", content.key), content);
    }

    // Seed Ledger
    for (let i = 0; i < INITIAL_LEDGER.length; i++) {
      await setDoc(doc(db, "revenue_expense", `led-${i}`), INITIAL_LEDGER[i]);
    }

    // Seed Schedules
    for (let i = 0; i < INITIAL_SCHEDULES.length; i++) {
      await setDoc(doc(db, "schedules", `sch-${i}`), INITIAL_SCHEDULES[i]);
    }

    // Seed Absenteeism
    for (let i = 0; i < INITIAL_ABSENTEEISM.length; i++) {
      await setDoc(doc(db, "absenteeism", `abs-${i}`), INITIAL_ABSENTEEISM[i]);
    }

    // Seed Exams
    for (let i = 0; i < INITIAL_EXAMS.length; i++) {
      await setDoc(doc(db, "exams", `ex-${i}`), INITIAL_EXAMS[i]);
    }

    // Seed Homeworks
    for (let i = 0; i < INITIAL_HOMEWORKS.length; i++) {
      await setDoc(doc(db, "homeworks", `hw-${i}`), INITIAL_HOMEWORKS[i]);
    }

    // Seed Appointments
    for (let i = 0; i < INITIAL_APPOINTMENTS.length; i++) {
      await setDoc(doc(db, "appointments", `app-${i}`), INITIAL_APPOINTMENTS[i]);
    }

    // Seed Payments
    for (let i = 0; i < INITIAL_PAYMENTS.length; i++) {
      await setDoc(doc(db, "payments", `pay-${i}`), INITIAL_PAYMENTS[i]);
    }

    await setDoc(seedFlagRef, { seededAt: new Date().toISOString() });
    console.log("Seeding Completed Successfully!");
  } catch (error) {
    console.error("Error Seeding Database:", error);
  }
}
