import { useEffect, useMemo, useState } from "react";
import "./SesiGameView.css";

const SESSION_STORAGE_KEY = "gameedu_sesi_game_v1";

const INITIAL_SESSIONS = [
  {
    id: "sesi-1",
    title: "Pemanasan Bab 3",
    subtitle: "Bab 3 · Barisan dan deret · mode Latihan",
    chapter: "Bab 3 · Barisan dan deret",
    questionCount: 10,
    template: "Speed Clash",
    gameMode: "Latihan · semua siswa main sampai akhir",
    grade: "XI IPA 2",
    schedule: "Hari ini, 07.30",
    status: "Berlangsung",
  },
  {
    id: "sesi-2",
    title: "Turnamen fungsi",
    subtitle: "Bab 2 · Fungsi · mode Arena (tim)",
    chapter: "Bab 2 · Fungsi",
    questionCount: 12,
    template: "Territory Grid",
    gameMode: "Arena · eliminasi + revival",
    grade: "X IPA 1",
    schedule: "Kamis, 3 Des · 09.00",
    status: "Terjadwal",
  },
  {
    id: "sesi-3",
    title: "Latihan Matriks & Transformasi",
    subtitle: "Bab 4 · Matriks dan Transformasi · mode Latihan",
    chapter: "Bab 4 · Matriks dan Transformasi",
    questionCount: 10,
    template: "Speed Clash",
    gameMode: "Latihan · semua siswa main sampai akhir",
    grade: "XII MIPA 1",
    schedule: "Jumat, 4 Des · 08.00",
    status: "Terjadwal",
  },
  {
    id: "sesi-4",
    title: "Ulangan Harian Sistem Gerak",
    subtitle: "Sistem gerak manusia · mode Latihan",
    chapter: "Sistem gerak manusia",
    questionCount: 18,
    template: "Territory Grid",
    gameMode: "Latihan · semua siswa main sampai akhir",
    grade: "XI MIPA 1",
    schedule: "Senin lalu",
    status: "Selesai",
  },
  {
    id: "sesi-5",
    title: "Draf Evaluasi Pergerakan Nasional",
    subtitle: "Pergerakan nasional · mode Arena (tim)",
    chapter: "Pergerakan nasional",
    questionCount: 15,
    template: "Coin Wager",
    gameMode: "Arena · eliminasi + revival",
    grade: "XI IPS 1",
    schedule: "Belum dijadwalkan",
    status: "Draf",
  },
];

const STATUS_FILTERS = ["Semua", "Berlangsung", "Terjadwal", "Selesai", "Draf"];

const GRADE_OPTIONS = ["XI IPA 2", "XII MIPA 1", "X IPA 1", "XI IPS 1"];

const CHAPTER_OPTIONS = [
  "Bab 3 · Barisan dan deret",
  "Bab 2 · Fungsi",
  "Bab 1 · Eksponen dan logaritma",
  "Sistem gerak manusia",
  "Pergerakan nasional",
];

const GAME_TEMPLATES = [
  {
    name: "Speed Clash",
    badge: "MVP",
    badgeTone: "amber",
    desc: "Tercepat menjawab benar dapat poin terbanyak. Buzzer di HP siswa.",
    meta: "C1–C2 · individu",
  },
  {
    name: "Territory Grid",
    badge: "Bonus",
    badgeTone: "mint",
    desc: "Tim merebut petak papan di smartboard. Petak sulit bernilai lebih tinggi.",
    meta: "C2–C3 · tim",
  },
  {
    name: "Coin Wager",
    badge: "Semester depan",
    badgeTone: "peach",
    desc: "Siswa mempertaruhkan koin sesuai keyakinan sebelum jawaban dibuka.",
    meta: "C4–C5 · metakognisi",
  },
];

const GAME_MODES = [
  "Latihan · semua siswa main sampai akhir",
  "Arena · eliminasi + revival",
];

function getTemplateTone(templateName) {
  if (templateName === "Territory Grid") return "mint";
  if (templateName === "Coin Wager") return "peach";
  return "amber";
}

function shortModeLabel(modeStr) {
  return modeStr.startsWith("Arena") ? "mode Arena" : "mode Latihan";
}

export default function SesiGameView({
  defaultGrade = "XII MIPA 1",
  onOpenSmartboard,
  onBackToBankSoal,
}) {
  const [sessions, setSessions] = useState(() => {
    try {
      const saved = localStorage.getItem(SESSION_STORAGE_KEY);
      if (!saved) return INITIAL_SESSIONS;
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_SESSIONS;
    } catch {
      return INITIAL_SESSIONS;
    }
  });

  const [statusFilter, setStatusFilter] = useState("Semua");
  const [isBuilderOpen, setIsBuilderOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [activeSmartboardId, setActiveSmartboardId] = useState(null);

  // State builder "Buat sesi game" ala DOLAN
  const [grade, setGrade] = useState("XI IPA 2");
  const [chapter, setChapter] = useState("Bab 3 · Barisan dan deret");
  const [questionCount, setQuestionCount] = useState(10);
  const [template, setTemplate] = useState("Speed Clash");
  const [gameMode, setGameMode] = useState("Latihan · semua siswa main sampai akhir");
  const [sessionTitle, setSessionTitle] = useState("");
  const [schedule, setSchedule] = useState("Hari ini, 13.30");
  const [status, setStatus] = useState("Berlangsung");

  useEffect(() => {
    try {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessions));
    } catch {
      // Abaikan jika penyimpanan dibatasi
    }
  }, [sessions]);

  const counts = useMemo(
    () => ({
      Semua: sessions.length,
      Berlangsung: sessions.filter((s) => s.status === "Berlangsung").length,
      Terjadwal: sessions.filter((s) => s.status === "Terjadwal").length,
      Selesai: sessions.filter((s) => s.status === "Selesai").length,
      Draf: sessions.filter((s) => s.status === "Draf").length,
    }),
    [sessions]
  );

  const filteredSessions = useMemo(() => {
    if (statusFilter === "Semua") return sessions;
    return sessions.filter((s) => s.status === statusFilter);
  }, [sessions, statusFilter]);

  const openBuilderCreate = () => {
    setEditingId(null);
    setGrade("XI IPA 2");
    setChapter("Bab 3 · Barisan dan deret");
    setQuestionCount(10);
    setTemplate("Speed Clash");
    setGameMode("Latihan · semua siswa main sampai akhir");
    setSessionTitle("");
    setSchedule("Hari ini, 13.30");
    setStatus("Berlangsung");
    setIsBuilderOpen(true);
  };

  const openBuilderEdit = (item) => {
    setEditingId(item.id);
    setGrade(item.grade || defaultGrade);
    setChapter(item.chapter || "Bab 3 · Barisan dan deret");
    setQuestionCount(item.questionCount || 10);
    setTemplate(item.template || "Speed Clash");
    setGameMode(item.gameMode || "Latihan · semua siswa main sampai akhir");
    setSessionTitle(item.title || "");
    setSchedule(item.schedule || "Hari ini, 13.30");
    setStatus(item.status || "Terjadwal");
    setIsBuilderOpen(true);
  };

  const buildSessionPayload = (nextStatus) => {
    const cleanCount = Math.max(1, Number(questionCount) || 10);
    const cleanTitle =
      sessionTitle.trim() || `${template} · ${chapter}`;
    const cleanSubtitle = `${chapter} · ${shortModeLabel(gameMode)} · ${cleanCount} soal`;

    return {
      id: editingId || `sesi-${Date.now()}`,
      title: cleanTitle,
      subtitle: cleanSubtitle,
      chapter,
      questionCount: cleanCount,
      template,
      gameMode,
      grade: grade.trim() || defaultGrade,
      schedule: schedule.trim() || "Hari ini, sekarang",
      status: nextStatus || status,
    };
  };

  const handleLaunchSmartboardFromBuilder = () => {
    const payload = buildSessionPayload("Berlangsung");
    setSessions((prev) => {
      const idx = prev.findIndex((item) => item.id === payload.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = payload;
        return copy;
      }
      return [payload, ...prev];
    });
    setActiveSmartboardId(payload.id);
    setIsBuilderOpen(false);
    if (typeof onOpenSmartboard === "function") {
      onOpenSmartboard(payload);
    }
  };

  const handleDuplicate = (item) => {
    const copyItem = {
      ...item,
      id: `sesi-${Date.now()}`,
      title: `${item.title} (Salinan)`,
      status: "Draf",
    };
    setSessions((prev) => [copyItem, ...prev]);
  };

  const handleDelete = (id) => {
    setSessions((prev) => prev.filter((item) => item.id !== id));
    if (activeSmartboardId === id) setActiveSmartboardId(null);
  };

  const handlePrimarySessionAction = (item) => {
    if (item.status === "Terjadwal") {
      setSessions((prev) =>
        prev.map((s) => (s.id === item.id ? { ...s, status: "Berlangsung" } : s))
      );
    }
    setActiveSmartboardId(item.id);
    if (typeof onOpenSmartboard === "function") {
      onOpenSmartboard(item);
    }
  };

  if (isBuilderOpen) {
    const cleanCount = Math.max(1, Number(questionCount) || 10);
    return (
      <section className="dolan-sesi-wrap" aria-labelledby="buat-sesi-heading">
        <div className="dolan-builder-top">
          <button
            type="button"
            className="dolan-back-link"
            onClick={() => {
              setIsBuilderOpen(false);
              if (typeof onBackToBankSoal === "function") {
                onBackToBankSoal();
              }
            }}
          >
            ← Kembali ke bank soal
          </button>

          <button
            type="button"
            className="dolan-btn-mini"
            onClick={() => setIsBuilderOpen(false)}
          >
            Kembali ke daftar sesi
          </button>
        </div>

        <h2 id="buat-sesi-heading" className="dolan-sesi-title dolan-builder-title">
          {editingId ? "Edit sesi game" : "Buat sesi game"}
        </h2>

        <div className="dolan-builder-card">
          <div className="dolan-step-label">1 · Pilih materi</div>
          <div className="dolan-step-grid-3">
            <label className="dolan-builder-field">
              <span>Kelas</span>
              <select value={grade} onChange={(e) => setGrade(e.target.value)}>
                {GRADE_OPTIONS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </label>

            <label className="dolan-builder-field">
              <span>Bab</span>
              <select
                value={chapter}
                onChange={(e) => setChapter(e.target.value)}
              >
                {CHAPTER_OPTIONS.map((ch) => (
                  <option key={ch} value={ch}>
                    {ch}
                  </option>
                ))}
              </select>
            </label>

            <label className="dolan-builder-field">
              <span>Jumlah soal</span>
              <input
                type="number"
                min={1}
                max={100}
                value={questionCount}
                onChange={(e) => setQuestionCount(e.target.value)}
              />
            </label>
          </div>
        </div>

        <div className="dolan-builder-card">
          <div className="dolan-step-label">2 · Pilih template game</div>
          <div className="dolan-tpl-grid">
            {GAME_TEMPLATES.map((tpl) => {
              const selected = template === tpl.name;
              return (
                <button
                  key={tpl.name}
                  type="button"
                  className={
                    selected ? "dolan-tpl-card is-selected" : "dolan-tpl-card"
                  }
                  onClick={() => setTemplate(tpl.name)}
                >
                  <div className="dolan-tpl-card-head">
                    <strong>{tpl.name}</strong>
                    <span className={`dolan-tpl-tag tone-${tpl.badgeTone}`}>
                      {tpl.badge}
                    </span>
                  </div>
                  <p className="dolan-tpl-desc">{tpl.desc}</p>
                  <span className="dolan-tpl-meta">{tpl.meta}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="dolan-builder-card">
          <div className="dolan-step-label">3 · Mode permainan</div>
          <div className="dolan-mode-pills">
            {GAME_MODES.map((m) => {
              const active = gameMode === m;
              return (
                <button
                  key={m}
                  type="button"
                  className={
                    active ? "dolan-mode-pill is-active" : "dolan-mode-pill"
                  }
                  onClick={() => setGameMode(m)}
                >
                  {m}
                </button>
              );
            })}
          </div>
        </div>

        <div className="dolan-launch-bar">
          <div className="dolan-launch-summary">
            Siap: <strong>{template}</strong> · <strong>{shortModeLabel(gameMode)}</strong>{" "}
            · <strong>{cleanCount} soal {chapter}</strong>
          </div>

          <button
            type="button"
            className="dolan-btn-smartboard-cta"
            onClick={handleLaunchSmartboardFromBuilder}
          >
            Tampilkan di smartboard
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="dolan-sesi-wrap" aria-labelledby="sesi-game-heading">
      <div className="dolan-sesi-header">
        <div>
          <h2 id="sesi-game-heading" className="dolan-sesi-title">
            Sesi game
          </h2>
          <p className="dolan-sesi-subtitle">
            Sesi = kuis + template game + kelas + jadwal. Buka sesi di smartboard saat pelajaran dimulai.
          </p>
        </div>

        <button
          type="button"
          className="dolan-sesi-btn-primary"
          onClick={openBuilderCreate}
        >
          + Buat sesi
        </button>
      </div>

      <div className="dolan-kpi-grid">
        <div
          className="dolan-kpi-card"
          onClick={() => setStatusFilter("Berlangsung")}
        >
          <span className="dolan-kpi-num is-mint">{counts.Berlangsung}</span>
          <div className="dolan-kpi-copy">
            <strong>Berlangsung</strong>
            <small>Sedang dimainkan</small>
          </div>
        </div>

        <div
          className="dolan-kpi-card"
          onClick={() => setStatusFilter("Terjadwal")}
        >
          <span className="dolan-kpi-num is-indigo">{counts.Terjadwal}</span>
          <div className="dolan-kpi-copy">
            <strong>Terjadwal</strong>
            <small>Minggu ini</small>
          </div>
        </div>

        <div
          className="dolan-kpi-card"
          onClick={() => setStatusFilter("Draf")}
        >
          <span className="dolan-kpi-num is-amber">{counts.Draf}</span>
          <div className="dolan-kpi-copy">
            <strong>Draf</strong>
            <small>Belum lengkap</small>
          </div>
        </div>
      </div>

      <div className="dolan-sesi-pills" role="tablist" aria-label="Filter Status Sesi">
        {STATUS_FILTERS.map((st) => {
          const active = statusFilter === st;
          return (
            <button
              key={st}
              type="button"
              role="tab"
              aria-selected={active}
              className={active ? "dolan-sesi-pill is-active" : "dolan-sesi-pill"}
              onClick={() => setStatusFilter(st)}
            >
              {st} ({counts[st] ?? 0})
            </button>
          );
        })}
      </div>

      {activeSmartboardId && (
        <div className="dolan-smartboard-banner" role="status">
          <span>
            Smartboard aktif untuk sesi:{" "}
            <strong>
              {sessions.find((s) => s.id === activeSmartboardId)?.title || "Sesi Game"}
            </strong>
          </span>
          <button
            type="button"
            className="dolan-banner-close"
            onClick={() => setActiveSmartboardId(null)}
          >
            Tutup banner
          </button>
        </div>
      )}

      <div className="dolan-table-card">
        <div className="dolan-table-scroll">
          <table className="dolan-sesi-table">
            <thead>
              <tr>
                <th>Sesi</th>
                <th>Template</th>
                <th>Kelas</th>
                <th>Jadwal</th>
                <th>Status</th>
                <th className="col-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredSessions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="dolan-table-empty">
                    Belum ada sesi pada status <strong>{statusFilter}</strong>.
                  </td>
                </tr>
              ) : (
                filteredSessions.map((item) => {
                  const isLive = item.status === "Berlangsung";
                  const isScheduled = item.status === "Terjadwal";
                  const tone = getTemplateTone(item.template);

                  return (
                    <tr key={item.id}>
                      <td>
                        <div className="dolan-sesi-name">{item.title}</div>
                        <div className="dolan-sesi-sub">{item.subtitle}</div>
                      </td>

                      <td>
                        <span className={`dolan-tpl-badge tone-${tone}`}>
                          {item.template}
                        </span>
                      </td>

                      <td className="dolan-td-nowrap">{item.grade}</td>

                      <td className="dolan-td-nowrap">{item.schedule}</td>

                      <td>
                        <span
                          className={`dolan-state-badge status-${item.status
                            .toLowerCase()
                            .replace(/\s+/g, "-")}`}
                        >
                          {item.status}
                        </span>
                      </td>

                      <td className="col-right">
                        <div className="dolan-row-actions">
                          <button
                            type="button"
                            className={
                              isLive
                                ? "dolan-btn-launch is-live"
                                : "dolan-btn-launch is-queue"
                            }
                            onClick={() => handlePrimarySessionAction(item)}
                          >
                            {isLive
                              ? "Buka di smartboard"
                              : isScheduled
                              ? "Mulai sekarang"
                              : "Buka di smartboard"}
                          </button>

                          <button
                            type="button"
                            className="dolan-btn-mini"
                            onClick={() => openBuilderEdit(item)}
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            className="dolan-btn-mini"
                            onClick={() => handleDuplicate(item)}
                          >
                            Duplikat
                          </button>

                          <button
                            type="button"
                            className="dolan-btn-mini is-danger"
                            onClick={() => handleDelete(item.id)}
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}