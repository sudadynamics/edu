import React, { useState, useEffect } from "react";
import {
  collection,
  onSnapshot,
  setDoc,
  doc,
  addDoc,
  updateDoc,
  getDoc,
  getDocFromServer
} from "firebase/firestore";
import { db } from "./firebase";
import { seedDatabase } from "./seed";
import {
  User,
  Institution,
  PortalContent,
  Ledger,
  Schedule,
  Absenteeism,
  Exam,
  Homework,
  Appointment,
  Payment
} from "./types";

// Component imports
import LandingPage from "./components/LandingPage";
import Login from "./components/Login";
import SuperAdminDashboard from "./components/SuperAdminDashboard";
import DirectorDashboard from "./components/DirectorDashboard";
import TeacherDashboard from "./components/TeacherDashboard";
import ParentDashboard from "./components/ParentDashboard";

export default function App() {
  // Navigation State
  const [view, setView] = useState<"landing" | "login" | "dashboard">("landing");
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Firestore Data States
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [portalContent, setPortalContent] = useState<PortalContent[]>([]);
  const [ledger, setLedger] = useState<Ledger[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [absenteeism, setAbsenteeism] = useState<Absenteeism[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [homeworks, setHomeworks] = useState<Homework[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);

  // DB Connection Verification Check
  useEffect(() => {
    async function initDbAndSeed() {
      // Validate Firestore Connection
      try {
        await getDocFromServer(doc(db, "test", "connection"));
      } catch (error: any) {
        if (error instanceof Error && error.message.includes("client is offline")) {
          console.error("Please check your Firebase configuration.");
        }
      }

      // Seed Database on Initial Boot
      await seedDatabase();
    }
    initDbAndSeed();
  }, []);

  // Hydrate states with Real-Time Firestore snapshots
  useEffect(() => {
    const unsubInsts = onSnapshot(collection(db, "institutions"), (snap) => {
      const list: Institution[] = [];
      snap.forEach((d) => {
        list.push({ id: d.id, ...d.data() } as Institution);
      });
      setInstitutions(list);
    });

    const unsubContent = onSnapshot(collection(db, "portal_content"), (snap) => {
      const list: PortalContent[] = [];
      snap.forEach((d) => {
        list.push({ id: d.id, ...d.data() } as PortalContent);
      });
      setPortalContent(list);
    });

    const unsubLedger = onSnapshot(collection(db, "revenue_expense"), (snap) => {
      const list: Ledger[] = [];
      snap.forEach((d) => {
        list.push({ id: d.id, ...d.data() } as Ledger);
      });
      setLedger(list);
    });

    const unsubSchedules = onSnapshot(collection(db, "schedules"), (snap) => {
      const list: Schedule[] = [];
      snap.forEach((d) => {
        list.push({ id: d.id, ...d.data() } as Schedule);
      });
      setSchedules(list);
    });

    const unsubAbsenteeism = onSnapshot(collection(db, "absenteeism"), (snap) => {
      const list: Absenteeism[] = [];
      snap.forEach((d) => {
        list.push({ id: d.id, ...d.data() } as Absenteeism);
      });
      setAbsenteeism(list);
    });

    const unsubExams = onSnapshot(collection(db, "exams"), (snap) => {
      const list: Exam[] = [];
      snap.forEach((d) => {
        list.push({ id: d.id, ...d.data() } as Exam);
      });
      setExams(list);
    });

    const unsubHomeworks = onSnapshot(collection(db, "homeworks"), (snap) => {
      const list: Homework[] = [];
      snap.forEach((d) => {
        list.push({ id: d.id, ...d.data() } as Homework);
      });
      setHomeworks(list);
    });

    const unsubApps = onSnapshot(collection(db, "appointments"), (snap) => {
      const list: Appointment[] = [];
      snap.forEach((d) => {
        list.push({ id: d.id, ...d.data() } as Appointment);
      });
      setAppointments(list);
    });

    const unsubPayments = onSnapshot(collection(db, "payments"), (snap) => {
      const list: Payment[] = [];
      snap.forEach((d) => {
        list.push({ id: d.id, ...d.data() } as Payment);
      });
      setPayments(list);
    });

    return () => {
      unsubInsts();
      unsubContent();
      unsubLedger();
      unsubSchedules();
      unsubAbsenteeism();
      unsubExams();
      unsubHomeworks();
      unsubApps();
      unsubPayments();
    };
  }, []);

  // Auth Handlers
  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    setView("dashboard");
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setView("landing");
  };

  // Mutator Actions linked with Firestore
  const handleAddInstitution = async (inst: Institution) => {
    try {
      await setDoc(doc(db, "institutions", inst.id), inst);
    } catch (err) {
      console.error("Error adding institution:", err);
    }
  };

  const handleUpdatePortalContent = async (key: string, value: string) => {
    try {
      await setDoc(doc(db, "portal_content", key), {
        key,
        value,
        section: "homepage"
      });
    } catch (err) {
      console.error("Error updating portal content:", err);
    }
  };

  const handleAddLedgerItem = async (item: Ledger) => {
    try {
      const id = "led-" + Date.now();
      await setDoc(doc(db, "revenue_expense", id), item);

      // Increment overall stats on Institution
      const instRef = doc(db, "institutions", item.institutionId);
      const docSnap = await getDoc(instRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (item.type === "revenue") {
          await updateDoc(instRef, { revenue: (data.revenue || 0) + item.amount });
        } else {
          await updateDoc(instRef, { expense: (data.expense || 0) + item.amount });
        }
      }
    } catch (err) {
      console.error("Error adding ledger item:", err);
    }
  };

  const handleAddAbsenteeism = async (records: Absenteeism[]) => {
    try {
      for (const rec of records) {
        const id = `abs-${rec.studentName}-${Date.now()}`;
        await setDoc(doc(db, "absenteeism", id), rec);
      }
    } catch (err) {
      console.error("Error adding absenteeism:", err);
    }
  };

  const handleAddExam = async (ex: Exam) => {
    try {
      const id = "ex-" + Date.now();
      await setDoc(doc(db, "exams", id), ex);
    } catch (err) {
      console.error("Error adding exam score:", err);
    }
  };

  const handleAddHomework = async (hw: Homework) => {
    try {
      const id = "hw-" + Date.now();
      await setDoc(doc(db, "homeworks", id), hw);
    } catch (err) {
      console.error("Error adding homework:", err);
    }
  };

  const handleAddAppointment = async (app: Appointment) => {
    try {
      const id = "app-" + Date.now();
      await setDoc(doc(db, "appointments", id), app);
    } catch (err) {
      console.error("Error booking appointment:", err);
    }
  };

  const handleMakePayment = async (payId: string, amount: number) => {
    try {
      await updateDoc(doc(db, "payments", payId), { status: "Ödendi" });

      // Add to overall revenue
      const instRef = doc(db, "institutions", currentUser?.institutionId || "inst-1");
      const docSnap = await getDoc(instRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        await updateDoc(instRef, { revenue: (data.revenue || 0) + amount });
      }

      // Record to ledger
      const ledgerId = "led-" + Date.now();
      await setDoc(doc(db, "revenue_expense", ledgerId), {
        institutionId: currentUser?.institutionId || "inst-1",
        type: "revenue",
        category: "Eğitim Ücretleri",
        amount: amount,
        date: new Date().toISOString().split("T")[0],
        description: `${currentUser?.name || "Veli"} Tarafından Ödenen Taksit`
      });
    } catch (err) {
      console.error("Error making payment:", err);
    }
  };

  return (
    <div className="w-full h-full min-h-screen bg-slate-50 text-slate-800 flex flex-col">
      {/* 1. Unauthenticated: Landing Page */}
      {view === "landing" && (
        <LandingPage
          portalContent={portalContent}
          onLoginClick={() => setView("login")}
        />
      )}

      {/* 2. Unauthenticated: Login Panel */}
      {view === "login" && (
        <Login
          onLoginSuccess={handleLoginSuccess}
          onBackToLanding={() => setView("landing")}
        />
      )}

      {/* 3. Authenticated: Dashboard router */}
      {view === "dashboard" && currentUser && (
        <>
          {currentUser.role === "sistem_admin" && (
            <SuperAdminDashboard
              user={currentUser}
              institutions={institutions}
              portalContent={portalContent}
              onLogout={handleLogout}
              onAddInstitution={handleAddInstitution}
              onUpdatePortalContent={handleUpdatePortalContent}
            />
          )}

          {currentUser.role === "mudur" && (
            <DirectorDashboard
              user={currentUser}
              institutions={institutions}
              ledger={ledger}
              schedules={schedules}
              absenteeism={absenteeism}
              onLogout={handleLogout}
              onAddLedgerItem={handleAddLedgerItem}
            />
          )}

          {currentUser.role === "ogretmen" && (
            <TeacherDashboard
              user={currentUser}
              exams={exams}
              homeworks={homeworks}
              onLogout={handleLogout}
              onAddAbsenteeism={handleAddAbsenteeism}
              onAddExam={handleAddExam}
              onAddHomework={handleAddHomework}
            />
          )}

          {currentUser.role === "veli" && (
            <ParentDashboard
              user={currentUser}
              absenteeism={absenteeism}
              homeworks={homeworks}
              appointments={appointments}
              payments={payments}
              onLogout={handleLogout}
              onAddAppointment={handleAddAppointment}
              onMakePayment={handleMakePayment}
            />
          )}
        </>
      )}
    </div>
  );
}
