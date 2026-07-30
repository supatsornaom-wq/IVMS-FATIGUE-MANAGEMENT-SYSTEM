/**
 * Utility for exporting data to styled Excel spreadsheets (.xls)
 * Includes explicit cell borders, header colors, zebra striping, and mso gridlines settings.
 */

export interface ExcelColumn {
  header: string;
  key: string;
  align?: 'left' | 'center' | 'right';
  width?: string;
}

export interface ExcelCellFormat {
  text: string | number;
  align?: 'left' | 'center' | 'right';
  badgeStyle?: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  isBold?: boolean;
}

export interface ExcelTableSection {
  title: string;
  headers: string[];
  rows: (string | number | ExcelCellFormat)[][];
}

export const exportToStyledExcel = (
  filename: string,
  documentTitle: string,
  sections: ExcelTableSection[],
  summaryStats?: { label: string; value: string | number }[]
) => {
  const dateStr = new Date().toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  let htmlContent = `
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta http-equiv="content-type" content="text/plain; charset=UTF-8"/>
  <!--[if gte mso 9]>
  <xml>
   <x:ExcelWorkbook>
    <x:ExcelWorksheets>
     <x:ExcelWorksheet>
      <x:Name>SHE Report</x:Name>
      <x:WorksheetOptions>
       <x:DisplayGridlines/>
      </x:WorksheetOptions>
     </x:ExcelWorksheet>
    </x:ExcelWorksheets>
   </x:ExcelWorkbook>
  </xml>
  <![endif]-->
  <style>
    body {
      font-family: 'Sarabun', 'Segoe UI', Tahoma, sans-serif;
      margin: 15px;
      color: #0f172a;
    }
    table {
      border-collapse: collapse !important;
      width: 100%;
      margin-bottom: 25px;
    }
    .main-title {
      font-size: 16pt;
      font-weight: bold;
      color: #0f172a;
      text-align: center;
      padding: 10px;
      border: none !important;
    }
    .sub-title {
      font-size: 10pt;
      color: #475569;
      text-align: center;
      padding-bottom: 15px;
      border: none !important;
    }
    .stat-box {
      border: 1px solid #cbd5e1 !important;
      background-color: #f8fafc !important;
      padding: 8px 12px;
      text-align: center;
      font-size: 10pt;
    }
    .stat-val {
      font-size: 14pt;
      font-weight: bold;
      color: #0f172a;
    }
    .section-banner {
      background-color: #0f172a !important;
      color: #38bdf8 !important;
      font-size: 12pt;
      font-weight: bold;
      padding: 10px 14px;
      border: 1px solid #0f172a !important;
      text-align: left;
    }
    th {
      background-color: #1e293b !important;
      color: #ffffff !important;
      font-weight: bold;
      font-size: 10.5pt;
      border: 1px solid #475569 !important;
      padding: 10px;
      text-align: center;
      vertical-align: middle;
    }
    td {
      border: 1px solid #cbd5e1 !important;
      padding: 8px 10px;
      font-size: 10pt;
      color: #0f172a;
      vertical-align: top;
    }
    tr:nth-child(even) td {
      background-color: #f8fafc !important;
    }
    .badge-success {
      background-color: #dcfce7 !important;
      color: #15803d !important;
      font-weight: bold;
      text-align: center;
      border: 1px solid #86efac !important;
    }
    .badge-warning {
      background-color: #fef3c7 !important;
      color: #b45309 !important;
      font-weight: bold;
      text-align: center;
      border: 1px solid #fde68a !important;
    }
    .badge-danger {
      background-color: #fee2e2 !important;
      color: #b91c1c !important;
      font-weight: bold;
      text-align: center;
      border: 1px solid #fca5a5 !important;
    }
    .badge-info {
      background-color: #e0f2fe !important;
      color: #0369a1 !important;
      font-weight: bold;
      text-align: center;
      border: 1px solid #7dd3fc !important;
    }
    .badge-neutral {
      background-color: #f1f5f9 !important;
      color: #475569 !important;
      text-align: center;
      border: 1px solid #cbd5e1 !important;
    }
    .align-center { text-align: center; }
    .align-right { text-align: right; }
    .align-left { text-align: left; }
    .bold { font-weight: bold; }
  </style>
</head>
<body>
  <table>
    <tr>
      <td colspan="${Math.max(...sections.map(s => s.headers.length), 5)}" class="main-title">
        ${documentTitle}
      </td>
    </tr>
    <tr>
      <td colspan="${Math.max(...sections.map(s => s.headers.length), 5)}" class="sub-title">
        รายงานระบบ SHE Compliance System | ออกรายงานวันที่: ${dateStr}
      </td>
    </tr>
  </table>
`;

  if (summaryStats && summaryStats.length > 0) {
    htmlContent += `
  <table style="margin-bottom: 20px;">
    <tr>
      ${summaryStats
        .map(
          s => `
        <td class="stat-box">
          <div style="color:#64748b; font-size:9pt;">${s.label}</div>
          <div class="stat-val">${s.value}</div>
        </td>
      `
        )
        .join('')}
    </tr>
  </table>
`;
  }

  sections.forEach(sec => {
    htmlContent += `
  <table>
    <thead>
      <tr>
        <td colspan="${sec.headers.length}" class="section-banner">
          📌 ${sec.title}
        </td>
      </tr>
      <tr>
        ${sec.headers.map(h => `<th>${h}</th>`).join('')}
      </tr>
    </thead>
    <tbody>
`;

    sec.rows.forEach(row => {
      htmlContent += '<tr>';
      row.forEach(cell => {
        if (typeof cell === 'object' && cell !== null) {
          let cssClass = '';
          if (cell.badgeStyle) {
            cssClass = `badge-${cell.badgeStyle}`;
          } else if (cell.align) {
            cssClass = `align-${cell.align}`;
          }
          if (cell.isBold) cssClass += ' bold';

          htmlContent += `<td class="${cssClass}">${cell.text !== undefined && cell.text !== null ? cell.text : '-'}</td>`;
        } else {
          htmlContent += `<td>${cell !== undefined && cell !== null ? cell : '-'}</td>`;
        }
      });
      htmlContent += '</tr>';
    });

    htmlContent += `
    </tbody>
  </table>
`;
  });

  htmlContent += `
</body>
</html>
`;

  const blob = new Blob(['\uFEFF' + htmlContent], {
    type: 'application/vnd.ms-excel;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  const cleanFilename = filename.endsWith('.xls') ? filename : `${filename}.xls`;
  link.setAttribute('download', cleanFilename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportToExcel = (data: Record<string, any>[], filename: string) => {
  if (!data || data.length === 0) return;
  const headers = Object.keys(data[0]);
  const rows = data.map((item) => headers.map((h) => item[h] ?? ''));

  exportToStyledExcel(filename, filename.replace(/_/g, ' '), [
    {
      title: 'Data Report',
      headers,
      rows,
    },
  ]);
};

