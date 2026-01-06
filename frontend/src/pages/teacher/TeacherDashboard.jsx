import React, { useEffect, useState } from "react";
import { BookOpen, ClipboardCheck, MessageSquare, Timer } from "lucide-react";
import PageHeader from "../../components/PageHeader.jsx";
import Card from "../../components/Card.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import SkeletonLoader from "../../components/SkeletonLoader.jsx";
import api, { getErrorMessage } from "../../api/client.js";
import { useI18n } from "../../context/I18nContext.jsx";

const TeacherDashboard = () => {
  const [groups, setGroups] = useState([]);
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { t } = useI18n();

  useEffect(() => {
    setLoading(true);
    Promise.all([api.get("/groups"), api.get("/reports/overview")])
      .then(([groupsRes, overviewRes]) => {
        setGroups(groupsRes.data || []);
        setOverview(overviewRes.data || null);
      })
      .catch((err) => setError(getErrorMessage(err, t("errors.loadDashboard"))))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("teacher.dashboardTitle")}
        subtitle={t("teacher.dashboardSubtitle")}
      />
      {error && (
        <div className="rounded-xl border border-danger-500/20 bg-danger-500/10 px-4 py-3 text-sm text-danger-600">
          {error}
        </div>
      )}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="flex items-center justify-between">
          <div>
            <div className="text-sm text-neutral-500">{t("common.todayGroups")}</div>
            <div className="mt-1 text-2xl font-semibold">
              {loading ? "..." : groups.length}
            </div>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-500/10 text-primary-600">
            <BookOpen size={18} />
          </div>
        </Card>
        <Card className="flex items-center justify-between">
          <div>
            <div className="text-sm text-neutral-500">{t("common.attendanceRecords")}</div>
            <div className="mt-1 text-2xl font-semibold">
              {loading ? "..." : overview?.attendanceCount ?? "--"}
            </div>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-warning-500/10 text-warning-600">
            <ClipboardCheck size={18} />
          </div>
        </Card>
        <Card className="flex items-center justify-between">
          <div>
            <div className="text-sm text-neutral-500">{t("common.homeworkReviews")}</div>
            <div className="mt-1 text-2xl font-semibold">
              {loading ? "..." : overview?.homeworkCount ?? "--"}
            </div>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-success-500/10 text-success-600">
            <MessageSquare size={18} />
          </div>
        </Card>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="font-display text-lg font-semibold">{t("common.todaysSchedule")}</h3>
          <div className="mt-4">
            {loading && <SkeletonLoader lines={4} />}
            {!loading && groups.length === 0 && (
              <EmptyState
                icon={Timer}
                title={t("teacher.noLessons")}
                description={t("teacher.lessonsAppear")}
              />
            )}
            {!loading && groups.length > 0 && (
              <div className="space-y-3">
                {groups.map((group) => (
                  <div key={group._id} className="flex items-center justify-between rounded-xl border border-neutral-200 px-4 py-3">
                    <div>
                      <div className="font-medium text-neutral-800">{group.name}</div>
                      <div className="text-xs text-neutral-500">{group.schedule || t("common.scheduleTbd")}</div>
                    </div>
                    <div className="text-xs text-neutral-400">{group.subject}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
        <Card>
          <h3 className="font-display text-lg font-semibold">{t("common.quickActions")}</h3>
          <div className="mt-4">
            {loading && <SkeletonLoader lines={3} />}
            {!loading && groups.length === 0 && (
              <EmptyState
                title={t("teacher.noActions")}
                description={t("teacher.actionsAppear")}
              />
            )}
            {!loading && groups.length > 0 && (
              <div className="space-y-3">
                {groups.slice(0, 3).map((group) => (
                  <div key={group._id} className="flex items-center justify-between rounded-xl border border-neutral-200 px-4 py-3">
                    <div>
                      <div className="font-medium text-neutral-800">{group.name}</div>
                      <div className="text-xs text-neutral-500">{group.subject}</div>
                    </div>
                    <div className="text-xs text-neutral-400">{group.schedule || ""}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default TeacherDashboard;
