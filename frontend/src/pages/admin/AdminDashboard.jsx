import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  BookOpen,
  GraduationCap,
  Users,
  UsersRound
} from "lucide-react";
import Card from "../../components/Card.jsx";
import PageHeader from "../../components/PageHeader.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import SkeletonLoader from "../../components/SkeletonLoader.jsx";
import api, { getErrorMessage } from "../../api/client.js";
import { useI18n } from "../../context/I18nContext.jsx";

const AdminDashboard = () => {
  const [summary, setSummary] = useState(null);
  const [billing, setBilling] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [homework, setHomework] = useState([]);
  const [groups, setGroups] = useState([]);
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { t } = useI18n();

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError("");

    Promise.all([
      api.get("/reports/admin/summary"),
      api.get("/reports/admin/billing"),
      api.get("/reports/admin/attendance-by-group"),
      api.get("/reports/admin/homework-by-group"),
      api.get("/groups"),
      api.get("/students"),
      api.get("/teachers")
    ])
      .then(
        ([
          summaryRes,
          billingRes,
          attendanceRes,
          homeworkRes,
          groupsRes,
          studentsRes,
          teachersRes
        ]) => {
        if (!mounted) return;
        setSummary(summaryRes.data);
        setBilling(billingRes.data);
        setAttendance(attendanceRes.data || []);
        setHomework(homeworkRes.data || []);
        setGroups(groupsRes.data || []);
        setStudents(studentsRes.data || []);
        setTeachers(teachersRes.data || []);
      })
      .catch((err) => {
        if (!mounted) return;
        setError(getErrorMessage(err, t("errors.loadDashboardData")));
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

  const metrics = [
    { label: t("admin.totalStudents"), value: summary?.activeStudents ?? "--", icon: Users, tone: "from-primary-50/80 to-white", iconClass: "text-primary-600 bg-primary-500/10" },
    { label: t("admin.totalTeachers"), value: summary?.activeTeachers ?? "--", icon: UsersRound, tone: "from-emerald-50/80 to-white", iconClass: "text-success-600 bg-success-500/10" },
    { label: t("admin.activeGroups"), value: summary?.activeGroups ?? "--", icon: BookOpen, tone: "from-amber-50/80 to-white", iconClass: "text-warning-600 bg-warning-500/10" },
    {
      label: t("admin.monthlyRevenue"),
      value: billing ? `${billing.estimatedMonthlyBilling} UZS` : "--",
      icon: GraduationCap,
      tone: "from-indigo-50/80 to-white",
      iconClass: "text-primary-700 bg-primary-500/10"
    }
  ];

  const recentActivities = [
    ...students
      .slice()
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 3)
      .map((student) => ({
        id: student._id,
        title: `${student.firstName} ${student.lastName}`,
        description: t("admin.studentsTitle"),
        time: new Date(student.createdAt || Date.now()).toLocaleDateString()
      })),
    ...teachers
      .slice()
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      .slice(0, 2)
      .map((teacher) => ({
        id: teacher._id,
        title: teacher.fullName,
        description: t("admin.teachersTitle"),
        time: new Date(teacher.updatedAt || Date.now()).toLocaleDateString()
      }))
  ];

  const growthSeries = useMemo(() => {
    const now = new Date();
    const months = Array.from({ length: 8 }).map((_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - (7 - index), 1);
      return { label: date.toLocaleString("default", { month: "short" }), date };
    });
    return months.map((month) => {
      const count = students.filter((student) => {
        const created = student.createdAt ? new Date(student.createdAt) : now;
        return created <= month.date;
      }).length;
      return { label: month.label, value: count };
    });
  }, [students]);

  const chartPoints = useMemo(() => {
    if (!growthSeries.length) return "";
    const max = Math.max(...growthSeries.map((item) => item.value), 1);
    return growthSeries
      .map((item, index) => {
        const x = (index / (growthSeries.length - 1)) * 100;
        const y = 100 - (item.value / max) * 80 - 10;
        return `${x},${y}`;
      })
      .join(" ");
  }, [growthSeries]);

  return (
    <div className="space-y-8">
      <PageHeader
        title={t("admin.dashboardTitle")}
        subtitle={t("admin.dashboardSubtitle")}
      />
      {error && (
        <div className="rounded-xl border border-danger-500/20 bg-danger-500/10 px-4 py-3 text-sm text-danger-600">
          {error}
        </div>
      )}
      <div className="grid gap-6 lg:grid-cols-4">
        {metrics.map((item) => (
          <Card key={item.label} className={`space-y-4 bg-gradient-to-br ${item.tone}`}>
            <div className="flex items-center justify-between">
              <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${item.iconClass}`}>
                <item.icon size={18} />
              </div>
              <div className="flex items-center gap-1 text-xs font-medium text-neutral-400">
                {summary ? (
                  <ArrowUpRight size={14} className="text-success-600" />
                ) : (
                  <ArrowDownRight size={14} className="text-neutral-300" />
                )}
                {t("common.trend")}
              </div>
            </div>
            <div>
              <div className="text-3xl font-semibold text-neutral-900">
                {loading ? "..." : item.value}
              </div>
              <div className="text-sm text-neutral-500">{item.label}</div>
            </div>
          </Card>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <Card>
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold">{t("admin.studentGrowth")}</h3>
            <span className="text-xs font-medium text-neutral-400">{t("admin.attendanceTrends")}</span>
          </div>
          <div className="mt-5 space-y-4">
            {loading && <SkeletonLoader lines={4} />}
            {!loading && students.length === 0 && (
              <EmptyState
                title={t("common.noData")}
                description={t("admin.studentGrowth")}
              />
            )}
            {!loading && students.length > 0 && (
              <div className="rounded-2xl border border-neutral-100 bg-gradient-to-b from-white to-neutral-50 p-4">
                <svg viewBox="0 0 100 100" className="h-44 w-full">
                  <defs>
                    <linearGradient id="growthLine" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#6366f1" stopOpacity="0.35" />
                      <stop offset="100%" stopColor="#6366f1" stopOpacity="0.05" />
                    </linearGradient>
                  </defs>
                  <polyline
                    fill="url(#growthLine)"
                    stroke="none"
                    points={`0,100 ${chartPoints} 100,100`}
                  />
                  <polyline
                    fill="none"
                    stroke="#6366f1"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={chartPoints}
                  />
                </svg>
                <div className="mt-4 flex justify-between text-xs text-neutral-400">
                  {growthSeries.map((point) => (
                    <span key={point.label}>{point.label}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Card>
        <Card>
          <h3 className="font-display text-lg font-semibold">{t("admin.recentActivities")}</h3>
          <div className="mt-5 space-y-4">
            {loading && <SkeletonLoader lines={5} />}
            {!loading && recentActivities.length === 0 && (
              <EmptyState
                title={t("common.noData")}
                description={t("admin.recentActivities")}
              />
            )}
            {!loading && recentActivities.length > 0 && (
              <div className="space-y-5">
                {recentActivities.map((item, index) => (
                  <div key={item.id} className="flex gap-4">
                    <div className="relative flex flex-col items-center">
                      <div className="h-3 w-3 rounded-full bg-primary-500" />
                      {index !== recentActivities.length - 1 && (
                        <div className="mt-2 h-full w-px flex-1 bg-neutral-200" />
                      )}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-neutral-800">
                        {item.title}
                      </div>
                      <div className="text-xs text-neutral-500">{item.description}</div>
                      <div className="mt-1 text-xs text-neutral-400">{item.time}</div>
                    </div>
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

export default AdminDashboard;
