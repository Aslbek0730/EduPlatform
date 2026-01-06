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
import { useI18n } from "../../context/I18nContext.jsx";

const TeacherChat = () => {
  const { studentId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [chats, setChats] = useState([]);
  const [students, setStudents] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingChat, setLoadingChat] = useState(false);
  const [error, setError] = useState("");
  const [text, setText] = useState("");
  const { t } = useI18n();

  const fetchChats = () => {
    return Promise.all([api.get("/chats/list"), api.get("/students")])
      .then(([chatsRes, studentsRes]) => {
        setChats(chatsRes.data?.items || []);
        setStudents(studentsRes.data || []);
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

  const studentMap = useMemo(() => {
    return students.reduce((acc, student) => {
      acc[student._id] = student;
      return acc;
    }, {});
  }, [students]);

  const selectedChat = useMemo(() => {
    if (!studentId) return null;
    return chats.find((chat) => String(chat.studentId) === String(studentId));
  }, [chats, studentId]);

  const fetchMessages = (chat) => {
    if (!chat) return Promise.resolve();
    return api.get("/chats", {
      params: {
        studentId: chat.studentId
      }
    })
      .then((res) => setMessages(res.data?.messages || []))
      .catch((err) => setError(getErrorMessage(err, t("errors.loadMessages"))));
  };

  useEffect(() => {
    if (!selectedChat) {
      setMessages([]);
      return;
    }
    setLoadingChat(true);
    fetchMessages(selectedChat).finally(() => setLoadingChat(false));
    const interval = setInterval(() => {
      fetchMessages(selectedChat);
    }, 6000);
    return () => clearInterval(interval);
  }, [selectedChat]);

  const sendMessage = () => {
    if (!text.trim() || !selectedChat) return;
    api
      .post("/chats", {
        studentId: selectedChat.studentId,
        senderRole: "teacher",
        text
      })
      .then((res) => {
        setMessages(res.data?.messages || []);
        setText("");
        fetchChats();
      })
      .catch((err) => setError(getErrorMessage(err, t("errors.sendMessage"))));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("teacher.chatTitle")}
        subtitle={
          studentId
            ? t("teacher.chatSubtitleConversation")
            : t("teacher.chatSubtitleSelect")
        }
      />
      {error && (
        <div className="rounded-xl border border-danger-500/20 bg-danger-500/10 px-4 py-3 text-sm text-danger-600">
          {error}
        </div>
      )}
      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <Card>
          <h3 className="font-display text-lg font-semibold">{t("teacher.chats")}</h3>
          <div className="mt-4 space-y-3">
            {loading && <SkeletonLoader lines={4} />}
            {!loading && chats.length === 0 && (
              <EmptyState
                icon={MessageSquare}
                title={t("teacher.noChats")}
                description={t("teacher.noChatsDesc")}
              />
            )}
            {!loading && chats.length > 0 && (
              <div className="space-y-2">
                {chats.map((chat) => {
                  const student = studentMap[chat.studentId];
                  return (
                    <button
                      key={`${chat.studentId}-${chat.parentId}`}
                      onClick={() => navigate(`/teacher/chat/${chat.studentId}`)}
                      className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-sm ${
                        String(studentId) === String(chat.studentId)
                          ? "border-primary-300 bg-primary-50"
                          : "border-neutral-200"
                      }`}
                    >
                      <div>
                        <div className="font-medium text-neutral-700">
                          {student ? `${student.firstName} ${student.lastName}` : t("common.student")}
                        </div>
                        <div className="text-xs text-neutral-400">
                          {chat.lastMessage?.text || t("common.noMessages")}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </Card>
        <Card className="space-y-4">
          <h3 className="font-display text-lg font-semibold">{t("common.messages")}</h3>
          {loadingChat && <SkeletonLoader lines={4} />}
          {!selectedChat && !loadingChat && (
            <EmptyState
              icon={MessageSquare}
              title={t("teacher.selectChatTitle")}
              description={t("teacher.selectChatDesc")}
            />
          )}
          {selectedChat && !loadingChat && (
            <div className="space-y-3">
              <div className="max-h-80 space-y-2 overflow-y-auto rounded-xl border border-neutral-200 p-3">
                {messages.length === 0 && (
                  <div className="text-sm text-neutral-400">{t("common.noMessagesYet")}</div>
                )}
                {messages.map((msg, index) => (
                  <div
                    key={`${msg.createdAt || index}`}
                    className={`max-w-[70%] rounded-xl px-3 py-2 text-sm ${
                      msg.senderRole === "teacher"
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
                  disabled={!selectedChat}
                />
                <Button onClick={sendMessage} disabled={!selectedChat}>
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

export default TeacherChat;
