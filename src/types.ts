export type IncidentCategory = 
  | 'เครื่องจักรหนีบ/ดึง' 
  | 'ตกจากที่สูง' 
  | 'สัมผัสสารเคมี/ของร้อน' 
  | 'ไฟฟ้าช็อต/ลัดวงจร' 
  | 'ลื่น ไถล สะดุด' 
  | 'ยกของหนัก/ยึดเอี้ยว' 
  | 'วัตถุตกใส่/กระแทก' 
  | 'อื่นๆ';

export type InjurySeverity = 'LTI' | 'NLTI'; // LTI = ถึงขั้นหยุดงาน, NLTI = ไม่หยุดงาน

export type StatusType = 'ดำเนินการเสร็จสิ้น' | 'กำลังดำเนินการ' | 'รอดำเนินการ' | 'เกินกำหนด';

export type RiskLevel = 'ต่ำ' | 'ปานกลาง' | 'สูง' | 'สูงมาก';

export type ComplianceStatus = 'สอดคล้อง' | 'ไม่สอดคล้อง' | 'อยู่ระหว่างปรับปรุง';

export type WorkPermitType = 
  | 'งานที่เกิดความร้อนหรือประกายไฟ (Hot Work)' 
  | 'งานในที่อับอากาศ (Confined Space)' 
  | 'งานบนที่สูง (Working at Height)' 
  | 'งานเกี่ยวกับไฟฟ้าแรงสูง (Electrical Work)' 
  | 'งานเกี่ยวกับสารเคมีอันตราย (Chemical Work)'
  | 'งานขุดเจาะหรือรื้อถอน (Excavation/Demolition)';

export interface AccidentRecord {
  id: string;
  date: string; // YYYY-MM-DD
  month: string; // YYYY-MM
  department: string;
  fleet?: string; // ฟลีท e.g. สุราษฎร์ธานี, สระบุรี, สงขลา, บุรีรัมย์
  location: string;
  province?: string; // จังหวัดที่เกิดอุบัติเหตุ
  driverName?: string; // ชื่อ-นามสกุล พขร.
  vehiclePlate?: string; // ทะเบียนรถ (หัว/หาง)
  contactGroup?: string; // กลุ่มสัญญา / Contact Group
  timeOfDay?: string; // เวลาเกิดเหตุ (HH:MM)
  timePeriod?: string; // ช่วงเวลา e.g. 06:00-11:59, 12:00-17:59, 18:00-23:59
  hotSpot?: string; // จุดเสี่ยง / พิกัด GPS
  incidentType: IncidentCategory | string;
  severity: InjurySeverity; // LTI / NLTI
  lostDays: number;
  damageCost?: number; // ความเสียหาย (บาท)
  fuelLeakLiters?: number; // น้ำมันรั่วไหล (ลิตร)
  transportStatus?: string; // สถานะการขนส่ง e.g. ระหว่างการขนส่งขาไป (รถหนัก)
  faultStatus?: 'ฝ่ายถูก' | 'ฝ่ายผิด' | 'ประมาทร่วม'; // ประเด็นความผิดของผู้ขนส่ง
  mainCause?: string; // สาเหตุหลัก e.g. ขับรถไม่มีสมาธิ, ขับรถด้วยความประมาท, สภาพรถไม่พร้อมใช้งาน
  description: string;
  cause: string;
  correctiveAction: string;
  responsiblePerson: string;
  status: StatusType;
  reportFileName?: string; // ชื่อไฟล์รายงานการสอบสวนอุบัติเหตุ
  reportFileData?: string; // ข้อมูลไฟล์ Base64 / Data URL
}

export interface NearMissRecord {
  id: string;
  date: string;
  month: string;
  department: string;
  location: string;
  hazardType: string;
  description: string;
  riskLevel: RiskLevel;
  reportedBy: string;
  correctiveAction: string;
  status: StatusType;
  beforeImage?: string; // Data URL or Image URL
  afterImage?: string;  // Data URL or Image URL
}

export interface RiskAssessment {
  id: string;
  activity: string;
  department: string;
  hazard: string;
  riskBefore: RiskLevel;
  controlMeasure: string;
  riskAfter: RiskLevel;
  assessor: string;
  reviewDate: string;
  status: StatusType;
}

export type LegalCategory = 
  | 'กระทรวงคมนาคม'
  | 'กระทรวงแรงงาน'
  | 'กระทรวงอุตสาหกรรม'
  | 'กระทรวงพลังงาน'
  | 'กระทรวงสาธารณสุข'
  | 'กระทรวงทรัพยากรธรรมชาติและสิ่งแวดล้อม'
  | 'กระทรวงมหาดไทย';

export interface LegalCompliance {
  id: string;
  category: LegalCategory;
  lawTitle: string;
  requirement: string;
  status: ComplianceStatus;
  gapDetails?: string;
  actionPlan: string;
  responsible: string;
  dueDate: string;
}

export interface SafetyInspection {
  id: string;
  date: string;
  month: string;
  area: string;
  inspector: string;
  category: string;
  totalCheck: number;
  passCheck: number;
  scorePercentage: number;
  findingDetails: string;
  status: StatusType;
}

export interface WorkPermit {
  id: string;
  permitNo: string;
  permitType: WorkPermitType;
  location: string;
  department: string;
  contractorOrApplicant: string;
  startDate: string;
  endDate: string;
  status: 'อนุมัติ/กำลังทำงาน' | 'รออนุมัติ' | 'ปิดใบงานสำเร็จ' | 'ยกเลิก/ไม่อนุมัติ';
  approver: string;
}

export interface SafetyKPI {
  month: string; // YYYY-MM
  monthName: string;
  safeManHours: number;
  targetLTI: number;
  actualLTI: number;
  targetNLTI: number;
  actualNLTI: number;
  nearMissReported: number;
  inspectionScoreAvg: number;
  trainingHoursActual: number;
  trainingHoursTarget: number;
  legalCompliancePercent: number;
}

export type TrainingCategory = 
  | 'กฎหมายบังคับ' 
  | 'ทักษะความปลอดภัย' 
  | 'ปฐมนิเทศพนักงานใหม่' 
  | 'อบรมผู้รับเหมา' 
  | 'เฉพาะทาง/เครื่องจักร';

export interface Trainee {
  id: string;
  employeeId: string;
  name: string;
  department: string;
  position?: string;
  passed: boolean;
  score?: number;
  notes?: string;
}

export interface SafetyTrainingRecord {
  id: string;
  courseName: string;
  category: TrainingCategory;
  trainingDate: string; // YYYY-MM-DD
  durationHours: number;
  trainer: string; // วิทยากร/สถาบัน
  location: string;
  department: string;
  targetParticipants: number;
  actualParticipants: number;
  passPercentage: number;
  status: 'เสร็จสิ้น' | 'กำลังดำเนินการ' | 'ตามแผน (Upcoming)' | 'ยกเลิก';
  notes?: string;
  trainees?: Trainee[];
}

export type NewsCategory = 
  | 'แจ้งเตือนความปลอดภัย (Safety Alert)' 
  | 'กฎหมาย/ระเบียบใหม่ (SHE Laws)' 
  | 'สาระน่ารู้ SHE (Safety Tips)' 
  | 'ข่าวสารและกิจกรรม (SHE News & Event)' 
  | 'ประกาศนโยบาย (SHE Policy)';

export type NewsPriority = 'ด่วนมาก (Urgent)' | 'สำคัญ (Important)' | 'ทั่วไป (Normal)';

export interface SafetyNewsArticle {
  id: string;
  publishDate: string; // YYYY-MM-DD
  title: string;
  category: NewsCategory;
  priority: NewsPriority;
  author: string;
  summary: string;
  content: string;
  imageUrl?: string;
  attachmentUrl?: string;
  views?: number;
  isPinned?: boolean;
}

export type SafetyPlanCategory = 
  | 'การฝึกอบรม (Training Plan)'
  | 'การตรวจประเมิน (Inspection Audit Plan)'
  | 'การปฏิบัติตามกฎหมาย (Legal Compliance Plan)'
  | 'การประเมินและควบคุมความเสี่ยง (Risk Control Plan)'
  | 'การควบคุมงานเสี่ยงสูง (Work Permit Plan)'
  | 'การรณรงค์และกิจกรรม SHE (Campaign & Activity)';

export type SafetyPlanStatus = 'เสร็จสิ้น' | 'กำลังดำเนินการ' | 'ตามแผน' | 'ล่าช้า' | 'ยกเลิก';

export interface SafetyPlanItem {
  id: string;
  title: string;
  category: SafetyPlanCategory;
  relatedModule: string;
  targetMonths: number[]; // 1 = Jan, 2 = Feb, ..., 12 = Dec
  plannedStartDate: string; // YYYY-MM-DD
  plannedEndDate: string; // YYYY-MM-DD
  responsiblePerson: string;
  department: string;
  budgetPlanned: number;
  budgetActual: number;
  progressPercent: number; // 0 - 100
  status: SafetyPlanStatus;
  kpiTargetMetric?: string;
  notes?: string;
}

export interface InspectionChecklistCategory {
  id: string;
  category: string;
  items: string[];
}

export interface IvmsAlarmRecord {
  id: string;
  eventId?: string;
  eventDate?: string;
  no: number;
  monthNo: number;
  month: string;
  year: number;
  contractGroup: 'COD-CLEAN/FUEL-SOUTH' | 'STO/COD-AVIA-SOUTH' | string;
  alarmType: 'Abnormal alarm' | 'Checking alarm' | 'Safety alarm' | 'Fatigue' | 'Attention off road' | 'Field of view exception' | 'FATIGUE ไม่พร้อมใช้งาน' | string;
  event: string;
  totalAlarm: number;
  plate?: string;
  driverName?: string;
  totalMileageKm?: number;
  importedAt?: string;
}

export interface VehicleFleetItem {
  plate: string;
  type: string;
  contractGroup: string;
  driverName: string;
  totalAlarms: number;
  totalMileageKm: number;
  lastInspectionDate: string;
  status: 'พร้อมใช้งาน' | 'เข้าศูนย์ซ่อม' | 'เฝ้าระวัง';
}

export interface AlarmLocationItem {
  locationName: string;
  lat: number;
  lng: number;
  occurrences: number;
  speedKmH?: number;
}

export interface AlarmLocationHotspot {
  id: string;
  plate: string;
  driverName?: string;
  contractGroup: string;
  event: string;
  locationName: string;
  lat: number;
  lng: number;
  occurrences: number;
  lastOccurred?: string;
  riskLevel: 'HIGH' | 'MEDIUM' | 'LOW';
}

export interface TruckAlarmRecord {
  id: string;
  eventId?: string;
  eventDate?: string;
  no?: number;
  monthNo: number; // 1 - 12
  month: string; // JAN, FEB, MAR, APR, MAY, JUN, JUL, AUG, SEP, OCT, NOV, DEC
  year: number; // 2025, 2026
  contractGroup: string; // 'COD-CLEAN/FUEL-SOUTH' | 'STO/COD-AVIA-SOUTH'
  plate: string; // ทะเบียนรถ e.g. 'นศ.70-4136'
  driverName?: string;
  alarmType: 'Safety alarm' | 'Checking alarm' | 'Abnormal alarm' | string;
  event: string;
  totalAlarm: number;
  importedAt?: string; // Date & time string e.g. '24 กรกฎาคม 2026 เวลา 14:30 น.'
  lat?: number;
  lng?: number;
  locationName?: string;
  frequentLocations?: AlarmLocationItem[];
}

export interface InvestigationReport {
  id: string;
  reportNo: string; // e.g. INV-2026-001
  investigationDate: string; // YYYY-MM-DD
  incidentDate: string; // YYYY-MM-DD
  contractGroup: string; // COD-CLEAN/FUEL-SOUTH or STO/COD-AVIA-SOUTH
  plate: string; // ทะเบียนรถ
  driverName: string; // ชื่อพนักงานขับรถ
  driverLicenseNo?: string; // ใบขับขี่
  event: string; // Event e.g. ความเร็วเกินกำหนด
  alarmType: string; // Safety alarm / Checking alarm / Abnormal alarm
  totalAlarmCount: number; // จำนวนครั้งสะสม
  rankInEvent?: number; // อันดับ Top 5 (1 - 5)
  locationOrRoute: string; // เส้นทาง/พิกัด
  
  // Section 2: Findings & Telematics evidence
  telematicsEvidence: string; // หลักฐานจากกล้อง MDVR / GPS
  environmentalFactors: string; // สภาพถนน สภาพอากาศ ช่วงเวลา
  
  // Section 3: Root Cause Analysis (5 Whys & Human Factors)
  rootCauseHuman: string; // สาเหตุทางด้านบุคคล/พฤติกรรม
  rootCausePhysical: string; // สาเหตุทางกายภาพ/อุปกรณ์
  rootCauseManagement: string; // สาเหตุทางระบบการจัดการ
  
  // Section 4: Corrective & Preventive Actions
  immediateAction: string; // การแก้ไขทันที
  longTermAction: string; // มาตรการป้องกันระยะยาว
  disciplinaryAction: string; // การลงโทษตามระเบียบ
  responsiblePerson: string; // ผู้รับผิดชอบ
  targetDate: string; // กำหนดเสร็จ
  
  // Section 5: Conclusion & Signatures
  status: 'เสร็จสมบูรณ์' | 'อยู่ระหว่างดำเนินการ' | 'เฝ้าระวังกรณีพิเศษ' | 'รายงานสอบสวนแล้ว' | 'ทำรายงานเสร็จแล้ว';
  investigatorName: string; // ชื่อผู้สอบสวน
  sheOfficerName: string; // เจ้าหน้าที่ จป.วิชาชีพ
  transportManagerName: string; // ผู้จัดการฝ่ายขนส่ง
  notes?: string;
}

export interface TruckShipmentRecord {
  id: string;
  shipmentNo: string;
  date: string; // YYYY-MM-DD
  month: string; // YYYY-MM or JAN, FEB...
  year: number;
  monthNo: number;
  contractGroup: string;
  plate: string;
  trailerPlate?: string;
  driverName: string;
  origin: string;
  destination: string;
  productType?: string;
  tripCount: number;
  distanceKm?: number;
  fuelUsedLiters?: number;
  status: 'เสร็จสิ้น' | 'กำลังขนส่ง' | 'รอดำเนินการ' | 'ยกเลิก';
  importedAt?: string;
  notes?: string;
}

export interface ImportLogEntry {
  id: string;
  timestamp: string; // ISO date-time or formatted string
  systemName?: 'IVMS' | 'FATIGUE' | 'FLEET' | 'SYSTEM' | string;
  moduleName: string; // e.g. "สถิติ IVMS รายคัน/รายทะเบียน", "เหตุการณ์ดิบ IVMS Alarms", " fleet List"
  fileName?: string;
  recordCount: number;
  addedCount?: number;
  updatedCount?: number;
  duplicateCount?: number;
  importedBy?: string;
  status: 'SUCCESS' | 'WARNING' | 'FAILED' | 'SYSTEM' | string;
  details?: string;
}





