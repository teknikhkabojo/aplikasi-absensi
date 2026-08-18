import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/hooks/useAuth"
import { auth } from "@/firebase"
import { reauthenticateWithCredential, EmailAuthProvider, updatePassword } from "firebase/auth"
import { User, Lock, CheckCircle, XCircle, Loader2, Shield, Mail } from "lucide-react"

export default function ProfilePage() {
  const { profile } = useAuth()
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState(null)
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)

  const handleChangePassword = async (e) => {
    e.preventDefault()
    setMessage(null)

    if (newPassword.length < 6) {
      setMessage({ type: "error", text: "Password baru minimal 6 karakter" })
      return
    }
    if (newPassword !== confirmPassword) {
      setMessage({ type: "error", text: "Konfirmasi password tidak cocok" })
      return
    }
    if (newPassword === currentPassword) {
      setMessage({ type: "error", text: "Password baru harus berbeda dari password lama" })
      return
    }

    setLoading(true)
    try {
      const user = auth.currentUser
      if (!user) {
        setMessage({ type: "error", text: "Tidak ada user yang login" })
        setLoading(false)
        return
      }

      const credential = EmailAuthProvider.credential(user.email, currentPassword)
      await reauthenticateWithCredential(user, credential)
      await updatePassword(user, newPassword)

      setMessage({ type: "success", text: "Password berhasil diubah!" })
      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")
    } catch (err) {
      if (err.code === "auth/wrong-password" || err.code === "auth/invalid-credential") {
        setMessage({ type: "error", text: "Password saat ini salah" })
      } else if (err.code === "auth/weak-password") {
        setMessage({ type: "error", text: "Password baru terlalu lemah (minimal 6 karakter)" })
      } else if (err.code === "auth/requires-recent-login") {
        setMessage({ type: "error", text: "Sesi sudah lama. Silahkan login ulang, lalu coba lagi." })
      } else {
        setMessage({ type: "error", text: "Gagal: " + err.message })
      }
    } finally {
      setLoading(false)
    }
  }

  const roleLabel = (role) => {
    switch (role) {
      case "admin": return { text: "Admin", variant: "destructive" }
      case "keuangan": return { text: "Keuangan", variant: "info" }
      case "supervisor": return { text: "Supervisor", variant: "warning" }
      case "karyawan": return { text: "Karyawan", variant: "secondary" }
      default: return { text: role, variant: "secondary" }
    }
  }

  const roleInfo = roleLabel(profile?.role)

  return (
    <div className="space-y-6 max-w-lg mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-white">Profile Saya</h1>
        <p className="text-sm text-white/50">Lihat profil dan ganti password</p>
      </div>

      {/* Info Profile */}
      <Card className="bg-[#1a1d27] border-white/10">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <User className="h-5 w-5 text-blue-400" />
            Informasi Akun
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4 p-4 rounded-lg bg-white/5">
            <div className="h-16 w-16 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-xl font-bold">
              {(profile?.displayName || profile?.email || "U").charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-white font-semibold text-lg">{profile?.displayName || "-"}</p>
              <p className="text-white/50 text-sm">{profile?.email}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 rounded-lg bg-white/5">
              <div className="flex items-center gap-2 mb-1">
                <Mail className="h-4 w-4 text-white/40" />
                <span className="text-xs text-white/40">Email</span>
              </div>
              <p className="text-white text-sm">{profile?.email}</p>
            </div>
            <div className="p-3 rounded-lg bg-white/5">
              <div className="flex items-center gap-2 mb-1">
                <Shield className="h-4 w-4 text-white/40" />
                <span className="text-xs text-white/40">Role</span>
              </div>
              <Badge variant={roleInfo.variant}>{roleInfo.text}</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Ganti Password */}
      <Card className="bg-[#1a1d27] border-white/10">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Lock className="h-5 w-5 text-blue-400" />
            Ganti Password
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div className="space-y-2">
              <Label className="text-white/70">Password Saat Ini</Label>
              <div className="relative">
                <Input
                  type={showCurrent ? "text" : "password"}
                  placeholder="Masukkan password saat ini"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  className="bg-white/5 border-white/10 text-white pr-16"
                />
                <button type="button" onClick={() => setShowCurrent(!showCurrent)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-white/40 hover:text-white/60">
                  {showCurrent ? "Sembunyikan" : "Tampilkan"}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-white/70">Password Baru</Label>
              <div className="relative">
                <Input
                  type={showNew ? "text" : "password"}
                  placeholder="Minimal 6 karakter"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  className="bg-white/5 border-white/10 text-white pr-16"
                />
                <button type="button" onClick={() => setShowNew(!showNew)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-white/40 hover:text-white/60">
                  {showNew ? "Sembunyikan" : "Tampilkan"}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-white/70">Konfirmasi Password Baru</Label>
              <Input
                type={showNew ? "text" : "password"}
                placeholder="Ulangi password baru"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="bg-white/5 border-white/10 text-white"
              />
            </div>

            {message && (
              <div className={`flex items-center gap-2 p-3 rounded-lg ${
                message.type === "success" ? "bg-green-500/10 text-green-400" : "bg-red-500/10 text-red-400"
              }`}>
                {message.type === "success" ? <CheckCircle className="h-4 w-4 shrink-0" /> : <XCircle className="h-4 w-4 shrink-0" />}
                <span className="text-sm">{message.text}</span>
              </div>
            )}

            <Button type="submit" disabled={loading || !currentPassword || !newPassword || !confirmPassword} className="w-full">
              {loading ? <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Menyimpan...</> : "Simpan Password Baru"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
