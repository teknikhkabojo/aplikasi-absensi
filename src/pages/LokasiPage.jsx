import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog"
import { useLokasi } from "@/hooks/useData"
import { Plus, MapPin, Edit } from "lucide-react"
import MapPicker from "@/components/MapPicker"

export default function LokasiPage() {
  const { data: lokasi, add, update } = useLokasi()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [gpsLoading, setGpsLoading] = useState(false)
  const [form, setForm] = useState({
    nama: "",
    lat: -6.123456,
    lng: 106.123456,
    radius: 300,
    isActive: true,
  })

  const openAdd = () => {
    setForm({ nama: "", lat: -6.123456, lng: 106.123456, radius: 300, isActive: true })
    setEditingId(null)
    setDialogOpen(true)
  }

  const openEdit = (l) => {
    setForm({ ...l })
    setEditingId(l.id)
    setDialogOpen(true)
  }

  const handleSave = () => {
    if (!form.nama.trim()) return alert("Nama lokasi wajib diisi")
    if (editingId) {
      update(editingId, form)
    } else {
      add(form)
    }
    setDialogOpen(false)
  }

  const handleGetCurrentLocation = () => {
    setGpsLoading(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm({ ...form, lat: pos.coords.latitude, lng: pos.coords.longitude })
        setGpsLoading(false)
      },
      () => {
        alert("Gagal mendapatkan lokasi. Pastikan GPS aktif.")
        setGpsLoading(false)
      },
      { enableHighAccuracy: true }
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Pengaturan Lokasi</h1>
          <p className="text-sm text-white/50">Atur lokasi kantor untuk validasi absensi</p>
        </div>
        <Button onClick={openAdd} className="gap-2">
          <Plus className="h-4 w-4" /> Tambah Lokasi
        </Button>
      </div>

      <Card className="bg-[#1a1d27] border-white/10">
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow className="border-white/10 hover:bg-white/5">
                <TableHead className="text-white/70">Nama</TableHead>
                <TableHead className="text-white/70">Latitude</TableHead>
                <TableHead className="text-white/70">Longitude</TableHead>
                <TableHead className="text-white/70">Radius</TableHead>
                <TableHead className="text-white/70">Status</TableHead>
                <TableHead className="text-white/70 text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {lokasi.map((l) => (
                <TableRow key={l.id} className="border-white/10 hover:bg-white/5">
                  <TableCell className="text-white">{l.nama}</TableCell>
                  <TableCell className="text-white font-mono text-xs">{l.lat.toFixed(6)}</TableCell>
                  <TableCell className="text-white font-mono text-xs">{l.lng.toFixed(6)}</TableCell>
                  <TableCell className="text-white">{l.radius}m</TableCell>
                  <TableCell>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${l.isActive ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"}`}>
                      {l.isActive ? "Aktif" : "Nonaktif"}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(l)}>
                      <Edit className="h-4 w-4 text-blue-400" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {lokasi.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-white/40 py-8">
                    Belum ada lokasi yang ditambahkan
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-blue-400" />
              {editingId ? "Edit Lokasi" : "Tambah Lokasi"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Nama Lokasi</Label>
              <Input
                value={form.nama}
                onChange={(e) => setForm({ ...form, nama: e.target.value })}
                placeholder="Contoh: Kantor Pusat"
                className="bg-white/5 border-white/10 text-white"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Pilih Lokasi di Peta</Label>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleGetCurrentLocation}
                  disabled={gpsLoading}
                  className="gap-1.5 text-xs h-7"
                >
                  <MapPin className="h-3 w-3" />
                  {gpsLoading ? "Mencari..." : "Lokasi Saya"}
                </Button>
              </div>
              <p className="text-xs text-white/40">Klik di peta untuk memilih lokasi, atau geser marker untuk fine-tune</p>
              <MapPicker
                lat={form.lat}
                lng={form.lng}
                radius={form.radius}
                onLocationSelect={(lat, lng) => setForm({ ...form, lat, lng })}
              />
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs text-white/50">Latitude</Label>
                  <Input
                    type="number"
                    step="any"
                    value={form.lat}
                    onChange={(e) => setForm({ ...form, lat: Number(e.target.value) })}
                    className="bg-white/5 border-white/10 text-white font-mono text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-white/50">Longitude</Label>
                  <Input
                    type="number"
                    step="any"
                    value={form.lng}
                    onChange={(e) => setForm({ ...form, lng: Number(e.target.value) })}
                    className="bg-white/5 border-white/10 text-white font-mono text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Radius Validasi (meter)</Label>
              <div className="flex items-center gap-3">
                <Input
                  type="range"
                  min="50"
                  max="2000"
                  step="50"
                  value={form.radius}
                  onChange={(e) => setForm({ ...form, radius: Number(e.target.value) })}
                  className="flex-1 accent-blue-500"
                />
                <Input
                  type="number"
                  min="50"
                  max="5000"
                  value={form.radius}
                  onChange={(e) => setForm({ ...form, radius: Number(e.target.value) })}
                  className="w-24 bg-white/5 border-white/10 text-white text-center font-mono"
                />
              </div>
              <p className="text-xs text-white/40">Karyawan harus berada dalam radius ini saat absen</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Batal</Button>
            <Button onClick={handleSave} className="gap-2">
              <MapPin className="h-4 w-4" />
              Simpan Lokasi
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
