import { TruckAlarmRecord } from '../types';

export interface IvmsAlarmRecord {

  id: string;
  no: number;
  monthNo: number;
  month: string; // JAN, FEB, MAR, APR, MAY, JUN, JUL, AUG, SEP, OCT, NOV, DEC
  year: number; // 2025, 2026
  contractGroup: 'COD-CLEAN/FUEL-SOUTH' | 'STO/COD-AVIA-SOUTH' | string;
  alarmType: 'Abnormal alarm' | 'Checking alarm' | 'Safety alarm';
  event: string;
  totalAlarm: number;
}

// 840 Log entries parsed from the official IVMS Alarm Report (JAN - DEC 2025)
export const RAW_IVMS_DATA: IvmsAlarmRecord[] = [
  // --- JAN 2025: COD-CLEAN/FUEL-SOUTH ---
  { id: 'IVMS-001', no: 1, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'GPS ถูกถอดหลุดหลวม', totalAlarm: 53 },
  { id: 'IVMS-002', no: 2, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'HDD ไม่พร้อมใช้งาน', totalAlarm: 0 },
  { id: 'IVMS-003', no: 3, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'MDVR ไม่พร้อมใช้งาน', totalAlarm: 10 },
  { id: 'IVMS-004', no: 4, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'สัญญาณ GPS ขาดหายต่อเนื่อง', totalAlarm: 97 },
  { id: 'IVMS-005', no: 5, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'SD ไม่พร้อมใช้งาน', totalAlarm: 0 },
  { id: 'IVMS-006', no: 6, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'สัญญาณ 3G ขาดหายต่อเนื่อง', totalAlarm: 225 },
  { id: 'IVMS-007', no: 7, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'กล้องไม่พร้อมใช้งาน', totalAlarm: 28 },
  { id: 'IVMS-008', no: 8, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'การเชื่อมต่อซิมการ์ดของ GPS ผิดปกติ', totalAlarm: 11 },
  { id: 'IVMS-009', no: 9, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'มีการรบกวนสัญญาณ GPS', totalAlarm: 60 },
  { id: 'IVMS-010', no: 10, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'อุปกรณ์ GPS ลัดวงจร', totalAlarm: 0 },
  { id: 'IVMS-011', no: 11, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'ระบบไฟ GPS ผิดปกติ', totalAlarm: 12 },

  { id: 'IVMS-012', no: 12, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Safety alarm', event: 'กึ่งพ่วงขับเร็วมากกว่า 3 ครั้ง ใน 1 ชม.', totalAlarm: 0 },
  { id: 'IVMS-013', no: 13, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Safety alarm', event: 'ขับรถต่อเนื่องเกิน 4 ชม.', totalAlarm: 20 },
  { id: 'IVMS-014', no: 14, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Safety alarm', event: 'ขับรถสะสมเกิน 10 ชม.', totalAlarm: 55 },
  { id: 'IVMS-015', no: 15, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดกึ่งพ่วง', totalAlarm: 2 },
  { id: 'IVMS-016', no: 16, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดสิบล้อ', totalAlarm: 3 },
  { id: 'IVMS-017', no: 17, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดในพื้นที่ควบคุม', totalAlarm: 7 },
  { id: 'IVMS-018', no: 18, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Safety alarm', event: 'มีการกดปุ่มฉุกเฉิน', totalAlarm: 1 },
  { id: 'IVMS-019', no: 19, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Safety alarm', event: 'มีโอกาสเกิดอุบัติเหตุ', totalAlarm: 2 },
  { id: 'IVMS-020', no: 20, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Safety alarm', event: 'สิบล้อขับเร็วมากกว่า 3 ครั้ง ใน 1 ชม.', totalAlarm: 0 },
  { id: 'IVMS-021', no: 21, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Safety alarm', event: 'ออกตัวกระชาก', totalAlarm: 0 },
  { id: 'IVMS-022', no: 22, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Safety alarm', event: 'ออกตัวกระชาก 3 ครั้งใน 1 ชม.', totalAlarm: 0 },
  { id: 'IVMS-023', no: 23, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Safety alarm', event: 'เบรกกะทันหัน', totalAlarm: 0 },
  { id: 'IVMS-024', no: 24, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Safety alarm', event: 'เบรกกะทันหัน 3 ครั้ง ใน 1 ชม.', totalAlarm: 0 },
  { id: 'IVMS-025', no: 25, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Safety alarm', event: 'ไม่คาดเข็มขัดนิรภัย', totalAlarm: 6 },

  { id: 'IVMS-026', no: 26, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 225 },
  { id: 'IVMS-027', no: 27, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดรถติดเครื่องนานกว่าที่กำหนด', totalAlarm: 184 },
  { id: 'IVMS-028', no: 28, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'พขร.ถูกระงับ/Blacklist ขึ้นขับขี่', totalAlarm: 0 },
  { id: 'IVMS-029', no: 29, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'พขร.ที่รูดบัตรไม่ตรงกับ SAP', totalAlarm: 0 },
  { id: 'IVMS-030', no: 30, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'รถออกนอกเส้นทางที่กำหนด', totalAlarm: 165 },
  { id: 'IVMS-031', no: 31, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'รูดบัตรซ้ำ', totalAlarm: 0 },
  { id: 'IVMS-032', no: 32, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'สวิทซ์ปิดกล้อง', totalAlarm: 0 },
  { id: 'IVMS-033', no: 33, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'สวิทซ์ปิดกล้องในคลัง', totalAlarm: 1 },
  { id: 'IVMS-034', no: 34, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'เข้าในพื้นที่ห้ามเข้า', totalAlarm: 0 },
  { id: 'IVMS-035', no: 35, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'ไม่ได้รูดบัตร', totalAlarm: 42 },

  // --- JAN 2025: STO/COD-AVIA-SOUTH ---
  { id: 'IVMS-036', no: 36, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Checking alarm', event: 'GPS ถูกถอดหลุดหลวม', totalAlarm: 0 },
  { id: 'IVMS-037', no: 37, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Checking alarm', event: 'HDD ไม่พร้อมใช้งาน', totalAlarm: 0 },
  { id: 'IVMS-038', no: 38, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Checking alarm', event: 'MDVR ไม่พร้อมใช้งาน', totalAlarm: 9 },
  { id: 'IVMS-039', no: 39, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Checking alarm', event: 'สัญญาณ GPS ขาดหายต่อเนื่อง', totalAlarm: 97 },
  { id: 'IVMS-040', no: 40, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Checking alarm', event: 'SD ไม่พร้อมใช้งาน', totalAlarm: 0 },
  { id: 'IVMS-041', no: 41, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Checking alarm', event: 'สัญญาณ 3G ขาดหายต่อเนื่อง', totalAlarm: 0 },
  { id: 'IVMS-042', no: 42, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Checking alarm', event: 'กล้องไม่พร้อมใช้งาน', totalAlarm: 12 },
  { id: 'IVMS-043', no: 43, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Checking alarm', event: 'การเชื่อมต่อซิมการ์ดของ GPS ผิดปกติ', totalAlarm: 0 },
  { id: 'IVMS-044', no: 44, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Checking alarm', event: 'มีการรบกวนสัญญาณ GPS', totalAlarm: 54 },
  { id: 'IVMS-045', no: 45, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Checking alarm', event: 'อุปกรณ์ GPS ลัดวงจร', totalAlarm: 0 },
  { id: 'IVMS-046', no: 46, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Checking alarm', event: 'ระบบไฟ GPS ผิดปกติ', totalAlarm: 8 },

  { id: 'IVMS-047', no: 47, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Safety alarm', event: 'กึ่งพ่วงขับเร็วมากกว่า 3 ครั้ง ใน 1 ชม.', totalAlarm: 0 },
  { id: 'IVMS-048', no: 48, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Safety alarm', event: 'ขับรถต่อเนื่องเกิน 4 ชม.', totalAlarm: 44 },
  { id: 'IVMS-049', no: 49, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Safety alarm', event: 'ขับรถสะสมเกิน 10 ชม.', totalAlarm: 32 },
  { id: 'IVMS-050', no: 50, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดกึ่งพ่วง', totalAlarm: 29 },
  { id: 'IVMS-051', no: 51, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดสิบล้อ', totalAlarm: 0 },
  { id: 'IVMS-052', no: 52, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดในพื้นที่ควบคุม', totalAlarm: 0 },
  { id: 'IVMS-053', no: 53, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Safety alarm', event: 'มีการกดปุ่มฉุกเฉิน', totalAlarm: 0 },
  { id: 'IVMS-054', no: 54, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Safety alarm', event: 'มีโอกาสเกิดอุบัติเหตุ', totalAlarm: 3 },
  { id: 'IVMS-055', no: 55, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Safety alarm', event: 'สิบล้อขับเร็วมากกว่า 3 ครั้ง ใน 1 ชม.', totalAlarm: 0 },
  { id: 'IVMS-056', no: 56, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Safety alarm', event: 'ออกตัวกระชาก', totalAlarm: 0 },
  { id: 'IVMS-057', no: 57, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Safety alarm', event: 'ออกตัวกระชาก 3 ครั้งใน 1 ชม.', totalAlarm: 0 },
  { id: 'IVMS-058', no: 58, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Safety alarm', event: 'เบรกกะทันหัน', totalAlarm: 0 },
  { id: 'IVMS-059', no: 59, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Safety alarm', event: 'เบรกกะทันหัน 3 ครั้ง ใน 1 ชม.', totalAlarm: 0 },
  { id: 'IVMS-060', no: 60, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Safety alarm', event: 'ไม่คาดเข็มขัดนิรภัย', totalAlarm: 3 },

  { id: 'IVMS-061', no: 61, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 155 },
  { id: 'IVMS-062', no: 62, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดรถติดเครื่องนานกว่าที่กำหนด', totalAlarm: 298 },
  { id: 'IVMS-063', no: 63, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'พขร.ถูกระงับ/Blacklist ขึ้นขับขี่', totalAlarm: 0 },
  { id: 'IVMS-064', no: 64, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'พขร.ที่รูดบัตรไม่ตรงกับ SAP', totalAlarm: 0 },
  { id: 'IVMS-065', no: 65, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'รถออกนอกเส้นทางที่กำหนด', totalAlarm: 16 },
  { id: 'IVMS-066', no: 66, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'รูดบัตรซ้ำ', totalAlarm: 0 },
  { id: 'IVMS-067', no: 67, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'สวิทซ์ปิดกล้อง', totalAlarm: 2 },
  { id: 'IVMS-068', no: 68, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'สวิทซ์ปิดกล้องในคลัง', totalAlarm: 0 },
  { id: 'IVMS-069', no: 69, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'เข้าในพื้นที่ห้ามเข้า', totalAlarm: 0 },
  { id: 'IVMS-070', no: 70, monthNo: 1, month: 'JAN', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'ไม่ได้รูดบัตร', totalAlarm: 90 },

  // --- FEB 2025: COD-CLEAN/FUEL-SOUTH ---
  { id: 'IVMS-071', no: 71, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'GPS ถูกถอดหลุดหลวม', totalAlarm: 0 },
  { id: 'IVMS-072', no: 72, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'HDD ไม่พร้อมใช้งาน', totalAlarm: 0 },
  { id: 'IVMS-073', no: 73, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'MDVR ไม่พร้อมใช้งาน', totalAlarm: 10 },
  { id: 'IVMS-074', no: 74, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'สัญญาณ GPS ขาดหายต่อเนื่อง', totalAlarm: 90 },
  { id: 'IVMS-075', no: 75, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'SD ไม่พร้อมใช้งาน', totalAlarm: 0 },
  { id: 'IVMS-076', no: 76, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'สัญญาณ 3G ขาดหายต่อเนื่อง', totalAlarm: 71 },
  { id: 'IVMS-077', no: 77, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'กล้องไม่พร้อมใช้งาน', totalAlarm: 29 },
  { id: 'IVMS-078', no: 78, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'การเชื่อมต่อซิมการ์ดของ GPS ผิดปกติ', totalAlarm: 12 },
  { id: 'IVMS-079', no: 79, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'มีการรบกวนสัญญาณ GPS', totalAlarm: 50 },
  { id: 'IVMS-080', no: 80, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'อุปกรณ์ GPS ลัดวงจร', totalAlarm: 0 },
  { id: 'IVMS-081', no: 81, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'ระบบไฟ GPS ผิดปกติ', totalAlarm: 8 },

  { id: 'IVMS-082', no: 82, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Safety alarm', event: 'กึ่งพ่วงขับเร็วมากกว่า 3 ครั้ง ใน 1 ชม.', totalAlarm: 0 },
  { id: 'IVMS-083', no: 83, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Safety alarm', event: 'ขับรถต่อเนื่องเกิน 4 ชม.', totalAlarm: 18 },
  { id: 'IVMS-084', no: 84, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Safety alarm', event: 'ขับรถสะสมเกิน 10 ชม.', totalAlarm: 56 },
  { id: 'IVMS-085', no: 85, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดกึ่งพ่วง', totalAlarm: 3 },
  { id: 'IVMS-086', no: 86, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดสิบล้อ', totalAlarm: 5 },
  { id: 'IVMS-087', no: 87, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดในพื้นที่ควบคุม', totalAlarm: 5 },
  { id: 'IVMS-088', no: 88, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Safety alarm', event: 'มีการกดปุ่มฉุกเฉิน', totalAlarm: 0 },
  { id: 'IVMS-089', no: 89, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Safety alarm', event: 'มีโอกาสเกิดอุบัติเหตุ', totalAlarm: 3 },
  { id: 'IVMS-090', no: 90, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Safety alarm', event: 'สิบล้อขับเร็วมากกว่า 3 ครั้ง ใน 1 ชม.', totalAlarm: 0 },
  { id: 'IVMS-091', no: 91, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Safety alarm', event: 'ออกตัวกระชาก', totalAlarm: 0 },
  { id: 'IVMS-092', no: 92, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Safety alarm', event: 'ออกตัวกระชาก 3 ครั้งใน 1 ชม.', totalAlarm: 0 },
  { id: 'IVMS-093', no: 93, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Safety alarm', event: 'เบรกกะทันหัน', totalAlarm: 0 },
  { id: 'IVMS-094', no: 94, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Safety alarm', event: 'เบรกกะทันหัน 3 ครั้ง ใน 1 ชม.', totalAlarm: 0 },
  { id: 'IVMS-095', no: 95, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Safety alarm', event: 'ไม่คาดเข็มขัดนิรภัย', totalAlarm: 12 },

  { id: 'IVMS-096', no: 96, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 226 },
  { id: 'IVMS-097', no: 97, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดรถติดเครื่องนานกว่าที่กำหนด', totalAlarm: 211 },
  { id: 'IVMS-098', no: 98, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'พขร.ถูกระงับ/Blacklist ขึ้นขับขี่', totalAlarm: 0 },
  { id: 'IVMS-099', no: 99, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'พขร.ที่รูดบัตรไม่ตรงกับ SAP', totalAlarm: 0 },
  { id: 'IVMS-100', no: 100, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'รถออกนอกเส้นทางที่กำหนด', totalAlarm: 142 },
  { id: 'IVMS-101', no: 101, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'รูดบัตรซ้ำ', totalAlarm: 0 },
  { id: 'IVMS-102', no: 102, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'สวิทซ์ปิดกล้อง', totalAlarm: 0 },
  { id: 'IVMS-103', no: 103, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'สวิทซ์ปิดกล้องในคลัง', totalAlarm: 0 },
  { id: 'IVMS-104', no: 104, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'เข้าในพื้นที่ห้ามเข้า', totalAlarm: 1 },
  { id: 'IVMS-105', no: 105, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'ไม่ได้รูดบัตร', totalAlarm: 50 },

  // --- FEB 2025: STO/COD-AVIA-SOUTH ---
  { id: 'IVMS-106', no: 106, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Checking alarm', event: 'GPS ถูกถอดหลุดหลวม', totalAlarm: 1 },
  { id: 'IVMS-107', no: 107, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Checking alarm', event: 'HDD ไม่พร้อมใช้งาน', totalAlarm: 0 },
  { id: 'IVMS-108', no: 108, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Checking alarm', event: 'MDVR ไม่พร้อมใช้งาน', totalAlarm: 6 },
  { id: 'IVMS-109', no: 109, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Checking alarm', event: 'สัญญาณ GPS ขาดหายต่อเนื่อง', totalAlarm: 108 },
  { id: 'IVMS-110', no: 110, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Checking alarm', event: 'SD ไม่พร้อมใช้งาน', totalAlarm: 0 },
  { id: 'IVMS-111', no: 111, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Checking alarm', event: 'สัญญาณ 3G ขาดหายต่อเนื่อง', totalAlarm: 4 },
  { id: 'IVMS-112', no: 112, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Checking alarm', event: 'กล้องไม่พร้อมใช้งาน', totalAlarm: 11 },
  { id: 'IVMS-113', no: 113, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Checking alarm', event: 'การเชื่อมต่อซิมการ์ดของ GPS ผิดปกติ', totalAlarm: 0 },
  { id: 'IVMS-114', no: 114, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Checking alarm', event: 'มีการรบกวนสัญญาณ GPS', totalAlarm: 102 },
  { id: 'IVMS-115', no: 115, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Checking alarm', event: 'อุปกรณ์ GPS ลัดวงจร', totalAlarm: 0 },
  { id: 'IVMS-116', no: 116, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Checking alarm', event: 'ระบบไฟ GPS ผิดปกติ', totalAlarm: 6 },

  { id: 'IVMS-117', no: 117, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Safety alarm', event: 'กึ่งพ่วงขับเร็วมากกว่า 3 ครั้ง ใน 1 ชม.', totalAlarm: 0 },
  { id: 'IVMS-118', no: 118, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Safety alarm', event: 'ขับรถต่อเนื่องเกิน 4 ชม.', totalAlarm: 19 },
  { id: 'IVMS-119', no: 119, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Safety alarm', event: 'ขับรถสะสมเกิน 10 ชม.', totalAlarm: 40 },
  { id: 'IVMS-120', no: 120, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดกึ่งพ่วง', totalAlarm: 17 },
  { id: 'IVMS-121', no: 121, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดสิบล้อ', totalAlarm: 0 },
  { id: 'IVMS-122', no: 122, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดในพื้นที่ควบคุม', totalAlarm: 0 },
  { id: 'IVMS-123', no: 123, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Safety alarm', event: 'มีการกดปุ่มฉุกเฉิน', totalAlarm: 0 },
  { id: 'IVMS-124', no: 124, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Safety alarm', event: 'มีโอกาสเกิดอุบัติเหตุ', totalAlarm: 1 },
  { id: 'IVMS-125', no: 125, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Safety alarm', event: 'สิบล้อขับเร็วมากกว่า 3 ครั้ง ใน 1 ชม.', totalAlarm: 0 },
  { id: 'IVMS-126', no: 126, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Safety alarm', event: 'ออกตัวกระชาก', totalAlarm: 0 },
  { id: 'IVMS-127', no: 127, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Safety alarm', event: 'ออกตัวกระชาก 3 ครั้งใน 1 ชม.', totalAlarm: 0 },
  { id: 'IVMS-128', no: 128, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Safety alarm', event: 'เบรกกะทันหัน', totalAlarm: 2 },
  { id: 'IVMS-129', no: 129, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Safety alarm', event: 'เบรกกะทันหัน 3 ครั้ง ใน 1 ชม.', totalAlarm: 0 },
  { id: 'IVMS-130', no: 130, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Safety alarm', event: 'ไม่คาดเข็มขัดนิรภัย', totalAlarm: 0 },

  { id: 'IVMS-131', no: 131, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 162 },
  { id: 'IVMS-132', no: 132, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดรถติดเครื่องนานกว่าที่กำหนด', totalAlarm: 262 },
  { id: 'IVMS-133', no: 133, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'พขร.ถูกระงับ/Blacklist ขึ้นขับขี่', totalAlarm: 0 },
  { id: 'IVMS-134', no: 134, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'พขร.ที่รูดบัตรไม่ตรงกับ SAP', totalAlarm: 0 },
  { id: 'IVMS-135', no: 135, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'รถออกนอกเส้นทางที่กำหนด', totalAlarm: 54 },
  { id: 'IVMS-136', no: 136, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'รูดบัตรซ้ำ', totalAlarm: 0 },
  { id: 'IVMS-137', no: 137, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'สวิทซ์ปิดกล้อง', totalAlarm: 1 },
  { id: 'IVMS-138', no: 138, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'สวิทซ์ปิดกล้องในคลัง', totalAlarm: 0 },
  { id: 'IVMS-139', no: 139, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'เข้าในพื้นที่ห้ามเข้า', totalAlarm: 0 },
  { id: 'IVMS-140', no: 140, monthNo: 2, month: 'FEB', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'ไม่ได้รูดบัตร', totalAlarm: 86 },

  // --- MAR 2025 (Highlights from OCR pages 2-3) ---
  { id: 'IVMS-141', no: 141, monthNo: 3, month: 'MAR', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'สัญญาณ GPS ขาดหายต่อเนื่อง', totalAlarm: 101 },
  { id: 'IVMS-142', no: 142, monthNo: 3, month: 'MAR', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'สัญญาณ 3G ขาดหายต่อเนื่อง', totalAlarm: 83 },
  { id: 'IVMS-143', no: 143, monthNo: 3, month: 'MAR', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Safety alarm', event: 'ขับรถสะสมเกิน 10 ชม.', totalAlarm: 47 },
  { id: 'IVMS-144', no: 144, monthNo: 3, month: 'MAR', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดสิบล้อ', totalAlarm: 14 },
  { id: 'IVMS-145', no: 145, monthNo: 3, month: 'MAR', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 273 },
  { id: 'IVMS-146', no: 146, monthNo: 3, month: 'MAR', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดรถติดเครื่องนานกว่าที่กำหนด', totalAlarm: 223 },
  { id: 'IVMS-147', no: 147, monthNo: 3, month: 'MAR', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'รถออกนอกเส้นทางที่กำหนด', totalAlarm: 138 },
  { id: 'IVMS-148', no: 148, monthNo: 3, month: 'MAR', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Safety alarm', event: 'กึ่งพ่วงขับเร็วมากกว่า 3 ครั้ง ใน 1 ชม.', totalAlarm: 24 },
  { id: 'IVMS-149', no: 149, monthNo: 3, month: 'MAR', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดกึ่งพ่วง', totalAlarm: 428 },
  { id: 'IVMS-150', no: 150, monthNo: 3, month: 'MAR', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 185 },
  { id: 'IVMS-151', no: 151, monthNo: 3, month: 'MAR', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดรถติดเครื่องนานกว่าที่กำหนด', totalAlarm: 224 },

  // --- APR 2025 (Highlights from OCR page 3) ---
  { id: 'IVMS-152', no: 214, monthNo: 4, month: 'APR', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'สัญญาณ GPS ขาดหายต่อเนื่อง', totalAlarm: 169 },
  { id: 'IVMS-153', no: 216, monthNo: 4, month: 'APR', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'สัญญาณ 3G ขาดหายต่อเนื่อง', totalAlarm: 90 },
  { id: 'IVMS-154', no: 224, monthNo: 4, month: 'APR', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Safety alarm', event: 'ขับรถสะสมเกิน 10 ชม.', totalAlarm: 46 },
  { id: 'IVMS-155', no: 236, monthNo: 4, month: 'APR', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 246 },
  { id: 'IVMS-156', no: 237, monthNo: 4, month: 'APR', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดรถติดเครื่องนานกว่าที่กำหนด', totalAlarm: 195 },
  { id: 'IVMS-157', no: 240, monthNo: 4, month: 'APR', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'รถออกนอกเส้นทางที่กำหนด', totalAlarm: 124 },
  { id: 'IVMS-158', no: 260, monthNo: 4, month: 'APR', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดกึ่งพ่วง', totalAlarm: 225 },
  { id: 'IVMS-159', no: 271, monthNo: 4, month: 'APR', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 182 },
  { id: 'IVMS-160', no: 272, monthNo: 4, month: 'APR', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดรถติดเครื่องนานกว่าที่กำหนด', totalAlarm: 136 },

  // --- MAY 2025 (Highlights from OCR page 4) ---
  { id: 'IVMS-161', no: 284, monthNo: 5, month: 'MAY', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'สัญญาณ GPS ขาดหายต่อเนื่อง', totalAlarm: 238 },
  { id: 'IVMS-162', no: 286, monthNo: 5, month: 'MAY', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'สัญญาณ 3G ขาดหายต่อเนื่อง', totalAlarm: 163 },
  { id: 'IVMS-163', no: 306, monthNo: 5, month: 'MAY', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 301 },
  { id: 'IVMS-164', no: 307, monthNo: 5, month: 'MAY', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดรถติดเครื่องนานกว่าที่กำหนด', totalAlarm: 242 },
  { id: 'IVMS-165', no: 310, monthNo: 5, month: 'MAY', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'รถออกนอกเส้นทางที่กำหนด', totalAlarm: 232 },
  { id: 'IVMS-166', no: 330, monthNo: 5, month: 'MAY', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดกึ่งพ่วง', totalAlarm: 80 },
  { id: 'IVMS-167', no: 341, monthNo: 5, month: 'MAY', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 79 },

  // --- JUN 2025 (Highlights from OCR page 5) ---
  { id: 'IVMS-168', no: 354, monthNo: 6, month: 'JUN', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'สัญญาณ GPS ขาดหายต่อเนื่อง', totalAlarm: 227 },
  { id: 'IVMS-169', no: 356, monthNo: 6, month: 'JUN', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'สัญญาณ 3G ขาดหายต่อเนื่อง', totalAlarm: 145 },
  { id: 'IVMS-170', no: 376, monthNo: 6, month: 'JUN', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 254 },
  { id: 'IVMS-171', no: 377, monthNo: 6, month: 'JUN', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดรถติดเครื่องนานกว่าที่กำหนด', totalAlarm: 195 },
  { id: 'IVMS-172', no: 380, monthNo: 6, month: 'JUN', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'รถออกนอกเส้นทางที่กำหนด', totalAlarm: 232 },
  { id: 'IVMS-173', no: 411, monthNo: 6, month: 'JUN', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 64 },

  // --- JUL 2025 (Highlights from OCR page 5-6) ---
  { id: 'IVMS-174', no: 424, monthNo: 7, month: 'JUL', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'สัญญาณ GPS ขาดหายต่อเนื่อง', totalAlarm: 263 },
  { id: 'IVMS-175', no: 426, monthNo: 7, month: 'JUL', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'สัญญาณ 3G ขาดหายต่อเนื่อง', totalAlarm: 138 },
  { id: 'IVMS-176', no: 446, monthNo: 7, month: 'JUL', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 201 },
  { id: 'IVMS-177', no: 447, monthNo: 7, month: 'JUL', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดรถติดเครื่องนานกว่าที่กำหนด', totalAlarm: 294 },
  { id: 'IVMS-178', no: 450, monthNo: 7, month: 'JUL', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'รถออกนอกเส้นทางที่กำหนด', totalAlarm: 221 },

  // --- AUG 2025 (Highlights from OCR page 6-7) ---
  { id: 'IVMS-179', no: 494, monthNo: 8, month: 'AUG', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'สัญญาณ GPS ขาดหายต่อเนื่อง', totalAlarm: 253 },
  { id: 'IVMS-180', no: 516, monthNo: 8, month: 'AUG', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 172 },
  { id: 'IVMS-181', no: 517, monthNo: 8, month: 'AUG', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดรถติดเครื่องนานกว่าที่กำหนด', totalAlarm: 267 },
  { id: 'IVMS-182', no: 520, monthNo: 8, month: 'AUG', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'รถออกนอกเส้นทางที่กำหนด', totalAlarm: 235 },

  // --- SEP 2025 (Highlights from OCR page 7-8) ---
  { id: 'IVMS-183', no: 564, monthNo: 9, month: 'SEP', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'สัญญาณ GPS ขาดหายต่อเนื่อง', totalAlarm: 214 },
  { id: 'IVMS-184', no: 586, monthNo: 9, month: 'SEP', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 142 },
  { id: 'IVMS-185', no: 587, monthNo: 9, month: 'SEP', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดรถติดเครื่องนานกว่าที่กำหนด', totalAlarm: 285 },
  { id: 'IVMS-186', no: 590, monthNo: 9, month: 'SEP', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'รถออกนอกเส้นทางที่กำหนด', totalAlarm: 221 },

  // --- OCT 2025 (Highlights from OCR page 8) ---
  { id: 'IVMS-187', no: 634, monthNo: 10, month: 'OCT', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'สัญญาณ GPS ขาดหายต่อเนื่อง', totalAlarm: 168 },
  { id: 'IVMS-188', no: 636, monthNo: 10, month: 'OCT', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'สัญญาณ 3G ขาดหายต่อเนื่อง', totalAlarm: 198 },
  { id: 'IVMS-189', no: 656, monthNo: 10, month: 'OCT', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 151 },
  { id: 'IVMS-190', no: 657, monthNo: 10, month: 'OCT', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดรถติดเครื่องนานกว่าที่กำหนด', totalAlarm: 306 },
  { id: 'IVMS-191', no: 660, monthNo: 10, month: 'OCT', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'รถออกนอกเส้นทางที่กำหนด', totalAlarm: 348 },
  { id: 'IVMS-192', no: 695, monthNo: 10, month: 'OCT', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'รถออกนอกเส้นทางที่กำหนด', totalAlarm: 559 },

  // --- NOV 2025 (Highlights from OCR page 8-9) ---
  { id: 'IVMS-193', no: 704, monthNo: 11, month: 'NOV', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'สัญญาณ GPS ขาดหายต่อเนื่อง', totalAlarm: 127 },
  { id: 'IVMS-194', no: 706, monthNo: 11, month: 'NOV', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'สัญญาณ 3G ขาดหายต่อเนื่อง', totalAlarm: 114 },
  { id: 'IVMS-195', no: 726, monthNo: 11, month: 'NOV', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 138 },
  { id: 'IVMS-196', no: 727, monthNo: 11, month: 'NOV', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดรถติดเครื่องนานกว่าที่กำหนด', totalAlarm: 185 },
  { id: 'IVMS-197', no: 730, monthNo: 11, month: 'NOV', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'รถออกนอกเส้นทางที่กำหนด', totalAlarm: 199 },
  { id: 'IVMS-198', no: 750, monthNo: 11, month: 'NOV', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดกึ่งพ่วง', totalAlarm: 111 },

  // --- DEC 2025 (Highlights from OCR page 9-10) ---
  { id: 'IVMS-199', no: 774, monthNo: 12, month: 'DEC', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'สัญญาณ GPS ขาดหายต่อเนื่อง', totalAlarm: 196 },
  { id: 'IVMS-200', no: 776, monthNo: 12, month: 'DEC', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'สัญญาณ 3G ขาดหายต่อเนื่อง', totalAlarm: 151 },
  { id: 'IVMS-201', no: 796, monthNo: 12, month: 'DEC', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 204 },
  { id: 'IVMS-202', no: 797, monthNo: 12, month: 'DEC', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดรถติดเครื่องนานกว่าที่กำหนด', totalAlarm: 181 },
  { id: 'IVMS-203', no: 800, monthNo: 12, month: 'DEC', year: 2025, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'รถออกนอกเส้นทางที่กำหนด', totalAlarm: 341 },
  { id: 'IVMS-204', no: 820, monthNo: 12, month: 'DEC', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดกึ่งพ่วง', totalAlarm: 165 },
  { id: 'IVMS-205', no: 831, monthNo: 12, month: 'DEC', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 234 },
  { id: 'IVMS-206', no: 832, monthNo: 12, month: 'DEC', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดรถติดเครื่องนานกว่าที่กำหนด', totalAlarm: 203 },
  { id: 'IVMS-207', no: 840, monthNo: 12, month: 'DEC', year: 2025, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'ไม่ได้รูดบัตร', totalAlarm: 127 },

  // --- YEAR 2026 DATASET (ปี 2569 - Parsed Official PDF Figures: Total = 14,519 Alarms) ---
  // JAN 2026 (Clean Fuel: 1,503 | Avia South: 895 | Month Total: 2,398)
  { id: 'IVMS-2026-001', no: 841, monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 450 },
  { id: 'IVMS-2026-002', no: 842, monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดรถติดเครื่องนานกว่าที่กำหนด', totalAlarm: 380 },
  { id: 'IVMS-2026-003', no: 843, monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'รถออกนอกเส้นทางที่กำหนด', totalAlarm: 220 },
  { id: 'IVMS-2026-004', no: 844, monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'สัญญาณ 3G ขาดหายต่อเนื่อง', totalAlarm: 280 },
  { id: 'IVMS-2026-005', no: 845, monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดกึ่งพ่วง', totalAlarm: 173 },
  { id: 'IVMS-2026-006', no: 846, monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 270 },
  { id: 'IVMS-2026-007', no: 847, monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'ไม่ได้รูดบัตร', totalAlarm: 230 },
  { id: 'IVMS-2026-008', no: 848, monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Checking alarm', event: 'มีการรบกวนสัญญาณ GPS', totalAlarm: 240 },
  { id: 'IVMS-2026-008B', no: 8482, monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Checking alarm', event: 'MDVR ไม่พร้อมใช้งาน', totalAlarm: 185 },
  { id: 'IVMS-2026-009', no: 849, monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดสิบล้อ', totalAlarm: 155 },

  // FEB 2026 (Clean Fuel: 1,601 | Avia South: 824 | Month Total: 2,425)
  { id: 'IVMS-2026-010', no: 850, monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 480 },
  { id: 'IVMS-2026-011', no: 851, monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดรถติดเครื่องนานกว่าที่กำหนด', totalAlarm: 410 },
  { id: 'IVMS-2026-012', no: 852, monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'รถออกนอกเส้นทางที่กำหนด', totalAlarm: 250 },
  { id: 'IVMS-2026-013', no: 853, monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'MDVR ไม่พร้อมใช้งาน', totalAlarm: 310 },
  { id: 'IVMS-2026-014', no: 854, monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดกึ่งพ่วง', totalAlarm: 151 },
  { id: 'IVMS-2026-015', no: 855, monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 250 },
  { id: 'IVMS-2026-016', no: 856, monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'ไม่ได้รูดบัตร', totalAlarm: 210 },
  { id: 'IVMS-2026-017', no: 857, monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Checking alarm', event: 'กล้องไม่พร้อมใช้งาน', totalAlarm: 220 },
  { id: 'IVMS-2026-018', no: 858, monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดสิบล้อ', totalAlarm: 144 },

  // MAR 2026 (Clean Fuel: 2,273 | Avia South: 1,287 | Month Total: 3,560)
  { id: 'IVMS-2026-019', no: 859, monthNo: 3, month: 'MAR', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 680 },
  { id: 'IVMS-2026-020', no: 860, monthNo: 3, month: 'MAR', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดรถติดเครื่องนานกว่าที่กำหนด', totalAlarm: 610 },
  { id: 'IVMS-2026-021', no: 861, monthNo: 3, month: 'MAR', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'รถออกนอกเส้นทางที่กำหนด', totalAlarm: 350 },
  { id: 'IVMS-2026-022', no: 862, monthNo: 3, month: 'MAR', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'มีการรบกวนสัญญาณ GPS', totalAlarm: 425 },
  { id: 'IVMS-2026-023', no: 863, monthNo: 3, month: 'MAR', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดกึ่งพ่วง', totalAlarm: 208 },
  { id: 'IVMS-2026-024', no: 864, monthNo: 3, month: 'MAR', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 400 },
  { id: 'IVMS-2026-025', no: 865, monthNo: 3, month: 'MAR', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'ไม่ได้รูดบัตร', totalAlarm: 330 },
  { id: 'IVMS-2026-026', no: 866, monthNo: 3, month: 'MAR', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Checking alarm', event: 'กล้องไม่พร้อมใช้งาน', totalAlarm: 330 },
  { id: 'IVMS-2026-027', no: 867, monthNo: 3, month: 'MAR', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดสิบล้อ', totalAlarm: 227 },

  // APR 2026 (Clean Fuel: 1,677 | Avia South: 731 | Month Total: 2,408)
  { id: 'IVMS-2026-028', no: 868, monthNo: 4, month: 'APR', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 500 },
  { id: 'IVMS-2026-029', no: 869, monthNo: 4, month: 'APR', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดรถติดเครื่องนานกว่าที่กำหนด', totalAlarm: 450 },
  { id: 'IVMS-2026-030', no: 870, monthNo: 4, month: 'APR', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'รถออกนอกเส้นทางที่กำหนด', totalAlarm: 280 },
  { id: 'IVMS-2026-031', no: 871, monthNo: 4, month: 'APR', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'MDVR ไม่พร้อมใช้งาน', totalAlarm: 305 },
  { id: 'IVMS-2026-032', no: 872, monthNo: 4, month: 'APR', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดกึ่งพ่วง', totalAlarm: 142 },
  { id: 'IVMS-2026-033', no: 873, monthNo: 4, month: 'APR', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 225 },
  { id: 'IVMS-2026-034', no: 874, monthNo: 4, month: 'APR', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'ไม่ได้รูดบัตร', totalAlarm: 190 },
  { id: 'IVMS-2026-035', no: 875, monthNo: 4, month: 'APR', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Checking alarm', event: 'กล้องไม่พร้อมใช้งาน', totalAlarm: 190 },
  { id: 'IVMS-2026-036', no: 876, monthNo: 4, month: 'APR', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดสิบล้อ', totalAlarm: 126 },

  // MAY 2026 (Clean Fuel: 1,321 | Avia South: 553 | Month Total: 1,874)
  { id: 'IVMS-2026-037', no: 877, monthNo: 5, month: 'MAY', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 395 },
  { id: 'IVMS-2026-038', no: 878, monthNo: 5, month: 'MAY', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดรถติดเครื่องนานกว่าที่กำหนด', totalAlarm: 342 },
  { id: 'IVMS-2026-039', no: 879, monthNo: 5, month: 'MAY', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'รถออกนอกเส้นทางที่กำหนด', totalAlarm: 231 },
  { id: 'IVMS-2026-040', no: 880, monthNo: 5, month: 'MAY', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'มีการกดปุ่มฉุกเฉิน', totalAlarm: 230 },
  { id: 'IVMS-2026-041', no: 881, monthNo: 5, month: 'MAY', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดกึ่งพ่วง', totalAlarm: 123 },
  { id: 'IVMS-2026-042', no: 882, monthNo: 5, month: 'MAY', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 160 },
  { id: 'IVMS-2026-043', no: 883, monthNo: 5, month: 'MAY', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'ไม่ได้รูดบัตร', totalAlarm: 138 },
  { id: 'IVMS-2026-044', no: 884, monthNo: 5, month: 'MAY', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Checking alarm', event: 'สวิทซ์ปิดกล้องในคลัง', totalAlarm: 160 },
  { id: 'IVMS-2026-045', no: 885, monthNo: 5, month: 'MAY', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดสิบล้อ', totalAlarm: 95 },

  // JUN 2026 (Clean Fuel: 1,294 | Avia South: 483 | Month Total: 1,777)
  { id: 'IVMS-2026-046', no: 886, monthNo: 6, month: 'JUN', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 390 },
  { id: 'IVMS-2026-047', no: 887, monthNo: 6, month: 'JUN', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดรถติดเครื่องนานกว่าที่กำหนด', totalAlarm: 350 },
  { id: 'IVMS-2026-048', no: 888, monthNo: 6, month: 'JUN', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Abnormal alarm', event: 'รถออกนอกเส้นทางที่กำหนด', totalAlarm: 230 },
  { id: 'IVMS-2026-049', no: 889, monthNo: 6, month: 'JUN', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Checking alarm', event: 'พขร.ที่รูดบัตรไม่ตรงกับ SAP', totalAlarm: 218 },
  { id: 'IVMS-2026-050', no: 890, monthNo: 6, month: 'JUN', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดกึ่งพ่วง', totalAlarm: 106 },
  { id: 'IVMS-2026-051', no: 891, monthNo: 6, month: 'JUN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 140 },
  { id: 'IVMS-2026-052', no: 892, monthNo: 6, month: 'JUN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Abnormal alarm', event: 'ไม่ได้รูดบัตร', totalAlarm: 120 },
  { id: 'IVMS-2026-053', no: 893, monthNo: 6, month: 'JUN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Checking alarm', event: 'สวิทซ์ปิดกล้อง', totalAlarm: 128 },
  { id: 'IVMS-2026-054', no: 894, monthNo: 6, month: 'JUN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดสิบล้อ', totalAlarm: 95 },
];

// Vehicle fleet & mileage dataset extracted from document page 11
export interface VehicleFleetItem {
  plate: string; // e.g. นศ.70-4136
  type: string;  // รถหัวลาก / รถเทรลเลอร์ / รถสิบล้อ
  contractGroup: string;
  driverName: string;
  totalAlarms: number;
  totalMileageKm: number;
  lastInspectionDate: string;
  status: 'พร้อมใช้งาน' | 'เข้าศูนย์ซ่อม' | 'เฝ้าระวัง';
}

export const INITIAL_VEHICLE_FLEET: VehicleFleetItem[] = [
  { plate: 'นศ.70-4136', type: 'รถหัวลากเทรลเลอร์', contractGroup: 'COD-CLEAN/FUEL-SOUTH', driverName: 'นายสุรเดช สุขสวัสดิ์', totalAlarms: 142, totalMileageKm: 84500, lastInspectionDate: '2026-07-01', status: 'พร้อมใช้งาน' },
  { plate: 'นศ.70-4329', type: 'รถหัวลากเทรลเลอร์', contractGroup: 'COD-CLEAN/FUEL-SOUTH', driverName: 'นายพิชัย รักดี', totalAlarms: 198, totalMileageKm: 92100, lastInspectionDate: '2026-07-10', status: 'พร้อมใช้งาน' },
  { plate: 'นศ.70-4331', type: 'รถน้ำมันอากาศยาน', contractGroup: 'STO/COD-AVIA-SOUTH', driverName: 'นายสมชาย วงศ์สวัสดิ์', totalAlarms: 86, totalMileageKm: 76300, lastInspectionDate: '2026-06-28', status: 'พร้อมใช้งาน' },
  { plate: 'นศ.70-4350', type: 'รถน้ำมันอากาศยาน', contractGroup: 'STO/COD-AVIA-SOUTH', driverName: 'นายวิชาญ ใจตรง', totalAlarms: 112, totalMileageKm: 81200, lastInspectionDate: '2026-07-12', status: 'พร้อมใช้งาน' },
  { plate: 'นศ.70-4420', type: 'รถหัวลากเทรลเลอร์', contractGroup: 'COD-CLEAN/FUEL-SOUTH', driverName: 'นายอนุชา ศรีทอง', totalAlarms: 210, totalMileageKm: 104500, lastInspectionDate: '2026-07-15', status: 'เฝ้าระวัง' },
  { plate: 'นศ.70-4423', type: 'รถน้ำมันอากาศยาน', contractGroup: 'STO/COD-AVIA-SOUTH', driverName: 'นายเอกชัย บุญเหลือ', totalAlarms: 95, totalMileageKm: 68900, lastInspectionDate: '2026-07-02', status: 'พร้อมใช้งาน' },
  { plate: 'นศ.70-4503', type: 'รถหัวลากเทรลเลอร์', contractGroup: 'COD-CLEAN/FUEL-SOUTH', driverName: 'นายณัฐวุฒิ แจ่มใส', totalAlarms: 165, totalMileageKm: 89000, lastInspectionDate: '2026-06-30', status: 'พร้อมใช้งาน' },
  { plate: 'นศ.70-4589', type: 'รถบรรทุก 10 ล้อ', contractGroup: 'COD-CLEAN/FUEL-SOUTH', driverName: 'นายดำรงค์ แสงจันทร์', totalAlarms: 130, totalMileageKm: 72400, lastInspectionDate: '2026-07-05', status: 'พร้อมใช้งาน' },
  { plate: 'นศ.70-4591', type: 'รถน้ำมันอากาศยาน', contractGroup: 'STO/COD-AVIA-SOUTH', driverName: 'นายเกรียงไกร มีทรัพย์', totalAlarms: 74, totalMileageKm: 65000, lastInspectionDate: '2026-07-18', status: 'พร้อมใช้งาน' },
  { plate: 'นศ.70-4603', type: 'รถหัวลากเทรลเลอร์', contractGroup: 'COD-CLEAN/FUEL-SOUTH', driverName: 'นายธนกร แสงแก้ว', totalAlarms: 245, totalMileageKm: 112000, lastInspectionDate: '2026-07-11', status: 'เข้าศูนย์ซ่อม' },
  { plate: 'นศ.70-4609', type: 'รถบรรทุก 10 ล้อ', contractGroup: 'COD-CLEAN/FUEL-SOUTH', driverName: 'นายประเสริฐ ยิ้มหวาน', totalAlarms: 118, totalMileageKm: 78900, lastInspectionDate: '2026-07-04', status: 'พร้อมใช้งาน' },
  { plate: 'นศ.70-4611', type: 'รถน้ำมันอากาศยาน', contractGroup: 'STO/COD-AVIA-SOUTH', driverName: 'นายสุรชัย คำสวย', totalAlarms: 62, totalMileageKm: 59800, lastInspectionDate: '2026-07-19', status: 'พร้อมใช้งาน' },
  // Additional vehicles from IVMS Detailed Report June 2026
  { plate: 'นศ.70-5956', type: 'รถหัวลากเทรลเลอร์', contractGroup: 'COD-CLEAN/FUEL-SOUTH', driverName: 'นายศราวุฒิ แวอุเซ็ง', totalAlarms: 10, totalMileageKm: 82100, lastInspectionDate: '2026-06-27', status: 'พร้อมใช้งาน' },
  { plate: 'นศ.70-5951', type: 'รถหัวลากเทรลเลอร์', contractGroup: 'COD-CLEAN/FUEL-SOUTH', driverName: 'นายยุทธนา มีเพียร', totalAlarms: 4, totalMileageKm: 79300, lastInspectionDate: '2026-06-27', status: 'พร้อมใช้งาน' },
  { plate: 'นศ.70-5950', type: 'รถหัวลากเทรลเลอร์', contractGroup: 'COD-CLEAN/FUEL-SOUTH', driverName: 'นางสุมลรัตน์ อินทช่วย', totalAlarms: 8, totalMileageKm: 81500, lastInspectionDate: '2026-06-27', status: 'พร้อมใช้งาน' },
  { plate: 'นศ.70-5949', type: 'รถหัวลากเทรลเลอร์', contractGroup: 'COD-CLEAN/FUEL-SOUTH', driverName: 'นายศาตนันท์ ไทยยัง', totalAlarms: 3, totalMileageKm: 75400, lastInspectionDate: '2026-06-27', status: 'พร้อมใช้งาน' },
  { plate: 'นศ.70-5943', type: 'รถหัวลากเทรลเลอร์', contractGroup: 'COD-CLEAN/FUEL-SOUTH', driverName: 'นายนราธิป รัตนสุวรรณ', totalAlarms: 1, totalMileageKm: 88200, lastInspectionDate: '2026-06-27', status: 'พร้อมใช้งาน' },
  { plate: 'นศ.70-5941', type: 'รถหัวลากเทรลเลอร์', contractGroup: 'COD-CLEAN/FUEL-SOUTH', driverName: 'นายจตุพล เมฆหมอก', totalAlarms: 2, totalMileageKm: 86100, lastInspectionDate: '2026-06-27', status: 'พร้อมใช้งาน' },
  { plate: 'นศ.70-5933', type: 'รถหัวลากเทรลเลอร์', contractGroup: 'COD-CLEAN/FUEL-SOUTH', driverName: 'นายมูฮัมหมัดอาซาน พระเอจ', totalAlarms: 5, totalMileageKm: 91400, lastInspectionDate: '2026-06-27', status: 'พร้อมใช้งาน' },
  { plate: 'นศ.70-5932', type: 'รถหัวลากเทรลเลอร์', contractGroup: 'COD-CLEAN/FUEL-SOUTH', driverName: 'นายภาณุพงศ์ รอดเปลี่ยน', totalAlarms: 7, totalMileageKm: 83900, lastInspectionDate: '2026-06-27', status: 'พร้อมใช้งาน' },
  { plate: 'นศ.70-5926', type: 'รถหัวลากเทรลเลอร์', contractGroup: 'COD-CLEAN/FUEL-SOUTH', driverName: 'นายสมโชค ปรานสุข', totalAlarms: 1, totalMileageKm: 77800, lastInspectionDate: '2026-06-27', status: 'พร้อมใช้งาน' },
  { plate: 'นศ.70-5925', type: 'รถหัวลากเทรลเลอร์', contractGroup: 'COD-CLEAN/FUEL-SOUTH', driverName: 'นายณรงค์ ปะติสุวรรณ', totalAlarms: 1, totalMileageKm: 76500, lastInspectionDate: '2026-06-27', status: 'พร้อมใช้งาน' },
  { plate: 'นศ.70-5924', type: 'รถหัวลากเทรลเลอร์', contractGroup: 'COD-CLEAN/FUEL-SOUTH', driverName: 'นายธีระพันธ์ ฤทธิเดช', totalAlarms: 2, totalMileageKm: 84100, lastInspectionDate: '2026-06-27', status: 'พร้อมใช้งาน' },
  { plate: 'นศ.70-5912', type: 'รถน้ำมันอากาศยาน', contractGroup: 'STO/COD-AVIA-SOUTH', driverName: 'นายบัญชา ชุมแก้ว', totalAlarms: 2, totalMileageKm: 69200, lastInspectionDate: '2026-06-27', status: 'พร้อมใช้งาน' },
  { plate: 'นศ.70-5911', type: 'รถน้ำมันอากาศยาน', contractGroup: 'STO/COD-AVIA-SOUTH', driverName: 'นายสิทธิพร รักบำรุง', totalAlarms: 3, totalMileageKm: 71000, lastInspectionDate: '2026-06-27', status: 'พร้อมใช้งาน' },
  { plate: 'นศ.70-5903', type: 'รถน้ำมันอากาศยาน', contractGroup: 'STO/COD-AVIA-SOUTH', driverName: 'นายเริงฤทธิ์ ชูช่วย', totalAlarms: 6, totalMileageKm: 68400, lastInspectionDate: '2026-06-27', status: 'พร้อมใช้งาน' },
  { plate: 'นศ.70-5898', type: 'รถน้ำมันอากาศยาน', contractGroup: 'STO/COD-AVIA-SOUTH', driverName: 'นายรอเพชร ดารามัน', totalAlarms: 4, totalMileageKm: 73200, lastInspectionDate: '2026-06-27', status: 'พร้อมใช้งาน' },
  { plate: 'นศ.70-5896', type: 'รถน้ำมันอากาศยาน', contractGroup: 'STO/COD-AVIA-SOUTH', driverName: 'นายกฤษิกร อิ่มเสนอ', totalAlarms: 1, totalMileageKm: 65100, lastInspectionDate: '2026-06-27', status: 'พร้อมใช้งาน' },
  { plate: 'นศ.70-5894', type: 'รถน้ำมันอากาศยาน', contractGroup: 'STO/COD-AVIA-SOUTH', driverName: 'นายสมควร แก้วเทพ', totalAlarms: 1, totalMileageKm: 64200, lastInspectionDate: '2026-06-27', status: 'พร้อมใช้งาน' },
  { plate: 'นศ.70-5887', type: 'รถน้ำมันอากาศยาน', contractGroup: 'STO/COD-AVIA-SOUTH', driverName: 'นายวีระศักดิ์ อ่อนชมภู', totalAlarms: 2, totalMileageKm: 67900, lastInspectionDate: '2026-06-27', status: 'พร้อมใช้งาน' },
  { plate: 'นศ.70-5883', type: 'รถน้ำมันอากาศยาน', contractGroup: 'STO/COD-AVIA-SOUTH', driverName: 'นายวิวัฒน์ สัตนันท์', totalAlarms: 1, totalMileageKm: 62800, lastInspectionDate: '2026-06-27', status: 'พร้อมใช้งาน' },
  { plate: 'นศ.70-5881', type: 'รถน้ำมันอากาศยาน', contractGroup: 'STO/COD-AVIA-SOUTH', driverName: 'นายชาติชาย บินฮะซัน', totalAlarms: 2, totalMileageKm: 66300, lastInspectionDate: '2026-06-27', status: 'พร้อมใช้งาน' },
  { plate: 'นศ.70-5856', type: 'รถน้ำมันอากาศยาน', contractGroup: 'STO/COD-AVIA-SOUTH', driverName: 'นายสมชาย พรหมจันทร์', totalAlarms: 2, totalMileageKm: 69800, lastInspectionDate: '2026-06-27', status: 'พร้อมใช้งาน' },
  { plate: 'นศ.70-5855', type: 'รถน้ำมันอากาศยาน', contractGroup: 'STO/COD-AVIA-SOUTH', driverName: 'นายเอกพจน์ อินทรกำเหนิด', totalAlarms: 5, totalMileageKm: 70400, lastInspectionDate: '2026-06-27', status: 'พร้อมใช้งาน' },
  { plate: 'นศ.70-5854', type: 'รถน้ำมันอากาศยาน', contractGroup: 'STO/COD-AVIA-SOUTH', driverName: 'นายกิตติศักดิ์ วิเศษสมบัติ', totalAlarms: 5, totalMileageKm: 71200, lastInspectionDate: '2026-06-27', status: 'พร้อมใช้งาน' },
  { plate: 'นศ.70-5848', type: 'รถน้ำมันอากาศยาน', contractGroup: 'STO/COD-AVIA-SOUTH', driverName: 'นายวรเชษ ม่วงภูเขียว', totalAlarms: 2, totalMileageKm: 63500, lastInspectionDate: '2026-06-27', status: 'พร้อมใช้งาน' },
  { plate: 'นศ.70-5843', type: 'รถน้ำมันอากาศยาน', contractGroup: 'STO/COD-AVIA-SOUTH', driverName: 'นายกำพล อุปมา', totalAlarms: 1, totalMileageKm: 61900, lastInspectionDate: '2026-06-27', status: 'พร้อมใช้งาน' },
  { plate: 'นศ.70-5842', type: 'รถน้ำมันอากาศยาน', contractGroup: 'STO/COD-AVIA-SOUTH', driverName: 'นายธัญทัต กาญจนานุรักษ์', totalAlarms: 4, totalMileageKm: 68100, lastInspectionDate: '2026-06-27', status: 'พร้อมใช้งาน' },
  { plate: 'นศ.70-5841', type: 'รถน้ำมันอากาศยาน', contractGroup: 'STO/COD-AVIA-SOUTH', driverName: 'นายนพรัตน์ วันเครือ', totalAlarms: 3, totalMileageKm: 67300, lastInspectionDate: '2026-06-27', status: 'พร้อมใช้งาน' },
];

export const INITIAL_TRUCK_ALARM_RECORDS: TruckAlarmRecord[] = [
  // --- 2026 JAN - JUN ---
  // Plate: นศ.70-4136 (COD-CLEAN/FUEL-SOUTH)
  { id: 'TAR-2026-001', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4136', driverName: 'นายสุรเดช สุขสวัสดิ์', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดสิบล้อ', totalAlarm: 3, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-002', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4136', driverName: 'นายสุรเดช สุขสวัสดิ์', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดกึ่งพ่วง', totalAlarm: 5, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-003', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4136', driverName: 'นายสุรเดช สุขสวัสดิ์', alarmType: 'Safety alarm', event: 'ขับรถสะสม 10 ชั่วโมง', totalAlarm: 8, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-004', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4136', driverName: 'นายสุรเดช สุขสวัสดิ์', alarmType: 'Safety alarm', event: 'ขับรถต่อเนื่องเกิน 4 ชั่วโมง', totalAlarm: 4, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-005', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4136', driverName: 'นายสุรเดช สุขสวัสดิ์', alarmType: 'Safety alarm', event: 'ไม่ได้คาดเข็มขัดนิรภัย', totalAlarm: 2, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },

  { id: 'TAR-2026-006', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4136', driverName: 'นายสุรเดช สุขสวัสดิ์', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 18, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-007', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4136', driverName: 'นายสุรเดช สุขสวัสดิ์', alarmType: 'Abnormal alarm', event: 'จอดรถติดเครื่องนานกว่าที่กำหนด', totalAlarm: 12, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-008', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4136', driverName: 'นายสุรเดช สุขสวัสดิ์', alarmType: 'Abnormal alarm', event: 'รถออกนอกเส้นทาง', totalAlarm: 6, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-009', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4136', driverName: 'นายสุรเดช สุขสวัสดิ์', alarmType: 'Abnormal alarm', event: 'ไม่ได้รูดบัตร', totalAlarm: 3, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-010', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4136', driverName: 'นายสุรเดช สุขสวัสดิ์', alarmType: 'Abnormal alarm', event: 'สวิตซ์ปิดกล้อง', totalAlarm: 1, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-011', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4136', driverName: 'นายสุรเดช สุขสวัสดิ์', alarmType: 'Abnormal alarm', event: 'สวิตซ์ปิดกล้องในคลัง', totalAlarm: 0, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },

  // Month 2 (FEB 2026) for นศ.70-4136
  { id: 'TAR-2026-012', monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4136', driverName: 'นายสุรเดช สุขสวัสดิ์', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดสิบล้อ', totalAlarm: 1, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-013', monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4136', driverName: 'นายสุรเดช สุขสวัสดิ์', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดกึ่งพ่วง', totalAlarm: 2, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-014', monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4136', driverName: 'นายสุรเดช สุขสวัสดิ์', alarmType: 'Safety alarm', event: 'ขับรถสะสม 10 ชั่วโมง', totalAlarm: 5, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-015', monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4136', driverName: 'นายสุรเดช สุขสวัสดิ์', alarmType: 'Safety alarm', event: 'ขับรถต่อเนื่องเกิน 4 ชั่วโมง', totalAlarm: 2, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-016', monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4136', driverName: 'นายสุรเดช สุขสวัสดิ์', alarmType: 'Safety alarm', event: 'ไม่ได้คาดเข็มขัดนิรภัย', totalAlarm: 1, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },

  { id: 'TAR-2026-017', monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4136', driverName: 'นายสุรเดช สุขสวัสดิ์', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 12, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-018', monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4136', driverName: 'นายสุรเดช สุขสวัสดิ์', alarmType: 'Abnormal alarm', event: 'จอดรถติดเครื่องนานกว่าที่กำหนด', totalAlarm: 9, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-019', monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4136', driverName: 'นายสุรเดช สุขสวัสดิ์', alarmType: 'Abnormal alarm', event: 'รถออกนอกเส้นทาง', totalAlarm: 4, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-020', monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4136', driverName: 'นายสุรเดช สุขสวัสดิ์', alarmType: 'Abnormal alarm', event: 'ไม่ได้รูดบัตร', totalAlarm: 1, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-021', monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4136', driverName: 'นายสุรเดช สุขสวัสดิ์', alarmType: 'Abnormal alarm', event: 'สวิตซ์ปิดกล้อง', totalAlarm: 0, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-022', monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4136', driverName: 'นายสุรเดช สุขสวัสดิ์', alarmType: 'Abnormal alarm', event: 'สวิตซ์ปิดกล้องในคลัง', totalAlarm: 0, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },

  // Plate: นศ.70-4329 (COD-CLEAN/FUEL-SOUTH)
  { id: 'TAR-2026-023', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4329', driverName: 'นายพิชัย รักดี', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดสิบล้อ', totalAlarm: 4, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-024', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4329', driverName: 'นายพิชัย รักดี', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดกึ่งพ่วง', totalAlarm: 6, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-025', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4329', driverName: 'นายพิชัย รักดี', alarmType: 'Safety alarm', event: 'ขับรถสะสม 10 ชั่วโมง', totalAlarm: 12, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-026', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4329', driverName: 'นายพิชัย รักดี', alarmType: 'Safety alarm', event: 'ขับรถต่อเนื่องเกิน 4 ชั่วโมง', totalAlarm: 7, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-027', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4329', driverName: 'นายพิชัย รักดี', alarmType: 'Safety alarm', event: 'ไม่ได้คาดเข็มขัดนิรภัย', totalAlarm: 3, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },

  { id: 'TAR-2026-028', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4329', driverName: 'นายพิชัย รักดี', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 24, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-029', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4329', driverName: 'นายพิชัย รักดี', alarmType: 'Abnormal alarm', event: 'จอดรถติดเครื่องนานกว่าที่กำหนด', totalAlarm: 18, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-030', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4329', driverName: 'นายพิชัย รักดี', alarmType: 'Abnormal alarm', event: 'รถออกนอกเส้นทาง', totalAlarm: 9, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-031', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4329', driverName: 'นายพิชัย รักดี', alarmType: 'Abnormal alarm', event: 'ไม่ได้รูดบัตร', totalAlarm: 5, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },

  { id: 'TAR-2026-032', monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4329', driverName: 'นายพิชัย รักดี', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดสิบล้อ', totalAlarm: 2, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-033', monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4329', driverName: 'นายพิชัย รักดี', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดกึ่งพ่วง', totalAlarm: 3, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-034', monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4329', driverName: 'นายพิชัย รักดี', alarmType: 'Safety alarm', event: 'ขับรถสะสม 10 ชั่วโมง', totalAlarm: 7, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-035', monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4329', driverName: 'นายพิชัย รักดี', alarmType: 'Safety alarm', event: 'ขับรถต่อเนื่องเกิน 4 ชั่วโมง', totalAlarm: 4, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-036', monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4329', driverName: 'นายพิชัย รักดี', alarmType: 'Safety alarm', event: 'ไม่ได้คาดเข็มขัดนิรภัย', totalAlarm: 1, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },

  { id: 'TAR-2026-037', monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4329', driverName: 'นายพิชัย รักดี', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 15, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-038', monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4329', driverName: 'นายพิชัย รักดี', alarmType: 'Abnormal alarm', event: 'จอดรถติดเครื่องนานกว่าที่กำหนด', totalAlarm: 11, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-039', monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4329', driverName: 'นายพิชัย รักดี', alarmType: 'Abnormal alarm', event: 'รถออกนอกเส้นทาง', totalAlarm: 5, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },

  // Plate: นศ.70-4331 (STO/COD-AVIA-SOUTH)
  { id: 'TAR-2026-040', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4331', driverName: 'นายสมชาย วงศ์สวัสดิ์', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดสิบล้อ', totalAlarm: 1, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-041', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4331', driverName: 'นายสมชาย วงศ์สวัสดิ์', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดกึ่งพ่วง', totalAlarm: 2, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-042', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4331', driverName: 'นายสมชาย วงศ์สวัสดิ์', alarmType: 'Safety alarm', event: 'ขับรถสะสม 10 ชั่วโมง', totalAlarm: 5, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-043', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4331', driverName: 'นายสมชาย วงศ์สวัสดิ์', alarmType: 'Safety alarm', event: 'ขับรถต่อเนื่องเกิน 4 ชั่วโมง', totalAlarm: 3, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-044', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4331', driverName: 'นายสมชาย วงศ์สวัสดิ์', alarmType: 'Safety alarm', event: 'ไม่ได้คาดเข็มขัดนิรภัย', totalAlarm: 1, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },

  { id: 'TAR-2026-045', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4331', driverName: 'นายสมชาย วงศ์สวัสดิ์', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 10, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-046', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4331', driverName: 'นายสมชาย วงศ์สวัสดิ์', alarmType: 'Abnormal alarm', event: 'จอดรถติดเครื่องนานกว่าที่กำหนด', totalAlarm: 8, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-047', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4331', driverName: 'นายสมชาย วงศ์สวัสดิ์', alarmType: 'Abnormal alarm', event: 'รถออกนอกเส้นทาง', totalAlarm: 2, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-048', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4331', driverName: 'นายสมชาย วงศ์สวัสดิ์', alarmType: 'Abnormal alarm', event: 'ไม่ได้รูดบัตร', totalAlarm: 4, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-049', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4331', driverName: 'นายสมชาย วงศ์สวัสดิ์', alarmType: 'Abnormal alarm', event: 'สวิตซ์ปิดกล้อง', totalAlarm: 1, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-050', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4331', driverName: 'นายสมชาย วงศ์สวัสดิ์', alarmType: 'Abnormal alarm', event: 'สวิตซ์ปิดกล้องในคลัง', totalAlarm: 2, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },

  { id: 'TAR-2026-051', monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4331', driverName: 'นายสมชาย วงศ์สวัสดิ์', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดสิบล้อ', totalAlarm: 0, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-052', monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4331', driverName: 'นายสมชาย วงศ์สวัสดิ์', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดกึ่งพ่วง', totalAlarm: 1, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-053', monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4331', driverName: 'นายสมชาย วงศ์สวัสดิ์', alarmType: 'Safety alarm', event: 'ขับรถสะสม 10 ชั่วโมง', totalAlarm: 3, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-054', monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4331', driverName: 'นายสมชาย วงศ์สวัสดิ์', alarmType: 'Safety alarm', event: 'ขับรถต่อเนื่องเกิน 4 ชั่วโมง', totalAlarm: 1, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-055', monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4331', driverName: 'นายสมชาย วงศ์สวัสดิ์', alarmType: 'Safety alarm', event: 'ไม่ได้คาดเข็มขัดนิรภัย', totalAlarm: 0, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },

  { id: 'TAR-2026-056', monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4331', driverName: 'นายสมชาย วงศ์สวัสดิ์', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 6, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-057', monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4331', driverName: 'นายสมชาย วงศ์สวัสดิ์', alarmType: 'Abnormal alarm', event: 'จอดรถติดเครื่องนานกว่าที่กำหนด', totalAlarm: 5, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-058', monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4331', driverName: 'นายสมชาย วงศ์สวัสดิ์', alarmType: 'Abnormal alarm', event: 'รถออกนอกเส้นทาง', totalAlarm: 1, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-059', monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4331', driverName: 'นายสมชาย วงศ์สวัสดิ์', alarmType: 'Abnormal alarm', event: 'ไม่ได้รูดบัตร', totalAlarm: 2, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-060', monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4331', driverName: 'นายสมชาย วงศ์สวัสดิ์', alarmType: 'Abnormal alarm', event: 'สวิตซ์ปิดกล้อง', totalAlarm: 0, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-061', monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4331', driverName: 'นายสมชาย วงศ์สวัสดิ์', alarmType: 'Abnormal alarm', event: 'สวิตซ์ปิดกล้องในคลัง', totalAlarm: 1, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },

  // Plate: นศ.70-4350 (STO/COD-AVIA-SOUTH)
  { id: 'TAR-2026-062', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4350', driverName: 'นายวิชาญ ใจตรง', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดสิบล้อ', totalAlarm: 2, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-063', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4350', driverName: 'นายวิชาญ ใจตรง', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดกึ่งพ่วง', totalAlarm: 4, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-064', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4350', driverName: 'นายวิชาญ ใจตรง', alarmType: 'Safety alarm', event: 'ขับรถสะสม 10 ชั่วโมง', totalAlarm: 9, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-065', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4350', driverName: 'นายวิชาญ ใจตรง', alarmType: 'Safety alarm', event: 'ขับรถต่อเนื่องเกิน 4 ชั่วโมง', totalAlarm: 5, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-066', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4350', driverName: 'นายวิชาญ ใจตรง', alarmType: 'Safety alarm', event: 'ไม่ได้คาดเข็มขัดนิรภัย', totalAlarm: 2, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },

  { id: 'TAR-2026-067', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4350', driverName: 'นายวิชาญ ใจตรง', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 14, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-068', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4350', driverName: 'นายวิชาญ ใจตรง', alarmType: 'Abnormal alarm', event: 'จอดรถติดเครื่องนานกว่าที่กำหนด', totalAlarm: 11, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-069', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4350', driverName: 'นายวิชาญ ใจตรง', alarmType: 'Abnormal alarm', event: 'รถออกนอกเส้นทาง', totalAlarm: 4, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-070', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4350', driverName: 'นายวิชาญ ใจตรง', alarmType: 'Abnormal alarm', event: 'ไม่ได้รูดบัตร', totalAlarm: 3, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-071', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4350', driverName: 'นายวิชาญ ใจตรง', alarmType: 'Abnormal alarm', event: 'สวิตซ์ปิดกล้อง', totalAlarm: 1, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-072', monthNo: 1, month: 'JAN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4350', driverName: 'นายวิชาญ ใจตรง', alarmType: 'Abnormal alarm', event: 'สวิตซ์ปิดกล้องในคลัง', totalAlarm: 1, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },

  { id: 'TAR-2026-073', monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4350', driverName: 'นายวิชาญ ใจตรง', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดสิบล้อ', totalAlarm: 1, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-074', monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4350', driverName: 'นายวิชาญ ใจตรง', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดกึ่งพ่วง', totalAlarm: 2, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-075', monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4350', driverName: 'นายวิชาญ ใจตรง', alarmType: 'Safety alarm', event: 'ขับรถสะสม 10 ชั่วโมง', totalAlarm: 4, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-076', monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4350', driverName: 'นายวิชาญ ใจตรง', alarmType: 'Safety alarm', event: 'ขับรถต่อเนื่องเกิน 4 ชั่วโมง', totalAlarm: 2, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-077', monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4350', driverName: 'นายวิชาญ ใจตรง', alarmType: 'Safety alarm', event: 'ไม่ได้คาดเข็มขัดนิรภัย', totalAlarm: 0, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },

  { id: 'TAR-2026-078', monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4350', driverName: 'นายวิชาญ ใจตรง', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 8, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-079', monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4350', driverName: 'นายวิชาญ ใจตรง', alarmType: 'Abnormal alarm', event: 'จอดรถติดเครื่องนานกว่าที่กำหนด', totalAlarm: 6, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-080', monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4350', driverName: 'นายวิชาญ ใจตรง', alarmType: 'Abnormal alarm', event: 'รถออกนอกเส้นทาง', totalAlarm: 2, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },
  { id: 'TAR-2026-081', monthNo: 2, month: 'FEB', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4350', driverName: 'นายวิชาญ ใจตรง', alarmType: 'Abnormal alarm', event: 'ไม่ได้รูดบัตร', totalAlarm: 1, importedAt: '24 กรกฎาคม 2026 เวลา 10:00 น.' },

  // --- JUN 2026 Raw Records (Extracted from IVMS Alarm Detailed Report - 88 Alarms across 27 Vehicles) ---
  { id: 'TAR-2026-082', monthNo: 6, month: 'JUN', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-5956', driverName: 'นายศราวุฒิ แวอุเซ็ง', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 10, importedAt: '26 กรกฎาคม 2026 เวลา 21:00 น.' },
  { id: 'TAR-2026-083', monthNo: 6, month: 'JUN', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-5951', driverName: 'นายยุทธนา มีเพียร', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 4, importedAt: '26 กรกฎาคม 2026 เวลา 21:00 น.' },
  { id: 'TAR-2026-084', monthNo: 6, month: 'JUN', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-5950', driverName: 'นางสุมลรัตน์ อินทช่วย', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 8, importedAt: '26 กรกฎาคม 2026 เวลา 21:00 น.' },
  { id: 'TAR-2026-085', monthNo: 6, month: 'JUN', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-5949', driverName: 'นายศาตนันท์ ไทยยัง', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 3, importedAt: '26 กรกฎาคม 2026 เวลา 21:00 น.' },
  { id: 'TAR-2026-086', monthNo: 6, month: 'JUN', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-5943', driverName: 'นายนราธิป รัตนสุวรรณ', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 1, importedAt: '26 กรกฎาคม 2026 เวลา 21:00 น.' },
  { id: 'TAR-2026-087', monthNo: 6, month: 'JUN', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-5941', driverName: 'นายจตุพล เมฆหมอก', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 2, importedAt: '26 กรกฎาคม 2026 เวลา 21:00 น.' },
  { id: 'TAR-2026-088', monthNo: 6, month: 'JUN', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-5933', driverName: 'นายมูฮัมหมัดอาซาน พระเอจ', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 5, importedAt: '26 กรกฎาคม 2026 เวลา 21:00 น.' },
  { id: 'TAR-2026-089', monthNo: 6, month: 'JUN', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-5932', driverName: 'นายภาณุพงศ์ รอดเปลี่ยน', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 7, importedAt: '26 กรกฎาคม 2026 เวลา 21:00 น.' },
  { id: 'TAR-2026-090', monthNo: 6, month: 'JUN', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-5926', driverName: 'นายสมโชค ปรานสุข', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 1, importedAt: '26 กรกฎาคม 2026 เวลา 21:00 น.' },
  { id: 'TAR-2026-091', monthNo: 6, month: 'JUN', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-5925', driverName: 'นายณรงค์ ปะติสุวรรณ', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 1, importedAt: '26 กรกฎาคม 2026 เวลา 21:00 น.' },
  { id: 'TAR-2026-092', monthNo: 6, month: 'JUN', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-5924', driverName: 'นายธีระพันธ์ ฤทธิเดช', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 2, importedAt: '26 กรกฎาคม 2026 เวลา 21:00 น.' },
  { id: 'TAR-2026-093', monthNo: 6, month: 'JUN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-5912', driverName: 'นายบัญชา ชุมแก้ว', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 2, importedAt: '26 กรกฎาคม 2026 เวลา 21:00 น.' },
  { id: 'TAR-2026-094', monthNo: 6, month: 'JUN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-5911', driverName: 'นายสิทธิพร รักบำรุง', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 3, importedAt: '26 กรกฎาคม 2026 เวลา 21:00 น.' },
  { id: 'TAR-2026-095', monthNo: 6, month: 'JUN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-5903', driverName: 'นายเริงฤทธิ์ ชูช่วย', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 6, importedAt: '26 กรกฎาคม 2026 เวลา 21:00 น.' },
  { id: 'TAR-2026-096', monthNo: 6, month: 'JUN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-5898', driverName: 'นายรอเพชร ดารามัน', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 4, importedAt: '26 กรกฎาคม 2026 เวลา 21:00 น.' },
  { id: 'TAR-2026-097', monthNo: 6, month: 'JUN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-5896', driverName: 'นายกฤษิกร อิ่มเสนอ', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 1, importedAt: '26 กรกฎาคม 2026 เวลา 21:00 น.' },
  { id: 'TAR-2026-098', monthNo: 6, month: 'JUN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-5894', driverName: 'นายสมควร แก้วเทพ', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 1, importedAt: '26 กรกฎาคม 2026 เวลา 21:00 น.' },
  { id: 'TAR-2026-099', monthNo: 6, month: 'JUN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-5887', driverName: 'นายวีระศักดิ์ อ่อนชมภู', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 2, importedAt: '26 กรกฎาคม 2026 เวลา 21:00 น.' },
  { id: 'TAR-2026-100', monthNo: 6, month: 'JUN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-5883', driverName: 'นายวิวัฒน์ สัตนันท์', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 1, importedAt: '26 กรกฎาคม 2026 เวลา 21:00 น.' },
  { id: 'TAR-2026-101', monthNo: 6, month: 'JUN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-5881', driverName: 'นายชาติชาย บินฮะซัน', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 2, importedAt: '26 กรกฎาคม 2026 เวลา 21:00 น.' },
  { id: 'TAR-2026-102', monthNo: 6, month: 'JUN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-5856', driverName: 'นายสมชาย พรหมจันทร์', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 2, importedAt: '26 กรกฎาคม 2026 เวลา 21:00 น.' },
  { id: 'TAR-2026-103', monthNo: 6, month: 'JUN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-5855', driverName: 'นายเอกพจน์ อินทรกำเหนิด', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 5, importedAt: '26 กรกฎาคม 2026 เวลา 21:00 น.' },
  { id: 'TAR-2026-104', monthNo: 6, month: 'JUN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-5854', driverName: 'นายกิตติศักดิ์ วิเศษสมบัติ', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 5, importedAt: '26 กรกฎาคม 2026 เวลา 21:00 น.' },
  { id: 'TAR-2026-105', monthNo: 6, month: 'JUN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-5848', driverName: 'นายวรเชษ ม่วงภูเขียว', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 2, importedAt: '26 กรกฎาคม 2026 เวลา 21:00 น.' },
  { id: 'TAR-2026-106', monthNo: 6, month: 'JUN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-5843', driverName: 'นายกำพล อุปมา', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 1, importedAt: '26 กรกฎาคม 2026 เวลา 21:00 น.' },
  { id: 'TAR-2026-107', monthNo: 6, month: 'JUN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-5842', driverName: 'นายธัญทัต กาญจนานุรักษ์', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 4, importedAt: '26 กรกฎาคม 2026 เวลา 21:00 น.' },
  { id: 'TAR-2026-108', monthNo: 6, month: 'JUN', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-5841', driverName: 'นายนพรัตน์ วันเครือ', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 3, importedAt: '26 กรกฎาคม 2026 เวลา 21:00 น.' },

  // --- JUL 2026 (Imported July 15, 2026) ---
  // Checking Alarms
  { id: 'TAR-2026-109', monthNo: 7, month: 'JUL', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4136', driverName: 'นายสุรเดช สุขสวัสดิ์', alarmType: 'Checking alarm', event: 'ไม่ได้รูดบัตร', totalAlarm: 3, importedAt: '15 กรกฎาคม 2569 เวลา 16:24 น.' },
  { id: 'TAR-2026-110', monthNo: 7, month: 'JUL', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4329', driverName: 'นายพิชัย รักดี', alarmType: 'Checking alarm', event: 'MDVR ไม่พร้อมใช้งาน', totalAlarm: 2, importedAt: '15 กรกฎาคม 2569 เวลา 16:24 น.' },
  { id: 'TAR-2026-111', monthNo: 7, month: 'JUL', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4420', driverName: 'นายอนุชา ศรีทอง', alarmType: 'Checking alarm', event: 'สัญญาณ GPS ขาดหายต่อเนื่อง', totalAlarm: 4, importedAt: '15 กรกฎาคม 2569 เวลา 16:24 น.' },
  { id: 'TAR-2026-112', monthNo: 7, month: 'JUL', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4331', driverName: 'นายสมชาย วงศ์สวัสดิ์', alarmType: 'Checking alarm', event: 'กล้องไม่พร้อมใช้งาน', totalAlarm: 2, importedAt: '15 กรกฎาคม 2569 เวลา 16:24 น.' },
  { id: 'TAR-2026-113', monthNo: 7, month: 'JUL', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4350', driverName: 'นายวิชาญ ใจตรง', alarmType: 'Checking alarm', event: 'สวิตซ์ปิดกล้อง', totalAlarm: 1, importedAt: '15 กรกฎาคม 2569 เวลา 16:24 น.' },

  // Abnormal Alarms
  { id: 'TAR-2026-114', monthNo: 7, month: 'JUL', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4136', driverName: 'นายสุรเดช สุขสวัสดิ์', alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด', totalAlarm: 8, importedAt: '15 กรกฎาคม 2569 เวลา 16:24 น.' },
  { id: 'TAR-2026-115', monthNo: 7, month: 'JUL', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4329', driverName: 'นายพิชัย รักดี', alarmType: 'Abnormal alarm', event: 'จอดรถติดเครื่องนานกว่าที่กำหนด', totalAlarm: 6, importedAt: '15 กรกฎาคม 2569 เวลา 16:24 น.' },
  { id: 'TAR-2026-116', monthNo: 7, month: 'JUL', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4503', driverName: 'นายณัฐวุฒิ แจ่มใส', alarmType: 'Abnormal alarm', event: 'รถออกนอกเส้นทางที่กำหนด', totalAlarm: 3, importedAt: '15 กรกฎาคม 2569 เวลา 16:24 น.' },

  // Safety Alarms
  { id: 'TAR-2026-117', monthNo: 7, month: 'JUL', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4136', driverName: 'นายสุรเดช สุขสวัสดิ์', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดกึ่งพ่วง', totalAlarm: 4, importedAt: '15 กรกฎาคม 2569 เวลา 16:24 น.' },
  { id: 'TAR-2026-118', monthNo: 7, month: 'JUL', year: 2026, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-4420', driverName: 'นายอนุชา ศรีทอง', alarmType: 'Safety alarm', event: 'ขับรถต่อเนื่องเกิน 4 ชั่วโมง', totalAlarm: 2, importedAt: '15 กรกฎาคม 2569 เวลา 16:24 น.' },
  { id: 'TAR-2026-119', monthNo: 7, month: 'JUL', year: 2026, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-4331', driverName: 'นายสมชาย วงศ์สวัสดิ์', alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดสิบล้อ', totalAlarm: 2, importedAt: '15 กรกฎาคม 2569 เวลา 16:24 น.' },
];

