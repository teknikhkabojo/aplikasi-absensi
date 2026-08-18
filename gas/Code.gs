function doGet(e) {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json",
  }

  if (e.method === "OPTIONS") {
    return ContentService.createTextOutput("").setMimeType(ContentService.MimeType.TEXT).setHeaders(headers)
  }

  if (!validateApiKey(e)) {
    return ContentService.createTextOutput(JSON.stringify({ error: "Invalid API key" })).setMimeType(ContentService.MimeType.JSON).setHeaders(headers)
  }

  const action = e.parameter.action || "list"
  const entity = e.parameter.entity || ""

  try {
    let result
    switch (entity) {
      case "users":
        result = handleUsers(e)
        break
      case "karyawan":
        result = handleKaryawan(e)
        break
      case "absensi":
        result = handleAbsensi(e)
        break
      case "lembur":
        result = handleLembur(e)
        break
      case "ijin":
        result = handleIjin(e)
        break
      case "gaji":
        result = handleGaji(e)
        break
      case "lokasi":
        result = handleLokasi(e)
        break
      case "shiftSchedule":
        result = handleShiftSchedule(e)
        break
      case "rotationConfig":
        result = handleRotationConfig(e)
        break
      case "potonganConfig":
        result = handlePotonganConfig(e)
        break
      case "createFirebaseUser":
        result = handleCreateFirebaseUser(e)
        break
      case "batchCreateFirebaseUsers":
        result = handleBatchCreateFirebaseUsers(e)
        break
      case "ping":
        result = { status: "ok" }
        break
      default:
        result = { error: "Unknown entity: " + entity }
    }
    return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON).setHeaders(headers)
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ error: err.message })).setMimeType(ContentService.MimeType.JSON).setHeaders(headers)
  }
}

function doPost(e) {
  return doGet(e)
}

// ==================== API KEY VALIDATION ====================

function validateApiKey(e) {
  var configKey = PropertiesService.getScriptProperties().getProperty("API_KEY")
  if (!configKey) return true // belum diset, skip validasi
  var requestKey = e.parameter.apiKey || ""
  return requestKey === configKey
}

// ==================== HELPER FUNCTIONS ====================

function getOrCreateSheet(name, headers) {
  var ss = SpreadsheetApp.getActiveSpreadsheet()
  var sheet = ss.getSheetByName(name)
  if (!sheet) {
    sheet = ss.insertSheet(name)
  }
  var existingHeaders = sheet.getRange(1, 1, 1, headers.length).getValues()[0]
  if (existingHeaders[0] === "" || existingHeaders.length === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers])
  }
  return sheet
}

function findAllRows(sheet, searchCol, searchVal) {
  var data = sheet.getDataRange().getValues()
  var rows = []
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][searchCol]) === String(searchVal)) {
      rows.push({ row: i + 1, data: data[i] })
    }
  }
  return rows
}

function findRow(sheet, searchCol, searchVal) {
  var results = findAllRows(sheet, searchCol, searchVal)
  return results.length > 0 ? results[0] : null
}

function generateId() {
  return Utilities.getUuid().replace(/-/g, "").substring(0, 16)
}

// ==================== USERS ====================

function handleUsers(e) {
  var sheet = getOrCreateSheet("users", ["id", "email", "displayName", "role", "disabled"])
  var payload = e.parameter.payload ? JSON.parse(e.parameter.payload) : null

  if (payload && payload.action === "add") {
    var d = payload.data
    sheet.appendRow([d.id || generateId(), d.email, d.displayName, d.role || "karyawan", "false"])
    return { status: "ok" }
  }

  if (payload && payload.action === "update") {
    var row = findRow(sheet, 0, payload.id)
    if (row) {
      var keys = ["id", "email", "displayName", "role", "disabled"]
      keys.forEach(function(key, i) {
        if (payload.data[key] !== undefined) {
          sheet.getRange(row.row, i + 1).setValue(String(payload.data[key]))
        }
      })
    }
    return { status: "ok" }
  }

  if (payload && payload.action === "delete") {
    var rowDel = findRow(sheet, 0, payload.id)
    if (rowDel) sheet.deleteRow(rowDel.row)
    return { status: "ok" }
  }

  var data = sheet.getDataRange().getValues()
  return data.slice(1).map(function(r) {
    return { id: r[0], email: r[1], displayName: r[2], role: r[3], disabled: String(r[4]) === "true" }
  })
}

// ==================== KARYAWAN ====================
// Kolom: id, nik, nama, email, noHp, jabatan, departemen, shiftType, gajiPokok, tunjangan, potongan, foto, status, supervisorId, createdAt

function handleKaryawan(e) {
  var headers = ["id", "nik", "nama", "email", "noHp", "jabatan", "departemen", "shiftType", "gajiPokok", "tunjangan", "potongan", "foto", "status", "supervisorId", "createdAt"]
  var sheet = getOrCreateSheet("karyawan", headers)
  var payload = e.parameter.payload ? JSON.parse(e.parameter.payload) : null

  if (payload && payload.action === "add") {
    var d = payload.data
    sheet.appendRow([
      d.id || generateId(), d.nik, d.nama, d.email, d.noHp, d.jabatan, d.departemen,
      d.shiftType || "rotating", Number(d.gajiPokok) || 0, Number(d.tunjangan) || 0,
      Number(d.potongan) || 0, d.foto || "", d.status || "active", d.supervisorId || "",
      d.createdAt || new Date().toISOString()
    ])
    return { status: "ok" }
  }

  if (payload && payload.action === "update") {
    var row = findRow(sheet, 0, payload.id)
    if (row) {
      headers.forEach(function(key, i) {
        if (payload.data[key] !== undefined) sheet.getRange(row.row, i + 1).setValue(payload.data[key])
      })
    }
    return { status: "ok" }
  }

  if (payload && payload.action === "delete") {
    var rowDel = findRow(sheet, 0, payload.id)
    if (rowDel) sheet.deleteRow(rowDel.row)
    return { status: "ok" }
  }

  var data = sheet.getDataRange().getValues()
  return data.slice(1).map(function(r) {
    return {
      id: r[0], nik: r[1], nama: r[2], email: r[3], noHp: r[4], jabatan: r[5],
      departemen: r[6], shiftType: r[7] || "rotating", gajiPokok: Number(r[8]) || 0,
      tunjangan: Number(r[9]) || 0, potongan: Number(r[10]) || 0, foto: r[11],
      status: r[12], supervisorId: r[13], createdAt: r[14]
    }
  })
}

// ==================== ABSENSI ====================

function handleAbsensi(e) {
  var headers = ["id", "karyawanId", "tanggal", "jamMasuk", "jamPulang", "fotoMasuk", "fotoPulang", "lokasiMasuk", "lokasiPulang", "status", "keterangan", "supervisorId", "isApproved", "createdAt"]
  var sheet = getOrCreateSheet("absensi", headers)
  var payload = e.parameter.payload ? JSON.parse(e.parameter.payload) : null

  if (payload && payload.action === "add") {
    var d = payload.data
    sheet.appendRow([
      d.id || generateId(), d.karyawanId, d.tanggal, d.jamMasuk, d.jamPulang || "",
      d.fotoMasuk || "", d.fotoPulang || "",
      typeof d.lokasiMasuk === "object" ? JSON.stringify(d.lokasiMasuk) : (d.lokasiMasuk || ""),
      typeof d.lokasiPulang === "object" ? JSON.stringify(d.lokasiPulang) : (d.lokasiPulang || ""),
      d.status, d.keterangan || "", d.supervisorId || "",
      d.isApproved ? "true" : "false", d.createdAt || new Date().toISOString()
    ])
    return { status: "ok" }
  }

  if (payload && payload.action === "update") {
    var row = findRow(sheet, 0, payload.id)
    if (row) {
      headers.forEach(function(key, i) {
        if (payload.data[key] !== undefined) {
          var val = payload.data[key]
          if (typeof val === "object") val = JSON.stringify(val)
          if (typeof val === "boolean") val = val ? "true" : "false"
          sheet.getRange(row.row, i + 1).setValue(val)
        }
      })
    }
    return { status: "ok" }
  }

  var data = sheet.getDataRange().getValues()
  return data.slice(1).map(function(r) {
    var lokasiMasuk = r[7]
    var lokasiPulang = r[8]
    try { lokasiMasuk = JSON.parse(r[7]) } catch(e) {}
    try { lokasiPulang = JSON.parse(r[8]) } catch(e) {}
    return {
      id: r[0], karyawanId: r[1], tanggal: r[2], jamMasuk: r[3], jamPulang: r[4],
      fotoMasuk: r[5], fotoPulang: r[6], lokasiMasuk: lokasiMasuk, lokasiPulang: lokasiPulang,
      status: r[9], keterangan: r[10], supervisorId: r[11], isApproved: String(r[12]) === "true", createdAt: r[13]
    }
  })
}

// ==================== LEMBUR ====================

function handleLembur(e) {
  var headers = ["id", "karyawanId", "tanggal", "jamMulai", "jamSelesai", "durasi", "keterangan", "status", "supervisorId", "approvedAt", "createdAt"]
  var sheet = getOrCreateSheet("lembur", headers)
  var payload = e.parameter.payload ? JSON.parse(e.parameter.payload) : null

  if (payload && payload.action === "add") {
    var d = payload.data
    sheet.appendRow([
      d.id || generateId(), d.karyawanId, d.tanggal, d.jamMulai, d.jamSelesai,
      Number(d.durasi) || 0, d.keterangan || "", d.status || "pending",
      d.supervisorId || "", d.approvedAt || "", d.createdAt || new Date().toISOString()
    ])
    return { status: "ok" }
  }

  if (payload && payload.action === "update") {
    var row = findRow(sheet, 0, payload.id)
    if (row) {
      headers.forEach(function(key, i) {
        if (payload.data[key] !== undefined) sheet.getRange(row.row, i + 1).setValue(payload.data[key])
      })
    }
    return { status: "ok" }
  }

  var data = sheet.getDataRange().getValues()
  return data.slice(1).map(function(r) {
    return {
      id: r[0], karyawanId: r[1], tanggal: r[2], jamMulai: r[3], jamSelesai: r[4],
      durasi: Number(r[5]) || 0, keterangan: r[6], status: r[7], supervisorId: r[8],
      approvedAt: r[9], createdAt: r[10]
    }
  })
}

// ==================== IJIN ====================

function handleIjin(e) {
  var headers = ["id", "karyawanId", "jenis", "tanggal", "keterangan", "bukti", "status", "supervisorId", "createdAt"]
  var sheet = getOrCreateSheet("ijin", headers)
  var payload = e.parameter.payload ? JSON.parse(e.parameter.payload) : null

  if (payload && payload.action === "add") {
    var d = payload.data
    sheet.appendRow([
      d.id || generateId(), d.karyawanId, d.jenis, d.tanggal, d.keterangan || "",
      d.bukti || "", d.status || "pending", d.supervisorId || "", d.createdAt || new Date().toISOString()
    ])
    return { status: "ok" }
  }

  if (payload && payload.action === "update") {
    var row = findRow(sheet, 0, payload.id)
    if (row) {
      headers.forEach(function(key, i) {
        if (payload.data[key] !== undefined) sheet.getRange(row.row, i + 1).setValue(payload.data[key])
      })
    }
    return { status: "ok" }
  }

  var data = sheet.getDataRange().getValues()
  return data.slice(1).map(function(r) {
    return {
      id: r[0], karyawanId: r[1], jenis: r[2], tanggal: r[3], keterangan: r[4],
      bukti: r[5], status: r[6], supervisorId: r[7], createdAt: r[8]
    }
  })
}

// ==================== GAJI ====================
// Kolom: id, karyawanId, periodeMulai, periodeSelesai, gajiPokok, tunjangan, lembur, jamLembur, potongan, potonganTerlambat, potonganAlpha, absen, terlambat, alpha, totalGaji, status, inputBy, createdAt

function handleGaji(e) {
  var headers = ["id", "karyawanId", "periodeMulai", "periodeSelesai", "gajiPokok", "tunjangan", "lembur", "jamLembur", "potongan", "potonganTerlambat", "potonganAlpha", "absen", "terlambat", "alpha", "totalGaji", "status", "inputBy", "createdAt"]
  var sheet = getOrCreateSheet("gaji", headers)
  var payload = e.parameter.payload ? JSON.parse(e.parameter.payload) : null

  if (payload && payload.action === "add") {
    var d = payload.data
    sheet.appendRow([
      d.id || generateId(), d.karyawanId, d.periodeMulai, d.periodeSelesai,
      Number(d.gajiPokok) || 0, Number(d.tunjangan) || 0, Number(d.lembur) || 0,
      Number(d.jamLembur) || 0, Number(d.potongan) || 0, Number(d.potonganTerlambat) || 0,
      Number(d.potonganAlpha) || 0, Number(d.absen) || 0, Number(d.terlambat) || 0,
      Number(d.alpha) || 0, Number(d.totalGaji) || 0, d.status || "draft",
      d.inputBy || "", d.createdAt || new Date().toISOString()
    ])
    return { status: "ok" }
  }

  if (payload && payload.action === "update") {
    var row = findRow(sheet, 0, payload.id)
    if (row) {
      headers.forEach(function(key, i) {
        if (payload.data[key] !== undefined) sheet.getRange(row.row, i + 1).setValue(payload.data[key])
      })
    }
    return { status: "ok" }
  }

  var data = sheet.getDataRange().getValues()
  return data.slice(1).map(function(r) {
    return {
      id: r[0], karyawanId: r[1], periodeMulai: r[2], periodeSelesai: r[3],
      gajiPokok: Number(r[4]) || 0, tunjangan: Number(r[5]) || 0, lembur: Number(r[6]) || 0,
      jamLembur: Number(r[7]) || 0, potongan: Number(r[8]) || 0,
      potonganTerlambat: Number(r[9]) || 0, potonganAlpha: Number(r[10]) || 0,
      absen: Number(r[11]) || 0, terlambat: Number(r[12]) || 0, alpha: Number(r[13]) || 0,
      totalGaji: Number(r[14]) || 0, status: r[15], inputBy: r[16], createdAt: r[17]
    }
  })
}

// ==================== LOKASI ====================

function handleLokasi(e) {
  var headers = ["id", "nama", "lat", "lng", "radius", "isActive"]
  var sheet = getOrCreateSheet("lokasi", headers)
  var payload = e.parameter.payload ? JSON.parse(e.parameter.payload) : null

  if (payload && payload.action === "add") {
    var d = payload.data
    sheet.appendRow([
      d.id || generateId(), d.nama, Number(d.lat), Number(d.lng),
      Number(d.radius) || 300, d.isActive === true || d.isActive === "true" ? "true" : "false"
    ])
    return { status: "ok" }
  }

  if (payload && payload.action === "update") {
    var row = findRow(sheet, 0, payload.id)
    if (row) {
      headers.forEach(function(key, i) {
        if (payload.data[key] !== undefined) {
          var val = payload.data[key]
          if (typeof val === "boolean") val = val ? "true" : "false"
          sheet.getRange(row.row, i + 1).setValue(val)
        }
      })
    }
    return { status: "ok" }
  }

  var data = sheet.getDataRange().getValues()
  return data.slice(1).map(function(r) {
    return {
      id: r[0], nama: r[1], lat: Number(r[2]), lng: Number(r[3]),
      radius: Number(r[4]) || 300, isActive: String(r[5]) === "true"
    }
  })
}

// ==================== SHIFT SCHEDULE ====================
// Kolom: id, karyawanId, date, shift, isOverride, createdAt

function handleShiftSchedule(e) {
  var headers = ["id", "karyawanId", "date", "shift", "isOverride", "createdAt"]
  var sheet = getOrCreateSheet("shiftSchedule", headers)
  var payload = e.parameter.payload ? JSON.parse(e.parameter.payload) : null

  if (payload && payload.action === "add") {
    var d = payload.data
    sheet.appendRow([
      d.id || generateId(), d.karyawanId, d.date, d.shift,
      d.isOverride ? "true" : "false", d.createdAt || new Date().toISOString()
    ])
    return { status: "ok" }
  }

  if (payload && payload.action === "update") {
    var row = findRow(sheet, 0, payload.id)
    if (row) {
      headers.forEach(function(key, i) {
        if (payload.data[key] !== undefined) {
          var val = payload.data[key]
          if (typeof val === "boolean") val = val ? "true" : "false"
          sheet.getRange(row.row, i + 1).setValue(val)
        }
      })
    }
    return { status: "ok" }
  }

  if (payload && payload.action === "delete") {
    var rowDel = findRow(sheet, 0, payload.id)
    if (rowDel) sheet.deleteRow(rowDel.row)
    return { status: "ok" }
  }

  var data = sheet.getDataRange().getValues()
  return data.slice(1).map(function(r) {
    return {
      id: r[0], karyawanId: r[1], date: r[2], shift: r[3],
      isOverride: String(r[4]) === "true", createdAt: r[5]
    }
  })
}

// ==================== ROTATION CONFIG ====================
// Key-value pairs stored in a single row: rotationRefDate, rotationRefShift

function handleRotationConfig(e) {
  var sheet = getOrCreateSheet("rotationConfig", ["key", "value"])
  var payload = e.parameter.payload ? JSON.parse(e.parameter.payload) : null

  if (payload && payload.action === "update") {
    var data = payload.data
    Object.keys(data).forEach(function(key) {
      var existing = findRow(sheet, 0, key)
      if (existing) {
        sheet.getRange(existing.row, 2).setValue(String(data[key]))
      } else {
        sheet.appendRow([key, String(data[key])])
      }
    })
    return { status: "ok" }
  }

  var rows = sheet.getDataRange().getValues()
  var config = {}
  for (var i = 1; i < rows.length; i++) {
    config[rows[i][0]] = rows[i][1]
  }
  return {
    rotationRefDate: config.rotationRefDate || new Date().toISOString().split("T")[0],
    rotationRefShift: config.rotationRefShift || "1"
  }
}

// ==================== POTONGAN CONFIG ====================
// Key-value pairs: potonganEnabled, potonganTerlambatPerMenit, potonganTerlambatMaksimal, potonganAlphaPerHari

function handlePotonganConfig(e) {
  var sheet = getOrCreateSheet("potonganConfig", ["key", "value"])
  var payload = e.parameter.payload ? JSON.parse(e.parameter.payload) : null

  if (payload && payload.action === "update") {
    var data = payload.data
    Object.keys(data).forEach(function(key) {
      var existing = findRow(sheet, 0, key)
      if (existing) {
        sheet.getRange(existing.row, 2).setValue(String(data[key]))
      } else {
        sheet.appendRow([key, String(data[key])])
      }
    })
    return { status: "ok" }
  }

  var rows = sheet.getDataRange().getValues()
  var config = {}
  for (var i = 1; i < rows.length; i++) {
    config[rows[i][0]] = rows[i][1]
  }
  return {
    aktifkanPotongan: config.aktifkanPotongan === "true",
    potonganTerlambatPerHari: Number(config.potonganTerlambatPerHari) || 50000,
    potonganAlphaPerHari: Number(config.potonganAlphaPerHari) || 0
  }
}

// ==================== CREATE FIREBASE USER ====================
// Membuat akun Firebase Auth menggunakan REST API

function handleCreateFirebaseUser(e) {
  var payload = e.parameter.payload ? JSON.parse(e.parameter.payload) : null
  if (!payload || !payload.email || !payload.password) {
    return { error: "Email dan password harus diisi" }
  }

  var firebaseApiKey = PropertiesService.getScriptProperties().getProperty("FIREBASE_API_KEY")
  if (!firebaseApiKey) {
    return { error: "FIREBASE_API_KEY belum diset di Script Properties" }
  }

  var url = "https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=" + firebaseApiKey
  var options = {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify({
      email: payload.email,
      password: payload.password,
      returnSecureToken: true
    }),
    muteHttpExceptions: true
  }

  var response = UrlFetchApp.fetch(url, options)
  var result = JSON.parse(response.getContentText())

  if (result.error) {
    var msg = result.error.message || "Unknown error"
    if (msg === "EMAIL_EXISTS") return { error: "Email sudah terdaftar di Firebase" }
    if (msg === "INVALID_EMAIL") return { error: "Format email tidak valid" }
    if (msg === "WEAK_PASSWORD") return { error: "Password terlalu lemah (minimal 6 karakter)" }
    return { error: msg }
  }

  return { status: "ok", localId: result.localId, email: result.email }
}

// ==================== BATCH CREATE FIREBASE USERS ====================
// Membuat beberapa akun Firebase Auth sekaligus

function handleBatchCreateFirebaseUsers(e) {
  var payload = e.parameter.payload ? JSON.parse(e.parameter.payload) : null
  if (!payload || !payload.users || !Array.isArray(payload.users)) {
    return { error: "Data users harus berupa array" }
  }

  var defaultPassword = payload.defaultPassword || "absensi123"
  var firebaseApiKey = PropertiesService.getScriptProperties().getProperty("FIREBASE_API_KEY")
  if (!firebaseApiKey) {
    return { error: "FIREBASE_API_KEY belum diset di Script Properties" }
  }

  var results = []
  var successCount = 0
  var failCount = 0

  for (var i = 0; i < payload.users.length; i++) {
    var u = payload.users[i]
    try {
      var url = "https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=" + firebaseApiKey
      var options = {
        method: "post",
        contentType: "application/json",
        payload: JSON.stringify({
          email: u.email,
          password: u.password || defaultPassword,
          returnSecureToken: true
        }),
        muteHttpExceptions: true
      }

      var response = UrlFetchApp.fetch(url, options)
      var result = JSON.parse(response.getContentText())

      if (result.error) {
        results.push({ email: u.email, status: "error", message: result.error.message })
        failCount++
      } else {
        results.push({ email: u.email, status: "ok", localId: result.localId })
        successCount++
      }
    } catch (err) {
      results.push({ email: u.email, status: "error", message: err.message })
      failCount++
    }
  }

  return { status: "ok", success: successCount, failed: failCount, details: results }
}
