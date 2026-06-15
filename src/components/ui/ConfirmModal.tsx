import React from "react";
import { FaExclamationTriangle } from "react-icons/fa";

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
  isDestructive?: boolean;
}

export function ConfirmModal({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = "Confirm",
  cancelText = "Cancel",
  isDestructive = false,
}: ConfirmModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div 
        className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
        onClick={onCancel}
      />
      
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl relative z-10 animate-in fade-in zoom-in-95 duration-200 overflow-hidden">
        <div className="p-6">
          <div className="flex items-center gap-4 mb-4">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${isDestructive ? "bg-red-50 text-red-500" : "bg-[#5a3f31]/10 text-[#5a3f31]"}`}>
              <FaExclamationTriangle size={18} />
            </div>
            <h3 className="text-lg font-bold text-gray-900 leading-tight">{title}</h3>
          </div>
          
          <p className="text-sm text-gray-500 mb-6 pl-14">
            {message}
          </p>

          <div className="flex items-center justify-end gap-3">
            <button
              onClick={onCancel}
              className="px-4 py-2 text-sm font-bold text-gray-500 hover:bg-gray-100 rounded-xl transition-colors"
            >
              {cancelText}
            </button>
            <button
              onClick={() => {
                onConfirm();
                onCancel();
              }}
              className={`px-5 py-2 text-sm font-bold text-white rounded-xl transition-colors shadow-sm ${
                isDestructive 
                  ? "bg-red-500 hover:bg-red-600 shadow-red-500/20" 
                  : "bg-[#16a34a] hover:bg-[#15803d] shadow-[#16a34a]/20"
              }`}
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
