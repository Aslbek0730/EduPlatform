import React, { useEffect, useMemo, useState } from "react";
import { BarChart3, PieChart, TrendingUp } from "lucide-react";
import PageHeader from "../../components/PageHeader.jsx";
import Card from "../../components/Card.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import SkeletonLoader from "../../components/SkeletonLoader.jsx";
import api, { getErrorMessage } from "../../api/client.js";
import { useI18n } from "../../context/I18nContext.jsx";

const AdminAnalytics = () => {
  const [attendance, setAttendance] = useState([]);
  const [homework, setHomework] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { t } = useI18n();

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    Promise.all([
      api.get("/reports/admin/attendance-by-group"),
      api.get("/reports/admin/homework-by-group"),
      api.get("/groups")
    ])
      .then(([attendanceRes, homeworkRes, groupsRes]) => {
        if (!mounted) return;
        setAttendance(attendanceRes.data || []);
        setHomework(homeworkRes.data || []);
        setGroups(groupsRes.data || []);
      })
      .catch((err) => {
        if (!mounted) return;
        setError(getErrorMessage(err, t("errors.loadAnalytics")));
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const groupMap = useMemo(() => {
    return groups.reduce((acc, group) => {
      acc[group._id] = group.name;
      return acc;
    }, {});
  }, [groups]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("admin.analyticsTitle")}
        subtitle={t("admin.analyticsSubtitle")}
      />
      {error && (
        <div className="rounded-xl border border-danger-500/20 bg-danger-500/10 px-4 py-3 text-sm text-danger-600">
          {error}
        </div>
      )}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold">{t("admin.studentGrowth")}</h3>
            <TrendingUp size={18} className="text-primary-600" />
          </div>
          <p className="text-sm text-neutral-500">{t("admin.growthDesc")}</p>
          <div className="mt-4">
            {loading && <SkeletonLoader lines={4} />}
            {!loading && attendance.length === 0 && (
              <EmptyState
                icon={BarChart3}
                title={t("admin.noGrowthData")}
                description={t("admin.growthDesc")}
              />
            )}
            {!loading && attendance.length > 0 && (
              <div className="flex h-40 items-end gap-2">
                {attendance.map((row, index) => (
                  <div
                    key={row.groupId}
                    className={`flex-1 rounded-t-xl bg-primary-500/60 ${
                      index % 2 === 0 ? "h-24" : "h-32"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </Card>
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold">{t("admin.attendanceRate")}</h3>
            <BarChart3 size={18} className="text-primary-600" />
          </div>
          <p className="text-sm text-neutral-500">{t("admin.attendanceDesc")}</p>
          <div className="mt-4">
            {loading && <SkeletonLoader lines={4} />}
            {!loading && attendance.length === 0 && (
              <EmptyState
                icon={BarChart3}
                title={t("admin.noAttendanceData")}
                description={t("admin.attendanceDesc")}
              />
            )}
            {!loading && attendance.length > 0 && (
              <div className="space-y-3">
                {attendance.map((row) => (
                  <div key={row.groupId} className="flex items-center justify-between">
                    <div className="text-sm font-medium text-neutral-700">
                      {groupMap[row.groupId] || t("common.group")}
                    </div>
                    <div className="text-sm text-neutral-500">{row.attendanceRate}%</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold">{t("admin.homeworkCompletion")}</h3>
            <BarChart3 size={18} className="text-primary-600" />
          </div>
          <p className="text-sm text-neutral-500">{t("admin.homeworkDesc")}</p>
          <div className="mt-4">
            {loading && <SkeletonLoader lines={4} />}
            {!loading && homework.length === 0 && (
              <EmptyState
                title={t("admin.noHomeworkData")}
                description={t("admin.homeworkDesc")}
              />
            )}
            {!loading && homework.length > 0 && (
              <div className="grid gap-3 md:grid-cols-2">
                {homework.map((row) => (
                  <div
                    key={row.groupId}
                    className="rounded-xl border border-neutral-100 bg-neutral-50 px-4 py-3"
                  >
                    <div className="text-sm font-medium text-neutral-700">
                      {groupMap[row.groupId] || t("common.group")}
                    </div>
                    <div className="text-2xl font-semibold text-neutral-900">
                      {row.completionRate}%
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold">{t("admin.revenue")}</h3>
            <PieChart size={18} className="text-primary-600" />
          </div>
          <p className="text-sm text-neutral-500">{t("admin.revenueDesc")}</p>
          <div className="mt-4">
            <EmptyState
              title={t("admin.revenueBreakdown")}
              description={t("admin.revenueDesc")}
            />
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AdminAnalytics;
