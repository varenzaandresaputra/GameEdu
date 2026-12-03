import { useEffect, useState } from "react";
import Sidebar from "./components/Sidebar";
import AuthView from "./components/AuthView";
import DashboardView from "./components/DashboardView";
import BankSoalView from "./components/BankSoalView";
import TambahSoalForm from "./components/TambahSoalForm";
import SmartboardView from "./components/SmartboardView";
import TerritoryGridView from "./components/TerritoryGridView";
import MobilePreviewView from "./components/MobilePreviewView";
import {
  initialQuestions,
  initialSessions,
  sessionHistory,
} from "./data/initialData";
import "./index.css";
import "./App.css";

const STORAGE_KEY = "eduquest_gameedu_v1";

const members = [
  { id: 1, name: "Varenza Andre Saputra", nim: "2455202073" },
  { id: 2, name: "Ilham Alfiando", nim: "2455202032" },
  { id: 3, name: "Dendi Perdiansah", nim: "2455202020" },
  { id: 4, name: "Apri Yansyah", nim: "2455202010" },
];

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [activeMenu, setActiveMenu] = useState("dashboard");
  const [sessions] = useState(initialSessions);
  const [questions, setQuestions] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : initialQuestions;
    } catch {
      return initialQuestions;
    }
  });
  const [notice, setNotice] = useState("");

  const activeClass = {
    name: currentUser?.className || "XII MIPA 1",
    students: 30,
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(questions));
    } catch {
      // Abaikan jika penyimpanan browser diblokir
    }
  }, [questions]);

  const showNotice = (msg) => {
    setNotice(msg);
    setTimeout(() => {
      setNotice((prev) => (prev === msg ? "" : prev));
    }, 3000);
  };

  const handleLoginSuccess = (profile) => {
    setCurrentUser(profile);
    setActiveMenu("dashboard");
    showNotice(`Selamat datang, ${profile.name} (${profile.role}).`);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActiveMenu("dashboard");
  };

  const handleAddQuestion = (newQuestion) => {
    setQuestions((prev) => [newQuestion, ...prev]);
    setActiveMenu("bank-soal");
    showNotice("Soal baru berhasil ditambahkan ke Bank soal.");
  };

  const handleDeleteQuestion = (id) => {
    setQuestions((prev) => prev.filter((item) => item.id !== id));
    showNotice("Soal dihapus dari Bank soal.");
  };

  const handleResetDefault = () => {
    setQuestions(initialQuestions);
    showNotice("Contoh soal dikembalikan ke bawaan.");
  };

  const hotsCount = questions.filter((q) =>
    ["C4", "C5", "C6"].includes(q.bloom)
  ).length;
  const hotsPercent =
    questions.length > 0 ? Math.round((hotsCount / questions.length) * 100) : 0;

  if (!currentUser) {
    return (
      <AuthView
        defaultClassName={activeClass.name}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  return (
    <div className="layout">
      <Sidebar
        activeMenu={activeMenu}
        onSelectMenu={setActiveMenu}
        activeClass={activeClass}
        history={sessionHistory}
      />

      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>GameEdu · Dashboard Interaktif</h1>
            <p>
              {currentUser.name} ({currentUser.role}) · Ruang {activeClass.name}
            </p>
          </div>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <button
              type="button"
              className="auth-secondary-btn"
              onClick={handleLogout}
            >
              Keluar
            </button>
          </div>
        </header>

        {notice && (
          <div className="alert success" role="status">
            {notice}
          </div>
        )}

        {activeMenu === "dashboard" && (
          <DashboardView
            questions={questions}
            questionsCount={questions.length}
            hotsPercent={hotsPercent}
            onGoBankSoal={() => setActiveMenu("bank-soal")}
            onGoTambahSoal={() => setActiveMenu("tambah-soal")}
            onOpenMode={(modeMenu) => setActiveMenu(modeMenu)}
          />
        )}

        {activeMenu === "bank-soal" && (
          <BankSoalView
            questions={questions}
            onGoTambahSoal={() => setActiveMenu("tambah-soal")}
            onDeleteQuestion={handleDeleteQuestion}
            onResetDefault={handleResetDefault}
          />
        )}

        {activeMenu === "tambah-soal" && (
          <TambahSoalForm
            onAddQuestion={handleAddQuestion}
            onCancel={() => setActiveMenu("bank-soal")}
          />
        )}

        {activeMenu === "sesi-game" && (
          <SmartboardView
            sessions={sessions}
            history={sessionHistory}
            activeClass={activeClass}
            onOpenGame={() => setActiveMenu("territory-grid")}
          />
        )}

        {activeMenu === "smartboard" && (
          <SmartboardView
            sessions={sessions}
            history={sessionHistory}
            activeClass={activeClass}
            onOpenGame={() => setActiveMenu("territory-grid")}
          />
        )}

        {activeMenu === "territory-grid" && (
          <TerritoryGridView questions={questions} />
        )}

        {activeMenu === "mobile" && <MobilePreviewView questions={questions} />}

        {(activeMenu === "kelas-siswa" ||
          activeMenu === "laporan" ||
          activeMenu === "pengaturan") && (
          <section className="card">
            <h2>
              {activeMenu === "kelas-siswa" &&
                `Kelas & siswa (${activeClass.name})`}
              {activeMenu === "laporan" && "Laporan hasil belajar"}
              {activeMenu === "pengaturan" && "Pengaturan GameEdu"}
            </h2>
            <p>
              Anggota terdaftar di rombel <strong>{activeClass.name}</strong>{" "}
              (terbagi dalam Tim Garuda, Rajawali, Elang, dan Merpati):
            </p>
            <ul>
              {members.map((member) => (
                <li key={member.id}>
                  <strong>{member.name}</strong> ({member.nim})
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
    </div>
  );
}