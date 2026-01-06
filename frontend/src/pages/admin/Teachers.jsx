import React, { useEffect, useMemo, useState } from "react";
import { Plus, UsersRound } from "lucide-react";
import PageHeader from "../../components/PageHeader.jsx";
import Card from "../../components/Card.jsx";
import Button from "../../components/Button.jsx";
import Badge from "../../components/Badge.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import Drawer from "../../components/Drawer.jsx";
import Modal from "../../components/Modal.jsx";
import SkeletonLoader from "../../components/SkeletonLoader.jsx";
import api, { getErrorMessage } from "../../api/client.js";
import { useI18n } from "../../context/I18nContext.jsx";

const initialForm = {
  fullName: "",
  subjects: "",
  groups: [],
  active: true,
  email: "",
  phone: "",
  password: ""
};

const AdminTeachers = () => {
  const [teachers, setTeachers] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [archiving, setArchiving] = useState(null);
  const [includeArchived, setIncludeArchived] = useState(false);
  const { t } = useI18n();

  const widthSteps = [
    "w-1/10",
    "w-2/10",
    "w-3/10",
    "w-4/10",
    "w-5/10",
    "w-6/10",
    "w-7/10",
    "w-8/10",
    "w-9/10",
    "w-full"
  ];
  const getWidthClass = (value) => {
    const index = Math.min(Math.max(Math.round(value / 10), 1), 10) - 1;
    return widthSteps[index];
  };

  const fetchData = () => {
    setLoading(true);
    setError("");
    Promise.all([
      api.get("/teachers", {
        params: includeArchived ? { includeArchived: "true" } : {}
      }),
      api.get("/groups")
    ])
      .then(([teachersRes, groupsRes]) => {
        setTeachers(teachersRes.data || []);
        setGroups(groupsRes.data || []);
      })
      .catch((err) => setError(getErrorMessage(err, t("errors.loadTeachers"))))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
  }, [includeArchived]);

  const groupMap = useMemo(() => {
    return groups.reduce((acc, group) => {
      acc[group._id] = group.name;
      return acc;
    }, {});
  }, [groups]);

  const openCreate = () => {
    setEditing(null);
    setForm(initialForm);
    setDrawerOpen(true);
  };

  const openEdit = (teacher) => {
    setEditing(teacher);
    setForm({
      fullName: teacher.fullName || "",
      subjects: (teacher.subjects || []).join(", "),
      groups: teacher.groups || [],
      active: teacher.active !== false,
      email: "",
      phone: "",
      password: ""
    });
    setDrawerOpen(true);
  };

  const handleSave = () => {
    setSaving(true);
    const payload = {
      fullName: form.fullName,
      subjects: form.subjects
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      groups: form.groups,
      active: form.active
    };

    if (!editing && (form.email || form.phone || form.password)) {
      payload.email = form.email || undefined;
      payload.phone = form.phone || undefined;
      payload.password = form.password || undefined;
    }

    const request = editing
      ? api.put(`/teachers/${editing._id}`, payload)
      : api.post("/teachers", payload);

    request
      .then(() => {
        setDrawerOpen(false);
        fetchData();
      })
      .catch((err) => setError(getErrorMessage(err, t("errors.saveTeacher"))))
      .finally(() => setSaving(false));
  };

  const handleArchive = () => {
    if (!archiving) return;
    api
      .delete(`/teachers/${archiving._id}`)
      .then(() => {
        setConfirmOpen(false);
        setArchiving(null);
        fetchData();
      })
      .catch((err) => setError(getErrorMessage(err, t("errors.archiveTeacher"))));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("admin.teachersTitle")}
        subtitle={t("admin.teachersSubtitle")}
        actions={
          <Button onClick={openCreate}>
            <Plus size={16} /> {t("admin.addTeacher")}
          </Button>
        }
      />
      {error && (
        <div className="rounded-xl border border-danger-500/20 bg-danger-500/10 px-4 py-3 text-sm text-danger-600">
          {error}
        </div>
      )}
      <div className="flex items-center gap-3 text-xs text-neutral-500">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={includeArchived}
            onChange={(event) => setIncludeArchived(event.target.checked)}
            className="h-4 w-4 rounded border-neutral-300 text-primary-600"
          />
          {t("admin.showArchived")}
        </label>
      </div>
      {loading && <SkeletonLoader lines={6} />}
      {!loading && teachers.length === 0 && (
        <Card>
          <EmptyState
            icon={UsersRound}
            title={t("admin.noTeachers")}
            description={t("admin.noTeachersDesc")}
            actionLabel={t("admin.addTeacher")}
            onAction={openCreate}
          />
        </Card>
      )}
      {!loading && teachers.length > 0 && (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {teachers.map((teacher) => {
            const progress = Math.min((teacher.groups || []).length * 20, 100);
            return (
              <Card
                key={teacher._id}
                className={`group space-y-4 transition ${!teacher.isActive ? "opacity-60" : ""}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-2xl bg-neutral-100" />
                    <div>
                      <div className="font-display text-base font-semibold text-neutral-900">
                        {teacher.fullName}
                      </div>
                      <div className="text-xs text-neutral-500">
                        {(teacher.subjects || []).join(", ") || t("common.noSubjects")}
                      </div>
                    </div>
                  </div>
                  <Badge variant={teacher.isActive ? "active" : "archived"}>
                    {teacher.isActive ? t("common.active") : t("common.archived")}
                  </Badge>
                </div>
                <div className="mt-4 text-sm text-neutral-500">
                  {t("common.groupsLabel")}:{" "}
                  {(teacher.groups || []).length > 0
                    ? teacher.groups
                        .map((groupId) => groupMap[groupId] || t("common.group"))
                        .join(", ")
                    : t("common.unassigned")}
                </div>
                <div>
                  <div className="text-xs text-neutral-400">{t("admin.activityLevel")}</div>
                  <div className="mt-2 h-2 w-full rounded-full bg-neutral-100">
                    <div className={`h-2 rounded-full bg-primary-500 ${getWidthClass(progress)}`} />
                  </div>
                </div>
                <div className="flex gap-2 opacity-0 transition group-hover:opacity-100">
                  <Button variant="secondary" onClick={() => openEdit(teacher)}>
                    {t("common.edit")}
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setArchiving(teacher);
                      setConfirmOpen(true);
                    }}
                    disabled={!teacher.isActive}
                  >
                    {t("common.archive")}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Drawer
        open={drawerOpen}
        title={editing ? t("admin.editTeacher") : t("admin.addTeacherTitle")}
        onClose={() => setDrawerOpen(false)}
      >
        <div className="space-y-4">
          <label className="text-sm font-medium text-neutral-600">
            {t("common.fullName")}
            <input
              className="mt-2 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
              value={form.fullName}
              onChange={(event) => setForm({ ...form, fullName: event.target.value })}
            />
          </label>
          <label className="text-sm font-medium text-neutral-600">
            {t("common.subjects")} ({t("common.commaSeparated")})
            <input
              className="mt-2 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
              value={form.subjects}
              onChange={(event) => setForm({ ...form, subjects: event.target.value })}
            />
          </label>
          <label className="text-sm font-medium text-neutral-600">
            {t("common.assignGroups")}
            <select
              multiple
              className="mt-2 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
              value={form.groups}
              onChange={(event) =>
                setForm({
                  ...form,
                  groups: Array.from(event.target.selectedOptions).map((item) => item.value)
                })
              }
            >
              {groups.map((group) => (
                <option key={group._id} value={group._id}>
                  {group.name}
                </option>
              ))}
            </select>
          </label>
          {!editing && (
            <div className="space-y-3 rounded-xl border border-neutral-200 bg-neutral-50 p-3">
              <div className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                {t("common.teacherAccountOptional")}
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <label className="text-sm font-medium text-neutral-600">
                  {t("common.email")}
                  <input
                    className="mt-2 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                    value={form.email}
                    onChange={(event) => setForm({ ...form, email: event.target.value })}
                  />
                </label>
                <label className="text-sm font-medium text-neutral-600">
                  {t("common.phone")}
                  <input
                    className="mt-2 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                    value={form.phone}
                    onChange={(event) => setForm({ ...form, phone: event.target.value })}
                  />
                </label>
              </div>
              <label className="text-sm font-medium text-neutral-600">
                {t("admin.tempPassword")}
                <input
                  type="password"
                  className="mt-2 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                  value={form.password}
                  onChange={(event) => setForm({ ...form, password: event.target.value })}
                />
              </label>
            </div>
          )}
          <label className="flex items-center gap-2 text-sm text-neutral-600">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(event) => setForm({ ...form, active: event.target.checked })}
              className="h-4 w-4 rounded border-neutral-300 text-primary-600"
            />
            {t("common.activeTeacherAccount")}
          </label>
          <div className="flex justify-end">
            <Button onClick={handleSave} disabled={saving}>
              {saving ? t("common.saving") : t("common.save")}
            </Button>
          </div>
        </div>
      </Drawer>

      <Modal
        open={confirmOpen}
        title={t("admin.archiveTeacherTitle")}
        description={t("admin.archiveTeacherDesc")}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleArchive}
      />
    </div>
  );
};

export default AdminTeachers;
