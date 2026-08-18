import { useState, useEffect, useCallback } from "react"

const listeners = new Set()

function notifyAll() {
  listeners.forEach((fn) => {
    try { fn() } catch (e) { /* ignore */ }
  })
}

const STORAGE_KEY = "app_settings"

function loadSettings() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored ? JSON.parse(stored) : {}
  } catch {
    return {}
  }
}

function saveSettings(settings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
  notifyAll()
}

export function useAppSettings() {
  const [settings, setSettings] = useState(loadSettings)

  useEffect(() => {
    const handler = () => setSettings(loadSettings())
    listeners.add(handler)
    return () => listeners.delete(handler)
  }, [])

  const updateSettings = useCallback((updates) => {
    const current = loadSettings()
    saveSettings({ ...current, ...updates })
  }, [])

  return {
    logo: settings.logo || "",
    appName: settings.appName || "Sistem Absensi",
    companyName: settings.companyName || "PT. Perusahaan",
    companySubtitle: settings.companySubtitle || "Sistem Manajemen Karyawan",
    theme: settings.theme || "dark",
    updateSettings,
  }
}
