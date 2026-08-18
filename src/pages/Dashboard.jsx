import { useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuth } from "@/hooks/useAuth"
import { useKaryawan, useAbsensi, useLembur, useIjin } from "@/hooks/useData"
import { getCurrentDate, formatCurrency } from "@/lib/utils"
import { Users, ClipboardCheck, Clock, AlertTriangle, CheckCircle, XCircle } from "lucide-react"

export default function Dashboard() {
  const { profile, isAdmin, isSupervisor } = useAuth()
  const { data: karyawan } = useKaryawan()
  const { data: absensi } = useAbsensi()
  const { data: lembur } = useLembur()
  const { data: ijin } = useIjin()

  const today = getCurrentDate()

  const stats = useMemo(() => {
    const karyawanAktif = karyawan.filter((k) => k.status === "active")
    const absenHariIni = absensi.filter((a) => a.tanggal === today)
    const hadir = absenHariIni.filter((a) => a.status === "hadir").length
    const terlambat = absenHariIni.filter((a) => a.status === "terlambat").length
    const lemburPending = lembur.filter((l) => l.status === "pending").length
    const ijinPending = ijin.filter((i) => i.status === "pending").length

    return {
      totalKaryawan: karyawanAktif.length,
      hadir,
      terlambat,
      tidakHadir: karyawanAktif.length - hadir - terlambat,
      lemburPending,
      ijinPending,
    }
  }, [karyawan, absensi, lembur, ijin, today])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-sm text-white/50">
          Selamat datang, {profile?.displayName || profile?.email}
        </p>
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <Card className="bg-[#1a1d27] border-white/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-white/70">Total Karyawan</CardTitle>
            <Users className="h-4 w-4 text-blue-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{stats.totalKaryawan}</div>
          </CardContent>
        </Card>

        <Card className="bg-[#1a1d27] border-white/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-white/70">Hadir Hari Ini</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-400">{stats.hadir}</div>
            <p className="text-xs text-white/40">{stats.terlambat} terlambat</p>
          </CardContent>
        </Card>

        <Card className="bg-[#1a1d27] border-white/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-white/70">Menunggu Approval</CardTitle>
            <Clock className="h-4 w-4 text-yellow-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-400">{stats.lemburPending + stats.ijinPending}</div>
            <p className="text-xs text-white/40">{stats.lemburPending} lembur, {stats.ijinPending} ijin</p>
          </CardContent>
        </Card>

        <Card className="bg-[#1a1d27] border-white/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-white/70">Tidak Hadir</CardTitle>
            <XCircle className="h-4 w-4 text-red-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-400">{stats.tidakHadir}</div>
          </CardContent>
        </Card>
      </div>

      {(isAdmin || isSupervisor) && (
        <Card className="bg-[#1a1d27] border-white/10">
          <CardHeader>
            <CardTitle className="text-white">Absensi Hari Ini</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {absensi
                .filter((a) => a.tanggal === today)
                .map((a) => {
                  const kry = karyawan.find((k) => k.id === a.karyawanId)
                  return (
                    <div key={a.id} className="flex items-center justify-between p-2 rounded-lg bg-white/5">
                      <div>
                        <p className="text-sm font-medium text-white">{kry?.nama || "-"}</p>
                        <p className="text-xs text-white/40">{kry?.jabatan}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-white">{a.jamMasuk || "-"}</p>
                        <p className={`text-xs ${a.status === "hadir" ? "text-green-400" : "text-yellow-400"}`}>
                          {a.status}
                        </p>
                      </div>
                    </div>
                  )
                })}
              {absensi.filter((a) => a.tanggal === today).length === 0 && (
                <p className="text-sm text-white/40 text-center py-4">Belum ada data absensi hari ini</p>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
