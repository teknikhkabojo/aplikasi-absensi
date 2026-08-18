import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useAuth } from "@/hooks/useAuth"
import { useLembur, useKaryawan } from "@/hooks/useData"
import { getCurrentDate } from "@/lib/utils"
import { Plus, Check, X, Clock } from "lucide-react"

export default function LemburPage() {
  const { profile, isSupervisor, isAdmin } = useAuth()
  const { data: lembur, add, approve, reject } = useLembur()
  const { data: karyawan } = useKaryawan()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [form, setForm] = useState({
    tanggal: getCurrentDate(),
    jamMulai: "16:00",
    jamSelesai: "18:00",
    keterangan: "",
  })

  const karyawanData = karyawan.find((k) => k.email === profile?.email)

  const myLembur = lembur.filter((l) => l.karyawanId === karyawanData?.id)
  const pendingLembur = lembur.filter((l) => l.status === "pending")

  const handleAjukan = () => {
    if (!karyawanData) return
    const mulai = form.jamMulai.split(":").map(Number)
    const selesai = form.jamSelesai.split(":").map(Number)
    const durasi = Math.max(0, (selesai[0] * 60 + selesai[1] - mulai[0] * 60 - mulai[1]) / 60)

    add({
      karyawanId: karyawanData.id,
      tanggal: form.tanggal,
      jamMulai: form.jamMulai,
      jamSelesai: form.jamSelesai,
      durasi,
      keterangan: form.keterangan,
    })
    setDialogOpen(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Lembur</h1>
          <p className="text-sm text-white/50">Pengajuan dan persetujuan lembur</p>
        </div>
        <Button onClick={() => setDialogOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" /> Ajukan Lembur
        </Button>
      </div>

      <Tabs defaultValue={isSupervisor || isAdmin ? "approval" : "saya"}>
        <TabsList className="bg-white/5">
          <TabsTrigger value="saya">Lembur Saya</TabsTrigger>
          {(isSupervisor || isAdmin) && (
            <TabsTrigger value="approval">Menunggu Approval ({pendingLembur.length})</TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="saya">
          <Card className="bg-[#1a1d27] border-white/10">
            <CardContent className="pt-6">
              <Table>
                <TableHeader>
                  <TableRow className="border-white/10 hover:bg-white/5">
                    <TableHead className="text-white/70">Tanggal</TableHead>
                    <TableHead className="text-white/70">Jam</TableHead>
                    <TableHead className="text-white/70">Durasi</TableHead>
                    <TableHead className="text-white/70">Keterangan</TableHead>
                    <TableHead className="text-white/70">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {myLembur.map((l) => (
                    <TableRow key={l.id} className="border-white/10 hover:bg-white/5">
                      <TableCell className="text-white">{l.tanggal}</TableCell>
                      <TableCell className="text-white">{l.jamMulai} - {l.jamSelesai}</TableCell>
                      <TableCell className="text-white">{l.durasi} jam</TableCell>
                      <TableCell className="text-white">{l.keterangan}</TableCell>
                      <TableCell>
                        <Badge variant={
                          l.status === "approved" ? "success" :
                          l.status === "rejected" ? "destructive" : "warning"
                        }>
                          {l.status === "approved" ? "Disetujui" :
                           l.status === "rejected" ? "Ditolak" : "Menunggu"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {(isSupervisor || isAdmin) && (
          <TabsContent value="approval">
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
                            <Button variant="ghost" size="icon" onClick={() => approve(l.id, profile?.id || profile?.email)}>
                              <Check className="h-4 w-4 text-green-400" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => reject(l.id, profile?.id || profile?.email)}>
                              <X className="h-4 w-4 text-red-400" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Ajukan Lembur</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Tanggal</Label>
              <Input type="date" value={form.tanggal} onChange={(e) => setForm({ ...form, tanggal: e.target.value })} className="bg-white/5 border-white/10 text-white" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Jam Mulai</Label>
                <Input type="time" value={form.jamMulai} onChange={(e) => setForm({ ...form, jamMulai: e.target.value })} className="bg-white/5 border-white/10 text-white" />
              </div>
              <div className="space-y-2">
                <Label>Jam Selesai</Label>
                <Input type="time" value={form.jamSelesai} onChange={(e) => setForm({ ...form, jamSelesai: e.target.value })} className="bg-white/5 border-white/10 text-white" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Keterangan</Label>
              <Textarea value={form.keterangan} onChange={(e) => setForm({ ...form, keterangan: e.target.value })} placeholder="Keterangan lembur..." className="bg-white/5 border-white/10 text-white" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Batal</Button>
            <Button onClick={handleAjukan}>Kirim</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
