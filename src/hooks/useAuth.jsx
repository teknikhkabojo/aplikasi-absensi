import { createContext, useContext, useEffect, useState } from "react"
import { onAuthStateChanged, signOut as fbSignOut } from "firebase/auth"
import { auth, hasFirebaseConfig } from "@/firebase"
import { GAS_URL, API_KEY } from "@/config"
import { generateId } from "@/lib/utils"

const AuthContext = createContext(null)

const ADMIN_EMAILS = (import.meta.env.VITE_ADMIN_EMAILS || "")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean)

async function fetchGasUsers() {
  if (!GAS_URL) return []
  try {
    const sep = GAS_URL.includes("?") ? "&" : "?"
    const url = `${GAS_URL}${sep}entity=users&apiKey=${API_KEY}`
    const res = await fetch(url)
    const json = await res.json()
    return Array.isArray(json) ? json : []
  } catch {
    return []
  }
}

async function createGasUser(fbUser) {
  if (!GAS_URL) return null
  try {
    const data = {
      id: generateId(),
      email: fbUser.email,
      displayName: fbUser.displayName || fbUser.email.split("@")[0],
      role: ADMIN_EMAILS.includes(fbUser.email) ? "admin" : "karyawan",
      disabled: false,
    }
    const sep = GAS_URL.includes("?") ? "&" : "?"
    const payload = encodeURIComponent(JSON.stringify({ action: "add", data }))
    await fetch(`${GAS_URL}${sep}entity=users&apiKey=${API_KEY}&payload=${payload}`)
    return data
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!hasFirebaseConfig) {
      setLoading(false)
      return
    }

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser)
      if (fbUser) {
        const users = await fetchGasUsers()
        let found = users.find((u) => u.email && u.email.toLowerCase() === fbUser.email.toLowerCase())

        if (!found) {
          found = await createGasUser(fbUser)
        }

        if (found) {
          const role = ADMIN_EMAILS.includes(fbUser.email) ? "admin" : found.role
          setProfile({ ...found, role })
        } else {
          setProfile({
            id: fbUser.uid,
            email: fbUser.email,
            displayName: fbUser.displayName || fbUser.email.split("@")[0],
            role: ADMIN_EMAILS.includes(fbUser.email) ? "admin" : "karyawan",
          })
        }
      } else {
        setProfile(null)
      }
      setLoading(false)
    })
    return unsubscribe
  }, [])

  const signOut = () => {
    if (!hasFirebaseConfig) return
    return fbSignOut(auth)
  }

  const value = {
    user,
    profile,
    loading,
    signOut,
    isAdmin: profile?.role === "admin",
    isKeuangan: profile?.role === "keuangan" || profile?.role === "admin",
    isSupervisor: profile?.role === "supervisor" || profile?.role === "admin",
    isKaryawan: profile?.role === "karyawan",
    canEdit: profile?.role !== "viewer" && profile?.role !== "pending",
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}
