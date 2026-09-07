import * as XLSX from 'xlsx';

export interface ExportColumn<T> {
  header: string;
  key: keyof T | string;
  formatter?: (row: T) => string | number | boolean | null | undefined;
}

/**
 * Utility to export table data to Excel (.xlsx) or CSV format with UTF-8 BOM support.
 */
export const exportUtils = {
  exportToExcel<T>(
    data: T[],
    columns: ExportColumn<T>[],
    fileName: string,
    sheetName: string = 'Báo cáo thống kê'
  ) {
    if (!data || data.length === 0) {
      alert('Không có dữ liệu để xuất báo cáo.');
      return;
    }

    // Transform data according to column definitions
    const formattedData = data.map((row) => {
      const obj: Record<string, any> = {};
      columns.forEach((col) => {
        if (col.formatter) {
          obj[col.header] = col.formatter(row);
        } else {
          obj[col.header] = (row as any)[col.key] ?? '';
        }
      });
      return obj;
    });

    const worksheet = XLSX.utils.json_to_sheet(formattedData);

    // Auto calculate column widths
    const colWidths = columns.map((col) => {
      const headerLen = col.header.length;
      const maxValLen = Math.max(
        ...formattedData.map((row) => String(row[col.header] || '').length),
        0
      );
      return { wch: Math.max(headerLen, maxValLen) + 4 };
    });
    worksheet['!cols'] = colWidths;

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);

    const timestamp = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(workbook, `${fileName}_${timestamp}.xlsx`);
  },

  exportToCsv<T>(
    data: T[],
    columns: ExportColumn<T>[],
    fileName: string
  ) {
    if (!data || data.length === 0) {
      alert('Không có dữ liệu để xuất báo cáo.');
      return;
    }

    const formattedData = data.map((row) => {
      const obj: Record<string, any> = {};
      columns.forEach((col) => {
        if (col.formatter) {
          obj[col.header] = col.formatter(row);
        } else {
          obj[col.header] = (row as any)[col.key] ?? '';
        }
      });
      return obj;
    });

    const worksheet = XLSX.utils.json_to_sheet(formattedData);
    const csvContent = XLSX.utils.sheet_to_csv(worksheet);

    // UTF-8 BOM for proper Vietnamese character rendering in Excel
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const timestamp = new Date().toISOString().slice(0, 10);
    link.download = `${fileName}_${timestamp}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};
