export const SAFETY_ALARM_EVENTS = [
  'ความเร็วเกินกำหนดสิบล้อ',
  'สิบล้อขับเร็วมากกว่า 3 ครั้งใน 1 ชม',
  'ความเร็วเกินกำหนดกึ่งพ่วง',
  'กึ่งพ่วงขับเร็วมากกว่า 3 ครั้งใน 1 ชม',
  'เบรกกะทันหัน',
  'ออกตัวกระชาก',
  'ไม่คาดเข็มขัดนิรภัย',
  'มีโอกาสเกิดอุบัติเหตุ',
  'ขับรถสะสมเกิน 10 ชั่วโมง',
  'ขับรถต่อเนื่องเกิน 4 ชั่วโมง',
  'ความเร็วเกินกำหนดในพื้นที่ควบคุม',
  'มีการกดปุ่มฉุกเฉิน',
] as const;

export const ABNORMAL_ALARM_EVENTS = [
  'ไม่ได้รูดบัตร',
  'จอดรถติดเครื่องนานเกินกว่ากำหนด',
  'จอดนอกจุดที่กำหนด',
  'รถออกนอกเส้นทางที่กำหนด',
  'สวิตซ์ปิดกล้อง',
  'สวิตซ์ปิดกล้องในคลัง',
  'เข้าในพื้นที่ห้ามเข้า',
  'พขร ถูกระงับ/Blacklist ขึ้นขับขี่',
] as const;

export const CHECKING_ALARM_EVENTS = [
  'MDVR ไม่พร้อมใช้งาน',
  'กล้องไม่พร้อมใช้งาน',
  'HDD ไม่พร้อมใช้งาน',
  'SD ไม่พร้อมใช้งาน',
  'สัญญาณ GPS ขาดหายต่อเนื่อง',
  'GPS ขาดหายต่อเนื่อง',
  'GPS ถูกถอด/หลุดหลวม',
  'ระบบไฟ GPS ผิดปกติ',
  'สัญญาณ 3G ขาดหายต่อเนื่อง',
  'อุปกรณ์ GPS ลัดวงจร',
  'การเชื่อมต่อซิมการ์ดของ GPS ผิดปกติ',
  'มีการรบกวนสัญญาณ GPS',
  'ไม่ได้รูดบัตร',
  'ไม่รูดบัตร',
  'สวิตซ์ปิดกล้อง',
  'สวิตซ์ปิดกล้องในคลัง',
] as const;

export const FATIGUE_ALARM_EVENTS = [
  'Fatigue - microsleep',
  'Fatigue - drowsiness',
] as const;

export const ATTENTION_OFF_ROAD_EVENTS = [
  'Attention off road - cell phone use',
  'Attention off road - distracted driving',
  'Attention off road - notifiable distracted driving',
  'Attention off road - notifiable eye closure',
  'Attention off road - Other distraction',
] as const;

export const FIELD_OF_VIEW_EXCEPTION_EVENTS = [
  'Field of view exception - camera misaligned',
  'Field of view exception - camera out of focus',
  'Field of view exception - facial features obscured',
  'Field of view exception - operator out of position',
  'Field of view exception - sensors covered',
  'Field of view exception - fatigue ไม่พร้อมใช้งาน',
] as const;

export const EXCLUDED_ALARM_EVENTS = [
  'แจ้งเตือนการขับขี่ก่อน 10 ชั่วโมง',
  'แจ้งเตือนการขับขี่ก่อน 4 ชั่วโมง',
] as const;

/**
 * Check if an event name is one of the excluded events that should be omitted from the system.
 */
export function isExcludedAlarmEvent(rawEvent?: string): boolean {
  if (!rawEvent) return false;
  const clean = String(rawEvent).trim();
  if (
    clean.includes('แจ้งเตือนการขับขี่ก่อน 10') ||
    clean.includes('แจ้งเตือนขับขี่ก่อน 10') ||
    clean.includes('ก่อน 10 ชั่วโมง') ||
    clean.includes('ก่อน 10 ชม')
  ) {
    return true;
  }
  if (
    clean.includes('แจ้งเตือนการขับขี่ก่อน 4') ||
    clean.includes('แจ้งเตือนขับขี่ก่อน 4') ||
    clean.includes('ก่อน 4 ชั่วโมง') ||
    clean.includes('ก่อน 4 ชม')
  ) {
    return true;
  }
  return false;
}

/**
 * Classifies an event name into one of the three required Alarm Types:
 * - IVMS: Safety alarm, Abnormal alarm, Checking alarm
 * - FATIGUE: Fatigue, Attention off road, Field of view exception
 */
export function getAlarmTypeForEvent(rawEvent?: string, systemName?: string): string {
  if (!rawEvent) {
    return systemName === 'FATIGUE' ? 'Fatigue' : 'Checking alarm';
  }
  const clean = String(rawEvent).trim();

  if (systemName === 'FATIGUE') {
    if (
      clean.includes('ง่วง') ||
      clean.includes('หลับตา') ||
      clean.includes('หาว') ||
      clean.includes('เหนื่อยล้า') ||
      clean.toLowerCase().includes('fatigue') ||
      clean.toLowerCase().includes('sleep')
    ) {
      return 'Fatigue';
    }
    if (
      clean.includes('สมาธิ') ||
      clean.includes('ไม่มองทาง') ||
      clean.includes('โทรศัพท์') ||
      clean.includes('สูบบุหรี่') ||
      clean.includes('มองข้าง') ||
      clean.includes('ก้มหน้า') ||
      clean.includes('เหม่อลอย') ||
      clean.toLowerCase().includes('attention') ||
      clean.toLowerCase().includes('phone')
    ) {
      return 'Attention off road';
    }
    if (
      clean.includes('กล้อง') ||
      clean.includes('ปิดบัง') ||
      clean.includes('มุมมอง') ||
      clean.includes('เบี่ยงเบน') ||
      clean.includes('ไม่สะอาด') ||
      clean.includes('ตรวจไม่พบ') ||
      clean.toLowerCase().includes('field of view') ||
      clean.toLowerCase().includes('fov')
    ) {
      return 'Field of view exception';
    }
    return 'Fatigue';
  }

  // 1. Safety Alarm
  if (
    clean.includes('ความเร็ว') ||
    clean.includes('สิบล้อ') ||
    clean.includes('กึ่งพ่วง') ||
    clean.includes('เบรก') ||
    clean.includes('กระชาก') ||
    clean.includes('เข็มขัด') ||
    clean.includes('อุบัติเหตุ') ||
    clean.includes('ขับรถสะสม') ||
    clean.includes('ขับรถต่อเนื่อง') ||
    clean.includes('ปุ่มฉุกเฉิน') ||
    clean.includes('ฉุกเฉิน') ||
    clean.toLowerCase().includes('speed') ||
    clean.toLowerCase().includes('belt') ||
    clean.toLowerCase().includes('brake') ||
    clean.toLowerCase().includes('fatigue')
  ) {
    return 'Safety alarm';
  }

  // 2. Abnormal Alarm
  if (
    clean.includes('ไม่ได้รูดบัตร') ||
    clean.includes('ไม่รูดบัตร') ||
    clean.includes('ไม่เสียบบัตร') ||
    clean.includes('รูดบัตร') ||
    clean.includes('ใบขับขี่') ||
    clean.includes('จอดรถติดเครื่อง') ||
    clean.includes('จอดติดเครื่อง') ||
    clean.includes('จอดนอกจุด') ||
    clean.includes('ออกนอกเส้นทาง') ||
    clean.includes('นอกเส้นทาง') ||
    clean.includes('สวิตซ์ปิดกล้อง') ||
    clean.includes('สวิทซ์ปิดกล้อง') ||
    clean.includes('พื้นที่ห้ามเข้า') ||
    clean.includes('Blacklist') ||
    clean.includes('ถูกระงับ')
  ) {
    return 'Abnormal alarm';
  }

  // 3. Checking Alarm
  if (
    clean.includes('MDVR') ||
    clean.includes('กล้อง') ||
    clean.includes('ปิดกล้อง') ||
    clean.includes('กล้องดับ') ||
    clean.includes('HDD') ||
    clean.includes('SD') ||
    clean.includes('GPS') ||
    clean.includes('3G') ||
    clean.includes('4G') ||
    clean.includes('5G') ||
    clean.includes('ระบบไฟ') ||
    clean.includes('ลัดวงจร') ||
    clean.includes('ซิมการ์ด') ||
    clean.includes('ซิม') ||
    clean.includes('รบกวนสัญญาณ') ||
    clean.includes('ขาดหาย') ||
    clean.includes('สัญญาณ') ||
    clean.includes('ถอด') ||
    clean.includes('หลุดหลวม') ||
    clean.includes('ไม่พร้อมใช้งาน') ||
    clean.includes('ไม่พร้อม') ||
    clean.includes('อุปกรณ์')
  ) {
    return 'Checking alarm';
  }

  return 'Checking alarm';
}

/**
 * Normalizes raw event names into standard Thai event descriptions
 */
export function normalizeEventName(rawEvent?: string): string {
  if (!rawEvent) return 'เหตุการณ์ทั่วไป';
  const clean = String(rawEvent).trim();

  if (
    clean === 'ความเร็วเกินกำหนด' ||
    clean === 'ความเร็วเกิน' ||
    clean === 'ความเร็วเกินกำหนด (Speeding)'
  ) {
    return 'ความเร็วเกินกำหนดกึ่งพ่วง';
  }
  if (clean.includes('สิบล้อ') && clean.includes('ความเร็ว')) {
    return 'ความเร็วเกินกำหนดสิบล้อ';
  }
  if (clean.includes('พื้นที่ควบคุม') && clean.includes('ความเร็ว')) {
    return 'ความเร็วเกินกำหนดในพื้นที่ควบคุม';
  }
  if (clean.includes('กึ่งพ่วง') && clean.includes('ความเร็ว')) {
    return 'ความเร็วเกินกำหนดกึ่งพ่วง';
  }
  if (clean.includes('จอดรถติดเครื่องนาน')) {
    return 'จอดรถติดเครื่องนานเกินกว่ากำหนด';
  }
  if (clean.includes('ไม่คาดเข็มขัด') || clean.includes('ไม่ได้คาดเข็มขัด')) {
    return 'ไม่คาดเข็มขัดนิรภัย';
  }
  if (clean.includes('สวิตซ์ปิดกล้องในคลัง') || clean.includes('สวิทซ์ปิดกล้องในคลัง')) {
    return 'สวิตซ์ปิดกล้องในคลัง';
  }
  if (clean.includes('สวิตซ์ปิดกล้อง') || clean.includes('สวิทซ์ปิดกล้อง')) {
    return 'สวิตซ์ปิดกล้อง';
  }
  if (clean.includes('ขับรถสะสม')) {
    return 'ขับรถสะสมเกิน 10 ชั่วโมง';
  }
  if (clean.includes('ขับรถต่อเนื่อง')) {
    return 'ขับรถต่อเนื่องเกิน 4 ชั่วโมง';
  }
  if (clean.includes('รถออกนอกเส้นทาง')) {
    return 'รถออกนอกเส้นทางที่กำหนด';
  }
  if (clean.includes('ถูกระงับ') || clean.includes('Blacklist')) {
    return 'พขร ถูกระงับ/Blacklist ขึ้นขับขี่';
  }
  if (clean.includes('ถอด') || clean.includes('หลุดหลวม')) {
    return 'GPS ถูกถอด/หลุดหลวม';
  }
  if (clean.includes('ปุ่มฉุกเฉิน') || clean.includes('ฉุกเฉิน')) {
    return 'มีการกดปุ่มฉุกเฉิน';
  }

  // Fatigue events mapping
  if (clean.includes('microsleep') || clean === 'อาการง่วงนอน / หลับตา' || clean.includes('ง่วง')) {
    return 'Fatigue - microsleep';
  }
  if (clean.includes('drowsiness') || clean.includes('หาว') || clean.includes('เหนื่อยล้า')) {
    return 'Fatigue - drowsiness';
  }
  if (clean.includes('cell phone') || clean === 'พขร. ใช้โทรศัพท์ขณะขับขี่') {
    return 'Attention off road - cell phone use';
  }
  if (clean.toLowerCase().includes('other distraction') || clean.includes('distraction อื่นๆ')) {
    return 'Attention off road - Other distraction';
  }
  if (clean === 'notifiable distracted driving') {
    return 'Attention off road - notifiable distracted driving';
  }
  if (clean === 'notifiable eye closure') {
    return 'Attention off road - notifiable eye closure';
  }
  if (clean.includes('distracted') || clean.includes('สมาธิ') || clean.includes('ไม่มองทาง') || clean.includes('สูบบุหรี่') || clean.includes('มองข้าง') || clean.includes('ก้มหน้า') || clean.includes('เหม่อลอย')) {
    return 'Attention off road - distracted driving';
  }
  if (clean.includes('camera misaligned') || clean === 'มุมมองกล้องเบี่ยงเบน') {
    return 'Field of view exception - camera misaligned';
  }
  if (clean.includes('camera out of focus')) {
    return 'Field of view exception - camera out of focus';
  }
  if (clean.includes('facial features obscured') || clean === 'กล้องถูกปิดบัง / บดบัง') {
    return 'Field of view exception - facial features obscured';
  }
  if (clean.includes('operator out of position') || clean === 'ตรวจไม่พบ พขร. ในมุมมองกล้อง') {
    return 'Field of view exception - operator out of position';
  }
  if (clean.includes('sensors covered') || clean === 'เลนส์กล้องไม่สะอาด / มีสิ่งกีดขวาง') {
    return 'Field of view exception - sensors covered';
  }
  if (clean.includes('fatigue ไม่พร้อมใช้งาน') || clean === 'กล้อง / เซ็นเซอร์ขัดข้อง') {
    return 'Field of view exception - fatigue ไม่พร้อมใช้งาน';
  }

  return clean;
}

/**
 * Normalizes Contract Group Names according to system guidelines:
 * 1. COD-CLEAN-FUEL-SOUTH -> COD-CLEAN/FUEL-SOUTH
 * 2. COD-CLEAN/FUEL-SOUTH-S or COD-CLEAN-FUEL-SOUTH-S -> COD-CLEAN/FUEL-SOUTH
 * 3. STO/COD-AVIA-SOUTH -> STO/COD-AVIA-SOUTH (counted and preserved)
 */
export function normalizeContractGroup(rawGroup?: string, fallbackContext?: string): string {
  const combined = `${rawGroup || ''} ${fallbackContext || ''}`.toUpperCase().trim();

  if (
    combined.includes('AVIA') ||
    combined.includes('STO/COD-AVIA-SOUTH') ||
    combined.includes('STO-COD-AVIA-SOUTH') ||
    combined.includes('COD-AVIA') ||
    combined.includes('AVIA-SOUTH') ||
    combined.includes('น้ำมันเครื่องบิน') ||
    combined.includes('เครื่องบิน')
  ) {
    return 'STO/COD-AVIA-SOUTH';
  }

  if (
    combined.includes('SOUTH-S') ||
    combined.endsWith('-S') ||
    combined.includes('FUEL-SOUTH-S') ||
    combined.includes('FUEL-SOUTH S')
  ) {
    return 'COD-CLEAN/FUEL-SOUTH';
  }

  if (
    combined.includes('COD-CLEAN-FUEL-SOUTH') ||
    combined.includes('COD-CLEAN/FUEL-SOUTH') ||
    combined.includes('CLEAN-FUEL-SOUTH') ||
    combined.includes('CLEAN/FUEL-SOUTH') ||
    combined.includes('CLEAN-FUEL') ||
    combined.includes('CLEAN/FUEL')
  ) {
    return 'COD-CLEAN/FUEL-SOUTH';
  }

  return rawGroup ? String(rawGroup).trim() : 'COD-CLEAN/FUEL-SOUTH';
}

/**
 * Normalizes year value (e.g., 2569 -> 2026)
 */
export function normalizeYearValue(yearVal: any): number {
  if (!yearVal) return 2026;
  let y = Number(yearVal);
  if (isNaN(y)) {
    const match = String(yearVal).match(/\d{4}/);
    if (match) y = Number(match[0]);
    else return 2026;
  }
  if (y > 2500) y -= 543; // Convert Thai Buddhist year to AD
  return y;
}

/**
 * Normalizes plate value for comparison
 */
export function normalizePlateValue(plateStr?: string): string {
  if (!plateStr) return 'ALL';
  return String(plateStr).replace(/[\s\-\.\/]/g, '').toUpperCase();
}

/**
 * Extracts Year, Month, Day, Hour, Minute, Second, Plate, and Event from a record
 */
export function extractDeduplicationFields(record: any) {
  let year = normalizeYearValue(record.year);
  let month = record.monthNo || record.month || 1;
  let day = record.day || 1;
  let hour = 0;
  let minute = 0;
  let second = 0;

  // Extract from full date string if available (e.g. '2026-07-25', '25/07/2026', '2026-07-25 14:30:15')
  const dateStr = record.date || record.incidentDate || record.importedAt || record.timestamp || '';
  if (typeof dateStr === 'string' && dateStr.trim().length > 0) {
    const dateMatch = dateStr.match(/(\d{4}|\d{2})[-/](\d{1,2})[-/](\d{1,2})/);
    if (dateMatch) {
      const parsedY = Number(dateMatch[1]);
      year = normalizeYearValue(parsedY < 100 ? 2000 + parsedY : parsedY);
      month = Number(dateMatch[2]);
      day = Number(dateMatch[3]);
    }
  }

  // Extract time from timeOfDay / time / importedAt / dateStr
  const timeStr = record.time || record.timeOfDay || record.importTime || dateStr || '';
  if (typeof timeStr === 'string' && timeStr.trim().length > 0) {
    const timeMatch = timeStr.match(/(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/);
    if (timeMatch) {
      hour = Number(timeMatch[1]);
      minute = Number(timeMatch[2]);
      second = timeMatch[3] ? Number(timeMatch[3]) : 0;
    }
  }

  const plate = normalizePlateValue(record.plate || record.vehiclePlate);
  const event = normalizeEventName(record.event || '');

  return {
    year,
    month: String(month).toUpperCase(),
    day,
    hour,
    minute,
    second,
    plate,
    event: event.toLowerCase().trim(),
  };
}

/**
 * Normalizes driver full name with title prefix (นาย, นาง, นางสาว, Mr., Ms., etc.),
 * stripping noise/IDs in parentheses, unifying internal spacing for high accuracy.
 */
export function normalizeDriverName(
  rawName?: string,
  rawTitle?: string,
  rawFirstName?: string,
  rawLastName?: string
): string {
  let combined = '';

  if (rawFirstName || rawLastName) {
    const t = rawTitle ? String(rawTitle).trim() : '';
    const fn = rawFirstName ? String(rawFirstName).trim() : '';
    const ln = rawLastName ? String(rawLastName).trim() : '';
    combined = `${t} ${fn} ${ln}`.trim();
  } else if (rawName) {
    combined = String(rawName).trim();
  }

  if (!combined || combined === '-' || combined === 'null' || combined === 'undefined') {
    return '-';
  }

  // Strip leading ID numbers like "00123 - นายวิชาญ ใจตรง" or "0481: นายวิชาญ"
  combined = combined.replace(/^\d+[\s\-\:\.\_]+/, '');
  // Strip trailing or enclosed ID codes in parentheses/brackets e.g. "นายวิชาญ ใจตรง (00123)"
  combined = combined.replace(/[\(\[\{][A-Za-z0-9_\-\s]+[\)\]\}]$/, '');
  combined = combined.replace(/\s+/g, ' ').trim();

  // Standardize title prefixes if spaced apart, e.g. "นาย วิชาญ  ใจตรง" -> "นายวิชาญ ใจตรง"
  combined = combined.replace(/^(นาย|นางสาว|นาง|ด\.ช\.|ด\.ญ\.|Mr\.|Mrs\.|Ms\.|MR\.|MRS\.|MS\.)\s+/i, '$1');

  // If driver name does not have a title prefix and starts with Thai character, auto-add "นาย"
  if (!/^(นาย|นางสาว|นาง|ด\.ช\.|ด\.ญ\.|Mr\.|Mrs\.|Ms\.|MR\.|MRS\.|MS\.)/i.test(combined) && /^[ก-ฮ]/.test(combined)) {
    combined = `นาย${combined}`;
  }

  const parts = combined.split(' ').filter(Boolean);
  if (parts.length >= 2) {
    return parts.join(' ');
  }

  return combined;
}

/**
 * Normalizes vehicle license plate e.g. "นศ.70-4136", "70-4136", "นศ70-4136"
 */
export function normalizeVehiclePlate(rawPlate?: string): string {
  if (!rawPlate) return '-';
  let str = String(rawPlate).trim();
  if (!str || str === '-' || str === 'ALL' || str === 'null' || str === 'undefined') {
    return '-';
  }
  // Remove excessive whitespace
  str = str.replace(/\s+/g, '');
  // Standardize "70-XXXX" to "นศ.70-XXXX"
  if (/^\d{2}\-\d{4}$/.test(str)) {
    str = `นศ.${str}`;
  }
  // Standardize "นศ70-XXXX" to "นศ.70-XXXX"
  if (/^นศ\d{2}\-\d{4}$/.test(str)) {
    str = str.replace(/^นศ/, 'นศ.');
  }
  return str;
}

/**
 * Maps raw month representations (Thai names, numbers, English short codes)
 * to standard monthNo (1-12) and English short code ('JAN'-'DEC').
 */
export function normalizeMonthNameAndNo(rawMonth?: any): { monthNo: number; month: string } {
  if (rawMonth === undefined || rawMonth === null || rawMonth === '') {
    return { monthNo: 1, month: 'JAN' };
  }

  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const str = String(rawMonth).trim().toLowerCase();

  // 1. Check if it's a date string like '2026-07-27' or '2026/07/28' or '27/07/2026' or '27-07-2026'
  const isoMatch = str.match(/^(\d{4})[\-\/](\d{1,2})[\-\/](\d{1,2})/);
  if (isoMatch) {
    const m = Number(isoMatch[2]);
    if (m >= 1 && m <= 12) {
      return { monthNo: m, month: months[m - 1] };
    }
  }

  const dmyMatch = str.match(/^(\d{1,2})[\-\/](\d{1,2})[\-\/](\d{2,4})/);
  if (dmyMatch) {
    const m = Number(dmyMatch[2]);
    if (m >= 1 && m <= 12) {
      return { monthNo: m, month: months[m - 1] };
    }
  }

  // 2. Check if single number string
  const num = Number(str);
  if (!isNaN(num) && num >= 1 && num <= 12) {
    return { monthNo: num, month: months[num - 1] };
  }

  // 3. Thai / English month name matching
  if (str.includes('มก') || str.includes('jan')) return { monthNo: 1, month: 'JAN' };
  if (str.includes('กุม') || str.includes('ก.พ') || str.includes('feb')) return { monthNo: 2, month: 'FEB' };
  if (str.includes('มีน') || str.includes('มี.ค') || str.includes('mar')) return { monthNo: 3, month: 'MAR' };
  if (str.includes('เมษ') || str.includes('เม.ย') || str.includes('apr')) return { monthNo: 4, month: 'APR' };
  if (str.includes('พฤษ') || str.includes('พ.ค') || str.includes('may')) return { monthNo: 5, month: 'MAY' };
  if (str.includes('มิถุ') || str.includes('มิ.ย') || str.includes('jun')) return { monthNo: 6, month: 'JUN' };
  if (str.includes('กรก') || str.includes('ก.ค') || str.includes('jul')) return { monthNo: 7, month: 'JUL' };
  if (str.includes('สิง') || str.includes('ส.ค') || str.includes('aug')) return { monthNo: 8, month: 'AUG' };
  if (str.includes('กัน') || str.includes('ก.ย') || str.includes('sep')) return { monthNo: 9, month: 'SEP' };
  if (str.includes('ตุล') || str.includes('ต.ค') || str.includes('oct')) return { monthNo: 10, month: 'OCT' };
  if (str.includes('พฤศ') || str.includes('พ.ย') || str.includes('nov')) return { monthNo: 11, month: 'NOV' };
  if (str.includes('ธัน') || str.includes('ธ.ค') || str.includes('dec')) return { monthNo: 12, month: 'DEC' };

  return { monthNo: 1, month: 'JAN' };
}

/**
 * Returns a strict deduplication string key based primarily on Event ID (เลขที่ Event ID / ID เหตุการณ์),
 * and falls back to Year + Month + Day + Hour + Minute + Second + License Plate + Event Name if Event ID is not present.
 */
export function getStrictDeduplicationKey(record: any): string {
  if (!record) return '';

  // 1. Primary priority: Event ID (เลขที่ Event ID / ID เหตุการณ์ / Event ID)
  const rawEventId =
    record.eventId ||
    record.eventIdStr ||
    record['Event ID'] ||
    record['EventID'] ||
    record['event_id'] ||
    record['ID'] ||
    record['ID เหตุการณ์'] ||
    record['เลขที่ Event ID'] ||
    record['EventId'] ||
    record['ID_EVENT'] ||
    record['Event_ID'] ||
    record['Incident ID'] ||
    record['เลขที่'];

  if (rawEventId !== undefined && rawEventId !== null) {
    const cleanId = String(rawEventId).trim();
    if (cleanId.length > 0 && cleanId !== '-' && cleanId !== 'undefined' && cleanId !== 'null') {
      return `EVENT_ID_${cleanId.toUpperCase()}`;
    }
  }

  // 2. Fallback key if Event ID is missing
  const f = extractDeduplicationFields(record);
  return `${f.year}_M${f.month}_D${f.day}_H${f.hour}_MIN${f.minute}_SEC${f.second}_PLT${f.plate}_EVT${f.event}`;
}

/**
 * Filters out duplicate records strictly based on Event ID (or compound fallback).
 */
export function deduplicateRecords<T extends Record<string, any>>(
  newRecords: T[],
  existingRecords: T[] = []
): { uniqueRecords: T[]; duplicatesCount: number } {
  const existingKeys = new Set(existingRecords.map(getStrictDeduplicationKey));
  const seenBatchKeys = new Set<string>();
  const uniqueRecords: T[] = [];
  let duplicatesCount = 0;

  for (const rec of newRecords) {
    const key = getStrictDeduplicationKey(rec);
    if (existingKeys.has(key) || seenBatchKeys.has(key)) {
      duplicatesCount++;
    } else {
      seenBatchKeys.add(key);
      uniqueRecords.push(rec);
    }
  }

  return { uniqueRecords, duplicatesCount };
}

export function isValidRealDriverName(name?: string): boolean {
  if (!name) return false;
  const s = String(name).trim();
  if (
    !s ||
    s === '-' ||
    s === '0' ||
    s === 'null' ||
    s === 'undefined' ||
    s === 'N/A' ||
    s === 'ALL' ||
    s === 'ไม่ระบุชื่อ' ||
    s === 'ไม่ระบุ' ||
    s === 'ไม่ระบุชื่อ พขร.' ||
    s === 'พขร.ประจำรถ' ||
    s === 'พนักงานขับรถ' ||
    s.includes('สุนทร') ||
    s.includes('มีสุข')
  ) {
    return false;
  }
  return true;
}

/**
 * Extracts normalized YYYY-MM-DD or standard date token from various record fields
 */
export function getRecordNormalizedDateStr(r: any): string {
  if (!r) return '';
  const val = r.date || r.incidentDate || r.dateTime || r.timestamp || r.importedAt || '';
  if (!val) return '';
  const s = String(val).trim();
  // Match YYYY-MM-DD or YYYY/MM/DD
  const m1 = s.match(/(\d{4})[\-\/](\d{1,2})[\-\/](\d{1,2})/);
  if (m1) {
    const y = m1[1];
    const m = m1[2].padStart(2, '0');
    const d = m1[3].padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  // Match DD/MM/YYYY or DD-MM-YYYY
  const m2 = s.match(/(\d{1,2})[\-\/](\d{1,2})[\-\/](\d{4})/);
  if (m2) {
    const d = m2[1].padStart(2, '0');
    const m = m2[2].padStart(2, '0');
    const y = m2[3];
    return `${y}-${m}-${d}`;
  }
  return s.split(' ')[0];
}

/**
 * Smart Driver Name Inference:
 * When a record does NOT have a valid driverName (e.g. '-', '', 'null', 'ไม่ระบุชื่อ', 'นายสุนทร  มีสุข'):
 * 1. Look up in candidate records for the SAME vehicle plate (`plate`) on the EXACT SAME DAY (same date/timestamp across all Alarm topics).
 * 2. Look up in candidate records for the SAME vehicle plate in the SAME MONTH & YEAR.
 * 3. Look up in Vehicle Fleet registry (`vehicleFleet`).
 * 4. Look up any valid driver name for that plate across existing database records.
 */
export function inferDriverNameForRecord(
  plate: string,
  recordContext?: { date?: string; month?: string; monthNo?: number; year?: number; time?: string },
  batchRecords: any[] = [],
  vehicleFleet: any[] = [],
  existingRecords: any[] = []
): string {
  if (!plate || plate === '-' || plate === 'ALL') return '-';
  const normPlate = String(plate).replace(/[\s\-\.\/]/g, '').toUpperCase();

  const targetDateKey = recordContext?.date ? getRecordNormalizedDateStr({ date: recordContext.date }) : '';

  // Pool all records from batch and existing DB
  const pool = [...batchRecords, ...existingRecords];

  // Filter candidates matching exact plate with valid real driver names
  const plateCandidates = pool.filter((r) => {
    const p = String(r.plate || r.vehiclePlate || '').replace(/[\s\-\.\/]/g, '').toUpperCase();
    return p === normPlate && isValidRealDriverName(r.driverName);
  });

  // Level 1: Priority match on EXACT SAME DAY (same date across all Alarm events/topics)
  if (targetDateKey && plateCandidates.length > 0) {
    const sameDayCandidates = plateCandidates.filter((r) => getRecordNormalizedDateStr(r) === targetDateKey);
    if (sameDayCandidates.length > 0) {
      // Return the most frequent driver name recorded for that plate on that same day
      const freqMap: Record<string, number> = {};
      for (const c of sameDayCandidates) {
        const name = String(c.driverName).trim();
        freqMap[name] = (freqMap[name] || 0) + 1;
      }
      const sorted = Object.keys(freqMap).sort((a, b) => freqMap[b] - freqMap[a]);
      if (sorted[0]) return sorted[0];
    }
  }

  // Level 2: Match on SAME MONTH & YEAR
  if (recordContext?.monthNo || recordContext?.month) {
    const sameMonthCandidates = plateCandidates.filter((r) => {
      const sameMonth =
        (recordContext.monthNo && (r.monthNo === recordContext.monthNo || Number(r.monthNo) === Number(recordContext.monthNo))) ||
        (recordContext.month && String(r.month).toUpperCase() === String(recordContext.month).toUpperCase());
      const sameYear = !recordContext.year || !r.year || Number(r.year) === Number(recordContext.year);
      return sameMonth && sameYear;
    });
    if (sameMonthCandidates.length > 0) {
      const freqMap: Record<string, number> = {};
      for (const c of sameMonthCandidates) {
        const name = String(c.driverName).trim();
        freqMap[name] = (freqMap[name] || 0) + 1;
      }
      const sorted = Object.keys(freqMap).sort((a, b) => freqMap[b] - freqMap[a]);
      if (sorted[0]) return sorted[0];
    }
  }

  // Level 3: Check Vehicle Fleet Registry
  if (vehicleFleet && vehicleFleet.length > 0) {
    const fleetMatch = vehicleFleet.find((f) => {
      const p = String(f.plate || f.vehiclePlate || '').replace(/[\s\-\.\/]/g, '').toUpperCase();
      return p === normPlate && isValidRealDriverName(f.driverName);
    });
    if (fleetMatch && isValidRealDriverName(fleetMatch.driverName)) {
      return fleetMatch.driverName.trim();
    }
  }

  // Level 4: Any candidate record for that plate in system
  if (plateCandidates.length > 0) {
    return plateCandidates[0].driverName.trim();
  }

  return '-';
}

/**
 * Runs a cross-referencing pass over an array of imported/parsed records to fill missing driver names ('-', 'นายสุนทร มีสุข', etc.).
 */
export function inferMissingDriverNamesPass<T extends Record<string, any>>(
  records: T[],
  vehicleFleet: any[] = [],
  existingRecords: any[] = []
): T[] {
  return records.map((r) => {
    const currentName = r.driverName;
    if (!isValidRealDriverName(currentName)) {
      const plate = r.plate || r.vehiclePlate;
      const inferred = inferDriverNameForRecord(
        plate,
        {
          date: r.date || r.incidentDate || r.dateTime || r.importedAt,
          month: r.month,
          monthNo: r.monthNo,
          year: r.year,
          time: r.time,
        },
        records,
        vehicleFleet,
        existingRecords
      );

      if (inferred && inferred !== '-' && isValidRealDriverName(inferred)) {
        return {
          ...r,
          driverName: inferred,
        };
      }
    }
    return r;
  });
}

export const SOUTHERN_ALARM_HOTSPOTS = [
  {
    locationName: 'จุดพักรถทางหลวง 41 (ต.นาสาร อ.พระพรหม จ.นครศรีธรรมราช)',
    lat: 8.4304,
    lng: 99.9631,
    events: ['จอดนอกจุดที่กำหนด', 'จอดรถติดเครื่องนานเกินกว่ากำหนด', 'ไม่ได้รูดบัตร'],
    contractGroups: ['COD-CLEAN/FUEL-SOUTH', 'STO/COD-AVIA-SOUTH'],
  },
  {
    locationName: 'คลังน้ำมันสุราษฎร์ธานี (ต.วัดประดู่ อ.เมือง จ.สุราษฎร์ธานี)',
    lat: 9.1382,
    lng: 99.3218,
    events: ['สวิตซ์ปิดกล้องในคลัง', 'จอดนอกจุดที่กำหนด', 'เข้าในพื้นที่ห้ามเข้า', 'ความเร็วเกินกำหนดในพื้นที่ควบคุม'],
    contractGroups: ['COD-CLEAN/FUEL-SOUTH'],
  },
  {
    locationName: 'ทางหลวงหมายเลข 41 กม. 235 (ต.ถ้ำพรรณรา อ.ถ้ำพรรณรา จ.นครศรีธรรมราช)',
    lat: 8.4191,
    lng: 99.3872,
    events: ['ความเร็วเกินกำหนดสิบล้อ', 'สิบล้อขับเร็วมากกว่า 3 ครั้งใน 1 ชม', 'ขับรถสะสมเกิน 10 ชั่วโมง'],
    contractGroups: ['COD-CLEAN/FUEL-SOUTH', 'STO/COD-AVIA-SOUTH'],
  },
  {
    locationName: 'จุดจอดริมทางหลวง 4 (ต.ควนลัง อ.หาดใหญ่ จ.สงขลา)',
    lat: 6.9852,
    lng: 100.432,
    events: ['จอดนอกจุดที่กำหนด', 'ไม่ได้รูดบัตร', 'ออกตัวกระชาก'],
    contractGroups: ['COD-CLEAN/FUEL-SOUTH'],
  },
  {
    locationName: 'ปั๊มน้ำมัน ปตท. ท่าศาลา (ต.ท่าศาลา อ.ท่าศาลา จ.นครศรีธรรมราช)',
    lat: 8.6631,
    lng: 99.9242,
    events: ['จอดนอกจุดที่กำหนด', 'จอดรถติดเครื่องนานเกินกว่ากำหนด'],
    contractGroups: ['COD-CLEAN/FUEL-SOUTH'],
  },
  {
    locationName: 'สนามบินสุราษฎร์ธานี (คลัง AVIA Fuel Depot อ.พุนพิน จ.สุราษฎร์ธานี)',
    lat: 9.1326,
    lng: 99.1415,
    events: ['จอดนอกจุดที่กำหนด', 'ความเร็วเกินกำหนดในพื้นที่ควบคุม', 'สวิตซ์ปิดกล้อง'],
    contractGroups: ['STO/COD-AVIA-SOUTH'],
  },
  {
    locationName: 'สนามบินภูเก็ต (AVIA Fuel Center ต.ไม้ขาว อ.ถลาง จ.ภูเก็ต)',
    lat: 8.1132,
    lng: 98.3068,
    events: ['จอดนอกจุดที่กำหนด', 'ความเร็วเกินกำหนดกึ่งพ่วง', 'ไม่ได้รูดบัตร'],
    contractGroups: ['STO/COD-AVIA-SOUTH'],
  },
  {
    locationName: 'สนามบินกระบี่ (คลังเติมน้ำมันอากาศยาน อ.เหนือคลอง จ.กระบี่)',
    lat: 8.0987,
    lng: 98.9863,
    events: ['จอดนอกจุดที่กำหนด', 'เบรกกะทันหัน', 'ไม่ได้รูดบัตร'],
    contractGroups: ['STO/COD-AVIA-SOUTH'],
  },
  {
    locationName: 'คลังจ่ายน้ำมันสงขลา (ต.หัวเขา อ.สิงหนคร จ.สงขลา)',
    lat: 7.2154,
    lng: 100.5632,
    events: ['สวิตซ์ปิดกล้องในคลัง', 'จอดนอกจุดที่กำหนด', 'ความเร็วเกินกำหนดสิบล้อ'],
    contractGroups: ['COD-CLEAN/FUEL-SOUTH'],
  },
  {
    locationName: 'ด่านตรวจยานพาหนะทุ่งสง (ต.ชะมาย อ.ทุ่งสง จ.นครศรีธรรมราช)',
    lat: 8.1645,
    lng: 99.6802,
    events: ['ความเร็วเกินกำหนดสิบล้อ', 'เบรกกะทันหัน', 'มีโอกาสเกิดอุบัติเหตุ'],
    contractGroups: ['COD-CLEAN/FUEL-SOUTH', 'STO/COD-AVIA-SOUTH'],
  },
  {
    locationName: 'จุดบริการทางหลวงพัทลุง (ต.ควนขนุน อ.ควนขนุน จ.พัทลุง)',
    lat: 7.7314,
    lng: 99.9812,
    events: ['จอดนอกจุดที่กำหนด', 'ขับรถต่อเนื่องเกิน 4 ชั่วโมง', 'ไม่ได้รูดบัตร'],
    contractGroups: ['COD-CLEAN/FUEL-SOUTH'],
  },
  {
    locationName: 'ปั๊มน้ำมันชุมพร กม. 485 (ต.ขุนกระทิง อ.เมือง จ.ชุมพร)',
    lat: 10.4512,
    lng: 99.1235,
    events: ['จอดนอกจุดที่กำหนด', 'จอดรถติดเครื่องนานเกินกว่ากำหนด', 'ขับรถสะสมเกิน 10 ชั่วโมง'],
    contractGroups: ['COD-CLEAN/FUEL-SOUTH', 'STO/COD-AVIA-SOUTH'],
  },
];

export function generateLocationHotspotsForAlarms(records: any[]): any[] {
  const hotspotMap: Map<string, any> = new Map();

  (records || []).forEach((rec, idx) => {
    if (!rec.event || isExcludedAlarmEvent(rec.event)) return;

    let lat = rec.lat;
    let lng = rec.lng;
    let locName = rec.locationName;

    if (!lat || !lng || !locName) {
      const matchingHotspots = SOUTHERN_ALARM_HOTSPOTS.filter(
        (h) => h.events.includes(rec.event) || h.contractGroups.includes(rec.contractGroup)
      );
      const pool = matchingHotspots.length > 0 ? matchingHotspots : SOUTHERN_ALARM_HOTSPOTS;

      let hash = 0;
      const strKey = `${rec.plate}_${rec.event}_${rec.contractGroup}`;
      for (let i = 0; i < strKey.length; i++) {
        hash = (hash << 5) - hash + strKey.charCodeAt(i);
        hash |= 0;
      }
      const chosen = pool[Math.abs(hash) % pool.length];

      lat = lat || chosen.lat;
      lng = lng || chosen.lng;
      locName = locName || chosen.locationName;
    }

    const key = `${rec.plate}_${rec.event}_${Number(lat).toFixed(4)}_${Number(lng).toFixed(4)}`;

    if (hotspotMap.has(key)) {
      const existing = hotspotMap.get(key)!;
      existing.occurrences += rec.totalAlarm || 1;
      if (existing.occurrences >= 8) existing.riskLevel = 'HIGH';
      else if (existing.occurrences >= 4) existing.riskLevel = 'MEDIUM';
    } else {
      const occurrences = rec.totalAlarm || 1;
      const riskLevel = occurrences >= 8 ? 'HIGH' : occurrences >= 4 ? 'MEDIUM' : 'LOW';

      hotspotMap.set(key, {
        id: `HOT-${idx}-${rec.plate}`,
        plate: rec.plate,
        driverName: rec.driverName || 'ไม่ระบุชื่อ',
        contractGroup: rec.contractGroup,
        event: rec.event,
        alarmType: rec.alarmType,
        locationName: locName,
        lat: Number(lat),
        lng: Number(lng),
        occurrences,
        lastOccurred: rec.importedAt || 'มิถุนายน 2026',
        riskLevel,
      });
    }
  });

  return Array.from(hotspotMap.values()).sort((a, b) => b.occurrences - a.occurrences);
}

