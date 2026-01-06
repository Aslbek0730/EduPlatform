import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { BarChart3, ClipboardList, TrendingUp } from "lucide-react";
import PageHeader from "../../components/PageHeader.jsx";
import Card from "../../components/Card.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import SkeletonLoader from "../../components/SkeletonLoader.jsx";
import Button from "../../components/Button.jsx";
import api, { getErrorMessage } from "../../api/client.js";
import ParentChildSelector from "../../components/ParentChildSelector.jsx";
import { useParent } from "../../context/ParentContext.jsx";
import { useI18n } from "../../context/I18nContext.jsx";

const ParentPerformance = () => {
  const { studentId } = useParams();
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [performance, setPerformance] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [homework, setHomework] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { selectedStudentId, setSelectedStudentId } = useParent();
  const { t } = useI18n();

  useEffect(() => {
    api.get("/students")
      .then((res) => setStudents(res.data || []))
      .catch(() => {});
  }, []);

  const effectiveStudentId = studentId || selectedStudentId;

  useEffect(() => {
    if (!effectiveStudentId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    Promise.all([
      api.get(`/reports/student/${effectiveStudentId}/performance`),
      api.get(`/attendance/student/${effectiveStudentId}`, { params: { limit: 10 } }),
      api.get(`/homework/student/${effectiveStudentId}`, { params: { limit: 10 } })
    ])
      .then(([perfRes, attendanceRes, homeworkRes]) => {
        setPerformance(perfRes.data);
        setAttendance(attendanceRes.data?.items || []);
        setHomework(homeworkRes.data?.items || []);
      })
      .catch((err) => setError(getErrorMessage(err, t("errors.loadPerformanceData"))))
      .finally(() => setLoading(false));
  }, [effectiveStudentId]);

  useEffect(() => {
    if (!studentId && selectedStudentId) {
      navigate(`/parent/performance/${selectedStudentId}`);
    }
  }, [studentId, selectedStudentId, navigate]);

  const studentMap = useMemo(() => {
    return students.reduce((acc, student) => {
      acc[student._id] = student;
      return acc;
    }, {});
  }, [students]);

  const selectedStudent = effectiveStudentId ? studentMap[effectiveStudentId] : null;

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("parent.performanceTitle")}
        subtitle={
          selectedStudent
            ? `${selectedStudent.firstName} ${selectedStudent.lastName}`
            : t("parent.selectChildPerformance")
        }
        actions={
          <ParentChildSelector
            students={students}
            selectedId={effectiveStudentId}
            onSelect={(value) => {
              setSelectedStudentId(value);
              if (value) {
                navigate(`/parent/performance/${value}`);
              } else {
                navigate("/parent/performance");
              }
            }}
          />
        }
      />
      {error && (
        <div className="rounded-xl border border-danger-500/20 bg-danger-500/10 px-4 py-3 text-sm text-danger-600">
          {error}
        </div>
      )}
      {loading && <SkeletonLoader lines={6} />}
      {!loading && !effectiveStudentId && (
        <Card>
          <EmptyState
            icon={TrendingUp}
            title={t("parent.selectChildTitle")}
            description={t("parent.selectChildDesc")}
          />
        </Card>
      )}
      {!loading && effectiveStudentId && performance && (
        <div className="grid gap-3">
          <Card>
            <div className="text-sm text-neutral-500">{t("common.attendanceRate")}</div>
            <div className="mt-2 text-2xl font-semibold">{performance.attendanceRate}%</div>
          </Card>
          <Card>
            <div className="text-sm text-neutral-500">{t("common.homeworkCompletion")}</div>
            <div className="mt-2 text-2xl font-semibold">{performance.homeworkCompletionRate}%</div>
          </Card>
          <Card>
            <div className="text-sm text-neutral-500">{t("common.averageRating")}</div>
            <div className="mt-2 text-2xl font-semibold">{performance.averageRating}</div>
          </Card>
        </div>
      )}
      {!loading && effectiveStudentId && (
        <div className="grid gap-4">
          <Card>
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold">{t("common.attendanceHistory")}</h3>
              <BarChart3 size={18} className="text-primary-600" />
            </div>
            <div className="mt-4 space-y-3">
              {attendance.length === 0 && (
                <EmptyState
                  icon={ClipboardList}
                  title={t("parent.noAttendanceYet")}
                  description={t("parent.attendanceDesc")}
                />
              )}
              {attendance.map((row) => (
                <div key={row._id} className="flex items-center justify-between rounded-xl border border-neutral-200 px-3 py-2 text-sm">
                  <span>{new Date(row.date).toLocaleDateString()}</span>
                  <span className={row.status === "present" ? "text-success-600" : "text-danger-600"}>
                    {row.status === "present" ? t("common.present") : t("common.absent")}
                  </span>
                </div>
              ))}
            </div>
          </Card>
          <Card>
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold">{t("common.homeworkHistory")}</h3>
              <BarChart3 size={18} className="text-primary-600" />
            </div>
            <div className="mt-4 space-y-3">
              {homework.length === 0 && (
                <EmptyState
                  icon={ClipboardList}
                  title={t("parent.noHomeworkYet")}
                  description={t("parent.homeworkDesc")}
                />
              )}
              {homework.map((row) => (
                <div key={row._id} className="rounded-xl border border-neutral-200 px-3 py-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span>{new Date(row.date).toLocaleDateString()}</span>
                    <span className={row.completed ? "text-success-600" : "text-warning-600"}>
                      {row.completed ? t("common.completed") : t("common.notCompleted")}
                    </span>
                  </div>
                  <div className="text-xs text-neutral-500">{t("common.ratingLabel")}: {row.rating}</div>
                  {row.comment && <div className="text-xs text-neutral-400">{row.comment}</div>}
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
      {!loading && effectiveStudentId && !performance && (
        <Card>
          <EmptyState
            icon={TrendingUp}
            title={t("parent.noPerformanceData")}
            description={t("parent.performanceDesc")}
          />
        </Card>
      )}
      {!loading && effectiveStudentId && (
        <div className="flex justify-end">
          <Button
            variant="secondary"
            className="w-full sm:w-auto"
            onClick={() => navigate(`/parent/chat/${effectiveStudentId}`)}
          >
            {t("parent.openChat")}
          </Button>
        </div>
      )}
    </div>
  );
};

export default ParentPerformance;
