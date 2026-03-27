import { useEffect, useMemo, useState } from "react";
import { useAppDispatch, useAppSelector } from "../store";
import { updateProfileAsync } from "../store/slices/authSlice";
import { showToast } from "../store/slices/uiSlice";

export function ProfilePage() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const saving = useAppSelector((state) => state.auth.loading);

  const [name, setName] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  useEffect(() => {
    setName(user?.name ?? "");
    setImageUrl(user?.imageUrl ?? "");
  }, [user?.imageUrl, user?.name]);

  const email = useMemo(() => user?.email ?? "", [user?.email]);

  const onSave = async (event: React.FormEvent): Promise<void> => {
    event.preventDefault();
    if (!name.trim()) {
      dispatch(showToast({ type: "warning", message: "Name is required." }));
      return;
    }

    const normalizedImageUrl = imageUrl.trim();
    const result = await dispatch(
      updateProfileAsync({ name: name.trim(), imageUrl: normalizedImageUrl ? normalizedImageUrl : null })
    );

    if (updateProfileAsync.fulfilled.match(result)) {
      dispatch(showToast({ type: "success", message: "Profile updated." }));
      return;
    }
    dispatch(showToast({ type: "error", message: String(result.payload ?? "Failed to update profile.") }));
  };

  return (
    <section>
      <div className="page-header">
        <h1 className="page-title">My Profile</h1>
        <p className="page-subtitle">Update your name and profile image. Email cannot be changed.</p>
      </div>

      <div className="card" style={{ maxWidth: 640 }}>
        <div className="card-body">
          <form onSubmit={onSave} className="card-body" style={{ padding: 0 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="profile-email">
                Email (read-only)
              </label>
              <input id="profile-email" value={email} readOnly disabled />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="profile-name">
                Name
              </label>
              <input
                id="profile-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="profile-image">
                Profile Image URL
              </label>
              <input
                id="profile-image"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://example.com/avatar.png"
              />
              {imageUrl.trim() && (
                <div style={{ marginTop: "0.75rem", display: "flex", alignItems: "center", gap: "0.75rem" }}>
                  <img
                    src={imageUrl.trim()}
                    alt="Profile preview"
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: 999,
                      objectFit: "cover",
                      border: "1px solid var(--border)",
                      background: "var(--bg-tertiary)",
                    }}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.display = "none";
                    }}
                  />
                  <span style={{ color: "var(--text-secondary)", fontSize: "0.875rem" }}>Preview</span>
                </div>
              )}
            </div>

            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Saving..." : "Save changes"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

