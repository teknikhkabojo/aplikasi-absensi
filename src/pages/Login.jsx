import { useEffect, useState } from "react"
import { Navigate } from "react-router-dom"
import { signInWithEmailAndPassword, sendPasswordResetEmail } from "firebase/auth"
import { auth, hasFirebaseConfig } from "@/firebase"
import { Loader2 } from "lucide-react"
import { useAuth } from "@/hooks/useAuth"
import { useAppSettings } from "@/hooks/useAppSettings"

export default function Login() {
  const { user, loading: authLoading } = useAuth()
  const { appName } = useAppSettings()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [resetSent, setResetSent] = useState(false)

  useEffect(() => {
    const s = document.createElement("style")
    s.textContent = "body,html,#root{background:#0f1117!important;background-color:#0f1117!important}"
    document.head.appendChild(s)
    return () => s.remove()
  }, [])

  if (authLoading) {
    return (
      <div style={{ display: "flex", minHeight: "100vh", alignItems: "center", justifyContent: "center", background: "#0f1117" }}>
        <Loader2 style={{ width: "2rem", height: "2rem", color: "#3b82f6" }} />
      </div>
    )
  }
  if (user) return <Navigate to="/dashboard" replace />

  if (!hasFirebaseConfig) {
    return (
      <div style={{ display: "flex", minHeight: "100vh", alignItems: "center", justifyContent: "center", background: "#0f1117" }}>
        <div style={{ textAlign: "center", color: "#f87171", padding: "2rem" }}>
          <h2>Firebase belum dikonfigurasi</h2>
          <p style={{ color: "#94a3b8", marginTop: "0.5rem" }}>Silahkan set VITE_FIREBASE_* di file .env</p>
        </div>
      </div>
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")
    setLoading(true)
    try {
      await signInWithEmailAndPassword(auth, email, password)
    } catch (err) {
      if (["auth/user-not-found", "auth/wrong-password", "auth/invalid-credential", "auth/invalid-email"].includes(err.code)) {
        setError("Email atau password salah")
      } else if (err.code === "auth/too-many-requests") {
        setError("Terlalu banyak percobaan. Coba lagi nanti.")
      } else if (err.code === "auth/user-disabled") {
        setError("Akun ini telah dinonaktifkan.")
      } else {
        setError(err.message)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleForgotPassword = async () => {
    if (!email) { setError("Masukkan email dulu"); return }
    setError("")
    try {
      await sendPasswordResetEmail(auth, email)
      setResetSent(true)
    } catch (err) {
      setError(err.code === "auth/user-not-found" ? "Email tidak terdaftar" : err.message)
    }
  }

  return (
    <div style={{ position: "relative", display: "flex", minHeight: "100vh", alignItems: "center", justifyContent: "center", overflow: "hidden", background: "#0f1117", padding: "1rem" }}>
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <div style={{ position: "absolute", top: "-12rem", right: "-12rem", width: "500px", height: "500px", borderRadius: "50%", background: "rgba(59,130,246,0.08)", filter: "blur(64px)" }} />
        <div style={{ position: "absolute", bottom: "-12rem", left: "-12rem", width: "500px", height: "500px", borderRadius: "50%", background: "rgba(59,130,246,0.08)", filter: "blur(64px)" }} />
      </div>
      <div style={{ background: "#0f1117", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px", padding: "2rem", width: "100%", maxWidth: "400px", boxShadow: "0 25px 50px -12px rgba(0,0,0,0.5)", position: "relative" }}>
        <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: "0.75rem" }}>
            <div style={{ width: "3.5rem", height: "3.5rem", borderRadius: "1rem", background: "linear-gradient(to bottom right, #3b82f6, #2563eb)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 10px 15px -3px rgba(59,130,246,0.3)" }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
            </div>
          </div>
          <h1 style={{ color: "#fff", fontSize: "1.25rem", fontWeight: "bold", margin: 0 }}>{appName}</h1>
          <p style={{ color: "#94a3b8", fontSize: "0.875rem", margin: "0.25rem 0 0" }}>Sistem Manajemen Absensi Karyawan</p>
        </div>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label htmlFor="email" style={{ color: "#cbd5e1", fontSize: "0.875rem", fontWeight: 500, marginBottom: "0.25rem", display: "block" }}>Email</label>
            <input
              id="email"
              type="email"
              placeholder="Masukkan email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
              autoComplete="email"
              style={{ width: "100%", padding: "0.625rem 0.75rem", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.05)", color: "#fff", fontSize: "0.875rem", outline: "none", boxSizing: "border-box" }}
            />
          </div>
          <div>
            <label htmlFor="password" style={{ color: "#cbd5e1", fontSize: "0.875rem", fontWeight: 500, marginBottom: "0.25rem", display: "block" }}>Password</label>
            <div style={{ position: "relative" }}>
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Masukkan password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                style={{ width: "100%", padding: "0.625rem 0.75rem", paddingRight: "2.5rem", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.05)", color: "#fff", fontSize: "0.875rem", outline: "none", boxSizing: "border-box" }}
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: "absolute", right: "0.75rem", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "#64748b", cursor: "pointer", padding: 0 }}>
                {showPassword ? "Sembunyikan" : "Tampilkan"}
              </button>
            </div>
          </div>
          {resetSent && <p style={{ color: "#22c55e", fontSize: "0.875rem", margin: 0 }}>Email reset password terkirim. Cek inbox Anda.</p>}
          {error && !resetSent && <p style={{ color: "#f87171", fontSize: "0.875rem", fontWeight: 500, margin: 0 }}>{error}</p>}
          <button type="submit" disabled={loading} style={{ width: "100%", padding: "0.625rem", borderRadius: "8px", border: "none", background: "linear-gradient(to right, #3b82f6, #2563eb)", color: "#fff", fontSize: "0.875rem", fontWeight: 500, cursor: "pointer" }}>
            {loading ? "Memproses..." : "Masuk"}
          </button>
          {!resetSent && (
            <div style={{ textAlign: "center" }}>
              <button type="button" onClick={handleForgotPassword} style={{ background: "none", border: "none", color: "#64748b", fontSize: "0.75rem", cursor: "pointer", padding: 0, textDecoration: "underline" }}>
                Lupa password?
              </button>
            </div>
          )}
        </form>
      </div>
      <p style={{ position: "absolute", bottom: "1rem", fontSize: "0.75rem", color: "#475569" }}>&copy; 2026 {appName}</p>
    </div>
  )
}
