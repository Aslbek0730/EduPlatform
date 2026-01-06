import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { CheckCircle2, Users } from "lucide-react";
import Card from "../../components/Card.jsx";
import PageHeader from "../../components/PageHeader.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import Button from "../../components/Button.jsx";
import SkeletonLoader from "../../components/SkeletonLoader.jsx";
import api, { getErrorMessage } from "../../api/client.js";
import { useI18n } from "../../context/I18nContext.jsx";

const todayIso = () => new Date().toISOString();

const TeacherAttendance = () => {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const [groups, setGroups] = useState([]);
  const [students, setStudents] = useState([]);
  const [statusMap, setStatusMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const { t } = useI18n();

  useEffect(() => {
    setLoading(true);
    Promise.all([api.get("/groups"), api.get("/students")])
      .then(([groupsRes, studentsRes]) => {
        setGroups(groupsRes.data || []);
        setStudents(studentsRes.data || []);
      })
      .catch((err) => setError(getErrorMessage(err, t("errors.loadAttendanceData"))))
      .finally(() => setLoading(false));
  }, []);

  const activeGroupId = groupId || "";

  const groupStudents = useMemo(() => {
    return students.filter((student) => student.groupId === activeGroupId);
  }, [students, activeGroupId]);

  const handleSave = () => {
    if (!activeGroupId) {
      setError(t("teacher.selectGroupFirst"));
      return;
    }
    if (groupStudents.length === 0) return;
    setSaving(true);
    setError("");
    const records = groupStudents.map((student) => ({
      studentId: student._id,
      status: statusMap[student._id] || "present"
    }));

    api
      .post("/attendance", {
        groupId: activeGroupId,
        date: todayIso(),
        records
      })
      .then(() => {
        setStatusMap({});
      })
      .catch((err) => setError(getErrorMessage(err, t("errors.saveAttendance"))))
      .finally(() => setSaving(false));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("teacher.attendanceTitle")}
        subtitle={
          activeGroupId
            ? t("teacher.attendanceSubtitle")
            : t("teacher.attendanceSelectGroup")
        }
        actions={
          <select
            className="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-600"
            value={activeGroupId}
            onChange={(event) => {
              const value = event.target.value;
              if (value) {
                navigate(`/teacher/attendance/${value}`);
              } else {
                navigate("/teacher/attendance");
              }
            }}
          >
            <option value="">{t("common.selectGroup")}</option>
            {groups.map((group) => (
              <option key={group._id} value={group._id}>
                {group.name}
              </option>
            ))}
          </select>
        }
      />
      {error && (
        <div className="rounded-xl border border-danger-500/20 bg-danger-500/10 px-4 py-3 text-sm text-danger-600">
          {error}
        </div>
      )}
      <Card className="space-y-4">
        {loading && <SkeletonLoader lines={6} />}
        {!loading && (!activeGroupId || groupStudents.length === 0) && (
          <EmptyState
            icon={Users}
            title={t("teacher.noStudents")}
            description={t("teacher.attendanceEmptyDesc")}
          />
        )}
        {!loading && groupStudents.length > 0 && (
          <div className="space-y-3">
            {groupStudents.map((student) => (
              <div
                key={student._id}
                className={`flex items-center justify-between rounded-xl border border-neutral-200 px-4 py-3 ${
                  student.isActive ? "" : "opacity-50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-neutral-100" />
                  <div>
                    <div className="font-medium text-neutral-800">
                      {student.firstName} {student.lastName}
                    </div>
                    <div className="text-xs text-neutral-500">{student.fatherName}</div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant={statusMap[student._id] !== "absent" ? "secondary" : "ghost"}
                    onClick={() => setStatusMap({ ...statusMap, [student._id]: "present" })}
                    disabled={!student.isActive}
                  >
                    {t("teacher.present")}
                  </Button>
                  <Button
                    variant={statusMap[student._id] === "absent" ? "secondary" : "ghost"}
                    onClick={() => setStatusMap({ ...statusMap, [student._id]: "absent" })}
                    disabled={!student.isActive}
                  >
                    {t("teacher.absent")}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
      <div className="sticky bottom-4 flex justify-end">
        <Button onClick={handleSave} disabled={saving || groupStudents.length === 0}>
          <CheckCircle2 size={16} /> {saving ? t("common.saving") : t("teacher.saveAttendance")}
        </Button>
      </div>
    </div>
  );
};

export default TeacherAttendance;
