import React, { useEffect, useState } from "react";
import PageHeader from "../../components/PageHeader.jsx";
import Card from "../../components/Card.jsx";
import Button from "../../components/Button.jsx";
import Toast from "../../components/Toast.jsx";
import api, { getErrorMessage } from "../../api/client.js";
import { useI18n } from "../../context/I18nContext.jsx";

const AdminSettings = () => {
  const [profile, setProfile] = useState({ email: "", phone: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "" });
  const { t } = useI18n();

  useEffect(() => {
    setLoading(true);
    api
      .get("/users/me")
      .then((res) => {
        setProfile({ email: res.data.email || "", phone: res.data.phone || "" });
      })
      .catch((err) => setError(getErrorMessage(err, t("errors.loadProfile"))))
      .finally(() => setLoading(false));
  }, []);

  const saveProfile = () => {
    setSaving(true);
    setError("");
    setSuccess("");
    api
      .put("/users/me", profile)
      .then(() => setSuccess(t("common.settingsSaved")))
      .catch((err) => setError(getErrorMessage(err, t("errors.saveSettings"))))
      .finally(() => setSaving(false));
  };

  const updatePassword = () => {
    setPasswordSaving(true);
    setError("");
    setSuccess("");
    api
      .put("/users/me/password", passwords)
      .then(() => {
        setSuccess(t("common.passwordUpdated"));
        setPasswords({ currentPassword: "", newPassword: "" });
      })
      .catch((err) => setError(getErrorMessage(err, t("errors.updatePassword"))))
      .finally(() => setPasswordSaving(false));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("admin.settingsTitle")}
        subtitle={t("admin.settingsSubtitle")}
      />
      {error && (
        <div className="rounded-xl border border-danger-500/20 bg-danger-500/10 px-4 py-3 text-sm text-danger-600">
          {error}
        </div>
      )}
      {success && <Toast type="success" message={success} />}
      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        <Card className="space-y-2">
          {[t("admin.profile"), t("nav.organization"), t("nav.roles"), t("common.notifications")].map((item) => (
            <div
              key={item}
              className="rounded-xl px-3 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-50"
            >
              {item}
            </div>
          ))}
        </Card>
        <div className="space-y-6">
          <Card className="space-y-4">
            <h3 className="font-display text-lg font-semibold">{t("admin.profile")}</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="text-sm font-medium text-neutral-600">
                {t("common.email")}
                <input
                  className="mt-2 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                  placeholder={t("common.emailPlaceholder")}
                  value={profile.email}
                  onChange={(event) => setProfile({ ...profile, email: event.target.value })}
                  disabled={loading}
                />
              </label>
              <label className="text-sm font-medium text-neutral-600">
                {t("common.phone")}
                <input
                  className="mt-2 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                  placeholder={t("common.phonePlaceholder")}
                  value={profile.phone}
                  onChange={(event) => setProfile({ ...profile, phone: event.target.value })}
                  disabled={loading}
                />
              </label>
            </div>
            <div className="flex justify-end">
              <Button onClick={saveProfile} disabled={saving || loading}>
                {saving ? t("common.saving") : t("common.saveChanges")}
              </Button>
            </div>
          </Card>
          <Card className="space-y-4">
            <h3 className="font-display text-lg font-semibold">{t("admin.security")}</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <input
                className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                placeholder={t("common.currentPassword")}
                type="password"
                value={passwords.currentPassword}
                onChange={(event) =>
                  setPasswords({ ...passwords, currentPassword: event.target.value })
                }
              />
              <input
                className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                placeholder={t("common.newPassword")}
                type="password"
                value={passwords.newPassword}
                onChange={(event) =>
                  setPasswords({ ...passwords, newPassword: event.target.value })
                }
              />
            </div>
            <div className="flex justify-end">
              <Button variant="secondary" onClick={updatePassword} disabled={passwordSaving}>
                {passwordSaving ? t("common.updating") : t("common.updatePassword")}
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminSettings;
