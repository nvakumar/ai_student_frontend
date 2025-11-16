import React, { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth, signInWithGoogle, logout } from "./firebase";
import EmotionPage from "./pages/EmotionPage";
import LoginPage from "./pages/LoginPage";

export default function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      console.log("Auth change:", u && (u.displayName || u.email));
    });
    return () => unsub();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white text-slate-900">
      <header className="px-6 py-4 flex items-center justify-between gap-4 border-b border-gray-200 bg-white/60 backdrop-blur-sm">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-slate-800 to-sky-500 shadow-lg flex items-center justify-center">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" className="text-white">
              <path d="M3 12h18" stroke="white" strokeWidth="1.6" strokeLinecap="round"/>
              <path d="M12 3v18" stroke="white" strokeWidth="1.6" strokeLinecap="round"/>
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-semibold">AI Classroom Insight</h1>
            <p className="text-sm text-slate-500">Sign in — run live detection report</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <div className="text-sm text-slate-700">{user.displayName || user.email}</div>
              <button
                onClick={() => logout()}
                className="px-4 py-2 rounded-md bg-red-600 text-white shadow hover:scale-[1.02] transition transform"
              >
                Sign out
              </button>
            </>
          ) : (
            <button
              onClick={() => signInWithGoogle().catch((e) => alert(e.message))}
              className="px-4 py-2 rounded-md bg-sky-600 text-white shadow hover:scale-[1.02] transition transform"
            >
              Sign in with Google
            </button>
          )}
        </div>
      </header>

      <main className="p-6">
        {user ? <EmotionPage user={user} /> : <LoginPage />}
      </main>
    </div>
  );
}
