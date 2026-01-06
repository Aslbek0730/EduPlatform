import React, { useEffect, useMemo, useState } from "react";
import { Clock, Plus, Users2 } from "lucide-react";
import PageHeader from "../../components/PageHeader.jsx";
import Card from "../../components/Card.jsx";
import Button from "../../components/Button.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import Drawer from "../../components/Drawer.jsx";
import Modal from "../../components/Modal.jsx";
import SkeletonLoader from "../../components/SkeletonLoader.jsx";
import Badge from "../../components/Badge.jsx";
import api, { getErrorMessage } from "../../api/client.js";
import { useI18n } from "../../context/I18nContext.jsx";

const initialForm = {
  name: "",
  subject: "",
  teacherId: "",
  schedule: ""
};

const AdminGroups = () => {
  const [groups, setGroups] = useState([]);
  const [teachers, setTeachers] = useState([]);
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

  const fetchData = () => {
    setLoading(true);
    setError("");
    Promise.all([
      api.get("/groups", {
        params: includeArchived ? { includeArchived: "true" } : {}
      }),
      api.get("/teachers")
    ])
      .then(([groupsRes, teachersRes]) => {
        setGroups(groupsRes.data || []);
        setTeachers(teachersRes.data || []);
      })
      .catch((err) => setError(getErrorMessage(err, t("errors.loadGroups"))))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
  }, [includeArchived]);

  const teacherMap = useMemo(() => {
    return teachers.reduce((acc, teacher) => {
      acc[teacher._id] = teacher.fullName;
      return acc;
    }, {});
  }, [teachers]);

  const openCreate = () => {
    setEditing(null);
    setForm(initialForm);
    setDrawerOpen(true);
  };

  const openEdit = (group) => {
    setEditing(group);
    setForm({
      name: group.name || "",
      subject: group.subject || "",
      teacherId: group.teacherId || "",
      schedule: group.schedule || ""
    });
    setDrawerOpen(true);
  };

  const handleSave = () => {
    setSaving(true);
    const payload = {
      name: form.name,
      subject: form.subject,
      teacherId: form.teacherId || undefined,
      schedule: form.schedule
    };

    const request = editing
      ? api.put(`/groups/${editing._id}`, payload)
      : api.post("/groups", payload);

    request
      .then(() => {
        setDrawerOpen(false);
        fetchData();
      })
      .catch((err) => setError(getErrorMessage(err, t("errors.saveGroup"))))
      .finally(() => setSaving(false));
  };

  const handleArchive = () => {
    if (!archiving) return;
    api
      .delete(`/groups/${archiving._id}`)
      .then(() => {
        setConfirmOpen(false);
        setArchiving(null);
        fetchData();
      })
      .catch((err) => setError(getErrorMessage(err, t("errors.archiveGroup"))));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("admin.groupsTitle")}
        subtitle={t("admin.groupsSubtitle")}
        actions={
          <Button onClick={openCreate}>
            <Plus size={16} /> {t("admin.createGroup")}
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
      {loading && <SkeletonLoader lines={4} />}
      {!loading && groups.length === 0 && (
        <Card>
          <EmptyState
            icon={Users2}
            title={t("admin.noGroups")}
            description={t("admin.noGroupsDesc")}
            actionLabel={t("admin.createGroup")}
            onAction={openCreate}
          />
        </Card>
      )}
      {!loading && groups.length > 0 && (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {groups.map((group) => (
            <Card
              key={group._id}
              className={`transition ${!group.isActive ? "opacity-60" : ""}`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="font-display text-lg font-semibold text-neutral-900">
                    {group.name}
                  </div>
                  <div className="text-sm text-neutral-500">{group.subject}</div>
                </div>
                <Badge variant={group.isActive ? "active" : "archived"}>
                  {group.isActive ? t("common.active") : t("common.archived")}
                </Badge>
              </div>
              <div className="mt-4 space-y-2 text-sm text-neutral-500">
                <div>{t("admin.teacher")}: {teacherMap[group.teacherId] || t("common.unassigned")}</div>
                <div className="flex items-center gap-2">
                  <Clock size={14} className="text-neutral-400" />
                  <span>{group.schedule || t("common.scheduleNotSet")}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users2 size={14} className="text-neutral-400" />
                  <span>{(group.students || []).length} {t("admin.studentsCount")}</span>
                </div>
              </div>
              <div className="mt-4 flex gap-2">
                <Button variant="secondary" onClick={() => openEdit(group)}>
                  {t("common.edit")}
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setArchiving(group);
                    setConfirmOpen(true);
                  }}
                  disabled={!group.isActive}
                >
                  {t("common.archive")}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Drawer
        open={drawerOpen}
        title={editing ? t("admin.editGroup") : t("admin.createGroup")}
        onClose={() => setDrawerOpen(false)}
      >
        <div className="space-y-4">
          <label className="text-sm font-medium text-neutral-600">
            {t("common.groupName")}
            <input
              className="mt-2 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
            />
          </label>
          <label className="text-sm font-medium text-neutral-600">
            {t("common.subject")}
            <input
              className="mt-2 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
              value={form.subject}
              onChange={(event) => setForm({ ...form, subject: event.target.value })}
            />
          </label>
          <label className="text-sm font-medium text-neutral-600">
            {t("admin.teacher")}
            <select
              className="mt-2 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
              value={form.teacherId}
              onChange={(event) => setForm({ ...form, teacherId: event.target.value })}
            >
              <option value="">{t("common.unassigned")}</option>
              {teachers.map((teacher) => (
                <option key={teacher._id} value={teacher._id}>
                  {teacher.fullName}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium text-neutral-600">
            {t("common.scheduleLabel")}
            <input
              className="mt-2 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
              value={form.schedule}
              onChange={(event) => setForm({ ...form, schedule: event.target.value })}
              placeholder={t("common.schedulePlaceholder")}
            />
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
        title={t("admin.archiveGroupTitle")}
        description={t("admin.archiveGroupDesc")}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleArchive}
      />
    </div>
  );
};

export default AdminGroups;
