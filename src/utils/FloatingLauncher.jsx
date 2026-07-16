import { useState } from "react";
import { MessageCircle, HelpCircle, Plus } from "lucide-react";
import ChatWidget from "./ChatWidget";
import SupportTickets from "../components/Layout/SupportCenter";

const FloatingLauncher = () => {
    const [showChat, setShowChat] = useState(false);
    const [showSupport, setShowSupport] = useState(false);

    return (
        <>
            {/* Chat */}
            {showChat && (
                <ChatWidget
                    open={showChat}
                    onClose={() => setShowChat(false)}
                />
            )}

            {/* Support */}
            {showSupport && (
                <SupportTickets
                    open={showSupport}
                    onClose={() => setShowSupport(false)}
                />
            )}

            {/* Floating Menu */}
            <div className="fixed bottom-6 right-6 z-[9999] flex flex-col items-end">
                <div className="relative group flex flex-col items-end">

                    {/* Hover Buttons */}
                    <div
                        className="
        absolute bottom-16 right-0
        flex flex-col items-end gap-3
        opacity-0 invisible translate-y-2
        group-hover:opacity-100
        group-hover:visible
        group-hover:translate-y-0
        transition-all duration-300
      "
                    >
                        {/* Support */}
                        <button
                            onClick={() => setShowSupport(true)}
                            className="flex items-center gap-3 bg-orange-500 hover:bg-orange-600 text-white px-4 py-3 rounded-full shadow-lg whitespace-nowrap"
                        >
                            <HelpCircle size={20} />
                            <span>Support</span>
                        </button>

                        {/* Chat */}
                        <button
                            onClick={() => setShowChat(true)}
                            className="flex items-center gap-3 bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-full shadow-lg whitespace-nowrap"
                        >
                            <MessageCircle size={20} />
                            <span>Chat</span>
                        </button>
                    </div>

                    {/* Plus Button */}
                    <button
                        className="
        w-14 h-14 rounded-full
        bg-indigo-600 hover:bg-indigo-700
        text-white shadow-xl
        flex items-center justify-center
        transition-all duration-300
        hover:scale-110
      "
                    >
                        <Plus size={28} />
                    </button>

                </div>
            </div>
        </>
    );
};

export default FloatingLauncher;