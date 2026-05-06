import React, { useEffect, useState } from "react";
import { Send, MoreVertical, Edit2, Trash2 } from "lucide-react";
import { useSelector } from "react-redux";

const CommentSection = ({
  myComments = [],
  otherComments = [],
  onSubmitComment,
  onEditComment,
  onDeleteComment,
  refreshComments, 
}) => {

  const [text, setText] = useState("");
  const [editing, setEditing] = useState(null);
  const [activeMenu, setActiveMenu] = useState(null);

  /* ---------------- Redux user email (from login API) ---------------- */
  const loggedInUser = useSelector((state) => state.auth.user);
  const currentUserEmail =
    loggedInUser?.email?.toLowerCase()?.trim() || "";

  const timeAgo = (dateStr) => {
    if (!dateStr) return "";

    const parsed = new Date(
      dateStr.replace(/(\d{2})-(\d{2})-(\d{4})/, "$2/$1/$3")
    );

    const diff = Date.now() - parsed.getTime();

    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (seconds < 60) return "just now";
    if (minutes < 60) return `${minutes} min ago`;
    if (hours < 24) return `${hours} hr ago`;
    return `${days} day${days > 1 ? "s" : ""} ago`;
  };

  /* ---------------- Normalize API data ---------------- */
  const normalize = (list) =>
    list.map((c) => {
      const rawEmail =
        c.userName ||
        c.sourceUserName ||
        c.commentName ||
        c.createdBy ||
        "";

      return {
        id: c.id,
        text: c.comments,
        createdAt: c.commonDate?.createdon || "",
        timeAgo: timeAgo(c.commonDate?.createdon),
        userName: rawEmail,
        displayName: rawEmail.includes("@")
          ? rawEmail.split("@")[0]
          : rawEmail || "User",
      };
    });

 const mergedComments = [
  ...normalize(myComments).map(c => ({ ...c, source: "my" })),
  ...normalize(otherComments).map(c => ({ ...c, source: "other" })),
].sort((a, b) => {
  const parse = (dateStr) => {
    if (!dateStr) return 0;

    return new Date(
      dateStr.replace(/(\d{2})-(\d{2})-(\d{4})/, "$2/$1/$3")
    ).getTime();
  };

  return parse(a.createdAt) - parse(b.createdAt);
});
  /* ---------------- Ownership check ---------------- */
  const isMine = (c) => {
    const commentEmail = (c.userName || "").toLowerCase().trim();
    return (
      currentUserEmail &&
      commentEmail &&
      currentUserEmail === commentEmail
    );
  };

  /* ---------------- Actions ---------------- */
 const handleSend = async () => {
  if (!text.trim()) return;

  if (editing) {
    await onEditComment(text, editing.id);
    setEditing(null);
  } else {
    await onSubmitComment(text);
  }

  setText("");

  refreshComments && refreshComments();
};

  const handleEdit = (c) => {
    setEditing(c);
    setText(c.text);
    setActiveMenu(null);
  };

  const handleDelete = async (c) => {
  await onDeleteComment(c.id);


  refreshComments && refreshComments();

  setActiveMenu(null);
};

  return (
    <div className="flex flex-col h-full">
      {/* HEADER */}
      <div className="text-sm font-semibold mb-3 text-gray-900 dark:text-white">
        Comments
      </div>

      {/* CHAT AREA */}
      <div className="flex-1 overflow-y-auto space-y-3 px-1">
        {mergedComments.map((c) => {
          const mine = isMine(c);

          return (
            <div
              key={c.id}
              className={`flex ${mine ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`relative max-w-[75%] px-3 py-2 rounded-2xl text-sm shadow-sm transition
                ${mine
                    ? "bg-blue-500 text-white rounded-br-none dark:bg-blue-600"
                    : "bg-gray-100 text-gray-900 rounded-bl-none dark:bg-gray-700 dark:text-gray-100"
                  }`}
              >
                {/* HEADER ROW */}
                <div className="flex items-center justify-between gap-2">

                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-medium ${mine
                          ? "text-white/80"
                          : "text-gray-700 dark:text-gray-300"
                        }`}
                    >
                      {c.displayName}
                    </span>

                    <span
                      className={`text-[10px] whitespace-nowrap ${mine
                          ? "text-white/60"
                          : "text-gray-500 dark:text-gray-400"
                        }`}
                    >
                      {c.timeAgo}
                    </span>
                  </div>


                  {mine && (
                    <button
                      onClick={() =>
                        setActiveMenu(activeMenu === c.id ? null : c.id)
                      }
                      className={`transition ${mine
                          ? "text-white/70 hover:text-white"
                          : "text-gray-500 dark:text-gray-300"
                        }`}
                    >
                      <MoreVertical size={14} />
                    </button>
                  )}
                </div>

                {/* MESSAGE */}
                <p className="mt-1 break-words">{c.text}</p>


                {/* MENU */}
                {activeMenu === c.id && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setActiveMenu(null)}
                    />

                    <div
                      className="absolute right-0 top-8 z-50 w-32 rounded-lg shadow-lg 
                      bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 overflow-hidden"
                    >
                      <button
                        onClick={() => handleEdit(c)}
                        className="flex items-center gap-2 px-3 py-2 text-sm w-full 
                        text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                      >
                        <Edit2 size={14} /> Edit
                      </button>

                      <button
                        onClick={() => handleDelete(c)}
                        className="flex items-center gap-2 px-3 py-2 text-sm w-full 
                        text-red-500 hover:bg-gray-100 dark:hover:bg-gray-700"
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          );
        })}

        {mergedComments.length === 0 && (
          <p className="text-center text-sm text-gray-400 dark:text-gray-500">
            No messages yet
          </p>
        )}
      </div>

      {/* INPUT */}
      <div className="flex gap-2 mt-3">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={1}
          placeholder={editing ? "Edit message..." : "Type a message..."}
          className="flex-1 border rounded-lg px-3 py-2 text-sm resize-none
          bg-white dark:bg-gray-800
          text-gray-900 dark:text-white
          border-gray-300 dark:border-gray-600
          placeholder-gray-400 dark:placeholder-gray-500
          focus:outline-none focus:ring-2 focus:ring-blue-500/30"
        />

        <button
          onClick={handleSend}
          className="bg-blue-500 hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500
          text-white px-4 rounded-lg text-sm transition"
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  );
};

export default CommentSection;