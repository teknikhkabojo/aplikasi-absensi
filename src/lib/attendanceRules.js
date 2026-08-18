const SHIFTS = {
  "1": {
    masuk: "08:00",
    pulang: "16:00",
    istirahatMulai: "12:00",
    istirahatSelesai: "13:00",
    toleransiMenit: 5,
  },
  "2": {
    masuk: "20:00",
    pulang: "04:00",
    istirahatMulai: "00:00",
    istirahatSelesai: "01:00",
    toleransiMenit: 5,
  },
}

function timeToMinutes(time) {
  const [h, m] = time.split(":").map(Number)
  return h * 60 + m
}

function minutesToTime(minutes) {
  const h = Math.floor(minutes / 60) % 24
  const m = minutes % 60
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`
}

function isTimeBetween(time, start, end) {
  const t = timeToMinutes(time)
  const s = timeToMinutes(start)
  const e = timeToMinutes(end)
  if (s < e) return t >= s && t <= e
  return t >= s || t <= e
}

function hitungMingguSejakRef(tanggal, refDate) {
  const tgl = new Date(tanggal)
  const ref = new Date(refDate)
  const diffMs = tgl - ref
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  return Math.floor(diffDays / 7)
}

export function getCurrentShift(karyawan, tanggal, shiftSchedules, rotationConfig) {
  const override = shiftSchedules.find(
    (s) =>
      s.karyawanId === karyawan.id &&
      s.startDate <= tanggal &&
      (!s.endDate || s.endDate >= tanggal)
  )
  if (override) return override.shift

  if (karyawan.shiftType === "tetap_pagi") return "1"

  if (!rotationConfig || !rotationConfig.rotationRefDate) return karyawan.shift === "2" ? "2" : "1"

  const mingguKe = hitungMingguSejakRef(tanggal, rotationConfig.rotationRefDate)
  const isGenap = mingguKe % 2 === 0

  if (rotationConfig.rotationRefShift === "1") {
    return isGenap ? "1" : "2"
  } else {
    return isGenap ? "2" : "1"
  }
}

export function getShiftLabel(shift) {
  return shift === "1" ? "Shift 1 (08:00-16:00)" : "Shift 2 (20:00-04:00)"
}

export function getShiftShortLabel(shift) {
  return shift === "1" ? "Pagi" : "Malam"
}

export function validateAbsenMasuk(jamMasuk, shift) {
  const config = SHIFTS[shift]
  if (!config) return { status: "error", message: "Shift tidak valid" }

  const jamMasukMenit = timeToMinutes(jamMasuk)
  const jamNormal = timeToMinutes(config.masuk)
  const jamToleransi = timeToMinutes(config.masuk) + config.toleransiMenit

  if (jamMasukMenit <= jamNormal) {
    return { status: "hadir", isApproved: true, message: "Tepat waktu" }
  }
  if (jamMasukMenit <= jamToleransi) {
    return { status: "hadir", isApproved: true, message: "Masih dalam toleransi" }
  }
  return {
    status: "terlambat",
    isApproved: false,
    keterlambatanMenit: jamMasukMenit - jamNormal,
    message: `Terlambat ${jamMasukMenit - jamNormal} menit. Menunggu approval supervisor.`,
  }
}

export function validateAbsenPulang(jamPulang, shift, hasApprovedOvertime) {
  const config = SHIFTS[shift]
  if (!config) return { status: "error", message: "Shift tidak valid" }

  const jamPulangMenit = timeToMinutes(jamPulang)
  const jamNormal = timeToMinutes(config.pulang)

  if (shift === "2" && timeToMinutes(config.pulang) < timeToMinutes(config.masuk)) {
    if (jamPulangMenit >= jamNormal || jamPulangMenit <= timeToMinutes(config.masuk)) {
      if (hasApprovedOvertime) {
        return { status: "lembur", hitungLembur: true, message: "Pulang dengan lembur" }
      }
      return { status: "normal", hitungLembur: false, message: "Pulang normal" }
    }
    return { status: "pulangAwal", message: "Pulang sebelum jam normal" }
  }

  if (jamPulangMenit >= jamNormal) {
    if (hasApprovedOvertime) {
      return { status: "lembur", hitungLembur: true, message: "Pulang dengan lembur" }
    }
    return { status: "normal", hitungLembur: false, message: "Pulang normal" }
  }
  return { status: "pulangAwal", message: "Pulang sebelum jam normal" }
}

export function calculateOvertimeHours(jamMulai, jamSelesai, shift) {
  const config = SHIFTS[shift]
  const pulangMenit = timeToMinutes(config.pulang)
  const mulaiMenit = timeToMinutes(jamMulai)
  const selesaiMenit = timeToMinutes(jamSelesai)

  let overtimeMenit = 0

  if (shift === "1") {
    if (mulaiMenit >= pulangMenit) {
      overtimeMenit = selesaiMenit - mulaiMenit
    } else {
      overtimeMenit = selesaiMenit - pulangMenit
    }
  } else {
    if (selesaiMenit > pulangMenit && mulaiMenit > pulangMenit) {
      overtimeMenit = selesaiMenit - mulaiMenit
    } else if (selesaiMenit > pulangMenit) {
      overtimeMenit = selesaiMenit - pulangMenit
    } else if (mulaiMenit < pulangMenit) {
      overtimeMenit = (24 * 60 - pulangMenit) + selesaiMenit
    }
  }

  return Math.max(0, overtimeMenit / 60)
}

export function getShiftConfig(shift) {
  return SHIFTS[shift] || SHIFTS["1"]
}

export function getAllShifts() {
  return SHIFTS
}

export function getPeriodeGaji(date) {
  const d = new Date(date)
  const year = d.getFullYear()
  const month = d.getMonth()
  const day = d.getDate()

  if (day >= 16) {
    return {
      mulai: `${year}-${String(month + 1).padStart(2, "0")}-16`,
      selesai: `${year}-${String(month + 2).padStart(2, "0")}-15`,
      label: `${["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"][month]} 16 - ${["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"][month + 1 || 0]} 15`,
    }
  } else {
    const prevMonth = month === 0 ? 11 : month - 1
    const prevYear = month === 0 ? year - 1 : year
    return {
      mulai: `${prevYear}-${String(prevMonth + 1).padStart(2, "0")}-16`,
      selesai: `${year}-${String(month + 1).padStart(2, "0")}-15`,
      label: `${["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"][prevMonth]} 16 - ${["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"][month]} 15`,
    }
  }
}

export { SHIFTS, timeToMinutes, minutesToTime, isTimeBetween }
