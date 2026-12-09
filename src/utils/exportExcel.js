import * as XLSX from 'xlsx';

/**
 * Export tabular report data to Excel (.xlsx) using SheetJS.
 */
export function exportToExcel(rows, sheetName = 'Laporan', fileName = 'laporan-peserta-fst.xlsx') {
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName.slice(0, 31));

  // Auto-fit column widths based on header & cell length
  if (rows.length > 0) {
    const headers = Object.keys(rows[0]);
    worksheet['!cols'] = headers.map((key) => {
      const maxLen = Math.max(
        key.length,
        ...rows.map((r) => String(r[key] ?? '').length)
      );
      return { wch: Math.min(Math.max(maxLen + 3, 12), 45) };
    });
  }

  XLSX.writeFile(workbook, fileName);
}
