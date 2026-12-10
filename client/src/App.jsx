import { useEffect, useRef, useState } from "react";
import "./App.css";
import Settings from "./settings.jsx";
import LogIn from "./LogIn.jsx";
import SignUp from "./SignUp.jsx";
import ProfileView, { ProfileAvatar } from "./profileview.jsx";
import AccountManagement from "./accountmanagement.jsx";
import {
  deleteAccount,
  getProfile,
  updateProfile,
} from "../services/authService";
import {
  createWorkout,
  getWorkouts,
  removeWorkout,
  updateWorkout,
} from "../services/workoutService";
import {
  createGoal,
  getGoals,
  removeGoal,
  updateGoal,
} from "../services/goalsService";

const workoutPrograms = [
  {
    id: "full-body",
    name: "Koko keho",
    focus: "Koko kehon peruskunto",
    movements: ["Kyykky", "Punnerrus", "Askelkyykky", "Lankku", "Vuorikiipeilijä"],
  },
  {
    id: "upper-body",
    name: "Ylävartalo",
    focus: "Rinta, hartiat ja käsivarret",
    movements: ["Punnerrus", "Hauiskääntö ilman painoja", "Ojentajadippi", "Lankku olkapääkosketuksilla", "Supermies"],
  },
  {
    id: "legs",
    name: "Jalat ja pakarat",
    focus: "Alavartalon voima",
    movements: ["Kyykky", "Peruutusaskelkyykky", "Lantionnosto", "Pohjenousu", "Seinäistunta"],
  },
  {
    id: "core",
    name: "Keskivartalo",
    focus: "Vatsa ja keskivartalon hallinta",
    movements: ["Lankku", "Polkupyörävatsat", "Dead bug", "Sivulankku", "Vuorikiipeilijä"],
  },
];

const goalPresets = [
  { type: "workouts_per_week", label: "Treeniä viikossa", unit: "treeniä / viikko" },
  { type: "weight", label: "Tavoitepaino", unit: "kg" },
  { type: "lift", label: "Nostotavoite", unit: "kg" },
];

const MOVEMENT_SECONDS = 40;
const REST_SECONDS = 15;

function getInitialTheme() {
  const savedTheme = localStorage.getItem("fitnessPlannerTheme");
  if (savedTheme === "light" || savedTheme === "dark") return savedTheme;
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function getInitialPalette() {
  const savedPalette = localStorage.getItem("fitnessPlannerPalette");
  return ["ocean", "forest", "sunset", "berry"].includes(savedPalette)
    ? savedPalette
    : "ocean";
}

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [theme, setTheme] = useState(getInitialTheme);
  const [palette, setPalette] = useState(getInitialPalette);
  const [session, setSession] = useState(() => {
    const token = localStorage.getItem("fitnessPlannerToken");
    const username = localStorage.getItem("fitnessPlannerUsername");
    return token && username ? { token, username } : null;
  });
  const [accountError, setAccountError] = useState("");
  const [profile, setProfile] = useState({
    nickname: "",
    bio: "",
    avatarColor: "ocean",
  });
  const [profileLoadedToken, setProfileLoadedToken] = useState(null);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [workouts, setWorkouts] = useState([]);
  const [goals, setGoals] = useState([]);
  const [dataError, setDataError] = useState("");
  const [activeProgram, setActiveProgram] = useState(null);

  const [newWorkout, setNewWorkout] = useState("");
  const [newGoal, setNewGoal] = useState({
    type: goalPresets[0].type,
    targetValue: "",
    targetDate: "",
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("fitnessPlannerTheme", theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.palette = palette;
    localStorage.setItem("fitnessPlannerPalette", palette);
  }, [palette]);

  useEffect(() => {
    if (!session) return undefined;

    let active = true;
    getProfile(session.token)
      .then((data) => {
        if (active) setProfile(data);
      })
      .catch((err) => {
        if (active) setProfileError(err.message);
      })
      .finally(() => {
        if (active) setProfileLoadedToken(session.token);
      });
    getWorkouts(session.token)
      .then((data) => {
        if (active) setWorkouts(data);
      })
      .catch((err) => {
        if (active) setDataError(err.message);
      });
    getGoals(session.token)
      .then((data) => {
        if (active) setGoals(data);
      })
      .catch((err) => {
        if (active) setDataError(err.message);
      });
    return () => {
      active = false;
    };
  }, [session]);

  async function addWorkout(e) {
    e.preventDefault();

    if (newWorkout.trim() === "") return;
    if (!session) {
      setActivePage("LogIn");
      return;
    }

    const name = newWorkout.trim();
    try {
      const { id } = await createWorkout(session.token, {
        name,
        performedOn: new Date().toISOString().slice(0, 10),
        durationMin: 45,
      });
      setWorkouts((current) => [
        ...current,
        { id, name, exercises: 0, duration_min: 45, completed: false },
      ]);
      setNewWorkout("");
    } catch (err) {
      setDataError(err.message);
    }
  }

  async function toggleWorkout(id) {
    const workout = workouts.find((item) => item.id === id);
    if (!workout) return;
    const completed = !workout.completed;
    try {
      await updateWorkout(session.token, id, { completed });
      setWorkouts((current) =>
        current.map((item) => item.id === id ? { ...item, completed } : item)
      );
    } catch (err) {
      setDataError(err.message);
    }
  }

  async function deleteWorkout(id) {
    try {
      await removeWorkout(session.token, id);
      setWorkouts((current) => current.filter((workout) => workout.id !== id));
    } catch (err) {
      setDataError(err.message);
    }
  }

  async function addGoal(e) {
    e.preventDefault();
    if (!session) {
      setActivePage("LogIn");
      return;
    }

    try {
      const { id } = await createGoal(session.token, {
        type: newGoal.type,
        targetValue: Number(newGoal.targetValue),
        targetDate: newGoal.targetDate || null,
      });
      setGoals((current) => [
        ...current,
        {
          id,
          type: newGoal.type,
          target_value: Number(newGoal.targetValue),
          target_date: newGoal.targetDate || null,
          achieved_at: null,
        },
      ]);
      setNewGoal((current) => ({ ...current, targetValue: "", targetDate: "" }));
    } catch (err) {
      setDataError(err.message);
    }
  }

  async function toggleGoal(goal) {
    const achieved = !goal.achieved_at;
    try {
      await updateGoal(session.token, goal.id, { achieved });
      setGoals((current) =>
        current.map((item) =>
          item.id === goal.id
            ? { ...item, achieved_at: achieved ? new Date().toISOString() : null }
            : item
        )
      );
    } catch (err) {
      setDataError(err.message);
    }
  }

  async function deleteGoal(id) {
    try {
      await removeGoal(session.token, id);
      setGoals((current) => current.filter((goal) => goal.id !== id));
    } catch (err) {
      setDataError(err.message);
    }
  }

  async function saveCompletedProgram(program) {
    if (!session) {
      setDataError("Kirjaudu sisään tallentaaksesi treenin historiaan.");
      setActivePage("LogIn");
      return;
    }

    const performedOn = new Date().toISOString().slice(0, 10);
    const durationMin = Math.max(
      1,
      Math.ceil(
        (program.movements.length * MOVEMENT_SECONDS +
          Math.max(0, program.movements.length - 1) * REST_SECONDS) /
          60,
      ),
    );

    try {
      const { id } = await createWorkout(session.token, {
        name: program.name,
        performedOn,
        durationMin,
        completed: true,
      });
      setWorkouts((current) => [
        ...current,
        {
          id,
          name: program.name,
          exercises: program.movements.length,
          duration_min: durationMin,
          performed_on: performedOn,
          completed: true,
        },
      ]);
    } catch (err) {
      setDataError(err.message);
    }
  }

  const completed = workouts.filter((workout) => workout.completed).length;
  const completedHistory = workouts.filter((workout) => workout.completed);
  const profileLoading = Boolean(session && profileLoadedToken !== session.token);

  function handleLoggedIn(data) {
    localStorage.setItem("fitnessPlannerToken", data.token);
    localStorage.setItem("fitnessPlannerUsername", data.username);
    setProfileError("");
    setSession({ token: data.token, username: data.username });
    setActivePage("Dashboard");
  }

  function handleLogOut() {
    localStorage.removeItem("fitnessPlannerToken");
    localStorage.removeItem("fitnessPlannerUsername");
    setWorkouts([]);
    setGoals([]);
    setProfile({ nickname: "", bio: "", avatarColor: "ocean" });
    setProfileLoadedToken(null);
    setProfileError("");
    setSession(null);
    setActivePage("Dashboard");
  }

  function handleProfileChange(field, value) {
    setProfile((current) => ({ ...current, [field]: value }));
  }

  async function handleProfileSave(nextProfile) {
    setProfileSaving(true);
    setProfileError("");
    try {
      const savedProfile = await updateProfile(session.token, nextProfile);
      setProfile(savedProfile);
      return true;
    } catch (err) {
      setProfileError(err.message);
      return false;
    } finally {
      setProfileSaving(false);
    }
  }

  async function handleDeleteAccount() {
    if (!window.confirm("Haluatko varmasti poistaa tilisi? Tätä ei voi peruuttaa.")) {
      return;
    }

    setAccountError("");
    try {
      await deleteAccount(session.token);
      handleLogOut();
    } catch (err) {
      setAccountError(err.message);
    }
  }

  return (
    <div className="app">
      <header className="topbar">
        <div>
          <p className="date">OMA KUNTOILUSUUNNITELMA</p>
          <h1>
            {activePage === "Dashboard"
              ? "Koti"
              : activePage}
          </h1>
        </div>
      </header>

      <aside className="sidebar">
        <h2 className="logo">Winter Arc Planner</h2>
        <p className="menu-title">
          VALIKKO
          <button type="button" onClick={() => setActivePage("LogIn")}>
            Kirjaudu
          </button>
        </p>

        {["Koti", "Treenit", "Historia", "Tili", "Asetukset"].map((page) => (
          <button
            key={page}
            className={`nav-button ${
              activePage === (page === "Koti" ? "Dashboard" : page)
                ? "active"
                : ""
            }`}
            onClick={() => setActivePage(page === "Koti" ? "Dashboard" : page)}
          >
            {page === "Koti"}
            {page === "Treenit"}
            {page === "Historia"}
            <span>{page}</span>
          </button>
        ))}

        <button
          type="button"
          className={`sidebar-bottom ${activePage === "Oma profiili" ? "active" : ""}`}
          onClick={() => setActivePage("Oma profiili")}
        >
          <ProfileAvatar color={profile.avatarColor} size="small" />
          <div>
            <strong>{profile.nickname || session?.username || "Oma profiili"}</strong>
            <p>{session ? "Oma profiili" : "Fitness-jäsen"}</p>
          </div>
        </button>
      </aside>

      <main className="main">
        {dataError && <p role="alert">{dataError}</p>}
        {activePage === "LogIn" && (
          <LogIn
            onSignUp={() => setActivePage("SignUp")}
            onLoggedIn={handleLoggedIn}
          />
        )}

        {activePage === "SignUp" && (
          <SignUp onLogIn={() => setActivePage("LogIn")} />
        )}

        {activePage === "Oma profiili" && (
          session ? (
            <ProfileView
              profile={profile}
              username={session.username}
              loading={profileLoading}
              saving={profileSaving}
              error={profileError}
              onProfileChange={handleProfileChange}
              onSave={handleProfileSave}
            />
          ) : (
            <section className="section-card">
              <p className="green-text">OMA PROFIILI</p>
              <h2>Kirjaudu sisään</h2>
              <p className="description">
                Kirjaudu sisään muokataksesi ja tallentaaksesi profiilisi.
              </p>
              <LogIn
                onSignUp={() => setActivePage("SignUp")}
                onLoggedIn={handleLoggedIn}
              />
            </section>
          )
        )}

        {activePage === "Tili" && (
          session ? (
            <>
              <AccountManagement
                username={session.username}
                onLogOut={handleLogOut}
                onDeleteAccount={handleDeleteAccount}
              />
              {accountError && <p role="alert">{accountError}</p>}
            </>
          ) : (
            <LogIn
              onSignUp={() => setActivePage("SignUp")}
              onLoggedIn={handleLoggedIn}
            />
          )
        )}

        {activePage === "Asetukset" && (
          <Settings
            theme={theme}
            onThemeChange={setTheme}
            palette={palette}
            onPaletteChange={setPalette}
          />
        )}

        {activePage === "Dashboard" && (
          <>
            <section className="welcome">
              <div>
                <h2>Welcome to Fit-maxxing brother!</h2>
                <h2 className="muted-heading">Ascend without destroying your bones!</h2>
                <p>
                  Suunnittele treenisi ja aseta omat tavoitteesi
                  yhdessä paikassa.
                </p>
                <button
                  className="primary-button"
                  onClick={() => setActivePage("Treenit")}
                >
                  Katso treenit
                </button>
              </div>
            </section>

            <section className="stats">
              <div className="stat-card">
                <p>Viikon treenit</p>
                <h2>{workouts.length}</h2>
                <span>suunniteltua treeniä</span>
              </div>
              <div className="stat-card">
                <p>Suoritetut treenit</p>
                <h2>{completed}</h2>
                <span>hyvää työtä!</span>
              </div>
            </section>

            <section className="section-card">
              <div className="section-heading">
                <div>
                  <p className="green-text">OMA SUUNNITELMA</p>
                  <h2>Tavoitteet</h2>
                </div>
              </div>
              {session ? (
                <>
                  <form className="goal-form" onSubmit={addGoal}>
                    <label>
                      Tavoitteen tyyppi
                      <select
                        value={newGoal.type}
                        onChange={(e) =>
                          setNewGoal((current) => ({ ...current, type: e.target.value }))
                        }
                      >
                        {goalPresets.map((preset) => (
                          <option key={preset.type} value={preset.type}>
                            {preset.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Tavoite ({goalPresets.find((preset) => preset.type === newGoal.type).unit})
                      <input
                        type="number"
                        min="0.01"
                        step="any"
                        required
                        value={newGoal.targetValue}
                        onChange={(e) =>
                          setNewGoal((current) => ({ ...current, targetValue: e.target.value }))
                        }
                      />
                    </label>
                    <label>
                      Tavoitepäivä (valinnainen)
                      <input
                        type="date"
                        value={newGoal.targetDate}
                        onChange={(e) =>
                          setNewGoal((current) => ({ ...current, targetDate: e.target.value }))
                        }
                      />
                    </label>
                    <button className="primary-button" type="submit">
                      + Lisää tavoite
                    </button>
                  </form>
                  {goals.length === 0 ? (
                    <p className="description">Aseta ensimmäinen tavoitteesi yllä.</p>
                  ) : (
                    <div className="goal-grid">
                      {goals.map((goal) => {
                        const preset = goalPresets.find((item) => item.type === goal.type);
                        return (
                          <article className="goal-card" key={goal.id}>
                            <div>
                              <p className="green-text">{preset?.label || goal.type}</p>
                              <h3>
                                {Number(goal.target_value)} {preset?.unit || ""}
                              </h3>
                              {goal.target_date && (
                                <p className="description">
                                  Tavoitepäivä: {String(goal.target_date).slice(0, 10)}
                                </p>
                              )}
                            </div>
                            <div className="goal-actions">
                              <button
                                className={`done-button ${goal.achieved_at ? "completed" : ""}`}
                                type="button"
                                onClick={() => toggleGoal(goal)}
                              >
                                {goal.achieved_at ? "Saavutettu" : "Merkitse saavutetuksi"}
                              </button>
                              <button
                                className="delete-button"
                                type="button"
                                onClick={() => deleteGoal(goal.id)}
                                aria-label={`Poista tavoite ${preset?.label || goal.type}`}
                              >
                                Poista
                              </button>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </>
              ) : (
                <div>
                  <p className="description">
                    Kirjaudu sisään lisätäksesi ja tallentaaksesi tavoitteesi tilillesi.
                  </p>
                  <button className="primary-button" onClick={() => setActivePage("LogIn")}>
                    Kirjaudu sisään
                  </button>
                </div>
              )}
            </section>

            <WorkoutList
              workouts={workouts.slice(0, 3)}
              toggleWorkout={toggleWorkout}
              deleteWorkout={deleteWorkout}
            />
          </>
        )}

        {activePage === "Treenit" && (
          <>
            {activeProgram && (
              <WorkoutTimer
                key={activeProgram.id}
                program={activeProgram}
                onClose={() => setActiveProgram(null)}
                onComplete={saveCompletedProgram}
              />
            )}

            <section className="section-card">
              <div className="section-heading">
                <div>
                  <p className="green-text">VALMIIT OHJELMAT</p>
                  <h2>Valitse treeni</h2>
                </div>
                <span className="workout-count">40 s / liike · 15 s lepo</span>
              </div>
              <p className="description">
                Valitse ohjelma ja ajastin käynnistyy heti.
              </p>
              <div className="program-grid">
                {workoutPrograms.map((program) => (
                  <article className="program-card" key={program.id}>
                    <div>
                      <h3>{program.name}</h3>
                      <p className="description">{program.focus}</p>
                    </div>
                    <ul className="movement-list">
                      {program.movements.map((movement) => (
                        <li key={movement}>{movement}</li>
                      ))}
                    </ul>
                    <button
                      className="primary-button"
                      onClick={() => {
                        if (!session) {
                          setActivePage("LogIn");
                          return;
                        }
                        setActiveProgram(program);
                      }}
                    >
                      Aloita treeni
                    </button>
                  </article>
                ))}
              </div>
            </section>

            <section className="section-card">
              <h2>Lisää uusi treeni</h2>
              <p className="description">
                Tai tee omasi.
              </p>
              <form className="add-form" onSubmit={addWorkout}>
                <input
                  type="text"
                  placeholder="Esim. Olkapäätreeni"
                  value={newWorkout}
                  onChange={(e) => setNewWorkout(e.target.value)}
                />
                <button className="primary-button" type="submit">
                  + Lisää treeni
                </button>
              </form>
            </section>

            <WorkoutList
              workouts={workouts}
              toggleWorkout={toggleWorkout}
              deleteWorkout={deleteWorkout}
            />
          </>
        )}

        {activePage === "Historia" && (
          <section className="section-card">
            <h2>Treenihistoria</h2>
            <p className="description">Suoritetut treenisi.</p>
            <div className="workout-list workout-card-grid history-list">
              {completedHistory.length === 0 ? (
                <p className="description">Suoritettuja treenejä ei vielä ole.</p>
              ) : (
                completedHistory.map((workout) => (
                  <div className="workout-item" key={workout.id}>
                    <div className="workout-info">
                      <h3>{workout.name}</h3>
                      <p>
                        {workout.exercises} liikettä · {workout.duration_min} min
                      </p>
                      {workout.performed_on && (
                        <p>
                          Suoritettu: {String(workout.performed_on).slice(0, 10)}
                        </p>
                      )}
                    </div>
                    <button
                      className="done-button completed"
                      type="button"
                      disabled
                    >
                      Valmis
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

function WorkoutTimer({ program, onClose, onComplete }) {
  const [movementIndex, setMovementIndex] = useState(0);
  const [phase, setPhase] = useState("exercise");
  const [secondsRemaining, setSecondsRemaining] = useState(MOVEMENT_SECONDS);
  const [isRunning, setIsRunning] = useState(true);
  const [isComplete, setIsComplete] = useState(false);
  const completionSavedRef = useRef(false);
  const movement = program.movements[movementIndex];

  useEffect(() => {
    if (isComplete && !completionSavedRef.current) {
      completionSavedRef.current = true;
      onComplete(program);
    }
  }, [isComplete, onComplete, program]);

  useEffect(() => {
    if (!isRunning || isComplete) return undefined;

    const timeoutId = window.setTimeout(() => {
      if (secondsRemaining > 1) {
        setSecondsRemaining(secondsRemaining - 1);
      } else if (phase === "rest") {
        const nextMovement = movementIndex + 1;
        setMovementIndex(nextMovement);
        setPhase("exercise");
        setSecondsRemaining(MOVEMENT_SECONDS);
      } else if (movementIndex === program.movements.length - 1) {
        setSecondsRemaining(0);
        setIsRunning(false);
        setIsComplete(true);
      } else {
        setPhase("rest");
        setSecondsRemaining(REST_SECONDS);
      }
    }, 1000);

    return () => window.clearTimeout(timeoutId);
  }, [
    isComplete,
    isRunning,
    movementIndex,
    phase,
    program.movements.length,
    secondsRemaining,
  ]);

  function skipToNextMovement() {
    if (movementIndex === program.movements.length - 1) {
      setSecondsRemaining(0);
      setIsRunning(false);
      setIsComplete(true);
      return;
    }

    const nextMovement = movementIndex + 1;
    setMovementIndex(nextMovement);
    setPhase("exercise");
    setSecondsRemaining(MOVEMENT_SECONDS);
  }

  function restart() {
    completionSavedRef.current = false;
    setMovementIndex(0);
    setPhase("exercise");
    setSecondsRemaining(MOVEMENT_SECONDS);
    setIsComplete(false);
    setIsRunning(true);
  }

  const formattedTime = `${String(Math.floor(secondsRemaining / 60)).padStart(2, "0")}:${String(
    secondsRemaining % 60,
  ).padStart(2, "0")}`;

  return (
    <section className="section-card timer-panel" aria-live="polite">
      <div className="section-heading">
        <div>
          <p className="green-text">TREENIAJASTIN</p>
          <h2>{program.name}</h2>
        </div>
        <button className="delete-button" onClick={onClose}>
          Sulje ajastin
        </button>
      </div>

      {isComplete ? (
        <div className="timer-content">
          <h3>Treeni valmis — hienoa työtä!</h3>
          <div className="timer-actions">
            <button className="primary-button" onClick={restart}>
              Aloita uudelleen
            </button>
            <button className="done-button" onClick={onClose}>
              Valmis
            </button>
          </div>
        </div>
      ) : (
        <div className="timer-content">
          <p className="description">
            {phase === "rest" ? "Lepo" : `Liike ${movementIndex + 1} / ${program.movements.length}`}
          </p>
          <h3>{phase === "rest" ? "Hengähdä hetki" : movement}</h3>
          <p className="timer-countdown" aria-label={`${secondsRemaining} sekuntia`}>
            {formattedTime}
          </p>
          <div className="progress timer-progress">
            <div
              className="progress-fill"
              style={{
                width: `${((movementIndex + (phase === "rest" ? 0.5 : 0)) / program.movements.length) * 100}%`,
              }}
            />
          </div>
          <div className="timer-actions">
            <button
              className="primary-button"
              onClick={() => setIsRunning((running) => !running)}
            >
              {isRunning ? "Tauko" : "Jatka"}
            </button>
            <button className="done-button" onClick={skipToNextMovement}>
              Ohita liike
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

function WorkoutList({ workouts, toggleWorkout, deleteWorkout }) {
  return (
    <section className="section-card">
      <div className="section-heading">
        <div>
          <p className="green-text">TREENIOHJELMA</p>
          <h2>Treenisi</h2>
        </div>
        <span className="workout-count">
          {workouts.length} treeniä
        </span>
      </div>

      {workouts.length === 0 ? (
        <p className="description">Ei vielä treenejä. Lisää ensimmäinen!</p>
      ) : (
        <div className="workout-list workout-card-grid">
          {workouts.map((workout) => (
            <div className="workout-item" key={workout.id}>
              <div className="workout-info">
                <h3>{workout.name}</h3>
                <p>
                  {workout.exercises} liikettä · {workout.duration_min} min
                </p>
              </div>
              <button
                className={`done-button ${
                  workout.completed ? "completed" : ""
                }`}
                onClick={() => toggleWorkout(workout.id)}
              >
                {workout.completed ? "Valmis" : "Aloita"}
              </button>
              <button
                className="delete-button"
                onClick={() => deleteWorkout(workout.id)}
                aria-label={`Poista ${workout.name}`}
                title="Poista treeni"
              >
                Poista
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default App;
