import React, { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import PageHeader from "../../components/PageHeader.jsx";
import Card from "../../components/Card.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import SkeletonLoader from "../../components/SkeletonLoader.jsx";
import Button from "../../components/Button.jsx";
import api, { getErrorMessage } from "../../api/client.js";
import ParentChildSelector from "../../components/ParentChildSelector.jsx";
import { useParent } from "../../context/ParentContext.jsx";
import { useI18n } from "../../context/I18nContext.jsx";

const ParentNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [students, setStudents] = useState([]);
  const { selectedStudentId, setSelectedStudentId } = useParent();
  const { t } = useI18n();

  const loadNotifications = () => {
    setLoading(true);
    setError("");
    api
      .get("/notifications", { params: { limit: 20 } })
      .then((res) => setNotifications(res.data?.items || []))
      .catch((err) => setError(getErrorMessage(err, t("errors.loadNotifications"))))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadNotifications();
    api.get("/students").then((res) => setStudents(res.data || [])).catch(() => {});
  }, []);

  const markRead = (id) => {
    api
      .patch(`/notifications/${id}/read`)
      .then(() => loadNotifications())
      .catch((err) => setError(getErrorMessage(err, t("errors.markRead"))));
  };

  const visibleNotifications = selectedStudentId
    ? notifications.filter(
        (note) => String(note.studentId) === String(selectedStudentId)
      )
    : notifications;

  const getTypeLabel = (type) => {
    switch (type) {
      case "attendance_absent":
        return t("parent.notificationAttendanceAbsent");
      case "homework_not_done":
        return t("parent.notificationHomeworkNotDone");
      case "low_rating":
        return t("parent.notificationLowRating");
      case "performance_drop":
        return t("parent.notificationPerformanceDrop");
      default:
        return type;
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("parent.notificationsTitle")}
        subtitle={t("parent.notificationsSubtitle")}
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
      <Card>
        {loading && <SkeletonLoader lines={6} />}
        {!loading && visibleNotifications.length === 0 && (
          <EmptyState
            icon={Bell}
            title={t("parent.noNotifications")}
            description={t("parent.notificationsDesc")}
          />
        )}
        {!loading && visibleNotifications.length > 0 && (
          <div className="space-y-3">
            {visibleNotifications.map((note) => (
              <div key={note._id} className="rounded-xl border border-neutral-200 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-neutral-800">{getTypeLabel(note.type)}</div>
                    <div className="mt-1 text-xs text-neutral-500">{note.message}</div>
                  </div>
                  <div className="text-xs text-neutral-400">
                    {new Date(note.createdAt).toLocaleString()}
                  </div>
                </div>
                <div className="mt-3 flex justify-end">
                  {!note.read ? (
                    <Button variant="secondary" onClick={() => markRead(note._id)}>
                      {t("parent.markRead")}
                    </Button>
                  ) : (
                    <span className="text-xs text-neutral-400">{t("common.read")}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

export default ParentNotifications;
