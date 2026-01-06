import React, { useEffect, useState } from "react";
import { CreditCard, Wallet } from "lucide-react";
import PageHeader from "../../components/PageHeader.jsx";
import Card from "../../components/Card.jsx";
import Button from "../../components/Button.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import SkeletonLoader from "../../components/SkeletonLoader.jsx";
import api, { getErrorMessage } from "../../api/client.js";
import Table from "../../components/Table.jsx";
import { useI18n } from "../../context/I18nContext.jsx";

const AdminBilling = () => {
  const [summary, setSummary] = useState(null);
  const [snapshot, setSnapshot] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { t } = useI18n();

  const loadSummary = () => {
    setLoading(true);
    setError("");
    Promise.all([api.get("/reports/admin/billing"), api.get("/students")])
      .then(([summaryRes, studentsRes]) => {
        setSummary(summaryRes.data);
        setStudents(studentsRes.data || []);
      })
      .catch((err) => setError(getErrorMessage(err, t("errors.loadBillingSummary"))))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadSummary();
  }, []);

  const generateSnapshot = () => {
    const now = new Date();
    const year = now.getUTCFullYear();
    const month = now.getUTCMonth() + 1;
    api
      .get(`/reports/admin/billing/${year}/${month}`)
      .then((res) => setSnapshot(res.data))
      .catch((err) => setError(getErrorMessage(err, t("errors.generateSnapshot"))));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("admin.billingTitle")}
        subtitle={t("admin.billingSubtitle")}
        actions={<Button onClick={generateSnapshot}>{t("admin.generateThisMonth")}</Button>}
      />
      {error && (
        <div className="rounded-xl border border-danger-500/20 bg-danger-500/10 px-4 py-3 text-sm text-danger-600">
          {error}
        </div>
      )}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="flex items-center justify-between bg-gradient-to-br from-emerald-50/80 to-white">
          <div>
            <div className="text-sm text-neutral-500">{t("admin.totalIncome")}</div>
            <div className="mt-2 text-2xl font-semibold text-neutral-900">
              {summary ? `${summary.estimatedMonthlyBilling} UZS` : "--"}
            </div>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-success-500/10 text-success-600">
            <Wallet size={18} />
          </div>
        </Card>
        <Card className="flex items-center justify-between bg-gradient-to-br from-amber-50/80 to-white">
          <div>
            <div className="text-sm text-neutral-500">{t("admin.pendingPayments")}</div>
            <div className="mt-2 text-2xl font-semibold text-neutral-900">
              {summary ? summary.activeStudents : "--"}
            </div>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-warning-500/10 text-warning-600">
            <CreditCard size={18} />
          </div>
        </Card>
      </div>
      <Card>
        {loading && <SkeletonLoader lines={4} />}
        {!loading && !summary && (
          <EmptyState
            icon={CreditCard}
            title={t("admin.noBillingData")}
            description={t("admin.billingDesc")}
          />
        )}
        {summary && students.length > 0 && (
          <Table columns={[t("common.student"), t("common.amount"), t("common.dueDate"), t("common.status")]}>
            {students.map((student) => (
              <tr key={student._id} className="bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-card dark:bg-neutral-900/80 dark:shadow-none">
                <td className="rounded-l-2xl px-4 py-4">
                  <div className="font-medium text-neutral-800 dark:text-neutral-100">
                    {student.firstName} {student.lastName}
                  </div>
                  <div className="text-xs text-neutral-500 dark:text-neutral-400">{student.parentPhone}</div>
                </td>
                <td className="px-4 py-4 text-sm text-neutral-600 dark:text-neutral-300">
                  {summary.monthlyFeePerStudent} UZS
                </td>
                <td className="px-4 py-4 text-sm text-neutral-600 dark:text-neutral-300">{t("common.dueDay")}</td>
                <td className="rounded-r-2xl px-4 py-4">
                  <span className="rounded-full bg-warning-500/10 px-3 py-1 text-xs font-semibold text-warning-600">
                    {t("common.pending")}
                  </span>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
      {snapshot && (
        <Card>
          <h3 className="font-display text-lg font-semibold">{t("admin.currentMonthSnapshot")}</h3>
          <div className="mt-3 text-sm text-neutral-600">
            {snapshot.year}/{snapshot.month} - {snapshot.amountDue} UZS
          </div>
        </Card>
      )}
    </div>
  );
};

export default AdminBilling;
