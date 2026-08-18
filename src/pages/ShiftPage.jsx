import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useKaryawan, useShiftSchedule, useRotationConfig, usePotonganConfig } from "@/hooks/useData"
import { getCurrentShift, getShiftLabel, SHIFTS } from "@/lib/attendanceRules"
import { Calendar, Settings, DollarSign, RotateCcw, Users } from "lucide-react"

const DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"]

function getWeekDates(refDate) {
  const d = new Date(refDate)
  const day = d.getDay()
  const monday = new Date(d)
  monday.setDate(d.getDate() - ((day + 6) % 7))
  const dates = []
  for (let i = 0; i < 7; i++) {
    const dt = new Date(monday)
    dt.setDate(monday.getDate() + i)
    dates.push(dt.toISOString().split("T")[0])
  }
  return dates
}

export default function ShiftPage() {
  const { data: karyawan } = useKaryawan()
  const { data: shiftSchedules, add: addSchedule, update: updateSchedule, remove: removeSchedule } = useShiftSchedule()
  const { data: rotationConfig, update: updateRotationConfig } = useRotationConfig()
  const { data: potonganConfig, update: updatePotonganConfig } = usePotonganConfig()

  const [refDate, setRefDate] = useState(rotationConfig?.rotationRefDate || new Date().toISOString().split("T")[0])
  const [refShift, setRefShift] = useState(rotationConfig?.rotationRefShift || "1")
  const [overrideDialog, setOverrideDialog] = useState(null)
  const [overrideShift, setOverrideShift] = useState("1")

  const weekDates = getWeekDates(refDate)
  const rotatingKaryawan = karyawan.filter((k) => k.shiftType === "rotating" && k.status === "active")

  const handleSaveRotation = () => {
    updateRotationConfig({ rotationRefDate: refDate, rotationRefShift: refShift })
  }

  const handleSwitchGlobal = () => {
    if (confirm("Ganti semua karyawan rotasi ke shift yang berlawanan?")) {
      const newShift = refShift === "1" ? "2" : "1"
      setRefShift(newShift)
      updateRotationConfig({ rotationRefDate: refDate, rotationRefShift: newShift })
    }
  }

  const handleSetOverride = (karyawanId, date) => {
    const existing = shiftSchedules.find((s) => s.karyawanId === karyawanId && s.date === date)
    if (existing) {
      updateSchedule(existing.id, { shift: overrideShift })
    } else {
      addSchedule({ karyawanId, date, shift: overrideShift, isOverride: true })
    }
    setOverrideDialog(null)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Pengaturan Shift</h1>
        <p className="text-sm text-white/50">Kelola jadwal shift dan rotasi karyawan</p>
      </div>

      <Tabs defaultValue="calendar">
        <TabsList className="bg-[#1a1d27] border border-white/10">
          <TabsTrigger value="calendar" className="gap-2">
            <Calendar className="h-4 w-4" /> Kalender Shift
          </TabsTrigger>
          <TabsTrigger value="rotation" className="gap-2">
            <RotateCcw className="h-4 w-4" /> Setting Rotasi
          </TabsTrigger>
          <TabsTrigger value="potongan" className="gap-2">
            <DollarSign className="h-4 w-4" /> Setting Potongan
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Kalender Shift */}
        <TabsContent value="calendar" className="space-y-4">
          <Card className="bg-[#1a1d27] border-white/10">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Calendar className="h-5 w-5 text-blue-400" />
                Jadwal Shift Mingguan
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-white/10 overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-white/10 hover:bg-white/5">
                      <TableHead className="text-white/70 min-w-[120px]">Karyawan</TableHead>
                      {weekDates.map((date, i) => {
                        const d = new Date(date)
                        const isToday = date === new Date().toISOString().split("T")[0]
                        return (
                          <TableHead key={date} className={`text-white/70 text-center min-w-[100px] ${isToday ? "bg-blue-500/10" : ""}`}>
                            <div className="text-xs">{DAYS[d.getDay()]}</div>
                            <div className={`font-bold ${isToday ? "text-blue-400" : ""}`}>{date.slice(8)}</div>
                            <div className="text-xs opacity-60">{date.slice(5, 7)}</div>
                          </TableHead>
                        )
                      })}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rotatingKaryawan.map((k) => (
                      <TableRow key={k.id} className="border-white/10 hover:bg-white/5">
                        <TableCell className="text-white font-medium">{k.nama}</TableCell>
                        {weekDates.map((date) => {
                          const override = shiftSchedules.find((s) => s.karyawanId === k.id && s.date === date)
                          const shift = override ? override.shift : getCurrentShift(k, date, shiftSchedules, rotationConfig)
                          const isToday = date === new Date().toISOString().split("T")[0]
                          return (
                            <TableCell key={date} className={`text-center ${isToday ? "bg-blue-500/10" : ""}`}>
                              <button
                                onClick={() => {
                                  setOverrideDialog({ karyawanId: k.id, date, nama: k.nama })
                                  setOverrideShift(override ? override.shift : shift)
                                }}
                                className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition-colors hover:opacity-80 ${
                                  override
                                    ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                                    : shift === "1"
                                    ? "bg-green-500/20 text-green-300"
                                    : "bg-orange-500/20 text-orange-300"
                                }`}
                              >
                                {shift === "1" ? "Pagi" : "Malam"}
                                {override && <span className="text-[10px]">*</span>}
                              </button>
                            </TableCell>
                          )
                        })}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <p className="text-xs text-white/40 mt-3">
                * Tanda bintang = jadwal override. Klik untuk mengubah shift per hari.
                Shift default ditentukan oleh pengaturan rotasi global di tab "Setting Rotasi".
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 2: Setting Rotasi Global */}
        <TabsContent value="rotation" className="space-y-4">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Shift Info */}
            <Card className="bg-[#1a1d27] border-white/10">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Settings className="h-5 w-5 text-blue-400" />
                  Info Shift
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {Object.entries(SHIFTS).map(([key, shift]) => (
                  <div key={key} className="p-3 rounded-lg bg-white/5">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant={key === "1" ? "success" : "warning"}>
                        Shift {key} ({key === "1" ? "Pagi" : "Malam"})
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div><span className="text-white/50">Masuk:</span> <span className="text-white">{shift.masuk}</span></div>
                      <div><span className="text-white/50">Pulang:</span> <span className="text-white">{shift.pulang}</span></div>
                      <div><span className="text-white/50">Istirahat:</span> <span className="text-white">{shift.istirahatMulai}-{shift.istirahatSelesai}</span></div>
                      <div><span className="text-white/50">Toleransi:</span> <span className="text-white">{shift.toleransiMenit} menit</span></div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Rotation Config */}
            <Card className="bg-[#1a1d27] border-white/10">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <RotateCcw className="h-5 w-5 text-blue-400" />
                  Pengaturan Rotasi Global
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-3 rounded-lg bg-white/5">
                  <p className="text-sm text-white/70 mb-2">
                    Sistem rotasi bergantian mingguan tanpa reset bulanan. Minggu berikutnya secara otomatis berganti shift.
                  </p>
                  <p className="text-sm text-white/70">
                    Admin dapat melakukan "switch global" untuk membalik semua shift karyawan rotasi secara sekaligus.
                  </p>
                </div>
                <div className="space-y-2">
                  <Label>Tanggal Referensi</Label>
                  <Input
                    type="date"
                    value={refDate}
                    onChange={(e) => setRefDate(e.target.value)}
                    className="bg-white/5 border-white/10 text-white"
                  />
                  <p className="text-xs text-white/40">Tanggal referensi untuk menghitung minggu ke-0 rotasi</p>
                </div>
                <div className="space-y-2">
                  <Label>Shift di Tanggal Referensi</Label>
                  <Select value={refShift} onValueChange={setRefShift}>
                    <SelectTrigger className="bg-white/5 border-white/10 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">Shift 1 (Pagi)</SelectItem>
                      <SelectItem value="2">Shift 2 (Malam)</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-white/40">Shift yang berlaku pada tanggal referensi untuk minggu ke-0</p>
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleSaveRotation} className="flex-1">Simpan Pengaturan</Button>
                  <Button onClick={handleSwitchGlobal} variant="outline" className="gap-2">
                    <RotateCcw className="h-4 w-4" /> Switch Global
                  </Button>
                </div>

                {/* Preview */}
                <div className="p-3 rounded-lg bg-white/5">
                  <p className="text-xs text-white/50 mb-2">Preview (2 minggu ke depan):</p>
                  <div className="grid grid-cols-7 gap-1 text-center text-xs">
                    {["Min", "Sn", "Sl", "Rb", "Km", "Jm", "Sb"].map((d) => (
                      <div key={d} className="text-white/50 font-medium">{d}</div>
                    ))}
                    {getWeekDates(refDate).map((date) => {
                      const shift = refShift === "1" ? "1" : "2"
                      return (
                        <div key={date} className={`p-1 rounded ${shift === "1" ? "bg-green-500/20 text-green-300" : "bg-orange-500/20 text-orange-300"}`}>
                          <div>{date.slice(8)}</div>
                          <div>{shift === "1" ? "P" : "M"}</div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Tetap Pagi Karyawan */}
          <Card className="bg-[#1a1d27] border-white/10">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-400" />
                Karyawan Tetap Pagi (Tidak dirotasi)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-white/10">
                <Table>
                  <TableHeader>
                    <TableRow className="border-white/10 hover:bg-white/5">
                      <TableHead className="text-white/70">NIK</TableHead>
                      <TableHead className="text-white/70">Nama</TableHead>
                      <TableHead className="text-white/70">Jabatan</TableHead>
                      <TableHead className="text-white/70">Departemen</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {karyawan.filter((k) => k.shiftType === "tetap_pagi" && k.status === "active").map((k) => (
                      <TableRow key={k.id} className="border-white/10 hover:bg-white/5">
                        <TableCell className="text-white">{k.nik}</TableCell>
                        <TableCell className="text-white">{k.nama}</TableCell>
                        <TableCell className="text-white">{k.jabatan}</TableCell>
                        <TableCell className="text-white">{k.departemen}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 3: Setting Potongan */}
        <TabsContent value="potongan" className="space-y-4">
          <Card className="bg-[#1a1d27] border-white/10">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-blue-400" />
                Pengaturan Potongan Gaji
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="p-3 rounded-lg bg-white/5">
                <p className="text-sm text-white/70">
                  Pengaturan potongan gaji untuk keterlambatan dan alpha. Kebijakan ini berlaku untuk semua karyawan yang memiliki jam kerja tetap (tetap_pagi).
                  Karyawan dengan shift rotasi menggunakan aturan toleransi dari jadwal shift masing-masing.
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white font-medium">Aktifkan Potongan Keterlambatan</p>
                    <p className="text-xs text-white/50">Potong gaji jika karyawan terlambat</p>
                  </div>
                  <Switch
                    checked={potonganConfig?.potonganTerlambat?.enabled || false}
                    onCheckedChange={(v) => updatePotonganConfig({
                      potonganTerlambat: { ...potonganConfig?.potonganTerlambat, enabled: v }
                    })}
                  />
                </div>
                {potonganConfig?.potonganTerlambat?.enabled && (
                  <div className="grid grid-cols-2 gap-4 pl-4 border-l-2 border-blue-500/30">
                    <div className="space-y-2">
                      <Label>Potongan per Menit Terlambat</Label>
                      <Input
                        type="number"
                        value={potonganConfig?.potonganTerlambat?.perMenit || 0}
                        onChange={(e) => updatePotonganConfig({
                          potonganTerlambat: { ...potonganConfig?.potonganTerlambat, perMenit: Number(e.target.value) }
                        })}
                        className="bg-white/5 border-white/10 text-white"
                      />
                      <p className="text-xs text-white/40">Rupiah per menit keterlambatan</p>
                    </div>
                    <div className="space-y-2">
                      <Label>Maksimal Potongan</Label>
                      <Input
                        type="number"
                        value={potonganConfig?.potonganTerlambat?.maksimal || 0}
                        onChange={(e) => updatePotonganConfig({
                          potonganTerlambat: { ...potonganConfig?.potonganTerlambat, maksimal: Number(e.target.value) }
                        })}
                        className="bg-white/5 border-white/10 text-white"
                      />
                      <p className="text-xs text-white/40">Batas maksimal potongan keterlambatan per hari</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white font-medium">Aktifkan Potongan Alpha</p>
                    <p className="text-xs text-white/50">Potong gaji jika karyawan tidak hadir tanpa keterangan</p>
                  </div>
                  <Switch
                    checked={potonganConfig?.potonganAlpha?.enabled || false}
                    onCheckedChange={(v) => updatePotonganConfig({
                      potonganAlpha: { ...potonganConfig?.potonganAlpha, enabled: v }
                    })}
                  />
                </div>
                {potonganConfig?.potonganAlpha?.enabled && (
                  <div className="pl-4 border-l-2 border-blue-500/30">
                    <div className="space-y-2">
                      <Label>Potongan per Hari Alpha</Label>
                      <Input
                        type="number"
                        value={potonganConfig?.potonganAlpha?.perHari || 0}
                        onChange={(e) => updatePotonganConfig({
                          potonganAlpha: { ...potonganConfig?.potonganAlpha, perHari: Number(e.target.value) }
                        })}
                        className="bg-white/5 border-white/10 text-white"
                      />
                      <p className="text-xs text-white/40">Rupiah per hari ketidakhadiran tanpa ijin</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end">
                <Button onClick={() => alert("Pengaturan potongan sudah tersimpan otomatis")}>
                  Simpan Pengaturan
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
