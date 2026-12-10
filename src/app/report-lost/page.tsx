import React from "react";
import { ReportForm } from "@/components/ReportForm";

export default function ReportLostPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-extrabold text-slate-900">Report a Lost Item</h1>
        <p className="mt-2 text-sm text-slate-600">
          Provide details and private identifying traits. Our 7-agent AI will immediately search
          matching found reports across India.
        </p>
      </div>
      <ReportForm mode="LOST" />
    </div>
  );
}
