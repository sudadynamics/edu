export type UserRole = "sistem_admin" | "mudur" | "ogretmen" | "veli";

export interface User {
  id?: string;
  username: string;
  password?: string;
  role: UserRole;
  name: string;
  institutionId?: string;
  studentName?: string;
}

export interface Institution {
  id: string;
  name: string;
  type: string; // 'Okul' | 'Kurs' | 'Dershane'
  city: string;
  studentCount: number;
  teacherCount: number;
  revenue: number;
  expense: number;
  isActive: boolean;
}

export interface PortalContent {
  id?: string;
  key: string;
  value: string;
  section: string;
}

export interface Ledger {
  id?: string;
  institutionId: string;
  type: "revenue" | "expense";
  category: string;
  amount: number;
  date: string;
  description: string;
}

export interface Schedule {
  id?: string;
  institutionId: string;
  className: string;
  teacherName: string;
  subject: string;
  day: string; // 'Pazartesi', etc.
  time: string; // '09:00 - 09:40', etc.
  efficiency: number; // 0 - 100 percentage
}

export interface Absenteeism {
  id?: string;
  institutionId: string;
  studentName: string;
  date: string;
  status: "Geldi" | "Gelmedi" | "İzinli";
  className: string;
}

export interface Exam {
  id?: string;
  institutionId: string;
  className: string;
  subject: string;
  examName: string;
  studentName: string;
  score: number;
  date: string;
}

export interface Homework {
  id?: string;
  institutionId: string;
  className: string;
  subject: string;
  description: string;
  dueDate: string;
  status: string; // 'Aktif' | 'Tamamlandı'
  teacherName: string;
  feedback?: string;
}

export interface Appointment {
  id?: string;
  institutionId: string;
  teacherName: string;
  parentName: string;
  studentName: string;
  date: string;
  time: string;
  status: "Bekliyor" | "Onaylandı" | "Reddedildi";
  topic: string;
}

export interface Payment {
  id?: string;
  institutionId: string;
  parentName: string;
  amount: number;
  dueDate: string;
  status: "Ödendi" | "Bekliyor";
  description: string;
}

export interface Question {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}
