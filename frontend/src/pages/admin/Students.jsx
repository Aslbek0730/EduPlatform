import React, { useEffect, useMemo, useState } from "react";
import { MoreVertical, Plus, Search, Users } from "lucide-react";
import PageHeader from "../../components/PageHeader.jsx";
import Card from "../../components/Card.jsx";
import Button from "../../components/Button.jsx";
import Table from "../../components/Table.jsx";
import Badge from "../../components/Badge.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import Drawer from "../../components/Drawer.jsx";
import Modal from "../../components/Modal.jsx";
import SkeletonLoader from "../../components/SkeletonLoader.jsx";
import api, { getErrorMessage } from "../../api/client.js";
import { useI18n } from "../../context/I18nContext.jsx";

const initialForm = {
  firstName: "",
  lastName: "",
  fatherName: "",
  age: "",
  studentPhone: "",
  parentPhone: "",
  groupId: ""
};

const initialParentForm = {
  phone: "",
  email: "",
  password: "",
  studentIds: []
};

const AdminStudents = () => {
  const [students, setStudents] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("");
  const [includeArchived, setIncludeArchived] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [archiving, setArchiving] = useState(null);
  const [parentOpen, setParentOpen] = useState(false);
  const [parentForm, setParentForm] = useState(initialParentForm);
  const [parentSaving, setParentSaving] = useState(false);
  const { t } = useI18n();

  const fetchData = () => {
    setLoading(true);
    setError("");
    Promise.all([
      api.get("/students", {
        params: includeArchived ? { includeArchived: "true" } : {}
      }),
      api.get("/groups")
    ])
      .then(([studentsRes, groupsRes]) => {
        setStudents(studentsRes.data || []);
        setGroups(groupsRes.data || []);
      })
      .catch((err) => setError(getErrorMessage(err, t("errors.loadStudents"))))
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

  const filtered = useMemo(() => {
    return students.filter((student) => {
      const name = `${student.firstName} ${student.lastName}`.toLowerCase();
      const matchesSearch = name.includes(search.toLowerCase());
      const matchesGroup = groupFilter ? student.groupId === groupFilter : true;
      const status = (student.paymentStatus || "pending").toLowerCase();
      const matchesPayment = paymentFilter ? status === paymentFilter : true;
      return matchesSearch && matchesGroup && matchesPayment;
    });
  }, [students, search, groupFilter, paymentFilter]);

  const openCreate = () => {
    setEditing(null);
    setForm(initialForm);
    setDrawerOpen(true);
  };

  const openEdit = (student) => {
    setArchiving(null);
    setEditing(student);
    setForm({
      firstName: student.firstName || "",
      lastName: student.lastName || "",
      fatherName: student.fatherName || "",
      age: student.age || "",
      studentPhone: student.studentPhone || "",
      parentPhone: student.parentPhone || "",
      groupId: student.groupId || ""
    });
    setDrawerOpen(true);
  };

  const handleSave = () => {
    setSaving(true);
    const payload = {
      ...form,
      age: Number(form.age),
      studentPhone: form.studentPhone || undefined,
      groupId: form.groupId || undefined
    };

    const request = editing
      ? api.put(`/students/${editing._id}`, payload)
      : api.post("/students", payload);

    request
      .then(() => {
        setDrawerOpen(false);
        fetchData();
      })
      .catch((err) => setError(getErrorMessage(err, t("errors.saveStudent"))))
      .finally(() => setSaving(false));
  };

  const handleArchive = () => {
    if (!archiving) return;
    api
      .delete(`/students/${archiving._id}`)
      .then(() => {
        setConfirmOpen(false);
        setArchiving(null);
        fetchData();
      })
      .catch((err) => setError(getErrorMessage(err, t("errors.archiveStudent"))));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("admin.studentsTitle")}
        subtitle={t("admin.studentsSubtitle")}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setParentOpen(true)}>
              {t("admin.createParentLogin")}
            </Button>
            <Button onClick={openCreate}>
              <Plus size={16} /> {t("admin.addStudent")}
            </Button>
          </div>
        }
      />
      {error && (
        <div className="rounded-xl border border-danger-500/20 bg-danger-500/10 px-4 py-3 text-sm text-danger-600">
          {error}
        </div>
      )}
      <Card className="space-y-5">
        <div className="sticky top-0 z-10 -mx-5 rounded-t-2xl border-b border-neutral-100 bg-white/90 px-5 py-4 backdrop-blur dark:border-neutral-800 dark:bg-neutral-900/90">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 items-center gap-2 rounded-2xl border border-neutral-200 bg-white px-4 py-2">
              <Search size={16} className="text-neutral-400" />
              <input
                className="w-full text-sm text-neutral-600 outline-none"
                placeholder={t("common.searchStudents")}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                className={`rounded-full border px-3 py-1 text-xs font-medium ${groupFilter ? "border-neutral-200 text-neutral-500" : "border-primary-200 bg-primary-50 text-primary-600"}`}
                onClick={() => setGroupFilter("")}
              >
                {t("admin.allGroups")}
              </button>
              {groups.slice(0, 4).map((group) => (
                <button
                  key={group._id}
                  className={`rounded-full border px-3 py-1 text-xs font-medium ${groupFilter === group._id ? "border-primary-200 bg-primary-50 text-primary-600" : "border-neutral-200 text-neutral-500"}`}
                  onClick={() => setGroupFilter(group._id)}
                >
                  {group.name}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            {["paid", "pending", "overdue"].map((status) => (
              <button
                key={status}
                className={`rounded-full border px-3 py-1 font-medium ${paymentFilter === status ? "border-primary-200 bg-primary-50 text-primary-600" : "border-neutral-200 text-neutral-500"}`}
                onClick={() => setPaymentFilter(paymentFilter === status ? "" : status)}
              >
                {t(`common.${status}`)}
              </button>
            ))}
            <label className="ml-auto flex items-center gap-2 text-xs text-neutral-500">
              <input
                type="checkbox"
                checked={includeArchived}
                onChange={(event) => setIncludeArchived(event.target.checked)}
                className="h-4 w-4 rounded border-neutral-300 text-primary-600"
              />
              {t("admin.showArchived")}
            </label>
          </div>
        </div>
        {loading && <SkeletonLoader lines={6} />}
        {!loading && filtered.length === 0 && (
          <EmptyState
            icon={Users}
            title={t("admin.noStudents")}
            description={t("admin.noStudentsDesc")}
            actionLabel={t("admin.addFirstStudent")}
            onAction={openCreate}
          />
        )}
        {!loading && filtered.length > 0 && (
          <Table
            columns={[
              t("admin.student"),
              t("admin.group"),
              t("admin.payment"),
              t("admin.attendance"),
              t("admin.parentPhoneLabel"),
              ""
            ]}
          >
            {filtered.map((student) => {
              const paymentStatus = (student.paymentStatus || "pending").toLowerCase();
              const paymentStyles = {
                paid: "bg-success-500/10 text-success-600",
                pending: "bg-warning-500/10 text-warning-600",
                overdue: "bg-danger-500/10 text-danger-600"
              };
              return (
                <tr
                  key={student._id}
                  className={`bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-card dark:bg-neutral-900/80 dark:shadow-none ${!student.isActive ? "opacity-60" : ""}`}
                >
                  <td className="rounded-l-2xl px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-2xl bg-neutral-100" />
                      <div>
                        <div className="font-medium text-neutral-800 dark:text-neutral-100">
                          {student.firstName} {student.lastName}
                        </div>
                        <div className="text-xs text-neutral-500 dark:text-neutral-400">
                          {student.fatherName}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-sm text-neutral-600 dark:text-neutral-300">
                    {groupMap[student.groupId] || "-"}
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${paymentStyles[paymentStatus]}`}
                    >
                      {t(`common.${paymentStatus}`)}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <Badge variant={student.isActive ? "active" : "archived"}>
                      {student.isActive ? t("common.active") : t("common.archived")}
                    </Badge>
                  </td>
                  <td className="px-4 py-4 text-sm text-neutral-600 dark:text-neutral-300">
                    {student.parentPhone}
                  </td>
                  <td className="rounded-r-2xl px-4 py-4">
                    <div className="relative">
                      <button
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 text-neutral-500"
                        onClick={() => setArchiving(student)}
                      >
                        <MoreVertical size={16} />
                      </button>
                      {archiving?._id === student._id && (
                        <div className="absolute right-0 mt-2 w-32 rounded-xl border border-neutral-200 bg-white p-2 text-sm shadow-card">
                          <button
                            className="w-full rounded-lg px-2 py-1 text-left hover:bg-neutral-100"
                            onClick={() => openEdit(student)}
                          >
                            {t("common.edit")}
                          </button>
                          <button
                            className="w-full rounded-lg px-2 py-1 text-left hover:bg-neutral-100"
                            onClick={() => {
                              setConfirmOpen(true);
                            }}
                          >
                            {t("common.archive")}
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </Table>
        )}
      </Card>

      <Drawer
        open={drawerOpen}
        title={editing ? t("admin.editStudent") : t("admin.addStudent")}
        onClose={() => setDrawerOpen(false)}
      >
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-sm font-medium text-neutral-600">
              {t("common.firstName")}
              <input
                className="mt-2 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                value={form.firstName}
                onChange={(event) => setForm({ ...form, firstName: event.target.value })}
              />
            </label>
            <label className="text-sm font-medium text-neutral-600">
              {t("common.lastName")}
              <input
                className="mt-2 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                value={form.lastName}
                onChange={(event) => setForm({ ...form, lastName: event.target.value })}
              />
            </label>
          </div>
          <label className="text-sm font-medium text-neutral-600">
            {t("common.fatherName")}
            <input
              className="mt-2 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
              value={form.fatherName}
              onChange={(event) => setForm({ ...form, fatherName: event.target.value })}
            />
          </label>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-sm font-medium text-neutral-600">
              {t("common.age")}
              <input
                type="number"
                className="mt-2 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                value={form.age}
                onChange={(event) => setForm({ ...form, age: event.target.value })}
              />
            </label>
            <label className="text-sm font-medium text-neutral-600">
              {t("common.parentPhoneLabel")}
              <input
                className="mt-2 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                value={form.parentPhone}
                onChange={(event) => setForm({ ...form, parentPhone: event.target.value })}
              />
            </label>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-sm font-medium text-neutral-600">
              {t("common.studentPhoneOptional")}
              <input
                className="mt-2 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                value={form.studentPhone}
                onChange={(event) => setForm({ ...form, studentPhone: event.target.value })}
              />
            </label>
            <label className="text-sm font-medium text-neutral-600">
              {t("common.group")}
              <select
                className="mt-2 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                value={form.groupId}
                onChange={(event) => setForm({ ...form, groupId: event.target.value })}
              >
                <option value="">{t("common.unassigned")}</option>
                {groups.map((group) => (
                  <option key={group._id} value={group._id}>
                    {group.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="flex justify-end">
            <Button onClick={handleSave} disabled={saving}>
              {saving ? t("common.saving") : t("common.save")}
            </Button>
          </div>
        </div>
      </Drawer>

      <Modal
        open={confirmOpen}
        title={t("admin.archiveStudentTitle")}
        description={t("admin.archiveStudentDesc")}
        onClose={() => {
          setConfirmOpen(false);
          setArchiving(null);
        }}
        onConfirm={handleArchive}
      />

      <Drawer
        open={parentOpen}
        title={t("admin.createParentLogin")}
        onClose={() => setParentOpen(false)}
      >
        <div className="space-y-4">
          <label className="text-sm font-medium text-neutral-600">
            {t("admin.parentPhone")}
            <input
              className="mt-2 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
              value={parentForm.phone}
              onChange={(event) => setParentForm({ ...parentForm, phone: event.target.value })}
            />
          </label>
          <label className="text-sm font-medium text-neutral-600">
            {t("admin.parentEmail")}
            <input
              className="mt-2 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
              value={parentForm.email}
              onChange={(event) => setParentForm({ ...parentForm, email: event.target.value })}
            />
          </label>
          <label className="text-sm font-medium text-neutral-600">
            {t("admin.tempPassword")}
            <input
              type="password"
              className="mt-2 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
              value={parentForm.password}
              onChange={(event) => setParentForm({ ...parentForm, password: event.target.value })}
            />
          </label>
          <label className="text-sm font-medium text-neutral-600">
            {t("admin.linkStudents")}
            <select
              multiple
              className="mt-2 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
              value={parentForm.studentIds}
              onChange={(event) =>
                setParentForm({
                  ...parentForm,
                  studentIds: Array.from(event.target.selectedOptions).map((item) => item.value)
                })
              }
            >
              {students
                .filter((student) => student.isActive)
                .map((student) => (
                  <option key={student._id} value={student._id}>
                    {student.firstName} {student.lastName}
                  </option>
                ))}
            </select>
          </label>
          <div className="flex justify-end">
            <Button
              onClick={() => {
                setParentSaving(true);
                api
                  .post("/parents", parentForm)
                  .then(() => {
                    setParentOpen(false);
                    setParentForm(initialParentForm);
                  })
                  .catch((err) =>
                    setError(getErrorMessage(err, t("errors.createParentUser")))
                  )
                  .finally(() => setParentSaving(false));
              }}
              disabled={parentSaving}
            >
              {parentSaving ? t("common.creating") : t("admin.createParent")}
            </Button>
          </div>
        </div>
      </Drawer>
    </div>
  );
};

export default AdminStudents;
