import { useState } from "react"
import { Menu, LogOut, User, Settings, UserCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useAuth } from "@/hooks/useAuth"
import { useAppSettings } from "@/hooks/useAppSettings"
import { useNavigate } from "react-router-dom"
import SettingsDialog from "@/components/settings/SettingsDialog"

export default function Header({ onMenuClick }) {
  const { profile, signOut, isAdmin } = useAuth()
  const { companyName, companySubtitle } = useAppSettings()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const navigate = useNavigate()

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-[#0f1117]/80 backdrop-blur-sm px-4 sm:px-6">
        <Button variant="ghost" size="icon" className="lg:hidden text-white" onClick={onMenuClick}>
          <Menu className="h-5 w-5" />
        </Button>

        <div className="flex items-center gap-3 flex-1 justify-center">
          <div className="text-center leading-tight">
            <div className="text-sm font-semibold tracking-tight text-white">{companyName}</div>
            {companySubtitle && (
              <div className="text-[10px] text-white/50">{companySubtitle}</div>
            )}
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="gap-2 rounded-full px-3 text-white hover:bg-white/10">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-500/20 text-blue-400">
                <User className="h-3.5 w-3.5" />
              </div>
              <span className="hidden sm:inline-block text-sm font-medium">{profile?.displayName || profile?.email || "User"}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuLabel>
              <div className="text-xs text-muted-foreground capitalize">{profile?.role || "-"}</div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="gap-2 cursor-pointer" onClick={() => navigate("/profile")}>
              <UserCircle className="h-4 w-4" />
              Profile
            </DropdownMenuItem>
            {isAdmin && (
              <DropdownMenuItem className="gap-2 cursor-pointer" onClick={() => setSettingsOpen(true)}>
                <Settings className="h-4 w-4" />
                Pengaturan
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem className="gap-2 cursor-pointer" onClick={signOut}>
              <LogOut className="h-4 w-4" />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>

      <SettingsDialog open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </>
  )
}
