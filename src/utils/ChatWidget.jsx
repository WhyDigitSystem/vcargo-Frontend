/*
 * YAI chat widget, connected to the VCargo chat API (POST /api/chat).
 *
 * Changes from the previous version:
 * 1. Chat memory: the thread_id of the first reply is saved (localStorage "chatThreadId") and sent
 *    with every next message, so follow-ups ("show that vehicle's trips") are understood.
 *    "Clear" and a new day start a new chat (the thread_id is removed).
 * 2. Table on demand: /api/chat never returns rows (result.rows is null). "Show Table" loads them
 *    from GET /api/results/{id}/table. The server keeps a result for 60 minutes; after that the
 *    table and feedback calls return 404 and the user should ask again.
 * 3. Errors: the API reports errors as an HTTP status with detail.message
 *    (429 = LLM rate limit, 503 = LLM unavailable). That message is now shown.
 * 4. Every URL uses API_BASE. "rows" and "answer" were removed from the request: /api/chat
 *    ignores them (it always returns the answer and never the rows).
 * 5. A full localStorage no longer throws, and the whole raw response is no longer stored
 *    with each message.
 */
import { useState, useRef, useEffect } from "react";
import {
    MessageCircle, X, Send, Bot, User, Maximize2, Minimize2,
    Mic, MicOff, Paperclip, Download, ThumbsUp, ThumbsDown,
    Sparkles, Zap, Clock, BookOpen, Search, HelpCircle, Loader2,
    Copy, Check, Table as TableIcon
} from "lucide-react";
import Plot from "react-plotly.js";

import assistantImage from "../assets/AIBOT.png";

/* -------------------- API -------------------- */
const API_BASE = "http://139.5.190.203:8001";
const THREAD_KEY = "chatThreadId";
// If the server sets API_KEY in its .env, add it here: { "X-API-Key": "..." }
const AUTH_HEADERS = {};
const JSON_HEADERS = { "Content-Type": "application/json", ...AUTH_HEADERS };

/* -------------------- Helpers -------------------- */
const storageHelpers = {
    setItem(key, value, days = 7) {
        const now = new Date();
        const item = {
            value,
            expiry: now.getTime() + days * 24 * 60 * 60 * 1000,
        };
        try {
            localStorage.setItem(key, JSON.stringify(item));
        } catch (e) {
            console.warn(`Could not save "${key}" in localStorage`, e);
        }
    },
    getItem(key) {
        const itemStr = localStorage.getItem(key);
        if (!itemStr) return null;
        const item = JSON.parse(itemStr);
        if (new Date().getTime() > item.expiry) {
            localStorage.removeItem(key);
            return null;
        }
        return item.value;
    },
    removeItem(key) {
        localStorage.removeItem(key);
    },
};

const QUICK_ACTIONS = [
    "last month vehicle wise revenue",
    "what is the last month revenue",
    "what is the last month profit",
    "what is the last completed trip details",
    "list all vehicles numbers",
    "show all drivers names",
    "show pending maintenance",
];

const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;
const recognition = SpeechRecognition ? new SpeechRecognition() : null;
if (recognition) {
    recognition.continuous = false;
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
}

const prettifyKey = (key) =>
    String(key)
        .replace(/_/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase());

const renderInline = (text) => {
    if (!text) return null;
    const parts = String(text).split("**");
    return parts.map((part, i) =>
        i % 2 === 1 ? (
            <strong key={i} className="font-semibold">{part}</strong>
        ) : (
            <span key={i}>{part}</span>
        )
    );
};

/* Tabular renderer for API results */
const DataTable = ({ columns = [], rows = [] }) => {
    if (!columns.length || !rows.length) return null;
    const visibleRows = rows.slice(0, 20);
    return (
        <div className="mt-2 overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
            <table className="min-w-full text-xs">
                <thead className="bg-gray-100 dark:bg-gray-700">
                    <tr>
                        {columns.map((col) => (
                            <th
                                key={col}
                                className="px-2 py-1 text-left font-semibold whitespace-nowrap"
                            >
                                {prettifyKey(col)}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {visibleRows.map((row, i) => (
                        <tr
                            key={i}
                            className={i % 2 ? "bg-gray-50 dark:bg-gray-800/50" : ""}
                        >
                            {columns.map((col) => (
                                <td key={col} className="px-2 py-1 whitespace-nowrap">
                                    {row[col] ?? "—"}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
            {rows.length > visibleRows.length && (
                <div className="px-2 py-1 text-[11px] text-gray-500 dark:text-gray-400">
                    Showing first {visibleRows.length} of {rows.length} rows
                </div>
            )}
        </div>
    );
};

/* Text renderer for API result rows (ChatGPT-style) */
const renderRowsAsText = (data) => {
    if (!data?.rows?.length) return null;
    const max = Math.min(data.rows.length, 20);
    return (
        <div className="mt-2 space-y-1">
            {data.rows.slice(0, max).map((row, i) => (
                <div key={i} className="text-xs leading-relaxed">
                    <span className="text-gray-400 dark:text-gray-500 mr-1">{i + 1}.</span>
                    {Object.entries(row).map(([k, v], j) => (
                        <span key={k}>
                            {j > 0 && <span className="text-gray-300 dark:text-gray-600 mx-1">·</span>}
                            <span className="text-gray-500 dark:text-gray-400">{prettifyKey(k)}: </span>
                            <span className="font-semibold">{String(v ?? "—")}</span>
                        </span>
                    ))}
                </div>
            ))}
            {data.rows.length > max && (
                <div className="text-[11px] text-gray-500 dark:text-gray-400 italic">
                    Showing first {max} of {data.rows.length} rows
                </div>
            )}
        </div>
    );
};

/* Chart renderer — expects a Plotly figure spec: { data: [...], layout: {...} } */
const ChartDisplay = ({ chart }) => {
    if (!chart || !chart.data || !chart.data.length) return null;

    // Drop the server-embedded template (huge + forces white bg),
    // and let Plotly use its default responsive theme.
    const { template, ...serverLayout } = chart.layout || {};

    return (
        <div className="mt-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white p-1 overflow-hidden">
            <Plot
                data={chart.data}
                layout={{
                    ...serverLayout,
                    autosize: true,
                    height: 300,
                    margin: {
                        t: 30, l: 40, r: 20, b: 40,
                        ...(serverLayout.margin || {}),
                    },
                }}
                config={{ responsive: true, displayModeBar: false }}
                style={{ width: "100%", height: "300px" }}
                useResizeHandler
            />
        </div>
    );
};

const ChatWidget = ({ open, onClose }) => {
    const [message, setMessage] = useState("");
    const [isMaximized, setIsMaximized] = useState(false);
    const [messages, setMessages] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [isSpeechSupported] = useState(!!recognition);
    const [feedbackState, setFeedbackState] = useState({});
    const [showQuickActions, setShowQuickActions] = useState(true);
    const [typingIndicator, setTypingIndicator] = useState(false);
    const [streamingMessage, setStreamingMessage] = useState(null);
    const [messageViews, setMessageViews] = useState({});
    const [copiedId, setCopiedId] = useState(null);
    // Tables loaded with "Show Table": { [msg.id]: { columns, rows } | "loading" }.
    // Kept in memory only: a result can have thousands of rows.
    const [tables, setTables] = useState({});
    // The chat on the server. null = the next message starts a new chat.
    const threadIdRef = useRef(storageHelpers.getItem(THREAD_KEY));
    const messagesEndRef = useRef(null);

    const WELCOME_TEXT = `👋 Welcome to YAI!
I can help with Vehicles, Drivers, Trips, Maintenance, Fuel, Customers, Escalations & Invoices.
Try: "List all vehicles" or "Show active trips".`;

    const getViewMode = (id) => messageViews[id] || "text";
    const setViewMode = (id, mode) =>
        setMessageViews((prev) => ({ ...prev, [id]: mode }));

    const startNewThread = () => {
        storageHelpers.removeItem(THREAD_KEY);
        threadIdRef.current = null;
    };

    /* Load messages / clear on new day */
    useEffect(() => {
        const savedMessages = storageHelpers.getItem("chatWidgetMessages");
        const today = new Date().toDateString();
        const lastChatDate = storageHelpers.getItem("lastChatDate");

        if (lastChatDate !== today) {
            storageHelpers.removeItem("chatWidgetMessages");
            startNewThread(); // new day = new chat
            storageHelpers.setItem("lastChatDate", today, 1);
            setMessages([
                {
                    id: 1,
                    text: WELCOME_TEXT,
                    isUser: false,
                    timestamp: new Date(),
                    isStreamed: true,
                },
            ]);
        } else if (savedMessages && savedMessages.length > 0) {
            const messagesWithUpdatedDates = savedMessages.map((msg) => ({
                ...msg,
                timestamp: msg.isUser ? new Date(msg.timestamp) : new Date(),
            }));
            setMessages(messagesWithUpdatedDates);
        } else {
            setMessages([
                {
                    id: 1,
                    text: WELCOME_TEXT,
                    isUser: false,
                    timestamp: new Date(),
                    isStreamed: true,
                },
            ]);
        }

        const savedFeedback = storageHelpers.getItem("chatFeedback");
        if (savedFeedback) setFeedbackState(savedFeedback);
    }, []);

    useEffect(() => {
        if (messages.length > 0) {
            storageHelpers.setItem("chatWidgetMessages", messages, 7);
        }
    }, [messages]);

    /* Persist only successfully-submitted feedback */
    useEffect(() => {
        const persisted = {};
        Object.entries(feedbackState).forEach(([k, v]) => {
            if (v.status === "submitted") {
                persisted[k] = { status: "submitted", correct: v.correct };
            }
        });
        if (Object.keys(persisted).length > 0) {
            storageHelpers.setItem("chatFeedback", persisted, 30);
        }
    }, [feedbackState]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isLoading, typingIndicator, streamingMessage]);

    /* Speech recognition */
    useEffect(() => {
        if (!recognition) return;
        recognition.onresult = (event) => {
            setMessage(event.results[0][0].transcript);
            setIsListening(false);
        };
        recognition.onerror = (event) => {
            console.error("Speech recognition error", event.error);
            setIsListening(false);
            addSystemMessage("Voice input failed. Please try typing instead.");
        };
        recognition.onend = () => setIsListening(false);
    }, []);

    const startListening = () => {
        if (recognition && !isListening) {
            setIsListening(true);
            recognition.start();
        }
    };
    const stopListening = () => {
        if (recognition && isListening) {
            setIsListening(false);
            recognition.stop();
        }
    };

    const addSystemMessage = (text) => {
        setMessages((prev) => [
            ...prev,
            {
                id: Date.now(),
                text,
                isUser: false,
                isSystem: true,
                timestamp: new Date(),
            },
        ]);
    };

    /* Streaming text simulation */
    const streamText = (fullText, messageId, type, data) => {
        return new Promise((resolve) => {
            const words = fullText.split(" ");
            let currentText = "";
            let index = 0;

            const streamInterval = setInterval(() => {
                if (index < words.length) {
                    currentText += (index === 0 ? "" : " ") + words[index];
                    setStreamingMessage({
                        id: messageId,
                        text: currentText,
                        isUser: false,
                        timestamp: new Date(),
                        type,
                        data,
                        messageId: `msg_${messageId}`,
                        isStreaming: true,
                    });
                    index++;
                } else {
                    clearInterval(streamInterval);
                    setStreamingMessage(null);
                    setMessages((prev) => [
                        ...prev,
                        {
                            id: messageId,
                            text: fullText,
                            isUser: false,
                            timestamp: new Date(),
                            type,
                            data,
                            messageId: `msg_${messageId}`,
                            isStreamed: true,
                        },
                    ]);
                    resolve();
                }
            }, 25);
        });
    };

    /* -------------------- API INTEGRATION -------------------- */

    const formatTableResponse = (data) => {
        const { question, row_count = 0, truncated } = data;
        let response = `📊 Found **${row_count}** record${row_count === 1 ? "" : "s"} for: **${question || "your query"}**`;
        if (truncated) {
            response += `\n⚠️ Results truncated to first ${row_count} rows.`;
        }
        return response.trim();
    };

    /* The API's error message: { detail: { message } } or { detail: "..." } */
    const readErrorMessage = async (response) => {
        try {
            const { detail } = await response.json();
            if (typeof detail === "string") return detail;
            if (detail?.message) return detail.message;
        } catch {
            // not JSON
        }
        return null;
    };

    const getAIResponse = async (userMessage) => {
        try {
            const response = await fetch(`${API_BASE}/api/chat`, {
                method: "POST",
                headers: JSON_HEADERS,
                body: JSON.stringify({
                    message: userMessage,
                    // Continue this chat. undefined is left out of the JSON = start a new chat.
                    thread_id: threadIdRef.current || undefined,
                    chart: true,
                    sql_visible: true,
                }),
            });

            if (!response.ok) {
                const errorText = await readErrorMessage(response);
                return {
                    text: `⚠️ ${errorText || `Server error (${response.status}). Please try again.`}`,
                    type: "error",
                    data: null,
                };
            }

            const raw = await response.json();

            // Remember the chat: the next message continues it.
            threadIdRef.current = raw.thread_id;
            storageHelpers.setItem(THREAD_KEY, raw.thread_id, 7);

            // `answer` is always present. `result` is null for pdf and general replies.
            const topLevelAnswer =
                raw.answer &&
                    String(raw.answer).trim() !== "" &&
                    String(raw.answer).toLowerCase() !== "null"
                    ? String(raw.answer)
                    : null;

            // Genuine empty reply: no top-level answer AND no result payload.
            if (!topLevelAnswer && !raw.result) {
                return {
                    text: `🔍 No records found for: **${raw.understood_as || raw.message || userMessage
                        }**\nTry a different filter or time range.`,
                    type: "text",
                    data: null,
                };
            }

            // ---- UNWRAP the nested `result` (null for pdf and general replies) ----
            const result = raw.result || {};

            // Flatten into the shape the UI consumes:
            //   data.answer, data.chart, data.id, data.question, data.row_count,
            //   data.truncated, data.sql. Rows are loaded with "Show Table".
            const data = {
                ...result,
                answer: topLevelAnswer || result.answer,
                thread_id: raw.thread_id,
                agent: raw.agent,
                understood_as: raw.understood_as,
                sources: raw.sources || [],
            };

            const hasAnswer =
                data.answer &&
                String(data.answer).trim() !== "" &&
                String(data.answer).toLowerCase() !== "null";
            const hasChart = !!(
                data.chart &&
                Array.isArray(data.chart.data) &&
                data.chart.data.length > 0
            );

            if (!hasAnswer && !hasChart && !data.row_count) {
                return {
                    text: `🔍 No records found for: **${data.question || raw.understood_as || raw.message || userMessage
                        }**\nTry a different filter or time range.`,
                    type: "text",
                    data,
                };
            }

            const headerText = hasAnswer
                ? data.answer
                : formatTableResponse(data);

            const type = hasChart ? "chart" : data.row_count > 0 ? "table" : "text";

            return { text: headerText, type, data };
        } catch (error) {
            console.error("API Error:", error);
            return {
                text: "Sorry, I'm having trouble connecting to the data service right now. Please try again in a moment.",
                type: "error",
                data: null,
            };
        }
    };

    /* "Show Table": the rows are fetched only when the user asks for them */
    const loadTable = async (msg) => {
        const resultId = msg.data?.id;
        if (!resultId || tables[msg.id]) return;

        setTables((prev) => ({ ...prev, [msg.id]: "loading" }));
        try {
            const res = await fetch(`${API_BASE}/api/results/${resultId}/table`, {
                headers: AUTH_HEADERS,
            });
            if (res.status === 404) {
                throw new Error("This result has expired. Please ask the question again.");
            }
            if (!res.ok) {
                const errorText = await readErrorMessage(res);
                throw new Error(errorText || `Could not load the table (HTTP ${res.status}).`);
            }
            const table = await res.json();
            setTables((prev) => ({
                ...prev,
                [msg.id]: { columns: table.columns, rows: table.rows },
            }));
            setViewMode(msg.id, "table");
        } catch (err) {
            console.error("Table error:", err);
            setTables((prev) => {
                const next = { ...prev };
                delete next[msg.id];
                return next;
            });
            addSystemMessage(err.message || "Could not load the table. Please try again.");
        }
    };

    /* -------------------- FEEDBACK -------------------- */

    const getFb = (messageId) => feedbackState[messageId] || {};

    const updateFb = (messageId, patch) => {
        setFeedbackState((prev) => ({
            ...prev,
            [messageId]: { ...(prev[messageId] || {}), ...patch },
        }));
    };

    const submitFeedback = async (messageId, correct, comment = "") => {
        const current = getFb(messageId);
        if (current.status === "submitting" || current.status === "submitted") {
            return;
        }

        const msg = messages.find((m) => m.messageId === messageId);
        // Only database answers have a result id; pdf and general replies don't.
        const resultId = msg?.data?.id;

        updateFb(messageId, { correct, status: "submitting", showCommentBox: false });

        if (!resultId) {
            updateFb(messageId, { status: "submitted" });
            addSystemMessage(
                `Thanks for your feedback! ${correct ? "👍" : "👎"}`
            );
            return;
        }

        try {
            const res = await fetch(
                `${API_BASE}/api/results/${resultId}/feedback`,
                {
                    method: "POST",
                    headers: JSON_HEADERS,
                    body: JSON.stringify({ correct, comment }),
                }
            );

            if (res.status === 404) {
                updateFb(messageId, { status: "error" });
                addSystemMessage("This answer is too old to rate. Please ask the question again.");
                return;
            }
            if (!res.ok) throw new Error(`HTTP ${res.status}`);

            await res.json();
            updateFb(messageId, { status: "submitted" });
            addSystemMessage(
                `Thanks for your feedback! ${correct ? "👍" : "👎"}`
            );
        } catch (err) {
            console.error("Feedback error:", err);
            updateFb(messageId, { status: "error" });
            addSystemMessage("Could not submit feedback. Please try again.");
        }
    };

    const handleThumbsUp = (messageId) => {
        submitFeedback(messageId, true, "");
    };

    const handleThumbsDown = (messageId) => {
        const current = getFb(messageId);
        if (current.status === "submitting" || current.status === "submitted") {
            return;
        }
        updateFb(messageId, {
            correct: false,
            showCommentBox: true,
            comment: current.comment || "",
        });
    };

    const handleSubmitDownvote = (messageId) => {
        const comment = (getFb(messageId).comment || "").trim();
        submitFeedback(messageId, false, comment);
    };

    const handleSkipDownvote = (messageId) => {
        submitFeedback(messageId, false, "");
    };

    /* -------------------- COPY -------------------- */

    const copyMessage = async (msg) => {
        let textToCopy = msg.text || "";
        const rows = tables[msg.id]?.rows || msg.data?.rows;
        if (Array.isArray(rows) && rows.length > 0) {
            const rowsText = rows
                .map((row) =>
                    Object.entries(row)
                        .map(([k, v]) => `${prettifyKey(k)}: ${v ?? "—"}`)
                        .join(" | ")
                )
                .join("\n");
            textToCopy += `\n\n${rowsText}`;
        }
        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(textToCopy);
            } else {
                const ta = document.createElement("textarea");
                ta.value = textToCopy;
                document.body.appendChild(ta);
                ta.select();
                document.execCommand("copy");
                document.body.removeChild(ta);
            }
            setCopiedId(msg.id);
            setTimeout(() => setCopiedId(null), 1800);
        } catch (e) {
            console.error("Copy failed", e);
        }
    };

    /* -------------------- SEND -------------------- */

    const handleSend = async () => {
        if (!message.trim() || isLoading) return;

        const userMessage = {
            id: Date.now(),
            text: message,
            isUser: true,
            timestamp: new Date(),
        };

        setMessages((prev) => [...prev, userMessage]);
        setMessage("");
        setShowQuickActions(false);
        setIsLoading(true);
        setTypingIndicator(true);

        try {
            const aiResponse = await getAIResponse(userMessage.text);

            setTimeout(async () => {
                setTypingIndicator(false);
                const messageId = Date.now() + 1;
                await streamText(
                    aiResponse.text,
                    messageId,
                    aiResponse.type,
                    aiResponse.data
                );
            }, 600 + Math.random() * 400);
        } catch (error) {
            console.error("Error sending message:", error);
            setTypingIndicator(false);
            setMessages((prev) => [
                ...prev,
                {
                    id: Date.now() + 1,
                    text: "Sorry, there was an error processing your request. Please try again.",
                    isUser: false,
                    timestamp: new Date(),
                    type: "error",
                    isStreamed: true,
                },
            ]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleQuickAction = (action) => setMessage(action);

    const handleKeyPress = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const toggleMaximize = () => setIsMaximized(!isMaximized);

    const handleClose = () => {
        onClose();
        setIsMaximized(false);
    };

    const clearChat = () => {
        storageHelpers.removeItem("chatWidgetMessages");
        startNewThread(); // Clear = new chat on the server too
        setMessages([
            {
                id: 1,
                text: WELCOME_TEXT,
                isUser: false,
                timestamp: new Date(),
                isStreamed: true,
            },
        ]);
        setShowQuickActions(true);
        setStreamingMessage(null);
        setMessageViews({});
        setTables({});
    };

    const exportChat = () => {
        const chatText = messages
            .map((msg) => {
                const sender = msg.isUser ? "You" : "Assistant";
                const time = msg.timestamp.toLocaleString();
                return `[${time}] ${sender}: ${msg.text}`;
            })
            .join("\n\n");

        const blob = new Blob([chatText], { type: "text/plain" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `chat-export-${new Date().toISOString().split("T")[0]}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        addSystemMessage("Chat exported successfully!");
    };

    const getMessageDate = (timestamp) => {
        const today = new Date();
        const messageDate = new Date(timestamp);
        if (messageDate.toDateString() === today.toDateString()) return "Today";
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        if (messageDate.toDateString() === yesterday.toDateString())
            return "Yesterday";
        return messageDate.toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    };

    const groupedMessages = () => {
        const groups = {};
        const allMessages = streamingMessage
            ? [...messages, streamingMessage]
            : messages;
        allMessages.forEach((msg) => {
            const date = getMessageDate(msg.timestamp);
            if (!groups[date]) groups[date] = [];
            groups[date].push(msg);
        });
        return groups;
    };

    const formatMessageText = (text) => {
        return text.split("\n").map((line, index) => {
            if (line.trim() === "") {
                return <div key={index} className="h-2" />;
            }

            const emojiMatch = line.match(
                /^(\s*)([•👤📊📄🗓️📍📝✅❌⚠️🔹🔸🔍🤔])\s*(.*)$/
            );
            if (emojiMatch) {
                return (
                    <div key={index} className="flex mb-1">
                        <span className="flex-shrink-0 mr-2">{emojiMatch[2]}</span>
                        <span>{renderInline(emojiMatch[3])}</span>
                    </div>
                );
            }

            // Handle numbered lists
            if (/^\d+\./.test(line.trim())) {
                const dot = line.indexOf(".");
                return (
                    <div key={index} className="flex mb-1">
                        <span className="flex-shrink-0 mr-2">
                            {line.slice(0, dot + 1)}
                        </span>
                        <span>{renderInline(line.slice(dot + 1).trim())}</span>
                    </div>
                );
            }

            // Handle bullet lists (- or *)
            const listMatch = line.match(/^(\s*)[-*]\s+(.*)$/);
            if (listMatch) {
                return (
                    <div key={index} className="flex mb-1 ml-1">
                        <span className="flex-shrink-0 mr-2">•</span>
                        <span>{renderInline(listMatch[2])}</span>
                    </div>
                );
            }

            return (
                <div key={index} className="mb-1">
                    {renderInline(line)}
                </div>
            );
        });
    };

    /* -------------------- UI -------------------- */
    return (
        <>
            {open && (
                <div
                    className={`
            fixed z-50 border rounded-xl shadow-2xl
            flex flex-col transition-all duration-200
            bg-white border-gray-200
            dark:bg-gray-900 dark:border-gray-700
            ${isMaximized
                            ? "inset-4 rounded-2xl"
                            : "bottom-0 right-6 w-[480px] h-[690px]"}
          `}
                >
                    {/* Header */}
                    <div className="border-b rounded-t-xl p-3 bg-gradient-to-r from-indigo-600 to-pink-600 text-white dark:from-gray-800 dark:to-gray-700 dark:border-gray-700">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="relative">
                                    <img
                                        src={assistantImage}
                                        alt="YAI Assistant"
                                        className="w-12 h-12 rounded-full object-cover border-2 border-white/30 shadow-lg"
                                    />
                                </div>
                                <div>
                                    <h2 className="font-bold text-lg flex items-center gap-2">
                                        <span className="tracking-tight">YAI</span>
                                        <span className="text-xs font-normal bg-white/20 px-2.5 py-1 rounded-full backdrop-blur-sm border border-white/10">
                                            Assistant
                                        </span>
                                        <span className="text-[10px] bg-gradient-to-r from-yellow-400 to-orange-500 px-2 py-0.5 rounded-full font-bold shadow-lg animate-pulse">
                                            PRO
                                        </span>
                                    </h2>
                                    <p className="text-sm text-indigo-100 dark:text-gray-300 flex items-center gap-2">
                                        <span className="inline-block w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span>
                                        Online • Voice Ready
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-1">
                                <button
                                    onClick={exportChat}
                                    className="p-2 rounded-lg transition-all hover:bg-white/20 dark:hover:bg-gray-700 hover:scale-105"
                                    title="Export Chat"
                                >
                                    <Download className="h-4 w-4" />
                                </button>
                                <button
                                    onClick={clearChat}
                                    className="p-2 rounded-lg text-sm transition-all hover:bg-white/20 dark:hover:bg-gray-700 hover:scale-105"
                                    title="Clear Chat"
                                >
                                    <span className="hidden sm:inline">Clear</span>
                                    <span className="sm:hidden">✕</span>
                                </button>
                                <div className="w-px h-6 bg-white/20 dark:bg-gray-600 mx-1"></div>
                                <button
                                    onClick={toggleMaximize}
                                    className="p-2 rounded-lg transition-all hover:bg-white/20 dark:hover:bg-gray-700 hover:scale-105"
                                >
                                    {isMaximized ? (
                                        <Minimize2 className="h-4 w-4" />
                                    ) : (
                                        <Maximize2 className="h-4 w-4" />
                                    )}
                                </button>
                                <button
                                    onClick={handleClose}
                                    className="p-2 rounded-lg transition-all hover:bg-red-500/30 dark:hover:bg-red-500/20 hover:scale-105"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-5 bg-gray-50 dark:bg-gray-900">
                        <div className="space-y-3">
                            {showQuickActions && messages.length <= 1 && (
                                <div className="space-y-3">
                                    <div className="text-center text-sm text-gray-500 dark:text-gray-400">
                                        <Sparkles className="h-4 w-4 inline mr-1" />
                                        Quick Actions
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {QUICK_ACTIONS.map((action, index) => (
                                            <button
                                                key={index}
                                                onClick={() => handleQuickAction(action)}
                                                className="
inline-flex items-center gap-1
px-2 py-1
rounded-full
bg-cyan-50
text-cyan-700
border border-cyan-200
hover:bg-cyan-100
hover:border-cyan-300
hover:shadow-md
transition-all duration-200
text-xs font-medium
dark:bg-cyan-900/20
dark:text-cyan-300
dark:border-cyan-800
dark:hover:bg-cyan-900/40
"
                                            >
                                                <Sparkles size={12} />
                                                <span>{action}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {Object.entries(groupedMessages()).map(
                                ([date, dateMessages]) => (
                                    <div key={date}>
                                        <div className="flex items-center justify-center my-4">
                                            <div className="px-3 py-1 rounded-full text-xs font-medium bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                                                {date}
                                            </div>
                                        </div>

                                        <div className="space-y-3">
                                            {dateMessages.map((msg) => {
                                                const fb = getFb(msg.messageId);
                                                const isSubmitting = fb.status === "submitting";
                                                const isSubmitted = fb.status === "submitted";

                                                const isBotReply =
                                                    !msg.isUser && !msg.isSystem && !msg.isStreaming;

                                                // Rows come from "Show Table" (GET /api/results/{id}/table)
                                                const table = tables[msg.id];
                                                const isTableLoading = table === "loading";
                                                const tableData =
                                                    table && table !== "loading" ? table : null;

                                                const hasRows =
                                                    isBotReply &&
                                                    Array.isArray(tableData?.rows) &&
                                                    tableData.rows.length > 0;

                                                const canLoadTable =
                                                    isBotReply &&
                                                    !!msg.data?.id &&
                                                    msg.data.row_count > 0 &&
                                                    !tableData;

                                                const hasChart =
                                                    !msg.isUser &&
                                                    !msg.isSystem &&
                                                    msg.data?.chart &&
                                                    msg.data.chart.data?.length > 0;

                                                const viewMode = getViewMode(msg.id);
                                                const isCopied = copiedId === msg.id;

                                                return (
                                                    <div
                                                        key={msg.id}
                                                        className={`flex gap-4 ${msg.isUser
                                                            ? "justify-end"
                                                            : "justify-start"
                                                            }`}
                                                    >
                                                        {!msg.isUser && !msg.isSystem && (
                                                            <div className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center bg-gradient-to-r from-blue-500 to-purple-500">
                                                                <Bot className="h-5 w-5 text-white" />
                                                            </div>
                                                        )}

                                                        {msg.isSystem && (
                                                            <div className="w-full text-center">
                                                                <div className="inline-block px-3 py-2 rounded-lg text-xs bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
                                                                    <Zap className="h-3 w-3 inline mr-1" />
                                                                    {msg.text}
                                                                </div>
                                                            </div>
                                                        )}

                                                        {!msg.isSystem && (
                                                            <div
                                                                className={`
                              max-w-[85%] rounded-xl p-2 relative
                              ${msg.isUser
                                                                        ? "bg-blue-500 text-white"
                                                                        : "bg-white text-gray-800 border border-gray-200 dark:bg-gray-800 dark:text-gray-200 dark:border-gray-700"
                                                                    }
                            `}
                                                            >
                                                                <div className="text-xs whitespace-pre-line leading-relaxed">
                                                                    {formatMessageText(msg.text)}

                                                                    {/* Show Table / toggle + Copy controls */}
                                                                    {isBotReply && (hasRows || hasChart || canLoadTable) && (
                                                                        <div className="mt-2 flex items-center gap-1.5 flex-wrap">
                                                                            {canLoadTable && (
                                                                                <button
                                                                                    onClick={() => loadTable(msg)}
                                                                                    disabled={isTableLoading}
                                                                                    className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] rounded border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-60 disabled:cursor-wait"
                                                                                    title="Load the rows of this answer"
                                                                                >
                                                                                    {isTableLoading ? (
                                                                                        <Loader2 className="h-3 w-3 animate-spin" />
                                                                                    ) : (
                                                                                        <TableIcon className="h-3 w-3" />
                                                                                    )}
                                                                                    Show Table
                                                                                </button>
                                                                            )}
                                                                            {hasRows && (
                                                                                <button
                                                                                    onClick={() =>
                                                                                        setViewMode(
                                                                                            msg.id,
                                                                                            viewMode === "text" ? "table" : "text"
                                                                                        )
                                                                                    }
                                                                                    className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] rounded border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                                                                    title={
                                                                                        viewMode === "text"
                                                                                            ? "Show as table"
                                                                                            : "Show as text"
                                                                                    }
                                                                                >
                                                                                    {viewMode === "text" ? (
                                                                                        <>
                                                                                            <TableIcon className="h-3 w-3" />
                                                                                            Show as Table
                                                                                        </>
                                                                                    ) : (
                                                                                        <>
                                                                                            <MessageCircle className="h-3 w-3" />
                                                                                            Show as Text
                                                                                        </>
                                                                                    )}
                                                                                </button>
                                                                            )}
                                                                            <button
                                                                                onClick={() => copyMessage(msg)}
                                                                                className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] rounded border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                                                                title="Copy message"
                                                                            >
                                                                                {isCopied ? (
                                                                                    <>
                                                                                        <Check className="h-3 w-3 text-green-500" />
                                                                                        Copied
                                                                                    </>
                                                                                ) : (
                                                                                    <>
                                                                                        <Copy className="h-3 w-3" />
                                                                                        Copy
                                                                                    </>
                                                                                )}
                                                                            </button>
                                                                        </div>
                                                                    )}

                                                                    {/* Rows: text or table */}
                                                                    {hasRows && (
                                                                        viewMode === "table" ? (
                                                                            <DataTable
                                                                                columns={tableData.columns || []}
                                                                                rows={tableData.rows || []}
                                                                            />
                                                                        ) : (
                                                                            renderRowsAsText(tableData)
                                                                        )
                                                                    )}

                                                                    {/* Chart (independent of text/table toggle) */}
                                                                    {hasChart && (
                                                                        <ChartDisplay chart={msg.data.chart} />
                                                                    )}

                                                                    {msg.isStreaming && (
                                                                        <span className="inline-block w-2 h-4 bg-blue-500 ml-1 animate-pulse"></span>
                                                                    )}
                                                                </div>

                                                                <div
                                                                    className={`
                              text-xs mt-2
                              ${msg.isUser
                                                                            ? "text-blue-200"
                                                                            : "text-gray-500 dark:text-gray-400"
                                                                        }
                            `}
                                                                >
                                                                    {msg.timestamp.toLocaleTimeString([], {
                                                                        hour: "2-digit",
                                                                        minute: "2-digit",
                                                                    })}
                                                                </div>

                                                                {/* Copy button for user messages too */}
                                                                {msg.isUser && (
                                                                    <button
                                                                        onClick={() => copyMessage(msg)}
                                                                        className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 text-[11px] rounded border border-white/30 text-blue-100 hover:bg-white/10 transition-colors"
                                                                        title="Copy message"
                                                                    >
                                                                        {isCopied ? (
                                                                            <>
                                                                                <Check className="h-3 w-3" />
                                                                                Copied
                                                                            </>
                                                                        ) : (
                                                                            <>
                                                                                <Copy className="h-3 w-3" />
                                                                                Copy
                                                                            </>
                                                                        )}
                                                                    </button>
                                                                )}

                                                                {/* Feedback buttons */}
                                                                {!msg.isUser &&
                                                                    msg.messageId &&
                                                                    !msg.isStreaming && (
                                                                        <div className="mt-3">
                                                                            <div className="flex gap-2">
                                                                                <button
                                                                                    onClick={() => handleThumbsUp(msg.messageId)}
                                                                                    disabled={isSubmitting || isSubmitted}
                                                                                    title={
                                                                                        isSubmitted
                                                                                            ? "Feedback submitted"
                                                                                            : "This answer was helpful"
                                                                                    }
                                                                                    className={`p-1 rounded transition-colors disabled:cursor-not-allowed ${fb.correct === true
                                                                                        ? "text-green-500 bg-green-50 dark:bg-green-900/20"
                                                                                        : "text-gray-400 hover:text-green-500 hover:bg-gray-50 dark:hover:bg-gray-700"
                                                                                        } ${isSubmitting && fb.correct === true ? "opacity-70" : ""
                                                                                        }`}
                                                                                >
                                                                                    {isSubmitting && fb.correct === true ? (
                                                                                        <Loader2 className="h-3 w-3 animate-spin" />
                                                                                    ) : (
                                                                                        <ThumbsUp className="h-3 w-3" />
                                                                                    )}
                                                                                </button>
                                                                                <button
                                                                                    onClick={() => handleThumbsDown(msg.messageId)}
                                                                                    disabled={isSubmitting || isSubmitted}
                                                                                    title={
                                                                                        isSubmitted
                                                                                            ? "Feedback submitted"
                                                                                            : "This answer was not helpful"
                                                                                    }
                                                                                    className={`p-1 rounded transition-colors disabled:cursor-not-allowed ${fb.correct === false && isSubmitted
                                                                                        ? "text-red-500 bg-red-50 dark:bg-red-900/20"
                                                                                        : "text-gray-400 hover:text-red-500 hover:bg-gray-50 dark:hover:bg-gray-700"
                                                                                        } ${isSubmitting && fb.correct === false ? "opacity-70" : ""
                                                                                        }`}
                                                                                >
                                                                                    {isSubmitting && fb.correct === false ? (
                                                                                        <Loader2 className="h-3 w-3 animate-spin" />
                                                                                    ) : (
                                                                                        <ThumbsDown className="h-3 w-3" />
                                                                                    )}
                                                                                </button>
                                                                            </div>

                                                                            {/* Inline comment box for downvote */}
                                                                            {fb.showCommentBox && !isSubmitted && (
                                                                                <div className="mt-2 p-2 rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-900/50 space-y-2">
                                                                                    <textarea
                                                                                        value={fb.comment || ""}
                                                                                        onChange={(e) =>
                                                                                            updateFb(msg.messageId, {
                                                                                                comment: e.target.value,
                                                                                            })
                                                                                        }
                                                                                        placeholder="What was wrong? (optional)"
                                                                                        rows={2}
                                                                                        className="w-full text-xs p-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 resize-none outline-none focus:ring-1 focus:ring-red-400"
                                                                                    />
                                                                                    <div className="flex gap-2 justify-end">
                                                                                        <button
                                                                                            onClick={() => handleSkipDownvote(msg.messageId)}
                                                                                            className="px-2 py-1 text-xs rounded border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                                                                                        >
                                                                                            Skip
                                                                                        </button>
                                                                                        <button
                                                                                            onClick={() => handleSubmitDownvote(msg.messageId)}
                                                                                            className="px-2 py-1 text-xs rounded bg-red-500 hover:bg-red-600 text-white"
                                                                                        >
                                                                                            Submit
                                                                                        </button>
                                                                                    </div>
                                                                                </div>
                                                                            )}

                                                                            {isSubmitted && fb.correct === false && (
                                                                                <div className="mt-1 text-[10px] text-gray-500 dark:text-gray-400">
                                                                                    Feedback recorded
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    )}
                                                            </div>
                                                        )}

                                                        {msg.isUser && (
                                                            <div className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center bg-gradient-to-r from-gray-600 to-gray-700">
                                                                <User className="h-5 w-5 text-white" />
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )
                            )}

                            {/* Typing indicator */}
                            {typingIndicator && (
                                <div className="flex gap-4 justify-start">
                                    <div className="w-10 h-10 rounded-full flex items-center justify-center bg-gradient-to-r from-blue-500 to-purple-500">
                                        <Bot className="h-5 w-5 text-white" />
                                    </div>
                                    <div className="max-w-[85%] rounded-xl p-4 border bg-white border-gray-200 dark:bg-gray-800 dark:border-gray-700">
                                        <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                                            <div className="flex space-x-1">
                                                <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
                                                <div
                                                    className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"
                                                    style={{ animationDelay: "0.1s" }}
                                                ></div>
                                                <div
                                                    className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"
                                                    style={{ animationDelay: "0.2s" }}
                                                ></div>
                                            </div>
                                            AI is thinking...
                                        </div>
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>
                    </div>

                    {/* Input */}
                    <div className="border-t rounded-b-xl p-3 bg-white border-gray-200 dark:bg-gray-800 dark:border-gray-700">
                        <div className="flex justify-left">
                            <div className="relative w-[385px]">
                                <textarea
                                    rows="1"
                                    placeholder="Ask about vehicles, drivers, trips..."
                                    value={message}
                                    onChange={(e) => {
                                        setMessage(e.target.value);
                                        e.target.style.height = "auto";
                                        e.target.style.height =
                                            Math.min(e.target.scrollHeight, 80) + "px";
                                    }}
                                    onKeyDown={handleKeyPress}
                                    disabled={isLoading}
                                    className="
w-full
p-2
pr-25
rounded-xl
border
text-sm
resize-none
overflow-hidden
bg-white
border-gray-300
text-gray-800
placeholder-gray-500
dark:bg-gray-700
dark:border-gray-600
dark:text-white
dark:placeholder-gray-400
focus:ring-2
focus:ring-blue-500
focus:border-blue-500
outline-none
disabled:opacity-50
transition-colors
"
                                />

                                <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center gap-1">
                                    {isSpeechSupported && (
                                        <button
                                            onClick={
                                                isListening ? stopListening : startListening
                                            }
                                            disabled={isLoading}
                                            className={`
              p-1.5 rounded-lg transition-colors
              ${isListening
                                                    ? "text-red-500 bg-red-50 dark:bg-red-900/20"
                                                    : "text-gray-400 hover:text-blue-500 hover:bg-gray-50 dark:hover:bg-gray-600"
                                                }
              disabled:opacity-50
            `}
                                            title={
                                                isListening ? "Stop listening" : "Voice input"
                                            }
                                        >
                                            {isListening ? (
                                                <MicOff className="h-3.5 w-3.5" />
                                            ) : (
                                                <Mic className="h-3.5 w-3.5" />
                                            )}
                                        </button>
                                    )}

                                    <button
                                        onClick={handleSend}
                                        disabled={!message.trim() || isLoading}
                                        className="
            bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400
            dark:bg-blue-600 dark:hover:bg-blue-700 dark:disabled:bg-gray-600
            text-white p-1.5 rounded-lg mb-1
            transition-colors duration-200 disabled:cursor-not-allowed
            flex items-center justify-center
          "
                                    >
                                        <Send className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="mt-2 text-xs text-gray-500 dark:text-gray-400 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="flex items-center gap-1">
                                    <HelpCircle className="h-3 w-3" />
                                    <span>Enter to send</span>
                                </div>
                                {isSpeechSupported && (
                                    <div className="flex items-center gap-1">
                                        <Mic className="h-3 w-3" />
                                        <span>Voice available</span>
                                    </div>
                                )}
                            </div>
                            <div className="text-xs text-gray-400 dark:text-gray-500">
                                {message.length}/500
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default ChatWidget;