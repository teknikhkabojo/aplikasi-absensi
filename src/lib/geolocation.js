export function getCurrentPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocation tidak didukung browser ini"))
      return
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
        })
      },
      (error) => {
        switch (error.code) {
          case error.PERMISSION_DENIED:
            reject(new Error("Izin lokasi ditolak. Aktifkan GPS di browser."))
            break
          case error.POSITION_UNAVAILABLE:
            reject(new Error("Informasi lokasi tidak tersedia."))
            break
          case error.TIMEOUT:
            reject(new Error("Permintaan lokasi timeout. Coba lagi."))
            break
          default:
            reject(new Error("Gagal mendapatkan lokasi."))
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    )
  })
}

export function calculateDistance(lat1, lng1, lat2, lng2) {
  const R = 6371000
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLng = ((lng2 - lng1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

export function validateLocation(userLat, userLng, officeLat, officeLng, radius = 300) {
  const distance = calculateDistance(userLat, userLng, officeLat, officeLng)
  return {
    isValid: distance <= radius,
    distance: Math.round(distance),
    message:
      distance <= radius
        ? `Lokasi valid (${Math.round(distance)}m dari kantor)`
        : `Lokasi terlalu jauh (${Math.round(distance)}m, max ${radius}m)`,
  }
}
