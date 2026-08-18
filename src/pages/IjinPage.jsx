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
import { useIjin, useKaryawan } from "@/hooks/useData"
import { getCurrentDate } from "@/lib/utils"
import { Plus, Check, X } from "lucide-react"

export default function IjinPage() {
  const { profile, isSupervisor, isAdmin } = useAuth()
  const { data: ijin, add, approve, reject } = useIjin()
  const { data: karyawan } = useKaryawan()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [form, setForm] = useState({
    jenis: "ijin",
    tanggal: getCurrentDate(),
    keterangan: "",
  })

  const karyawanData = karyawan.find((k) => k.email === profile?.email)
  const myIjin = ijin.filter((i) => i.karyawanId === karyawanData?.id)
  const pendingIjin = ijin.filter((i) => i.status === "pending")

  const handleAjukan = () => {
    if (!karyawanData) return
    add({
      karyawanId: karyawanData.id,
      jenis: form.jenis,
      tanggal: form.tanggal,
      keterangan: form.keterangan,
    })
    setDialogOpen(false)
    setForm({ jenis: "ijin", tanggal: getCurrentDate(), keterangan: "" })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Ijin / Sakit / Cuti</h1>
          <p className="text-sm text-white/50">Pengajuan dan persetujuan ijin</p>
        </div>
        <Button onClick={() => setDialogOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" /> Ajukan Ijin
        </Button>
      </div>

      <Tabs defaultValue={isSupervisor || isAdmin ? "approval" : "saya"}>
        <TabsList className="bg-white/5">
          <TabsTrigger value="saya">Ijin Saya</TabsTrigger>
          {(isSupervisor || isAdmin) && (
            <TabsTrigger value="approval">Menunggu Approval ({pendingIjin.length})</TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="saya">
          <Card className="bg-[#1a1d27] border-white/10">
            <CardContent className="pt-6">
              <Table>
                <TableHeader>
                  <TableRow className="border-white/10 hover:bg-white/5">
                    <TableHead className="text-white/70">Tanggal</TableHead>
                    <TableHead className="text-white/70">Jenis</TableHead>
                    <TableHead className="text-white/70">Keterangan</TableHead>
                    <TableHead className="text-white/70">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {myIjin.map((i) => (
                    <TableRow key={i.id} className="border-white/10 hover:bg-white/5">
                      <TableCell className="text-white">{i.tanggal}</TableCell>
                      <TableCell className="text-white capitalize">{i.jenis}</TableCell>
                      <TableCell className="text-white">{i.keterangan}</TableCell>
                      <TableCell>
                        <Badge variant={
                          i.status === "approved" ? "success" :
                          i.status === "rejected" ? "destructive" : "warning"
                        }>
                          {i.status === "approved" ? "Disetujui" :
                           i.status === "rejected" ? "Ditolak" : "Menunggu"}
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
                            <Button variant="ghost" size="icon" onClick={() => approve(i.id, profile?.id || profile?.email)}>
                              <Check className="h-4 w-4 text-green-400" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => reject(i.id, profile?.id || profile?.email)}>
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
            <DialogTitle>Ajukan Ijin</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Jenis</Label>
              <Select value={form.jenis} onValueChange={(v) => setForm({ ...form, jenis: v })}>
                <SelectTrigger className="bg-white/5 border-white/10 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ijin">Ijin</SelectItem>
                  <SelectItem value="sakit">Sakit</SelectItem>
                  <SelectItem value="cuti">Cuti</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Tanggal</Label>
              <Input type="date" value={form.tanggal} onChange={(e) => setForm({ ...form, tanggal: e.target.value })} className="bg-white/5 border-white/10 text-white" />
            </div>
            <div className="space-y-2">
              <Label>Keterangan</Label>
              <Textarea value={form.keterangan} onChange={(e) => setForm({ ...form, keterangan: e.target.value })} placeholder="Keterangan ijin..." className="bg-white/5 border-white/10 text-white" />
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
