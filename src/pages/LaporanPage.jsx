import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useKaryawan, useAbsensi, useLembur, useGaji, useShiftSchedule, useRotationConfig } from "@/hooks/useData"
import { getMonthName, formatCurrency } from "@/lib/utils"
import { getPeriodeGaji, getCurrentShift, getShiftLabel } from "@/lib/attendanceRules"
import { exportRekapAbsensiToPDF, exportRekapAbsensiToExcel } from "@/lib/exportReport"
import { Download, FileText, FileSpreadsheet } from "lucide-react"

const months = Array.from({ length: 12 }, (_, i) => i)
const years = [2025, 2026, 2027]

export default function LaporanPage() {
  const { data: karyawan } = useKaryawan()
  const { data: absensi } = useAbsensi()
  const { data: lembur } = useLembur()
  const { data: gaji } = useGaji()
  const { data: shiftSchedules } = useShiftSchedule()
  const { data: rotationConfig } = useRotationConfig()

  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth())
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())
  const [activeTab, setActiveTab] = useState("rekap")

  const { mulai, selesai } = getPeriodeGaji(selectedYear, selectedMonth + 1)

  const getRekapData = () => {
    return karyawan
      .filter((k) => k.status === "active")
      .map((kry) => {
        const absenKaryawan = absensi.filter(
          (a) => a.karyawanId === kry.id && a.tanggal >= mulai && a.tanggal <= selesai
        )
        const lemburKaryawan = lembur.filter(
          (l) => l.karyawanId === kry.id && l.status === "approved" && l.tanggal >= mulai && l.tanggal <= selesai
        )
        const gajiData = gaji.find(
          (g) => g.karyawanId === kry.id && g.periodeMulai === mulai && g.periodeSelesai === selesai
        )

        const calculatedShift = kry.shiftType === "tetap_pagi" ? "1" : getCurrentShift(kry, mulai, shiftSchedules, rotationConfig)

        return {
          nama: kry.nama,
          nik: kry.nik,
          jabatan: kry.jabatan,
          shiftType: kry.shiftType,
          calculatedShift,
          shiftLabel: getShiftLabel(calculatedShift),
          hadir: absenKaryawan.filter((a) => a.status === "hadir").length,
          terlambat: absenKaryawan.filter((a) => a.status === "terlambat").length,
          alpha: Math.max(0, 22 - absenKaryawan.filter((a) => a.status === "hadir").length - absenKaryawan.filter((a) => a.status === "terlambat").length),
          ijin: 0,
          sakit: 0,
          lemburJam: lemburKaryawan.reduce((sum, l) => sum + (l.durasi || 0), 0),
          gajiPokok: gajiData?.gajiPokok || kry.gajiPokok,
          tunjangan: gajiData?.tunjangan || kry.tunjangan,
          potongan: (gajiData?.potonganTerlambat || 0) + (gajiData?.potonganAlpha || 0),
          totalGaji: gajiData?.totalGaji || 0,
        }
      })
  }

  const rekapData = getRekapData()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Laporan</h1>
          <p className="text-sm text-white/50">Rekap absensi dan laporan gaji (Periode: {mulai} s/d {selesai})</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => exportRekapAbsensiToPDF(rekapData, selectedMonth, selectedYear)}
            className="gap-2"
          >
            <FileText className="h-4 w-4" /> PDF
          </Button>
          <Button
            variant="outline"
            onClick={() => exportRekapAbsensiToExcel(rekapData, selectedMonth, selectedYear)}
            className="gap-2"
          >
            <FileSpreadsheet className="h-4 w-4" /> Excel
          </Button>
        </div>
      </div>

      <div className="flex gap-4">
        <Select value={String(selectedMonth)} onValueChange={(v) => setSelectedMonth(Number(v))}>
          <SelectTrigger className="w-40 bg-white/5 border-white/10 text-white">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {months.map((m) => (
              <SelectItem key={m} value={String(m)}>{getMonthName(m)}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={String(selectedYear)} onValueChange={(v) => setSelectedYear(Number(v))}>
          <SelectTrigger className="w-32 bg-white/5 border-white/10 text-white">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {years.map((y) => (
              <SelectItem key={y} value={String(y)}>{y}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-white/5">
          <TabsTrigger value="rekap">Rekap Absensi</TabsTrigger>
          <TabsTrigger value="gaji">Rekap Gaji</TabsTrigger>
        </TabsList>

        <TabsContent value="rekap">
          <Card className="bg-[#1a1d27] border-white/10">
            <CardHeader>
              <CardTitle className="text-white">
                Rekap Absensi {mulai} s/d {selesai}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow className="border-white/10 hover:bg-white/5">
                    <TableHead className="text-white/70">No</TableHead>
                    <TableHead className="text-white/70">Nama</TableHead>
                    <TableHead className="text-white/70">Jabatan</TableHead>
                    <TableHead className="text-white/70">Shift</TableHead>
                    <TableHead className="text-white/70">Hadir</TableHead>
                    <TableHead className="text-white/70">TL</TableHead>
                    <TableHead className="text-white/70">Alpha</TableHead>
                    <TableHead className="text-white/70">Lembur</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rekapData.map((r, i) => (
                    <TableRow key={i} className="border-white/10 hover:bg-white/5">
                      <TableCell className="text-white">{i + 1}</TableCell>
                      <TableCell className="text-white">{r.nama}</TableCell>
                      <TableCell className="text-white">{r.jabatan}</TableCell>
                      <TableCell className="text-white">
                        <div className="flex flex-col">
                          <span>{r.shiftLabel}</span>
                          {r.shiftType === "rotating" && (
                            <span className="text-[10px] text-white/40">Rotasi</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-green-400">{r.hadir}</TableCell>
                      <TableCell className="text-yellow-400">{r.terlambat}</TableCell>
                      <TableCell className="text-red-400">{r.alpha}</TableCell>
                      <TableCell className="text-white">{r.lemburJam}j</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="gaji">
          <Card className="bg-[#1a1d27] border-white/10">
            <CardHeader>
              <CardTitle className="text-white">
                Rekap Gaji {mulai} s/d {selesai}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow className="border-white/10 hover:bg-white/5">
                    <TableHead className="text-white/70">No</TableHead>
                    <TableHead className="text-white/70">Nama</TableHead>
                    <TableHead className="text-white/70">Gaji Pokok</TableHead>
                    <TableHead className="text-white/70">Tunjangan</TableHead>
                    <TableHead className="text-white/70">Lembur</TableHead>
                    <TableHead className="text-white/70">Potongan</TableHead>
                    <TableHead className="text-white/70">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rekapData.map((r, i) => (
                    <TableRow key={i} className="border-white/10 hover:bg-white/5">
                      <TableCell className="text-white">{i + 1}</TableCell>
                      <TableCell className="text-white">{r.nama}</TableCell>
                      <TableCell className="text-white">{formatCurrency(r.gajiPokok)}</TableCell>
                      <TableCell className="text-white">{formatCurrency(r.tunjangan)}</TableCell>
                      <TableCell className="text-white">{formatCurrency(r.lemburJam * Math.round(r.gajiPokok / 176))}</TableCell>
                      <TableCell className="text-white">{formatCurrency(r.potongan)}</TableCell>
                      <TableCell className="text-white font-bold">{formatCurrency(r.totalGaji)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
