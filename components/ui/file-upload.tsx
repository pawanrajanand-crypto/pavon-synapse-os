"use client";

import React, { useState } from "react";
import { UploadCloud, ShieldAlert, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function FileUpload({
  onFileUpload,
}: {
  onFileUpload?: (fileName: string) => void;
}) {
  const [dragActive, setDragActive] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);

  const handleSimulateSample = () => {
    setUploadedFile("sample_835_remit_adjudication.edi");
    if (onFileUpload) onFileUpload("sample_835_remit_adjudication.edi");
  };

  return (
    <div className="w-full">
      {/* Strict PHI Warning Banner */}
      <div className="mb-3 px-3.5 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs flex items-center justify-between">
        <span className="flex items-center gap-1.5 font-medium">
          <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
          Demo Mode — Do NOT upload real Protected Health Information (PHI).
        </span>
        <button
          type="button"
          onClick={handleSimulateSample}
          className="text-[11px] font-mono text-[#2DE1C2] hover:underline font-bold"
        >
          Load Synthetic 835 Sample →
        </button>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          handleSimulateSample();
        }}
        className={cn(
          "relative rounded-2xl border-2 border-dashed p-6 text-center transition-colors flex flex-col items-center justify-center cursor-pointer",
          dragActive
            ? "border-[#2DE1C2] bg-[#101A2F]/60"
            : "border-[#223356] bg-[#060A13] hover:border-[#2DE1C2]/50 hover:bg-[#0B1220]"
        )}
        onClick={handleSimulateSample}
      >
        <div className="w-12 h-12 rounded-2xl bg-[#101A2F] border border-[#223356] flex items-center justify-center text-[#2DE1C2] mb-3">
          <UploadCloud className="w-6 h-6" />
        </div>

        {uploadedFile ? (
          <div className="flex flex-col items-center">
            <span className="text-xs font-mono font-bold text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              {uploadedFile} Loaded
            </span>
            <span className="text-[11px] text-slate-400 mt-1">
              Parsed: 4 Claims · 2 CO-197 · 1 CO-16 · 1 CO-50
            </span>
          </div>
        ) : (
          <div>
            <p className="text-xs sm:text-sm font-semibold text-white">
              Drag & Drop Synthetic 835 Remittance File here
            </p>
            <p className="text-[11px] text-slate-400 mt-1">
              Supports .edi, .x12, or .txt sample files (Max 5MB)
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
