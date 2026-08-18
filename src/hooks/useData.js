import { useState, useEffect, useCallback } from "react"
import {
  mockKaryawan,
  mockAbsensi,
  mockLembur,
  mockIjin,
  mockGaji,
  mockLokasi,
  mockShiftSchedule,
  defaultRotationConfig,
  defaultPotonganConfig,
} from "@/data/mockData"
import { generateId } from "@/lib/utils"

let toastFn = null
export function registerToast(fn) { toastFn = fn }
function showToast(title) { if (toastFn) toastFn({ title }) }

const listeners = new Set()

let karyawanList = [...mockKaryawan]
let absensiList = [...mockAbsensi]
let lemburList = [...mockLembur]
let ijinList = [...mockIjin]
let gajiList = [...mockGaji]
let lokasiList = [...mockLokasi]
let shiftScheduleList = [...mockShiftSchedule]

let rotationConfig = (() => {
  try { return JSON.parse(localStorage.getItem("rotationConfig")) || { ...defaultRotationConfig } } catch { return { ...defaultRotationConfig } }
})()
let potonganConfig = (() => {
  try { return JSON.parse(localStorage.getItem("potonganConfig")) || { ...defaultPotonganConfig } } catch { return { ...defaultPotonganConfig } }
})()

function notifyAll() {
  listeners.forEach((fn) => {
    try { fn() } catch (e) { /* ignore */ }
  })
}

export function subscribeData(callback) {
  listeners.add(callback)
  return () => listeners.delete(callback)
}

export function useKaryawan() {
  const [data, setData] = useState(karyawanList)
  const refresh = useCallback(() => setData([...karyawanList]), [])
  useEffect(() => { const unsub = subscribeData(refresh); return unsub }, [refresh])

  const add = useCallback((item) => {
    const newItem = { ...item, id: item.id || generateId(), createdAt: new Date().toISOString() }
    karyawanList.push(newItem)
    notifyAll()
    showToast("Karyawan ditambahkan")
    return newItem
  }, [])

  const update = useCallback((id, updates) => {
    const idx = karyawanList.findIndex((k) => k.id === id)
    if (idx !== -1) {
      karyawanList[idx] = { ...karyawanList[idx], ...updates }
      notifyAll()
      showToast("Karyawan diperbarui")
    }
  }, [])

  const remove = useCallback((id) => {
    karyawanList = karyawanList.filter((k) => k.id !== id)
    notifyAll()
    showToast("Karyawan dihapus")
  }, [])

  return { data, add, update, remove, refresh }
}

export function useAbsensi() {
  const [data, setData] = useState(absensiList)
  const refresh = useCallback(() => setData([...absensiList]), [])
  useEffect(() => { const unsub = subscribeData(refresh); return unsub }, [refresh])

  const add = useCallback((item) => {
    const existing = absensiList.find(
      (a) => a.karyawanId === item.karyawanId && a.tanggal === item.tanggal
    )
    if (existing) {
      if (item.jamPulang) {
        existing.jamPulang = item.jamPulang
        existing.fotoPulang = item.fotoPulang
        existing.lokasiPulang = item.lokasiPulang
      }
      notifyAll()
      return existing
    }
    const newItem = { ...item, id: item.id || generateId(), createdAt: new Date().toISOString() }
    absensiList.push(newItem)
    notifyAll()
    showToast("Absensi tercatat")
    return newItem
  }, [])

  const update = useCallback((id, updates) => {
    const idx = absensiList.findIndex((a) => a.id === id)
    if (idx !== -1) {
      absensiList[idx] = { ...absensiList[idx], ...updates }
      notifyAll()
    }
  }, [])

  return { data, add, update, refresh }
}

export function useShiftSchedule() {
  const [data, setData] = useState(shiftScheduleList)
  const refresh = useCallback(() => setData([...shiftScheduleList]), [])
  useEffect(() => { const unsub = subscribeData(refresh); return unsub }, [refresh])

  const add = useCallback((item) => {
    const newItem = { ...item, id: item.id || generateId(), createdAt: new Date().toISOString() }
    shiftScheduleList.push(newItem)
    notifyAll()
    showToast("Jadwal shift ditambahkan")
    return newItem
  }, [])

  const update = useCallback((id, updates) => {
    const idx = shiftScheduleList.findIndex((s) => s.id === id)
    if (idx !== -1) {
      shiftScheduleList[idx] = { ...shiftScheduleList[idx], ...updates }
      notifyAll()
    }
  }, [])

  const remove = useCallback((id) => {
    shiftScheduleList = shiftScheduleList.filter((s) => s.id !== id)
    notifyAll()
    showToast("Jadwal shift dihapus")
  }, [])

  const cancelAll = useCallback((karyawanId) => {
    shiftScheduleList = shiftScheduleList.map((s) => {
      if (s.karyawanId === karyawanId && !s.endDate) {
        const today = new Date().toISOString().split("T")[0]
        return { ...s, endDate: today }
      }
      return s
    })
    notifyAll()
  }, [])

  return { data, add, update, remove, cancelAll, refresh }
}

export function useRotationConfig() {
  const [data, setData] = useState(rotationConfig)
  const refresh = useCallback(() => setData({ ...rotationConfig }), [])
  useEffect(() => { const unsub = subscribeData(refresh); return unsub }, [refresh])

  const update = useCallback((updates) => {
    rotationConfig = { ...rotationConfig, ...updates }
    localStorage.setItem("rotationConfig", JSON.stringify(rotationConfig))
    notifyAll()
    showToast("Setting rotasi diperbarui")
  }, [])

  return { data, update, refresh }
}

export function usePotonganConfig() {
  const [data, setData] = useState(potonganConfig)
  const refresh = useCallback(() => setData({ ...potonganConfig }), [])
  useEffect(() => { const unsub = subscribeData(refresh); return unsub }, [refresh])

  const update = useCallback((updates) => {
    potonganConfig = { ...potonganConfig, ...updates }
    localStorage.setItem("potonganConfig", JSON.stringify(potonganConfig))
    notifyAll()
    showToast("Setting potongan diperbarui")
  }, [])

  return { data, update, refresh }
}

export function useLembur() {
  const [data, setData] = useState(lemburList)
  const refresh = useCallback(() => setData([...lemburList]), [])
  useEffect(() => { const unsub = subscribeData(refresh); return unsub }, [refresh])

  const add = useCallback((item) => {
    const newItem = { ...item, id: item.id || generateId(), status: "pending", createdAt: new Date().toISOString() }
    lemburList.push(newItem)
    notifyAll()
    showToast("Pengajuan lembur dikirim")
    return newItem
  }, [])

  const approve = useCallback((id, supervisorId) => {
    const idx = lemburList.findIndex((l) => l.id === id)
    if (idx !== -1) {
      lemburList[idx] = { ...lemburList[idx], status: "approved", supervisorId, approvedAt: new Date().toISOString() }
      notifyAll()
      showToast("Lembur disetujui")
    }
  }, [])

  const reject = useCallback((id, supervisorId) => {
    const idx = lemburList.findIndex((l) => l.id === id)
    if (idx !== -1) {
      lemburList[idx] = { ...lemburList[idx], status: "rejected", supervisorId, approvedAt: new Date().toISOString() }
      notifyAll()
      showToast("Lembur ditolak")
    }
  }, [])

  return { data, add, approve, reject, refresh }
}

export function useIjin() {
  const [data, setData] = useState(ijinList)
  const refresh = useCallback(() => setData([...ijinList]), [])
  useEffect(() => { const unsub = subscribeData(refresh); return unsub }, [refresh])

  const add = useCallback((item) => {
    const newItem = { ...item, id: item.id || generateId(), status: "pending", createdAt: new Date().toISOString() }
    ijinList.push(newItem)
    notifyAll()
    showToast("Pengajuan ijin dikirim")
    return newItem
  }, [])

  const approve = useCallback((id, supervisorId) => {
    const idx = ijinList.findIndex((i) => i.id === id)
    if (idx !== -1) {
      ijinList[idx] = { ...ijinList[idx], status: "approved", supervisorId }
      notifyAll()
      showToast("Ijin disetujui")
    }
  }, [])

  const reject = useCallback((id, supervisorId) => {
    const idx = ijinList.findIndex((i) => i.id === id)
    if (idx !== -1) {
      ijinList[idx] = { ...ijinList[idx], status: "rejected", supervisorId }
      notifyAll()
      showToast("Ijin ditolak")
    }
  }, [])

  return { data, add, approve, reject, refresh }
}

export function useGaji() {
  const [data, setData] = useState(gajiList)
  const refresh = useCallback(() => setData([...gajiList]), [])
  useEffect(() => { const unsub = subscribeData(refresh); return unsub }, [refresh])

  const add = useCallback((item) => {
    const existing = gajiList.find(
      (g) => g.karyawanId === item.karyawanId && g.periodeMulai === item.periodeMulai
    )
    if (existing) {
      Object.assign(existing, item)
      notifyAll()
      showToast("Gaji diperbarui")
      return existing
    }
    const newItem = { ...item, id: item.id || generateId(), createdAt: new Date().toISOString() }
    gajiList.push(newItem)
    notifyAll()
    showToast("Gaji disimpan")
    return newItem
  }, [])

  const update = useCallback((id, updates) => {
    const idx = gajiList.findIndex((g) => g.id === id)
    if (idx !== -1) {
      gajiList[idx] = { ...gajiList[idx], ...updates }
      notifyAll()
    }
  }, [])

  return { data, add, update, refresh }
}

export function useLokasi() {
  const [data, setData] = useState(lokasiList)
  const refresh = useCallback(() => setData([...lokasiList]), [])
  useEffect(() => { const unsub = subscribeData(refresh); return unsub }, [refresh])

  const add = useCallback((item) => {
    const newItem = { ...item, id: item.id || generateId() }
    lokasiList.push(newItem)
    notifyAll()
    return newItem
  }, [])

  const update = useCallback((id, updates) => {
    const idx = lokasiList.findIndex((l) => l.id === id)
    if (idx !== -1) {
      lokasiList[idx] = { ...lokasiList[idx], ...updates }
      notifyAll()
    }
  }, [])

  return { data, add, update, refresh }
}

export function refreshAllData() {
  notifyAll()
}
