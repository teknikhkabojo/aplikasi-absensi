import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { AuthProvider } from "@/hooks/useAuth"
import AppLayout from "@/components/layout/AppLayout"
import Login from "@/pages/Login"
import Dashboard from "@/pages/Dashboard"
import AbsensiPage from "@/pages/AbsensiPage"
import KaryawanPage from "@/pages/KaryawanPage"
import LemburPage from "@/pages/LemburPage"
import IjinPage from "@/pages/IjinPage"
import GajiPage from "@/pages/GajiPage"
import LaporanPage from "@/pages/LaporanPage"
import ShiftPage from "@/pages/ShiftPage"
import LokasiPage from "@/pages/LokasiPage"
import ApprovalPage from "@/pages/ApprovalPage"
import UserManagePage from "@/pages/UserManagePage"
import ProfilePage from "@/pages/ProfilePage"

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/absensi" element={<AbsensiPage />} />
            <Route path="/lembur" element={<LemburPage />} />
            <Route path="/lembur/approval" element={<ApprovalPage />} />
            <Route path="/ijin" element={<IjinPage />} />
            <Route path="/ijin/approval" element={<ApprovalPage />} />
            <Route path="/gaji" element={<GajiPage />} />
            <Route path="/gaji/slip" element={<GajiPage />} />
            <Route path="/laporan" element={<LaporanPage />} />
            <Route path="/master/karyawan" element={<KaryawanPage />} />
            <Route path="/master/users" element={<UserManagePage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/master/shift" element={<ShiftPage />} />
            <Route path="/master/lokasi" element={<LokasiPage />} />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
