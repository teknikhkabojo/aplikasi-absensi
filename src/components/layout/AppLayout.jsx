import { useState, useEffect } from "react"
import { Outlet, Navigate } from "react-router-dom"
import { Loader2, LogOut, Clock } from "lucide-react"
import { useAuth } from "@/hooks/useAuth"
import { useAppSettings } from "@/hooks/useAppSettings"
import Sidebar from "./Sidebar"
import Header from "./Header"
import { ToastProvider } from "@/hooks/useToast"
import { Button } from "@/components/ui/button"

export default function AppLayout() {
  const { user, profile, loading, signOut } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0f1117]">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (profile?.disabled) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0f1117] p-4">
        <div className="text-center space-y-4 max-w-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/20">
            <Loader2 className="h-7 w-7 text-red-400" />
          </div>
          <h1 className="text-xl font-bold text-white">Akun Dinonaktifkan</h1>
          <p className="text-slate-400 text-sm">Silakan hubungi administrator.</p>
          <Button variant="outline" onClick={signOut} className="gap-2">
            <LogOut className="h-4 w-4" /> Kembali ke Login
          </Button>
        </div>
      </div>
    )
  }

  if (profile?.role === "pending") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0f1117] p-4">
        <div className="text-center space-y-4 max-w-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-yellow-500/20">
            <Clock className="h-7 w-7 text-yellow-400" />
          </div>
          <h1 className="text-xl font-bold text-white">Menunggu Konfirmasi</h1>
          <p className="text-slate-400 text-sm">
            Akun kamu sedang menunggu persetujuan administrator.
          </p>
          <Button variant="outline" onClick={signOut} className="gap-2">
            <LogOut className="h-4 w-4" /> Ganti Akun
          </Button>
        </div>
      </div>
    )
  }

  return (
    <ToastProvider>
      <div className="flex h-screen overflow-hidden">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="flex flex-1 flex-col lg:pl-64 min-w-0">
          <Header onMenuClick={() => setSidebarOpen(true)} />
          <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
            <Outlet />
          </main>
        </div>
      </div>
    </ToastProvider>
  )
}
