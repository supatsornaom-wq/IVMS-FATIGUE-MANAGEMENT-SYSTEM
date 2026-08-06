export const SAFETY_ALARM_EVENTS = [
  'จำนวนเที่ยววิ่ง',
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
  'FATIGUE ไม่พร้อมใช้งาน',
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
 * Checks if an event is related to Speed / Speeding (ความเร็ว).
 * Speed alarms are IVMS / Safety alarms and MUST be excluded from FATIGUE MANAGEMENT.
 */
export function isSpeedAlarmEvent(rawEvent?: string): boolean {
  if (!rawEvent) return false;
  const clean = String(rawEvent).trim().toLowerCase();
  return (
    clean.includes('ความเร็ว') ||
    clean.includes('speed') ||
    clean.includes('speeding') ||
    clean.includes('overspeed') ||
    clean.includes('over speed') ||
    clean.includes('ขับเร็ว') ||
    clean.includes('สิบล้อขับเร็ว') ||
    clean.includes('กึ่งพ่วงขับเร็ว') ||
    clean.includes('km/h') ||
    clean.includes('kph')
  );
}

/**
 * Check if an event name is one of the excluded events that should be omitted from the system.
 */
export function isExcludedAlarmEvent(rawEvent?: string, systemName?: string): boolean {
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
  // For FATIGUE MANAGEMENT: Exclude all Speed / Speeding alarms completely
  if (systemName === 'FATIGUE' && isSpeedAlarmEvent(clean)) {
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
  const lower = clean.toLowerCase();

  if (systemName === 'FATIGUE') {
    if (
      clean.includes('FATIGUE ไม่พร้อมใช้งาน') ||
      clean.includes('Fatigue ไม่พร้อมใช้งาน') ||
      clean.includes('ไม่พร้อมใช้งาน') ||
      (lower.includes('fatigue') && lower.includes('ไม่พร้อม'))
    ) {
      return 'FATIGUE ไม่พร้อมใช้งาน';
    }
    if (
      lower.includes('microsleep') ||
      lower.includes('drowsy') ||
      lower.includes('drowsiness') ||
      lower.includes('sleep') ||
      lower.includes('fatigue') ||
      clean.includes('ง่วง') ||
      clean.includes('หลับใน') ||
      clean.includes('หลับตา') ||
      clean.includes('หาว') ||
      clean.includes('เหนื่อยล้า') ||
      clean.includes('เพลีย')
    ) {
      return 'Fatigue';
    }
    if (
      lower.includes('field of view') ||
      lower.includes('fov') ||
      lower.includes('exception') ||
      lower.includes('misaligned') ||
      lower.includes('focus') ||
      lower.includes('obscured') ||
      lower.includes('out of position') ||
      lower.includes('sensors covered') ||
      lower.includes('sensor covered') ||
      clean.includes('มุมมองกล้อง') ||
      clean.includes('กล้องเบลอ') ||
      clean.includes('ปิดบังใบหน้า') ||
      clean.includes('ตรวจไม่พบ') ||
      clean.includes('เลนส์กล้อง') ||
      clean.includes('กล้องเอียง') ||
      clean.includes('กล้องหลุดโฟกัส') ||
      clean.includes('บดบัง')
    ) {
      return 'Field of view exception';
    }
    return 'Attention off road';
  }

  // 1. Checking Alarm (System & Equipment check)
  if (
    clean.includes('MDVR') ||
    clean.includes('mdvr') ||
    clean.includes('กล้อง') ||
    clean.includes('camera') ||
    clean.includes('HDD') ||
    clean.includes('hdd') ||
    clean.includes('SD') ||
    clean.includes('sd') ||
    clean.includes('GPS') ||
    clean.includes('gps') ||
    clean.includes('3G') ||
    clean.includes('3g') ||
    clean.includes('4G') ||
    clean.includes('5G') ||
    clean.includes('ระบบไฟ') ||
    clean.includes('ลัดวงจร') ||
    clean.includes('ซิมการ์ด') ||
    clean.includes('ซิม') ||
    clean.includes('รบกวนสัญญาณ') ||
    clean.includes('ขาดหาย') ||
    clean.includes('ถอด') ||
    clean.includes('หลุดหลวม') ||
    clean.includes('ไม่พร้อมใช้งาน') ||
    clean.includes('ไม่พร้อม') ||
    clean.includes('อุปกรณ์')
  ) {
    return 'Checking alarm';
  }

  // 2. Safety Alarm & Trip Count
  if (
    clean.includes('เที่ยววิ่ง') ||
    clean.includes('จำนวนเที่ยว') ||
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

  // 3. Abnormal Alarm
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
    clean.includes('พื้นที่ห้ามเข้า') ||
    clean.includes('Blacklist') ||
    clean.includes('ถูกระงับ')
  ) {
    return 'Abnormal alarm';
  }

  return 'Checking alarm';
}

/**
 * Normalizes raw event names into standard Thai event descriptions
 */
export function normalizeEventName(rawEvent?: string): string {
  if (!rawEvent) return 'MDVR ไม่พร้อมใช้งาน';
  let clean = String(rawEvent).replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();

  if (clean.includes('เที่ยววิ่ง') || clean.includes('จำนวนเที่ยว') || clean === 'เที่ยว') {
    return 'จำนวนเที่ยววิ่ง';
  }

  // Standardize horizontal matrix headers from Excel files
  if (clean.includes('พขร') && clean.includes('รูดบัตร') && (clean.includes('SAP') || clean.includes('sap'))) {
    return 'พขร.ที่รูดบัตรไม่ตรงกับ SAP';
  }
  if (clean.includes('สิบล้อ') && clean.includes('3 ครั้ง')) {
    return 'สิบล้อขับเร็วมากกว่า 3 ครั้ง ใน 1 ชม.';
  }
  if (clean.includes('กึ่งพ่วง') && clean.includes('3 ครั้ง')) {
    return 'กึ่งพ่วงขับเร็วมากกว่า 3 ครั้ง ใน 1 ชม.';
  }
  if ((clean.includes('เบรก') || clean.includes('เบรค')) && clean.includes('3 ครั้ง')) {
    return 'เบรกกะทันหัน 3 ครั้ง ใน 1 ชม.';
  }
  if (clean.includes('สิบล้อ') && clean.includes('ความเร็ว')) {
    return 'ความเร็วเกินกำหนดสิบล้อ';
  }
  if (clean.includes('กึ่งพ่วง') && clean.includes('ความเร็ว')) {
    return 'ความเร็วเกินกำหนดกึ่งพ่วง';
  }
  if (clean.includes('ออกนอก') && (clean.includes('เส้นทาง') || clean.includes('จุด'))) {
    return 'รถออกนอกเส้นทางที่กำหนด';
  }
  if (clean.includes('ออกตัว') && clean.includes('กระชาก')) {
    return 'ออกตัวกระชาก';
  }
  if (clean.includes('เบรกกะทันหัน') || clean.includes('เบรคกะทันหัน')) {
    return 'เบรกกะทันหัน';
  }
  if (clean.includes('ไม่ได้รูดบัตร') || clean === 'ไม่รูดบัตร') {
    return 'ไม่ได้รูดบัตร';
  }
  if (clean.includes('3G') || clean.includes('3g') || (clean.includes('สัญญาณ') && (clean.includes('3G') || clean.includes('3g')))) {
    return 'สัญญาณ 3G ขาดหายต่อเนื่อง';
  }
  if (clean.includes('รบกวน') || clean.toLowerCase().includes('jamming')) {
    return 'มีการรบกวนสัญญาณ GPS';
  }
  if (clean.includes('ลัดวงจร')) {
    return 'อุปกรณ์ GPS ลัดวงจร';
  }
  if (clean.includes('ซิม') || clean.toLowerCase().includes('sim')) {
    return 'การเชื่อมต่อซิมการ์ดของ GPS ผิดปกติ';
  }
  if (clean.includes('ระบบไฟ')) {
    return 'ระบบไฟ GPS ผิดปกติ';
  }
  if (clean.includes('ถอด') || clean.includes('หลุดหลวม')) {
    return 'GPS ถูกถอด/หลุดหลวม';
  }
  if (
    clean.includes('GPS') ||
    clean.includes('gps') ||
    clean.includes('จีพีเอส')
  ) {
    return 'สัญญาณ GPS ขาดหายต่อเนื่อง';
  }
  if (clean.toLowerCase().includes('fatigue') && clean.includes('ไม่พร้อม')) {
    return 'FATIGUE ไม่พร้อมใช้งาน';
  }
  if (clean.includes('จอดรถติดเครื่อง')) {
    return 'จอดรถติดเครื่องนานเกินกว่ากำหนด';
  }

  if (
    clean === 'ความเร็วเกินกำหนด' ||
    clean === 'ความเร็วเกิน' ||
    clean === 'ความเร็วเกินกำหนด (Speeding)'
  ) {
    return 'ความเร็วเกินกำหนดกึ่งพ่วง';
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

  // Fatigue events mapping (Detailed & Accurate)
  const lowerEv = clean.toLowerCase();

  // 1. Fatigue category
  if (
    lowerEv.includes('microsleep') ||
    lowerEv.includes('micro sleep') ||
    clean.includes('หลับใน') ||
    clean.includes('อาการง่วงนอน') ||
    clean.includes('ง่วง') ||
    clean.includes('หลับตาขีดสุด') ||
    clean.includes('หลับตาชั่วขณะ')
  ) {
    return 'Fatigue - microsleep';
  }
  if (
    lowerEv.includes('drowsiness') ||
    lowerEv.includes('drowsy') ||
    clean.includes('หาว') ||
    clean.includes('เหนื่อยล้า') ||
    clean.includes('เพลีย') ||
    clean.includes('หาวนอน')
  ) {
    return 'Fatigue - drowsiness';
  }

  // 2. Attention off road category
  if (
    lowerEv.includes('cell phone') ||
    lowerEv.includes('mobile phone') ||
    lowerEv.includes('phone use') ||
    clean.includes('โทรศัพท์') ||
    clean.includes('ใช้โทรศัพท์') ||
    clean.includes('คุยโทรศัพท์') ||
    clean.includes('เล่นโทรศัพท์')
  ) {
    return 'Attention off road - cell phone use';
  }
  if (
    lowerEv.includes('notifiable distracted driving') ||
    clean.includes('เสียสมาธิร้ายแรง') ||
    clean.includes('แจ้งเตือนการเสียสมาธิ')
  ) {
    return 'Attention off road - notifiable distracted driving';
  }
  if (
    lowerEv.includes('notifiable eye closure') ||
    clean.includes('หลับตาต่อเนื่อง') ||
    clean.includes('หลับตาระยะยาว')
  ) {
    return 'Attention off road - notifiable eye closure';
  }
  if (
    lowerEv.includes('other distraction') ||
    clean.includes('distraction อื่นๆ') ||
    clean.includes('สิ่งรบกวนอื่นๆ')
  ) {
    return 'Attention off road - Other distraction';
  }
  if (
    lowerEv.includes('distracted') ||
    lowerEv.includes('distraction') ||
    lowerEv.includes('looking away') ||
    lowerEv.includes('looking down') ||
    lowerEv.includes('inattention') ||
    clean.includes('สมาธิ') ||
    clean.includes('เสียสมาธิ') ||
    clean.includes('ไม่มองทาง') ||
    clean.includes('สูบบุหรี่') ||
    clean.includes('มองข้าง') ||
    clean.includes('ก้มหน้า') ||
    clean.includes('เหม่อลอย') ||
    clean.includes('ละสายตา') ||
    clean.includes('หันมองข้าง') ||
    clean.includes('กินอาหาร') ||
    clean.includes('ทานอาหาร') ||
    clean.includes('ดื่มน้ำ')
  ) {
    return 'Attention off road - distracted driving';
  }

  // 3. Field of view exception category
  if (
    lowerEv.includes('camera misaligned') ||
    lowerEv.includes('misaligned') ||
    clean.includes('มุมมองกล้องเบี่ยงเบน') ||
    clean.includes('มุมกล้องเบี่ยงเบน') ||
    clean.includes('กล้องเอียง') ||
    clean.includes('มุมกล้องเคลื่อน')
  ) {
    return 'Field of view exception - camera misaligned';
  }
  if (
    lowerEv.includes('camera out of focus') ||
    lowerEv.includes('out of focus') ||
    clean.includes('กล้องเบลอ') ||
    clean.includes('กล้องไม่ชัด') ||
    clean.includes('หลุดโฟกัส')
  ) {
    return 'Field of view exception - camera out of focus';
  }
  if (
    lowerEv.includes('facial features obscured') ||
    lowerEv.includes('features obscured') ||
    clean.includes('กล้องถูกปิดบัง') ||
    clean.includes('บดบังใบหน้า') ||
    clean.includes('ปิดบังกล้อง') ||
    clean.includes('สวมแว่นดำ') ||
    clean.includes('สวมหมวกบดบัง')
  ) {
    return 'Field of view exception - facial features obscured';
  }
  if (
    lowerEv.includes('operator out of position') ||
    lowerEv.includes('out of position') ||
    clean.includes('ตรวจไม่พบ พขร') ||
    clean.includes('ไม่พบคนขับ') ||
    clean.includes('ไม่อยู่ในตำแหน่ง')
  ) {
    return 'Field of view exception - operator out of position';
  }
  if (
    lowerEv.includes('sensors covered') ||
    lowerEv.includes('sensor covered') ||
    lowerEv.includes('sensor blocked') ||
    clean.includes('เลนส์กล้องไม่สะอาด') ||
    clean.includes('เซ็นเซอร์ถูกปิดบัง') ||
    clean.includes('เลนส์สกปรก')
  ) {
    return 'Field of view exception - sensors covered';
  }
  if (
    lowerEv.includes('fatigue ไม่พร้อม') ||
    lowerEv.includes('dms unavailable') ||
    clean.includes('fatigue ไม่พร้อมใช้งาน') ||
    clean.includes('กล้อง / เซ็นเซอร์ขัดข้อง') ||
    clean.includes('ระบบ fatigue ขัดข้อง') ||
    clean.includes('dms ไม่พร้อม')
  ) {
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
    combined.includes('STO') ||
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
    combined.includes('CLEAN') ||
    combined.includes('FUEL') ||
    combined.includes('COD-CLEAN') ||
    combined.includes('COD-CLEAN/FUEL-SOUTH') ||
    combined.includes('COD-CLEAN-FUEL-SOUTH') ||
    combined.includes('CLEAN-FUEL') ||
    combined.includes('CLEAN/FUEL')
  ) {
    return 'COD-CLEAN/FUEL-SOUTH';
  }

  // Check known AVIA vehicle plates e.g. 70-4331, 70-4350, 70-5824, 70-5834, 70-5911, 70-5405, 70-5604, 70-5894, 70-5932
  if (
    combined.includes('4331') ||
    combined.includes('4350') ||
    combined.includes('5824') ||
    combined.includes('5834') ||
    combined.includes('5911') ||
    combined.includes('5405') ||
    combined.includes('5604') ||
    combined.includes('5894') ||
    combined.includes('5932')
  ) {
    return 'STO/COD-AVIA-SOUTH';
  }

  // If rawGroup is generic (Sheet1, Sheet 1, Table 1, Sheet, Table, Page, Default, Main, Data, etc.), reject it!
  const isGenericGroup = !rawGroup || /^(sheet|table|page|default|main|data|sheet\d+|table\d+|sheet_\d+|-|null|undefined)$/i.test(String(rawGroup).trim());

  if (!isGenericGroup && rawGroup && String(rawGroup).trim() !== '' && String(rawGroup).trim() !== '-') {
    const rawUpper = String(rawGroup).trim().toUpperCase();
    if (rawUpper.includes('AVIA') || rawUpper.includes('STO')) return 'STO/COD-AVIA-SOUTH';
    if (rawUpper.includes('CLEAN') || rawUpper.includes('FUEL') || rawUpper.includes('SOUTH')) return 'COD-CLEAN/FUEL-SOUTH';
    return String(rawGroup).trim();
  }

  return 'COD-CLEAN/FUEL-SOUTH';
}

/**
 * Normalizes year value (e.g., 2569 -> 2026) with optional fallback context (e.g. filename)
 */
export function normalizeYearValue(yearVal: any, fallbackContext?: string): number {
  const tryExtractYear = (v: any): number | null => {
    if (!v) return null;
    if (typeof v === 'number' && v >= 2000 && v <= 2100) return v;
    const str = String(v).trim();
    if (str.length === 0) return null;

    const matches = str.match(/\b(20\d{2}|25\d{2})\b/g);
    if (matches && matches.length > 0) {
      let y = Number(matches[matches.length - 1]);
      if (y > 2500) y -= 543;
      if (y >= 2000 && y <= 2100) return y;
    }

    let y = Number(str);
    if (!isNaN(y)) {
      if (y > 2500) y -= 543;
      if (y >= 2000 && y <= 2100) return y;
    }

    return null;
  };

  const res1 = tryExtractYear(yearVal);
  if (res1) return res1;

  if (fallbackContext) {
    const res2 = tryExtractYear(fallbackContext);
    if (res2) return res2;
  }

  return 2026;
}

/**
 * Normalizes any raw date string/object into DD/MM/YYYY format e.g. "26/07/2026" or "JUL/2026"
 */
export function formatRawDateToDdMmYyyy(
  rawDateStr: any,
  fallbackMonthNo?: number,
  fallbackYear?: number,
  fallbackMonthShort?: string
): string {
  const fMonth = fallbackMonthNo || 1;
  const fYear = fallbackYear || 2026;
  const fShort = fallbackMonthShort || 'JAN';

  if (!rawDateStr || rawDateStr === '-' || rawDateStr === 'undefined' || rawDateStr === 'null') {
    return fallbackMonthShort ? `${fallbackMonthShort}/${fYear}` : `${String(fMonth).padStart(2, '0')}/${fYear}`;
  }

  const str = String(rawDateStr).trim();

  // 0. Handle single or double digit day numbers e.g. "1", "2", "02", "15", "31"
  if (/^\d{1,2}$/.test(str)) {
    const dVal = Number(str);
    if (dVal >= 1 && dVal <= 31) {
      const dStr = String(dVal).padStart(2, '0');
      const mStr = String(fMonth).padStart(2, '0');
      return `${dStr}/${mStr}/${fYear}`;
    }
  }

  // Check via normalizeEventDate first
  const norm = normalizeEventDate(rawDateStr);
  if (norm && norm.match(/^\d{1,2}\/\d{1,2}\/\d{4}/)) {
    return norm;
  }

  // Check if string is time-only e.g. "23:59:56" or "14:30"
  if (/^\d{1,2}:\d{2}(?::\d{2})?$/.test(str)) {
    return fallbackMonthShort ? `${fallbackMonthShort}/${fYear}` : `${String(fMonth).padStart(2, '0')}/${fYear}`;
  }

  // 1. Match DD/MM/YYYY or D/M/YYYY or DD-MM-YYYY or DD.MM.YYYY
  const ddmmyyyy = str.match(/^(\d{1,2})[\/\.-](\d{1,2})[\/\.-](\d{2,4})(?:\s+(\d{1,2}):(\d{1,2}))?/);
  if (ddmmyyyy) {
    const d = ddmmyyyy[1].padStart(2, '0');
    const m = ddmmyyyy[2].padStart(2, '0');
    let y = parseInt(ddmmyyyy[3], 10);
    if (y < 100) y += 2000;
    if (y > 2500) y -= 543;
    const timePart = ddmmyyyy[4] ? ` ${ddmmyyyy[4].padStart(2, '0')}:${ddmmyyyy[5].padStart(2, '0')}` : '';
    return `${d}/${m}/${y}${timePart}`;
  }

  // 2. Match YYYY-MM-DD or YYYY/MM/DD
  const yyyymmdd = str.match(/^(\d{4})[\/\.-](\d{1,2})[\/\.-](\d{1,2})(?:\s+(\d{1,2}):(\d{1,2}))?/);
  if (yyyymmdd) {
    let y = parseInt(yyyymmdd[1], 10);
    if (y > 2500) y -= 543;
    const m = yyyymmdd[2].padStart(2, '0');
    const d = yyyymmdd[3].padStart(2, '0');
    const timePart = yyyymmdd[4] ? ` ${yyyymmdd[4].padStart(2, '0')}:${yyyymmdd[5].padStart(2, '0')}` : '';
    return `${d}/${m}/${y}${timePart}`;
  }

  // 3. Month/Year format e.g. "JUL/2026", "JUL-2026", "JUL 2026", "07/2026"
  if (/^[A-Za-z]{3}[\/\s.-]\d{4}$/i.test(str)) {
    return str.toUpperCase().replace(/[\s.-]/g, '/');
  }

  // 4. Thai Date format e.g. "26 ก.ค. 2026" or "26 กรกฎาคม 2569"
  const thaiMonths: { [key: string]: string } = {
    'ม.ค.': '01', 'มกราคม': '01',
    'ก.พ.': '02', 'กุมภาพันธ์': '02',
    'มี.ค.': '03', 'มีนาคม': '03',
    'เม.ย.': '04', 'เมษายน': '04',
    'พ.ค.': '05', 'พฤษภาคม': '05',
    'มิ.ย.': '06', 'มิถุนายน': '06',
    'ก.ค.': '07', 'กรกฎาคม': '07',
    'ส.ค.': '08', 'สิงหาคม': '08',
    'ก.ย.': '09', 'กันยายน': '09',
    'ต.ค.': '10', 'ตุลาคม': '10',
    'พ.ย.': '11', 'พฤศจิกายน': '11',
    'ธ.ค.': '12', 'ธันวาคม': '12',
  };

  for (const [tName, mVal] of Object.entries(thaiMonths)) {
    if (str.includes(tName)) {
      const dayMatch = str.match(/(\d{1,2})/);
      const yearMatch = str.match(/(\d{4})/);
      if (dayMatch) {
        const d = dayMatch[1].padStart(2, '0');
        let y = yearMatch ? parseInt(yearMatch[1], 10) : fYear;
        if (y > 2500) y -= 543;
        return `${d}/${mVal}/${y}`;
      } else {
        let y = yearMatch ? parseInt(yearMatch[1], 10) : fYear;
        if (y > 2500) y -= 543;
        return `${fShort}/${y}`;
      }
    }
  }

  // 5. Try JS Date parsing if not purely month/year string
  if (!/^[A-Za-z]{3}\/\d{4}$/i.test(str) && !/^\d{1,2}$/.test(str)) {
    const parsed = new Date(str);
    if (!isNaN(parsed.getTime()) && parsed.getFullYear() > 1990) {
      const d = String(parsed.getDate()).padStart(2, '0');
      const m = String(parsed.getMonth() + 1).padStart(2, '0');
      let y = parsed.getFullYear();
      if (y > 2500) y -= 543;
      return `${d}/${m}/${y}`;
    }
  }

  // Fallback
  return fallbackMonthShort ? `${fallbackMonthShort}/${fYear}` : `${String(fMonth).padStart(2, '0')}/${fYear}`;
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
  let year = normalizeYearValue(record.year || record.eventDate || record.date);
  const mInfo = normalizeMonthNameAndNo(record.monthNo || record.month || record.eventDate || record.date);
  let month = mInfo.monthNo;
  let day = record.day || 1;
  let hour = 0;
  let minute = 0;
  let second = 0;

  // Extract from full date string if available (e.g. '2026-07-25', '25/07/2026', '2026-07-25 14:30:15')
  const dateStr = record.eventDate || record.date || record.incidentDate || record.importedAt || record.timestamp || '';
  if (typeof dateStr === 'string' && dateStr.trim().length > 0) {
    // 1. Try YYYY-MM-DD or YYYY/MM/DD
    const ymd = dateStr.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
    if (ymd) {
      year = normalizeYearValue(ymd[1]);
      month = Number(ymd[2]);
      day = Number(ymd[3]);
    } else {
      // 2. Try DD/MM/YYYY or DD-MM-YYYY
      const dmy = dateStr.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})/);
      if (dmy) {
        day = Number(dmy[1]);
        month = Number(dmy[2]);
        const yVal = Number(dmy[3]);
        year = normalizeYearValue(yVal < 100 ? 2000 + yVal : yVal);
      }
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
    month,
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
  if (!str || str === '-' || str === 'ALL' || str === 'null' || str === 'undefined' || /^(sheet|table|page|default|main|data|sheet\d+|table\d+)$/i.test(str)) {
    return '-';
  }

  // License plates MUST contain at least one digit
  if (!/\d/.test(str)) {
    return '-';
  }

  // Remove parenthetical notes like (หัว), (หาง), [หัว]
  str = str.replace(/\s*[\(\[\{].*?[\)\]\}]/g, '').trim();
  str = str.replace(/(ทะเบียนหัว|ทะเบียนหาง|หัวลาก|หางลาก)$/g, '').trim();

  // Reject if it contains contract group keywords, headers, or alarm events even if digits are attached
  const lower = str.toLowerCase();
  if (
    lower.includes('cod-clean') ||
    lower.includes('fuel-south') ||
    lower.includes('avia-south') ||
    lower.includes('sto/cod') ||
    lower.includes('contract') ||
    lower.includes('group') ||
    lower.includes('กลุ่ม') ||
    lower.includes('สัญญา') ||
    lower.includes('ศูนย์') ||
    lower.includes('คลัง') ||
    lower.includes('สาขา') ||
    lower.includes('total') ||
    lower.includes('summary') ||
    lower.includes('alarm') ||
    lower.includes('checking') ||
    lower.includes('safety') ||
    lower.includes('abnormal') ||
    lower.includes('fatigue') ||
    lower.includes('event') ||
    lower.includes('เหตุการณ์') ||
    lower.includes('ประเภท') ||
    lower.includes('จำนวน') ||
    lower.includes('ครั้ง')
  ) {
    return '-';
  }

  // Reject small pure sequence numbers (1 to 3 digits like 1, 2, 35, 88)
  if (/^\d{1,3}$/.test(str)) {
    return '-';
  }

  // Reject dates like "16-30 มิถุนายน 69" or "2026-06-15" or "15/06/2026"
  if (
    /jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|ม\.ค\.|ก\.พ\.|มี\.ค\.|เม\.ย\.|พ\.ค\.|มิ\.ย\.|ก\.ค\.|ส\.ค\.|ก\.ย\.|ต\.ค\.|พ\.ย\.|ธ\.ค\.|มกรา|กุมภา|มีนา|เมษา|พฤษภา|มิถุนา|กรกฎา|สิงหา|กันยา|ตุลา|พฤศจิกา|ธันวา/i.test(str) ||
    /^\d{4}[-/.]\d{1,2}[-/.]\d{1,2}/.test(str) ||
    /^\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4}/.test(str)
  ) {
    return '-';
  }

  // Remove excessive whitespace
  str = str.replace(/\s+/g, '');

  // 1. Thai plate with prefix e.g. "นศ704330", "นศ.704330", "นศ70-4330", "นศ.70-4330", "1กข704330", "1กข.70-4330"
  const thaiMatch = str.match(/^(\d?[ก-ฮ]{1,3})\.?[/_\s-]?(\d{2})[/_\s-]?(\d{4})$/);
  if (thaiMatch) {
    const [, thaiPrefix, digits2, digits4] = thaiMatch;
    return `${thaiPrefix}.${digits2}-${digits4}`;
  }

  // 2. Pure 6 digits or 2 digits-4 digits without prefix e.g. "704330", "70-4330", "70/4330", "70_4330" -> "นศ.70-4330"
  const digits6Match = str.match(/^(\d{2})[/_\s-]?(\d{4})$/);
  if (digits6Match) {
    return `นศ.${digits6Match[1]}-${digits6Match[2]}`;
  }

  // 3. Pure 4 digits e.g. "4330" -> "นศ.70-4330"
  if (/^\d{4}$/.test(str)) {
    return `นศ.70-${str}`;
  }

  // 4. Standardize any general "นศ70-XXXX" or "นศ.70XXXX" or "นศ70XXXX"
  if (/^นศ\.?\d{2}-?\d{4}$/.test(str)) {
    return str.replace(/^นศ\.?(\d{2})-?(\d{4})$/, 'นศ.$1-$2');
  }

  return str;
}

/**
 * Normalizes raw date representation (Excel serial numbers, JS Date, ISO strings, Thai dates, etc.)
 * into a clean standard date string (e.g. "2026-07-24 10:15:00" or "2026-07-24").
 */
export function normalizeEventDate(rawDate?: any): string {
  if (rawDate === undefined || rawDate === null || rawDate === '') return '';

  // 1. If it's a JS Date
  if (rawDate instanceof Date && !isNaN(rawDate.getTime())) {
    const y = rawDate.getFullYear();
    const m = String(rawDate.getMonth() + 1).padStart(2, '0');
    const d = String(rawDate.getDate()).padStart(2, '0');
    const hh = String(rawDate.getHours()).padStart(2, '0');
    const mm = String(rawDate.getMinutes()).padStart(2, '0');
    const ss = String(rawDate.getSeconds()).padStart(2, '0');
    const timePart = (hh !== '00' || mm !== '00' || ss !== '00') ? ` ${hh}:${mm}:${ss}` : '';
    return `${d}/${m}/${y}${timePart}`;
  }

  // 2. If it's an Excel serial date number e.g. 45678 or 45678.427
  if (typeof rawDate === 'number' && rawDate > 30000 && rawDate < 60000) {
    const jsDate = new Date(Math.round((rawDate - 25569) * 86400 * 1000));
    if (!isNaN(jsDate.getTime())) {
      const y = jsDate.getUTCFullYear();
      const m = String(jsDate.getUTCMonth() + 1).padStart(2, '0');
      const d = String(jsDate.getUTCDate()).padStart(2, '0');
      const hh = String(jsDate.getUTCHours()).padStart(2, '0');
      const mm = String(jsDate.getUTCMinutes()).padStart(2, '0');
      const ss = String(jsDate.getUTCSeconds()).padStart(2, '0');
      const timePart = (hh !== '00' || mm !== '00' || ss !== '00') ? ` ${hh}:${mm}:${ss}` : '';
      return `${d}/${m}/${y}${timePart}`;
    }
  }

  const str = String(rawDate).trim();
  if (!str || str === '-' || str === 'undefined' || str === 'null') return '';

  // 3. DD/MM/YYYY or DD-MM-YYYY or DD.MM.YYYY format (e.g. 01/01/2026 or 01/01/2026 10:15:00 or 01/01/2569)
  const dmyMatch = str.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})(?:[\sT](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/);
  if (dmyMatch) {
    const d = String(dmyMatch[1]).padStart(2, '0');
    const m = String(dmyMatch[2]).padStart(2, '0');
    let y = Number(dmyMatch[3]);
    if (y < 100) y += 2000;
    if (y > 2500) y -= 543;
    const hh = dmyMatch[4] ? String(dmyMatch[4]).padStart(2, '0') : '';
    const mm = dmyMatch[5] ? String(dmyMatch[5]).padStart(2, '0') : '';
    const ss = dmyMatch[6] ? String(dmyMatch[6]).padStart(2, '0') : '';
    const timePart = hh ? (ss ? ` ${hh}:${mm}:${ss}` : ` ${hh}:${mm}`) : '';
    return `${d}/${m}/${y}${timePart}`;
  }

  // 4. ISO / YYYY-MM-DD or YYYY/MM/DD HH:mm:ss format (e.g. 2026-01-01)
  const isoMatch = str.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[\sT](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/);
  if (isoMatch) {
    let y = Number(isoMatch[1]);
    if (y > 2500) y -= 543;
    const m = String(isoMatch[2]).padStart(2, '0');
    const d = String(isoMatch[3]).padStart(2, '0');
    const hh = isoMatch[4] ? String(isoMatch[4]).padStart(2, '0') : '';
    const mm = isoMatch[5] ? String(isoMatch[5]).padStart(2, '0') : '';
    const ss = isoMatch[6] ? String(isoMatch[6]).padStart(2, '0') : '';
    const timePart = hh ? (ss ? ` ${hh}:${mm}:${ss}` : ` ${hh}:${mm}`) : '';
    return `${d}/${m}/${y}${timePart}`;
  }

  // 5. Thai text date e.g. "1 ม.ค. 2026" or "01 มกราคม 2569 10:15"
  const thaiTextMatch = str.match(/(\d{1,2})\s+([ก-ฮa-zA-Z.]+)\s+(\d{2,4})(?:\s+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/);
  if (thaiTextMatch) {
    const d = String(thaiTextMatch[1]).padStart(2, '0');
    const monthText = thaiTextMatch[2];
    let y = Number(thaiTextMatch[3]);
    if (y < 100) y += 2000;
    if (y > 2500) y -= 543;
    const monthInfo = normalizeMonthNameAndNo(monthText);
    const m = String(monthInfo.monthNo).padStart(2, '0');
    const hh = thaiTextMatch[4] ? String(thaiTextMatch[4]).padStart(2, '0') : '';
    const mm = thaiTextMatch[5] ? String(thaiTextMatch[5]).padStart(2, '0') : '';
    const ss = thaiTextMatch[6] ? String(thaiTextMatch[6]).padStart(2, '0') : '';
    const timePart = hh ? (ss ? ` ${hh}:${mm}:${ss}` : ` ${hh}:${mm}`) : '';
    return `${d}/${m}/${y}${timePart}`;
  }

  return str;
}

/**
 * Maps raw month representations (Thai names, numbers, English short codes)
 * to standard monthNo (1-12) and English short code ('JAN'-'DEC').
 * Supports optional fallbackContext (e.g. filename or sheet name).
 */
export function normalizeMonthNameAndNo(rawMonth?: any, fallbackContext?: string): { monthNo: number; month: string } {
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

  const extractFromText = (txt: string): { monthNo: number; month: string } | null => {
    if (!txt) return null;
    const lower = txt.toLowerCase();

    // 1. Thai & English explicit month name matching
    if (lower.includes('พฤษ') || lower.includes('พ.ค') || lower.includes('พค') || lower.includes('may')) return { monthNo: 5, month: 'MAY' };
    if (lower.includes('มก') || lower.includes('ม.ค') || lower.includes('มค') || lower.includes('jan')) return { monthNo: 1, month: 'JAN' };
    if (lower.includes('กุม') || lower.includes('ก.พ') || lower.includes('กพ') || lower.includes('feb')) return { monthNo: 2, month: 'FEB' };
    if (lower.includes('มีน') || lower.includes('มี.ค') || lower.includes('มีค') || lower.includes('mar')) return { monthNo: 3, month: 'MAR' };
    if (lower.includes('เมษ') || lower.includes('เม.ย') || lower.includes('เมย') || lower.includes('apr')) return { monthNo: 4, month: 'APR' };
    if (lower.includes('มิถุ') || lower.includes('มิ.ย') || lower.includes('มิย') || lower.includes('jun')) return { monthNo: 6, month: 'JUN' };
    if (lower.includes('กรก') || lower.includes('ก.ค') || lower.includes('กรค') || lower.includes('jul')) return { monthNo: 7, month: 'JUL' };
    if (lower.includes('สิง') || lower.includes('ส.ค') || lower.includes('สค') || lower.includes('aug')) return { monthNo: 8, month: 'AUG' };
    if (lower.includes('กัน') || lower.includes('ก.ย') || lower.includes('กย') || lower.includes('sep')) return { monthNo: 9, month: 'SEP' };
    if (lower.includes('ตุล') || lower.includes('ต.ค') || lower.includes('ตค') || lower.includes('oct')) return { monthNo: 10, month: 'OCT' };
    if (lower.includes('พฤศ') || lower.includes('พ.ย') || lower.includes('พย') || lower.includes('nov')) return { monthNo: 11, month: 'NOV' };
    if (lower.includes('ธัน') || lower.includes('ธ.ค') || lower.includes('ธค') || lower.includes('dec')) return { monthNo: 12, month: 'DEC' };

    // 2. YYYY-MM-DD or YYYY/MM/DD
    const isoMatch = txt.match(/^(\d{4})[\-\/](\d{1,2})[\-\/](\d{1,2})/);
    if (isoMatch) {
      const m = Number(isoMatch[2]);
      if (m >= 1 && m <= 12) return { monthNo: m, month: months[m - 1] };
    }

    // 3. DD/MM/YYYY
    const dmyMatch = txt.match(/^(\d{1,2})[\-\/](\d{1,2})[\-\/](\d{2,4})/);
    if (dmyMatch) {
      const m = Number(dmyMatch[2]);
      if (m >= 1 && m <= 12) return { monthNo: m, month: months[m - 1] };
    }

    // 4. MM/YYYY or YYYY-MM
    const ymMatch = txt.match(/^(\d{4})[\-\/](\d{1,2})$/);
    if (ymMatch) {
      const m = Number(ymMatch[2]);
      if (m >= 1 && m <= 12) return { monthNo: m, month: months[m - 1] };
    }

    const myMatch = txt.match(/^(\d{1,2})[\-\/](\d{2,4})$/);
    if (myMatch) {
      const m = Number(myMatch[1]);
      if (m >= 1 && m <= 12) return { monthNo: m, month: months[m - 1] };
    }

    return null;
  };

  if (rawMonth instanceof Date && !isNaN(rawMonth.getTime())) {
    const m = rawMonth.getMonth() + 1;
    return { monthNo: m, month: months[m - 1] };
  }

  const str = String(rawMonth || '').trim();

  // Try primary input first if it contains text/date patterns
  const primaryRes = extractFromText(str);
  if (primaryRes) return primaryRes;

  // Try fallbackContext (filename, sheetName, date pickers) next before defaulting to bare digits
  if (fallbackContext) {
    const fallbackRes = extractFromText(fallbackContext);
    if (fallbackRes) return fallbackRes;
  }

  // If primary input is a 1-2 digit number (e.g. "8" or "08")
  if (/^\d{1,2}$/.test(str)) {
    const num = Number(str);
    if (num >= 1 && num <= 12) {
      return { monthNo: num, month: months[num - 1] };
    }
  }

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
    if (
      cleanId.length > 0 &&
      cleanId !== '-' &&
      cleanId !== 'undefined' &&
      cleanId !== 'null' &&
      !cleanId.startsWith('IVMS-') &&
      !cleanId.startsWith('IMP-') &&
      !cleanId.startsWith('PDF-')
    ) {
      return `EVENT_ID_${cleanId.toUpperCase()}`;
    }
  }

  // 2. Fallback key if Event ID is missing
  const f = extractDeduplicationFields(record);
  const drvKey = normalizeDriverName(record.driverName || record.driver || '').replace(/\s+/g, '');
  const grpKey = normalizeContractGroup(record.contractGroup || '').replace(/[^A-Z0-9]/g, '');
  const qtyKey = Number(record.totalAlarm || 1);

  return `${f.year}_M${f.month}_D${f.day}_H${f.hour}_MIN${f.minute}_SEC${f.second}_PLT${f.plate}_DRV${drvKey}_GRP${grpKey}_EVT${f.event}_Q${qtyKey}`;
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
 * Runs a fast cross-referencing pass over an array of imported/parsed records to fill missing driver names ('-', 'นายสุนทร มีสุข', etc.).
 * Optimized O(N) execution with pre-indexed HashMaps to prevent browser freezing/unresponsiveness.
 */
export function inferMissingDriverNamesPass<T extends Record<string, any>>(
  records: T[],
  vehicleFleet: any[] = [],
  existingRecords: any[] = []
): T[] {
  if (!records || records.length === 0) return records;

  // Pre-indexed lookup HashMaps (O(N) initialization)
  const sameDayMap = new Map<string, Map<string, number>>();
  const sameMonthMap = new Map<string, Map<string, number>>();
  const fleetMap = new Map<string, string>(); // plate -> driverName
  const fleetDriverToPlateMap = new Map<string, string>(); // driverName -> plate
  const fallbackPlateMap = new Map<string, string>(); // plate -> driverName
  const poolDriverToPlateMap = new Map<string, string>(); // driverName -> plate

  // 1. Populate Vehicle Fleet Lookup Maps
  if (vehicleFleet && vehicleFleet.length > 0) {
    for (let i = 0; i < vehicleFleet.length; i++) {
      const f = vehicleFleet[i];
      const normP = normalizeVehiclePlate(f?.plate || f?.vehiclePlate);
      const drv = String(f?.driverName || '').trim();
      if (normP !== '-') {
        const rawPKey = normP.replace(/[\s\-\.\/]/g, '').toUpperCase();
        if (isValidRealDriverName(drv) && !fleetMap.has(rawPKey)) {
          fleetMap.set(rawPKey, drv);
        }
      }
      if (isValidRealDriverName(drv) && normP !== '-' && !fleetDriverToPlateMap.has(drv)) {
        fleetDriverToPlateMap.set(drv, normP);
      }
    }
  }

  // 2. Build candidate maps from combined record pool
  const pool = existingRecords.length > 0 && existingRecords !== records ? [...records, ...existingRecords] : records;

  for (let i = 0; i < pool.length; i++) {
    const r = pool[i];
    if (!r) continue;
    const name = r.driverName;
    const normName = isValidRealDriverName(name) ? String(name).trim() : '';

    const normP = normalizeVehiclePlate(r.plate || r.vehiclePlate);
    const rawPKey = normP !== '-' ? normP.replace(/[\s\-\.\/]/g, '').toUpperCase() : '';

    if (normName && normP !== '-' && !poolDriverToPlateMap.has(normName)) {
      poolDriverToPlateMap.set(normName, normP);
    }

    if (!normName || !rawPKey) continue;

    if (!fallbackPlateMap.has(rawPKey)) {
      fallbackPlateMap.set(rawPKey, normName);
    }

    // Same Day Map Key
    const dateKey = getRecordNormalizedDateStr(r);
    if (dateKey) {
      const dayKey = `${rawPKey}|${dateKey}`;
      let daySubMap = sameDayMap.get(dayKey);
      if (!daySubMap) {
        daySubMap = new Map<string, number>();
        sameDayMap.set(dayKey, daySubMap);
      }
      daySubMap.set(normName, (daySubMap.get(normName) || 0) + 1);
    }

    // Same Month Map Key
    const mNo = r.monthNo;
    const mStr = r.month ? String(r.month).toUpperCase() : '';
    const yr = r.year || '';
    if (mNo || mStr) {
      const monthKey = `${rawPKey}|${mNo || mStr}|${yr}`;
      let monthSubMap = sameMonthMap.get(monthKey);
      if (!monthSubMap) {
        monthSubMap = new Map<string, number>();
        sameMonthMap.set(monthKey, monthSubMap);
      }
      monthSubMap.set(normName, (monthSubMap.get(normName) || 0) + 1);
    }
  }

  // Helper to pick top driver name from frequency map
  const getTopDriverName = (subMap?: Map<string, number>): string | null => {
    if (!subMap || subMap.size === 0) return null;
    let topName: string | null = null;
    let maxCount = -1;
    for (const [drvName, count] of subMap.entries()) {
      if (count > maxCount) {
        maxCount = count;
        topName = drvName;
      }
    }
    return topName;
  };

  // 3. Fast O(1) per-item driver & plate inference replacement
  return records.map((r) => {
    let cleanPlate = normalizeVehiclePlate(r.plate || r.vehiclePlate);
    const drvName = isValidRealDriverName(r.driverName) ? String(r.driverName).trim() : '';

    // If plate is missing or contract group string, infer plate from driver name
    if (cleanPlate === '-' && drvName) {
      const inferredP = fleetDriverToPlateMap.get(drvName) || poolDriverToPlateMap.get(drvName);
      if (inferredP) {
        cleanPlate = inferredP;
      }
    }

    let inferredDriver = r.driverName;

    // If driver name is missing, infer driver from plate
    if (!drvName && cleanPlate !== '-') {
      const rawPKey = cleanPlate.replace(/[\s\-\.\/]/g, '').toUpperCase();

      // Level 1: Priority match on EXACT SAME DAY
      const dateKey = getRecordNormalizedDateStr({ date: r.date || r.incidentDate || r.dateTime || r.importedAt });
      if (dateKey) {
        const dayDriver = getTopDriverName(sameDayMap.get(`${rawPKey}|${dateKey}`));
        if (dayDriver) inferredDriver = dayDriver;
      }

      // Level 2: Match on SAME MONTH & YEAR
      if (!isValidRealDriverName(inferredDriver)) {
        const mNo = r.monthNo;
        const mStr = r.month ? String(r.month).toUpperCase() : '';
        const yr = r.year || '';
        if (mNo || mStr) {
          const monthDriver = getTopDriverName(sameMonthMap.get(`${rawPKey}|${mNo || mStr}|${yr}`));
          if (monthDriver) inferredDriver = monthDriver;
        }
      }

      // Level 3: Check Vehicle Fleet Registry
      if (!isValidRealDriverName(inferredDriver)) {
        const fleetDriver = fleetMap.get(rawPKey);
        if (fleetDriver) inferredDriver = fleetDriver;
      }

      // Level 4: Fallback any candidate record for that plate
      if (!isValidRealDriverName(inferredDriver)) {
        const fallbackDriver = fallbackPlateMap.get(rawPKey);
        if (fallbackDriver) inferredDriver = fallbackDriver;
      }
    }

    return {
      ...r,
      plate: cleanPlate !== '-' ? cleanPlate : undefined,
      driverName: isValidRealDriverName(inferredDriver) ? inferredDriver : (r.driverName || undefined),
    };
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

    // Parse coordinates if locName contains "lat, lng" format e.g. "8.961963, 99.292508"
    if ((lat === undefined || lng === undefined || lat === 0 || lng === 0) && locName) {
      const coordMatch = String(locName).match(/(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/);
      if (coordMatch) {
        lat = Number(coordMatch[1]);
        lng = Number(coordMatch[2]);
      }
    }

    // Ensure locName is populated with combined coordinates if missing but lat/lng are present
    if (lat !== undefined && lng !== undefined && !isNaN(Number(lat)) && !isNaN(Number(lng)) && (Number(lat) !== 0 || Number(lng) !== 0)) {
      lat = Number(lat);
      lng = Number(lng);
      if (!locName || locName === '-' || locName.trim() === '') {
        locName = `${lat}, ${lng}`;
      }
    }

    // Only fallback to simulated hotspot pool if coordinates are completely missing or zero
    if (lat === undefined || lng === undefined || isNaN(Number(lat)) || isNaN(Number(lng)) || (Number(lat) === 0 && Number(lng) === 0)) {
      const matchingHotspots = SOUTHERN_ALARM_HOTSPOTS.filter(
        (h) => h.events.includes(rec.event) || h.contractGroups.includes(rec.contractGroup)
      );
      const pool = matchingHotspots.length > 0 ? matchingHotspots : SOUTHERN_ALARM_HOTSPOTS;

      let hash = 0;
      // Include locationName or id/idx so distinct imported entries get distinct fallback hotspot coordinates
      const strKey = `${rec.plate}_${rec.event}_${locName || rec.id || idx}_${rec.contractGroup}`;
      for (let i = 0; i < strKey.length; i++) {
        hash = (hash << 5) - hash + strKey.charCodeAt(i);
        hash |= 0;
      }
      const chosen = pool[Math.abs(hash) % pool.length];

      lat = chosen.lat;
      lng = chosen.lng;
      locName = locName || chosen.locationName;
    }

    // Key by Plate + Event + Coordinates + Location Name
    // Identical locations aggregate count; distinct locations stay separate
    const cleanLoc = (locName || '').trim().toLowerCase();
    const key = `${rec.plate}_${rec.event}_${Number(lat).toFixed(4)}_${Number(lng).toFixed(4)}_${cleanLoc}`;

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

export const formatThaiDateTime = (d: Date = new Date()): string => {
  const thaiMonths = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม',
  ];
  const day = d.getDate();
  const month = thaiMonths[d.getMonth()];
  const year = d.getFullYear() + 543;
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${day} ${month} ${year} เวลา ${hours}:${minutes} น.`;
};

export function sanitizeErrorMessage(err: any): string {
  if (!err) return 'เกิดข้อผิดพลาดขึ้นในระบบ กรุณาลองใหม่อีกครั้ง';
  const msg = typeof err === 'string' ? err : err.message || String(err);

  if (
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('Quota exceeded') ||
    msg.includes('quota') ||
    msg.includes('rate-limits') ||
    msg.includes('generativelanguage') ||
    msg.includes('generate_content_free_tier_requests')
  ) {
    return 'โควตาการใช้งาน Gemini AI ฟรีประจำวันเต็มแล้ว (Quota Exceeded) กรุณาใช้อัปโหลดไฟล์ Excel / CSV โดยตรง หรือลองใหม่อีกครั้งเมื่อโควตารีเซ็ต';
  }

  if (msg.trim().startsWith('{') && (msg.includes('error') || msg.includes('code'))) {
    try {
      const parsed = JSON.parse(msg);
      if (parsed?.error?.message) {
        return sanitizeErrorMessage(parsed.error.message);
      }
    } catch (e) {
      // ignore
    }
    return 'โควตาการใช้งาน Gemini AI ฟรีประจำวันเต็มแล้ว (Quota Exceeded) กรุณาใช้อัปโหลดไฟล์ Excel / CSV โดยตรง หรือลองใหม่อีกครั้ง';
  }

  return msg;
}

