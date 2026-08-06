import {
  AccidentRecord,
  NearMissRecord,
  RiskAssessment,
  LegalCompliance,
  SafetyInspection,
  WorkPermit,
  SafetyKPI,
  SafetyTrainingRecord,
  SafetyNewsArticle,
  SafetyPlanItem,
  InspectionChecklistCategory,
  IvmsAlarmRecord,
  TruckAlarmRecord,
  TruckShipmentRecord,
  ImportLogEntry,
} from '../types';
import { RAW_IVMS_DATA, INITIAL_VEHICLE_FLEET, VehicleFleetItem, INITIAL_TRUCK_ALARM_RECORDS } from '../data/ivmsData';
import { inferMissingDriverNamesPass } from './alarmUtils';


export const INITIAL_CHECKLIST_ITEMS: InspectionChecklistCategory[] = [
  {
    id: 'chk-cat-1',
    category: '1. หมวดความปลอดภัยด้านอาคาร ทางเดิน และสภาพแวดล้อม (Building & Environment)',
    items: [
      '1.1 ทางเดิน สัญจรปราศจากสิ่งกีดขวาง ไม่มีคราบน้ำมัน/น้ำหยดลื่นบนพื้น',
      '1.2 พื้นผิวทำความสะอาดเรียบร้อย ไม่ชำรุด หรือเป็นแอ่งเสี่ยงสะดุดล้ม',
      '1.3 แสงสว่างเพียงพอต่อการทำงาน และป้ายเตือนความปลอดภัยชัดเจน',
      '1.4 การจัดเก็บสิ่งของเป็นระเบียบตามหลัก 5ส (สะสาง สะดวก สะอาด สุขลักษณะ สร้างนิสัย)'
    ]
  },
  {
    id: 'chk-cat-2',
    category: '2. หมวดความปลอดภัยเครื่องจักรและอุปกรณ์ไฟฟ้า (Machinery & Electrical Safety)',
    items: [
      '2.1 เครื่องจักรมีการ์ดป้องกันส่วนหมุน/ส่วนเคลื่อนไหว (Machine Guarding) สมบูรณ์',
      '2.2 ตู้ควบคุมไฟฟ้าปิดฝามิดชิด มีป้ายเตือนอันตรายไฟฟ้าแรงสูง และไม่มีสิ่งกีดขวางหน้าตู้',
      '2.3 สายไฟ สวิตช์ ปลั๊กไฟอยู่ในสภาพสมบูรณ์ ไม่แตกหัก ชำรุด หรือเปลือย',
      '2.4 มีการติดตั้งระบบสายดิน (Grounding) และอุปกรณ์ป้องกันไฟรั่ว (ELCB) ทำงานปกติ'
    ]
  },
  {
    id: 'chk-cat-3',
    category: '3. หมวดวัตถุอันตราย สารเคมี และถังบรรจุก๊าซ (Chemicals & Compressed Gas)',
    items: [
      '3.1 สารเคมีมีป้ายระบุชื่อ ชนิด และสัญลักษณ์เตือนอันตราย GHS ชัดเจน',
      '3.2 มีถาดรองรับสารเคมีหกพั่วซึม (Secondary Containment) สภาพดี',
      '3.3 มีเอกสารข้อมูลความปลอดภัยสารเคมี (SDS) ติดตั้งบริเวณใช้งานอ่านง่าย',
      '3.4 ท่อและถังก๊าซยึดตรึงมั่นคงด้วยโซ่/สายรัด ไม่เสี่ยงต่อการล้มลุก'
    ]
  },
  {
    id: 'chk-cat-4',
    category: '4. หมวดอุปกรณ์ป้องกันอันตรายส่วนบุคคล (PPE)',
    items: [
      '4.1 พนักงานสวมใส่ PPE ถูกต้องตามมาตรฐานความเสี่ยง (หมวก, แว่น, รองเท้าเซฟตี้ ฯลฯ)',
      '4.2 อุปกรณ์ PPE อยู่ในสภาพดี พร้อมใช้งาน และจัดเก็บสะอาดเป็นระเบียบ'
    ]
  },
  {
    id: 'chk-cat-5',
    category: '5. หมวดระบบอัคคีภัยและการรับมือเหตุฉุกเฉิน (Fire & Emergency Systems)',
    items: [
      '5.1 ถังดับเพลิงมีเกจวัดแรงดันอยู่ในแถบสีเขียว มีสลักล็อก และตรวจเช็คการ์ดประจำเดือน',
      '5.2 ทางออกฉุกเฉิน บันไดหนีไฟ และตู้สัญญาณแจ้งเหตุเพลิงไหม้ไม่มีสิ่งกีดขวาง',
      '5.3 ป้ายบอกทางหนีไฟและไฟส่องสว่างฉุกเฉิน (Emergency Light) สว่างปกติ',
      '5.4 กล่องปฐมพยาบาลมีเวชภัณฑ์ครบถ้วน ไม่หมดอายุ และหยิบใช้ได้สะดวก'
    ]
  },
  {
    id: 'chk-cat-6',
    category: '6. หมวดการควบคุมผู้รับเหมาและการทำงานเสี่ยงสูง (Contractor & High Risk Work)',
    items: [
      '6.1 งานเสี่ยงสูง (ความร้อน, ที่สูง, อับอากาศ) มีใบอนุญาตทำงาน (Work Permit) ครบถ้วน',
      '6.2 มีการกั้นเขตพื้นที่ทำงานเสี่ยงและติดป้ายเตือนอันตรายชัดเจน'
    ]
  },
  {
    id: 'chk-cat-7',
    category: '7. หมวดข่าวสารและการสื่อสารด้านความปลอดภัย (Safety News & Communication)',
    items: [
      '7.1 มีการจัดทำบอร์ดประชาสัมพันธ์/ติดประกาศข่าวสารความปลอดภัย (Safety News) ล่าสุด',
      '7.2 พนักงานได้รับการสื่อสารข้อมูลแจ้งเตือนอันตราย (Safety Alert) และระเบียบปฏิบัติใหม่',
      '7.3 มีการพูดคุยความปลอดภัยก่อนเริ่มงาน (Safety Talk / Talk Meeting / KYT) เป็นประจำ'
    ]
  }
];

// Mock Initial Datasets (Thai SHE Standards)
const INITIAL_ACCIDENTS: AccidentRecord[] = [
  {
    id: 'ACC-2024-001',
    date: '2024-01-09',
    month: '2024-01',
    department: 'ฟลีทสุราษฎร์ธานี',
    fleet: 'สุราษฎร์ธานี',
    contactGroup: 'STO/COD-AVIA-SOUTH',
    driverName: 'นายอถัพล โพธิ์สุวรรณ',
    vehiclePlate: 'นศ.70-5406/นศ.70-3762',
    location: 'เคียนซา / เคียนซา',
    province: 'สุราษฎร์ธานี',
    timeOfDay: '07:39',
    timePeriod: '06:00-11:59',
    hotSpot: '8.8037,99.163171',
    incidentType: 'ความผิดคู่กรณี',
    severity: 'NLTI',
    lostDays: 0,
    damageCost: 0,
    fuelLeakLiters: 0,
    faultStatus: 'ฝ่ายถูก',
    transportStatus: 'ระหว่างการขนส่งขาไป (รถหนัก)',
    description: 'เกิดอุบัติเหตุรถกระบะแบบมีรั้ว ทะเบียน ผน.8498 สุราษฎร์ธานี ขับชนท้ายรถของบริษัท ศิรินคร จำกัด ทะเบียน 70-5406 /70-3762 บนถนนสาย 44 (ฝั่งไปจังหวัดสุราษฎร์ธานี) หลักกิโลเมตรที่ 76+950 ต.เคียนซา อ.เคียนซา จ.สุราษฎร์ธานี',
    cause: 'รถคู่กรณีขับชนท้ายเนื่องจากประมาท',
    correctiveAction: 'บันทึกประวัติการเกิดอุบัติเหตุ ประสานงานบริษัทประกันภัยเรียกร้องค่าเสียหาย',
    responsiblePerson: 'เจ้าหน้าที่ความปลอดภัย ฟลีทสุราษฎร์ธานี',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'ACC-2024-002',
    date: '2024-02-09',
    month: '2024-02',
    department: 'ฟลีทสุราษฎร์ธานี',
    fleet: 'สุราษฎร์ธานี',
    contactGroup: 'STO/COD-AVIA-SOUTH',
    driverName: 'นายสายชล ไหมดำ',
    vehiclePlate: 'นศ.70-4598/นศ.70-4601',
    location: 'เขาเขน / ปลายพระยา',
    province: 'กระบี่',
    timeOfDay: '17:53',
    timePeriod: '12:00-17:59',
    hotSpot: '8.558081,98.779188',
    incidentType: 'ความผิดคู่กรณี',
    severity: 'NLTI',
    lostDays: 0,
    damageCost: 0,
    fuelLeakLiters: 10415,
    faultStatus: 'ฝ่ายถูก',
    transportStatus: 'ระหว่างการขนส่งขาไป (รถหนัก)',
    description: 'ช่วงเวลา ประมาณ 17:53 น. พขร.เดินทางถึงจุดเกิดเหตุ โดยใช้ความเร็วประมาณ 42 กม/ชม มีรถเก๋งสีเทา ทะเบียน ก-9670 ภูเก็ต วิ่งเลนสวน หลุดโค้งมาชนกับ รถบริษัท ศิรินคร ทะเบียน 70-4598 (รถเทรลเลอร์) สัญญาณน้ำมัน เจ็ท (รถหนัก)',
    cause: 'คู่กรณีหลุดโค้งวิ่งข้ามเลนมาชน',
    correctiveAction: 'ซ่อมบำรุงตัวรถ และกู้คืนน้ำมันเจ็ทที่รั่วไหล ปรับปรุงจุดตรวจถัง',
    responsiblePerson: 'เจ้าหน้าที่ความปลอดภัย ฟลีทสุราษฎร์ธานี',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'ACC-2024-003',
    date: '2024-03-08',
    month: '2024-03',
    department: 'ฟลีทสระบุรี',
    fleet: 'สระบุรี',
    contactGroup: 'STO-to NORTH/NORTHEAST',
    driverName: 'นายรุ่งนภา ราวีศรี',
    vehiclePlate: 'นศ.70-5475/นศ.70-5476',
    location: 'ดาวเรือง / เมืองสระบุรี',
    province: 'สระบุรี',
    timeOfDay: '12:41',
    timePeriod: '12:00-17:59',
    hotSpot: '14.561123,100.90293',
    incidentType: 'ความผิดคู่กรณี',
    severity: 'NLTI',
    lostDays: 0,
    damageCost: 0,
    fuelLeakLiters: 0,
    faultStatus: 'ฝ่ายถูก',
    transportStatus: 'ระหว่างการขนส่งขาไป (รถหนัก)',
    description: 'พนักงานขับรถเข้ารับน้ำมัน HSD-B7 ต้นทางคลังจ่าย PTTRM จำนวน 41,000 ลิตรเพื่อส่งปลายทาง คน.พรีเมียร์แทงก์จังหวัดขอนแก่น รับน้ำมันเสร็จ เดินทางมุ่งหน้าบริเวณดาวเรือง/เมืองสระบุรี/สระบุรี มีรถบรรทุกพ่วง ทะเบียน อย.71-8981, อย.71-8982 เฉี่ยวชน',
    cause: 'รถบรรทุกคู่กรณีเฉี่ยวชน',
    correctiveAction: 'ติดตามผลการเคลมประกันภัย และเน้นย้ำ พขร. รักษาระยะห่าง',
    responsiblePerson: 'เจ้าหน้าที่ความปลอดภัย ฟลีทสระบุรี',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'ACC-2024-004',
    date: '2024-04-12',
    month: '2024-04',
    department: 'ฟลีทสระบุรี',
    fleet: 'สระบุรี',
    contactGroup: 'STO-to NORTH/NORTHEAST',
    driverName: 'นายธนพรชัย ฉัตรพนักร',
    vehiclePlate: 'นศ.70-5585/นศ.70-5586',
    location: 'ในเมือง / บ้านไผ่',
    province: 'ขอนแก่น',
    timeOfDay: '12:32',
    timePeriod: '12:00-17:59',
    hotSpot: '16.049256,102.715085',
    incidentType: 'เฉี่ยวชน',
    severity: 'NLTI',
    lostDays: 0,
    damageCost: 0,
    fuelLeakLiters: 0,
    faultStatus: 'ฝ่ายผิด',
    mainCause: 'ขับรถไม่มีสมาธิ / ประเมินการจราจรผิดพลาด',
    transportStatus: 'ระหว่างการขนส่งขาไป (รถหนัก)',
    description: 'เกิดอุบัติเหตุเบรกขนส่งไม่อยู่ส่งผลให้พุ่งชนเข้ากับท้ายรถยนต์กระบะ (คู่กรณีหรือผู้เสียหายที่ 1) กับอีกรถบรรทุกหกล้อ (คู่กรณีหรือผู้เสียหายที่ 2) เนื่องจาก พขร.ใช้ความเร็วไม่เหมาะสม ทำการประเมินสถานการณ์ผิดพลาดจากสภาพการจราจร',
    cause: 'ขับรถไม่มีสมาธิ พขร. ใช้ความเร็วไม่เหมาะสมกับสภาพการจราจร',
    correctiveAction: 'ตักเตือน พขร., ส่งเข้าอบรม Defensive Driving และเว้นระยะห่างปลอดภัย',
    responsiblePerson: 'เจ้าหน้าที่ความปลอดภัย ฟลีทสระบุรี',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'ACC-2024-005',
    date: '2024-04-29',
    month: '2024-04',
    department: 'ฟลีทสุราษฎร์ธานี',
    fleet: 'สุราษฎร์ธานี',
    contactGroup: 'STO/COD-AVIA-SOUTH',
    driverName: 'นายวิทยา อินทร์สุวรรณ',
    vehiclePlate: 'นศ.70-3802/นศ.70-3749',
    location: 'ขุนทะเล / เมืองสุราษฎร์ธานี',
    province: 'สุราษฎร์ธานี',
    timeOfDay: '10:36',
    timePeriod: '06:00-11:59',
    hotSpot: '9.02365,99.360308',
    incidentType: 'ความผิดคู่กรณี',
    severity: 'NLTI',
    lostDays: 0,
    damageCost: 0,
    fuelLeakLiters: 0,
    faultStatus: 'ฝ่ายถูก',
    transportStatus: 'ระหว่างการขนส่งขาไป (รถหนัก)',
    description: 'เกิดอุบัติเหตุรถเฉี่ยวชน เนื่องจากมีรถจอดบริเวณไหล่ทางริมทางด้านซ้ายเป็นจำนวนมาก พนักงานขับรถชะลอความเร็วอย่างต่อเนื่อง รถคันหน้าหยุดกะทันหันเพื่อให้ผู้โดยสารลงจากรถเนื่องจากมีรถตามหลังมากระชั้นชิด พขร.ไม่สามารถเบรกได้ทัน',
    cause: 'รถคันหน้าหยุดกะทันหันในระยะกระชั้นชิด',
    correctiveAction: 'ชี้แจงสถานการณ์และรักษาระยะห่างเพื่อรองรับเบรกกะทันหัน',
    responsiblePerson: 'เจ้าหน้าที่ความปลอดภัย ฟลีทสุราษฎร์ธานี',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'ACC-2024-006',
    date: '2024-07-03',
    month: '2024-07',
    department: 'ฟลีทสุราษฎร์ธานี',
    fleet: 'สุราษฎร์ธานี',
    contactGroup: 'STO/COD-AVIA-SOUTH',
    driverName: 'นายประสิทธิ์ ประสิทธิ์เขตการ',
    vehiclePlate: 'นศ.70-3795/นศ.70-3758',
    location: 'บางสวรรค์ / พระแสง',
    province: 'สุราษฎร์ธานี',
    timeOfDay: '11:17',
    timePeriod: '06:00-11:59',
    hotSpot: '8.619694,99.001028',
    incidentType: 'ความผิดคู่กรณี',
    severity: 'NLTI',
    lostDays: 0,
    damageCost: 5000,
    fuelLeakLiters: 0,
    faultStatus: 'ฝ่ายถูก',
    transportStatus: 'ระหว่างการขนส่งขาไป (รถหนัก)',
    description: 'รถเกิดอุบัติเหตุ พขร. (ทะเบียน นศ.70-3795,นศ.70-3758/ ผลิตภัณฑ์น้ำมันอากาศยาน) เฉี่ยวชนท้ายรถจักรยานยนต์ทะเบียน คทท 615 สุราษฎร์ธานี บนทางหลวงหมายเลข 44',
    cause: 'รถจักรยานยนต์ตัดหน้ากระทันหัน',
    correctiveAction: 'จ่ายค่าชดเชยตามประกันภัยและเน้นย้ำจุดอับสายตารถบรรทุก',
    responsiblePerson: 'เจ้าหน้าที่ความปลอดภัย ฟลีทสุราษฎร์ธานี',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'ACC-2024-007',
    date: '2024-08-16',
    month: '2024-08',
    department: 'ฟลีทสระบุรี',
    fleet: 'สระบุรี',
    contactGroup: 'STO-to NORTH/NORTHEAST',
    driverName: 'นายเกณฑ์ พรมโคตร',
    vehiclePlate: 'นศ.70-5519/นศ.70-5520',
    location: 'ศรีมหาโพธิ / ศรีมหาโพธิ',
    province: 'ปราจีนบุรี',
    timeOfDay: '07:59',
    timePeriod: '06:00-11:59',
    hotSpot: '13.879391,101.56322',
    incidentType: 'เฉี่ยวชน',
    severity: 'NLTI',
    lostDays: 0,
    damageCost: 0,
    fuelLeakLiters: 0,
    faultStatus: 'ฝ่ายผิด',
    mainCause: 'ขับรถใช้ความเร็วไม่เหมาะสม',
    transportStatus: 'ระหว่างการขนส่งขาไป (รถหนัก)',
    description: 'ระหว่างการขนส่งขาไป (รถหนัก) เกิดอุบัติเหตุรถเบรกไม่อยู่เฉี่ยวชนท้ายรถบรรทุกพ่วง ทะเบียน ชบ.70-5444, ชบ.70-5445',
    cause: 'ขับรถใช้ความเร็วไม่เหมาะสม ไม่ทิ้งระยะห่างให้เบรกทัน',
    correctiveAction: 'ตัดคะแนนความประพฤติ พขร. อบรมการควบคุมความเร็วและระยะเบรก',
    responsiblePerson: 'เจ้าหน้าที่ความปลอดภัย ฟลีทสระบุรี',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'ACC-2024-008',
    date: '2024-08-27',
    month: '2024-08',
    department: 'ฟลีทสงขลา',
    fleet: 'สงขลา',
    contactGroup: 'COD-CLEAN/FUEL-SOUTH',
    driverName: 'นายภิรมย์ ยุทธวงค์',
    vehiclePlate: 'นศ.70-5383',
    location: 'สทิงหม้อ / สิงหนคร',
    province: 'สงขลา',
    timeOfDay: '16:43',
    timePeriod: '12:00-17:59',
    hotSpot: '7.208916,100.556771',
    incidentType: 'เฉี่ยวชน',
    severity: 'NLTI',
    lostDays: 0,
    damageCost: 10000,
    fuelLeakLiters: 0,
    faultStatus: 'ประมาทร่วม',
    mainCause: 'ขับรถด้วยความประมาท',
    transportStatus: 'ระหว่างการขนส่งขาไป (รถหนัก)',
    description: 'รถยนต์คู่กรณีมีการเบรกอย่างต่อเนื่อง โดยสังเกตจากไฟท้าย พขร.กดแตรให้สัญญาณเสียง เพื่อเตือนคู่กรณี พขร.เบี่ยงขวาไม่พ้น ชนท้ายรถคู่กรณี กระจกแตกฝากระโปรงท้ายยุบ',
    cause: 'ขับรถด้วยความประมาท เบี่ยงหลบกระชั้นชิด',
    correctiveAction: 'จัดทำรายงานอุบัติเหตุ ซ่อมแซมยานพาหนะ และปรับปรุงการคาดการณ์อันตราย',
    responsiblePerson: 'เจ้าหน้าที่ความปลอดภัย ฟลีทสงขลา',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'ACC-2024-009',
    date: '2024-11-02',
    month: '2024-11',
    department: 'ฟลีทสระบุรี',
    fleet: 'สระบุรี',
    contactGroup: 'STO-to NORTH/NORTHEAST',
    driverName: 'นายอาทิตย์ ทองเทพ',
    vehiclePlate: 'นศ.70-5432/นศ.70-5433',
    location: 'หนองหว้า / บัวลาย',
    province: 'นครราชสีมา',
    timeOfDay: '11:33',
    timePeriod: '06:00-11:59',
    hotSpot: '15.67513,102.575918',
    incidentType: 'ความผิดคู่กรณี',
    severity: 'NLTI',
    lostDays: 0,
    damageCost: 0,
    fuelLeakLiters: 0,
    faultStatus: 'ฝ่ายถูก',
    transportStatus: 'ระหว่างการขนส่งขาไป (รถหนัก)',
    description: 'ระหว่างขนส่ง (รถหนัก) ขาไป ต้นทางคลัง บจก.ท่อส่งปิโตรเลียมสระบุรี เพื่อไปยังปลายทาง TPN KKN เมื่อเดินทางถึงหนองหว้า อำเภอบัวลาย จังหวัดนครราชสีมา เกิดเหตุรถปิ๊กอัพ ทะเบียน 2กข 6941 กรุงเทพมหานคร ขับเปลี่ยนช่องทางจราจรกะทันหัน',
    cause: 'รถปิ๊กอัพคู่กรณีปาดหน้าเปลี่ยนช่องทางจราจร',
    correctiveAction: 'บันทึกภาพจากกล้องหน้ารถส่งประกันภัยดำเนินคดี',
    responsiblePerson: 'เจ้าหน้าที่ความปลอดภัย ฟลีทสระบุรี',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'ACC-2025-010',
    date: '2025-01-30',
    month: '2025-01',
    department: 'ฟลีทสระบุรี',
    fleet: 'สระบุรี',
    contactGroup: 'STO-to NORTH/NORTHEAST',
    driverName: 'นายชนสิษฏ์ มีลา',
    vehiclePlate: 'นศ.70-5908/นศ.70-5467',
    location: 'แก่งคอย / แก่งคอย',
    province: 'สระบุรี',
    timeOfDay: '21:59',
    timePeriod: '18:00-23:59',
    hotSpot: '14.577165,100.996308',
    incidentType: 'ไฟไหม้',
    severity: 'NLTI',
    lostDays: 0,
    damageCost: 2000000,
    fuelLeakLiters: 0,
    faultStatus: 'ฝ่ายผิด',
    mainCause: 'สภาพรถไม่พร้อมใช้งาน (ระบบเบรกติดล็อค)',
    transportStatus: 'ระหว่างการขนส่งขาไป (รถหนัก)',
    description: 'ระบบเบรกติด (ผ้าเบรกกับจานเบรกแนบชิดกันไม่คลายตัวเมื่อไม่ได้เหยียบเบรก) เพลาที่ 1 ดุมล้อตำแหน่งยางที่ 13-14 พขร.ขับมาเรื่อยๆ เกิดความร้อนสะสม ทำให้ยางระเบิดและเกิดเพลิงไหม้',
    cause: 'ระบบเบรกติดขัดสะสมความร้อนสูงจนยางระเบิดและเกิดเพลิงไหม้',
    correctiveAction: 'เพิ่มมาตรการตรวจเช็คอุณหภูมิดุมล้อ (Infrared Thermometer) ใน PM Check Sheet ทุกเที่ยววิ่ง',
    responsiblePerson: 'หัวหน้าฝ่ายซ่อมบำรุง ฟลีทสระบุรี',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'ACC-2025-011',
    date: '2025-02-20',
    month: '2025-02',
    department: 'ฟลีทสระบุรี',
    fleet: 'สระบุรี',
    contactGroup: 'STO-to NORTH/NORTHEAST',
    driverName: 'นายเสกสรร กัญญาเงิน',
    vehiclePlate: 'นศ.70-5879/นศ.70-5582',
    location: 'เมืองเก่า / เมืองขอนแก่น',
    province: 'ขอนแก่น',
    timeOfDay: '18:22',
    timePeriod: '18:00-23:59',
    hotSpot: '16.406098,102.780000',
    incidentType: 'ความผิดคู่กรณี',
    severity: 'NLTI',
    lostDays: 0,
    damageCost: 0,
    fuelLeakLiters: 0,
    faultStatus: 'ฝ่ายถูก',
    transportStatus: 'ระหว่างการขนส่งขาไป (รถหนัก)',
    description: 'ขณะเคลื่อนรถออกจากแยกสัญญาณไฟเขียว พิกัด เมืองเก่า/เมืองขอนแก่น มีรถปิ๊กอัพ หมายเลขทะเบียน ผษ 6127 ขอนแก่น ขับแซงด้านซ้ายขึ้นมาแล้วเบียดเข้ากับปลายกันชนด้านซ้ายของรถน้ำมันได้รับความเสียหาย',
    cause: 'คู่กรณีแซงซ้ายเบียดเข้าชนกันชน',
    correctiveAction: 'เจรจาประกันภัยและปรับปรุงกล้องมุมอับสายตา',
    responsiblePerson: 'เจ้าหน้าที่ความปลอดภัย ฟลีทสระบุรี',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'ACC-2025-012',
    date: '2025-03-05',
    month: '2025-03',
    department: 'ฟลีทสระบุรี',
    fleet: 'สระบุรี',
    contactGroup: 'STO-to NORTH/NORTHEAST',
    driverName: 'นายเทียน เจดีย์',
    vehiclePlate: 'นศ.70-5878/นศ.70-5445',
    location: 'คลองสองต้นนุ่น / ลาดกระบัง',
    province: 'กรุงเทพมหานคร',
    timeOfDay: '12:21',
    timePeriod: '12:00-17:59',
    hotSpot: '13.730466,100.720675',
    incidentType: 'เฉี่ยวชน',
    severity: 'NLTI',
    lostDays: 0,
    damageCost: 5000,
    fuelLeakLiters: 0,
    faultStatus: 'ฝ่ายผิด',
    mainCause: 'ขับรถด้วยความประมาท',
    transportStatus: 'ระหว่างการขนส่งขาไป (รถหนัก)',
    description: 'รถขนส่งโหลดน้ำมันจากโรงกลั่นน้ำมันไทยออยล์ วิ่งมาจากชลบุรีโดยใช้ทางหลวงหมายเลข 7 (มอเตอร์เวย์) ในทางตรงช่องซ้ายสุด เมื่อขับพ้นเกาะ มีการทาสีพื้นผิวจราจร พขร. ขับรถด้วยความประมาทเฉี่ยวชนเสา/ขอบทาง',
    cause: 'ขับรถด้วยความประมาท ขาดการสังเกตเครื่องหมายจราจรบนพื้นทาง',
    correctiveAction: 'ว่ากล่าวตักเตือน อบรมการสังเกตเส้นทางจราจรทางเข้าออกมอเตอร์เวย์',
    responsiblePerson: 'เจ้าหน้าที่ความปลอดภัย ฟลีทสระบุรี',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'ACC-2025-013',
    date: '2025-03-14',
    month: '2025-03',
    department: 'ฟลีทสระบุรี',
    fleet: 'สระบุรี',
    contactGroup: 'STO-to NORTH/NORTHEAST',
    driverName: 'นายสุบิน ยิ้มญวน',
    vehiclePlate: 'นศ.70-5845/นศ.70-5423',
    location: 'มิตรภาพ / มวกเหล็ก',
    province: 'สระบุรี',
    timeOfDay: '22:00',
    timePeriod: '18:00-23:59',
    hotSpot: '14.637666,101.150801',
    incidentType: 'ถอยชน',
    severity: 'NLTI',
    lostDays: 0,
    damageCost: 34000,
    fuelLeakLiters: 0,
    faultStatus: 'ฝ่ายผิด',
    mainCause: 'ขับรถไม่มีสมาธิ',
    transportStatus: 'ระหว่างการขนส่งขาไป (รถหนัก)',
    description: 'ขนส่งน้ำมัน HSD จุดรับต้นทางคลังสระบุรีเพื่อส่งไปยังปลายทาง คน.PTC KKN เมื่อเดินทางอยู่บนถนนมิตรภาพ/มวกเหล็ก/สระบุรี มีการจราจรแออัด รถติดหนาแน่น ระหว่างนั้น พขร. ขับรถไม่มีสมาธิ ไหลถอยชนรถคันหลัง',
    cause: 'ขาดสมาธิในการควบคุมเบรกรถช่วงจราจรติดขัด',
    correctiveAction: 'ตักเตือน พขร. และให้ใช้ระบบเบรกมือหยุดรถเมื่อจราจรติดขัดสะสม',
    responsiblePerson: 'เจ้าหน้าที่ความปลอดภัย ฟลีทสระบุรี',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'ACC-2025-014',
    date: '2025-05-09',
    month: '2025-05',
    department: 'ฟลีทสระบุรี',
    fleet: 'สระบุรี',
    contactGroup: 'STO-to NORTH/NORTHEAST',
    driverName: 'นายภูนัย รักพวง',
    vehiclePlate: 'นศ.70-5831/นศ.70-5437',
    location: 'เมืองพล / พล',
    province: 'ขอนแก่น',
    timeOfDay: '19:23',
    timePeriod: '18:00-23:59',
    hotSpot: '15.808671,102.607536',
    incidentType: 'ถอยชน',
    severity: 'NLTI',
    lostDays: 0,
    damageCost: 300000,
    fuelLeakLiters: 0,
    faultStatus: 'ฝ่ายผิด',
    mainCause: 'ขับรถไม่มีสมาธิ',
    transportStatus: 'ระหว่างการขนส่งขากลับ (รถเบา)',
    description: 'ขณะเดินทางกลับจากการขนส่งน้ำมันให้กับคลัง PTC ขอนแก่นเสร็จเรียบร้อย เมื่อถึงเมืองพล อ.พล จ.ขอนแก่น เกิดอุบัติเหตุชนท้ายรถบรรทุกวัตถุอันตราย หมายเลขทะเบียน กท. 69-6529/กท.78-4423 บ.มนต์ทรานสปอร์ต',
    cause: 'เสียสมาธิเนื่องจากความเหนื่อยล้าช่วงเดินทางกลับ',
    correctiveAction: 'กำชับเวลาพักผ่อนและติดตั้งระบบแจ้งเตือนการเหนื่อยล้า พขร. (DMS)',
    responsiblePerson: 'เจ้าหน้าที่ความปลอดภัย ฟลีทสระบุรี',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'ACC-2025-015',
    date: '2025-05-26',
    month: '2025-05',
    department: 'ฟลีทสระบุรี',
    fleet: 'สระบุรี',
    contactGroup: 'STO-to NORTH/NORTHEAST',
    driverName: 'นายทองขัน ลาสุเร',
    vehiclePlate: 'นศ.70-5905/นศ.70-5449',
    location: 'บางนา / มหาราช',
    province: 'พระนครศรีอยุธยา',
    timeOfDay: '16:32',
    timePeriod: '12:00-17:59',
    hotSpot: '14.58247,100.586433',
    incidentType: 'ความผิดคู่กรณี',
    severity: 'NLTI',
    lostDays: 0,
    damageCost: 0,
    fuelLeakLiters: 0,
    faultStatus: 'ฝ่ายถูก',
    transportStatus: 'ระหว่างการขนส่งขากลับ (รถเบา)',
    description: 'พขร.ขับรถกลับจากคลังพิษณุโลก เมื่อเดินทางมาถึงบริเวณ ตน.บางนา อ.มหาราช จ.พระนครศรีอยุธยา ได้มีรถ 6 ล้อสไลด์ หมายเลขทะเบียน 70-7243 นนทบุรี พุ่งเข้าชนท้ายรถขนส่งของศิรินครได้รับความเสียหาย',
    cause: 'รถ 6 ล้อคู่กรณีชนท้าย',
    correctiveAction: 'ประสานเคลมค่าเสียหายจากคู่กรณี',
    responsiblePerson: 'เจ้าหน้าที่ความปลอดภัย ฟลีทสระบุรี',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'ACC-2025-016',
    date: '2025-06-01',
    month: '2025-06',
    department: 'ฟลีทสระบุรี',
    fleet: 'สระบุรี',
    contactGroup: 'STO-to NORTH/NORTHEAST',
    driverName: 'นายศักดา จรัสแสงสกุล',
    vehiclePlate: 'นศ.70-5890/นศ.70-3776',
    location: 'วังน้ำเขียว / วังน้ำเขียว',
    province: 'นครราชสีมา',
    timeOfDay: '20:09',
    timePeriod: '18:00-23:59',
    hotSpot: '14.420696,101.862295',
    incidentType: 'ความผิดคู่กรณี',
    severity: 'NLTI',
    lostDays: 0,
    damageCost: 0,
    fuelLeakLiters: 0,
    faultStatus: 'ฝ่ายถูก',
    transportStatus: 'ระหว่างการขนส่งขาไป (รถหนัก)',
    description: 'ขณะขนส่งขาไป (รถหนัก) จุดรับต้นทาง PTTGC ปลายทาง PTC KKN ขนส่งน้ำมัน HSD เมื่อถึงวังน้ำเขียว จ.นครราชสีมา มีรถมอเตอร์ไซค์ย้อนศร พุ่งเข้ามาชนหน้ารถขนส่งด้านซ้ายอย่างรุนแรง',
    cause: 'จักรยานยนต์ย้อนศรขับพุ่งชน',
    correctiveAction: 'ช่วยเหลือเบื้องต้น และยื่นหลักฐานกล้องวงจรปิดให้พนักงานสอบสวน',
    responsiblePerson: 'เจ้าหน้าที่ความปลอดภัย ฟลีทสระบุรี',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'ACC-2025-017',
    date: '2025-06-09',
    month: '2025-06',
    department: 'ฟลีทสระบุรี',
    fleet: 'สระบุรี',
    contactGroup: 'STO-to NORTH/NORTHEAST',
    driverName: 'นายสมยศ ฟักเสือ',
    vehiclePlate: 'นศ.70-5819/นศ.70-5531',
    location: 'คำน้ำแซบ / วารินชำราบ',
    province: 'อุบลราชธานี',
    timeOfDay: '14:41',
    timePeriod: '12:00-17:59',
    hotSpot: '15.191478,104.817155',
    incidentType: 'ถอยชน',
    severity: 'NLTI',
    lostDays: 0,
    damageCost: 2000,
    fuelLeakLiters: 0,
    faultStatus: 'ฝ่ายผิด',
    mainCause: 'ขับรถด้วยความประมาท',
    transportStatus: 'ระหว่างการขนส่งขาไป (รถหนัก)',
    description: 'ถอยหลังรถในพื้นที่จุดจอด คำน้ำแซบ อ.วารินชำราบ จ.อุบลราชธานี ซึ่งเป็นจุดจอดรอเข้าคลังอุบลราชธานี โดยมีเพื่อน พขร. คอยโบกสัญญาณ แต่ประเมินระยะถอยพลาด เฉี่ยวชน',
    cause: 'ประเมินมุมถอยรถผิดพลาด',
    correctiveAction: 'ให้ พขร. ลงมาเดินดูรอบรถ (GOAL - Get Out And Look) ก่อนถอยทุกครั้ง',
    responsiblePerson: 'เจ้าหน้าที่ความปลอดภัย ฟลีทสระบุรี',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'ACC-2025-018',
    date: '2025-07-19',
    month: '2025-07',
    department: 'ฟลีทสุราษฎร์ธานี',
    fleet: 'สุราษฎร์ธานี',
    contactGroup: 'COD-CLEAN/FUEL-SOUTH',
    driverName: 'นายสุรศักดิ์ ผลทรัพย์',
    vehiclePlate: 'นศ.70-4421',
    location: 'เคียนซา / เคียนซา',
    province: 'สุราษฎร์ธานี',
    timeOfDay: '11:03',
    timePeriod: '06:00-11:59',
    hotSpot: '8.814191,99.168813',
    incidentType: 'พลิกคว่ำ',
    severity: 'LTI',
    lostDays: 14,
    damageCost: 150000,
    fuelLeakLiters: 46,
    faultStatus: 'ฝ่ายผิด',
    mainCause: 'สภาพร่างกายไม่พร้อมปฏิบัติงาน (ชักเกร็ง/หมดสติ)',
    transportStatus: 'ระหว่างการขนส่งขาไป (รถหนัก)',
    description: 'เกิดอุบัติเหตุรถขนส่ง ทะเบียน นศ.70-4421 พลิกคว่ำตกข้างทาง ทางตรงเส้นเคียนซา คลิปกล้องในรถพบ พขร. มีลักษณะอาการชักเกร็ง ทำให้เสียการควบคุมรถ มีน้ำมันรั่วไหล 46 ลิตร',
    cause: 'ปัญหาสุขภาพฉุกเฉินของ พขร. (ชักเกร็งระหว่างขับขี่)',
    correctiveAction: 'ส่ง พขร. ตรวจสุขภาพอย่างละเอียด ระงับการขับขี่รถขนส่งวัตถุอันตราย และล้างคราบน้ำมันรั่วไหล',
    responsiblePerson: 'เจ้าหน้าที่ความปลอดภัย ฟลีทสุราษฎร์ธานี',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'ACC-2025-019',
    date: '2025-07-31',
    month: '2025-07',
    department: 'ฟลีทสงขลา',
    fleet: 'สงขลา',
    contactGroup: 'COD-CLEAN/FUEL-SOUTH',
    driverName: 'นายจิรวัฒ พุธทรง',
    vehiclePlate: 'นศ.70-5943',
    location: 'บ้านพรุ / หาดใหญ่',
    province: 'สงขลา',
    timeOfDay: '11:17',
    timePeriod: '06:00-11:59',
    hotSpot: '6.974658,100.479515',
    incidentType: 'ความผิดคู่กรณี',
    severity: 'NLTI',
    lostDays: 0,
    damageCost: 15000,
    fuelLeakLiters: 0,
    faultStatus: 'ฝ่ายถูก',
    transportStatus: 'ระหว่างการขนส่งขาไป (รถหนัก)',
    description: 'จอดรอสัญญาณไฟสี่แยกไฟแดงเลี้ยวขวาช่องทางที่ 2 รถคู่กรณีช่องทางที่ 3 เลี้ยวตัดเบียดชน',
    cause: 'คู่กรณีเลี้ยวตัดเลนเข้ามาชน',
    correctiveAction: 'ซ่อมแซมสีตัวรถและเรียกประกันภัยคู่กรณี',
    responsiblePerson: 'เจ้าหน้าที่ความปลอดภัย ฟลีทสงขลา',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'ACC-2025-020',
    date: '2025-08-01',
    month: '2025-08',
    department: 'ฟลีทสงขลา',
    fleet: 'สงขลา',
    contactGroup: 'COD-CLEAN/FUEL-SOUTH',
    driverName: 'นายธวัชชัย อินทร์จันทร์',
    vehiclePlate: 'นศ.70-5931',
    location: 'น้ำน้อย / หาดใหญ่',
    province: 'สงขลา',
    timeOfDay: '10:12',
    timePeriod: '06:00-11:59',
    hotSpot: '7.106448,100.525848',
    incidentType: 'ความผิดคู่กรณี',
    severity: 'NLTI',
    lostDays: 0,
    damageCost: 10000,
    fuelLeakLiters: 0,
    faultStatus: 'ฝ่ายถูก',
    transportStatus: 'ระหว่างการขนส่งขาไป (รถหนัก)',
    description: 'เวลาประมาณ 10.12 น. เกิดเหตุรถซาเล้งเบี่ยงรถเข้าเลนขวาสุดกระทันหัน เฉี่ยวชนกับรถสิบล้อ นศ.70-5931 ด้านซ้าย',
    cause: 'รถซาเล้งเปลี่ยนเลนกะทันหัน',
    correctiveAction: 'ช่วยเหลือผู้บาดเจ็บเบื้องต้น บันทึกข้อมูลประกันภัย',
    responsiblePerson: 'เจ้าหน้าที่ความปลอดภัย ฟลีทสงขลา',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'ACC-2025-021',
    date: '2025-08-10',
    month: '2025-08',
    department: 'ฟลีทสระบุรี',
    fleet: 'สระบุรี',
    contactGroup: 'STO-to NORTH/NORTHEAST',
    driverName: 'นายภากร บัวระพา',
    vehiclePlate: 'นศ.70-5871/นศ.70-5578',
    location: 'หนองไผ่แก้ว / บ้านบึง',
    province: 'ชลบุรี',
    timeOfDay: '10:02',
    timePeriod: '06:00-11:59',
    hotSpot: '13.229527,101.228559',
    incidentType: 'เฉี่ยวชน',
    severity: 'NLTI',
    lostDays: 0,
    damageCost: 26707,
    fuelLeakLiters: 0,
    faultStatus: 'ฝ่ายผิด',
    mainCause: 'ขับรถด้วยความประมาท',
    transportStatus: 'ระหว่างการขนส่งขาไป (รถหนัก)',
    description: 'ระหว่างขนส่งขาไป (รถหนัก) ต้นทางโรงกลั่นไทยออยล์ เมื่อถึง ต.หนองไผ่แก้ว อ.บ้านบึง เกิดอุบัติเหตุชนท้ายรถบรรทุกน้ำมัน ชบ.72-1124 (บริษัท พรพัฒนา ซีแอล จำกัด)',
    cause: 'ขับรถประมาท ไม่เว้นระยะห่างปลอดภัย',
    correctiveAction: 'อบรมเน้นย้ำความเร็วและระยะเบรกปลอดภัย (3-Second Rule)',
    responsiblePerson: 'เจ้าหน้าที่ความปลอดภัย ฟลีทสระบุรี',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'ACC-2025-022',
    date: '2025-08-12',
    month: '2025-08',
    department: 'ฟลีทสระบุรี',
    fleet: 'สระบุรี',
    contactGroup: 'STO-to NORTH/NORTHEAST',
    driverName: 'นายรัตนชัย ชมเชย',
    vehiclePlate: 'นศ.70-5917/นศ.70-5427',
    location: 'เชียงรากน้อย / บางปะอิน',
    province: 'พระนครศรีอยุธยา',
    timeOfDay: '21:34',
    timePeriod: '18:00-23:59',
    hotSpot: '14.17292,100.617568',
    incidentType: 'ความผิดคู่กรณี',
    severity: 'NLTI',
    lostDays: 0,
    damageCost: 0,
    fuelLeakLiters: 0,
    faultStatus: 'ฝ่ายถูก',
    transportStatus: 'ระหว่างการขนส่งขาไป (รถหนัก)',
    description: 'เมื่อเดินทางถึงเชียงรากน้อย บางปะอิน มีรถเก๋งส่วนบุคคล ขฉ.1820 กทม. เปลี่ยนช่องทางเบียดชน',
    cause: 'รถเก๋งคู่กรณีเบียดแทรกเปลี่ยนช่องทาง',
    correctiveAction: 'ส่งหลักฐานกล้องหน้ารถให้ประกันภัย',
    responsiblePerson: 'เจ้าหน้าที่ความปลอดภัย ฟลีทสระบุรี',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'ACC-2025-023',
    date: '2025-10-28',
    month: '2025-10',
    department: 'ฟลีทสงขลา',
    fleet: 'สงขลา',
    contactGroup: 'COD-CLEAN/FUEL-SOUTH',
    driverName: 'นายศักดิ์สิทธิ์ จันทโฆษ',
    vehiclePlate: 'นศ.70-5590',
    location: 'พะวง / เมืองสงขลา',
    province: 'สงขลา',
    timeOfDay: '17:46',
    timePeriod: '12:00-17:59',
    hotSpot: '7.143661,100.56639',
    incidentType: 'ความผิดคู่กรณี',
    severity: 'NLTI',
    lostDays: 0,
    damageCost: 0,
    fuelLeakLiters: 0,
    faultStatus: 'ฝ่ายถูก',
    transportStatus: 'ระหว่างการขนส่งขาไป (รถหนัก)',
    description: 'เกิดเหตุรถยนต์ กร.6195 สงขลา เฉี่ยวชนท้ายรถบริษัท ศิรินคร จำกัด บริเวณเลยสี่แยกโรงพยาบาลสงขลา เบี่ยงตัวจากทางร่วมไม่พ้น',
    cause: 'คู่กรณีเบี่ยงตัวจากทางร่วมไม่พ้น',
    correctiveAction: 'ลงบันทึกประจำวันและเคลมประกัน',
    responsiblePerson: 'เจ้าหน้าที่ความปลอดภัย ฟลีทสงขลา',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'ACC-2025-024',
    date: '2025-12-13',
    month: '2025-12',
    department: 'ฟลีทสุราษฎร์ธานี',
    fleet: 'สุราษฎร์ธานี',
    contactGroup: 'COD-CLEAN/FUEL-SOUTH',
    driverName: 'นายเอกพล เรืองศักดิ์',
    vehiclePlate: 'นศ.70-5941',
    location: 'รมณีย์ / กะปง',
    province: 'พังงา',
    timeOfDay: '09:42',
    timePeriod: '06:00-11:59',
    hotSpot: '8.844091,98.489326',
    incidentType: 'ความผิดคู่กรณี',
    severity: 'NLTI',
    lostDays: 0,
    damageCost: 0,
    fuelLeakLiters: 0,
    faultStatus: 'ฝ่ายถูก',
    transportStatus: 'ระหว่างการขนส่งขาไป (รถหนัก)',
    description: 'รถจอดติดไฟแดง รถหกล้อคู่กรณี พขร.หลับใน เสียหลักพุ่งชนท้าย แรงชนทำให้รถศิรินครกระแทกรถสิบล้อคันหน้า',
    cause: 'คู่กรณีหลับในพุ่งชนท้ายสะท้อนโดมิโน่',
    correctiveAction: 'ซ่อมบำรุงหัวลากและถังน้ำมัน เรียกร้องค่าเสียเวลาจากคู่กรณี',
    responsiblePerson: 'เจ้าหน้าที่ความปลอดภัย ฟลีทสุราษฎร์ธานี',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'ACC-2025-025',
    date: '2025-12-24',
    month: '2025-12',
    department: 'ฟลีทสงขลา',
    fleet: 'สงขลา',
    contactGroup: 'COD-CLEAN/FUEL-SOUTH',
    driverName: 'นายจิรวัฒน์ พุธทรง',
    vehiclePlate: 'นศ.70-5595',
    location: 'หาดใหญ่ / หาดใหญ่',
    province: 'สงขลา',
    timeOfDay: '12:36',
    timePeriod: '12:00-17:59',
    hotSpot: '7.005791,100.460898',
    incidentType: 'ความผิดคู่กรณี',
    severity: 'NLTI',
    lostDays: 0,
    damageCost: 0,
    fuelLeakLiters: 0,
    faultStatus: 'ฝ่ายถูก',
    transportStatus: 'ระหว่างการขนส่งขาไป (รถหนัก)',
    description: 'ขณะหยุดติดไฟแดง รถคู่กรณีแซงซ้ายมาจอด เมื่อไฟเขียวเคลื่อนตัวช้าๆ คู่กรณีแซงรถจักรยานยนต์มาเฉี่ยวชนท้าย',
    cause: 'คู่กรณีแซงซ้ายกระชั้นชิด',
    correctiveAction: 'แจ้งประกันภัยและตรวจสอบระบบไฟท้าย',
    responsiblePerson: 'เจ้าหน้าที่ความปลอดภัย ฟลีทสงขลา',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'ACC-2025-026',
    date: '2025-12-27',
    month: '2025-12',
    department: 'ฟลีทสระบุรี',
    fleet: 'สระบุรี',
    contactGroup: 'STO-to NORTH/NORTHEAST',
    driverName: 'นายเสกสรร อ่อนศรี',
    vehiclePlate: 'นศ.70-5849/นศ.70-5453',
    location: 'สามเมือง / สีดา',
    province: 'นครราชสีมา',
    timeOfDay: '09:50',
    timePeriod: '06:00-11:59',
    hotSpot: '15.54813,102.547991',
    incidentType: 'ความผิดคู่กรณี',
    severity: 'NLTI',
    lostDays: 0,
    damageCost: 2998,
    fuelLeakLiters: 0,
    faultStatus: 'ฝ่ายถูก',
    transportStatus: 'ระหว่างการขนส่งขาไป (รถหนัก)',
    description: 'ขณะขับผ่านสัญญาณไฟเขียวช่องทางซ้ายความเร็ว 20 กม./ชม. มีรถเก๋ง Vios ขับแซงมาจากซ้ายไม่มีไหล่ทางแทรกชน',
    cause: 'คู่กรณีขับแซงไหล่ทางไม่มีช่องทางวิ่ง',
    correctiveAction: 'ดำเนินคดีตามกฎหมายและส่งซ่อมชุดบังโคลน',
    responsiblePerson: 'เจ้าหน้าที่ความปลอดภัย ฟลีทสระบุรี',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'ACC-2026-027',
    date: '2026-01-02',
    month: '2026-01',
    department: 'ฟลีทสระบุรี',
    fleet: 'สระบุรี',
    contactGroup: 'STO-to NORTH/NORTHEAST',
    driverName: 'นายบุญกอง บุญแสงน้อย',
    vehiclePlate: 'นศ.70-5863/นศ.70-5421',
    location: 'เมืองพล / พล',
    province: 'ขอนแก่น',
    timeOfDay: '13:42',
    timePeriod: '12:00-17:59',
    hotSpot: '15.815256,102.607713',
    incidentType: 'ความผิดคู่กรณี',
    severity: 'NLTI',
    lostDays: 0,
    damageCost: 0,
    fuelLeakLiters: 0,
    faultStatus: 'ฝ่ายถูก',
    transportStatus: 'ระหว่างการขนส่งขากลับ (รถเบา)',
    description: 'ขับรถกลับจากส่งน้ำมัน ขับผ่านไฟเขียวสี่แยก อ.เมืองพล มีรถกระบะฝ่าไฟแดงพุ่งชน',
    cause: 'รถกระบะคู่กรณีฝ่าสัญญาณไฟจราจร',
    correctiveAction: 'นำภาพกล้องหน้ารถเข้าแจ้งความและซ่อมบำรุง',
    responsiblePerson: 'เจ้าหน้าที่ความปลอดภัย ฟลีทสระบุรี',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'ACC-2026-028',
    date: '2026-01-02',
    month: '2026-01',
    department: 'ฟลีทสระบุรี',
    fleet: 'สระบุรี',
    contactGroup: 'STO-to NORTH/NORTHEAST',
    driverName: 'นายลอย จันทร์เทศน์',
    vehiclePlate: 'นศ.70-5873/นศ.70-5505',
    location: 'เทพาลัย / คง',
    province: 'นครราชสีมา',
    timeOfDay: '15:22',
    timePeriod: '12:00-17:59',
    hotSpot: '15.32905,102.4379',
    incidentType: 'ความผิดคู่กรณี',
    severity: 'NLTI',
    lostDays: 0,
    damageCost: 0,
    fuelLeakLiters: 0,
    faultStatus: 'ฝ่ายถูก',
    transportStatus: 'ระหว่างการขนส่งขากลับ (รถเบา)',
    description: 'ขับรถกลับตามทางหลวงหมายเลข 2 ถนนมิตรภาพ มีรถยนต์คู่กรณีตัดหน้ากระทันหันทำให้เกิดการเฉี่ยวชน',
    cause: 'รถยนต์คู่กรณีตัดหน้ากระทันหัน',
    correctiveAction: 'ประสานงานประกันภัยเรียกร้องค่าเสียหาย',
    responsiblePerson: 'เจ้าหน้าที่ความปลอดภัย ฟลีทสระบุรี',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'ACC-2026-029',
    date: '2026-01-02',
    month: '2026-01',
    department: 'ฟลีทสุราษฎร์ธานี',
    fleet: 'สุราษฎร์ธานี',
    contactGroup: 'COD-CLEAN/FUEL-SOUTH',
    driverName: 'นายสุพจน์ ศรีชา',
    vehiclePlate: 'นศ.70-5593',
    location: 'บางนอน / เมืองระนอง',
    province: 'ระนอง',
    timeOfDay: '15:59',
    timePeriod: '12:00-17:59',
    hotSpot: '7.143661,100.56639',
    incidentType: 'ความผิดคู่กรณี',
    severity: 'NLTI',
    lostDays: 0,
    damageCost: 0,
    fuelLeakLiters: 0,
    faultStatus: 'ฝ่ายถูก',
    transportStatus: 'ระหว่างการขนส่งขาไป (รถหนัก)',
    description: 'ระหว่างขนส่งขาไป (รถหนัก) ต้นทางไออาร์พีซี ชุมพร มีรถคู่กรณีเฉี่ยวชนบริเวณ ต.บางนอน อ.เมือง จ.ระนอง',
    cause: 'คู่กรณีเฉี่ยวชนขณะสัญจร',
    correctiveAction: 'แจ้งประกันภัยเข้าตรวจสอบที่เกิดเหตุ',
    responsiblePerson: 'เจ้าหน้าที่ความปลอดภัย ฟลีทสุราษฎร์ธานี',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'ACC-2026-030',
    date: '2026-01-30',
    month: '2026-01',
    department: 'ฟลีทสุราษฎร์ธานี',
    fleet: 'สุราษฎร์ธานี',
    contactGroup: 'COD-CLEAN/FUEL-SOUTH',
    driverName: 'นายปัญญา รักมาก',
    vehiclePlate: 'นศ.70-5403',
    location: 'แม่น้ำ / เกาะสมุย',
    province: 'สุราษฎร์ธานี',
    timeOfDay: '16:52',
    timePeriod: '12:00-17:59',
    hotSpot: '9.565228,100.01181',
    incidentType: 'ความผิดคู่กรณี',
    severity: 'NLTI',
    lostDays: 0,
    damageCost: 0,
    fuelLeakLiters: 0,
    faultStatus: 'ฝ่ายถูก',
    transportStatus: 'ระหว่างการขนส่งขาไป (รถหนัก)',
    description: 'ขนส่งน้ำมันจากคลังสุราษฎร์ธานี ไปส่งลูกค้าพงษ์พรการปิโตรเลียม บนเกาะสมุย มีรถคู่กรณีเฉี่ยวชน',
    cause: 'คู่กรณีเฉี่ยวชนเนื่องจากทางแคบในเกาะสมุย',
    correctiveAction: 'ประเมินเส้นทางจุดเสี่ยงบนเกาะสมุย',
    responsiblePerson: 'เจ้าหน้าที่ความปลอดภัย ฟลีทสุราษฎร์ธานี',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'ACC-2026-031',
    date: '2026-02-26',
    month: '2026-02',
    department: 'ฟลีทสุราษฎร์ธานี',
    fleet: 'สุราษฎร์ธานี',
    contactGroup: 'COD-CLEAN/FUEL-SOUTH',
    driverName: 'นายไพโรจน์ คงเนียม',
    vehiclePlate: 'นศ.70-5591',
    location: 'รัษฎา / เมืองภูเก็ต',
    province: 'ภูเก็ต',
    timeOfDay: '12:36',
    timePeriod: '12:00-17:59',
    hotSpot: '7.908031,98.367876',
    incidentType: 'เฉี่ยวชน',
    severity: 'NLTI',
    lostDays: 0,
    damageCost: 10000,
    fuelLeakLiters: 0,
    faultStatus: 'ฝ่ายผิด',
    mainCause: 'ขับรถด้วยความประมาท (เบรกไม่ทันทางลงอุโมงค์)',
    transportStatus: 'ระหว่างการขนส่งขาไป (รถหนัก)',
    description: 'ขับรถเข้าอุโมงค์สามกอง ทางลอดแยกโลตัสสามกอง ซึ่งเป็นเนินลาดต่ำ รถเบรกไม่อยู่ไหลชนท้ายรถกระบะส่งน้ำแข็ง บพ 847 พิษณุโลก แล้วชนไถลไปโดนรถเก๋ง Mazda และ BMW รวม 3 คัน',
    cause: 'ขับรถด้วยความประมาท ไม่ชะลอความเร็วล่วงหน้าก่อนลงทางลอดอุโมงค์',
    correctiveAction: 'อบรมเทคนิคการขับรถลงทางลาดชันอุโมงค์ (Engine Brake Usage)',
    responsiblePerson: 'เจ้าหน้าที่ความปลอดภัย ฟลีทสุราษฎร์ธานี',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'ACC-2026-032',
    date: '2026-03-04',
    month: '2026-03',
    department: 'ฟลีทสุราษฎร์ธานี',
    fleet: 'สุราษฎร์ธานี',
    contactGroup: 'COD-CLEAN/FUEL-SOUTH',
    driverName: 'นายอิสระพงค์ หลานสัน',
    vehiclePlate: 'นศ.70-5601/นศ.70-5500',
    location: 'พ่วงพรมคร / เคียนซา',
    province: 'สุราษฎร์ธานี',
    timeOfDay: '22:18',
    timePeriod: '18:00-23:59',
    hotSpot: '8.708358,99.14881',
    incidentType: 'เสียหลัก ตกไหล่ทาง',
    severity: 'NLTI',
    lostDays: 0,
    damageCost: 300000,
    fuelLeakLiters: 20,
    faultStatus: 'ฝ่ายผิด',
    mainCause: 'หลับใน',
    transportStatus: 'ระหว่างการขนส่งขาไป (รถหนัก)',
    description: 'ช่วงเวลา 22:18 น. พขร.มีอาการง่วงนอน/หลับใน ทำให้รถเสียหลักตกไหล่ทาง มีน้ำมันรั่วไหลประมาณ 20 ลิตร',
    cause: 'หลับในเนื่องจากการพักผ่อนไม่เพียงพอ',
    correctiveAction: 'พักงาน พขร. 15 วัน, เข้ารับการตรวจการนอนหลับ (Sleep Test) และซ่อมบำรุงรถ',
    responsiblePerson: 'เจ้าหน้าที่ความปลอดภัย ฟลีทสุราษฎร์ธานี',
    status: 'กำลังดำเนินการ',
  },
  {
    id: 'ACC-2026-033',
    date: '2026-03-24',
    month: '2026-03',
    department: 'ฟลีทสระบุรี',
    fleet: 'สระบุรี',
    contactGroup: 'STO-to NORTH/NORTHEAST',
    driverName: 'นายสมหมาย แดงสันเทียะ',
    vehiclePlate: 'นศ.70-5889/นศ.70-3774',
    location: 'ไพศาล / ประโคนชัย',
    province: 'บุรีรัมย์',
    timeOfDay: '07:31',
    timePeriod: '06:00-11:59',
    hotSpot: '14.62244,103.18324',
    incidentType: 'ความผิดคู่กรณี',
    severity: 'NLTI',
    lostDays: 0,
    damageCost: 5000,
    fuelLeakLiters: 0,
    faultStatus: 'ฝ่ายถูก',
    transportStatus: 'ระหว่างการขนส่งขาไป (รถหนัก)',
    description: 'ขณะระหว่างขนส่งขาไป (รถหนัก) ใบกำกับเลขที่ 2213713876 เมื่อถึงประโคนชัย จ.บุรีรัมย์ มีรถคู่กรณีเฉี่ยวชน',
    cause: 'คู่กรณีเบียดเฉี่ยวชนข้างรถ',
    correctiveAction: 'เรียกประกันภัยซ่อมบังโคลนรถ',
    responsiblePerson: 'เจ้าหน้าที่ความปลอดภัย ฟลีทสระบุรี',
    status: 'ดำเนินการเสร็จสิ้น',
    reportFileName: 'รายงานสอบสวนอุบัติเหตุ_ACC-2026-033.pdf',
  },
  {
    id: 'ACC-2026-034',
    date: '2026-03-29',
    month: '2026-03',
    department: 'ฟลีทสุราษฎร์ธานี',
    fleet: 'สุราษฎร์ธานี',
    contactGroup: 'STO/COD-AVIA-SOUTH',
    driverName: 'นายสมชัย โปซิว',
    vehiclePlate: 'นศ.70-5835/นศ.70-3768',
    location: 'บางสวรรค์ / พระแสง',
    province: 'สุราษฎร์ธานี',
    timeOfDay: '09:30',
    timePeriod: '06:00-11:59',
    hotSpot: '8.58878,98.94354',
    incidentType: 'ความผิดคู่กรณี',
    severity: 'NLTI',
    lostDays: 0,
    damageCost: 12000,
    fuelLeakLiters: 0,
    faultStatus: 'ฝ่ายถูก',
    transportStatus: 'ระหว่างการขนส่งขาไป (รถหนัก)',
    description: 'ขนส่งน้ำมันขาไป มีรถคู่กรณีเลี้ยวตัดหน้าชนมุมกันชนขวาที่ ต.บางสวรรค์ อ.พระแสง',
    cause: 'คู่กรณีเลี้ยวตัดหน้ากระทันหัน',
    correctiveAction: 'ซ่อมแซมกันชนและเรียกค่าทดแทนจากประกันภัย',
    responsiblePerson: 'เจ้าหน้าที่ความปลอดภัย ฟลีทสุราษฎร์ธานี',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'ACC-2026-035',
    date: '2026-03-30',
    month: '2026-03',
    department: 'ฟลีทสุราษฎร์ธานี',
    fleet: 'สุราษฎร์ธานี',
    contactGroup: 'STO/COD-AVIA-SOUTH',
    driverName: 'นายกานพล อปุมา',
    vehiclePlate: 'นศ.70-5843/นศ.70-3756',
    location: 'ไม้ขาว / ถลาง',
    province: 'ภูเก็ต',
    timeOfDay: '19:41',
    timePeriod: '18:00-23:59',
    hotSpot: '8.1242,98.33657',
    incidentType: 'ความผิดคู่กรณี',
    severity: 'NLTI',
    lostDays: 0,
    damageCost: 10000,
    fuelLeakLiters: 0,
    faultStatus: 'ฝ่ายถูก',
    transportStatus: 'ระหว่างการขนส่งขาไป (รถหนัก)',
    description: 'ขณะเดินทางส่งน้ำมัน จ.ภูเก็ต เกิดเหตุคู่กรณีถอยชนหน้ากระโปรงรถศิรินคร บริเวณ ต.ไม้ขาว อ.ถลาง',
    cause: 'คู่กรณีถอยหลังไม่ระวังพุ่งชนหน้ารถ',
    correctiveAction: 'เปลี่ยนกระจังหน้าใหม่ เคลมประกันภัย',
    responsiblePerson: 'เจ้าหน้าที่ความปลอดภัย ฟลีทสุราษฎร์ธานี',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'ACC-2026-036',
    date: '2026-04-30',
    month: '2026-04',
    department: 'ฟลีทสุราษฎร์ธานี',
    fleet: 'สุราษฎร์ธานี',
    contactGroup: 'STO/COD-AVIA-SOUTH',
    driverName: 'นายไพรวัลัณฑ์ ชูแก้ว',
    vehiclePlate: 'นศ.70-5824/นศ.70-5537',
    location: 'เกาะสมุย / สมุย',
    province: 'สุราษฎร์ธานี',
    timeOfDay: '17:51',
    timePeriod: '12:00-17:59',
    hotSpot: '9.5366,99.93474',
    incidentType: 'เฉี่ยวชน',
    severity: 'NLTI',
    lostDays: 0,
    damageCost: 0,
    fuelLeakLiters: 0,
    faultStatus: 'ฝ่ายผิด',
    mainCause: 'ขับรถด้วยความประมาท',
    transportStatus: 'ระหว่างการขนส่งขาไป (รถหนัก)',
    description: 'เวลา 17.51 น. ขนส่งน้ำมันอากาศยาน ไปยังเกาะสมุย พขร. ขับรถด้วยความประมาทเฉี่ยวชนเสาป้ายบนเกาะ',
    cause: 'ประมาทขณะเลี้ยวในพื้นที่แคบของเกาะสมุย',
    correctiveAction: 'ตักเตือน พขร. และทำแผนที่จุดเสี่ยงทางแคบเกาะสมุย',
    responsiblePerson: 'เจ้าหน้าที่ความปลอดภัย ฟลีทสุราษฎร์ธานี',
    status: 'กำลังดำเนินการ',
  },
];

const INITIAL_NEARMISS: NearMissRecord[] = [
  // 2024 Near Misses
  {
    id: 'NM-2024-001',
    date: '2024-03-12',
    month: '2024-03',
    department: 'แผนกขนส่ง',
    location: 'ลานจอดรถแท็งก์สระบุรี',
    hazardType: 'สายดักสายดิน (Grounding Clip) หลุดหลวม',
    description: 'ขณะเตรียมถ่ายเทน้ำมันดีเซล สายกราวด์ชำรุดเกือบเกิดไฟฟ้าสถิต',
    riskLevel: 'สูง',
    reportedBy: 'นายสมเกียรติ ขยันยิ่ง',
    correctiveAction: 'เปลี่ยนหัวหนีบสายดินใหม่ทันทีและจัดทำ Checklist ตรวจสอบก่อนจ่ายน้ำมัน',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'NM-2024-002',
    date: '2024-07-22',
    month: '2024-07',
    department: 'แผนกขนส่ง',
    location: 'เส้นทางขนส่ง สงขลา-หาดใหญ่',
    hazardType: 'ยางรถตัวลากเริ่มมีรอยแตกลายงา',
    description: 'คนขับตรวจพบรอยแตกลึกที่แก้มยางตัวลาก ก่อนออกเดินทางไกล',
    riskLevel: 'ปานกลาง',
    reportedBy: 'นายวิเชียร สุขสันต์',
    correctiveAction: 'เปลี่ยนยางใหม่ทันที และสั่งตรวจสภาพยางรถทุกคันทุกวันจันทร์',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'NM-2024-003',
    date: '2024-11-05',
    month: '2024-11',
    department: 'คลังสินค้า',
    location: 'คลังสุราษฎร์ธานี',
    hazardType: 'น็อตยึดวาล์วปล่อยน้ำมันคลายตัว',
    description: 'พนักงานสังเกตเห็นละอองน้ำมันซึมบริเวณข้อต่อวาล์วหลัก',
    riskLevel: 'สูง',
    reportedBy: 'นายประเสริฐ ปลอดภัย',
    correctiveAction: 'ขันอัดประเก็นใหม่และทดสอบแรงดันดันวาล์ว (Pressure Test)',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  // 2025 Near Misses
  {
    id: 'NM-2025-001',
    date: '2025-02-18',
    month: '2025-02',
    department: 'แผนกขนส่ง',
    location: 'จุดลงน้ำมัน สถานีบริการสระบุรี',
    hazardType: 'ฝาครอบท่อรับน้ำมันเปิดทิ้งไว้',
    description: 'ผู้ช่วยคนขับเกือบสะดุดฝาท่อรับน้ำมันใต้ดินขณะเดินลากสายส่ง',
    riskLevel: 'ต่ำ',
    reportedBy: 'นายธนกร มุ่งมั่น',
    correctiveAction: 'ติดตั้งป้ายเตือนระวังสะดุด และกำหนดขั้นตอนต้องปิดฝาทันทีเมื่อไม่ใช้งาน',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'NM-2025-002',
    date: '2025-06-14',
    month: '2025-06',
    department: 'ฝ่ายซ่อมบำรุง',
    location: 'โรงซ่อมบำรุงรถขนส่ง สงขลา',
    hazardType: 'แม่แรงยกหัวรถลากมีน้ำมันไฮดรอลิกซึม',
    description: 'ขณะยกหัวเก๋งรถบรรทุกเพื่อตรวจเช็คเครื่องยนต์ แม่แรงมีอาการคืนตัวช้า',
    riskLevel: 'สูงมาก',
    reportedBy: 'นายอนุรักษ์ ช่างกล',
    correctiveAction: 'ติดป้ายห้ามใช้ (Out of Service) และส่งซ่อมกระบอกไฮดรอลิกใหม่',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'NM-2025-003',
    date: '2025-09-28',
    month: '2025-09',
    department: 'แผนกขนส่ง',
    location: 'จุดพักรถ สุราษฎร์ธานี',
    hazardType: 'สัญญาณไฟถอยหลังรถพ่วงไม่ติด',
    description: 'พนักงานขับรถพบว่าไฟถอยและเสียงสัญญาณเตือนถอยหลังไม่ทำงานขณะถอยเข้าซอง',
    riskLevel: 'ปานกลาง',
    reportedBy: 'นายประสิทธิ์ ขับดี',
    correctiveAction: 'เปลี่ยนหลอดไฟและรีเลย์สัญญาณถอยหลังใหม่ทันที',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  // 2026 Near Misses
  {
    id: 'NM-2026-001',
    date: '2026-01-05',
    month: '2026-01',
    department: 'ฝ่ายผลิต',
    location: 'ทางเดินหลักอาคาร A',
    hazardType: 'น้ำมันรั่วไหลบนพื้นทางเดิน',
    description: 'พนักงานเดินเกือบสไลด์ล้มเนื่องจากมีคราบน้ำมันไฮดรอลิกหยดจากรถโฟล์คลิฟท์',
    riskLevel: 'สูง',
    reportedBy: 'นายปราโมทย์ จิตใจดี',
    correctiveAction: 'ทำความสะอาดคราบน้ำมันทันที นำรถโฟล์คลิฟท์ไปซ่อมซีลรั่ว',
    status: 'ดำเนินการเสร็จสิ้น',
    beforeImage: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=500&auto=format&fit=crop&q=80',
    afterImage: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?w=500&auto=format&fit=crop&q=80',
  },
  {
    id: 'NM-2026-002',
    date: '2026-02-14',
    month: '2026-02',
    department: 'ฝ่ายซ่อมบำรุง',
    location: 'ตู้ควบคุมไฟฟ้า Main MDB',
    hazardType: 'ฝาตู้ไฟไม่ได้ปิดล็อคและมีสายไฟปลอกเปลือย',
    description: 'ช่างไฟฟ้าเกือบเอามือไปสัมผัสบัสบาร์ไฟฟ้าแรงต่ำที่ไม่ได้ปิดฝาครอบฉนวน',
    riskLevel: 'สูงมาก',
    reportedBy: 'นายชัยยุทธ มั่นคง',
    correctiveAction: 'ติดตั้งแผ่นอะคริลิคใสครอบบัสบาร์และติดแม่กุญแจล็อคตู้ไฟ',
    status: 'ดำเนินการเสร็จสิ้น',
    beforeImage: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=500&auto=format&fit=crop&q=80',
    afterImage: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=500&auto=format&fit=crop&q=80',
  },
  {
    id: 'NM-2026-003',
    date: '2026-03-10',
    month: '2026-03',
    department: 'คลังสินค้า',
    location: 'โซนเก็บวัตถุดิบไวไฟ',
    hazardType: 'ถังสารเคมีวางขวางถังดับเพลิง',
    description: 'ถังตัวทำละลายวางบดบังจุดติดตั้งถังดับเพลิง CO2 อาจทำให้ใช้ไม่ทันเวลาหากเกิดเพลิงไหม้',
    riskLevel: 'ปานกลาง',
    reportedBy: 'นางสาวศิริพร ปลอดภัย',
    correctiveAction: 'ย้ายถังสารเคมีออกและตีเส้นเหลือง-ดำ กำหนดพื้นที่ห้ามวางสิ่งของหน้าถังดับเพลิง',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'NM-2026-004',
    date: '2026-05-04',
    month: '2026-05',
    department: 'วิศวกรรม',
    location: 'สะพานเครนยกของ 5 ตัน',
    hazardType: 'สลิงเครนมีรอยสีกระแทกและสลักสแน็ปล็อคชำรุด',
    description: 'ตะขอเครนไม่มี Safety Latch ป้องกันตะขอกระเด็นหลุดขณะยกพาเลท',
    riskLevel: 'สูง',
    reportedBy: 'นายอนุรักษ์ ทำดี',
    correctiveAction: 'เปลี่ยนสแน็ปล็อคตะขอเครนใหม่ทั้งหมด 4 ชุด',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'NM-2026-005',
    date: '2026-06-25',
    month: '2026-06',
    department: 'ฝ่ายผลิต',
    location: 'โซนบรรจุภัณฑ์',
    hazardType: 'กล่องสินค้าเกือบหล่นทับ',
    description: 'ซ้อนกล่องสูงเกิน 3 เมตรโดยไม่มีสายรัดคุม กล่องบนสุดเอียงลงมา',
    riskLevel: 'ปานกลาง',
    reportedBy: 'นายวิชัย ปลอดภัย',
    correctiveAction: 'ปรับจำกัดความสูงไม่เกิน 2 เมตร และพันพลาสติกยึดพาเลท',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'NM-2026-006',
    date: '2026-07-15',
    month: '2026-07',
    department: 'ฝ่ายซ่อมบำรุง',
    location: 'อาคารบำบัดน้ำเสีย',
    hazardType: 'กลิ่นก๊าซไข่เน่า (H2S) โชยแรงขึ้น',
    description: 'พนักงานก้าวลงไปกึ่งกลางบ่อเกือบหมดสติเนื่องจากไม่ได้ตรวจวัดก๊าซล่วงหน้า',
    riskLevel: 'สูงมาก',
    reportedBy: 'นายมานพ ช่างกล',
    correctiveAction: 'สั่งหยุดงานทันที นำเครื่องวัดก๊าซสี่ชนิดมาทดสอบและเป่าพัดลมระบายอากาศ',
    status: 'กำลังดำเนินการ',
  },
];

const INITIAL_RISKS: RiskAssessment[] = [
  {
    id: 'RA-001',
    activity: 'การทำงานในสถานที่อับอากาศ (Confined Space Cleaning)',
    department: 'ฝ่ายซ่อมบำรุง',
    hazard: 'ก๊าซพิษสะสม / ขาดออกซิเจน / เพลิงไหม้จากสารระเหย',
    riskBefore: 'สูงมาก',
    controlMeasure: 'ออกใบอนุญาต Work Permit, ตรวจวัดก๊าซด้วย 4-Gas Detector, มีคนเฝ้าปากทาง, เป่าพัดลมระบายอากาศตลอดเวลา',
    riskAfter: 'ต่ำ',
    assessor: 'จป.วิชาชีพ สุภาพร',
    reviewDate: '2026-01-10',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'RA-002',
    activity: 'การเคลื่อนย้ายวัตถุดิบด้วยรถโฟล์คลิฟท์',
    department: 'คลังสินค้า',
    hazard: 'รถโฟล์คลิฟท์ชนคนเดินเท้า / สินค้าตกทับ / รถพลิกคว่ำ',
    riskBefore: 'สูง',
    controlMeasure: 'ตีเส้นทางเดินเท้า แยกคนกับรถ, ติดตั้งกระจกโค้งมุมอับ, กำหนดความเร็วไม่เกิน 10 กม./ชม., ตรวจสอบก่อนใช้รายวัน',
    riskAfter: 'ต่ำ',
    assessor: 'นายสมชาย ดีงาม',
    reviewDate: '2026-02-15',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'RA-003',
    activity: 'งานเชื่อมตัดโลหะด้วยความร้อน (Hot Work)',
    department: 'วิศวกรรม',
    hazard: 'สะเก็ดไฟกระเด็นใส่สารไวไฟ เกิดเพลิงไหม้โรงงาน',
    riskBefore: 'สูงมาก',
    controlMeasure: 'เคลื่อนย้ายสารไวไฟรัศมี 10 เมตร, กั้นผ้าทนไฟ (Fire Blanket), สแตนด์บายถังดับเพลิงและผู้เฝ้าระวังไฟ (Fire Watch)',
    riskAfter: 'ต่ำ',
    assessor: 'นายชัยยุทธ มั่นคง',
    reviewDate: '2026-03-01',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'RA-004',
    activity: 'การซ่อมบำรุงเปลี่ยนหลอดไฟบนโครงหลังคาโรงงาน (Height > 4m)',
    department: 'ฝ่ายซ่อมบำรุง',
    hazard: 'การตกจากที่สูง ร่างกายกระแทกพื้นรุนแรงถึงแก่ชีวิต',
    riskBefore: 'สูงมาก',
    controlMeasure: 'ใช้รถนั่งยกกระเช้า (Scissor Lift), สวม Full Body Harness เกี่ยวจุดยึด Life-line 100% Tie-off',
    riskAfter: 'ต่ำ',
    assessor: 'นายกิตติ ช่างทอง',
    reviewDate: '2026-04-12',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'RA-005',
    activity: 'การเทผสมสารเคมีกรด-ด่างเข้มข้น',
    department: 'ฝ่ายผลิต',
    hazard: 'สารเคมีไอระเหยเข้าตา สัมผัสผิวหนังกัดกร่อน',
    riskBefore: 'สูง',
    controlMeasure: 'ติดตั้งฮู้ดดูดควัน (Fume Hood), สวม Face Shield, หน้ากากไส้กรองสารเคมี, ถุงมือ nitrile ยาว และเสื้อเอี๊ยม PVC',
    riskAfter: 'ต่ำ',
    assessor: 'นางสาวนภา รักษาดี',
    reviewDate: '2026-05-20',
    status: 'ดำเนินการเสร็จสิ้น',
  },
];

const INITIAL_LEGAL: LegalCompliance[] = [
  {
    id: 'LEG-001',
    category: 'กระทรวงแรงงาน',
    lawTitle: 'พ.ร.บ. ความปลอดภัย อาชีวอนามัย และสภาพแวดล้อมในการทำงาน พ.ศ. 2554',
    requirement: 'จัดให้มีเจ้าหน้าที่ความปลอดภัยในการทำงาน (จป.) และคณะกรรมการ คปอ. พร้อมส่งรายงานประจำปี',
    status: 'สอดคล้อง',
    gapDetails: 'แต่งตั้งครบถ้วน ประชุม คปอ. รายเดือนสม่ำเสมอ',
    actionPlan: 'ยื่นรายงาน จป.วิชาชีพ และ คปอ. ตามกำหนดกรมสวัสดิการและคุ้มครองแรงงาน',
    responsible: 'จป.วิชาชีพ',
    dueDate: '2026-12-31',
  },
  {
    id: 'LEG-002',
    category: 'กระทรวงแรงงาน',
    lawTitle: 'กฎกระทรวง กำหนดมาตรฐานในการบริหาร จัดการ ด้านความปลอดภัยเกี่ยวกับไฟฟ้า พ.ศ. 2556',
    requirement: 'ตรวจสอบและรับรองระบบไฟฟ้าประจำปีโดยวิศวกรไฟฟ้าได้รับใบอนุญาต',
    status: 'สอดคล้อง',
    gapDetails: 'ผ่านการทดสอบค่าความต้านทานหลักดินและฉนวนสายไฟฟ้าแล้ว',
    actionPlan: 'จัดเก็บใบรับรองไว้ในแฟ้มเอกสารเตรียมรับการตรวจรับรอง ISO 45001',
    responsible: 'หัวหน้าฝ่ายซ่อมบำรุง',
    dueDate: '2026-11-15',
  },
  {
    id: 'LEG-003',
    category: 'กระทรวงอุตสาหกรรม',
    lawTitle: 'ประกาศกระทรวงอุตสาหกรรม เรื่อง การจัดการสิ่งปฏิกูลหรือวัสดุที่ไม่ใช้แล้ว พ.ศ. 2566',
    requirement: 'ขออนุญาตนำกากอุตสาหกรรมออกนอกโรงงานผ่านระบบ E-Fully Manifest',
    status: 'สอดคล้อง',
    gapDetails: 'มีใบ กอ.1 และรหัสผู้ขนส่งกำจัดถูกต้อง',
    actionPlan: 'บันทึกปริมาณขยะอันตรายและขยะทั่วไปลงในระบบบัญชีมลพิษ',
    responsible: 'เจ้าหน้าที่สิ่งแวดล้อม',
    dueDate: '2026-09-30',
  },
  {
    id: 'LEG-004',
    category: 'กระทรวงอุตสาหกรรม',
    lawTitle: 'พ.ร.บ. โรงงาน พ.ศ. 2535 (และฉบับแก้ไขเพิ่มเติม)',
    requirement: 'ตรวจสอบความปลอดภัยของอาคารโรงงาน เครื่องจักร และหม้อน้ำไอน้ำประจำปี',
    status: 'สอดคล้อง',
    gapDetails: 'วิศวกรทดสอบสอบทานและออกใบรับรองความปลอดภัยหม้อน้ำเรียบร้อย',
    actionPlan: 'ยื่นเอกสารการตรวจหม้อน้ำต่อกรมโรงงานอุตสาหกรรม',
    responsible: 'วิศวกรโรงงาน',
    dueDate: '2026-10-15',
  },
  {
    id: 'LEG-005',
    category: 'กระทรวงสาธารณสุข',
    lawTitle: 'กฎกระทรวง จัดให้มีการตรวจสุขภาพพนักงานที่ทำงานเกี่ยวกับปัจจัยเสี่ยง พ.ศ. 2563',
    requirement: 'ตรวจสุขภาพตามปัจจัยเสี่ยง (เสียง, สารเคมี, รังสี, ฝุ่น) ประจำปี และส่งสมุดประวัติ',
    status: 'สอดคล้อง',
    gapDetails: 'ตรวจสุขภาพพนักงานเรียบร้อยเมื่อ มี.ค. 2026',
    actionPlan: 'ติดตามพนักงานที่มีผลการตรวจผิดปกติเพื่อส่งต่อแพทย์อาชีวยึดหลักย้อนกลับ',
    responsible: 'พยาบาลประจำโรงงาน / จป.',
    dueDate: '2026-10-31',
  },
  {
    id: 'LEG-006',
    category: 'กระทรวงทรัพยากรธรรมชาติและสิ่งแวดล้อม',
    lawTitle: 'พ.ร.บ. ส่งเสริมและรักษาคุณภาพสิ่งแวดล้อมแห่งชาติ พ.ศ. 2535',
    requirement: 'ตรวจวัดคุณภาพอากาศจากปล่องระบาย คุณภาพน้ำทิ้ง และระดับเสียงบ่อบำบัดประจำปี',
    status: 'สอดคล้อง',
    gapDetails: 'ผลตรวจวัดคุณภาพน้ำทิ้งและอากาศอยู่ในเกณฑ์มาตรฐานทุกค่า',
    actionPlan: 'ส่งรายงานผลการตรวจวัดมลพิษต่อกรมควบคุมมลพิษ',
    responsible: 'เจ้าหน้าที่สิ่งแวดล้อม',
    dueDate: '2026-08-31',
  },
  {
    id: 'LEG-007',
    category: 'กระทรวงมหาดไทย',
    lawTitle: 'พ.ร.บ. ควบคุมอาคาร พ.ศ. 2522 และกฎกระทรวงการป้องกันอัคคีภัย',
    requirement: 'ตรวจสอบอาคาร ระบบดับเพลิง ป้ายทางหนีไฟ และไฟฉุกเฉินประจำปี (ผู้ตรวจสอบอาคาร)',
    status: 'สอดคล้อง',
    gapDetails: 'ผู้ตรวจสอบอาคารขึ้นทะเบียนเข้าตรวจและออกใบ ร.1 แล้ว',
    actionPlan: 'ยื่นขอใบรับรองการตรวจสอบอาคาร (ใบ ร.1) ต่อเจ้าพนักงานท้องถิ่น',
    responsible: 'ผู้จัดการฝ่ายบริหารอาคาร',
    dueDate: '2026-12-15',
  },
  {
    id: 'LEG-008',
    category: 'กระทรวงคมนาคม',
    lawTitle: 'พ.ร.บ. การขนส่งทางบก พ.ศ. 2522 (การขนส่งวัตถุอันตราย)',
    requirement: 'ตรวจสอบสภาพรถขนส่งสารเคมี กำหนดให้มีใบอนุญาตขับขี่ประเภท 4 และป้ายเตือน HAZMAT',
    status: 'อยู่ระหว่างปรับปรุง',
    gapDetails: 'รถขนส่ง 1 คันรอต่ออายุหนังสือรับรองการตรวจสอบสภาพประจำปี',
    actionPlan: 'นำรถขนส่งเข้าตรวจสภาพ ณ กรมการขนส่งทางบกภายในสัปดาห์นี้',
    responsible: 'หัวหน้าแผนกขนส่ง',
    dueDate: '2026-08-10',
  },
  {
    id: 'LEG-009',
    category: 'กระทรวงพลังงาน',
    lawTitle: 'พ.ร.บ. การส่งเสริมการอนุรักษ์พลังงาน พ.ศ. 2535 (โรงงานควบคุม)',
    requirement: 'จัดทำรายงานการส่งเสริมการอนุรักษ์พลังงานประจำปี และแต่งตั้งผู้รับผิดชอบด้านพลังงาน',
    status: 'สอดคล้อง',
    gapDetails: 'แต่งตั้งผู้รับผิดชอบด้านพลังงานและส่งรายงานพลังงานประจำปีแล้ว',
    actionPlan: 'ดำเนินการตามมาตรการอนุรักษ์พลังงานในกระบวนการผลิต',
    responsible: 'ผู้รับผิดชอบด้านพลังงาน (ผรอ.)',
    dueDate: '2026-09-15',
  },
];

const INITIAL_INSPECTIONS: SafetyInspection[] = [
  {
    id: 'INS-2026-01',
    date: '2026-01-20',
    month: '2026-01',
    area: 'โรงงานผลิตอาคาร 1',
    inspector: 'ทีม คปอ. ประจำเดือน',
    category: 'การตรวจความปลอดภัยประจำเดือน (Monthly Safety Audit)',
    totalCheck: 50,
    passCheck: 48,
    scorePercentage: 96,
    findingDetails: 'พบถังดับเพลิง 2 จุดเกจแรงดันตก ได้ดำเนินการส่งอัดฉีดใหม่เรียบร้อยแล้ว',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'INS-2026-02',
    date: '2026-02-18',
    month: '2026-02',
    area: 'คลังสินค้า และลานกระจายสินค้า',
    inspector: 'จป.วิชาชีพ และหัวหน้าคลัง',
    category: 'การตรวจความสะอาดและระเบียบ 5ส + ความปลอดภัย',
    totalCheck: 40,
    passCheck: 37,
    scorePercentage: 92.5,
    findingDetails: 'พบคราบน้ำมันหยดบริเวณลานจอดรถยก ทำความสะอาดและซ่อมบำรุงแล้ว',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'INS-2026-03',
    date: '2026-03-25',
    month: '2026-03',
    area: 'ห้องจัดเก็บสารเคมีและวัตถุไวไฟ',
    inspector: 'ทีมผู้เชี่ยวชาญสิ่งแวดล้อมและความปลอดภัย',
    category: 'การตรวจระบบป้องกันอัคคีภัยและการรั่วไหลสารเคมี',
    totalCheck: 30,
    passCheck: 29,
    scorePercentage: 96.7,
    findingDetails: 'ชุดอุปกรณ์ซับสารเคมีรั่วไหล (Spill Kit) ครบถ้วน แต่ฝุ่นเกาะ ปรับปรุงเรียบร้อย',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'INS-2026-04',
    date: '2026-04-22',
    month: '2026-04',
    area: 'โรงอาหารและอาคารสำนักงาน',
    inspector: 'ตัวแทนจป.บริหาร',
    category: 'การตรวจสุขาภิบาลและความปลอดภัยอาคาร',
    totalCheck: 35,
    passCheck: 35,
    scorePercentage: 100,
    findingDetails: 'ไม่พบข้อบกพร่อง ไฟฉุกเฉินและทางหนีไฟอยู่ในสภาพพร้อมใช้งาน 100%',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'INS-2026-05',
    date: '2026-05-19',
    month: '2026-05',
    area: 'อาคารบำบัดน้ำเสียและหม้อต้มไอน้ำ',
    inspector: 'จป.วิชาชีพ และวิศวกรอาคาร',
    category: 'การตรวจความปลอดภัยเครื่องจักรและหม้อน้ำ',
    totalCheck: 45,
    passCheck: 42,
    scorePercentage: 93.3,
    findingDetails: 'วาล์วนิรภัยทำงานดีเยี่ยม เพิ่มป้ายเตือนบริเวณส่วนหมุนเวียนของปั๊มน้ำ',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'INS-2026-06',
    date: '2026-06-23',
    month: '2026-06',
    area: 'โรงงานผลิตอาคาร 2',
    inspector: 'คณะกรรมการ คปอ.',
    category: 'การตรวจระบบป้องกันเสียงและฝุ่นละออง',
    totalCheck: 40,
    passCheck: 39,
    scorePercentage: 97.5,
    findingDetails: 'ระดับเสียงในจุดตัดพลาสติกอยู่ในเกณฑ์มาตรฐาน แต่ต้องเน้นย้ำให้ใส่ปลั๊กลดเสียง',
    status: 'ดำเนินการเสร็จสิ้น',
  },
  {
    id: 'INS-2026-07',
    date: '2026-07-16',
    month: '2026-07',
    area: 'พื้นที่ก่อสร้างขยายอาคารใหม่',
    inspector: 'จป.วิชาชีพ และผู้รับเหมา',
    category: 'การตรวจความปลอดภัยไซต์งานผู้รับเหมา (Contractor Safety Audit)',
    totalCheck: 50,
    passCheck: 45,
    scorePercentage: 90.0,
    findingDetails: 'พบคนงานผู้รับเหมาไม่ใส่หมวกนิรภัย 2 คน ได้ตักเตือนและออกใบสั่งแก้ไขแล้ว',
    status: 'กำลังดำเนินการ',
  },
];

const INITIAL_WORK_PERMITS: WorkPermit[] = [
  {
    id: 'WP-2026-001',
    permitNo: 'PTW-HOT-202607-001',
    permitType: 'งานที่เกิดความร้อนหรือประกายไฟ (Hot Work)',
    location: 'ท่อส่งก๊าซอาคาร B',
    department: 'ผู้รับเหมา บริษัท ปลอดภัยการช่าง จำกัด',
    contractorOrApplicant: 'นายวิสิทธิ์ ช่างเชื่อม',
    startDate: '2026-07-20 08:30',
    endDate: '2026-07-20 17:00',
    status: 'ปิดใบงานสำเร็จ',
    approver: 'นายกิตติ ช่างทอง (วิศวกร)',
  },
  {
    id: 'WP-2026-002',
    permitNo: 'PTW-HGT-202607-002',
    permitType: 'งานบนที่สูง (Working at Height)',
    location: 'หลังคาโรงเก็บวัตถุดิบ',
    department: 'ฝ่ายซ่อมบำรุงอาคาร',
    contractorOrApplicant: 'นายธีระ ยึดมั่น',
    startDate: '2026-07-21 09:00',
    endDate: '2026-07-21 16:30',
    status: 'ปิดใบงานสำเร็จ',
    approver: 'จป.วิชาชีพ สุภาพร',
  },
  {
    id: 'WP-2026-003',
    permitNo: 'PTW-CSF-202607-003',
    permitType: 'งานในที่อับอากาศ (Confined Space)',
    location: 'ถังล้างผสมสารเคมี T-102',
    department: 'ฝ่ายผลิต/ทำความสะอาด',
    contractorOrApplicant: 'นายสมศักดิ์ ช่างล้าง',
    startDate: '2026-07-22 08:00',
    endDate: '2026-07-22 17:00',
    status: 'อนุมัติ/กำลังทำงาน',
    approver: 'จป.วิชาชีพ สุภาพร',
  },
  {
    id: 'WP-2026-004',
    permitNo: 'PTW-ELE-202607-004',
    permitType: 'งานเกี่ยวกับไฟฟ้าแรงสูง (Electrical Work)',
    location: 'หม้อแปลงไฟฟ้าหลัก 22kV',
    department: 'ผู้รับเหมางานไฟฟ้า',
    contractorOrApplicant: 'นายสมพร ไฟฟ้าแรงสูง',
    startDate: '2026-07-23 09:00',
    endDate: '2026-07-23 12:00',
    status: 'รออนุมัติ',
    approver: 'นายชัยยุทธ มั่นคง',
  },
];

const INITIAL_KPIS: SafetyKPI[] = [
  // 2024 KPIs Summary
  {
    month: '2024-03',
    monthName: 'มี.ค. 2024',
    safeManHours: 120000,
    targetLTI: 0,
    actualLTI: 1,
    targetNLTI: 0,
    actualNLTI: 1,
    nearMissReported: 8,
    inspectionScoreAvg: 94.0,
    trainingHoursActual: 36,
    trainingHoursTarget: 40,
    legalCompliancePercent: 96,
  },
  {
    month: '2024-07',
    monthName: 'ก.ค. 2024',
    safeManHours: 122000,
    targetLTI: 0,
    actualLTI: 1,
    targetNLTI: 0,
    actualNLTI: 1,
    nearMissReported: 10,
    inspectionScoreAvg: 95.0,
    trainingHoursActual: 40,
    trainingHoursTarget: 40,
    legalCompliancePercent: 98,
  },
  {
    month: '2024-11',
    monthName: 'พ.ย. 2024',
    safeManHours: 125000,
    targetLTI: 0,
    actualLTI: 1,
    targetNLTI: 0,
    actualNLTI: 0,
    nearMissReported: 12,
    inspectionScoreAvg: 93.5,
    trainingHoursActual: 44,
    trainingHoursTarget: 40,
    legalCompliancePercent: 97,
  },
  // 2025 KPIs Summary
  {
    month: '2025-02',
    monthName: 'ก.พ. 2025',
    safeManHours: 119000,
    targetLTI: 0,
    actualLTI: 1,
    targetNLTI: 0,
    actualNLTI: 1,
    nearMissReported: 14,
    inspectionScoreAvg: 96.0,
    trainingHoursActual: 42,
    trainingHoursTarget: 40,
    legalCompliancePercent: 100,
  },
  {
    month: '2025-06',
    monthName: 'มิ.ย. 2025',
    safeManHours: 126000,
    targetLTI: 0,
    actualLTI: 0,
    targetNLTI: 0,
    actualNLTI: 1,
    nearMissReported: 15,
    inspectionScoreAvg: 95.5,
    trainingHoursActual: 48,
    trainingHoursTarget: 40,
    legalCompliancePercent: 99,
  },
  {
    month: '2025-10',
    monthName: 'ต.ค. 2025',
    safeManHours: 128000,
    targetLTI: 0,
    actualLTI: 1,
    targetNLTI: 0,
    actualNLTI: 1,
    nearMissReported: 17,
    inspectionScoreAvg: 94.8,
    trainingHoursActual: 50,
    trainingHoursTarget: 40,
    legalCompliancePercent: 100,
  },
  // 2026 KPIs
  {
    month: '2026-01',
    monthName: 'ม.ค. 2026',
    safeManHours: 125000,
    targetLTI: 0,
    actualLTI: 1,
    targetNLTI: 0,
    actualNLTI: 0,
    nearMissReported: 12,
    inspectionScoreAvg: 96,
    trainingHoursActual: 48,
    trainingHoursTarget: 40,
    legalCompliancePercent: 100,
  },
  {
    month: '2026-02',
    monthName: 'ก.พ. 2026',
    safeManHours: 118000,
    targetLTI: 0,
    actualLTI: 0,
    targetNLTI: 0,
    actualNLTI: 1,
    nearMissReported: 15,
    inspectionScoreAvg: 92.5,
    trainingHoursActual: 42,
    trainingHoursTarget: 40,
    legalCompliancePercent: 100,
  },
  {
    month: '2026-03',
    monthName: 'มี.ค. 2026',
    safeManHours: 130000,
    targetLTI: 0,
    actualLTI: 1,
    targetNLTI: 0,
    actualNLTI: 0,
    nearMissReported: 18,
    inspectionScoreAvg: 96.7,
    trainingHoursActual: 60,
    trainingHoursTarget: 50,
    legalCompliancePercent: 100,
  },
  {
    month: '2026-04',
    monthName: 'เม.ย. 2026',
    safeManHours: 110000,
    targetLTI: 0,
    actualLTI: 0,
    targetNLTI: 0,
    actualNLTI: 0,
    nearMissReported: 14,
    inspectionScoreAvg: 100,
    trainingHoursActual: 30,
    trainingHoursTarget: 30,
    legalCompliancePercent: 100,
  },
  {
    month: '2026-05',
    monthName: 'พ.ค. 2026',
    safeManHours: 128000,
    targetLTI: 0,
    actualLTI: 0,
    targetNLTI: 0,
    actualNLTI: 1,
    nearMissReported: 16,
    inspectionScoreAvg: 93.3,
    trainingHoursActual: 45,
    trainingHoursTarget: 40,
    legalCompliancePercent: 98,
  },
  {
    month: '2026-06',
    monthName: 'มิ.ย. 2026',
    safeManHours: 122000,
    targetLTI: 0,
    actualLTI: 0,
    targetNLTI: 0,
    actualNLTI: 1,
    nearMissReported: 20,
    inspectionScoreAvg: 97.5,
    trainingHoursActual: 52,
    trainingHoursTarget: 40,
    legalCompliancePercent: 98,
  },
  {
    month: '2026-07',
    monthName: 'ก.ค. 2026',
    safeManHours: 127000,
    targetLTI: 0,
    actualLTI: 0,
    targetNLTI: 0,
    actualNLTI: 1,
    nearMissReported: 19,
    inspectionScoreAvg: 90.0,
    trainingHoursActual: 38,
    trainingHoursTarget: 40,
    legalCompliancePercent: 95,
  },
];

// In-Memory Cache for fast synchronous reads & zero latency
const memoryStorageCache = new Map<string, any>();

// IndexedDB Engine for high-capacity offline storage (No 5MB LocalStorage Quota Limit)
const IDB_NAME = 'SHE_COMPLIANCE_STORAGE_V2';
const IDB_STORE_NAME = 'she_app_records';

function openSHEDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB unavailable in current context'));
      return;
    }
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE_NAME)) {
        db.createObjectStore(IDB_STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveToIndexedDB<T>(key: string, value: T): Promise<void> {
  try {
    const db = await openSHEDatabase();
    const tx = db.transaction(IDB_STORE_NAME, 'readwrite');
    const store = tx.objectStore(IDB_STORE_NAME);
    store.put(value, `SHE_COMPLIANCE_${key}`);
    await new Promise((res, rej) => {
      tx.oncomplete = res;
      tx.onerror = rej;
    });
  } catch (err) {
    console.warn(`[SHEStorage] IndexedDB save notice for ${key}:`, err);
  }
}

async function loadFromIndexedDB<T>(key: string): Promise<T | null> {
  try {
    const db = await openSHEDatabase();
    const tx = db.transaction(IDB_STORE_NAME, 'readonly');
    const store = tx.objectStore(IDB_STORE_NAME);
    const req = store.get(`SHE_COMPLIANCE_${key}`);
    return new Promise((resolve) => {
      req.onsuccess = () => {
        resolve(req.result !== undefined ? req.result : null);
      };
      req.onerror = () => resolve(null);
    });
  } catch (err) {
    console.warn(`[SHEStorage] IndexedDB load notice for ${key}:`, err);
    return null;
  }
}

// Helper to get or init LocalStorage with Memory & IndexedDB Fallback
function getStored<T>(key: string, initial: T): T {
  // 1. Check in-memory cache first
  if (memoryStorageCache.has(key)) {
    return memoryStorageCache.get(key);
  }

  // 2. Check localStorage
  try {
    const item = localStorage.getItem(`SHE_COMPLIANCE_${key}`);
    if (item) {
      const parsed = JSON.parse(item);
      memoryStorageCache.set(key, parsed);
      return parsed;
    }
  } catch (e) {
    console.error('[SHEStorage] Failed to read localStorage:', e);
  }

  // 3. Fallback to initial default
  memoryStorageCache.set(key, initial);
  return initial;
}

let syncDebounceTimer: any = null;

function triggerBackgroundGoogleSync() {
  if (typeof window === 'undefined') return;
  
  if (syncDebounceTimer) {
    clearTimeout(syncDebounceTimer);
  }

  syncDebounceTimer = setTimeout(async () => {
    try {
      const autoSync = localStorage.getItem('SHE_GOOGLE_AUTO_SYNC') === 'true';
      const spreadsheetId = localStorage.getItem('SHE_GOOGLE_SPREADSHEET_ID');
      
      if (!autoSync || !spreadsheetId) return;

      const { getCachedAccessToken } = await import('../lib/googleAuth');
      const { syncAllSHEDataToGoogleSheet } = await import('../lib/googleSheets');
      
      const accessToken = getCachedAccessToken();
      if (accessToken) {
        await syncAllSHEDataToGoogleSheet(accessToken, spreadsheetId);
        console.log('Auto-synced data to Google Sheet successfully');
      }
    } catch (err) {
      console.warn('Background Google Sheet auto-sync notice:', err);
    }
  }, 1500);
}

function setStored<T>(key: string, value: T): void {
  // 1. Always update memory cache immediately for zero-latency UI updates
  memoryStorageCache.set(key, value);

  // 2. Broadcast custom event so parent App and all active views update state instantly
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('she_storage_updated', {
      detail: { key, value }
    }));
  }

  // 3. Try saving to LocalStorage (best effort)
  try {
    localStorage.setItem(`SHE_COMPLIANCE_${key}`, JSON.stringify(value));
  } catch (e) {
    console.warn(`[SHEStorage] LocalStorage quota exceeded for ${key}. Data will be safely stored in IndexedDB:`, e);
  }

  // 4. Always save to IndexedDB asynchronously (Unlimited Quota Storage)
  saveToIndexedDB(key, value);

  // 5. Trigger Google Sheet sync if enabled
  triggerBackgroundGoogleSync();
}

const INITIAL_TRAININGS: SafetyTrainingRecord[] = [
  {
    id: 'TRN-2026-001',
    courseName: 'การปฐมพยาบาลเบื้องต้นและการช่วยชีวิตขั้นพื้นฐาน (CPR & AED)',
    category: 'ทักษะความปลอดภัย',
    trainingDate: '2026-01-20',
    durationHours: 6,
    trainer: 'ศูนย์ฝึกอบรมกู้ภัยและอาชีวอนามัย',
    location: 'ห้องประชุมใหญ่ ชั้น 3 อาคารสำนักงาน',
    department: 'ตัวแทนทุกแผนก (Safety Champions)',
    targetParticipants: 30,
    actualParticipants: 28,
    passPercentage: 100,
    status: 'เสร็จสิ้น',
    notes: 'ผ่านการทดสอบภาคปฏิบัติทุกคน ได้รับใบรับรองบัตร CPR',
    trainees: [
      { id: 'TR-01', employeeId: 'EMP-012', name: 'นายสมชาย ใจดี', department: 'ฝ่ายผลิต', position: 'หัวหน้าทีมผลิต', passed: true, score: 95 },
      { id: 'TR-02', employeeId: 'EMP-045', name: 'นางสาวกานดา รักษ์ดี', department: 'ฝ่ายบุคคล (HR)', position: 'เจ้าหน้าที่ HR', passed: true, score: 100 },
      { id: 'TR-03', employeeId: 'EMP-088', name: 'นายวิชัย มั่นคง', department: 'ฝ่ายซ่อมบำรุง', position: 'ช่างเทคนิค', passed: true, score: 90 },
      { id: 'TR-04', employeeId: 'EMP-102', name: 'นายณรงค์ สายชล', department: 'คลังสินค้า', position: 'พนักงานคลังสินค้า', passed: true, score: 88 },
      { id: 'TR-05', employeeId: 'EMP-115', name: 'นางสาวสุมิตรา วงศ์สว่าง', department: 'ฝ่ายประกันคุณภาพ (QA)', position: 'วิศวกร QA', passed: true, score: 92 },
    ],
  },
  {
    id: 'TRN-2026-002',
    courseName: 'การดับเพลิงขั้นต้นและการซ้อมอพยพหนีไฟประจำปี 2569',
    category: 'กฎหมายบังคับ',
    trainingDate: '2026-02-15',
    durationHours: 7,
    trainer: 'สถานีดับเพลิงและบรรเทาสาธารณภัยท้องถิ่น',
    location: 'ลานอเนกประสงค์ และอาคารโรงงาน 1-2',
    department: 'พนักงานทุกคนทุกแผนก',
    targetParticipants: 150,
    actualParticipants: 145,
    passPercentage: 98,
    status: 'เสร็จสิ้น',
    notes: 'ซ้อมอพยพหนีไฟจริงตามกฎหมายกระทรวงแรงงาน',
    trainees: [
      { id: 'TR-06', employeeId: 'EMP-001', name: 'นายอนุชา เจริญสุข', department: 'บริหารงานกลาง', position: 'ผจก.โรงงาน', passed: true, score: 100 },
      { id: 'TR-07', employeeId: 'EMP-012', name: 'นายสมชาย ใจดี', department: 'ฝ่ายผลิต', position: 'หัวหน้าทีมผลิต', passed: true, score: 96 },
      { id: 'TR-08', employeeId: 'EMP-034', name: 'นายสุรชัย วงษ์ไทย', department: 'ฝ่ายผลิต', position: 'พนักงานควบคุมเครื่องจักร', passed: true, score: 90 },
      { id: 'TR-09', employeeId: 'EMP-055', name: 'นางสาวนภา แจ่มใส', department: 'ฝ่ายบัญชี', position: 'เจ้าหน้าที่บัญชี', passed: true, score: 85 },
      { id: 'TR-10', employeeId: 'EMP-092', name: 'นายธีรพงษ์ แก้วมณี', department: 'จัดซื้อ', position: 'เจ้าหน้าที่จัดซื้อ', passed: true, score: 92 },
    ],
  },
  {
    id: 'TRN-2026-003',
    courseName: 'ความปลอดภัยในการทำงานในที่อับอากาศ (Confined Space)',
    category: 'กฎหมายบังคับ',
    trainingDate: '2026-03-10',
    durationHours: 12,
    trainer: 'สถาบันส่งเสริมความปลอดภัย อาชีวอนามัย (สปป.)',
    location: 'ศูนย์ฝึกอบรมภายนอก',
    department: 'ฝ่ายซ่อมบำรุง และสิ่งแวดล้อม',
    targetParticipants: 15,
    actualParticipants: 15,
    passPercentage: 100,
    status: 'เสร็จสิ้น',
    notes: 'ครอบคลุมผู้ผู้อนุญาต ผู้ช่วยเหลือ ผู้ควบคุม และผู้ปฏิบัติงาน',
    trainees: [
      { id: 'TR-11', employeeId: 'EMP-088', name: 'นายวิชัย มั่นคง', department: 'ฝ่ายซ่อมบำรุง', position: 'ช่างเทคนิคอาวุโส', passed: true, score: 98 },
      { id: 'TR-12', employeeId: 'EMP-089', name: 'นายประเสริฐ ยอดเยี่ยม', department: 'ฝ่ายซ่อมบำรุง', position: 'ช่างไฟฟ้า', passed: true, score: 95 },
      { id: 'TR-13', employeeId: 'EMP-090', name: 'นายเกียรติศักดิ์ ชัยชนะ', department: 'สิ่งแวดล้อม & SHE', position: 'เจ้าหน้าที่ SHE', passed: true, score: 100 },
    ],
  },
  {
    id: 'TRN-2026-004',
    courseName: 'ปฐมนิเทศความปลอดภัยพนักงานใหม่และผู้รับเหมาประจำเดือน',
    category: 'ปฐมนิเทศพนักงานใหม่',
    trainingDate: '2026-06-02',
    durationHours: 4,
    trainer: 'เจ้าหน้าที่ จป.วิชาชีพ',
    location: 'ห้องอบรม SHE Center',
    department: 'พนักงานใหม่ & ผู้รับเหมาเข้าพื้นที่',
    targetParticipants: 20,
    actualParticipants: 20,
    passPercentage: 95,
    status: 'เสร็จสิ้น',
    notes: 'อบรมพร้อมแจกอุปกรณ์ PPE พื้นฐานก่อนเริ่มงาน',
    trainees: [
      { id: 'TR-14', employeeId: 'EMP-150', name: 'นายธนาธิป สุขสันต์', department: 'ฝ่ายผลิต', position: 'พนักงานบรรจุ', passed: true, score: 90 },
      { id: 'TR-15', employeeId: 'EMP-151', name: 'นางสาวพิมลวรรณ สร้อยฟ้า', department: 'ฝ่ายวางแผน', position: 'เจ้าหน้าที่วางแผน', passed: true, score: 95 },
    ],
  },
  {
    id: 'TRN-2026-005',
    courseName: 'ความปลอดภัยในการทำงานกับสารเคมีอันตรายและการรับมือสารเคมีรั่วไหล',
    category: 'เฉพาะทาง/เครื่องจักร',
    trainingDate: '2026-07-18',
    durationHours: 6,
    trainer: 'ทีมผู้เชี่ยวชาญ Safety Solutions',
    location: 'ห้องประชุมแผนกคลังสินค้า',
    department: 'คลังสินค้า และฝ่ายวิเคราะห์คุณภาพ',
    targetParticipants: 25,
    actualParticipants: 24,
    passPercentage: 96,
    status: 'เสร็จสิ้น',
    notes: 'สาธิตการใช้ Spill Kit และ PPE กันสารเคมีชุด C',
    trainees: [
      { id: 'TR-16', employeeId: 'EMP-102', name: 'นายณรงค์ สายชล', department: 'คลังสินค้า', position: 'พนักงานคลังสินค้า', passed: true, score: 94 },
      { id: 'TR-17', employeeId: 'EMP-105', name: 'นายกิตติศักดิ์ นวลจันทร์', department: 'คลังสินค้า', position: 'คนขับรถฟอร์คลิฟต์', passed: true, score: 92 },
    ],
  },
  {
    id: 'TRN-2026-006',
    courseName: 'เจ้าหน้าที่ความปลอดภัยในการทำงานระดับหัวหน้างาน (จป.หัวหน้างาน)',
    category: 'กฎหมายบังคับ',
    trainingDate: '2026-08-25',
    durationHours: 12,
    trainer: 'สมาคมส่งเสริมความปลอดภัยฯ (SHA)',
    location: 'ห้องประชุมสัมมนา โรงแรมพาโนรามา',
    department: 'หัวหน้างานและซุปเปอร์ไวเซอร์ทุกแผนก',
    targetParticipants: 18,
    actualParticipants: 0,
    passPercentage: 0,
    status: 'ตามแผน (Upcoming)',
    notes: 'เตรียมจัดส่งเข้าอบรมตามแผนพัฒนาบุคลากรประจำปี',
    trainees: [],
  },
];

const INITIAL_SAFETY_NEWS: SafetyNewsArticle[] = [
  {
    id: 'NEWS-2026-001',
    publishDate: '2026-07-15',
    title: 'Safety Flash: ร่างมาตรการป้องกันโรคลมแดด (Heat Stroke) ในสภาพอากาศร้อนจัด',
    category: 'แจ้งเตือนความปลอดภัย (Safety Alert)',
    priority: 'ด่วนมาก (Urgent)',
    author: 'เจ้าหน้าที่ความปลอดภัย (จป.วิชาชีพ)',
    summary: 'แจ้งเตือนพนักงานที่ปฏิบัติงานกลางแจ้งและพื้นที่อุณหภูมิสูง ให้ปฏิบัติตามมาตรการจิบน้ำทุก 20 นาที และสังเกตอาการเพลียแดดอย่างเคร่งครัด',
    content: `เนื่องจากสภาพอากาศในช่วงเดือนนี้มีความร้อนสูงจัด หน่วยงาน SHE ขอแจ้งเตือนแนวทางปฏิบัติเพื่อป้องกันโรคลมแดด (Heat Stroke) ดังนี้:

1. ดื่มน้ำสะอาดอย่างน้อย 200-250 มล. ทุกๆ 15-20 นาที แม้ว่าจะยังไม่รู้สึกกระหายน้ำ
2. พนักงานที่ปฏิบัติงานกลางแจ้งหรือกลางแดดจัด ให้สลับเข้าพักในพื้นที่ร่มที่มีพัดลม/เครื่องปรับอากาศอย่างน้อย 10-15 นาทีทุกๆ 1 ชั่วโมง
3. สังเกตอาการตนเองและเพื่อนร่วมงาน หากพบอาการ ตัวร้อนจัด เวียนศีรษะ คลื่นไส้ ชีพจรเต้นเร็ว ให้รีบนำเข้าที่ร่มและแจ้งเจ้าหน้าที่ห้องพยาบาลทันที
4. หลีกเลี่ยงเครื่องดื่มที่มีคาเฟอีนและน้ำตาลสูงขณะทำงานในที่ร้อน`,
    views: 142,
    isPinned: true,
  },
  {
    id: 'NEWS-2026-002',
    publishDate: '2026-07-01',
    title: 'ประกาศนโยบายความปลอดภัย อาชีวอนามัย และสิ่งแวดล้อม (SHE Policy 2026)',
    category: 'ประกาศนโยบาย (SHE Policy)',
    priority: 'สำคัญ (Important)',
    author: 'ฝ่ายบริหาร / คณะกรรมการ คปอ.',
    summary: 'ทบทวนนโยบายมุ่งสู่เป้าหมาย Zero Accident 365 วัน และเพิ่มความเข้มงวดในการตรวจประเมินความเสี่ยงก่อนเริ่มงาน (KYT)',
    content: `บริษัทฯ มุ่งมั่นสร้างวัฒนธรรมความปลอดภัยอย่างยั่งยืน โดยประกาศนโยบายความปลอดภัยประจำปี 2026 ดังนี้:

1. Zero Harm & Zero Accident: มุ่งลดอุบัติเหตุถึงขั้นหยุดงาน (LTI) ให้เป็นศูนย์ตลอดปี
2. 100% Compliance: ปฏิบัติตามกฎหมายความปลอดภัย อาชีวอนามัย และสิ่งแวดล้อมอย่างเคร่งครัด
3. Active Near Miss Reporting: ส่งเสริมให้พนักงานทุกคนมีส่วนร่วมในการรายงานเหตุการณ์เกือบเกิดอุบัติเหตุเพื่อการป้องกันเชิงรุก
4. 5S & Safety Inspection: ดำเนินการตรวจประเมินพื้นที่และกิจกรรม 5ส เป็นประจำทุกเดือน`,
    views: 230,
    isPinned: true,
  },
  {
    id: 'NEWS-2026-003',
    publishDate: '2026-06-20',
    title: 'กฎหมายใหม่: บังคับใช้มาตรฐานระบบตัดไฟ Lockout / Tagout (LOTO) ฉบับปรับปรุง',
    category: 'กฎหมาย/ระเบียบใหม่ (SHE Laws)',
    priority: 'สำคัญ (Important)',
    author: 'แผนกกฎหมายและ SHE Compliance',
    summary: 'เน้นย้ำระเบียบการตัดแยกพลังงานอันตรายก่อนการซ่อมบำรุงเครื่องจักร หากฝ่าฝืนมีบทลงโทษตามระเบียบบริษัท',
    content: `ขอแจ้งพนักงานฝ่ายซ่อมบำรุงและผู้ปฏิบัติงานเกี่ยวกับเครื่องจักรทุกท่าน:

ตามข้อกำหนดมาตรฐานความปลอดภัยในการทำงานเกี่ยวกับเครื่องจักร พ.ศ. 2564 พนักงานต้องทำการล็อกกุญแจและติดป้ายเตือน (Lockout / Tagout - LOTO) ทุกครั้งก่อนเข้าทำการซ่อมบำรุง ทำความสะอาด หรือแก้ไขเครื่องจักรขัดข้อง

* ห้ามถอดป้ายเตือนหรือแม่กุญแจของผู้อื่นโดยเด็ดขาด
* หากพบอุปกรณ์ LOTO ชำรุด ให้ติดต่อขอรับชุดใหม่ที่ห้อง SHE ได้ทันที`,
    views: 98,
    isPinned: false,
  },
  {
    id: 'NEWS-2026-004',
    publishDate: '2026-06-10',
    title: 'สาระน่ารู้ SHE: การเลือกและสวมใส่อุปกรณ์ป้องกันอันตรายส่วนบุคคล (PPE) ถูกวิธี',
    category: 'สาระน่ารู้ SHE (Safety Tips)',
    priority: 'ทั่วไป (Normal)',
    author: 'ทีมงาน SHE Training',
    summary: 'คำแนะนำการตรวจสอบสภาพรองเท้าเซฟตี้ แว่นตานิรภัย และปลั๊กลดเสียง ให้พร้อมใช้งานตลอดเวลา',
    content: `อุปกรณ์ PPE คือปราการสุดท้ายในการปกป้องชีวิตและสุขภาพของคุณ:

- รองเท้าเซฟตี้: ควรตรวจเช็คหัวเหล็กไม่ให้บวมหรือหลุดล่อน และพื้นรองเท้าต้องไม่สึกหรอลื่น
- แว่นตานิรภัย: ทำความสะอาดด้วยน้ำสะอาดและผ้าไมโครไฟเบอร์ ไม่ควรวางหน้าเลื่อนคว่ำลงพื้น
- ปลั๊กลดเสียง (Earplugs): คลึงให้ลีบก่อนใส่และดึงใบหูขึ้นด้านบนเพื่อให้กระชับรูหู`,
    views: 175,
    isPinned: false,
  },
];

const INITIAL_SAFETY_PLANS: SafetyPlanItem[] = [
  {
    id: 'PLAN-2026-001',
    title: 'แผนการฝึกอบรมการดับเพลิงขั้นต้นและการซ้อมอพยพหนีไฟประจำปี 2569',
    category: 'การฝึกอบรม (Training Plan)',
    relatedModule: 'Safety Training',
    targetMonths: [2, 11],
    plannedStartDate: '2026-02-01',
    plannedEndDate: '2026-02-28',
    responsiblePerson: 'จป.วิชาชีพ / ทีมฝึกอบรม SHE',
    department: 'ทุกแผนกในองค์กร',
    budgetPlanned: 45000,
    budgetActual: 42000,
    progressPercent: 100,
    status: 'เสร็จสิ้น',
    kpiTargetMetric: 'พนักงานเข้าร่วมไม่น้อยกว่า 95% ตามกฎหมายกระทรวงแรงงาน',
    notes: 'ดำเนินการซ้อมอพยพจริงร่วมกับสถานีดับเพลิงเสร็จสิ้นเมื่อ ก.พ. 2569',
  },
  {
    id: 'PLAN-2026-002',
    title: 'แผนการตรวจประเมินความปลอดภัย สภาพแวดล้อม และ 5ส ประจำเดือน (Monthly SHE Audit)',
    category: 'การตรวจประเมิน (Inspection Audit Plan)',
    relatedModule: 'Safety Inspection',
    targetMonths: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    plannedStartDate: '2026-01-01',
    plannedEndDate: '2026-12-31',
    responsiblePerson: 'คณะกรรมการ คปอ. & จป.วิชาชีพ',
    department: 'ทุกพื้นที่โรงงาน ผลิต A/B และคลังสินค้า',
    budgetPlanned: 24000,
    budgetActual: 14000,
    progressPercent: 65,
    status: 'กำลังดำเนินการ',
    kpiTargetMetric: 'คะแนนการตรวจเฉลี่ยไม่ต่ำกว่า 90% ทุกอาคาร',
    notes: 'ตรวจเสร็จสิ้นถึงเดือน ก.ค. 2026 คะแนนเฉลี่ย 95.3%',
  },
  {
    id: 'PLAN-2026-003',
    title: 'แผนการตรวจสุขภาพพนักงานตามปัจจัยเสี่ยงด้านอาชีวอนามัย ประจำปี 2569',
    category: 'การปฏิบัติตามกฎหมาย (Legal Compliance Plan)',
    relatedModule: 'Legal Compliance',
    targetMonths: [3, 4],
    plannedStartDate: '2026-03-01',
    plannedEndDate: '2026-04-30',
    responsiblePerson: 'พยาบาลประจำโรงงาน / ฝ่าย HR',
    department: 'พนักงานสัมผัสความเสี่ยง (ผลิต, คลัง, ซ่อมบำรุง)',
    budgetPlanned: 120000,
    budgetActual: 115000,
    progressPercent: 100,
    status: 'เสร็จสิ้น',
    kpiTargetMetric: 'พนักงานกลุ่มเสี่ยงเข้ารับการตรวจครบ 100%',
    notes: 'จัดส่งสมุดประวัติสุขภาพพนักงานให้กรมสวัสดิการและคุ้มครองแรงงานแล้ว',
  },
  {
    id: 'PLAN-2026-004',
    title: 'แผนปรับปรุงติดตั้ง Safety Guard และระบบ Lockout/Tagout (LOTO) เครื่องจักรไลน์ผลิต',
    category: 'การประเมินและควบคุมความเสี่ยง (Risk Control Plan)',
    relatedModule: 'Risk Assessment',
    targetMonths: [5, 6, 7, 8],
    plannedStartDate: '2026-05-01',
    plannedEndDate: '2026-08-31',
    responsiblePerson: 'วิศวกรซ่อมบำรุง & จป.วิชาชีพ',
    department: 'ฝ่ายผลิต (Production-A/B)',
    budgetPlanned: 85000,
    budgetActual: 68000,
    progressPercent: 80,
    status: 'กำลังดำเนินการ',
    kpiTargetMetric: 'ลดระดับความเสี่ยงเครื่องจักรหนีบดึงจาก สูงมาก เป็น ต่ำ',
    notes: 'ติดตั้ง Interlock Guard เสร็จแล้ว 8/10 เครื่องจักร',
  },
  {
    id: 'PLAN-2026-005',
    title: 'แผนพัฒนาระบบขออนุมัติใบอนุญาตทำงานเสี่ยงภัยออนไลน์ (E-Work Permit Control)',
    category: 'การควบคุมงานเสี่ยงสูง (Work Permit Plan)',
    relatedModule: 'Work Permit',
    targetMonths: [6, 7, 8],
    plannedStartDate: '2026-06-01',
    plannedEndDate: '2026-08-31',
    responsiblePerson: 'ทีมสารสนเทศ (IT) & จป.วิชาชีพ',
    department: 'ผู้รับเหมาและหน่วยงานซ่อมบำรุง',
    budgetPlanned: 50000,
    budgetActual: 45000,
    progressPercent: 85,
    status: 'กำลังดำเนินการ',
    kpiTargetMetric: 'ควบคุมการทำงานเสี่ยงสูง (Hot Work/Confined) 100% ผ่านระบบออนไลน์',
    notes: 'เริ่มทดลองใช้ระบบในแผนกซ่อมบำรุงและผู้รับเหมาก่อสร้างแล้ว',
  },
  {
    id: 'PLAN-2026-006',
    title: 'แผนจัดงานสัปดาห์ความปลอดภัยในการทำงาน (Safety Week Campaign 2026)',
    category: 'การรณรงค์และกิจกรรม SHE (Campaign & Activity)',
    relatedModule: 'Safety News',
    targetMonths: [9],
    plannedStartDate: '2026-09-15',
    plannedEndDate: '2026-09-20',
    responsiblePerson: 'คณะกรรมการ คปอ. & ทีม SHE',
    department: 'พนักงานทุกคน และบริษัทผู้รับเหมา',
    budgetPlanned: 90000,
    budgetActual: 0,
    progressPercent: 20,
    status: 'ตามแผน',
    kpiTargetMetric: 'มีผู้เข้าร่วมกิจกรรมมากกว่า 80% ของพนักงานทั้งหมด',
    notes: 'เตรียมบูธนิทรรศการ การประกวดคำขวัญ และนวัตกรรมความปลอดภัย',
  },
  {
    id: 'PLAN-2026-007',
    title: 'แผนฝึกอบรมหลักสูตรความปลอดภัยในการทำงานในที่อับอากาศ (Confined Space Cert.)',
    category: 'การฝึกอบรม (Training Plan)',
    relatedModule: 'Safety Training',
    targetMonths: [10],
    plannedStartDate: '2026-10-05',
    plannedEndDate: '2026-10-10',
    responsiblePerson: 'จป.วิชาชีพ สุภาพร',
    department: 'ฝ่ายซ่อมบำรุง และเจ้าหน้าที่สิ่งแวดล้อม',
    budgetPlanned: 38000,
    budgetActual: 0,
    progressPercent: 0,
    status: 'ตามแผน',
    kpiTargetMetric: 'เจ้าหน้าที่เข้าปฏิบัติงานในที่อับอากาศได้รับใบรับรอง 100%',
    notes: 'จองสถาบันฝึกอบรมภายนอกเรียบร้อยแล้วสำหรับรอบเดือน ต.ค.',
  },
  {
    id: 'PLAN-2026-008',
    title: 'แผนการตรวจวัดคุณภาพสิ่งแวดล้อม (แสง, เสียง, ความร้อน, อากาศ, น้ำทิ้ง)',
    category: 'การปฏิบัติตามกฎหมาย (Legal Compliance Plan)',
    relatedModule: 'Legal Compliance',
    targetMonths: [6, 12],
    plannedStartDate: '2026-06-01',
    plannedEndDate: '2026-06-30',
    responsiblePerson: 'เจ้าหน้าที่สิ่งแวดล้อม',
    department: 'จุดวัดมลพิษโรงงานและบ่อบำบัดน้ำเสีย',
    budgetPlanned: 65000,
    budgetActual: 62000,
    progressPercent: 100,
    status: 'เสร็จสิ้น',
    kpiTargetMetric: 'ค่าตรวจวัดสิ่งแวดล้อมผ่านเกณฑ์มาตรฐานกฎหมาย 100%',
    notes: 'ส่งรายงานตรวจวัดมลพิษรอบกลางปีต่อกรมโรงงานอุตสาหกรรมแล้ว',
  },
];

const INITIAL_TRUCK_SHIPMENTS: TruckShipmentRecord[] = [
  // 2026 Monthly Trip Samples - COD-CLEAN/FUEL-SOUTH & STO/COD-AVIA-SOUTH
  { id: 'SHIP-2026-01-01', shipmentNo: '2213517401', date: '2026-01-10', month: 'JAN', year: 2026, monthNo: 1, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-5832', driverName: 'นายสมชาย ดีงาม', origin: 'คลังสุราษฎร์ธานี', destination: 'สถานีบริการ บก.นครศรีธรรมราช', productType: 'น้ำมันดีเซล B7', tripCount: 125, distanceKm: 18500, status: 'เสร็จสิ้น' },
  { id: 'SHIP-2026-01-02', shipmentNo: '2213517402', date: '2026-01-12', month: 'JAN', year: 2026, monthNo: 1, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-5903', driverName: 'นายวิชัย มีสุข', origin: 'คลังสงขลา', destination: 'สนามบินหาดใหญ่', productType: 'น้ำมันเครื่องบิน JET A-1', tripCount: 98, distanceKm: 12400, status: 'เสร็จสิ้น' },
  { id: 'SHIP-2026-02-01', shipmentNo: '2213517403', date: '2026-02-08', month: 'FEB', year: 2026, monthNo: 2, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-5599', driverName: 'นายประเสริฐ ชัยเจริญ', origin: 'คลังสุราษฎร์ธานี', destination: 'สถานีบริการ ภูเก็ต', productType: 'น้ำมันดีเซล B7', tripCount: 142, distanceKm: 21300, status: 'เสร็จสิ้น' },
  { id: 'SHIP-2026-02-02', shipmentNo: '2213517404', date: '2026-02-15', month: 'FEB', year: 2026, monthNo: 2, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-5823', driverName: 'นายอนันต์ บุญหลาย', origin: 'คลังสงขลา', destination: 'สนามบินภูเก็ต', productType: 'น้ำมันเครื่องบิน JET A-1', tripCount: 110, distanceKm: 15800, status: 'เสร็จสิ้น' },
  { id: 'SHIP-2026-03-01', shipmentNo: '2213517405', date: '2026-03-05', month: 'MAR', year: 2026, monthNo: 3, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-5842', driverName: 'นายกิตติศักดิ์ แก้วมณี', origin: 'คลังสุราษฎร์ธานี', destination: 'สถานีบริการ กระบี่', productType: 'น้ำมันแก๊สโซฮอล์ 95', tripCount: 156, distanceKm: 23400, status: 'เสร็จสิ้น' },
  { id: 'SHIP-2026-03-02', shipmentNo: '2213517406', date: '2026-03-18', month: 'MAR', year: 2026, monthNo: 3, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-5903', driverName: 'นายวิชัย มีสุข', origin: 'คลังสงขลา', destination: 'สนามบินสุราษฎร์ธานี', productType: 'น้ำมันเครื่องบิน JET A-1', tripCount: 118, distanceKm: 17200, status: 'เสร็จสิ้น' },
  { id: 'SHIP-2026-04-01', shipmentNo: '2213517407', date: '2026-04-10', month: 'APR', year: 2026, monthNo: 4, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-5894', driverName: 'นายณรงค์วิทย์ ศรีสวัสดิ์', origin: 'คลังสุราษฎร์ธานี', destination: 'สถานีบริการ ตรัง', productType: 'น้ำมันดีเซล B7', tripCount: 138, distanceKm: 19800, status: 'เสร็จสิ้น' },
  { id: 'SHIP-2026-04-02', shipmentNo: '2213517408', date: '2026-04-22', month: 'APR', year: 2026, monthNo: 4, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-5823', driverName: 'นายอนันต์ บุญหลาย', origin: 'คลังสงขลา', destination: 'สนามบินนราธิวาส', productType: 'น้ำมันเครื่องบิน JET A-1', tripCount: 105, distanceKm: 14500, status: 'เสร็จสิ้น' },
  { id: 'SHIP-2026-05-01', shipmentNo: '2213517409', date: '2026-05-06', month: 'MAY', year: 2026, monthNo: 5, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-5832', driverName: 'นายสมชาย ดีงาม', origin: 'คลังสุราษฎร์ธานี', destination: 'สถานีบริการ พัทลุง', productType: 'น้ำมันแก๊สโซฮอล์ 91', tripCount: 165, distanceKm: 24200, status: 'เสร็จสิ้น' },
  { id: 'SHIP-2026-05-02', shipmentNo: '2213517410', date: '2026-05-20', month: 'MAY', year: 2026, monthNo: 5, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-5903', driverName: 'นายวิชัย มีสุข', origin: 'คลังสงขลา', destination: 'สนามบินหาดใหญ่', productType: 'น้ำมันเครื่องบิน JET A-1', tripCount: 122, distanceKm: 16900, status: 'เสร็จสิ้น' },
  { id: 'SHIP-2026-06-01', shipmentNo: '2213517411', date: '2026-06-11', month: 'JUN', year: 2026, monthNo: 6, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-5599', driverName: 'นายประเสริฐ ชัยเจริญ', origin: 'คลังสุราษฎร์ธานี', destination: 'สถานีบริการ ชุมพร', productType: 'น้ำมันดีเซล B7', tripCount: 148, distanceKm: 22100, status: 'เสร็จสิ้น' },
  { id: 'SHIP-2026-06-02', shipmentNo: '2213517412', date: '2026-06-25', month: 'JUN', year: 2026, monthNo: 6, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-5823', driverName: 'นายอนันต์ บุญหลาย', origin: 'คลังสงขลา', destination: 'สนามบินสมุย', productType: 'น้ำมันเครื่องบิน JET A-1', tripCount: 114, distanceKm: 15200, status: 'เสร็จสิ้น' },
  { id: 'SHIP-2026-07-01', shipmentNo: '2213517413', date: '2026-07-09', month: 'JUL', year: 2026, monthNo: 7, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-5842', driverName: 'นายกิตติศักดิ์ แก้วมณี', origin: 'คลังสุราษฎร์ธานี', destination: 'สถานีบริการ นครศรีธรรมราช', productType: 'น้ำมันดีเซล B7', tripCount: 172, distanceKm: 25800, status: 'เสร็จสิ้น' },
  { id: 'SHIP-2026-07-02', shipmentNo: '2213517414', date: '2026-07-21', month: 'JUL', year: 2026, monthNo: 7, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-5903', driverName: 'นายวิชัย มีสุข', origin: 'คลังสงขลา', destination: 'สนามบินกระบี่', productType: 'น้ำมันเครื่องบิน JET A-1', tripCount: 130, distanceKm: 18100, status: 'เสร็จสิ้น' },
  { id: 'SHIP-2026-08-01', shipmentNo: '2213517415', date: '2026-08-02', month: 'AUG', year: 2026, monthNo: 8, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-5894', driverName: 'นายณรงค์วิทย์ ศรีสวัสดิ์', origin: 'คลังสุราษฎร์ธานี', destination: 'สถานีบริการ สุราษฎร์ธานี', productType: 'น้ำมันดีเซล B7', tripCount: 160, distanceKm: 23900, status: 'เสร็จสิ้น' },
  { id: 'SHIP-2026-08-02', shipmentNo: '2213517416', date: '2026-08-03', month: 'AUG', year: 2026, monthNo: 8, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-5823', driverName: 'นายอนันต์ บุญหลาย', origin: 'คลังสงขลา', destination: 'สนามบินหาดใหญ่', productType: 'น้ำมันเครื่องบิน JET A-1', tripCount: 125, distanceKm: 17500, status: 'เสร็จสิ้น' },
  { id: 'SHIP-2026-09-01', shipmentNo: '2213517417', date: '2026-09-12', month: 'SEP', year: 2026, monthNo: 9, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-5832', driverName: 'นายสมชาย ดีงาม', origin: 'คลังสุราษฎร์ธานี', destination: 'สถานีบริการ ภูเก็ต', productType: 'น้ำมันดีเซล B7', tripCount: 155, distanceKm: 23200, status: 'เสร็จสิ้น' },
  { id: 'SHIP-2026-09-02', shipmentNo: '2213517418', date: '2026-09-24', month: 'SEP', year: 2026, monthNo: 9, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-5903', driverName: 'นายวิชัย มีสุข', origin: 'คลังสงขลา', destination: 'สนามบินภูเก็ต', productType: 'น้ำมันเครื่องบิน JET A-1', tripCount: 120, distanceKm: 16600, status: 'เสร็จสิ้น' },
  { id: 'SHIP-2026-10-01', shipmentNo: '2213517419', date: '2026-10-10', month: 'OCT', year: 2026, monthNo: 10, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-5599', driverName: 'นายประเสริฐ ชัยเจริญ', origin: 'คลังสุราษฎร์ธานี', destination: 'สถานีบริการ สงขลา', productType: 'น้ำมันดีเซล B7', tripCount: 162, distanceKm: 24100, status: 'เสร็จสิ้น' },
  { id: 'SHIP-2026-10-02', shipmentNo: '2213517420', date: '2026-10-22', month: 'OCT', year: 2026, monthNo: 10, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-5823', driverName: 'นายอนันต์ บุญหลาย', origin: 'คลังสงขลา', destination: 'สนามบินหาดใหญ่', productType: 'น้ำมันเครื่องบิน JET A-1', tripCount: 128, distanceKm: 17800, status: 'เสร็จสิ้น' },
  { id: 'SHIP-2026-11-01', shipmentNo: '2213517421', date: '2026-11-14', month: 'NOV', year: 2026, monthNo: 11, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-5842', driverName: 'นายกิตติศักดิ์ แก้วมณี', origin: 'คลังสุราษฎร์ธานี', destination: 'สถานีบริการ ตรัง', productType: 'น้ำมันดีเซล B7', tripCount: 150, distanceKm: 22800, status: 'เสร็จสิ้น' },
  { id: 'SHIP-2026-11-02', shipmentNo: '2213517422', date: '2026-11-28', month: 'NOV', year: 2026, monthNo: 11, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-5903', driverName: 'นายวิชัย มีสุข', origin: 'คลังสงขลา', destination: 'สนามบินนราธิวาส', productType: 'น้ำมันเครื่องบิน JET A-1', tripCount: 115, distanceKm: 15900, status: 'เสร็จสิ้น' },
  { id: 'SHIP-2026-12-01', shipmentNo: '2213517423', date: '2026-12-08', month: 'DEC', year: 2026, monthNo: 12, contractGroup: 'COD-CLEAN/FUEL-SOUTH', plate: 'นศ.70-5894', driverName: 'นายณรงค์วิทย์ ศรีสวัสดิ์', origin: 'คลังสุราษฎร์ธานี', destination: 'สถานีบริการ พัทลุง', productType: 'น้ำมันดีเซล B7', tripCount: 168, distanceKm: 25100, status: 'เสร็จสิ้น' },
  { id: 'SHIP-2026-12-02', shipmentNo: '2213517424', date: '2026-12-20', month: 'DEC', year: 2026, monthNo: 12, contractGroup: 'STO/COD-AVIA-SOUTH', plate: 'นศ.70-5823', driverName: 'นายอนันต์ บุญหลาย', origin: 'คลังสงขลา', destination: 'สนามบินหาดใหญ่', productType: 'น้ำมันเครื่องบิน JET A-1', tripCount: 132, distanceKm: 18300, status: 'เสร็จสิ้น' },
];

export const SHEStorage = {
  getTruckShipments: (): TruckShipmentRecord[] => {
    const data = getStored<TruckShipmentRecord[]>('TRUCK_SHIPMENTS', INITIAL_TRUCK_SHIPMENTS);
    if (!data || data.length < 10) {
      setStored('TRUCK_SHIPMENTS', INITIAL_TRUCK_SHIPMENTS);
      return INITIAL_TRUCK_SHIPMENTS;
    }
    return data;
  },
  setTruckShipments: (records: TruckShipmentRecord[]) => setStored('TRUCK_SHIPMENTS', records),
  getAccidents: () => {
    const data = getStored<AccidentRecord[]>('ACCIDENTS', INITIAL_ACCIDENTS);
    if (!data || data.length < 20 || !data.some((a) => a.fleet)) {
      setStored('ACCIDENTS', INITIAL_ACCIDENTS);
      return INITIAL_ACCIDENTS;
    }
    // Auto-migrate any items previously assigned to Buriram fleet into Saraburi fleet
    let updated = false;
    const migrated = data.map((a) => {
      if (a.fleet === 'บุรีรัมย์' || a.department === 'ฟลีทบุรีรัมย์') {
        updated = true;
        return {
          ...a,
          fleet: 'สระบุรี',
          department: 'ฟลีทสระบุรี',
          responsiblePerson: a.responsiblePerson === 'เจ้าหน้าที่ความปลอดภัย ฟลีทบุรีรัมย์' ? 'เจ้าหน้าที่ความปลอดภัย ฟลีทสระบุรี' : a.responsiblePerson
        };
      }
      return a;
    });
    if (updated) {
      setStored('ACCIDENTS', migrated);
      return migrated;
    }
    return data;
  },
  setAccidents: (data: AccidentRecord[]) => setStored('ACCIDENTS', data),

  getNearMisses: () => getStored<NearMissRecord[]>('NEARMISSES', INITIAL_NEARMISS),
  setNearMisses: (data: NearMissRecord[]) => setStored('NEARMISSES', data),

  getRisks: () => getStored<RiskAssessment[]>('RISKS', INITIAL_RISKS),
  setRisks: (data: RiskAssessment[]) => setStored('RISKS', data),

  getLegals: () => getStored<LegalCompliance[]>('LEGALS', INITIAL_LEGAL),
  setLegals: (data: LegalCompliance[]) => setStored('LEGALS', data),

  getInspections: () => getStored<SafetyInspection[]>('INSPECTIONS', INITIAL_INSPECTIONS),
  setInspections: (data: SafetyInspection[]) => setStored('INSPECTIONS', data),

  getWorkPermits: () => getStored<WorkPermit[]>('WORKPERMITS', INITIAL_WORK_PERMITS),
  setWorkPermits: (data: WorkPermit[]) => setStored('WORKPERMITS', data),

  getKPIs: () => getStored<SafetyKPI[]>('KPIS', INITIAL_KPIS),
  setKPIs: (data: SafetyKPI[]) => setStored('KPIS', data),

  getTrainings: () => getStored<SafetyTrainingRecord[]>('TRAININGS', INITIAL_TRAININGS),
  setTrainings: (data: SafetyTrainingRecord[]) => setStored('TRAININGS', data),

  getNews: () => getStored<SafetyNewsArticle[]>('NEWS', INITIAL_SAFETY_NEWS),
  setNews: (data: SafetyNewsArticle[]) => setStored('NEWS', data),

  getSafetyPlans: () => getStored<SafetyPlanItem[]>('SAFETY_PLANS', INITIAL_SAFETY_PLANS),
  setSafetyPlans: (data: SafetyPlanItem[]) => setStored('SAFETY_PLANS', data),

  getChecklist: () => getStored<InspectionChecklistCategory[]>('CHECKLIST', INITIAL_CHECKLIST_ITEMS),
  setChecklist: (data: InspectionChecklistCategory[]) => setStored('CHECKLIST', data),

  getIvmsAlarms: () => {
    const isCleared = localStorage.getItem('SHE_IVMS_ALARMS_CLEARED_V1') === 'true';
    if (isCleared) {
      return getStored<IvmsAlarmRecord[]>('IVMS_ALARMS', []);
    }
    const stored = getStored<IvmsAlarmRecord[]>('IVMS_ALARMS', RAW_IVMS_DATA);
    if (stored === null || stored === undefined) {
      return RAW_IVMS_DATA;
    }
    return stored;
  },
  setIvmsAlarms: (data: IvmsAlarmRecord[]) => {
    if (data.length === 0) {
      localStorage.setItem('SHE_IVMS_ALARMS_CLEARED_V1', 'true');
    } else {
      localStorage.removeItem('SHE_IVMS_ALARMS_CLEARED_V1');
    }
    setStored('IVMS_ALARMS', data);
  },

  getFatigueAlarms: () => getStored<IvmsAlarmRecord[]>('FATIGUE_ALARMS', []),
  setFatigueAlarms: (data: IvmsAlarmRecord[]) => setStored('FATIGUE_ALARMS', data),

  getVehicleFleet: () => {
    const isCleared = localStorage.getItem('SHE_VEHICLE_FLEET_CLEARED_V3') === 'true';
    if (isCleared) {
      return getStored<VehicleFleetItem[]>('VEHICLE_FLEET', []);
    }
    return getStored<VehicleFleetItem[]>('VEHICLE_FLEET', INITIAL_VEHICLE_FLEET);
  },
  setVehicleFleet: (data: VehicleFleetItem[]) => {
    if (data.length === 0) {
      localStorage.setItem('SHE_VEHICLE_FLEET_CLEARED_V3', 'true');
    } else {
      localStorage.removeItem('SHE_VEHICLE_FLEET_CLEARED_V3');
    }
    setStored('VEHICLE_FLEET', data);
  },

  getFatigueVehicleFleet: () => {
    return getStored<VehicleFleetItem[]>('FATIGUE_VEHICLE_FLEET', []);
  },
  setFatigueVehicleFleet: (data: VehicleFleetItem[]) => setStored('FATIGUE_VEHICLE_FLEET', data),

  getFatigueLastUpdated: () => getStored<string>('FATIGUE_LAST_UPDATED', '15 กรกฎาคม 2569 เวลา 16:24 น.'),
  setFatigueLastUpdated: (dateTimeStr: string) => setStored('FATIGUE_LAST_UPDATED', dateTimeStr),

  getIvmsLastUpdated: () => getStored<string>('IVMS_LAST_UPDATED', 'ยังไม่มีการนำเข้าข้อมูล'),
  setIvmsLastUpdated: (dateTimeStr: string) => setStored('IVMS_LAST_UPDATED', dateTimeStr),

  getTruckAlarms: () => {
    const isCleared = localStorage.getItem('SHE_TRUCK_ALARMS_CLEARED_V1') === 'true';
    if (isCleared) {
      return getStored<TruckAlarmRecord[]>('TRUCK_ALARMS', []);
    }
    const stored = getStored<TruckAlarmRecord[]>('TRUCK_ALARMS', INITIAL_TRUCK_ALARM_RECORDS);
    const dataToUse = (stored === null || stored === undefined) ? INITIAL_TRUCK_ALARM_RECORDS : stored;
    const fleet = getStored<VehicleFleetItem[]>('VEHICLE_FLEET', INITIAL_VEHICLE_FLEET);
    const cleaned = inferMissingDriverNamesPass(dataToUse, fleet, dataToUse);
    return cleaned;
  },
  setTruckAlarms: (data: TruckAlarmRecord[]) => {
    if (data.length === 0) {
      localStorage.setItem('SHE_TRUCK_ALARMS_CLEARED_V1', 'true');
    } else {
      localStorage.removeItem('SHE_TRUCK_ALARMS_CLEARED_V1');
    }
    setStored('TRUCK_ALARMS', data);
  },

  getTruckAlarmsLastUpdated: () => getStored<string>('TRUCK_ALARMS_LAST_UPDATED', 'ยังไม่มีการนำเข้าข้อมูล'),
  setTruckAlarmsLastUpdated: (dateTimeStr: string) => setStored('TRUCK_ALARMS_LAST_UPDATED', dateTimeStr),

  getFatigueTruckAlarms: () => {
    const stored = getStored<TruckAlarmRecord[]>('FATIGUE_TRUCK_ALARMS', []);
    const fleet = getStored<VehicleFleetItem[]>('FATIGUE_VEHICLE_FLEET', []);
    const cleaned = inferMissingDriverNamesPass(stored, fleet, stored);
    return cleaned;
  },
  setFatigueTruckAlarms: (data: TruckAlarmRecord[]) => setStored('FATIGUE_TRUCK_ALARMS', data),

  getFatigueTruckAlarmsLastUpdated: () => {
    return getStored<string>('FATIGUE_TRUCK_ALARMS_LAST_UPDATED', 'ยังไม่มีการนำเข้าข้อมูล');
  },
  setFatigueTruckAlarmsLastUpdated: (dateTimeStr: string) => setStored('FATIGUE_TRUCK_ALARMS_LAST_UPDATED', dateTimeStr),

  // Import Log Audit Trail Storage
  getImportLogs: (): ImportLogEntry[] => {
    return getStored<ImportLogEntry[]>('IMPORT_LOGS', []);
  },
  setImportLogs: (logs: ImportLogEntry[]) => setStored('IMPORT_LOGS', logs),
  addImportLog: (entry: Omit<ImportLogEntry, 'id' | 'timestamp'> & { timestamp?: string }): ImportLogEntry => {
    const current = getStored<ImportLogEntry[]>('IMPORT_LOGS', []);
    const nowStr = new Date().toLocaleString('th-TH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    const newLog: ImportLogEntry = {
      id: `LOG-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: entry.timestamp || nowStr,
      status: entry.status || 'SUCCESS',
      ...entry,
    };
    const updated = [newLog, ...current].slice(0, 1000); // Store up to last 1000 import logs
    setStored('IMPORT_LOGS', updated);
    return newLog;
  },
  clearImportLogs: () => setStored('IMPORT_LOGS', []),

  clearIvmsManagementDataToZero: () => {
    localStorage.setItem('SHE_IVMS_ALARMS_CLEARED_V1', 'true');
    localStorage.setItem('SHE_TRUCK_ALARMS_CLEARED_V1', 'true');
    localStorage.setItem('SHE_VEHICLE_FLEET_CLEARED_V3', 'true');

    setStored('IVMS_ALARMS', []);
    setStored('TRUCK_ALARMS', []);
    setStored('VEHICLE_FLEET', []);
    setStored('IVMS_LAST_UPDATED', 'ยังไม่มีการนำเข้าข้อมูล');
    setStored('TRUCK_ALARMS_LAST_UPDATED', 'ยังไม่มีการนำเข้าข้อมูล');
  },

  clearAllSystemDataToZero: () => {
    localStorage.setItem('SHE_COMPLIANCE_TRUCK_ALARMS_CLEARED_V1', 'true');
    localStorage.setItem('SHE_COMPLIANCE_FATIGUE_RESET_V2', 'true');
    localStorage.setItem('SHE_FATIGUE_FLEET_CLEARED_V2', 'true');
    localStorage.setItem('SHE_VEHICLE_FLEET_CLEARED_V3', 'true');
    localStorage.setItem('SHE_IVMS_ALARMS_CLEARED_V1', 'true');
    localStorage.setItem('SHE_TRUCK_ALARMS_CLEARED_V1', 'true');
    localStorage.setItem('SHE_SYSTEM_RESET_ZERO_V1', 'true');

    setStored('VEHICLE_FLEET', []);
    setStored('FATIGUE_VEHICLE_FLEET', []);
    setStored('TRUCK_ALARMS', []);
    setStored('FATIGUE_TRUCK_ALARMS', []);
    setStored('IVMS_ALARMS', []);
    setStored('FATIGUE_ALARMS', []);
    setStored('IVMS_LAST_UPDATED', 'ยังไม่มีการนำเข้าข้อมูล');
    setStored('TRUCK_ALARMS_LAST_UPDATED', 'ยังไม่มีการนำเข้าข้อมูล');
    setStored('FATIGUE_TRUCK_ALARMS_LAST_UPDATED', 'ยังไม่มีการนำเข้าข้อมูล');
  },

  resetToDefault: () => {
    localStorage.setItem('SHE_COMPLIANCE_TRUCK_ALARMS_CLEARED_V1', 'true');
    localStorage.setItem('SHE_COMPLIANCE_FATIGUE_RESET_V2', 'true');
    localStorage.setItem('SHE_FATIGUE_FLEET_CLEARED_V2', 'true');
    localStorage.setItem('SHE_VEHICLE_FLEET_CLEARED_V3', 'true');
    localStorage.setItem('SHE_SYSTEM_RESET_ZERO_V1', 'true');

    setStored('VEHICLE_FLEET', []);
    setStored('FATIGUE_VEHICLE_FLEET', []);
    setStored('TRUCK_ALARMS', []);
    setStored('FATIGUE_TRUCK_ALARMS', []);
    setStored('IVMS_ALARMS', []);
    setStored('FATIGUE_ALARMS', []);
    setStored('TRUCK_ALARMS_LAST_UPDATED', 'ยังไม่มีการนำเข้าข้อมูล');
    setStored('FATIGUE_TRUCK_ALARMS_LAST_UPDATED', 'ยังไม่มีการนำเข้าข้อมูล');
    window.location.reload();
  },

  /**
   * Asynchronously hydrates memory cache and notifies callback of IndexedDB values on app startup
   */
  initStorageHydration: async (onHydrated?: (key: string, data: any) => void): Promise<void> => {
    const keysToHydrate = [
      'IVMS_ALARMS',
      'FATIGUE_ALARMS',
      'TRUCK_ALARMS',
      'FATIGUE_TRUCK_ALARMS',
      'TRUCK_SHIPMENTS',
      'VEHICLE_FLEET',
      'FATIGUE_VEHICLE_FLEET',
      'ACCIDENTS',
      'NEARMISSES',
      'RISKS',
      'LEGALS',
      'INSPECTIONS',
      'WORKPERMITS',
      'KPIS',
      'TRAININGS',
      'NEWS',
      'SAFETY_PLANS',
      'CHECKLIST',
      'IMPORT_LOGS',
      'IVMS_LAST_UPDATED',
      'FATIGUE_LAST_UPDATED',
      'TRUCK_ALARMS_LAST_UPDATED',
      'FATIGUE_TRUCK_ALARMS_LAST_UPDATED',
    ];

    for (const key of keysToHydrate) {
      const idbVal = await loadFromIndexedDB(key);
      if (idbVal !== null && idbVal !== undefined) {
        memoryStorageCache.set(key, idbVal);
        try {
          localStorage.setItem(`SHE_COMPLIANCE_${key}`, JSON.stringify(idbVal));
        } catch {}
        if (onHydrated) {
          onHydrated(key, idbVal);
        }
      }
    }
  },

  // Export CSV formatted data for Google Sheets
  generateGoogleSheetsCSV: () => {
    const accidents = getStored<AccidentRecord[]>('ACCIDENTS', INITIAL_ACCIDENTS);
    const nearMisses = getStored<NearMissRecord[]>('NEARMISSES', INITIAL_NEARMISS);
    const legals = getStored<LegalCompliance[]>('LEGALS', INITIAL_LEGAL);
    const inspections = getStored<SafetyInspection[]>('INSPECTIONS', INITIAL_INSPECTIONS);
    const workPermits = getStored<WorkPermit[]>('WORKPERMITS', INITIAL_WORK_PERMITS);
    const trainings = getStored<SafetyTrainingRecord[]>('TRAININGS', INITIAL_TRAININGS);
    const newsList = getStored<SafetyNewsArticle[]>('NEWS', INITIAL_SAFETY_NEWS);
    const safetyPlans = getStored<SafetyPlanItem[]>('SAFETY_PLANS', INITIAL_SAFETY_PLANS);

    let csvContent = '\uFEFF'; // UTF-8 BOM for Excel / Google Sheets Thai text support

    csvContent += '=== แผนงานด้านความปลอดภัยประจำปี (Safety Master Action Plan) ===\n';
    csvContent += 'รหัส,ชื่อแผนงาน,หมวดหมู่,หัวข้อที่เกี่ยวข้อง,เดือนที่วางแผน,วันเริ่ม,วันสิ้นสุด,ผู้รับผิดชอบ,แผนก,งบประมาณตั้ง(บาท),งบใช้จริง(บาท),ความคืบหน้า(%),สถานะ,เป้าหมาย/ตัวชี้วัด,หมายเหตุ\n';
    safetyPlans.forEach(p => {
      csvContent += `"${p.id}","${p.title}","${p.category}","${p.relatedModule}","${p.targetMonths.join('-')}","${p.plannedStartDate}","${p.plannedEndDate}","${p.responsiblePerson}","${p.department}",${p.budgetPlanned},${p.budgetActual},${p.progressPercent}%,"${p.status}","${p.kpiTargetMetric || ''}","${p.notes || ''}"\n`;
    });

    csvContent += '\n=== รายการอุบัติเหตุและอุบัติการณ์ (Accidents & Incidents) ===\n';
    csvContent += 'รหัส,วันที่,เดือน,ฟลีท,กลุ่มสัญญา,พนักงานขับรถ,ทะเบียนรถ,สถานที่,จังหวัด,เวลา,พิกัด HotSpot,ประเภทอุบัติเหตุ,ระดับความรุนแรง,วันหยุดงาน,มูลค่าความเสียหาย(บาท),น้ำมันรั่ว(ลิตร),ความรับผิด,สถานะการขนส่ง,สาเหตุหลัก,รายละเอียด,มาตรการแก้ไข,ผู้รับผิดชอบ,สถานะ\n';
    accidents.forEach(a => {
      csvContent += `"${a.id}","${a.date}","${a.month}","${a.fleet || a.department}","${a.contactGroup || ''}","${a.driverName || ''}","${a.vehiclePlate || ''}","${a.location}","${a.province || ''}","${a.timeOfDay || ''}","${a.hotSpot || ''}","${a.incidentType}","${a.severity}",${a.lostDays},${a.damageCost || 0},${a.fuelLeakLiters || 0},"${a.faultStatus || ''}","${a.transportStatus || ''}","${a.mainCause || a.cause}","${(a.description || '').replace(/"/g, '""')}","${a.correctiveAction}","${a.responsiblePerson}","${a.status}"\n`;
    });

    csvContent += '\n=== รายการเหตุการณ์เกือบเกิดอุบัติเหตุ (Near Miss) ===\n';
    csvContent += 'รหัส,วันที่,เดือน,แผนก,สถานที่,ประเภทอันตราย,ระดับความเสี่ยง,ผู้รายงาน,การแก้ไข,สถานะ,รูปก่อนแก้ไข(Before),รูปหลังแก้ไข(After)\n';
    nearMisses.forEach(n => {
      csvContent += `"${n.id}","${n.date}","${n.month}","${n.department}","${n.location}","${n.hazardType}","${n.riskLevel}","${n.reportedBy}","${n.correctiveAction}","${n.status}","${n.beforeImage || ''}","${n.afterImage || ''}"\n`;
    });

    csvContent += '\n=== รายการตรวจสอบกฎหมาย SHE (Legal Compliance) ===\n';
    csvContent += 'รหัส,หมวดหมู่,ชื่อกฎหมาย,ข้อกำหนด,สถานะความสอดคล้อง,แผนปรับปรุง,ผู้รับผิดชอบ,กำหนดเสร็จ\n';
    legals.forEach(l => {
      csvContent += `"${l.id}","${l.category}","${l.lawTitle}","${l.requirement}","${l.status}","${l.actionPlan}","${l.responsible}","${l.dueDate}"\n`;
    });

    csvContent += '\n=== รายการตรวจประเมินความปลอดภัย (Safety Inspection) ===\n';
    csvContent += 'รหัส,วันที่,พื้นที่,ผู้ตรวจ,หมวดหมู่,คะแนน(%),ข้อพบเห็น,สถานะ\n';
    inspections.forEach(i => {
      csvContent += `"${i.id}","${i.date}","${i.area}","${i.inspector}","${i.category}",${i.scorePercentage}%,"${i.findingDetails}","${i.status}"\n`;
    });

    csvContent += '\n=== ใบอนุญาตทำงานเสี่ยง (Work Permit) ===\n';
    csvContent += 'รหัส,เลขที่ใบงาน,ประเภทงาน,สถานที่,แผนก/ผู้รับเหมา,ผู้ปฏิบัติงาน,วันเริ่ม,วันสิ้นสุด,สถานะ\n';
    workPermits.forEach(w => {
      csvContent += `"${w.id}","${w.permitNo}","${w.permitType}","${w.location}","${w.department}","${w.contractorOrApplicant}","${w.startDate}","${w.endDate}","${w.status}"\n`;
    });

    csvContent += '\n=== บันทึกการฝึกอบรมความปลอดภัย (Safety Training Records) ===\n';
    csvContent += 'รหัส,ชื่อหลักสูตร,หมวดหมู่,วันที่อบรม,ชั่วโมงอบรม,วิทยากร/สถาบัน,สถานที่,แผนกเป้าหมาย,เป้าหมาย(คน),ผ่านจริง(คน),ผ่านทดสอบ(%),สถานะ,หมายเหตุ\n';
    trainings.forEach(t => {
      csvContent += `"${t.id}","${t.courseName}","${t.category}","${t.trainingDate}",${t.durationHours},"${t.trainer}","${t.location}","${t.department}",${t.targetParticipants},${t.actualParticipants},${t.passPercentage}%,"${t.status}","${t.notes || ''}"\n`;
    });

    csvContent += '\n=== ข่าวสารและประกาศด้านความปลอดภัย (Safety News) ===\n';
    csvContent += 'รหัส,วันที่ประกาศ,หัวข้อข่าว,หมวดหมู่,ความสำคัญ,ผู้ประกาศ,สรุปย่อ,เนื้อหา\n';
    newsList.forEach(n => {
      csvContent += `"${n.id}","${n.publishDate}","${n.title}","${n.category}","${n.priority}","${n.author}","${n.summary.replace(/"/g, '""')}","${n.content.replace(/"/g, '""')}"\n`;
    });

    return csvContent;
  }
};

