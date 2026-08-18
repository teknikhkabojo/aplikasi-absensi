import { NavLink, useLocation } from "react-router-dom"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  ClipboardCheck,
  Users,
  Clock,
  Wallet,
  FileBarChart,
  Settings,
  CalendarClock,
  X,
  UserCheck,
} from "lucide-react"
import { useAuth } from "@/hooks/useAuth"
import { useAppSettings } from "@/hooks/useAppSettings"

const allNavItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/absensi", label: "Absensi", icon: ClipboardCheck },
  { to: "/lembur", label: "Lembur", icon: Clock },
  { to: "/ijin", label: "Ijin / Sakit", icon: CalendarClock },
  { to: "/laporan", label: "Laporan", icon: FileBarChart },
]

const adminNavItems = [
  { to: "/master/karyawan", label: "Data Karyawan", icon: Users },
  { to: "/master/users", label: "Kelola User", icon: UserCheck },
  { to: "/master/shift", label: "Pengaturan Shift", icon: Settings },
  { to: "/master/lokasi", label: "Pengaturan Lokasi", icon: Settings },
  { to: "/gaji", label: "Input Gaji", icon: Wallet },
  { to: "/gaji/slip", label: "Cetak Slip Gaji", icon: FileBarChart },
]

const supervisorNavItems = [
  { to: "/lembur/approval", label: "Approval Lembur", icon: UserCheck },
  { to: "/ijin/approval", label: "Approval Ijin", icon: UserCheck },
]

export default function Sidebar({ open, onClose }) {
  const location = useLocation()
  const { profile, signOut, isAdmin, isSupervisor, isKeuangan } = useAuth()
  const { appName } = useAppSettings()

  const navItems = [...allNavItems]
  if (isAdmin || isKeuangan) navItems.push(...adminNavItems)
  if (isAdmin || isSupervisor) navItems.push(...supervisorNavItems)

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[#0f1117] text-white transition-transform duration-300",
          open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-6 gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-500">
              <ClipboardCheck className="h-4 w-4 text-white" />
            </div>
            <span className="text-sm font-semibold tracking-tight truncate">{appName}</span>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-white/60 hover:bg-white/10 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = location.pathname === item.to || location.pathname.startsWith(item.to + "/")
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
                  isActive
                    ? "bg-white/10 text-white"
                    : "text-white/60 hover:bg-white/5 hover:text-white"
                )}
              >
                <Icon className="h-4.5 w-4.5 shrink-0" />
                {item.label}
              </NavLink>
            )
          })}
        </nav>

        <div className="border-t border-white/10 p-3 space-y-2">
          <div className="px-3 py-1.5">
            <p className="text-xs font-medium text-white truncate">{profile?.displayName || profile?.email}</p>
            <p className="text-[10px] text-white/40 capitalize">{profile?.role || "-"}</p>
          </div>
          <button
            onClick={signOut}
            className="w-full rounded-lg px-3 py-2 text-left text-xs font-medium text-white/60 hover:bg-white/5 transition-colors"
          >
            Keluar
          </button>
        </div>
      </aside>
    </>
  )
}
