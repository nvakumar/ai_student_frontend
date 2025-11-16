import React from "react";

export default function LoginPage() {
  return (
    <div className="max-w-3xl mx-auto flex flex-col items-center gap-6 p-8 rounded-2xl shadow-xl bg-white">
      <h2 className="text-3xl font-bold">Welcome</h2>
      <p className="text-slate-600 text-center">
        Sign in with Google to begin live emotion detection. The UI will show live video, analytics and a 10-second report with animated counters.
      </p>

      <div className="w-full grid grid-cols-2 gap-4 mt-6">
        <div className="p-4 bg-gradient-to-tr from-white to-slate-50 rounded-xl border border-gray-100 shadow">
          <h3 className="font-semibold">Live Detection</h3>
          <p className="text-sm text-slate-500">Real-time face emotion, eyes, posture.</p>
        </div>
        <div className="p-4 bg-gradient-to-tr from-white to-slate-50 rounded-xl border border-gray-100 shadow">
          <h3 className="font-semibold">10s Report</h3>
          <p className="text-sm text-slate-500">Compact score and charts every 10 seconds.</p>
        </div>
      </div>
    </div>
  );
}
