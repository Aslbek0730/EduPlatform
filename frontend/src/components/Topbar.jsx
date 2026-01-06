import React, { useEffect, useRef, useState } from "react";
import { Bell, ChevronDown, Globe, Moon, Sun } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useI18n } from "../context/I18nContext.jsx";
import { useTheme } from "../context/ThemeContext.jsx";

const Topbar = ({ title, subtitle }) => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const role = user?.role;
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);
  const notificationCount = 0;
  const { language, setLanguage, t } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const languageRef = useRef(null);
  const profileRef = useRef(null);
  const notificationRef = useRef(null);
  const settingsPath =
    role === "teacher"
      ? "/teacher/settings"
      : role === "parent"
        ? "/parent/settings"
        : "/admin/settings";
  const bellPath =
    role === "teacher"
      ? "/teacher/chat"
      : role === "parent"
        ? "/parent/notifications"
        : "/admin/analytics";

  useEffect(() => {
    const handleClick = (event) => {
      if (languageRef.current && !languageRef.current.contains(event.target)) {
        setLanguageOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const languageOptions = [
    { code: "uz", label: t("common.langUz"), flagClass: "bg-[linear-gradient(180deg,#0077c8_0%,#0077c8_33%,#ffffff_33%,#ffffff_66%,#2ecc71_66%,#2ecc71_100%)]" },
    { code: "ru", label: t("common.langRu"), flagClass: "bg-[linear-gradient(180deg,#ffffff_0%,#ffffff_33%,#2563eb_33%,#2563eb_66%,#dc2626_66%,#dc2626_100%)]" },
    { code: "en", label: t("common.langEn"), flagClass: "bg-[linear-gradient(180deg,#1e3a8a_0%,#1e3a8a_33%,#ffffff_33%,#ffffff_66%,#dc2626_66%,#dc2626_100%)]" }
  ];

  const activeLanguage = languageOptions.find((option) => option.code === language) || languageOptions[0];

  return (
    <header className="flex items-center justify-between border-b border-neutral-200 bg-white px-6 py-4 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
      <div>
        <div className="font-display text-lg font-semibold text-neutral-900 dark:text-neutral-100">{title}</div>
        <div className="text-sm text-neutral-500 dark:text-neutral-400">{subtitle}</div>
      </div>
      <div className="flex items-center gap-3">
        <div className="relative" ref={notificationRef}>
          <button
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-500 transition hover:-translate-y-0.5 hover:shadow-card dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300"
            onClick={() => {
              setNotificationsOpen((prev) => !prev);
              setProfileOpen(false);
              setLanguageOpen(false);
            }}
          >
            <Bell size={18} />
            <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary-600 text-[10px] text-white">
              {notificationCount}
            </span>
          </button>
          {notificationsOpen && (
            <div className="absolute right-0 mt-3 w-64 rounded-2xl border border-neutral-200 bg-white p-4 text-sm shadow-card dark:border-neutral-800 dark:bg-neutral-900">
              <div className="mb-2 font-semibold text-neutral-800 dark:text-neutral-100">{t("common.notifications")}</div>
              <div className="text-xs text-neutral-500 dark:text-neutral-400">{t("common.noData")}</div>
              <button
                className="mt-3 w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs text-neutral-500 dark:border-neutral-800 dark:text-neutral-400"
                onClick={() => navigate(bellPath)}
              >
                {t("common.viewAll")}
              </button>
            </div>
          )}
        </div>
        <button
          className="relative flex h-10 w-12 items-center rounded-full border border-neutral-200 bg-white p-1 transition hover:shadow-card dark:border-neutral-800 dark:bg-neutral-900"
          onClick={toggleTheme}
          aria-label="Toggle theme"
        >
          <span
            className={`flex h-8 w-8 items-center justify-center rounded-full bg-neutral-100 text-neutral-500 shadow-sm transition ${
              theme === "dark" ? "translate-x-2 bg-neutral-800 text-neutral-200" : "translate-x-0"
            }`}
          >
            {theme === "dark" ? <Moon size={16} /> : <Sun size={16} />}
          </span>
        </button>
        <div className="relative" ref={languageRef}>
          <button
            className="flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-3 py-2 text-xs font-semibold uppercase tracking-[0.08em] text-neutral-500 transition hover:shadow-card hover:ring-2 hover:ring-primary-200/60 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:ring-primary-500/30"
            onClick={() => {
              setLanguageOpen((prev) => !prev);
              setProfileOpen(false);
              setNotificationsOpen(false);
            }}
          >
            <Globe size={14} className="text-neutral-400 dark:text-neutral-500" />
            {activeLanguage.code.toUpperCase()}
          </button>
          <div
            className={`absolute right-0 mt-3 w-40 origin-top-right rounded-2xl border border-neutral-200 bg-white p-2 text-sm shadow-card transition-all duration-200 dark:border-neutral-800 dark:bg-neutral-900 ${
              languageOpen ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0"
            }`}
          >
            {languageOptions.map((option) => (
              <button
                key={option.code}
                className={`flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm transition hover:bg-neutral-50 dark:hover:bg-neutral-800 ${
                  option.code === language ? "bg-neutral-50 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-100" : "text-neutral-600 dark:text-neutral-300"
                }`}
                onClick={() => {
                  setLanguage(option.code);
                  setLanguageOpen(false);
                }}
              >
                <span className={`h-3 w-4 rounded-sm ${option.flagClass}`} />
                <span className="flex-1 text-sm font-medium">{option.label}</span>
                <span className="text-xs text-neutral-400">{option.code.toUpperCase()}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="relative" ref={profileRef}>
          <button
            className="flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm font-medium text-neutral-600 transition hover:-translate-y-0.5 hover:shadow-card dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotificationsOpen(false);
              setLanguageOpen(false);
            }}
          >
            {role === "admin"
              ? t("common.roleAdmin")
              : role === "teacher"
                ? t("common.roleTeacher")
                : role === "parent"
                  ? t("common.roleParent")
                  : t("common.user")}
            <ChevronDown size={16} />
          </button>
          {profileOpen && (
            <div className="absolute right-0 mt-3 w-40 rounded-2xl border border-neutral-200 bg-white p-2 text-sm shadow-card dark:border-neutral-800 dark:bg-neutral-900">
              <button
                className="w-full rounded-xl px-3 py-2 text-left text-neutral-600 hover:bg-neutral-50 dark:text-neutral-300 dark:hover:bg-neutral-800"
                onClick={() => navigate(settingsPath)}
              >
                {t("common.settings")}
              </button>
              <button
                className="w-full rounded-xl px-3 py-2 text-left text-neutral-600 hover:bg-neutral-50 dark:text-neutral-300 dark:hover:bg-neutral-800"
                onClick={() => {
                  logout();
                  navigate("/login");
                }}
              >
                {t("common.logout")}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Topbar;
