import React from "react";
import { ReportForm } from "@/components/ReportForm";

export default function ReportFoundPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-extrabold text-slate-900">Report a Found Item</h1>
        <p className="mt-2 text-sm text-slate-600">
          Withhold private characteristics so our Verification Agent can confirm the rightful owner
          safely.
        </p>
      </div>
      <ReportForm mode="FOUND" />
    </div>
  );
}
