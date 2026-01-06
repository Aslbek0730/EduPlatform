import React from "react";
import { NavLink, Outlet } from "react-router-dom";
import {
  BarChart3,
  Bell,
  BookOpen,
  CreditCard,
  LayoutDashboard,
  MessageSquare,
  Settings,
  Users,
  UsersRound
} from "lucide-react";
import Sidebar from "../Sidebar.jsx";
import Topbar from "../Topbar.jsx";
import { useI18n } from "../../context/I18nContext.jsx";

const useLinks = () => {
  const { t } = useI18n();
  return {
    admin: [
      { label: t("nav.dashboard"), to: "/admin/dashboard", icon: LayoutDashboard },
      { label: t("nav.students"), to: "/admin/students", icon: Users },
      { label: t("nav.teachers"), to: "/admin/teachers", icon: UsersRound },
      { label: t("nav.groups"), to: "/admin/groups", icon: BookOpen },
      { label: t("nav.analytics"), to: "/admin/analytics", icon: BarChart3 },
      { label: t("nav.billing"), to: "/admin/billing", icon: CreditCard },
      { label: t("common.settings"), to: "/admin/settings", icon: Settings }
    ],
    teacher: [
      { label: t("nav.dashboard"), to: "/teacher/dashboard", icon: LayoutDashboard },
      { label: t("nav.attendance"), to: "/teacher/attendance", icon: BookOpen },
      { label: t("nav.homework"), to: "/teacher/homework", icon: BookOpen },
      { label: t("nav.messages"), to: "/teacher/chat", icon: MessageSquare },
      { label: t("common.settings"), to: "/teacher/settings", icon: Settings }
    ],
    parent: [
      { label: t("nav.dashboard"), to: "/parent/dashboard", icon: LayoutDashboard },
      { label: t("nav.performance"), to: "/parent/performance", icon: BarChart3 },
      { label: t("common.notifications"), to: "/parent/notifications", icon: Bell },
      { label: t("nav.chat"), to: "/parent/chat", icon: MessageSquare },
      { label: t("common.settings"), to: "/parent/settings", icon: Settings }
    ]
  };
};

const AppLayout = ({ title, subtitle, links }) => {
  const { t } = useI18n();
  return (
  <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900">
      <div className="flex">
        <Sidebar>
          <div className="flex flex-col gap-6">
            <div className="px-3">
              <div className="text-xs uppercase tracking-[0.2em] text-neutral-400">{t("common.menu")}</div>
            </div>
            <nav className="flex flex-col gap-2">
              {links.map((item) => (
                <NavLink
                  key={item.label}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition ${
                      isActive
                        ? "bg-primary-600 text-white shadow-glow"
                        : "text-neutral-300 hover:bg-white/10 hover:text-white"
                    }`
                  }
                >
                  <item.icon size={18} />
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </nav>
          </div>
        </Sidebar>
        <div className="flex min-h-screen flex-1 flex-col">
          <Topbar title={title} subtitle={subtitle} />
        <main className="flex-1 p-6 dark:text-neutral-100">
          <Outlet />
        </main>
        </div>
      </div>
    </div>
  );
};

export const AdminLayout = () => {
  const links = useLinks();
  const { t } = useI18n();
  return (
    <AppLayout
      title="EduPlatform"
      subtitle={t("admin.workspace")}
      links={links.admin}
    />
  );
};

export const TeacherLayout = () => {
  const links = useLinks();
  const { t } = useI18n();
  return (
    <AppLayout
      title="EduPlatform"
      subtitle={t("teacher.workspace")}
      links={links.teacher}
    />
  );
};

const ParentBottomNav = ({ links }) => (
  <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-neutral-200 bg-white px-4 py-2 shadow-card dark:border-neutral-800 dark:bg-neutral-900">
    <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
      {links.map((item) => (
        <NavLink
          key={item.label}
          to={item.to}
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 rounded-xl px-3 py-2 transition ${
              isActive ? "text-primary-600" : "text-neutral-400 dark:text-neutral-500"
            }`
          }
        >
          <item.icon size={18} />
          <span>{item.label}</span>
        </NavLink>
      ))}
    </div>
  </nav>
);

export const ParentLayout = () => {
  const links = useLinks();
  const { t } = useI18n();
  return (
    <div className="min-h-screen bg-neutral-50 pb-20 dark:bg-neutral-900">
      <Topbar title="EduPlatform" subtitle={t("parent.workspace")} />
      <main className="px-4 py-5 dark:text-neutral-100">
        <Outlet />
      </main>
      <ParentBottomNav links={links.parent} />
    </div>
  );
};

export default AppLayout;
