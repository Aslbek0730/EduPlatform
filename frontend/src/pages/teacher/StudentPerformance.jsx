import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { ArrowDownRight, ArrowUpRight, TrendingUp } from "lucide-react";
import PageHeader from "../../components/PageHeader.jsx";
import Card from "../../components/Card.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import SkeletonLoader from "../../components/SkeletonLoader.jsx";
import api, { getErrorMessage } from "../../api/client.js";
import { useI18n } from "../../context/I18nContext.jsx";

const widthSteps = [
  "w-0",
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
  const index = Math.min(Math.max(Math.round(value / 10), 0), 10);
  return widthSteps[index];
};

const TeacherStudent = () => {
  const { studentId } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { t } = useI18n();

  useEffect(() => {
    setLoading(true);
    api
      .get(`/reports/student/${studentId}/performance`)
      .then((res) => setData(res.data))
      .catch((err) => setError(getErrorMessage(err, t("errors.loadPerformanceData"))))
      .finally(() => setLoading(false));
  }, [studentId]);

  const trendIcon = data?.trend === "down" ? ArrowDownRight : ArrowUpRight;
  const trendLabel =
    data?.trend === "down"
      ? t("common.trendDown")
      : data?.trend === "up"
        ? t("common.trendUp")
        : t("common.trendStable");

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("teacher.studentPerformance")}
        subtitle={t("teacher.performanceSubtitle")}
      />
      {error && (
        <div className="rounded-xl border border-danger-500/20 bg-danger-500/10 px-4 py-3 text-sm text-danger-600">
          {error}
        </div>
      )}
      {loading && <SkeletonLoader lines={4} />}
      {!loading && !data && (
        <Card>
          <EmptyState
            icon={TrendingUp}
            title={t("teacher.noPerformance")}
            description={t("teacher.performanceDesc")}
          />
        </Card>
      )}
      {data && (
        <div className="space-y-6">
          <div className="grid gap-4 lg:grid-cols-3">
            <Card>
              <div className="text-sm text-neutral-500">{t("common.attendanceRate")}</div>
              <div className="mt-2 text-2xl font-semibold">{data.attendanceRate}%</div>
              <div className="mt-2 h-2 rounded-full bg-neutral-100">
                <div className={`h-2 rounded-full bg-success-500 ${getWidthClass(data.attendanceRate)}`} />
              </div>
            </Card>
            <Card>
              <div className="text-sm text-neutral-500">{t("common.homeworkCompletion")}</div>
              <div className="mt-2 text-2xl font-semibold">{data.homeworkCompletionRate}%</div>
              <div className="mt-2 h-2 rounded-full bg-neutral-100">
                <div className={`h-2 rounded-full bg-warning-500 ${getWidthClass(data.homeworkCompletionRate)}`} />
              </div>
            </Card>
            <Card>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-neutral-500">{t("common.averageRating")}</div>
                  <div className="mt-2 text-2xl font-semibold">{data.averageRating}</div>
                </div>
                {React.createElement(trendIcon, { size: 18, className: "text-success-600" })}
              </div>
            </Card>
          </div>
          <Card>
            <h3 className="font-display text-lg font-semibold">{t("common.weeklyTimeline")}</h3>
            <div className="mt-4">
              <EmptyState
                icon={TrendingUp}
                title={t("teacher.trendInsights")}
                description={`${t("teacher.trendStatus")} ${trendLabel}. ${t("teacher.trendMore")}`}
              />
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default TeacherStudent;
