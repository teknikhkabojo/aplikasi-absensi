import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useKaryawan, useShiftSchedule } from "@/hooks/useData"
import { getCurrentShift } from "@/lib/attendanceRules"
import { Plus, Edit, Trash2, Search } from "lucide-react"

const defaultForm = {
  nik: "", nama: "", email: "", noHp: "", jabatan: "", departemen: "",
  shiftType: "rotating", gajiPokok: 0, tunjangan: 0, potongan: 0, status: "active",
}

export default function KaryawanPage() {
  const { data: karyawan, add, update, remove } = useKaryawan()
  const { data: shiftSchedules } = useShiftSchedule()
  const [search, setSearch] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(defaultForm)
  const today = new Date().toISOString().split("T")[0]
  const rotationConfig = JSON.parse(localStorage.getItem("rotationConfig") || "{}")

  const filtered = karyawan.filter((k) =>
    k.nama.toLowerCase().includes(search.toLowerCase()) ||
    k.nik.toLowerCase().includes(search.toLowerCase()) ||
    k.jabatan.toLowerCase().includes(search.toLowerCase())
  )

  const openAdd = () => {
    setForm(defaultForm)
    setEditingId(null)
    setDialogOpen(true)
  }

  const openEdit = (k) => {
    setForm({ ...k })
    setEditingId(k.id)
    setDialogOpen(true)
  }

  const handleSave = () => {
    if (editingId) {
      update(editingId, form)
    } else {
      add(form)
    }
    setDialogOpen(false)
  }

  const handleDelete = (id) => {
    if (confirm("Yakin ingin menghapus karyawan ini?")) {
      remove(id)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Data Karyawan</h1>
          <p className="text-sm text-white/50">Kelola data karyawan</p>
        </div>
        <Button onClick={openAdd} className="gap-2">
          <Plus className="h-4 w-4" /> Tambah
        </Button>
      </div>

      <Card className="bg-[#1a1d27] border-white/10">
        <CardContent className="pt-6">
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
              <Input placeholder="Cari karyawan..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 bg-white/5 border-white/10 text-white" />
            </div>
          </div>
          <div className="rounded-lg border border-white/10 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="border-white/10 hover:bg-white/5">
                  <TableHead className="text-white/70">No</TableHead>
                  <TableHead className="text-white/70">NIK</TableHead>
                  <TableHead className="text-white/70">Nama</TableHead>
                  <TableHead className="text-white/70">Jabatan</TableHead>
                  <TableHead className="text-white/70">Tipe Shift</TableHead>
                  <TableHead className="text-white/70">Shift Hari Ini</TableHead>
                  <TableHead className="text-white/70">Status</TableHead>
                  <TableHead className="text-white/70 text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((k, i) => {
                  const currentShift = getCurrentShift(k, today, shiftSchedules, rotationConfig)
                  return (
                    <TableRow key={k.id} className="border-white/10 hover:bg-white/5">
                      <TableCell className="text-white">{i + 1}</TableCell>
                      <TableCell className="text-white">{k.nik}</TableCell>
                      <TableCell className="text-white">{k.nama}</TableCell>
                      <TableCell className="text-white">{k.jabatan}</TableCell>
                      <TableCell>
                        <Badge variant={k.shiftType === "tetap_pagi" ? "info" : "secondary"}>
                          {k.shiftType === "tetap_pagi" ? "Tetap Pagi" : "Rotasi"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={currentShift === "1" ? "success" : "warning"}>
                          {currentShift === "1" ? "Pagi (08-16)" : "Malam (20-04)"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={k.status === "active" ? "success" : "destructive"}>
                          {k.status === "active" ? "Aktif" : "Nonaktif"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" onClick={() => openEdit(k)}>
                          <Edit className="h-4 w-4 text-blue-400" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(k.id)}>
                          <Trash2 className="h-4 w-4 text-red-400" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Karyawan" : "Tambah Karyawan"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>NIK</Label>
                <Input value={form.nik} onChange={(e) => setForm({ ...form, nik: e.target.value })} className="bg-white/5 border-white/10 text-white" />
              </div>
              <div className="space-y-2">
                <Label>Nama</Label>
                <Input value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} className="bg-white/5 border-white/10 text-white" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Email</Label>
                <Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="bg-white/5 border-white/10 text-white" />
              </div>
              <div className="space-y-2">
                <Label>No. HP</Label>
                <Input value={form.noHp} onChange={(e) => setForm({ ...form, noHp: e.target.value })} className="bg-white/5 border-white/10 text-white" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Jabatan</Label>
                <Input value={form.jabatan} onChange={(e) => setForm({ ...form, jabatan: e.target.value })} className="bg-white/5 border-white/10 text-white" />
              </div>
              <div className="space-y-2">
                <Label>Departemen</Label>
                <Input value={form.departemen} onChange={(e) => setForm({ ...form, departemen: e.target.value })} className="bg-white/5 border-white/10 text-white" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Tipe Shift</Label>
              <Select value={form.shiftType} onValueChange={(v) => setForm({ ...form, shiftType: v })}>
                <SelectTrigger className="bg-white/5 border-white/10 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="rotating">Rotasi (Bergantian Mingguan)</SelectItem>
                  <SelectItem value="tetap_pagi">Tetap Pagi (Office/OB/Kebersihan)</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-white/40">
                {form.shiftType === "rotating"
                  ? "Karyawan akan bergantian shift tiap minggu sesuai jadwal rotasi"
                  : "Karyawan selalu masuk Shift 1 (08:00-16:00)"}
              </p>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Gaji Pokok</Label>
                <Input type="number" value={form.gajiPokok} onChange={(e) => setForm({ ...form, gajiPokok: Number(e.target.value) })} className="bg-white/5 border-white/10 text-white" />
              </div>
              <div className="space-y-2">
                <Label>Tunjangan</Label>
                <Input type="number" value={form.tunjangan} onChange={(e) => setForm({ ...form, tunjangan: Number(e.target.value) })} className="bg-white/5 border-white/10 text-white" />
              </div>
              <div className="space-y-2">
                <Label>Potongan</Label>
                <Input type="number" value={form.potongan} onChange={(e) => setForm({ ...form, potongan: Number(e.target.value) })} className="bg-white/5 border-white/10 text-white" />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Batal</Button>
            <Button onClick={handleSave}>Simpan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
