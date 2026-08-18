import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useAuth } from "@/hooks/useAuth"
import { useLembur, useIjin, useKaryawan } from "@/hooks/useData"
import { Check, X } from "lucide-react"

export default function ApprovalPage() {
  const { profile } = useAuth()
  const { data: lembur, approve: approveLembur, reject: rejectLembur } = useLembur()
  const { data: ijin, approve: approveIjin, reject: rejectIjin } = useIjin()
  const { data: karyawan } = useKaryawan()

  const pendingLembur = lembur.filter((l) => l.status === "pending")
  const pendingIjin = ijin.filter((i) => i.status === "pending")

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Approval</h1>
        <p className="text-sm text-white/50">Setujui atau tolak pengajuan karyawan</p>
      </div>

      <Tabs defaultValue="lembur">
        <TabsList className="bg-white/5">
          <TabsTrigger value="lembur">Lembur ({pendingLembur.length})</TabsTrigger>
          <TabsTrigger value="ijin">Ijin ({pendingIjin.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="lembur">
          <Card className="bg-[#1a1d27] border-white/10">
            <CardContent className="pt-6">
              <Table>
                <TableHeader>
                  <TableRow className="border-white/10 hover:bg-white/5">
                    <TableHead className="text-white/70">Karyawan</TableHead>
                    <TableHead className="text-white/70">Tanggal</TableHead>
                    <TableHead className="text-white/70">Jam</TableHead>
                    <TableHead className="text-white/70">Durasi</TableHead>
                    <TableHead className="text-white/70">Keterangan</TableHead>
                    <TableHead className="text-white/70 text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pendingLembur.map((l) => {
                    const kry = karyawan.find((k) => k.id === l.karyawanId)
                    return (
                      <TableRow key={l.id} className="border-white/10 hover:bg-white/5">
                        <TableCell className="text-white">{kry?.nama}</TableCell>
                        <TableCell className="text-white">{l.tanggal}</TableCell>
                        <TableCell className="text-white">{l.jamMulai} - {l.jamSelesai}</TableCell>
                        <TableCell className="text-white">{l.durasi} jam</TableCell>
                        <TableCell className="text-white">{l.keterangan}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" onClick={() => approveLembur(l.id, profile?.email)}>
                            <Check className="h-4 w-4 text-green-400" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => rejectLembur(l.id, profile?.email)}>
                            <X className="h-4 w-4 text-red-400" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                  {pendingLembur.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-white/40 py-8">
                        Tidak ada pengajuan lembur yang menunggu approval
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ijin">
          <Card className="bg-[#1a1d27] border-white/10">
            <CardContent className="pt-6">
              <Table>
                <TableHeader>
                  <TableRow className="border-white/10 hover:bg-white/5">
                    <TableHead className="text-white/70">Karyawan</TableHead>
                    <TableHead className="text-white/70">Tanggal</TableHead>
                    <TableHead className="text-white/70">Jenis</TableHead>
                    <TableHead className="text-white/70">Keterangan</TableHead>
                    <TableHead className="text-white/70 text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pendingIjin.map((i) => {
                    const kry = karyawan.find((k) => k.id === i.karyawanId)
                    return (
                      <TableRow key={i.id} className="border-white/10 hover:bg-white/5">
                        <TableCell className="text-white">{kry?.nama}</TableCell>
                        <TableCell className="text-white">{i.tanggal}</TableCell>
                        <TableCell className="text-white capitalize">{i.jenis}</TableCell>
                        <TableCell className="text-white">{i.keterangan}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" onClick={() => approveIjin(i.id, profile?.email)}>
                            <Check className="h-4 w-4 text-green-400" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => rejectIjin(i.id, profile?.email)}>
                            <X className="h-4 w-4 text-red-400" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                  {pendingIjin.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-white/40 py-8">
                        Tidak ada pengajuan ijin yang menunggu approval
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
