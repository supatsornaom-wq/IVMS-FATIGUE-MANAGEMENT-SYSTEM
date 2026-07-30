import * as XLSX from 'xlsx';
import * as pdfjsLib from 'pdfjs-dist';
import {
  isExcludedAlarmEvent,
  getAlarmTypeForEvent,
  normalizeEventName,
  normalizeContractGroup,
  normalizeDriverName,
  normalizeVehiclePlate,
  normalizeMonthNameAndNo,
  normalizeYearValue,
  SAFETY_ALARM_EVENTS,
  ABNORMAL_ALARM_EVENTS,
  CHECKING_ALARM_EVENTS,
  FATIGUE_ALARM_EVENTS,
  ATTENTION_OFF_ROAD_EVENTS,
  FIELD_OF_VIEW_EXCEPTION_EVENTS,
} from './alarmUtils';

// Set up PDF.js worker
try {
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version || '3.11.174'}/pdf.worker.min.js`;
} catch (e) {
  console.warn('PDF.js worker setup warning:', e);
}

export interface ParsedDocumentRecord {
  id?: string;
  eventId?: string;
  no?: number;
  monthNo?: number;
  month?: string;
  year?: number;
  contractGroup?: string;
  alarmType?: string;
  event?: string;
  totalAlarm?: number;
  plate?: string;
  driverName?: string;
  lat?: number;
  lng?: number;
  locationName?: string;
  // Fleet specific
  type?: string;
  totalMileageKm?: number;
  status?: string;
}

/**
 * Smart Excel / CSV 2D Matrix Table Parser
 * Locates header row anywhere in top 20 rows and maps column names dynamically.
 */
export function parseExcelMatrix(workbook: XLSX.WorkBook, systemName: 'IVMS' | 'FATIGUE' | 'FLEET'): ParsedDocumentRecord[] {
  const records: ParsedDocumentRecord[] = [];
  let globalIdx = 0;

  for (const sheetName of workbook.SheetNames) {
    const worksheet = workbook.Sheets[sheetName];
    if (!worksheet) continue;

    const rawRows = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' }) as any[][];
    if (!rawRows || rawRows.length === 0) continue;

    // 1. Search for header row in top 20 rows
    let headerRowIdx = -1;
    let colMap: Record<string, number> = {};

    for (let r = 0; r < Math.min(25, rawRows.length); r++) {
      const row = rawRows[r];
      if (!Array.isArray(row)) continue;

      const currentMap: Record<string, number> = {};
      let keywordHits = 0;

      row.forEach((cellVal, colIdx) => {
        const str = String(cellVal || '').trim().toLowerCase();
        if (!str) return;

        if (str.includes('ทะเบียน') || str.includes('plate') || str.includes('vehicle') || str.includes('รถ')) {
          currentMap.plate = colIdx;
          keywordHits++;
        }
        if (str.includes('พขร') || str.includes('driver') || str.includes('คนขับ') || str.includes('ชื่อ') || str.includes('พนักงาน')) {
          currentMap.driver = colIdx;
          keywordHits++;
        }
        if (str.includes('คำนำหน้า') || str.includes('title') || str.includes('prefix')) {
          currentMap.title = colIdx;
        }
        if (str.includes('ชื่อจริง') || str.includes('firstname') || str.includes('first name')) {
          currentMap.firstName = colIdx;
        }
        if (str.includes('นามสกุล') || str.includes('lastname') || str.includes('last name')) {
          currentMap.lastName = colIdx;
        }
        if (str.includes('เหตุการณ์') || str.includes('event') || str.includes('อลาร์ม') || str.includes('alarm') || str.includes('พฤติกรรม') || str.includes('รายการ')) {
          currentMap.event = colIdx;
          keywordHits++;
        }
        if (str.includes('ประเภท') || str.includes('alarmtype') || str.includes('alarm type') || str.includes('หมวดหมู่')) {
          currentMap.alarmType = colIdx;
        }
        if (str.includes('เดือน') || str.includes('month')) {
          currentMap.month = colIdx;
          keywordHits++;
        }
        if (str.includes('ปี') || str.includes('year')) {
          currentMap.year = colIdx;
          keywordHits++;
        }
        if (str.includes('จำนวน') || str.includes('total') || str.includes('count') || str.includes('ครั้ง')) {
          currentMap.totalAlarm = colIdx;
          keywordHits++;
        }
        if (str.includes('สัญญา') || str.includes('group') || str.includes('contract') || str.includes('ฟลีท') || str.includes('สังกัด')) {
          currentMap.contractGroup = colIdx;
          keywordHits++;
        }
        if (str.includes('id') || str.includes('เลขที่') || str.includes('incident')) {
          currentMap.eventId = colIdx;
        }
        if (str.includes('ละติจูด') || str.includes('lat')) {
          currentMap.lat = colIdx;
        }
        if (str.includes('ลองจิจูด') || str.includes('lng') || str.includes('lon')) {
          currentMap.lng = colIdx;
        }
        if (str.includes('สถานที่') || str.includes('location')) {
          currentMap.locationName = colIdx;
        }
        if (str.includes('ไมล์') || str.includes('mileage') || str.includes('ระยะทาง')) {
          currentMap.totalMileageKm = colIdx;
        }
        if (str.includes('ประเภทรถ') || str.includes('ชนิดรถ')) {
          currentMap.type = colIdx;
        }
        if (str.includes('สถานะ') || str.includes('status')) {
          currentMap.status = colIdx;
        }
      });

      if (keywordHits >= 2 || (currentMap.event !== undefined && (currentMap.plate !== undefined || currentMap.driver !== undefined))) {
        headerRowIdx = r;
        colMap = currentMap;
        break;
      }
    }

    // 2. Extract Data Rows
    const startRow = headerRowIdx !== -1 ? headerRowIdx + 1 : 0;

    for (let r = startRow; r < rawRows.length; r++) {
      const row = rawRows[r];
      if (!Array.isArray(row) || row.length === 0) continue;

      // Skip summary rows or empty rows
      const rowStr = row.join(' ').trim();
      if (!rowStr || rowStr.includes('รวมทั้งสิ้น') || rowStr.includes('Total') || rowStr.startsWith('หมายเหตุ')) continue;

      let rawEv = colMap.event !== undefined ? row[colMap.event] : undefined;
      let rawPlate = colMap.plate !== undefined ? row[colMap.plate] : undefined;
      let rawDriver = colMap.driver !== undefined ? row[colMap.driver] : undefined;
      let rawTitle = colMap.title !== undefined ? row[colMap.title] : undefined;
      let rawFirst = colMap.firstName !== undefined ? row[colMap.firstName] : undefined;
      let rawLast = colMap.lastName !== undefined ? row[colMap.lastName] : undefined;
      let rawGroup = colMap.contractGroup !== undefined ? row[colMap.contractGroup] : undefined;
      let rawMonth = colMap.month !== undefined ? row[colMap.month] : undefined;
      let rawYear = colMap.year !== undefined ? row[colMap.year] : undefined;
      let rawTotal = colMap.totalAlarm !== undefined ? row[colMap.totalAlarm] : undefined;
      let rawEvId = colMap.eventId !== undefined ? row[colMap.eventId] : undefined;

      // Fallback: search key-value objects if headerRowIdx wasn't found
      if (headerRowIdx === -1) {
        // Find cells by position heuristic
        row.forEach((val) => {
          const vStr = String(val).trim();
          if (!vStr) return;
          if (isExcludedAlarmEvent(vStr)) return;
          if (!rawPlate && (vStr.match(/^[ก-ฮ]{1,2}\.?\s?\d{2}-\d{4}$/) || vStr.match(/^\d{2}-\d{4}$/))) rawPlate = vStr;
          else if (!rawDriver && (vStr.startsWith('นาย') || vStr.startsWith('นาง') || vStr.startsWith('Mr.') || vStr.startsWith('Ms.'))) rawDriver = vStr;
          else if (!rawEv && (vStr.includes('ความเร็ว') || vStr.includes('เบรก') || vStr.includes('Fatigue') || vStr.includes('จอด'))) rawEv = vStr;
        });
      }

      if (isExcludedAlarmEvent(rawEv)) continue;

      const driverName = normalizeDriverName(rawDriver, rawTitle, rawFirst, rawLast);
      const plate = normalizeVehiclePlate(rawPlate);
      const contractGroup = normalizeContractGroup(
        String(rawGroup || sheetName || ''),
        `${sheetName} ${plate} ${driverName}`
      );
      const eventName = normalizeEventName(String(rawEv || (systemName === 'FLEET' ? '' : 'เหตุการณ์ทั่วไป')));
      const alarmType = getAlarmTypeForEvent(eventName, systemName);
      const monthInfo = normalizeMonthNameAndNo(rawMonth);
      const year = normalizeYearValue(rawYear);
      const totalAlarm = Number(rawTotal) || 1;

      const cleanEventId = rawEvId !== undefined && rawEvId !== null && String(rawEvId).trim() !== '' && String(rawEvId).trim() !== '-' ? String(rawEvId).trim() : undefined;

      // Must have at least plate, driverName, or event to be valid
      if (plate === '-' && driverName === '-' && (!rawEv || String(rawEv).trim() === '')) {
        continue;
      }

      globalIdx++;
      records.push({
        id: `IMP-${Date.now()}-${globalIdx}`,
        eventId: cleanEventId,
        no: globalIdx,
        monthNo: monthInfo.monthNo,
        month: monthInfo.month,
        year,
        contractGroup,
        alarmType,
        event: eventName,
        totalAlarm,
        plate: plate !== '-' ? plate : undefined,
        driverName: driverName !== '-' ? driverName : undefined,
        lat: colMap.lat !== undefined && row[colMap.lat] ? Number(row[colMap.lat]) : undefined,
        lng: colMap.lng !== undefined && row[colMap.lng] ? Number(row[colMap.lng]) : undefined,
        locationName: colMap.locationName !== undefined ? String(row[colMap.locationName] || '') : undefined,
        type: colMap.type !== undefined ? String(row[colMap.type] || '') : undefined,
        totalMileageKm: colMap.totalMileageKm !== undefined ? Number(row[colMap.totalMileageKm]) || undefined : undefined,
        status: colMap.status !== undefined ? String(row[colMap.status] || '') : undefined,
      });
    }
  }

  return records;
}

/**
 * Client-side PDF Parser using pdfjs-dist
 * Extracts text lines and parses structured records directly in browser.
 */
export async function parsePdfClientSide(fileBuffer: ArrayBuffer, systemName: 'IVMS' | 'FATIGUE' | 'FLEET'): Promise<ParsedDocumentRecord[]> {
  const loadingTask = pdfjsLib.getDocument({ data: fileBuffer });
  const pdfDoc = await loadingTask.promise;
  const records: ParsedDocumentRecord[] = [];
  let globalIdx = 0;

  let allLines: string[] = [];

  for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
    const page = await pdfDoc.getPage(pageNum);
    const textContent = await page.getTextContent();
    const pageItems = textContent.items as any[];
    
    // Group text items by Y position to reconstruct table rows
    const linesByY: { [y: number]: string[] } = {};
    pageItems.forEach((item) => {
      if (!item.str || !item.str.trim()) return;
      const y = Math.round(item.transform[5]);
      if (!linesByY[y]) linesByY[y] = [];
      linesByY[y].push(item.str.trim());
    });

    // Sort Y descending (top of page to bottom)
    const sortedY = Object.keys(linesByY).map(Number).sort((a, b) => b - a);
    sortedY.forEach((y) => {
      allLines.push(linesByY[y].join('  '));
    });
  }

  // Known alarm events list for matching
  const allKnownEvents = [
    ...SAFETY_ALARM_EVENTS,
    ...ABNORMAL_ALARM_EVENTS,
    ...CHECKING_ALARM_EVENTS,
    ...FATIGUE_ALARM_EVENTS,
    ...ATTENTION_OFF_ROAD_EVENTS,
    ...FIELD_OF_VIEW_EXCEPTION_EVENTS,
  ];

  for (const line of allLines) {
    if (!line.trim() || line.includes('รายงานสถิติ') || line.includes('ลำดับ  เดือน') || line.includes('รวมทั้งสิ้น')) {
      continue;
    }

    if (isExcludedAlarmEvent(line)) continue;

    // 1. Extract Plate (e.g., นศ.70-4136, 70-4350, 70-1234)
    const plateMatch = line.match(/([ก-ฮ]{1,2}\.?\s?\d{2}-\d{4}|\d{2}-\d{4})/);
    const rawPlate = plateMatch ? plateMatch[1] : undefined;

    // 2. Extract Driver Name (e.g., นายวิชาญ ใจตรง, Mr. Somchai, นางสาว...)
    const driverMatch = line.match(/(นาย|นาง|นางสาว|Mr\.|Ms\.)\s*([\u0E00-\u0E7Fa-zA-Z]+)\s+([\u0E00-\u0E7Fa-zA-Z]+)/);
    const rawDriver = driverMatch ? driverMatch[0] : undefined;

    // 3. Extract Event Name
    let rawEv: string | undefined = undefined;
    for (const knownEv of allKnownEvents) {
      if (line.includes(knownEv)) {
        rawEv = knownEv;
        break;
      }
    }

    if (!rawEv) {
      // General regex search for common Thailand IVMS/FATIGUE event words
      const genericEvMatch = line.match(/(เบรกกะทันหัน|ออกตัวกระชาก|ความเร็วเกิน[^\s]*|ไม่คาดเข็มขัด[^\s]*|จอดนอกจุด[^\s]*|ไม่ได้รูดบัตร|จอดรถติดเครื่อง[^\s]*|MDVR[^\s]*|กล้อง[^\s]*|GPS[^\s]*|Fatigue[^\s]*|Attention[^\s]*|Field of view[^\s]*)/i);
      if (genericEvMatch) {
        rawEv = genericEvMatch[1];
      }
    }

    // 4. Extract Month & Year
    const monthMatch = line.match(/(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC|ม\.ค\.|ก\.พ\.|มี\.ค\.|เม\.ย\.|พ\.ค\.|มิ\.ย\.|ก\.ค\.|ส\.ค\.|ก\.ย\.|ต\.ค\.|พ\.ย\.|ธ\.ค\.)/i);
    const yearMatch = line.match(/\b(2025|2026|2568|2569)\b/);

    // 5. Extract Total Alarm count (last integer in line)
    const numbers = line.match(/\b\d+\b/g);
    const lastNum = numbers ? Number(numbers[numbers.length - 1]) : 1;

    if (rawPlate || rawDriver || rawEv) {
      const driverName = normalizeDriverName(rawDriver);
      const plate = normalizeVehiclePlate(rawPlate);
      const contractGroup = normalizeContractGroup(line, `${plate} ${driverName}`);
      const eventName = normalizeEventName(rawEv || (systemName === 'FLEET' ? '' : 'เหตุการณ์ทั่วไป'));
      const alarmType = getAlarmTypeForEvent(eventName, systemName);
      const monthInfo = normalizeMonthNameAndNo(monthMatch ? monthMatch[1] : undefined);
      const year = normalizeYearValue(yearMatch ? yearMatch[1] : undefined);

      globalIdx++;
      records.push({
        id: `PDF-${Date.now()}-${globalIdx}`,
        no: globalIdx,
        monthNo: monthInfo.monthNo,
        month: monthInfo.month,
        year,
        contractGroup,
        alarmType,
        event: eventName,
        totalAlarm: lastNum || 1,
        plate: plate !== '-' ? plate : undefined,
        driverName: driverName !== '-' ? driverName : undefined,
      });
    }
  }

  return records;
}

/**
 * Universal Unified File Parser
 * Runs client-side parsing first for fast, reliable, offline operation.
 * Falls back to server Gemini AI API if client-side parsing produces 0 records.
 */
export async function parseDocumentUnified(
  file: File,
  systemName: 'IVMS' | 'FATIGUE' | 'FLEET'
): Promise<ParsedDocumentRecord[]> {
  const ext = file.name.split('.').pop()?.toLowerCase();

  // 1. Try Client-side Excel / CSV Parser
  if (ext === 'xlsx' || ext === 'xls' || ext === 'csv' || ext === 'tsv') {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const workbook = XLSX.read(arrayBuffer, { type: 'array', cellDates: true, raw: false });
      const records = parseExcelMatrix(workbook, systemName);

      if (records && records.length > 0) {
        console.log(`Successfully parsed ${records.length} records client-side from Excel (${file.name})`);
        return records;
      }
    } catch (e) {
      console.warn('Client-side Excel parse notice:', e);
    }
  }

  // 2. Try Client-side PDF Parser
  if (ext === 'pdf') {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const records = await parsePdfClientSide(arrayBuffer, systemName);

      if (records && records.length > 0) {
        console.log(`Successfully parsed ${records.length} records client-side from PDF (${file.name})`);
        return records;
      }
    } catch (e) {
      console.warn('Client-side PDF parse notice:', e);
    }
  }

  // 3. Fallback: Call Server Gemini AI API (/api/parse-document)
  console.log(`Sending file (${file.name}) to Gemini AI API parser...`);

  return new Promise<ParsedDocumentRecord[]>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const base64Data = reader.result as string;
        const res = await fetch('/api/parse-document', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileData: base64Data,
            fileName: file.name,
            mimeType: file.type || 'application/octet-stream',
            systemName,
          }),
        });

        const responseText = await res.text();
        let data: any = {};
        try {
          data = JSON.parse(responseText);
        } catch (e) {
          if (!res.ok) {
            throw new Error(`ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์อ่านไฟล์ได้ (${res.status}): โปรดตรวจสอบว่าได้ตั้งค่า GEMINI_API_KEY ใน Vercel แล้ว`);
          }
          throw new Error('ตอบกลับจากเซิร์ฟเวอร์อยู่ในรูปแบบที่ไม่ถูกต้อง');
        }

        if (!res.ok || !data.success) {
          throw new Error(data.error || 'ไม่สามารถวิเคราะห์ไฟล์ด้วย Gemini AI ได้');
        }

        const rawRecords = data.records || [];
        resolve(rawRecords);
      } catch (err: any) {
        reject(err);
      }
    };
    reader.onerror = (e) => reject(e);
    reader.readAsDataURL(file);
  });
}
