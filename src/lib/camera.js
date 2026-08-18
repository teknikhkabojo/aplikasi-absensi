export async function capturePhoto() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: "user",
        width: { ideal: 640 },
        height: { ideal: 480 },
      },
    })

    const video = document.createElement("video")
    video.srcObject = stream
    video.setAttribute("playsinline", "true")
    await video.play()

    await new Promise((r) => setTimeout(r, 500))

    const canvas = document.createElement("canvas")
    canvas.width = video.videoWidth || 640
    canvas.height = video.videoHeight || 480
    const ctx = canvas.getContext("2d")
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

    const timestamp = new Date().toISOString().replace(/[:.]/g, "-")
    ctx.fillStyle = "white"
    ctx.font = "bold 14px Arial"
    ctx.fillText(new Date().toLocaleString("id-ID"), 10, canvas.height - 10)

    const photo = canvas.toDataURL("image/jpeg", 0.8)

    stream.getTracks().forEach((track) => track.stop())
    return photo
  } catch (error) {
    if (error.name === "NotAllowedError") {
      throw new Error("Izin kamera ditolak. Aktifkan akses kamera di browser.")
    }
    if (error.name === "NotFoundError") {
      throw new Error("Kamera tidak ditemukan. Pastikan device memiliki kamera.")
    }
    throw new Error("Gagal mengambil foto: " + error.message)
  }
}

export async function startCameraPreview(videoElement) {
  const stream = await navigator.mediaDevices.getUserMedia({
    video: {
      facingMode: "user",
      width: { ideal: 640 },
      height: { ideal: 480 },
    },
  })
  videoElement.srcObject = stream
  await videoElement.play()
  return stream
}

export function stopCameraPreview(stream) {
  if (stream) {
    stream.getTracks().forEach((track) => track.stop())
  }
}
