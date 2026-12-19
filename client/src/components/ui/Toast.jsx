import React from 'react';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function Toast() {
  const { toast } = useApp();
  if (!toast) return null;

  const styles = {
    success: 'bg-espresso text-cream border-espresso-soft',
    error: 'bg-chili text-white border-red-700',
    info: 'bg-cream-soft text-espresso border-sand-dark',
  };

  const icons = {
    success: <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />,
    error: <AlertCircle className="w-4 h-4 text-white shrink-0" />,
    info: <Info className="w-4 h-4 text-terracotta shrink-0" />,
  };

  return (
    <div className="fixed bottom-24 md:bottom-6 left-1/2 -translate-x-1/2 z-[100] pointer-events-none px-4 w-full max-w-sm flex justify-center">
      <div
        className={`flex items-center gap-2.5 px-4 py-2.5 rounded-full border shadow-card-hover text-[13px] font-medium animate-fade-up ${
          styles[toast.type] || styles.success
        }`}
      >
        {icons[toast.type] || icons.success}
        <span className="truncate">{toast.message}</span>
      </div>
    </div>
  );
}
