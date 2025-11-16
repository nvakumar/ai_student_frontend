import  { useEffect, useRef, useState } from "react";
import io from "socket.io-client";
import AnimatedCounter from "../shared/AnimatedCounter";

// Backend URL (Render or local)
const BACKEND = import.meta.env.VITE_BACKEND_URL || "http://localhost:5001";

// ---------- FIXED SOCKET CONFIG FOR RENDER ----------
const SOCKET = io(BACKEND, {
  transports: ["websocket", "polling"],   // polling fallback REQUIRED for Render
  secure: true,                           // required for HTTPS on Render
  rejectUnauthorized: false,              // avoid certificate issues
  reconnection: true,
  reconnectionAttempts: 20,
  reconnectionDelay: 1000,
});

const COLORS = {
  angry: "bg-red-500",
  disgust: "bg-lime-600",
  fear: "bg-purple-600",
  happy: "bg-amber-400",
  sad: "bg-sky-400",
  surprise: "bg-indigo-400",
  neutral: "bg-slate-400",
  unknown: "bg-gray-300",
};

export default function EmotionPage({ user }) {
  const [connected, setConnected] = useState(false);
  const [emotions, setEmotions] = useState([]);
  const [stats, setStats] = useState({});
  const [dominant, setDominant] = useState("neutral");
  const [finalReview, setFinalReview] = useState(null);
  const [countdown, setCountdown] = useState(10);
  const countdownRef = useRef(10);
  const timerRef = useRef(null);
  const [running, setRunning] = useState(true);

  // ------------------------------
  // 🔌 SOCKET.IO SETUP
  // ------------------------------
  useEffect(() => {
    SOCKET.on("connect", () => {
      console.log("🔥 SOCKET CONNECTED:", SOCKET.id);
      setConnected(true);
    });

    SOCKET.on("disconnect", () => {
      console.log("❌ SOCKET DISCONNECTED");
      setConnected(false);
    });

    SOCKET.on("emotion_update", (payload) => {
      if (payload?.emotions) {
        setEmotions(payload.emotions);
        updateStats(payload.emotions);
      }
    });

    SOCKET.on("final_review", (payload) => {
      setFinalReview(payload);
      countdownRef.current = 10;
      setCountdown(10);
    });

    return () => {
      SOCKET.off("connect");
      SOCKET.off("disconnect");
      SOCKET.off("emotion_update");
      SOCKET.off("final_review");
    };
  }, []);

  // ------------------------------
  // ⏱️ 10-second timer UI (frontend only)
  // ------------------------------
  useEffect(() => {
    timerRef.current = setInterval(() => {
      if (!running) return;
      countdownRef.current -= 1;

      if (countdownRef.current <= 0) {
        countdownRef.current = 10;
      }

      setCountdown(countdownRef.current);
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [running]);

  // ------------------------------
  // 📊 Stats update
  // ------------------------------
  function updateStats(arr) {
    const counts = { ...stats };
    arr.forEach((it) => {
      counts[it.emotion] = (counts[it.emotion] || 0) + 1;
    });

    setStats(counts);

    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    if (sorted.length) setDominant(sorted[0][0]);
  }

  // ------------------------------
  // 🔄 Restart Analytics Button
  // ------------------------------
  function restartAnalysis() {
    fetch(`${BACKEND}/restart_analysis`, { method: "POST" })
      .then((r) => r.json())
      .then(() => {
        setFinalReview(null);
        setStats({});
        setEmotions([]);
        countdownRef.current = 10;
        setCountdown(10);
      })
      .catch(console.warn);
  }

  return (
    <div className="max-w-full mx-auto grid grid-cols-12 gap-6">
      {/* LEFT COLUMN - LIVE CAMERA */}
      <div className="col-span-7 bg-white rounded-2xl shadow-xl overflow-hidden relative">
        <div className="p-4 flex items-center justify-between border-b">
          <div className="flex items-center gap-3">
            <div className={`w-3 h-3 rounded-full ${connected ? "bg-green-500" : "bg-red-500"}`}></div>
            <div>
              <div className="text-sm font-medium">Live Camera</div>
              <div className="text-xs text-slate-500">Realtime analysis</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              className="px-3 py-1 rounded-md bg-slate-100"
              onClick={() => setRunning(!running)}
            >
              {running ? "Pause" : "Resume"}
            </button>

            <button
              onClick={restartAnalysis}
              className="px-3 py-1 rounded-md bg-gradient-to-r from-sky-600 to-indigo-600 text-white shadow hover:scale-105 transition"
            >
              Restart
            </button>
          </div>
        </div>

        <div className="grid grid-cols-12">
          {/* Live Camera Feed */}
          <div className="col-span-9 p-4">
            <div className="relative rounded-lg overflow-hidden border border-gray-100 shadow-md">
              <img
                src={`${BACKEND}/video_feed`}
                alt="Live feed"
                className="w-full h-[540px] object-cover"
                onError={(e) => {
                  e.currentTarget.src = "";
                }}
              />

              <div className="absolute bottom-4 left-4 bg-white/70 px-3 py-1 rounded-md">
                <div className="text-xs font-medium">
                  Dominant: <span className="capitalize">{dominant}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="col-span-3 p-4 space-y-4">
            {/* 10s Bar */}
            <div className="p-4 rounded-xl bg-gradient-to-br from-white to-slate-50 border shadow">
              <div className="text-xs text-slate-500">10s Progress</div>
              <div className="mt-3 h-3 bg-slate-100 rounded-full">
                <div
                  className="h-full bg-gradient-to-r from-sky-500 to-indigo-500 rounded-full"
                  style={{
                    width: `${((10 - countdown) / 10) * 100}%`,
                    transition: "width 0.5s linear",
                  }}
                />
              </div>

              <div className="mt-3 text-center">
                <div className="text-2xl font-semibold">{countdown}s</div>
              </div>
            </div>

            {/* Recent Emotions */}
            <div className="p-4 rounded-xl bg-white shadow-md border">
              <div className="text-xs text-slate-500">Latest Emotions</div>
              <div className="mt-3 space-y-2 max-h-52 overflow-auto">
                {emotions.length === 0 && (
                  <div className="text-xs text-slate-400">No faces yet</div>
                )}
                {emotions.map((e, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${COLORS[e.emotion]}`} />
                      <div className="text-sm capitalize">{e.emotion}</div>
                    </div>
                    <div className="text-sm text-slate-500">
                      {Math.round(e.confidence * 100)}%
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Camera Controls */}
            <div className="p-4 rounded-xl bg-white shadow-md border">
              <div className="text-xs text-slate-500">Controls</div>
              <div className="mt-3 flex flex-col gap-2">
                <button
                  onClick={() => fetch(`${BACKEND}/stop_camera`, { method: "POST" })}
                  className="px-3 py-2 rounded-md bg-red-50 text-red-600 border border-red-100"
                >
                  Stop Camera
                </button>
                <button
                  onClick={() => fetch(`${BACKEND}/start_camera`, { method: "POST" })}
                  className="px-3 py-2 rounded-md bg-green-50 text-green-700 border border-green-100"
                >
                  Start Camera
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT - Analytics */}
      <div className="col-span-5">
        <div className="bg-white rounded-2xl shadow-xl p-4 border mb-6">
          <h3 className="text-lg font-semibold">Live Analytics</h3>
          <p className="text-xs text-slate-500 mb-3">10s aggregated window</p>

          <div className="grid grid-cols-2 gap-4">
            <MetricCard title="Engagement" value={finalReview?.engagement_score ?? 0} suffix="/10" />
            <MetricCard title="Eye Open %" value={finalReview?.eye_open_percent ?? 0} suffix="%" />
            <MetricCard title="Avg Confidence" value={Math.round((finalReview?.avg_confidence ?? 0) * 100)} suffix="%" />
            <MetricCard title="Posture Avg" value={Math.round((finalReview?.avg_posture_score ?? 0.5) * 100)} suffix="/100" />
          </div>

          <div className="mt-4 bg-white border p-3 rounded-lg">
            <div className="text-xs text-slate-500">Latest Report</div>
            {finalReview ? (
              <pre className="mt-3 text-xs bg-slate-50 p-2 rounded">
                {JSON.stringify(finalReview, null, 2)}
              </pre>
            ) : (
              <div className="text-sm text-slate-400 mt-2">Waiting for data...</div>
            )}
          </div>
        </div>

        {/* Breakdown */}
        <div className="bg-white rounded-2xl shadow-xl p-4 border">
          <h4 className="font-semibold mb-2">Emotion Breakdown</h4>
          <div className="grid gap-2">
            {Object.entries(stats).map(([k, v]) => (
              <div key={k} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${COLORS[k]}`} />
                  <div className="capitalize">{k}</div>
                </div>
                <div>{v}</div>
              </div>
            ))}
            {Object.keys(stats).length === 0 && (
              <div className="text-sm text-slate-400">No data yet</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Small helper for counters
function MetricCard({ title, value, suffix }) {
  return (
    <div className="p-4 rounded-xl bg-gradient-to-tr from-white to-slate-50 border shadow">
      <div className="text-xs text-slate-500">{title}</div>
      <div className="mt-3">
        <AnimatedCounter value={value} suffix={suffix} />
      </div>
    </div>
  );
}
