import jsPDF from "jspdf"
import "jspdf-autotable"
import ExcelJS from "exceljs"
import { formatCurrency, getMonthName } from "./utils"

export function exportRekapAbsensiToPDF(data, bulan, tahun) {
  const doc = new jsPDF({ orientation: "landscape" })

  doc.setFontSize(16)
  doc.text("REKAP ABSENSI KARYAWAN", 14, 15)
  doc.setFontSize(11)
  doc.text(`Bulan: ${getMonthName(bulan)} ${tahun}`, 14, 22)

  const tableData = data.map((d, i) => [
    i + 1,
    d.nama,
    d.jabatan,
    d.hadir,
    d.terlambat,
    d.alpha,
    d.ijin,
    d.sakit,
    `${d.lemburJam}j`,
    formatCurrency(d.gajiPokok),
    formatCurrency(d.tunjangan),
    formatCurrency(d.potongan),
    formatCurrency(d.totalGaji),
  ])

  doc.autoTable({
    startY: 28,
    head: [["No", "Nama", "Jabatan", "Hadir", "TL", "Alpha", "Ijin", "Sakit", "Lembur", "Gaji Pokok", "Tunjangan", "Potongan", "Total Gaji"]],
    body: tableData,
    styles: { fontSize: 8 },
    headStyles: { fillColor: [59, 130, 246] },
  })

  doc.save(`rekap-absensi-${getMonthName(bulan)}-${tahun}.pdf`)
}

export function exportRekapAbsensiToExcel(data, bulan, tahun) {
  const workbook = new ExcelJS.Workbook()
  const sheet = workbook.addWorksheet("Rekap Absensi")

  sheet.columns = [
    { header: "No", key: "no", width: 5 },
    { header: "Nama", key: "nama", width: 20 },
    { header: "Jabatan", key: "jabatan", width: 15 },
    { header: "Hadir", key: "hadir", width: 8 },
    { header: "Terlambat", key: "terlambat", width: 8 },
    { header: "Alpha", key: "alpha", width: 8 },
    { header: "Ijin", key: "ijin", width: 8 },
    { header: "Sakit", key: "sakit", width: 8 },
    { header: "Lembur", key: "lembur", width: 10 },
    { header: "Gaji Pokok", key: "gajiPokok", width: 15 },
    { header: "Tunjangan", key: "tunjangan", width: 15 },
    { header: "Potongan", key: "potongan", width: 15 },
    { header: "Total Gaji", key: "totalGaji", width: 15 },
  ]

  sheet.getRow(1).font = { bold: true }
  sheet.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF3B82F6" } }
  sheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } }

  data.forEach((d, i) => {
    sheet.addRow({
      no: i + 1,
      nama: d.nama,
      jabatan: d.jabatan,
      hadir: d.hadir,
      terlambat: d.terlambat,
      alpha: d.alpha,
      ijin: d.ijin,
      sakit: d.sakit,
      lembur: `${d.lemburJam}j`,
      gajiPokok: d.gajiPokok,
      tunjangan: d.tunjangan,
      potongan: d.potongan,
      totalGaji: d.totalGaji,
    })
  })

  workbook.xlsx.writeBuffer().then((buffer) => {
    const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `rekap-absensi-${getMonthName(bulan)}-${tahun}.xlsx`
    a.click()
    URL.revokeObjectURL(url)
  })
}

export function exportSlipGajiPDF(karyawan, dataGaji) {
  const doc = new jsPDF()

  doc.setFontSize(14)
  doc.setFont("helvetica", "bold")
  doc.text("SLIP GAJI", 105, 15, { align: "center" })
  doc.setFontSize(10)
  doc.setFont("helvetica", "normal")
  doc.text(`Bulan: ${getMonthName(dataGaji.bulan)} ${dataGaji.tahun}`, 105, 22, { align: "center" })

  doc.setDrawColor(0)
  doc.line(14, 26, 196, 26)

  let y = 35
  doc.text(`Nama       : ${karyawan.nama}`, 14, y)
  doc.text(`NIK        : ${karyawan.nik}`, 14, y + 7)
  doc.text(`Jabatan    : ${karyawan.jabatan}`, 14, y + 14)
  doc.text(`Shift      : ${karyawan.shift === "1" ? "Shift 1 (08:00-16:00)" : "Shift 2 (20:00-04:00)"}`, 14, y + 21)

  y += 35
  doc.setFont("helvetica", "bold")
  doc.text("PENDAPATAN", 14, y)
  doc.setFont("helvetica", "normal")
  y += 7
  doc.text(`Gaji Pokok              : ${formatCurrency(dataGaji.gajiPokok)}`, 14, y)
  y += 7
  doc.text(`Tunjangan               : ${formatCurrency(dataGaji.tunjangan)}`, 14, y)
  y += 7
  doc.text(`Lembur (${dataGaji.jamLembur} jam)         : ${formatCurrency(dataGaji.lembur)}`, 14, y)
  y += 7
  doc.text(`Total Pendapatan        : ${formatCurrency(dataGaji.gajiPokok + dataGaji.tunjangan + dataGaji.lembur)}`, 14, y)

  y += 14
  doc.setFont("helvetica", "bold")
  doc.text("POTONGAN", 14, y)
  doc.setFont("helvetica", "normal")
  y += 7
  doc.text(`Terlambat (${dataGaji.hariTerlambat} hari)   : ${formatCurrency(dataGaji.potonganTerlambat)}`, 14, y)
  y += 7
  doc.text(`Alpha (${dataGaji.hariAlpha} hari)          : ${formatCurrency(dataGaji.potonganAlpha)}`, 14, y)
  y += 7
  doc.text(`Total Potongan          : ${formatCurrency(dataGaji.potonganTerlambat + dataGaji.potonganAlpha)}`, 14, y)

  y += 14
  doc.line(14, y, 196, y)
  y += 7
  doc.setFont("helvetica", "bold")
  doc.text(`TOTAL DITERIMA          : ${formatCurrency(dataGaji.totalGaji)}`, 14, y)

  doc.save(`slip-gaji-${karyawan.nama}-${getMonthName(dataGaji.bulan)}-${dataGaji.tahun}.pdf`)
}

export function exportSlipGajiMassalPDF(daftarKaryawan, daftarGaji) {
  const doc = new jsPDF()

  daftarKaryawan.forEach((karyawan, index) => {
    if (index > 0) doc.addPage()
    const gaji = daftarGaji.find((g) => g.karyawanId === karyawan.id)
    if (!gaji) return

    doc.setFontSize(14)
    doc.setFont("helvetica", "bold")
    doc.text("SLIP GAJI", 105, 15, { align: "center" })
    doc.setFontSize(10)
    doc.setFont("helvetica", "normal")
    doc.text(`Bulan: ${getMonthName(gaji.bulan)} ${gaji.tahun}`, 105, 22, { align: "center" })

    doc.line(14, 26, 196, 26)

    let y = 35
    doc.text(`Nama       : ${karyawan.nama}`, 14, y)
    doc.text(`NIK        : ${karyawan.nik}`, 14, y + 7)
    doc.text(`Jabatan    : ${karyawan.jabatan}`, 14, y + 14)
    doc.text(`Shift      : ${karyawan.shift === "1" ? "Shift 1 (08:00-16:00)" : "Shift 2 (20:00-04:00)"}`, 14, y + 21)

    y += 35
    doc.setFont("helvetica", "bold")
    doc.text("PENDAPATAN", 14, y)
    doc.setFont("helvetica", "normal")
    y += 7
    doc.text(`Gaji Pokok              : ${formatCurrency(gaji.gajiPokok)}`, 14, y)
    y += 7
    doc.text(`Tunjangan               : ${formatCurrency(gaji.tunjangan)}`, 14, y)
    y += 7
    doc.text(`Lembur (${gaji.jamLembur} jam)         : ${formatCurrency(gaji.lembur)}`, 14, y)
    y += 7
    doc.text(`Total Pendapatan        : ${formatCurrency(gaji.gajiPokok + gaji.tunjangan + gaji.lembur)}`, 14, y)

    y += 14
    doc.setFont("helvetica", "bold")
    doc.text("POTONGAN", 14, y)
    doc.setFont("helvetica", "normal")
    y += 7
    doc.text(`Terlambat (${gaji.hariTerlambat} hari)   : ${formatCurrency(gaji.potonganTerlambat)}`, 14, y)
    y += 7
    doc.text(`Alpha (${gaji.hariAlpha} hari)          : ${formatCurrency(gaji.potonganAlpha)}`, 14, y)
    y += 7
    doc.text(`Total Potongan          : ${formatCurrency(gaji.potonganTerlambat + gaji.potonganAlpha)}`, 14, y)

    y += 14
    doc.line(14, y, 196, y)
    y += 7
    doc.setFont("helvetica", "bold")
    doc.text(`TOTAL DITERIMA          : ${formatCurrency(gaji.totalGaji)}`, 14, y)
  })

  doc.save(`slip-gaji-massal-${getMonthName(daftarGaji[0]?.bulan || 0)}-${daftarGaji[0]?.tahun || ""}.pdf`)
}
