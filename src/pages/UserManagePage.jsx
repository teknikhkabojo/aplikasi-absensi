import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { GAS_URL, API_KEY } from "@/config"
import { Search, RefreshCw, Shield, UserX, UserCheck, Plus, Edit, Trash2, Key, Users } from "lucide-react"
import { useAuth } from "@/hooks/useAuth"

const ROLES = [
  { value: "admin", label: "Admin" },
  { value: "keuangan", label: "Keuangan" },
  { value: "supervisor", label: "Supervisor" },
  { value: "karyawan", label: "Karyawan" },
]

const DEFAULT_PASSWORD = "absensi123"
const emptyAddForm = { email: "", displayName: "", role: "karyawan" }

export default function UserManagePage() {
  const { profile: myProfile } = useAuth()
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(true)

  const [addOpen, setAddOpen] = useState(false)
  const [addForm, setAddForm] = useState(emptyAddForm)
  const [addLoading, setAddLoading] = useState(false)

  const [editOpen, setEditOpen] = useState(false)
  const [editUser, setEditUser] = useState(null)
  const [editName, setEditName] = useState("")
  const [editLoading, setEditLoading] = useState(false)

  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteUser, setDeleteUser] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const [fbOpen, setFbOpen] = useState(false)
  const [fbUser, setFbUser] = useState(null)
  const [fbPassword, setFbPassword] = useState(DEFAULT_PASSWORD)
  const [fbLoading, setFbLoading] = useState(false)

  const [batchOpen, setBatchOpen] = useState(false)
  const [batchPassword, setBatchPassword] = useState(DEFAULT_PASSWORD)
  const [batchLoading, setBatchLoading] = useState(false)
  const [batchResult, setBatchResult] = useState(null)

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const sep = GAS_URL.includes("?") ? "&" : "?"
      const res = await fetch(`${GAS_URL}${sep}entity=users&apiKey=${API_KEY}`)
      const json = await res.json()
      setUsers(Array.isArray(json) ? json : [])
    } catch { setUsers([]) } finally { setLoading(false) }
  }

  useEffect(() => { fetchUsers() }, [])

  const gasMutation = async (entity, payload) => {
    const sep = GAS_URL.includes("?") ? "&" : "?"
    const encoded = encodeURIComponent(JSON.stringify(payload))
    const res = await fetch(`${GAS_URL}${sep}entity=${entity}&apiKey=${API_KEY}&payload=${encoded}`)
    return res.json()
  }

  const updateUser = async (id, updates) => {
    try {
      await gasMutation("users", { action: "update", id, data: updates })
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...updates } : u)))
    } catch (err) { alert("Gagal update: " + err.message) }
  }

  const handleAdd = async () => {
    if (!addForm.email || !addForm.displayName) return
    setAddLoading(true)
    try {
      const data = { id: crypto.randomUUID().replace(/-/g, "").substring(0, 16), email: addForm.email.toLowerCase().trim(), displayName: addForm.displayName.trim(), role: addForm.role, disabled: false }
      await gasMutation("users", { action: "add", data })
      setUsers((prev) => [...prev, data])
      setAddOpen(false); setAddForm(emptyAddForm)
    } catch (err) { alert("Gagal: " + err.message) } finally { setAddLoading(false) }
  }

  const handleEdit = async () => {
    if (!editUser || !editName.trim()) return
    setEditLoading(true)
    try {
      await gasMutation("users", { action: "update", id: editUser.id, data: { displayName: editName.trim() } })
      setUsers((prev) => prev.map((u) => (u.id === editUser.id ? { ...u, displayName: editName.trim() } : u)))
      setEditOpen(false)
    } catch (err) { alert("Gagal: " + err.message) } finally { setEditLoading(false) }
  }

  const handleDelete = async () => {
    if (!deleteUser) return
    setDeleteLoading(true)
    try {
      await gasMutation("users", { action: "delete", id: deleteUser.id })
      setUsers((prev) => prev.filter((u) => u.id !== deleteUser.id))
      setDeleteOpen(false)
    } catch (err) { alert("Gagal: " + err.message) } finally { setDeleteLoading(false) }
  }

  const handleCreateFirebase = async () => {
    if (!fbUser) return
    setFbLoading(true)
    try {
      const result = await gasMutation("createFirebaseUser", { email: fbUser.email, password: fbPassword })
      if (result.error) { alert("Gagal: " + result.error) } else { alert("Akun Firebase berhasil dibuat untuk " + fbUser.email + "\nPassword: " + fbPassword); setFbOpen(false) }
    } catch (err) { alert("Gagal: " + err.message) } finally { setFbLoading(false) }
  }

  const handleBatchCreate = async () => {
    setBatchLoading(true); setBatchResult(null)
    try {
      const usersToCreate = users.map((u) => ({ email: u.email, password: batchPassword }))
      const result = await gasMutation("batchCreateFirebaseUsers", { users: usersToCreate, defaultPassword: batchPassword })
      if (result.error) { alert("Gagal: " + result.error) } else { setBatchResult(result) }
    } catch (err) { alert("Gagal: " + err.message) } finally { setBatchLoading(false) }
  }

  const isSelf = (u) => myProfile?.email && u.email?.toLowerCase() === myProfile.email.toLowerCase()

  const filtered = users.filter(
    (u) => (u.email || "").toLowerCase().includes(search.toLowerCase()) || (u.displayName || "").toLowerCase().includes(search.toLowerCase()) || (u.role || "").toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Kelola User</h1>
          <p className="text-sm text-white/50">Kelola role, akses, dan akun Firebase</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => { setBatchResult(null); setBatchOpen(true) }} variant="outline" className="gap-2">
            <Users className="h-4 w-4" /> Buat Semua Akun
          </Button>
          <Button onClick={() => { setAddForm(emptyAddForm); setAddOpen(true) }} className="gap-2">
            <Plus className="h-4 w-4" /> Tambah User
          </Button>
          <Button onClick={fetchUsers} variant="outline" className="gap-2">
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh
          </Button>
        </div>
      </div>

      <Card className="bg-[#1a1d27] border-white/10">
        <CardContent className="pt-6">
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
              <Input placeholder="Cari user..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 bg-white/5 border-white/10 text-white" />
            </div>
          </div>

          <div className="rounded-lg border border-white/10 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="border-white/10 hover:bg-white/5">
                  <TableHead className="text-white/70">No</TableHead>
                  <TableHead className="text-white/70">Email</TableHead>
                  <TableHead className="text-white/70">Nama</TableHead>
                  <TableHead className="text-white/70">Role</TableHead>
                  <TableHead className="text-white/70">Status</TableHead>
                  <TableHead className="text-white/70 text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 && (
                  <TableRow className="border-white/10">
                    <TableCell colSpan={6} className="text-center text-white/40 py-8">
                      {loading ? "Memuat data..." : "Belum ada user. Klik 'Tambah User' untuk menambah."}
                    </TableCell>
                  </TableRow>
                )}
                {filtered.map((u, i) => {
                  const self = isSelf(u)
                  return (
                    <TableRow key={u.id} className="border-white/10 hover:bg-white/5">
                      <TableCell className="text-white">{i + 1}</TableCell>
                      <TableCell className="text-white">{u.email}</TableCell>
                      <TableCell className="text-white">
                        <div className="flex items-center gap-2">
                          {u.displayName || "-"}
                          {self && <Badge variant="outline" className="text-[10px] border-blue-500/50 text-blue-400">Anda</Badge>}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Select value={u.role || "karyawan"} onValueChange={(v) => updateUser(u.id, { role: v })} disabled={self}>
                          <SelectTrigger className={`w-32 h-8 bg-white/5 border-white/10 text-white text-xs ${self ? "opacity-50 cursor-not-allowed" : ""}`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {ROLES.map((r) => (
                              <SelectItem key={r.value} value={r.value}>
                                <div className="flex items-center gap-2">{r.value === "admin" && <Shield className="h-3 w-3" />}{r.label}</div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>
                        <Badge variant={u.disabled ? "destructive" : "success"}>{u.disabled ? "Nonaktif" : "Aktif"}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => { setFbUser(u); setFbPassword(DEFAULT_PASSWORD); setFbOpen(true) }} title="Buat Akun Firebase">
                            <Key className="h-4 w-4 text-yellow-400" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => { setEditUser(u); setEditName(u.displayName || ""); setEditOpen(true) }} title="Edit nama">
                            <Edit className="h-4 w-4 text-blue-400" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => updateUser(u.id, { disabled: !u.disabled })} disabled={self} title={self ? "Tidak bisa nonaktifkan akun sendiri" : (u.disabled ? "Aktifkan" : "Nonaktifkan")}>
                            {u.disabled ? <UserCheck className={`h-4 w-4 ${self ? "text-white/20" : "text-green-400"}`} /> : <UserX className={`h-4 w-4 ${self ? "text-white/20" : "text-red-400"}`} />}
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => { setDeleteUser(u); setDeleteOpen(true) }} disabled={self} title={self ? "Tidak bisa hapus akun sendiri" : "Hapus user"}>
                            <Trash2 className={`h-4 w-4 ${self ? "text-white/20" : "text-red-400"}`} />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>

          <div className="mt-4 p-3 rounded-lg bg-white/5">
            <p className="text-xs text-white/40">
              <strong className="text-white/60">Catatan:</strong> Klik <Key className="inline h-3 w-3 text-yellow-400" /> untuk buat akun Firebase. Password default: <code className="text-blue-400">{DEFAULT_PASSWORD}</code>.
              atau klik "Buat Semua Akun" untuk membuat sekaligus.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Dialog Tambah User */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Tambah User Baru</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2"><Label>Email</Label><Input type="email" placeholder="user@company.com" value={addForm.email} onChange={(e) => setAddForm({ ...addForm, email: e.target.value })} className="bg-white/5 border-white/10 text-white" /></div>
            <div className="space-y-2"><Label>Nama Lengkap</Label><Input placeholder="Nama lengkap" value={addForm.displayName} onChange={(e) => setAddForm({ ...addForm, displayName: e.target.value })} className="bg-white/5 border-white/10 text-white" /></div>
            <div className="space-y-2"><Label>Role</Label><Select value={addForm.role} onValueChange={(v) => setAddForm({ ...addForm, role: v })}><SelectTrigger className="bg-white/5 border-white/10 text-white"><SelectValue /></SelectTrigger><SelectContent>{ROLES.map((r) => (<SelectItem key={r.value} value={r.value}><div className="flex items-center gap-2">{r.value === "admin" && <Shield className="h-3 w-3" />}{r.label}</div></SelectItem>))}</SelectContent></Select></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setAddOpen(false)}>Batal</Button><Button onClick={handleAdd} disabled={addLoading || !addForm.email || !addForm.displayName}>{addLoading ? "Menyimpan..." : "Simpan"}</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog Edit Nama */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Edit Nama</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2"><Label>Email</Label><Input value={editUser?.email || ""} disabled className="bg-white/5 border-white/10 text-white/50" /></div>
            <div className="space-y-2"><Label>Nama Lengkap</Label><Input placeholder="Nama lengkap" value={editName} onChange={(e) => setEditName(e.target.value)} className="bg-white/5 border-white/10 text-white" autoFocus /></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setEditOpen(false)}>Batal</Button><Button onClick={handleEdit} disabled={editLoading || !editName.trim()}>{editLoading ? "Menyimpan..." : "Simpan"}</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog Konfirmasi Hapus */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Hapus User</DialogTitle></DialogHeader>
          <div className="py-4">
            <p className="text-sm text-white/70">Yakin ingin menghapus user <strong className="text-white">{deleteUser?.email}</strong>?</p>
            <p className="text-xs text-white/40 mt-2">Data ini tidak bisa dikembalikan.</p>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setDeleteOpen(false)}>Batal</Button><Button variant="destructive" onClick={handleDelete} disabled={deleteLoading}>{deleteLoading ? "Menghapus..." : "Hapus"}</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog Buat Akun Firebase */}
      <Dialog open={fbOpen} onOpenChange={setFbOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Buat Akun Firebase</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
              <p className="text-xs text-yellow-400">Membuat akun Firebase Auth untuk user ini. Password akan dikirim ke karyawan.</p>
            </div>
            <div className="space-y-2"><Label>Email</Label><Input value={fbUser?.email || ""} disabled className="bg-white/5 border-white/10 text-white/50" /></div>
            <div className="space-y-2"><Label>Password</Label><Input type="text" value={fbPassword} onChange={(e) => setFbPassword(e.target.value)} className="bg-white/5 border-white/10 text-white" /><p className="text-xs text-white/40">Password default: {DEFAULT_PASSWORD}</p></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setFbOpen(false)}>Batal</Button><Button onClick={handleCreateFirebase} disabled={fbLoading || !fbPassword}>{fbLoading ? "Membuat..." : "Buat Akun"}</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog Buat Semua Akun */}
      <Dialog open={batchOpen} onOpenChange={setBatchOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle>Buat Semua Akun Firebase</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
              <p className="text-xs text-yellow-400">Membuat akun Firebase Auth untuk <strong>{users.length}</strong> user sekaligus dengan password yang sama. User yang sudah ada di Firebase akan dilewati.</p>
            </div>
            <div className="space-y-2"><Label>Password Default</Label><Input type="text" value={batchPassword} onChange={(e) => setBatchPassword(e.target.value)} className="bg-white/5 border-white/10 text-white" /><p className="text-xs text-white/40">Semua akun akan menggunakan password ini</p></div>
            {batchResult && (
              <div className={`p-3 rounded-lg ${batchResult.failed > 0 ? "bg-yellow-500/10 border border-yellow-500/20" : "bg-green-500/10 border border-green-500/20"}`}>
                <p className="text-sm text-white">Berhasil: {batchResult.success} | Gagal: {batchResult.failed}</p>
                {batchResult.details && batchResult.details.filter((d) => d.status === "error").map((d, i) => (
                  <p key={i} className="text-xs text-red-400 mt-1">{d.email}: {d.message}</p>
                ))}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBatchOpen(false)}>{batchResult ? "Tutup" : "Batal"}</Button>
            {!batchResult && <Button onClick={handleBatchCreate} disabled={batchLoading}>{batchLoading ? "Membuat..." : "Buat Semua Akun"}</Button>}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
