import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAppSettings } from "@/hooks/useAppSettings"

export default function SettingsDialog({ open, onClose }) {
  const { appName, companyName, companySubtitle, updateSettings } = useAppSettings()
  const [form, setForm] = useState({ appName, companyName, companySubtitle })

  const handleSave = () => {
    updateSettings(form)
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Pengaturan Aplikasi</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="appName">Nama Aplikasi</Label>
            <Input
              id="appName"
              value={form.appName}
              onChange={(e) => setForm({ ...form, appName: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="companyName">Nama Perusahaan</Label>
            <Input
              id="companyName"
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="companySubtitle">Subtitle</Label>
            <Input
              id="companySubtitle"
              value={form.companySubtitle}
              onChange={(e) => setForm({ ...form, companySubtitle: e.target.value })}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Batal</Button>
          <Button onClick={handleSave}>Simpan</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
