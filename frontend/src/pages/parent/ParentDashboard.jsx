import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BarChart3, MessageSquare, Users } from "lucide-react";
import PageHeader from "../../components/PageHeader.jsx";
import Card from "../../components/Card.jsx";
import Button from "../../components/Button.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import SkeletonLoader from "../../components/SkeletonLoader.jsx";
import api, { getErrorMessage } from "../../api/client.js";
import ParentChildSelector from "../../components/ParentChildSelector.jsx";
import { useParent } from "../../context/ParentContext.jsx";
import { useI18n } from "../../context/I18nContext.jsx";

const ParentDashboard = () => {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [groups, setGroups] = useState([]);
  const [performance, setPerformance] = useState({});
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { selectedStudentId, setSelectedStudentId } = useParent();
  const { t } = useI18n();

  useEffect(() => {
    setLoading(true);
    setError("");
    Promise.all([api.get("/students"), api.get("/groups"), api.get("/notifications/unread-count")])
      .then(([studentsRes, groupsRes, unreadRes]) => {
        const studentData = studentsRes.data || [];
        setStudents(studentData);
        setGroups(groupsRes.data || []);
        setUnread(unreadRes.data?.unreadCount || 0);
        return Promise.all(
          studentData.map((student) =>
            api
              .get(`/reports/student/${student._id}/performance`)
              .then((res) => ({ id: student._id, data: res.data }))
              .catch(() => ({ id: student._id, data: null }))
          )
        );
      })
      .then((results) => {
        if (!results) return;
        const map = results.reduce((acc, item) => {
          acc[item.id] = item.data;
          return acc;
        }, {});
        setPerformance(map);
      })
      .catch((err) => setError(getErrorMessage(err, t("errors.loadParentDashboard"))))
      .finally(() => setLoading(false));
  }, []);

  const groupMap = useMemo(() => {
    return groups.reduce((acc, group) => {
      acc[group._id] = group;
      return acc;
    }, {});
  }, [groups]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("parent.dashboardTitle")}
        subtitle={`${t("parent.dashboardSubtitle")} ${unread} ${t("parent.unread")}.`}
        actions={
          <ParentChildSelector
            students={students}
            selectedId={selectedStudentId}
            onSelect={setSelectedStudentId}
          />
        }
      />
      {error && (
        <div className="rounded-xl border border-danger-500/20 bg-danger-500/10 px-4 py-3 text-sm text-danger-600">
          {error}
        </div>
      )}
      {loading && <SkeletonLoader lines={6} />}
      {!loading && students.length === 0 && (
        <Card>
          <EmptyState
            icon={Users}
            title={t("parent.noStudentsLinked")}
            description={t("parent.linkDesc")}
          />
        </Card>
      )}
      {!loading && students.length > 0 && (
        <div className="grid gap-4">
          {students.map((student) => {
            const stats = performance[student._id];
            return (
              <Card
                key={student._id}
                className={`space-y-3 ${String(selectedStudentId) === String(student._id) ? "ring-2 ring-primary-200" : ""}`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-display text-lg font-semibold text-neutral-900">
                      {student.firstName} {student.lastName}
                    </div>
                    <div className="text-sm text-neutral-500">
                      {t("common.group")}: {groupMap[student.groupId]?.name || t("common.unassigned")}
                    </div>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-500/10 text-primary-600">
                    <BarChart3 size={18} />
                  </div>
                </div>
                <div className="grid gap-3 text-sm text-neutral-600">
                  <div className="flex items-center justify-between">
                    <span>{t("common.attendanceRate")}</span>
                    <span>{stats ? `${stats.attendanceRate}%` : "--"}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>{t("nav.homework")}</span>
                    <span>{stats ? `${stats.homeworkCompletionRate}%` : "--"}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>{t("common.averageRating")}</span>
                    <span>{stats ? stats.averageRating : "--"}</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="secondary"
                    className="w-full sm:w-auto"
                    onClick={() => {
                      setSelectedStudentId(student._id);
                      navigate(`/parent/performance/${student._id}`);
                    }}
                  >
                    {t("parent.viewPerformance")}
                  </Button>
                  <Button
                    variant="ghost"
                    className="w-full sm:w-auto"
                    onClick={() => {
                      setSelectedStudentId(student._id);
                      navigate(`/parent/chat/${student._id}`);
                    }}
                  >
                    <MessageSquare size={16} /> {t("parent.chatAction")}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ParentDashboard;
