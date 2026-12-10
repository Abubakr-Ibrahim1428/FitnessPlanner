import { useState } from "react";
import "./profileview.css";

const avatarColors = [
  { id: "ocean", label: "Meri" },
  { id: "forest", label: "Metsä" },
  { id: "sunset", label: "Auringonlasku" },
  { id: "berry", label: "Marja" },
  { id: "violet", label: "Violetti" },
];

export function ProfileAvatar({ color, size }) {
  return (
    <span className={`profile-avatar avatar-${color}${size === "small" ? " profile-avatar-small" : ""}`}>
      <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
        <circle cx="50" cy="34" r="16" />
        <path d="M16 96c0-19 15-34 34-34s34 15 34 34v4H16z" />
      </svg>
    </span>
  );
}

function ProfileView({
  profile,
  username,
  loading,
  saving,
  error,
  onProfileChange,
  onSave,
}) {
  const [saved, setSaved] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
    setSaved(false);
    onSave({
      nickname: profile.nickname.trim(),
      bio: profile.bio.trim(),
      avatarColor: profile.avatarColor,
    }).then(setSaved);
  }

  const displayName = profile.nickname.trim() || username;

  return (
    <section className="profile-page section-card">
      <p className="green-text">OMA PROFIILI</p>
      <h2>Muokkaa profiiliasi</h2>
      <p className="description">
        Valitse profiilillesi väri ja kerro hieman itsestäsi.
      </p>

      {loading ? (
        <p className="description" role="status">Ladataan profiilia...</p>
      ) : (
        <form className="profile-form" onSubmit={handleSubmit}>
          <div className="profile-preview">
            <ProfileAvatar color={profile.avatarColor} />
            <div>
              <h3>{displayName}</h3>
              <p className="description">@{username}</p>
            </div>
          </div>

          <label className="profile-field">
            Profiilikuvan väri
            <select
              value={profile.avatarColor}
              onChange={(event) => {
                setSaved(false);
                onProfileChange("avatarColor", event.target.value);
              }}
            >
              {avatarColors.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="profile-field">
            Nimimerkki
            <input
              type="text"
              maxLength={40}
              value={profile.nickname}
              onChange={(event) => {
                setSaved(false);
                onProfileChange("nickname", event.target.value);
              }}
              placeholder={username}
            />
          </label>

          <label className="profile-field">
            Bio
            <textarea
              maxLength={240}
              rows={4}
              value={profile.bio}
              onChange={(event) => {
                setSaved(false);
                onProfileChange("bio", event.target.value);
              }}
              placeholder="Kerro lyhyesti tavoitteistasi tai treenimatkastasi..."
            />
            <span className="bio-count">{profile.bio.length}/240</span>
          </label>

          {error && <p className="profile-message error-message" role="alert">{error}</p>}
          {saved && !error && (
            <p className="profile-message" role="status">Profiili tallennettu.</p>
          )}

          <button className="primary-button" type="submit" disabled={saving}>
            {saving ? "Tallennetaan..." : "Tallenna profiili"}
          </button>
        </form>
      )}
    </section>
  );
}

export default ProfileView;