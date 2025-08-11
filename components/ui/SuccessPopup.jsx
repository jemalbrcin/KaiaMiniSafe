import React from "react";

export default function SuccessPopup({ isOpen, title, message, type = "success", onClose }) {
    if (!isOpen) return null;

    // Icon based on type
    const icon = type === "success" ? (
        <svg className="w-9 h-9 text-green-400 mr-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
    ) : (
        <svg className="w-9 h-9 text-red-400 mr-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
    );

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-[#232a36] rounded-xl shadow-2xl p-8 max-w-lg w-full border border-[#3b4252] flex flex-col items-center relative animate-fade-in">
                <div className="flex items-center mb-4">
                    {icon}
                    <span className="text-2xl font-bold text-white">{title}</span>
                </div>
                <div className="text-gray-200 text-lg mb-6 text-center">{message}</div>
                <button
                    onClick={onClose}
                    className="self-end px-6 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-blue-400 text-white font-semibold shadow hover:from-blue-700 hover:to-blue-500 transition"
                >
                    Close
                </button>
            </div>
            <style jsx>{`
                .animate-fade-in {
                    animation: fadeIn 0.25s ease;
                }
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(24px);}
                    to { opacity: 1; transform: translateY(0);}
                }
            `}</style>
        </div>
    );
}