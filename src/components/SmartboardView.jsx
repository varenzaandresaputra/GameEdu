import { useEffect, useMemo, useState } from "react";
import "./SmartboardView.css";

const SMARTBOARD_SESSIONS = [
  {
    id: "sb-ses-1",
    code: "SC",
    tone: "amber",
    title: "Speed Clash",
    meta: "Bab 3 · Barisan dan deret · 10 soal · mode Latihan",
  },
  {
    id: "sb-ses-2",
    code: "TG",
    tone: "blue",
    title: "Territory Grid",
    meta: "Bab 2 · Fungsi · 12 soal · mode Arena (tim)",
  },
  {
    id: "sb-ses-3",
    code: "SC",
    tone: "amber",
    title: "Speed Clash",
    meta: "Bab 3 · Latihan remedial · 8 soal · mode Latihan",
  },
];

const DEFAULT_HOST_QUESTIONS = [
  {
    id: "hq-1",
    prompt: "Tabungan naik Rp5.000 per minggu dari Rp20.000. Kapan mencapai Rp100.000?",
    options: [
      { key: "A", text: "16 minggu", tone: "blue" },
      { key: "B", text: "20 minggu", tone: "orange" },
      { key: "C", text: "15 minggu", tone: "teal" },
      { key: "D", text: "18 minggu", tone: "indigo" },
    ],
    answered: 14,
  },
  {
    id: "hq-2",
    prompt: "Model mana yang cocok untuk pertumbuhan bakteri: aritmetika atau geometri?",
    options: [
      { key: "A", text: "Geometri (rasio tetap)", tone: "blue" },
      { key: "B", text: "Aritmetika (selisih tetap)", tone: "orange" },
      { key: "C", text: "Konstan", tone: "teal" },
      { key: "D", text: "Linear menurun", tone: "indigo" },
    ],
    answered: 16,
  },
  {
    id: "hq-3",
    prompt: "Jumlah 10 suku pertama deret 2 + 4 + 6 + ... adalah?",
    options: [
      { key: "A", text: "100", tone: "blue" },
      { key: "B", text: "110", tone: "orange" },
      { key: "C", text: "90", tone: "teal" },
      { key: "D", text: "120", tone: "indigo" },
    ],
    answered: 18,
  },
];

const LEADERBOARD_ROWS = [
  { rank: 1, name: "Tim Komering", score: 860 },
  { rank: 2, name: "Rara", score: 820 },
  { rank: 3, name: "Dimas", score: 790 },
  { rank: 4, name: "Salsa", score: 760 },
  { rank: 5, name: "Fajar", score: 700 },
];

const CLASS_CHOICES = ["XI IPA 2", "XII MIPA 1", "X IPA 1", "XI IPA 1"];

export default function SmartboardView({
  currentUser,
  activeClass,
  history = [],
  questions = [],
  onOpenGame,
}) {
  // Mulai dari "login" agar layar "Masuk sebagai guru" langsung terlihat
  const [stage, setStage] = useState("login");
  const [emailInput, setEmailInput] = useState(currentUser?.email || "");
  const [passwordInput, setPasswordInput] = useState("••••••••");
  const [autoLogoutChecked, setAutoLogoutChecked] = useState(true);

  const [className, setClassName] = useState(activeClass?.name || "XI IPA 2");
  const [studentCount, setStudentCount] = useState(activeClass?.students || 32);
  const [showClassPicker, setShowClassPicker] = useState(false);

  const [activeSession, setActiveSession] = useState(SMARTBOARD_SESSIONS[0]);
  const [qIndex, setQIndex] = useState(2);
  const [secondsLeft, setSecondsLeft] = useState(12);
  const [selectedOption, setSelectedOption] = useState(null);

  const hostQuestions = useMemo(() => {
    if (!Array.isArray(questions) || questions.length === 0) {
      return DEFAULT_HOST_QUESTIONS;
    }
    return questions.slice(0, 5).map((q, i) => ({
      id: q.id || `q-${i}`,
      prompt: q.question || q.prompt || DEFAULT_HOST_QUESTIONS[i % 3].prompt,
      options:
        Array.isArray(q.options) && q.options.length >= 2
          ? q.options.slice(0, 4).map((opt, idx) => ({
              key: ["A", "B", "C", "D"][idx],
              text: typeof opt === "string" ? opt : opt.text || String(opt),
              tone: ["blue", "orange", "teal", "indigo"][idx],
            }))
          : DEFAULT_HOST_QUESTIONS[i % 3].options,
      answered: 14 + ((i * 2) % 10),
    }));
  }, [questions]);

  const currentQuestion =
    hostQuestions[qIndex % hostQuestions.length] || DEFAULT_HOST_QUESTIONS[2];

  useEffect(() => {
    if (stage !== "host") return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : 20));
    }, 1000);
    return () => clearInterval(timer);
  }, [stage]);

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setStage("home");
  };

  const handleOpenScreen = (ses) => {
    setActiveSession(ses);
    setQIndex(2);
    setSecondsLeft(12);
    setSelectedOption(null);
    setStage("host");
  };

  const teacherLabel = currentUser?.name || "[Nama Guru]";
  const subjectLabel = currentUser?.subject || "Matematika";

  const recentHistory =
    Array.isArray(history) && history.length > 0
      ? history.slice(0, 3)
      : [
          { id: "h-1", title: "Speed Clash · Bab 2", time: "Kemarin" },
          { id: "h-2", title: "Speed Clash · Bab 1", time: "Senin" },
          { id: "h-3", title: "Territory Grid · Bab 1", time: "Minggu lalu" },
        ];

  if (stage === "login") {
    return (
      <section className="dolan-sb-shell" aria-label="Login smartboard">
        <header className="dolan-sb-topbar">
          <div className="dolan-sb-brand">
            <span className="dolan-sb-logo-badge">GE</span>
            <strong>GameEdu</strong>
          </div>
          <div className="dolan-sb-top-actions">
            <span className="dolan-sb-top-meta">
              Smartboard · [{className}]
            </span>
            <button
              type="button"
              className="dolan-sb-ghost-btn"
              onClick={() => setStage("home")}
            >
              Ke Beranda layar →
            </button>
          </div>
        </header>

        <h2 className="dolan-sb-hero-title">Masuk sebagai guru</h2>

        <div className="dolan-sb-login-grid">
          <div className="dolan-sb-qr-card">
            <div className="dolan-sb-qr-box" aria-hidden="true">
              <div className="qr-corner tl" />
              <div className="qr-corner tr" />
              <div className="qr-corner bl" />
              <div className="qr-dots" />
            </div>

            <div className="dolan-sb-qr-copy">
              <span className="dolan-sb-pill">Disarankan</span>
              <h3>Pindai dari HP atau laptop</h3>
              <p>
                Buka dashboard guru, pilih <strong>Hubungkan smartboard</strong>,
                lalu pindai kode ini. Kata sandi tidak perlu diketik di layar kelas.
              </p>
              <div className="dolan-sb-code-line">
                <span>Atau masukkan kode</span>
                <strong>K7Q-29D</strong>
              </div>
              <small>Kode berganti setiap 60 detik.</small>
            </div>
          </div>

          <form className="dolan-sb-login-form" onSubmit={handleLoginSubmit}>
            <h3>Masuk dengan akun</h3>
            <label>
              <span>Email guru</span>
              <input
                type="email"
                value={emailInput}
                placeholder="nama@sekolah.sch.id"
                onChange={(e) => setEmailInput(e.target.value)}
              />
            </label>
            <label>
              <span>Kata sandi</span>
              <input
                type="password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
              />
            </label>
            <label className="dolan-sb-check">
              <input
                type="checkbox"
                checked={autoLogoutChecked}
                onChange={(e) => setAutoLogoutChecked(e.target.checked)}
              />
              <span>Keluar otomatis setelah 30 menit tidak aktif</span>
            </label>

            <button type="submit" className="dolan-sb-btn-orange full">
              Masuk
            </button>
          </form>
        </div>
      </section>
    );
  }

  if (stage === "host") {
    const totalQuestions = Math.max(10, hostQuestions.length);
    const currentNum = (qIndex % totalQuestions) + 1;
    const progressPct = Math.min(100, Math.max(8, (secondsLeft / 20) * 100));

    return (
      <section className="dolan-sb-shell" aria-label="Host view smartboard">
        <header className="dolan-sb-host-head">
          <div className="dolan-sb-host-left">
            <button
              type="button"
              className="dolan-sb-back-btn"
              onClick={() => setStage("home")}
            >
              ← Beranda layar
            </button>
            <span className="dolan-sb-host-title">
              <strong>GameEdu</strong> · {activeSession.title} · {subjectLabel} · Bab 3
            </span>
          </div>

          <div className="dolan-sb-host-right">
            <span className="dolan-sb-q-counter">
              Soal {currentNum} / {totalQuestions}
            </span>
            <div className="dolan-sb-room-box">
              <span>Kode room</span>
              <strong>482 913</strong>
            </div>
          </div>
        </header>

        <div className="dolan-sb-host-grid">
          <div className="dolan-sb-host-main">
            <div className="dolan-sb-prompt-card">
              <h2>{currentQuestion.prompt}</h2>
            </div>

            <div className="dolan-sb-options-grid">
              {currentQuestion.options.map((opt) => {
                const picked = selectedOption === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    className={`dolan-sb-opt tone-${opt.tone} ${
                      picked ? "is-picked" : ""
                    }`}
                    onClick={() => setSelectedOption(opt.key)}
                  >
                    <span className="dolan-sb-opt-key">{opt.key}</span>
                    <span className="dolan-sb-opt-text">{opt.text}</span>
                  </button>
                );
              })}
            </div>

            <div className="dolan-sb-host-controls">
              <button
                type="button"
                className="dolan-sb-ghost-btn"
                onClick={() =>
                  setQIndex(
                    (prev) => (prev - 1 + hostQuestions.length) % hostQuestions.length
                  )
                }
              >
                Soal sebelumnya
              </button>
              <button
                type="button"
                className="dolan-sb-btn-orange"
                onClick={() => {
                  setQIndex((prev) => (prev + 1) % hostQuestions.length);
                  setSecondsLeft(20);
                  setSelectedOption(null);
                }}
              >
                Soal berikutnya →
              </button>
            </div>
          </div>

          <aside className="dolan-sb-host-side">
            <div className="dolan-sb-timer-card">
              <span className="dolan-sb-side-label">Sisa waktu</span>
              <div className="dolan-sb-timer-num">{secondsLeft}</div>
              <span className="dolan-sb-timer-unit">detik</span>
              <div className="dolan-sb-timer-bar">
                <div
                  className="dolan-sb-timer-fill"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <small>
                {currentQuestion.answered} dari {studentCount} siswa sudah menjawab
              </small>
            </div>

            <div className="dolan-sb-lb-card">
              <h3>Papan peringkat</h3>
              <ol className="dolan-sb-lb-list">
                {LEADERBOARD_ROWS.map((row) => (
                  <li key={row.rank}>
                    <span className="lb-rank">{row.rank}</span>
                    <span className="lb-name">{row.name}</span>
                    <strong className="lb-score">{row.score}</strong>
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </div>
      </section>
    );
  }

  return (
    <section className="dolan-sb-shell" aria-label="Beranda smartboard">
      <header className="dolan-sb-topbar">
        <div className="dolan-sb-brand">
          <span className="dolan-sb-logo-badge">GE</span>
          <strong>GameEdu</strong>
        </div>
        <div className="dolan-sb-top-actions">
          <span className="dolan-sb-top-meta">
            {teacherLabel} · {subjectLabel}
          </span>
          <button
            type="button"
            className="dolan-sb-ghost-btn"
            onClick={() => setStage("login")}
          >
            Keluar
          </button>
        </div>
      </header>

      <div className="dolan-sb-home-grid">
        <div className="dolan-sb-home-main">
          <h2 className="dolan-sb-hero-title">Selamat datang, siap main?</h2>
          <p className="dolan-sb-hero-sub">
            Sesi yang dibuat di dashboard guru muncul di sini.
          </p>

          <h3 className="dolan-sb-subhead">Sesi siap dimainkan</h3>

          <div className="dolan-sb-session-list">
            {SMARTBOARD_SESSIONS.map((ses) => (
              <div key={ses.id} className="dolan-sb-session-card">
                <span className={`dolan-sb-ses-badge tone-${ses.tone}`}>
                  {ses.code}
                </span>
                <div className="dolan-sb-ses-info">
                  <strong>{ses.title}</strong>
                  <span>{ses.meta}</span>
                </div>
                <button
                  type="button"
                  className="dolan-sb-btn-orange"
                  onClick={() => handleOpenScreen(ses)}
                >
                  Buka di layar
                </button>
              </div>
            ))}
          </div>
        </div>

        <aside className="dolan-sb-home-side">
          <div className="dolan-sb-dark-card">
            <span className="dolan-sb-dark-label">Kelas aktif</span>
            <strong className="dolan-sb-dark-class">{className}</strong>
            <p className="dolan-sb-dark-students">{studentCount} siswa terdaftar</p>

            <button
              type="button"
              className="dolan-sb-dark-outline-btn"
              onClick={() => setShowClassPicker((prev) => !prev)}
            >
              Ganti kelas
            </button>

            {showClassPicker && (
              <div className="dolan-sb-picker-menu">
                {CLASS_CHOICES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={
                      c === className ? "picker-item is-active" : "picker-item"
                    }
                    onClick={() => {
                      setClassName(c);
                      setStudentCount(c === "XI IPA 2" ? 32 : 30);
                      setShowClassPicker(false);
                    }}
                  >
                    {c}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="dolan-sb-dark-card">
            <h3 className="dolan-sb-history-title">Riwayat sesi</h3>
            <ul className="dolan-sb-history-list">
              {recentHistory.map((item) => (
                <li key={item.id}>
                  <span>{item.title}</span>
                  <small>{item.time}</small>
                </li>
              ))}
            </ul>
            {typeof onOpenGame === "function" && (
              <button
                type="button"
                className="dolan-sb-dark-outline-btn"
                style={{ marginTop: "12px" }}
                onClick={onOpenGame}
              >
                Buka Territory Grid
              </button>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}