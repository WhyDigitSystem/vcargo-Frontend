import { useState } from "react";
import { HelpCircle, Plus } from "lucide-react";
import ChatWidget from "./ChatWidget";
import SupportTickets from "../components/Layout/SupportCenter";

import assistantImage from "../assets/AIBOT.png";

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
            <div className="fixed bottom-4 right-4 z-[9999] flex flex-col items-end">
                <div className="relative group flex flex-col items-end">

                    {/* Hover Buttons */}
                    <div
                        className="
                            absolute bottom-14 right-0
                            flex flex-col items-end gap-2
                            opacity-0 invisible translate-y-2
                            group-hover:opacity-100
                            group-hover:visible
                            group-hover:translate-y-0
                            transition-all duration-300
                        "
                    >

                         {/* Chat */}
                        <button
                            onClick={() => setShowChat(true)}
                            className="flex items-center gap-1 bg-purple-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-full shadow-md whitespace-nowrap transition-all duration-300 hover:scale-105"
                        >
                            <img
                                src={assistantImage}
                                alt="YAI Assistant"
                                className="w-7 h-7 rounded-full object-cover border border-white/30 shadow"
                            />

                            <span className="text-sm">
                                ASK YAI
                            </span>
                        </button>
                        {/* Support */}
                        <button
                            onClick={() => setShowSupport(true)}
                            className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-3 py-2 rounded-full shadow-md whitespace-nowrap transition-all hover:scale-105"
                        >
                            <HelpCircle size={16} />
                            <span className="text-sm">Support</span>
                        </button>

                       
                    </div>

                    {/* Floating Button */}
                    <button
                        className="
                            w-12 h-12 mr-2
                            rounded-full
                            bg-indigo-600 hover:bg-indigo-700
                            text-white
                            shadow-lg
                            flex items-center justify-center
                            transition-all duration-300
                            hover:scale-110
                        "
                    >
                        <Plus size={22} />
                    </button>

                </div>
            </div>
        </>
    );
};

export default FloatingLauncher;