import * as XLSX from 'xlsx';
import * as pdfjsLib from 'pdfjs-dist';
import {
  isExcludedAlarmEvent,
  isSpeedAlarmEvent,
  getAlarmTypeForEvent,
  normalizeEventName,
  normalizeContractGroup,
  normalizeDriverName,
  normalizeVehiclePlate,
  normalizeMonthNameAndNo,
  normalizeYearValue,
  normalizeEventDate,
  SAFETY_ALARM_EVENTS,
  ABNORMAL_ALARM_EVENTS,
  CHECKING_ALARM_EVENTS,
  FATIGUE_ALARM_EVENTS,
  ATTENTION_OFF_ROAD_EVENTS,
  FIELD_OF_VIEW_EXCEPTION_EVENTS,
  sanitizeErrorMessage,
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
  eventDate?: string;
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
 * Locates header row dynamically across top 30 rows or extracts structured cell data row-by-row.
 */
export function parseExcelMatrix(workbook: XLSX.WorkBook, systemName: 'IVMS' | 'FATIGUE' | 'FLEET'): ParsedDocumentRecord[] {
  const records: ParsedDocumentRecord[] = [];
  let globalIdx = 0;

  for (const sheetName of workbook.SheetNames) {
    const worksheet = workbook.Sheets[sheetName];
    if (!worksheet) continue;

    const rawRows = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' }) as any[][];
    if (!rawRows || rawRows.length === 0) continue;

    // 1. Search for header row in top 30 rows
    let headerRowIdx = -1;
    let colMap: {
      eventId?: number;
      eventDate?: number;
      alarmType?: number;
      event?: number;
      plate?: number;
      driver?: number;
      title?: number;
      firstName?: number;
      lastName?: number;
      month?: number;
      year?: number;
      totalAlarm?: number;
      contractGroup?: number;
      lat?: number;
      lng?: number;
      locationName?: number;
      totalMileageKm?: number;
      type?: number;
      status?: number;
      matrixEventCols: { colIdx: number; eventName: string; rawHeader: string }[];
    } = { matrixEventCols: [] };

    for (let r = 0; r < Math.min(30, rawRows.length); r++) {
      const row = rawRows[r];
      if (!Array.isArray(row)) continue;

      const currentMap: typeof colMap = { matrixEventCols: [] };
      let keywordHits = 0;

      row.forEach((cellVal, colIdx) => {
        const rawStr = String(cellVal || '').trim().replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ');
        const str = rawStr.toLowerCase();
        if (!str) return;

        // 1. Event ID
        if (
          str.includes('event id') ||
          str.includes('event_id') ||
          str.includes('eventid') ||
          str.includes('incident id') ||
          str.includes('incident_id') ||
          str.includes('เลขที่ id') ||
          str.includes('id เหตุการณ์') ||
          str.includes('รหัสเหตุการณ์') ||
          str.includes('alarm id') ||
          str.includes('alarm_id') ||
          str === 'id' ||
          str === 'เลขที่' ||
          str === 'ev_id' ||
          str === 'evid'
        ) {
          currentMap.eventId = colIdx;
        }
        // 1.5 Event Date
        else if (
          str.includes('event date') ||
          str.includes('event_date') ||
          str.includes('eventdate') ||
          str.includes('incident date') ||
          str.includes('incident_date') ||
          str.includes('วันที่เกิดเหตุ') ||
          str.includes('วันเกิดเหตุ') ||
          str.includes('วันที่เตือน') ||
          str.includes('เวลาเกิดเหตุ') ||
          str.includes('occurred date') ||
          str.includes('start time') ||
          str.includes('วันที่') ||
          str.includes('วัน/เวลา') ||
          str.includes('วันเวลา') ||
          str.includes('วัน/เดือน/ปี') ||
          str.includes('เดือน/ปี') ||
          str.includes('เดือน/ ปี') ||
          str.includes('month/year') ||
          str === 'date' ||
          str === 'datetime' ||
          str === 'time'
        ) {
          currentMap.eventDate = colIdx;
          keywordHits++;
        }
        // 2. Alarm Type
        else if (
          str.includes('alarm type') ||
          str.includes('alarm_type') ||
          str.includes('alarmtype') ||
          str.includes('event type') ||
          str.includes('event_type') ||
          str.includes('type of event') ||
          str.includes('type of alarm') ||
          str.includes('ประเภท alarm') ||
          str.includes('ประเภทอลาร์ม') ||
          str.includes('ประเภทเหตุการณ์') ||
          str.includes('ประเภทเหตุเตือน') ||
          str.includes('หมวดหมู่') ||
          str.includes('ประเภทการเตือน') ||
          str.includes('alarm category') ||
          str === 'type' ||
          str === 'ประเภท'
        ) {
          currentMap.alarmType = colIdx;
        }
        // 3. Vehicle Plate
        else if (
          str.includes('ทะเบียน') ||
          str.includes('plate') ||
          str.includes('registration') ||
          str === 'vehicle no' ||
          str === 'vehicle_no' ||
          str === 'vehicleno' ||
          str === 'vehicle id' ||
          str === 'vehicle_id' ||
          str === 'ทะเบียนหัว' ||
          str === 'ทะเบียนหาง' ||
          str === 'หมายเลขทะเบียน' ||
          str === 'ป้ายทะเบียน'
        ) {
          currentMap.plate = colIdx;
          keywordHits++;
        }
        // 4. Driver Name (not "พขร ที่รูดบัตร...")
        else if (
          (str.includes('พขร') && !str.includes('รูดบัตร') && !str.includes('ระงับ')) ||
          str.includes('driver') ||
          str.includes('คนขับ') ||
          str.includes('ชื่อ-นามสกุล') ||
          str.includes('ชื่อคนขับ') ||
          str.includes('ชื่อ พขร') ||
          str.includes('พนักงานขับรถ') ||
          str.includes('ผู้ขับขี่')
        ) {
          currentMap.driver = colIdx;
          keywordHits++;
        }
        // 5. Title / Name parts
        else if (str.includes('คำนำหน้า') || str.includes('title') || str.includes('prefix')) {
          currentMap.title = colIdx;
        } else if (str.includes('ชื่อจริง') || str.includes('firstname') || str === 'ชื่อ' || str.includes('first name')) {
          currentMap.firstName = colIdx;
        } else if (str.includes('นามสกุล') || str.includes('lastname') || str.includes('last name')) {
          currentMap.lastName = colIdx;
        }
        // 6. Month & Year
        else if (str.includes('เดือน') || str.includes('month') || str === 'm') {
          currentMap.month = colIdx;
          keywordHits++;
        } else if (str.includes('ปี') || str.includes('year') || str === 'y') {
          currentMap.year = colIdx;
          keywordHits++;
        }
        // 7. Total Alarm / Count / occurrences
        else if (
          str.includes('จำนวน') ||
          str.includes('total') ||
          str.includes('ยอดรวม') ||
          str.includes('รวมทั้งสิ้น') ||
          str.includes('รวม') ||
          str.includes('count') ||
          str.includes('occurrences') ||
          str.includes('freq') ||
          str === 'qty' ||
          str.includes('quantity') ||
          str.includes('ความถี่') ||
          str.includes('ผลรวม') ||
          str.includes('สถิติ') ||
          (str.includes('ครั้ง') && !str.includes('ครั้งที่') && !str.includes('รูดบัตร'))
        ) {
          currentMap.totalAlarm = colIdx;
          keywordHits++;
        }
        // 8. Contract Group
        else if (
          str.includes('กลุ่มสัญญา') ||
          str.includes('เลขที่สัญญา') ||
          (str.includes('สัญญา') && !str.includes('สัญญาณ')) ||
          str.includes('สังกัด') ||
          str.includes('group') ||
          str.includes('contract') ||
          str.includes('ฟลีท') ||
          str.includes('fleet') ||
          str.includes('สาขา') ||
          str.includes('คลัง') ||
          str.includes('ศูนย์') ||
          str.includes('หน่วยงาน') ||
          str.includes('โครงการ') ||
          str.includes('กลุ่มงาน')
        ) {
          currentMap.contractGroup = colIdx;
          keywordHits++;
        }
        // 9. Location, lat/lng, mileage, status, type
        else if (str.includes('ละติจูด') || str.includes('lat') || str.includes('latitude')) {
          currentMap.lat = colIdx;
        } else if (str.includes('ลองจิจูด') || str.includes('lng') || str.includes('lon') || str.includes('long') || str.includes('longitude')) {
          currentMap.lng = colIdx;
        } else if (str.includes('สถานที่') || str.includes('location') || str.includes('พิกัด') || str.includes('จุดเกิดเหตุ')) {
          currentMap.locationName = colIdx;
        } else if (str.includes('ไมล์') || str.includes('mileage') || str.includes('ระยะทาง')) {
          currentMap.totalMileageKm = colIdx;
        } else if (str.includes('ประเภทรถ') || str.includes('ชนิดรถ') || str.includes('ลักษณะรถ')) {
          currentMap.type = colIdx;
        } else if (str.includes('สถานะ') || str.includes('status')) {
          currentMap.status = colIdx;
        }
        // 10. Explicit single flat event description column
        else if (
          str.includes('ชื่อเหตุการณ์') ||
          str.includes('รายละเอียดเหตุการณ์') ||
          str.includes('ประเภทเหตุการณ์') ||
          str.includes('ลักษณะการขับขี่') ||
          str.includes('ข้อความแจ้งเตือน') ||
          str.includes('คำอธิบายเหตุการณ์') ||
          (str.includes('หมวด') && str.includes('หัวข้อ')) ||
          (str.includes('หมวด') && !str.includes('หมวดหมู่')) ||
          str === 'sub-type' ||
          str === 'subtype' ||
          str === 'sub_type' ||
          str === 'event name' ||
          str === 'event description' ||
          str === 'event' ||
          str === 'events' ||
          str === 'alarm' ||
          str === 'alarm name' ||
          str === 'alarm_name' ||
          str === 'alarm event' ||
          str === 'alarm_event' ||
          str === 'alarm description' ||
          str === 'รายละเอียดอลาร์ม' ||
          str === 'ชื่ออลาร์ม' ||
          str === 'รายการแจ้งเตือน'
        ) {
          currentMap.event = colIdx;
          keywordHits++;
        }
        // 11. Matrix horizontal event header column detection!
        else {
          const normalized = normalizeEventName(rawStr);
          // If system is FATIGUE, skip any speed-related column headers!
          if (systemName === 'FATIGUE' && isSpeedAlarmEvent(rawStr)) {
            return;
          }
          if (
            (rawStr.includes('พขร') && rawStr.includes('รูดบัตร')) ||
            rawStr.includes('ความเร็ว') ||
            rawStr.includes('สิบล้อ') ||
            rawStr.includes('กึ่งพ่วง') ||
            rawStr.includes('ขับรถสะสม') ||
            rawStr.includes('ขับรถต่อเนื่อง') ||
            rawStr.includes('ไม่ได้รูดบัตร') ||
            rawStr.includes('ไม่รูดบัตร') ||
            rawStr.includes('MDVR') ||
            rawStr.includes('กล้อง') ||
            rawStr.includes('HDD') ||
            rawStr.includes('SD') ||
            rawStr.includes('3G') ||
            rawStr.includes('3g') ||
            rawStr.includes('GPS') ||
            rawStr.includes('gps') ||
            rawStr.includes('ขาดหาย') ||
            rawStr.includes('สัญญาณ') ||
            (rawStr.includes('ระบบไฟ') && rawStr.includes('GPS')) ||
            (rawStr.includes('GPS') && (rawStr.includes('ถอด') || rawStr.includes('หลุด'))) ||
            rawStr.toLowerCase().includes('fatigue') ||
            rawStr.includes('ออกนอกเส้นทาง') ||
            rawStr.includes('ออกนอก') ||
            (rawStr.includes('ออกตัว') && rawStr.includes('กระชาก')) ||
            rawStr.includes('เบรก') ||
            rawStr.includes('เบรค') ||
            rawStr.includes('ไม่คาดเข็มขัด') ||
            rawStr.includes('จอดรถติดเครื่อง') ||
            rawStr.includes('สวิตซ์') ||
            rawStr.includes('สวิทซ์') ||
            (normalized !== 'เหตุการณ์ทั่วไป' && normalized.length >= 2)
          ) {
            currentMap.matrixEventCols.push({
              colIdx,
              eventName: normalized,
              rawHeader: rawStr,
            });
            keywordHits++;
          }
        }
      });

      if (
        keywordHits >= 2 ||
        (currentMap.matrixEventCols.length > 0 && (currentMap.plate !== undefined || currentMap.driver !== undefined || currentMap.contractGroup !== undefined)) ||
        (currentMap.event !== undefined && (currentMap.plate !== undefined || currentMap.driver !== undefined))
      ) {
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

      // Skip summary or title rows
      const rowStr = row.join(' ').trim();
      if (!rowStr || rowStr.includes('รวมทั้งสิ้น') || rowStr.includes('Total') || rowStr.startsWith('หมายเหตุ')) continue;

      let rawEv = colMap.event !== undefined ? row[colMap.event] : undefined;
      let rawPlate = colMap.plate !== undefined ? row[colMap.plate] : row[1];
      let rawDriver = colMap.driver !== undefined ? row[colMap.driver] : undefined;
      let rawTitle = colMap.title !== undefined ? row[colMap.title] : undefined;
      let rawFirst = colMap.firstName !== undefined ? row[colMap.firstName] : undefined;
      let rawLast = colMap.lastName !== undefined ? row[colMap.lastName] : undefined;
      let rawGroup = colMap.contractGroup !== undefined ? row[colMap.contractGroup] : undefined;
      let rawMonth = colMap.month !== undefined ? row[colMap.month] : undefined;
      let rawYear = colMap.year !== undefined ? row[colMap.year] : undefined;
      let rawTotal = colMap.totalAlarm !== undefined ? row[colMap.totalAlarm] : undefined;
      let rawEvId = colMap.eventId !== undefined ? row[colMap.eventId] : undefined;
      let rawType = colMap.alarmType !== undefined ? row[colMap.alarmType] : undefined;
      let rawDate = colMap.eventDate !== undefined ? row[colMap.eventDate] : undefined;
      if (!rawDate) {
        row.forEach((val) => {
          if (val === undefined || val === null || val === '') return;
          if (val instanceof Date) {
            rawDate = val;
            return;
          }
          if (typeof val === 'number' && val > 30000 && val < 60000) {
            rawDate = val;
            return;
          }
          const vStr = String(val).trim();
          if (
            vStr.match(/^\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4}/) ||
            vStr.match(/^\d{4}[-/.]\d{1,2}[-/.]\d{1,2}/)
          ) {
            if (!rawDate) rawDate = vStr;
          }
        });
      }
      const eventDate = normalizeEventDate(rawDate);

      let plateVal = normalizeVehiclePlate(rawPlate);
      let driverVal = normalizeDriverName(rawDriver, rawTitle, rawFirst, rawLast);

      // Scan row for vehicle plate if missing or invalid
      if (plateVal === '-' || /^\d{1,3}$/.test(String(rawPlate || '').trim())) {
        // Priority 1: Check Column B (index 1)
        if (row[1] !== undefined) {
          const bNorm = normalizeVehiclePlate(row[1]);
          if (bNorm !== '-') {
            plateVal = bNorm;
          }
        }
        // Priority 2: Check all cells in row
        if (plateVal === '-') {
          for (let cIdx = 0; cIdx < row.length; cIdx++) {
            const val = row[cIdx];
            const vStr = String(val || '').trim();
            if (!vStr || isExcludedAlarmEvent(vStr)) continue;
            const pNorm = normalizeVehiclePlate(vStr);
            if (pNorm !== '-') {
              plateVal = pNorm;
              break;
            }
          }
        }
      }

      // Scan row for driver name if missing or '-'
      if (driverVal === '-') {
        row.forEach((val) => {
          const vStr = String(val || '').trim();
          if (!vStr || isExcludedAlarmEvent(vStr)) return;
          if (vStr.startsWith('นาย') || vStr.startsWith('นาง') || vStr.startsWith('Mr.') || vStr.startsWith('Ms.')) {
            driverVal = normalizeDriverName(vStr);
          }
        });
      }

      const driverName = driverVal;
      const plate = plateVal;
      const contractGroup = normalizeContractGroup(
        String(rawGroup || sheetName || ''),
        `${sheetName} ${plate} ${driverName} ${rowStr}`
      );
      const monthInfo = normalizeMonthNameAndNo(rawMonth || eventDate);
      const year = normalizeYearValue(rawYear || eventDate);
      const cleanEventId = rawEvId !== undefined && rawEvId !== null && String(rawEvId).trim() !== '' && String(rawEvId).trim() !== '-' ? String(rawEvId).trim() : undefined;

      // Extract Latitude & Longitude from separate columns or fallback row search
      let rawLat = colMap.lat !== undefined ? row[colMap.lat] : undefined;
      let rawLng = colMap.lng !== undefined ? row[colMap.lng] : undefined;
      let rawLocName = colMap.locationName !== undefined ? row[colMap.locationName] : undefined;

      if ((rawLat === undefined || rawLat === null || rawLat === '') || (rawLng === undefined || rawLng === null || rawLng === '')) {
        row.forEach((val) => {
          if (val === undefined || val === null || val === '') return;
          const num = Number(val);
          if (!isNaN(num) && num !== 0) {
            if (rawLat === undefined && num >= 5.0 && num <= 22.0) {
              rawLat = num;
            } else if (rawLng === undefined && num >= 97.0 && num <= 106.0) {
              rawLng = num;
            }
          }
        });
      }

      let parsedLat: number | undefined = rawLat !== undefined && rawLat !== null && rawLat !== '' ? Number(rawLat) : undefined;
      let parsedLng: number | undefined = rawLng !== undefined && rawLng !== null && rawLng !== '' ? Number(rawLng) : undefined;
      if (parsedLat !== undefined && isNaN(parsedLat)) parsedLat = undefined;
      if (parsedLng !== undefined && isNaN(parsedLng)) parsedLng = undefined;

      let locationNameResult: string | undefined = rawLocName !== undefined && rawLocName !== null && String(rawLocName).trim() !== '' && String(rawLocName).trim() !== '-' ? String(rawLocName).trim() : undefined;

      if (parsedLat !== undefined && parsedLng !== undefined && (parsedLat !== 0 || parsedLng !== 0)) {
        const combinedCoords = `${parsedLat}, ${parsedLng}`;
        if (!locationNameResult) {
          locationNameResult = combinedCoords;
        } else if (!locationNameResult.includes(String(parsedLat))) {
          locationNameResult = `${locationNameResult} (${combinedCoords})`;
        }
      }

      // Check if this sheet is Matrix format (has matrix event columns)
      if (colMap.matrixEventCols && colMap.matrixEventCols.length > 0) {
        let foundMatrixEntries = false;

        for (const mCol of colMap.matrixEventCols) {
          const val = row[mCol.colIdx];
          const countNum = Number(String(val || '').trim().replace(/,/g, ''));

          if (!isNaN(countNum) && countNum > 0) {
            foundMatrixEntries = true;
            globalIdx++;
            const eventName = mCol.eventName;
            const alarmType = getAlarmTypeForEvent(eventName, systemName);

            records.push({
              id: `IMP-${Date.now()}-${globalIdx}`,
              eventId: cleanEventId,
              eventDate: eventDate || undefined,
              no: globalIdx,
              monthNo: monthInfo.monthNo,
              month: monthInfo.month,
              year,
              contractGroup,
              alarmType,
              event: eventName,
              totalAlarm: countNum,
              plate: plate !== '-' ? plate : undefined,
              driverName: driverName !== '-' ? driverName : undefined,
              lat: parsedLat,
              lng: parsedLng,
              locationName: locationNameResult,
              type: colMap.type !== undefined ? String(row[colMap.type] || '') : undefined,
              totalMileageKm: colMap.totalMileageKm !== undefined ? Number(row[colMap.totalMileageKm]) || undefined : undefined,
              status: colMap.status !== undefined ? String(row[colMap.status] || '') : undefined,
            });
          }
        }

        // If no matrix column had count > 0, but rawTotal > 0, create a single fallback record if plate or driver exists
        if (!foundMatrixEntries && Number(rawTotal) > 0 && (plate !== '-' || driverName !== '-')) {
          globalIdx++;
          const eventName = 'MDVR ไม่พร้อมใช้งาน';
          const alarmType = getAlarmTypeForEvent(eventName, systemName);
          records.push({
            id: `IMP-${Date.now()}-${globalIdx}`,
            eventId: cleanEventId,
            eventDate: eventDate || undefined,
            no: globalIdx,
            monthNo: monthInfo.monthNo,
            month: monthInfo.month,
            year,
            contractGroup,
            alarmType,
            event: eventName,
            totalAlarm: Number(rawTotal),
            plate: plate !== '-' ? plate : undefined,
            driverName: driverName !== '-' ? driverName : undefined,
            lat: parsedLat,
            lng: parsedLng,
            locationName: locationNameResult,
            type: colMap.type !== undefined ? String(row[colMap.type] || '') : undefined,
            totalMileageKm: colMap.totalMileageKm !== undefined ? Number(row[colMap.totalMileageKm]) || undefined : undefined,
            status: colMap.status !== undefined ? String(row[colMap.status] || '') : undefined,
          });
        }
      } else {
        // Standard Flat Table row handling
        let eventVal = String(rawEv || '').trim();

        // Scan row for event description if missing or generic
        if (!eventVal || eventVal === 'เหตุการณ์ทั่วไป') {
          row.forEach((val) => {
            const vStr = String(val || '').trim();
            if (!vStr || isExcludedAlarmEvent(vStr)) return;
            if (
              vStr.includes('ความเร็ว') ||
              vStr.includes('เบรก') ||
              vStr.includes('กระชาก') ||
              vStr.includes('เข็มขัด') ||
              vStr.includes('จอด') ||
              vStr.includes('รูดบัตร') ||
              vStr.includes('เสียบบัตร') ||
              vStr.includes('สวิตซ์') ||
              vStr.includes('สวิทซ์') ||
              vStr.includes('MDVR') ||
              vStr.includes('กล้อง') ||
              vStr.includes('GPS') ||
              vStr.includes('Fatigue') ||
              vStr.includes('Attention') ||
              vStr.includes('ง่วง') ||
              vStr.includes('โทรศัพท์')
            ) {
              eventVal = vStr;
            }
          });
        }

        if (isExcludedAlarmEvent(eventVal)) continue;

        let eventName = normalizeEventName(String(eventVal || ''));
        let alarmType = '';
        if (rawType) {
          alarmType = getAlarmTypeForEvent(String(rawType), systemName);
          if (!eventName) eventName = normalizeEventName(String(rawType));
        } else if (eventName) {
          alarmType = getAlarmTypeForEvent(eventName, systemName);
        } else {
          alarmType = systemName === 'FATIGUE' ? 'Attention off road' : 'Checking alarm';
          eventName = systemName === 'FATIGUE' ? 'Attention off road - distracted driving' : 'MDVR ไม่พร้อมใช้งาน';
        }

        let parsedTotalAlarm = !isNaN(Number(String(rawTotal || '').replace(/,/g, '').trim())) && Number(String(rawTotal || '').replace(/,/g, '').trim()) > 0
          ? Number(String(rawTotal || '').replace(/,/g, '').trim())
          : undefined;

        if (parsedTotalAlarm === undefined) {
          // Fallback scan: check row cells from right to left for a standalone positive integer
          for (let cIdx = row.length - 1; cIdx >= 0; cIdx--) {
            if (cIdx === colMap.plate || cIdx === colMap.driver || cIdx === colMap.event || cIdx === colMap.eventDate || cIdx === colMap.year || cIdx === colMap.month || cIdx === colMap.contractGroup || cIdx === colMap.alarmType) continue;
            const cellVal = row[cIdx];
            if (cellVal !== undefined && cellVal !== null && cellVal !== '') {
              const cleaned = String(cellVal).replace(/,/g, '').trim();
              const num = Number(cleaned);
              if (!isNaN(num) && num > 0 && Number.isInteger(num) && num < 1000000) {
                parsedTotalAlarm = num;
                break;
              }
            }
          }
        }

        const totalAlarm = parsedTotalAlarm !== undefined ? parsedTotalAlarm : 1;

        if (plate === '-' && driverName === '-' && (!eventName || String(eventName).trim() === '')) {
          continue;
        }

        globalIdx++;
        records.push({
          id: `IMP-${Date.now()}-${globalIdx}`,
          eventId: cleanEventId,
          eventDate: eventDate || undefined,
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
          lat: parsedLat,
          lng: parsedLng,
          locationName: locationNameResult,
          type: colMap.type !== undefined ? String(row[colMap.type] || '') : undefined,
          totalMileageKm: colMap.totalMileageKm !== undefined ? Number(row[colMap.totalMileageKm]) || undefined : undefined,
          status: colMap.status !== undefined ? String(row[colMap.status] || '') : undefined,
        });
      }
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
      const genericEvMatch = line.match(/(เบรกกะทันหัน|ออกตัวกระชาก|ความเร็วเกิน[^\s]*|ไม่คาดเข็มขัด[^\s]*|จอดนอกจุด[^\s]*|ไม่ได้รูดบัตร|จอดรถติดเครื่อง[^\s]*|MDVR[^\s]*|กล้อง[^\s]*|GPS[^\s]*|3G[^\s]*|สัญญาณ[^\s]*|Fatigue[^\s]*|Attention[^\s]*|Field of view[^\s]*)/i);
      if (genericEvMatch) {
        rawEv = genericEvMatch[1];
      }
    }

    // 4. Extract Event Date, Month & Year
    const datePatternMatch = line.match(/\b(\d{4}[-/]\d{1,2}[-/]\d{1,2}|\d{1,2}[-/]\d{1,2}[-/]\d{2,4})(\s+\d{1,2}:\d{2}(?::\d{2})?)?\b/);
    const rawDateStr = datePatternMatch ? datePatternMatch[0] : undefined;
    const eventDate = normalizeEventDate(rawDateStr);

    const monthMatch = line.match(/(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC|ม\.ค\.|ก\.พ\.|มี\.ค\.|เม\.ย\.|พ\.ค\.|มิ\.ย\.|ก\.ค\.|ส\.ค\.|ก\.ย\.|ต\.ค\.|พ\.ย\.|ธ\.ค\.)/i);
    const yearMatch = line.match(/\b(2025|2026|2568|2569)\b/);

    // 5. Extract Latitude and Longitude if present in line e.g. "8.961963, 99.292508"
    const coordPairMatch = line.match(/(-?\d{1,2}\.\d{4,8})\s*[,|\s\t]+\s*(-?\d{2,3}\.\d{4,8})/);
    let pdfLat: number | undefined = undefined;
    let pdfLng: number | undefined = undefined;
    let pdfLocName: string | undefined = undefined;
    if (coordPairMatch) {
      pdfLat = Number(coordPairMatch[1]);
      pdfLng = Number(coordPairMatch[2]);
      if (!isNaN(pdfLat) && !isNaN(pdfLng)) {
        pdfLocName = `${pdfLat}, ${pdfLng}`;
      }
    }

    // 6. Extract Total Alarm count (excluding numbers that are part of plate, date, year, or coordinates)
    let cleanedLineForCount = line;
    if (rawPlate) cleanedLineForCount = cleanedLineForCount.replace(rawPlate, ' ');
    if (rawDateStr) cleanedLineForCount = cleanedLineForCount.replace(rawDateStr, ' ');
    if (yearMatch) cleanedLineForCount = cleanedLineForCount.replace(yearMatch[0], ' ');
    if (coordPairMatch) cleanedLineForCount = cleanedLineForCount.replace(coordPairMatch[0], ' ');

    const remainingNumbers = cleanedLineForCount.match(/\b\d+\b/g);
    let extractedCount = 1;
    if (remainingNumbers && remainingNumbers.length > 0) {
      const candidateNum = Number(remainingNumbers[remainingNumbers.length - 1]);
      if (!isNaN(candidateNum) && candidateNum > 0 && candidateNum < 100000) {
        extractedCount = candidateNum;
      }
    }

    if (rawPlate || rawDriver || rawEv) {
      const driverName = normalizeDriverName(rawDriver);
      const plate = normalizeVehiclePlate(rawPlate);
      const contractGroup = normalizeContractGroup(line, `${plate} ${driverName}`);
      const eventName = normalizeEventName(rawEv || (systemName === 'FLEET' ? '' : 'เหตุการณ์ทั่วไป'));
      const alarmType = getAlarmTypeForEvent(eventName, systemName);
      const monthInfo = normalizeMonthNameAndNo(monthMatch ? monthMatch[1] : eventDate);
      const year = normalizeYearValue(yearMatch ? yearMatch[1] : eventDate);

      globalIdx++;
      records.push({
        id: `PDF-${Date.now()}-${globalIdx}`,
        eventDate: eventDate || undefined,
        no: globalIdx,
        monthNo: monthInfo.monthNo,
        month: monthInfo.month,
        year,
        contractGroup,
        alarmType,
        event: eventName,
        totalAlarm: extractedCount,
        plate: plate !== '-' ? plate : undefined,
        driverName: driverName !== '-' ? driverName : undefined,
        lat: pdfLat,
        lng: pdfLng,
        locationName: pdfLocName,
      });
    }
  }

  return records;
}

/**
 * Helper to post-process and ensure 100% normalized contract group, plate, driver, event, and alarmType
 */
function postProcessParsedRecords(
  records: ParsedDocumentRecord[],
  systemName: 'IVMS' | 'FATIGUE' | 'FLEET'
): ParsedDocumentRecord[] {
  if (!records || !Array.isArray(records)) return [];

  const filtered = records.filter((r) => {
    if (isExcludedAlarmEvent(r.event, systemName)) return false;
    if (systemName === 'FATIGUE' && isSpeedAlarmEvent(r.event)) return false;
    return true;
  });

  return filtered.map((r, idx) => {
    const driverName = normalizeDriverName(r.driverName);
    const plate = normalizeVehiclePlate(r.plate);
    const group = normalizeContractGroup(
      r.contractGroup,
      `${plate} ${driverName} ${r.locationName || ''}`
    );
    const event = normalizeEventName(r.event || '');
    const alarmType = getAlarmTypeForEvent(event, systemName);

    return {
      ...r,
      no: r.no || idx + 1,
      driverName: driverName !== '-' ? driverName : undefined,
      plate: plate !== '-' ? plate : undefined,
      contractGroup: group,
      event: event || (systemName === 'FATIGUE' ? 'Attention off road - distracted driving' : 'MDVR ไม่พร้อมใช้งาน'),
      alarmType,
    };
  }).filter((r) => {
    if (systemName === 'FATIGUE' && isSpeedAlarmEvent(r.event)) return false;
    return true;
  });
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
        return postProcessParsedRecords(records, systemName);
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
        return postProcessParsedRecords(records, systemName);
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
          throw new Error(sanitizeErrorMessage(data.error || 'ไม่สามารถวิเคราะห์ไฟล์ด้วย Gemini AI ได้'));
        }

        const rawRecords = data.records || [];
        resolve(postProcessParsedRecords(rawRecords, systemName));
      } catch (err: any) {
        reject(new Error(sanitizeErrorMessage(err)));
      }
    };
    reader.onerror = (e) => reject(new Error('เกิดข้อผิดพลาดในการอ่านไฟล์เอกสาร'));
    reader.readAsDataURL(file);
  });
}
