import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { MessageSquare } from "lucide-react";
import PageHeader from "../../components/PageHeader.jsx";
import Card from "../../components/Card.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import Button from "../../components/Button.jsx";
import SkeletonLoader from "../../components/SkeletonLoader.jsx";
import api, { getErrorMessage } from "../../api/client.js";
import { useAuth } from "../../context/AuthContext.jsx";
import ParentChildSelector from "../../components/ParentChildSelector.jsx";
import { useParent } from "../../context/ParentContext.jsx";
import { useI18n } from "../../context/I18nContext.jsx";

const ParentChat = () => {
  const { studentId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [groups, setGroups] = useState([]);
  const [chats, setChats] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingChat, setLoadingChat] = useState(false);
  const [error, setError] = useState("");
  const [text, setText] = useState("");
  const { selectedStudentId, setSelectedStudentId } = useParent();
  const { t } = useI18n();

  const fetchChats = () => {
    return Promise.all([api.get("/students"), api.get("/groups"), api.get("/chats/list")])
      .then(([studentsRes, groupsRes, chatsRes]) => {
        const rawStudents = studentsRes.data || [];
        const filteredStudents = user?.parentId
          ? rawStudents.filter((student) => String(student.parentId) === String(user.parentId))
          : [];
        setStudents(filteredStudents);
        setGroups(groupsRes.data || []);
        setChats(chatsRes.data?.items || []);
      })
      .catch((err) => setError(getErrorMessage(err, t("errors.loadChats"))));
  };

  useEffect(() => {
    setLoading(true);
    fetchChats().finally(() => setLoading(false));
    const interval = setInterval(() => {
      fetchChats();
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!studentId && selectedStudentId) {
      navigate(`/parent/chat/${selectedStudentId}`);
    }
  }, [studentId, selectedStudentId, navigate]);

  const groupMap = useMemo(() => {
    return groups.reduce((acc, group) => {
      acc[group._id] = group;
      return acc;
    }, {});
  }, [groups]);

  const chatMap = useMemo(() => {
    return chats.reduce((acc, chat) => {
      acc[chat.studentId] = chat;
      return acc;
    }, {});
  }, [chats]);

  const effectiveStudentId = studentId || selectedStudentId;
  const selectedStudent = effectiveStudentId
    ? students.find((student) => String(student._id) === String(effectiveStudentId))
    : null;

  const selectedChat = effectiveStudentId ? chatMap[effectiveStudentId] : null;

  const resolvedTeacherId =
    selectedChat?.teacherId || groupMap[selectedStudent?.groupId]?.teacherId;

  const fetchMessages = () => {
    if (!selectedStudent || !resolvedTeacherId || !user?.parentId) {
      setMessages([]);
      return Promise.resolve();
    }
    return api
      .get("/chats", {
        params: {
          studentId: selectedStudent._id
        }
      })
      .then((res) => setMessages(res.data?.messages || []))
      .catch((err) => setError(getErrorMessage(err, t("errors.loadMessages"))));
  };

  useEffect(() => {
    if (!selectedStudent || !resolvedTeacherId || !user?.parentId) {
      setMessages([]);
      return;
    }
    setLoadingChat(true);
    fetchMessages().finally(() => setLoadingChat(false));
    const interval = setInterval(() => {
      fetchMessages();
    }, 6000);
    return () => clearInterval(interval);
  }, [selectedStudent, resolvedTeacherId, user]);

  const sendMessage = () => {
    if (!text.trim() || !selectedStudent || !resolvedTeacherId) return;
    api
      .post("/chats", {
        studentId: selectedStudent._id,
        senderRole: "parent",
        text
      })
      .then((res) => {
        setMessages(res.data?.messages || []);
        setText("");
        return fetchChats();
      })
      .catch((err) => setError(getErrorMessage(err, t("errors.sendMessage"))));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("parent.chatTitle")}
        subtitle={
          selectedStudent
            ? `${t("parent.chatSubtitleAbout")} ${selectedStudent.firstName}`
            : t("parent.chatSubtitleSelect")
        }
        actions={
          <ParentChildSelector
            students={students}
            selectedId={effectiveStudentId}
            onSelect={(value) => {
              setSelectedStudentId(value);
              if (value) {
                navigate(`/parent/chat/${value}`);
              } else {
                navigate("/parent/chat");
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
      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <Card>
          <h3 className="font-display text-lg font-semibold">{t("common.children")}</h3>
          <div className="mt-4 space-y-3">
            {loading && <SkeletonLoader lines={4} />}
            {!loading && students.length === 0 && (
              <EmptyState
                icon={MessageSquare}
                title={t("parent.noStudents")}
                description={t("parent.studentsDesc")}
              />
            )}
            {!loading && students.length > 0 && (
              <div className="space-y-2">
                {students.map((student) => (
                  <button
                    key={student._id}
                    onClick={() => {
                      setSelectedStudentId(student._id);
                      navigate(`/parent/chat/${student._id}`);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-sm ${
                      String(effectiveStudentId) === String(student._id)
                        ? "border-primary-300 bg-primary-50"
                        : "border-neutral-200"
                    }`}
                  >
                    <div>
                      <div className="font-medium text-neutral-700">
                        {student.firstName} {student.lastName}
                      </div>
                      <div className="text-xs text-neutral-400">
                        {chatMap[student._id]?.lastMessage?.text || t("parent.startChat")}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </Card>
        <Card className="space-y-4">
          <h3 className="font-display text-lg font-semibold">{t("common.messages")}</h3>
          {loadingChat && <SkeletonLoader lines={4} />}
          {!selectedStudent && !loadingChat && (
            <EmptyState
              icon={MessageSquare}
              title={t("parent.selectChatTitle")}
              description={t("parent.selectChatDesc")}
            />
          )}
          {selectedStudent && !resolvedTeacherId && (
            <EmptyState
              icon={MessageSquare}
              title={t("parent.noTeacherAssigned")}
              description={t("parent.noTeacherDesc")}
            />
          )}
          {selectedStudent && resolvedTeacherId && !loadingChat && (
            <div className="space-y-3">
              <div className="max-h-80 space-y-2 overflow-y-auto rounded-xl border border-neutral-200 p-3">
                {messages.length === 0 && (
                  <div className="text-sm text-neutral-400">{t("common.noMessagesYet")}</div>
                )}
                {messages.map((msg, index) => (
                  <div
                    key={`${msg.createdAt || index}`}
                    className={`max-w-[70%] rounded-xl px-3 py-2 text-sm ${
                      msg.senderRole === "parent"
                        ? "ml-auto bg-primary-600 text-white"
                        : "bg-neutral-100 text-neutral-700"
                    }`}
                  >
                    {msg.text}
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <input
                  className="flex-1 rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                  placeholder={t("common.typeMessage")}
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  disabled={!selectedStudent || !resolvedTeacherId}
                />
                <Button onClick={sendMessage} disabled={!selectedStudent || !resolvedTeacherId}>
                  {t("common.send")}
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default ParentChat;
