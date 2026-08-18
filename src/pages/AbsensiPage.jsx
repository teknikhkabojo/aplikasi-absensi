import { useState, useRef, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/hooks/useAuth"
import { useAbsensi, useKaryawan, useLembur, useLokasi, useShiftSchedule, useRotationConfig } from "@/hooks/useData"
import { getCurrentDate, getCurrentTime } from "@/lib/utils"
import { validateAbsenMasuk, validateAbsenPulang, getCurrentShift, getShiftLabel } from "@/lib/attendanceRules"
import { getCurrentPosition, validateLocation } from "@/lib/geolocation"
import { capturePhoto } from "@/lib/camera"
import { Camera, MapPin, Clock, CheckCircle, XCircle, AlertTriangle, Loader2 } from "lucide-react"

export default function AbsensiPage() {
  const { profile } = useAuth()
  const { data: karyawan } = useKaryawan()
  const { data: absensi, add: addAbsensi } = useAbsensi()
  const { data: lembur } = useLembur()
  const { data: lokasi } = useLokasi()
  const { data: shiftSchedules } = useShiftSchedule()
  const { data: rotationConfig } = useRotationConfig()

  const [loading, setLoading] = useState(false)
  const [cameraLoading, setCameraLoading] = useState(false)
  const [message, setMessage] = useState(null)
  const [photoPreview, setPhotoPreview] = useState(null)
  const [locationStatus, setLocationStatus] = useState(null)
  const [currentTime, setCurrentTime] = useState(getCurrentTime())
  const videoRef = useRef(null)
  const streamRef = useRef(null)

  const karyawanData = karyawan.find((k) => k.email === profile?.email)
  const today = getCurrentDate()
  const currentShift = karyawanData ? getCurrentShift(karyawanData, today, shiftSchedules, rotationConfig) : "1"
  const absenHariIni = absensi.find(
    (a) => a.karyawanId === karyawanData?.id && a.tanggal === today
  )

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(getCurrentTime()), 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop())
      }
    }
  }, [])

  const startCamera = async () => {
    setCameraLoading(true)
    try {
      const video = videoRef.current
      if (!video) return
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
      })
      streamRef.current = stream
      video.srcObject = stream
      await video.play()
    } catch (err) {
      setMessage({ type: "error", text: "Gagal mengakses kamera: " + err.message })
    } finally {
      setCameraLoading(false)
    }
  }

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
  }

  const handleAbsen = async (type) => {
    if (!karyawanData) {
      setMessage({ type: "error", text: "Data karyawan tidak ditemukan" })
      return
    }

    setLoading(true)
    setMessage(null)

    try {
      // 1. Capture photo
      let foto = null
      try {
        foto = await capturePhoto()
        setPhotoPreview(foto)
      } catch (err) {
        setMessage({ type: "error", text: err.message })
        setLoading(false)
        return
      }

      // 2. Get location
      let lokasiUser = null
      try {
        const pos = await getCurrentPosition()
        lokasiUser = pos

        // 3. Validate location
        const activeLokasi = lokasi.find((l) => l.isActive)
        if (activeLokasi) {
          const locResult = validateLocation(
            pos.lat, pos.lng,
            activeLokasi.lat, activeLokasi.lng,
            activeLokasi.radius
          )
          setLocationStatus(locResult)

          if (!locResult.isValid) {
            setMessage({ type: "error", text: locResult.message })
            setLoading(false)
            return
          }
        }
      } catch (err) {
        setMessage({ type: "error", text: err.message })
        setLoading(false)
        return
      }

      const now = getCurrentTime()

      if (type === "masuk") {
        // 4. Validate attendance rules
        const validation = validateAbsenMasuk(now, currentShift)

        addAbsensi({
          karyawanId: karyawanData.id,
          tanggal: today,
          jamMasuk: now,
          jamPulang: null,
          fotoMasuk: foto,
          fotoPulang: null,
          lokasiMasuk: lokasiUser,
          lokasiPulang: null,
          status: validation.status,
          keterangan: validation.message,
          supervisorId: null,
          isApproved: validation.isApproved,
        })

        setMessage({
          type: validation.status === "terlambat" ? "warning" : "success",
          text: `Absen masuk berhasil! ${validation.message}`,
        })
      } else {
        if (!absenHariIni) {
          setMessage({ type: "error", text: "Anda belum melakukan absen masuk hari ini" })
          setLoading(false)
          return
        }

        const hasApprovedOvertime = lembur.some(
          (l) => l.karyawanId === karyawanData.id && l.tanggal === today && l.status === "approved"
        )
        const validation = validateAbsenPulang(now, currentShift, hasApprovedOvertime)

        addAbsensi({
          ...absenHariIni,
          jamPulang: now,
          fotoPulang: foto,
          lokasiPulang: lokasiUser,
        })

        setMessage({
          type: "success",
          text: `Absen pulang berhasil! ${validation.message}`,
        })
      }
    } catch (err) {
      setMessage({ type: "error", text: "Terjadi kesalahan: " + err.message })
    } finally {
      setLoading(false)
    }
  }

  if (!karyawanData) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-4">
          <AlertTriangle className="h-12 w-12 text-yellow-400 mx-auto" />
          <h2 className="text-xl font-bold text-white">Data Karyawan Tidak Ditemukan</h2>
          <p className="text-white/50">Akun Anda belum terdaftar sebagai karyawan. Hubungi admin.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-lg mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-white">Absensi</h1>
        <p className="text-sm text-white/50">{karyawanData.nama} - {karyawanData.jabatan}</p>
      </div>

      <Card className="bg-[#1a1d27] border-white/10">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-white flex items-center gap-2">
              <Clock className="h-5 w-5 text-blue-400" />
              {currentTime}
            </CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant="info" className="text-xs">
                {getShiftLabel(currentShift)}
              </Badge>
              <Badge variant={absenHariIni ? "success" : "warning"}>
                {absenHariIni ? "Sudah Absen" : "Belum Absen"}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Camera Preview */}
          <div className="relative aspect-[4/3] bg-black rounded-lg overflow-hidden">
            <video ref={videoRef} className="w-full h-full object-cover" playsInline muted />
            {cameraLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                <Loader2 className="h-8 w-8 animate-spin text-white" />
              </div>
            )}
            {!streamRef.current && !cameraLoading && (
              <div className="absolute inset-0 flex items-center justify-center">
                <Button onClick={startCamera} variant="outline" className="gap-2">
                  <Camera className="h-4 w-4" /> Nyalakan Kamera
                </Button>
              </div>
            )}
          </div>

          {/* Photo Preview */}
          {photoPreview && (
            <div className="relative">
              <img src={photoPreview} alt="Preview" className="w-full rounded-lg" />
              <Badge className="absolute top-2 right-2" variant="success">Foto Tersimpan</Badge>
            </div>
          )}

          {/* Location Status */}
          {locationStatus && (
            <div className={`flex items-center gap-2 p-2 rounded-lg ${locationStatus.isValid ? "bg-green-500/10" : "bg-red-500/10"}`}>
              <MapPin className={`h-4 w-4 ${locationStatus.isValid ? "text-green-400" : "text-red-400"}`} />
              <span className={`text-sm ${locationStatus.isValid ? "text-green-400" : "text-red-400"}`}>
                {locationStatus.message}
              </span>
            </div>
          )}

          {/* Message */}
          {message && (
            <div className={`flex items-center gap-2 p-3 rounded-lg ${
              message.type === "success" ? "bg-green-500/10 text-green-400" :
              message.type === "warning" ? "bg-yellow-500/10 text-yellow-400" :
              "bg-red-500/10 text-red-400"
            }`}>
              {message.type === "success" ? <CheckCircle className="h-4 w-4" /> :
               message.type === "warning" ? <AlertTriangle className="h-4 w-4" /> :
               <XCircle className="h-4 w-4" />}
              <span className="text-sm">{message.text}</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-4">
            <Button
              onClick={() => handleAbsen("masuk")}
              disabled={loading || !!absenHariIni?.jamMasuk}
              className="h-16 text-lg bg-green-600 hover:bg-green-700"
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Absen Masuk"}
            </Button>
            <Button
              onClick={() => handleAbsen("pulang")}
              disabled={loading || !absenHariIni?.jamMasuk || !!absenHariIni?.jamPulang}
              className="h-16 text-lg bg-red-600 hover:bg-red-700"
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Absen Pulang"}
            </Button>
          </div>

          {/* Today Summary */}
          {absenHariIni && (
            <div className="p-3 rounded-lg bg-white/5 space-y-1">
              <p className="text-sm text-white/70">Ringkasan Hari Ini:</p>
              <div className="flex justify-between text-sm">
                <span className="text-white/50">Jam Masuk:</span>
                <span className="text-white">{absenHariIni.jamMasuk}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-white/50">Jam Pulang:</span>
                <span className="text-white">{absenHariIni.jamPulang || "-"}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-white/50">Status:</span>
                <Badge variant={absenHariIni.status === "hadir" ? "success" : "warning"}>
                  {absenHariIni.status}
                </Badge>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
