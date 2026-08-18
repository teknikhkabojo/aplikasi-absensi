# Aplikasi Absensi Karyawan — Pengetahuan Aplikasi

Dokumen ini berisi pengetahuan tentang aplikasi manajemen absensi karyawan.

---

## 1. ARSITEKTUR TEKNIS

### Frontend
- React 19 + Vite 8 (Rolldown bundler)
- Tailwind CSS v4 + shadcn/ui components
- React Router DOM (client-side routing)
- jsPDF + jspdf-autotable (PDF export)
- ExcelJS (Excel export)

### Backend / Storage
- **Google Apps Script (GAS)** di `gas/Code.gs` — REST API endpoint
- **localStorage** — hanya untuk settings
- **In-memory arrays** — semua data entity disimpan di array module-level

### Data Flow
1. App startup → data dari in-memory arrays
2. CRUD operations → update in-memory array → `notifyAll()` → semua hook re-render
3. GAS sync (opsional): jika `GAS_URL` diset, data POST ke Google Sheets

---

## 2. ENTITAS DATA

### 2.1 Karyawan
```
{ id, nik, nama, email, noHp, jabatan, departemen, shift, gajiPokok, tunjangan, potongan, foto, status, supervisorId, createdAt }
```

### 2.2 Absensi
```
{ id, karyawanId, tanggal, jamMasuk, jamPulang, fotoMasuk, fotoPulang, lokasiMasuk, lokasiPulang, status, keterangan, supervisorId, isApproved, createdAt }
```

### 2.3 Lembur
```
{ id, karyawanId, tanggal, jamMulai, jamSelesai, durasi, keterangan, status, supervisorId, approvedAt, createdAt }
```

### 2.4 Ijin
```
{ id, karyawanId, jenis, tanggal, keterangan, bukti, status, supervisorId, createdAt }
```

### 2.5 Gaji
```
{ id, karyawanId, bulan, tahun, gajiPokok, tunjangan, lembur, jamLembur, potongan, potonganTerlambat, potonganAlpha, absen, terlambat, alpha, totalGaji, status, inputBy, createdAt }
```

### 2.6 Lokasi
```
{ id, nama, lat, lng, radius, isActive }
```

---

## 3. ATURAN BISNIS

### 3.1 Jadwal Kerja
- **Shift 1**: Masuk 08:00, Pulang 16:00, Istirahat 12:00-13:00
- **Shift 2**: Masuk 20:00, Pulang 04:00, Istirahat 00:00-01:00
- **Toleransi**: 5 menit

### 3.2 Validasi Absensi
- Masuk sebelum jam normal → OK
- Masuk setelah toleransi → Terlambat, butuh approval supervisor
- Pulang minimal jam normal
- Lembur hanya jika ada approved overtime

### 3.3 Validasi Lokasi
- Menggunakan Haversine formula
- Default radius: 300 meter

---

## 4. HALAMAN / ROUTES

| Route | Halaman | Role |
|-------|---------|------|
| `/dashboard` | Dashboard | Semua |
| `/absensi` | Absensi | Karyawan |
| `/lembur` | Lembur | Semua |
| `/lembur/approval` | Approval Lembur | Supervisor |
| `/ijin` | Ijin/Sakit/Cuti | Karyawan |
| `/ijin/approval` | Approval Ijin | Supervisor |
| `/gaji` | Input Gaji | Keuangan |
| `/gaji/slip` | Cetak Slip Gaji | Keuangan |
| `/laporan` | Laporan | Semua |
| `/master/karyawan` | Data Karyawan | Admin |
| `/master/shift` | Pengaturan Shift | Admin |
| `/master/lokasi` | Pengaturan Lokasi | Admin |

---

## 5. ROLE

| Role | Akses |
|------|-------|
| **admin** | Semua fitur |
| **keuangan** | Input gaji, cetak slip, laporan |
| **supervisor** | Approval lembur/ijin, laporan |
| **karyawan** | Absensi, pengajuan lembur/ijin |

---

## 6. CARA MENGGUNAKAN

### Development
```bash
npm install
npm run dev
```

### Build
```bash
npm run build
```

### GAS Backend
1. Buka Google Apps Script
2. Copy isi `gas/Code.gs`
3. Deploy sebagai Web App
4. Set `VITE_GAS_URL` di `.env`
