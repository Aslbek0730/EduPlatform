import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ClipboardCheck, Star } from "lucide-react";
import PageHeader from "../../components/PageHeader.jsx";
import Card from "../../components/Card.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import Button from "../../components/Button.jsx";
import SkeletonLoader from "../../components/SkeletonLoader.jsx";
import api, { getErrorMessage } from "../../api/client.js";
import { useI18n } from "../../context/I18nContext.jsx";

const todayIso = () => new Date().toISOString();

const TeacherHomework = () => {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const [groups, setGroups] = useState([]);
  const [students, setStudents] = useState([]);
  const [reviews, setReviews] = useState({});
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
      .catch((err) => setError(getErrorMessage(err, t("errors.loadHomeworkData"))))
      .finally(() => setLoading(false));
  }, []);

  const activeGroupId = groupId || "";
  const groupStudents = useMemo(() => {
    return students.filter((student) => student.groupId === activeGroupId);
  }, [students, activeGroupId]);

  const updateReview = (studentId, changes) => {
    setReviews((prev) => ({
      ...prev,
      [studentId]: {
        completed: true,
        rating: 5,
        comment: "",
        ...prev[studentId],
        ...changes
      }
    }));
  };

  const handleSave = () => {
    if (!activeGroupId) {
      setError(t("teacher.selectGroupFirst"));
      return;
    }
    if (groupStudents.length === 0) return;

    for (const student of groupStudents) {
      const entry = reviews[student._id] || { completed: true, rating: 5, comment: "" };
      if (!entry.completed && !entry.comment.trim()) {
        setError(t("teacher.commentRequired"));
        return;
      }
    }

    setSaving(true);
    setError("");
    const requests = groupStudents.map((student) => {
      const entry = reviews[student._id] || { completed: true, rating: 5, comment: "" };
      return api.post("/homework", {
        studentId: student._id,
        groupId: activeGroupId,
        completed: entry.completed,
        rating: entry.rating,
        comment: entry.comment,
        date: todayIso()
      });
    });

    Promise.all(requests)
      .then(() => setReviews({}))
      .catch((err) => setError(getErrorMessage(err, t("errors.saveHomeworkReviews"))))
      .finally(() => setSaving(false));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("teacher.homeworkTitle")}
        subtitle={
          activeGroupId
            ? t("teacher.homeworkSubtitle")
            : t("teacher.homeworkSelectGroup")
        }
        actions={
          <select
            className="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-600"
            value={activeGroupId}
            onChange={(event) => {
              const value = event.target.value;
              if (value) {
                navigate(`/teacher/homework/${value}`);
              } else {
                navigate("/teacher/homework");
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
            icon={ClipboardCheck}
            title={t("teacher.noHomeworkReviews")}
            description={t("teacher.homeworkReviewDesc")}
          />
        )}
        {!loading && groupStudents.length > 0 && (
          <div className="space-y-4">
            {groupStudents.map((student) => {
              const review = reviews[student._id] || { completed: true, rating: 5, comment: "" };
              return (
                <div key={student._id} className="rounded-xl border border-neutral-200 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">{student.firstName} {student.lastName}</div>
                      <div className="text-xs text-neutral-500">{student.fatherName}</div>
                    </div>
                    <div className="flex gap-1 text-warning-500">
                      {Array.from({ length: 5 }).map((_, index) => (
                        <button
                          key={index}
                          type="button"
                          onClick={() => updateReview(student._id, { rating: index + 1 })}
                        >
                          <Star size={16} className={index < review.rating ? "fill-warning-500" : ""} />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <Button
                      variant={review.completed ? "secondary" : "ghost"}
                      onClick={() => updateReview(student._id, { completed: true })}
                    >
                      {t("teacher.completed")}
                    </Button>
                    <Button
                      variant={!review.completed ? "secondary" : "ghost"}
                      onClick={() => updateReview(student._id, { completed: false })}
                    >
                      {t("teacher.notCompleted")}
                    </Button>
                  </div>
                  <textarea
                    className="mt-3 w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                    rows={2}
                    placeholder={t("teacher.commentPlaceholder")}
                    value={review.comment}
                    onChange={(event) => updateReview(student._id, { comment: event.target.value })}
                  />
                </div>
              );
            })}
          </div>
        )}
      </Card>
      <div className="sticky bottom-4 flex justify-end">
        <Button onClick={handleSave} disabled={saving || groupStudents.length === 0}>
          {saving ? t("common.saving") : t("teacher.saveReviews")}
        </Button>
      </div>
    </div>
  );
};

export default TeacherHomework;
