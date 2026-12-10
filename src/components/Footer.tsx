import React from "react";
import Link from "next/link";
import { BrandLogo } from "./BrandLogo";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 text-slate-600">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-1">
            <div className="flex items-center gap-2.5">
              <BrandLogo className="h-8 w-8" />
              <span className="text-sm font-extrabold text-slate-900">
                THE LOST &amp; FOUND DETECTIVE
              </span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-500">
              India&apos;s AI-Powered Intelligent Lost &amp; Found Ecosystem. Connecting missing
              belongings with rightful owners safely across Indian cities.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Platform
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/explore-map" className="hover:text-blue-700">Explore India Map</Link></li>
              <li><Link href="/browse" className="hover:text-blue-700">Browse Items</Link></li>
              <li><Link href="/report-lost" className="hover:text-blue-700">Report Lost Item</Link></li>
              <li><Link href="/report-found" className="hover:text-blue-700">Report Found Item</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Verification &amp; Trust
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/matches" className="hover:text-blue-700">AI Match Results</Link></li>
              <li><Link href="/recovery-tracking" className="hover:text-blue-700">Recovery Tracking</Link></li>
              <li><Link href="/evaluation-report" className="hover:text-blue-700">Hackathon Evaluation Report</Link></li>
              <li><Link href="/admin" className="hover:text-blue-700">Admin Console</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Company
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/about" className="hover:text-blue-700">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-blue-700">Contact Support</Link></li>
              <li className="text-xs text-slate-500">Timezone: Asia/Kolkata (IST)</li>
              <li className="text-xs text-slate-500">Helpline: +91-40-4800-1234</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} THE LOST &amp; FOUND DETECTIVE India. Built for safety &amp; trust.</p>
          <p>Private phone numbers &amp; residential addresses are never publicly exposed.</p>
        </div>
      </div>
    </footer>
  );
}
