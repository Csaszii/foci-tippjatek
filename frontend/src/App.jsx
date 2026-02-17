import { useState, useEffect, useCallback, useRef } from "react";
import { login, register, logout, getCurrentUser } from "./services/authService";
import { getMatches, addMatch as addMatchApi, updateScore as updateScoreApi } from "./services/matchService";
import { submitPrediction, getMyPredictions } from "./services/predictionService";
import { getLeaderboard } from "./services/leaderboardService";
import { getUsers } from "./services/userService";
import socket from "./services/socket";

// Zászlók - flagcdn.com SVG képek (country code alapján)
const FLAG_CODES = {
  "Németország": "de", "Skócia": "gb-sct", "Svájc": "ch", "Magyarország": "hu",
  "Spanyolország": "es", "Horvátország": "hr", "Olaszország": "it", "Albánia": "al",
  "Anglia": "gb-eng", "Szerbia": "rs", "Dánia": "dk", "Szlovénia": "si",
  "Franciaország": "fr", "Ausztria": "at", "Hollandia": "nl", "Lengyelország": "pl",
};

function FlagIcon({ team, size = 32 }) {
  const code = FLAG_CODES[team];
  if (!code) return <span style={{ fontSize: size }}>⚽</span>;
  return (
    <img
      src={`https://flagcdn.com/w80/${code}.png`}
      alt={team}
      style={{ width: size, height: Math.round(size * 0.75), objectFit: "cover", borderRadius: 4 }}
    />
  );
}

const ENTRY_FEE = 5000;

/* ── helpers ──────────────────────────────────── */
function calcPoints(predS1, predS2, mS1, mS2) {
  if (mS1 == null || mS2 == null) return 0;
  if (predS1 === mS1 && predS2 === mS2) return 3;
  const pw = predS1 > predS2 ? 1 : predS1 < predS2 ? 2 : 0;
  const mw = mS1 > mS2 ? 1 : mS1 < mS2 ? 2 : 0;
  return pw === mw ? 1 : 0;
}

function formatDate(d) {
  const date = new Date(d);
  const months = ["jan.", "feb.", "már.", "ápr.", "máj.", "jún.", "júl.", "aug.", "szept.", "okt.", "nov.", "dec."];
  return `${months[date.getMonth()]} ${date.getDate()}. ${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function isDeadlinePassed(matchDate, deadlineHours = 1) {
  const deadline = new Date(matchDate);
  deadline.setHours(deadline.getHours() - deadlineHours);
  return new Date() > deadline;
}

/* ── tiny components ─────────────────────────── */
function Toast({ message, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, [onClose]);
  return <div className={`toast toast-${type}`}>{message}</div>;
}

function ScoreInput({ value, onChange, disabled }) {
  return (
    <input
      className="score-input" type="number" min="0" max="20"
      value={value ?? ""} disabled={disabled}
      onChange={(e) => onChange(e.target.value === "" ? null : parseInt(e.target.value))}
    />
  );
}

/* ── Match Card ──────────────────────────────── */
function MatchCard({ match, prediction, onPredict, locked, lockReason, isAdmin, onUpdateScore }) {
  const [s1, setS1] = useState(prediction?.score1 ?? null);
  const [s2, setS2] = useState(prediction?.score2 ?? null);
  const [ls1, setLs1] = useState(match.score1 ?? null);
  const [ls2, setLs2] = useState(match.score2 ?? null);

  useEffect(() => { setS1(prediction?.score1 ?? null); setS2(prediction?.score2 ?? null); }, [prediction]);
  useEffect(() => { setLs1(match.score1 ?? null); setLs2(match.score2 ?? null); }, [match]);

  const pts = prediction && match.score1 != null ? calcPoints(prediction.score1, prediction.score2, match.score1, match.score2) : null;
  const hasResult = match.score1 != null;

  return (
    <div className={`match-card ${match.is_live ? "match-live" : ""}`}>
      {match.is_live ? (
        <div className="live-badge">
          <span className="live-dot" />
          <span className="live-text">ÉLŐ</span>
        </div>
      ) : null}

      <div className="match-meta">
        {match.stage} • {match.group_name ? `${match.group_name} CSOPORT` : ""} • {formatDate(match.match_date)}
      </div>

      <div className="match-teams">
        <div className="team team-right">
          <FlagIcon team={match.team1} size={36} />
          <div className="team-name">{match.team1}</div>
        </div>
        {hasResult ? (
          <div className="score-display">
            <span className="score-num">{match.score1}</span>
            <span className="score-sep">:</span>
            <span className="score-num">{match.score2}</span>
          </div>
        ) : (
          <span className="vs-label">VS</span>
        )}
        <div className="team team-left">
          <FlagIcon team={match.team2} size={36} />
          <div className="team-name">{match.team2}</div>
        </div>
      </div>

      {!isAdmin && (
        <div className="pred-box">
          <div className="pred-label">
            TIPPED
            {locked && lockReason && <span className="lock-reason"> – {lockReason}</span>}
          </div>
          <div className="pred-row">
            <ScoreInput value={s1} onChange={setS1} disabled={locked} />
            <span className="pred-sep">:</span>
            <ScoreInput value={s2} onChange={setS2} disabled={locked} />
            {!locked && (
              <button
                className="btn-save" disabled={s1 == null || s2 == null}
                onClick={() => { if (s1 != null && s2 != null) onPredict(match.match_id, s1, s2); }}
              >Mentés</button>
            )}
          </div>
          {hasResult && pts != null && (
            <div className={`pts-result pts-${pts}`}>
              {pts === 3 ? "🎯 Telitalálat! +3 pont" : pts === 1 ? "✓ Jó tipp! +1 pont" : "✗ Nem talált"}
            </div>
          )}
        </div>
      )}

      {isAdmin && (
        <div className="admin-box">
          <div className="admin-label">ADMIN – EREDMÉNY FRISSÍTÉS</div>
          <div className="pred-row">
            <ScoreInput value={ls1} onChange={setLs1} disabled={false} />
            <span className="pred-sep">:</span>
            <ScoreInput value={ls2} onChange={setLs2} disabled={false} />
            <button className="btn-admin" onClick={() => onUpdateScore(match.match_id, ls1, ls2, match.is_live)}>Frissít</button>
            {hasResult && (
              <button className="btn-delete" onClick={() => { setLs1(null); setLs2(null); onUpdateScore(match.match_id, null, null, false); }}>
                Töröl
              </button>
            )}
          </div>
          <label className="live-toggle">
            <input
              type="checkbox" checked={!!match.is_live}
              onChange={(e) => onUpdateScore(match.match_id, match.score1, match.score2, e.target.checked)}
            /> Élő meccs
          </label>
        </div>
      )}
    </div>
  );
}

/* ── Leaderboard ─────────────────────────────── */
function Leaderboard({ rankings, playerCount, currentUser }) {
  const pool = playerCount * ENTRY_FEE;
  const prizes = [Math.round(pool * 0.5), Math.round(pool * 0.3), Math.round(pool * 0.2)];

  return (
    <div>
      <div className="pool-box">
        <div className="pool-label">NYEREMÉNYALAP</div>
        <div className="pool-amount">{pool.toLocaleString()} Ft</div>
        <div className="pool-prizes">
          {["🥇", "🥈", "🥉"].map((medal, i) => (
            <div key={i} className="prize">
              <div className="prize-medal">{medal}</div>
              <div className="prize-amount">{prizes[i]?.toLocaleString()} Ft</div>
            </div>
          ))}
        </div>
      </div>
      <div className="ranking-list">
        {rankings.map((u, i) => (
          <div
            key={u.id}
            className={`rank-row ${u.id === currentUser?.id ? "rank-me" : ""} ${i < 3 ? "rank-medal" : ""}`}
            style={{ animationDelay: `${i * 0.05}s` }}
          >
            <div className={`rank-pos rank-pos-${Math.min(i, 3)}`}>{i + 1}</div>
            <div className="rank-info">
              <div className="rank-name">
                {u.name} {u.id === currentUser?.id && <span className="rank-me-tag">TE</span>}
              </div>
              <div className="rank-stats">
                {u.exact} telitalálat • {u.correct} jó tipp • {u.predictions} tipp leadva
              </div>
            </div>
            <div className={`rank-total ${u.total > 0 ? "" : "rank-zero"}`}>
              {u.total} <span className="rank-unit">pt</span>
            </div>
          </div>
        ))}
        {rankings.length === 0 && <div className="empty">Még nincs regisztrált játékos</div>}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════
   MAIN APP
   ══════════════════════════════════════════════ */
export default function App() {
  const [currentUser, setCurrentUser] = useState(() => getCurrentUser());
  const [page, setPage] = useState(() => getCurrentUser() ? "app" : "login");
  const [toast, setToast] = useState(null);
  const [tab, setTab] = useState("matches");
  const [groupFilter, setGroupFilter] = useState("all");

  const [matches, setMatches] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [rankings, setRankings] = useState([]);
  const [playerCount, setPlayerCount] = useState(0);
  const [users, setUsers] = useState([]);

  const pollingRef = useRef(null);

  const [authName, setAuthName] = useState("");
  const [authPass, setAuthPass] = useState("");
  const [isRegister, setIsRegister] = useState(false);

  const showToast = useCallback((msg, type = "info") => setToast({ message: msg, type }), []);

  /* ── data fetching ───────────────────────── */
  const fetchAll = async () => {
    try {
      const [m, p, lb] = await Promise.all([
        getMatches(),
        getMyPredictions(),
        getLeaderboard(),
      ]);
      setMatches(m);
      setPredictions(p);
      setRankings(lb.rankings);
      setPlayerCount(lb.playerCount);
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        handleLogout();
      }
    }
  };

  const fetchUsers_ = async () => {
    try { setUsers(await getUsers()); } catch {}
  };

// Socket.io real-time + polling fallback
  useEffect(() => {
    if (!currentUser || page !== "app") return;
    fetchAll();
    if (currentUser.isAdmin) fetchUsers_();

    // Polling fallback – 10 mp
    pollingRef.current = setInterval(() => {
      fetchAll();
      if (currentUser.isAdmin) fetchUsers_();
    }, 10000);

    // Socket.io – azonnali frissítés gólnál
    const handleLeaderboardUpdate = (data) => {
      setRankings(data.rankings);
      setPlayerCount(data.playerCount);
    };
    const handleMatchesUpdate = (data) => {
      setMatches(data);
    };

    socket.on("leaderboard:update", handleLeaderboardUpdate);
    socket.on("matches:update", handleMatchesUpdate);

    return () => {
      clearInterval(pollingRef.current);
      socket.off("leaderboard:update", handleLeaderboardUpdate);
      socket.off("matches:update", handleMatchesUpdate);
    };
  }, [currentUser, page]);

  /* ── auth ─────────────────────────────────── */
  const handleAuth = async () => {
    if (!authName.trim() || !authPass.trim()) return showToast("Töltsd ki az összes mezőt!", "error");
    try {
      if (isRegister) {
        await register(authName.trim(), authPass);
        showToast("Sikeres regisztráció! Most lépj be.", "success");
        setIsRegister(false);
      } else {
        const data = await login(authName.trim(), authPass);
        setCurrentUser(data.user);
        setPage("app");
        showToast(`Üdv vissza, ${data.user.name}!`, "success");
      }
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleLogout = async () => {
    try { await logout(); } catch {}
    setCurrentUser(null);
    setPage("login");
    setAuthName("");
    setAuthPass("");
  };

  /* ── predict ──────────────────────────────── */
  const handlePredict = async (matchId, score1, score2) => {
    try {
      await submitPrediction(matchId, score1, score2);
      showToast("Tipp mentve!", "success");
      fetchAll();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  /* ── admin: update score ──────────────────── */
  const handleUpdateScore = async (matchId, score1, score2, isLive) => {
    try {
      await updateScoreApi(matchId, score1, score2, isLive);
      showToast("Eredmény frissítve!", "success");
      fetchAll();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  /* ── admin: add match ─────────────────────── */
  const [newMatch, setNewMatch] = useState({ team1: "", team2: "", match_date: "", group_name: "", stage: "Csoportkör" });
  const handleAddMatch = async () => {
    if (!newMatch.team1 || !newMatch.team2 || !newMatch.match_date) return showToast("Töltsd ki a mezőket!", "error");
    try {
      await addMatchApi(newMatch);
      setNewMatch({ team1: "", team2: "", match_date: "", group_name: "", stage: "Csoportkör" });
      showToast("Meccs hozzáadva!", "success");
      fetchAll();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const groups = [...new Set(matches.map((m) => m.group_name).filter(Boolean))].sort();
  const filtered = groupFilter === "all" ? matches : matches.filter((m) => m.group_name === groupFilter);
  const liveMatches = matches.filter((m) => m.is_live);

  /* ── LOGIN PAGE ───────────────────────── */
  if (page === "login") {
    return (
      <div className="login-page">
        {toast && <Toast {...toast} onClose={() => setToast(null)} />}
        <div className="login-card">
          <div className="login-header">
            <div className="login-icon">⚽</div>
            <h1 className="login-title">VB TIPPJÁTÉK</h1>
            <p className="login-sub">Tippelj, szurkolj, nyerj!</p>
          </div>
          <div className="auth-tabs">
            {[false, true].map((reg) => (
              <button key={String(reg)} className={`auth-tab ${isRegister === reg ? "active" : ""}`} onClick={() => setIsRegister(reg)}>
                {reg ? "Regisztráció" : "Bejelentkezés"}
              </button>
            ))}
          </div>
          <div className="auth-fields">
            <input placeholder="Neved" value={authName} onChange={(e) => setAuthName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleAuth()} />
            <input placeholder="Jelszó" type="password" value={authPass} onChange={(e) => setAuthPass(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleAuth()} />
            <button className="btn-primary" onClick={handleAuth}>{isRegister ? "Regisztráció" : "Belépés"}</button>
          </div>
          <p className="login-hint">Admin belépés: Admin / admin123</p>
        </div>
      </div>
    );
  }

  /* ── MAIN APP ─────────────────────────── */
  return (
    <div className="app-wrapper">
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      <header className="app-header">
        <div className="header-left">
          <span className="header-icon">⚽</span>
          <span className="header-title">VB TIPPJÁTÉK</span>
        </div>
        <div className="header-right">
          <span className="header-user">{currentUser?.isAdmin && "🛡️ "}{currentUser?.name}</span>
          <button className="btn-logout" onClick={handleLogout}>Kilépés</button>
        </div>
      </header>

      {liveMatches.length > 0 && (
        <div className="live-ticker">
          <div className="live-ticker-badge">
            <span className="live-dot" />
            <span className="live-text">ÉLŐ</span>
          </div>
          {liveMatches.map((m) => (
            <div key={m.match_id} className="live-ticker-match">
              <FlagIcon team={m.team1} size={20} />
              <span className="lt-score">{m.score1 ?? 0}</span>
              <span className="lt-sep">:</span>
              <span className="lt-score">{m.score2 ?? 0}</span>
              <FlagIcon team={m.team2} size={20} />
            </div>
          ))}
        </div>
      )}

      <nav className="tabs">
        {[
          { id: "matches", label: "Meccsek" },
          { id: "leaderboard", label: "Ranglista" },
          ...(currentUser?.isAdmin ? [{ id: "admin", label: "🛡️ Admin" }] : []),
        ].map((t) => (
          <button key={t.id} className={`tab ${tab === t.id ? "active" : ""}`} onClick={() => setTab(t.id)}>{t.label}</button>
        ))}
      </nav>

      <main className="main-content">
        {tab === "matches" && (
          <>
            <div className="group-filters">
              <button className={`gf ${groupFilter === "all" ? "active" : ""}`} onClick={() => setGroupFilter("all")}>Mind</button>
              {groups.map((g) => (
                <button key={g} className={`gf ${groupFilter === g ? "active" : ""}`} onClick={() => setGroupFilter(g)}>{g}</button>
              ))}
            </div>
            <div className="match-list">
              {filtered.map((m) => {
                const pred = predictions.find((p) => p.match_id === m.match_id);
                const deadlinePassed = isDeadlinePassed(m.match_date);
                const locked = m.is_live || m.score1 != null || deadlinePassed;
                let lockReason = null;
                if (m.score1 != null) lockReason = "Meccs véget ért";
                else if (m.is_live) lockReason = "Meccs folyamatban";
                else if (deadlinePassed) lockReason = "Határidő lejárt";

                return (
                  <MatchCard
                    key={m.match_id} match={m} prediction={pred}
                    onPredict={handlePredict} locked={locked} lockReason={lockReason}
                    isAdmin={false}
                  />
                );
              })}
            </div>
          </>
        )}

        {tab === "leaderboard" && (
          <Leaderboard rankings={rankings} playerCount={playerCount} currentUser={currentUser} />
        )}

        {tab === "admin" && currentUser?.isAdmin && (
          <>
            <div className="admin-add-box">
              <h3 className="admin-add-title">Új meccs hozzáadása</h3>
              <div className="admin-add-grid">
                <input placeholder="Csapat 1" value={newMatch.team1} onChange={(e) => setNewMatch((p) => ({ ...p, team1: e.target.value }))} />
                <input placeholder="Csapat 2" value={newMatch.team2} onChange={(e) => setNewMatch((p) => ({ ...p, team2: e.target.value }))} />
                <input placeholder="Csoport (pl. A)" value={newMatch.group_name} onChange={(e) => setNewMatch((p) => ({ ...p, group_name: e.target.value }))} />
                <input type="datetime-local" value={newMatch.match_date} onChange={(e) => setNewMatch((p) => ({ ...p, match_date: e.target.value }))} />
              </div>
              <button className="btn-admin" onClick={handleAddMatch}>Meccs hozzáadása</button>
            </div>

            <h3 className="section-title">EREDMÉNYEK KEZELÉSE</h3>
            <div className="match-list">
              {matches.map((m) => (
                <MatchCard key={m.match_id} match={m} isAdmin={true} onUpdateScore={handleUpdateScore} />
              ))}
            </div>

            <div className="players-box">
              <h3 className="section-title">REGISZTRÁLT JÁTÉKOSOK ({users.filter((u) => !u.isAdmin).length})</h3>
              {users.filter((u) => !u.isAdmin).map((u) => (
                <div key={u.id} className="player-row">
                  <span className="player-name">{u.name}</span>
                  <span className="player-tips">{u.tip_count} tipp</span>
                </div>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}