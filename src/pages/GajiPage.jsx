import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useAuth } from "@/hooks/useAuth"
import { useKaryawan, useGaji, useAbsensi, useLembur, usePotonganConfig } from "@/hooks/useData"
import { getMonthName, formatCurrency } from "@/lib/utils"
import { getPeriodeGaji } from "@/lib/attendanceRules"
import { exportSlipGajiPDF, exportSlipGajiMassalPDF } from "@/lib/exportReport"
import { FileText, Printer, Calculator } from "lucide-react"

const months = Array.from({ length: 12 }, (_, i) => i)
const years = [2025, 2026, 2027]

function getPeriodeDates(month, year) {
  return getPeriodeGaji(year, month + 1)
}

export default function GajiPage() {
  const { profile } = useAuth()
  const { data: karyawan } = useKaryawan()
  const { data: gaji, add: addGaji } = useGaji()
  const { data: absensi } = useAbsensi()
  const { data: lembur } = useLembur()
  const { data: potonganConfig } = usePotonganConfig()

  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth())
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())
  const [editingKaryawan, setEditingKaryawan] = useState(null)

  const karyawanAktif = karyawan.filter((k) => k.status === "active")

  const calculateGaji = (kry) => {
    const { mulai, selesai } = getPeriodeDates(selectedMonth, selectedYear)

    const absenKaryawan = absensi.filter(
      (a) => a.karyawanId === kry.id && a.tanggal >= mulai && a.tanggal <= selesai
    )
    const lemburKaryawan = lembur.filter(
      (l) => l.karyawanId === kry.id && l.status === "approved" && l.tanggal >= mulai && l.tanggal <= selesai
    )

    const hariKerja = 22
    const hadir = absenKaryawan.filter((a) => a.status === "hadir").length
    const terlambat = absenKaryawan.filter((a) => a.status === "terlambat").length
    const alpha = Math.max(0, hariKerja - hadir - terlambat)
    const jamLembur = lemburKaryawan.reduce((sum, l) => sum + (l.durasi || 0), 0)

    const gajiPokok = kry.gajiPokok
    const tunjangan = kry.tunjangan
    const tarifLemburPerJam = Math.round(gajiPokok / 176)
    const lemburBayar = Math.round(jamLembur * tarifLemburPerJam)

    let potonganTerlambat = 0
    if (potonganConfig?.potonganTerlambat?.enabled) {
      const perMenit = potonganConfig.potonganTerlambat.perMenit || 0
      const maksimal = potonganConfig.potonganTerlambat.maksimal || 0
      const totalPotongan = terlambat * perMenit * 5
      potonganTerlambat = Math.min(totalPotongan, maksimal)
    }

    let potonganAlpha = 0
    if (potonganConfig?.potonganAlpha?.enabled) {
      potonganAlpha = alpha * (potonganConfig.potonganAlpha.perHari || 0)
    }

    const totalGaji = gajiPokok + tunjangan + lemburBayar - kry.potongan - potonganTerlambat - potonganAlpha

    return {
      karyawanId: kry.id,
      periodeMulai: mulai,
      periodeSelesai: selesai,
      gajiPokok,
      tunjangan,
      lembur: lemburBayar,
      jamLembur,
      potongan: kry.potongan,
      potonganTerlambat,
      potonganAlpha,
      absen: hadir,
      terlambat,
      alpha,
      totalGaji: Math.max(0, totalGaji),
      status: "draft",
      inputBy: profile?.email,
    }
  }

  const handleCalculateAll = () => {
    karyawanAktif.forEach((kry) => {
      const gajiData = calculateGaji(kry)
      addGaji(gajiData)
    })
  }

  const { mulai, selesai } = getPeriodeDates(selectedMonth, selectedYear)

  const getGajiData = (kryId) => {
    return gaji.find(
      (g) => g.karyawanId === kryId && g.periodeMulai === mulai && g.periodeSelesai === selesai
    )
  }

  const handlePrintSlip = (kry) => {
    const gajiData = getGajiData(kry.id)
    if (gajiData) {
      exportSlipGajiPDF(kry, gajiData)
    }
  }

  const handlePrintAll = () => {
    const daftarGaji = karyawanAktif
      .map((kry) => getGajiData(kry.id))
      .filter(Boolean)
    if (daftarGaji.length > 0) {
      exportSlipGajiMassalPDF(karyawanAktif, daftarGaji)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Input Gaji</h1>
          <p className="text-sm text-white/50">Input dan cetak slip gaji karyawan</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleCalculateAll} variant="outline" className="gap-2">
            <Calculator className="h-4 w-4" /> Hitung Semua
          </Button>
          <Button onClick={handlePrintAll} className="gap-2">
            <Printer className="h-4 w-4" /> Cetak Semua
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

      <Card className="bg-[#1a1d27] border-white/10">
        <CardContent className="pt-6">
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
                <TableHead className="text-white/70">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {karyawanAktif.map((kry, i) => {
                const g = getGajiData(kry.id)
                return (
                  <TableRow key={kry.id} className="border-white/10 hover:bg-white/5">
                    <TableCell className="text-white">{i + 1}</TableCell>
                    <TableCell className="text-white">{kry.nama}</TableCell>
                    <TableCell className="text-white">{formatCurrency(g?.gajiPokok || kry.gajiPokok)}</TableCell>
                    <TableCell className="text-white">{formatCurrency(g?.tunjangan || kry.tunjangan)}</TableCell>
                    <TableCell className="text-white">{formatCurrency(g?.lembur || 0)}</TableCell>
                    <TableCell className="text-white">{formatCurrency((g?.potonganTerlambat || 0) + (g?.potonganAlpha || 0))}</TableCell>
                    <TableCell className="text-white font-bold">{formatCurrency(g?.totalGaji || 0)}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" onClick={() => handlePrintSlip(kry)}>
                        <FileText className="h-4 w-4 text-blue-400" />
                      </Button>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
