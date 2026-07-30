import { SHEStorage } from '../utils/storage';

export const SHE_SHEET_TABS = [
  'แผนงานความปลอดภัย',
  'อุบัติเหตุและอุบัติการณ์',
  'Near Miss',
  'การประเมินความเสี่ยง',
  'กฎหมาย SHE',
  'ผลการตรวจความปลอดภัย',
  'ใบอนุญาตทำงานเสี่ยง',
  'บันทึกการฝึกอบรม',
  'ตัวชี้วัด KPI',
  'ข่าวสารความปลอดภัย',
];

const SPREADSHEET_ID_KEY = 'SHE_GOOGLE_SPREADSHEET_ID';
const AUTO_SYNC_KEY = 'SHE_GOOGLE_AUTO_SYNC';

/**
 * Extracts pure Spreadsheet ID if the user pasted a full Google Sheets URL
 */
export const extractSpreadsheetId = (input: string): string => {
  if (!input) return '';
  const trimmed = input.trim();
  const match = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
  if (match && match[1]) {
    return match[1];
  }
  return trimmed;
};

export const getSavedSpreadsheetId = (): string => {
  const saved = localStorage.getItem(SPREADSHEET_ID_KEY) || '';
  return extractSpreadsheetId(saved);
};

export const setSavedSpreadsheetId = (id: string): void => {
  const cleanId = extractSpreadsheetId(id);
  if (cleanId) {
    localStorage.setItem(SPREADSHEET_ID_KEY, cleanId);
  } else {
    localStorage.removeItem(SPREADSHEET_ID_KEY);
  }
};

export const getAutoSyncSetting = (): boolean => {
  return localStorage.getItem(AUTO_SYNC_KEY) === 'true';
};

export const setAutoSyncSetting = (enabled: boolean): void => {
  localStorage.setItem(AUTO_SYNC_KEY, enabled ? 'true' : 'false');
};

/**
 * Sanitizes cell values to prevent Google Sheets 50,000 char limit errors (e.g. from Base64 images or giant strings)
 */
export const sanitizeCellValue = (val: any): string | number => {
  if (val === null || val === undefined) return '';
  if (typeof val === 'number') return val;
  const str = String(val);

  // If it's a Base64 image or data URI, convert to friendly descriptive string
  if (str.startsWith('data:image/') || str.startsWith('data:application/')) {
    return '[มีไฟล์รูปภาพแนบอยู่ในระบบ SHE]';
  }

  // Google Sheets cell character limit is 50,000. Truncate safely at 45,000 characters.
  if (str.length > 45000) {
    return str.substring(0, 45000) + '... (ข้อความถูกตัดทอนเนื่องจากเกินขีดจำกัด 50,000 ตัวอักษรของ Google Sheets)';
  }

  return str;
};

/**
 * Creates a new Google Spreadsheet with all required tabs for SHE Compliance
 */
export const createSHESpreadsheet = async (
  accessToken: string,
  title = 'ระบบบริหารความปลอดภัย SHE (SHE Compliance Dashboard)'
): Promise<{ spreadsheetId: string; spreadsheetUrl: string }> => {
  const sheets = SHE_SHEET_TABS.map((tabTitle) => ({
    properties: { title: tabTitle },
  }));

  const response = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: { title },
      sheets,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    console.error('Error creating spreadsheet:', errText);
    if (response.status === 401 || response.status === 403) {
      throw new Error('สิทธิ์การใช้งานหมดอายุหรือสิทธิ์ไม่เพียงพอ กรุณากด "Sign in with Google" ใหม่อีกครั้ง');
    }
    throw new Error('ไม่สามารถสร้าง Google Sheet ใหม่ได้ โปรดตรวจสอบสิทธิ์ของคุณ');
  }

  const data = await response.json();
  const spreadsheetId = data.spreadsheetId;
  const spreadsheetUrl = data.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${spreadsheetId}`;

  setSavedSpreadsheetId(spreadsheetId);
  return { spreadsheetId, spreadsheetUrl };
};

/**
 * Get existing spreadsheet metadata to check available tabs
 */
export const getSpreadsheetMetadata = async (
  accessToken: string,
  spreadsheetId: string
) => {
  const cleanId = extractSpreadsheetId(spreadsheetId);
  const response = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${cleanId}?fields=sheets.properties.title,properties.title`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok) {
    const errText = await response.text();
    console.error('Error fetching spreadsheet metadata:', errText);
    if (response.status === 401 || response.status === 403) {
      throw new Error('สิทธิ์การเข้าถึง Google หมดอายุ กรุณากด Sign in with Google เพื่อเข้าสู่ระบบใหม่');
    }
    throw new Error('ไม่สามารถเข้าถึง Google Sheet นี้ได้ โปรดตรวจสอบว่า Spreadsheet ID / URL ถูกต้อง และเปิดสิทธิ์แชร์แล้ว');
  }

  return response.json();
};

/**
 * Ensure missing sheet tabs exist in an existing Google Sheet
 */
export const ensureSheetTabsExist = async (
  accessToken: string,
  spreadsheetId: string
) => {
  const cleanId = extractSpreadsheetId(spreadsheetId);
  const metadata = await getSpreadsheetMetadata(accessToken, cleanId);
  const existingTitles = new Set(
    (metadata.sheets || []).map((s: any) => s.properties.title)
  );

  const missingTabs = SHE_SHEET_TABS.filter((tab) => !existingTitles.has(tab));

  if (missingTabs.length > 0) {
    const requests = missingTabs.map((tabTitle) => ({
      addSheet: {
        properties: { title: tabTitle },
      },
    }));

    const res = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${cleanId}:batchUpdate`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ requests }),
      }
    );

    if (!res.ok) {
      const errText = await res.text();
      console.error('Error adding missing tabs:', errText);
    }
  }
};

/**
 * Write value matrix to a specific tab
 */
const writeSheetValues = async (
  accessToken: string,
  spreadsheetId: string,
  tabName: string,
  values: (string | number)[][]
) => {
  const cleanId = extractSpreadsheetId(spreadsheetId);
  const rangeToClear = `'${tabName}'!A1:Z1000`;
  const rangeToWrite = `'${tabName}'!A1`;

  // Sanitize all cell values before sending to Google Sheets API
  const sanitizedValues = values.map((row) =>
    row.map((cell) => sanitizeCellValue(cell))
  );

  // Clear existing content in tab first
  const clearUrl = `https://sheets.googleapis.com/v4/spreadsheets/${cleanId}/values/${encodeURIComponent(rangeToClear)}:clear`;
  const clearRes = await fetch(clearUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
  });

  if (!clearRes.ok) {
    const errText = await clearRes.text();
    console.error(`Error clearing tab ${tabName}:`, errText);
  }

  // Write new values
  const writeUrl = `https://sheets.googleapis.com/v4/spreadsheets/${cleanId}/values/${encodeURIComponent(rangeToWrite)}?valueInputOption=USER_ENTERED`;

  const response = await fetch(writeUrl, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      range: rangeToWrite,
      majorDimension: 'ROWS',
      values: sanitizedValues,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    console.error(`Error writing sheet values for tab ${tabName}:`, errText);
    throw new Error(`ไม่สามารถอัปเดตหน้า '${tabName}' ได้: ${errText}`);
  }
};

/**
 * Synchronize all current SHE compliance storage data into Google Sheets
 */
export const syncAllSHEDataToGoogleSheet = async (
  accessToken: string,
  spreadsheetIdInput: string
): Promise<{ success: boolean; syncedAt: string }> => {
  const cleanId = extractSpreadsheetId(spreadsheetIdInput);

  if (!cleanId) {
    throw new Error('กรุณาเลือกหรือสร้าง Google Sheet ก่อนทำการซิงค์');
  }

  // Ensure missing tabs are added if user gave an existing blank sheet
  await ensureSheetTabsExist(accessToken, cleanId);

  // Helper for image format display
  const formatImageField = (imgStr?: string) => {
    if (!imgStr) return '';
    if (imgStr.startsWith('data:image/')) return '[รูปภาพแนบในระบบ SHE]';
    return imgStr;
  };

  // 1. แผนงานความปลอดภัย
  const safetyPlans = SHEStorage.getSafetyPlans();
  const safetyPlanValues: (string | number)[][] = [
    [
      'รหัสแผนงาน',
      'ชื่อแผนงาน',
      'หมวดหมู่',
      'ระบบที่เกี่ยวข้อง',
      'เดือนที่วางแผน',
      'วันเริ่ม',
      'วันสิ้นสุด',
      'ผู้รับผิดชอบ',
      'แผนก/พื้นที่',
      'งบประมาณตั้ง (บาท)',
      'งบใช้จริง (บาท)',
      'ความคืบหน้า (%)',
      'สถานะ',
      'ตัวชี้วัด/เป้าหมาย',
      'หมายเหตุ',
    ],
    ...safetyPlans.map((p) => [
      p.id,
      p.title,
      p.category,
      p.relatedModule,
      p.targetMonths.join('-'),
      p.plannedStartDate,
      p.plannedEndDate,
      p.responsiblePerson,
      p.department,
      p.budgetPlanned,
      p.budgetActual,
      p.progressPercent,
      p.status,
      p.kpiTargetMetric || '',
      p.notes || '',
    ]),
  ];
  await writeSheetValues(accessToken, cleanId, 'แผนงานความปลอดภัย', safetyPlanValues);

  // 2. อุบัติเหตุและอุบัติการณ์
  const accidents = SHEStorage.getAccidents();
  const accidentValues: (string | number)[][] = [
    [
      'รหัส',
      'วันที่เกิดเหตุ',
      'เดือน',
      'ฟลีท (Fleet)',
      'กลุ่มสัญญา/ผลิตภัณฑ์',
      'พนักงานขับรถ',
      'ทะเบียนรถ',
      'สถานที่เกิดเหตุ',
      'จังหวัด',
      'เวลาที่เกิดเหตุ',
      'พิกัด HotSpot',
      'ประเภทอุบัติเหตุ',
      'ระดับความรุนแรง',
      'จำนวนวันหยุดงาน (LTI Days)',
      'มูลค่าความเสียหาย (บาท)',
      'ปริมาณน้ำมันรั่วไหล (ลิตร)',
      'ผลตัดสินความรับผิด',
      'สถานะการขนส่ง',
      'รายละเอียดเหตุการณ์',
      'สาเหตุหลัก',
      'มาตรการป้องกันและแก้ไข',
      'ผู้รับผิดชอบ',
      'สถานะ',
    ],
    ...accidents.map((a) => [
      a.id,
      a.date,
      a.month,
      a.fleet || a.department,
      a.contactGroup || '',
      a.driverName || '',
      a.vehiclePlate || '',
      a.location,
      a.province || '',
      a.timeOfDay || '',
      a.hotSpot || '',
      a.incidentType,
      a.severity,
      a.lostDays,
      a.damageCost || 0,
      a.fuelLeakLiters || 0,
      a.faultStatus || '',
      a.transportStatus || '',
      a.description || '',
      a.mainCause || a.cause,
      a.correctiveAction,
      a.responsiblePerson,
      a.status,
    ]),
  ];
  await writeSheetValues(accessToken, cleanId, 'อุบัติเหตุและอุบัติการณ์', accidentValues);

  // 3. Near Miss
  const nearMisses = SHEStorage.getNearMisses();
  const nearMissValues: (string | number)[][] = [
    [
      'รหัส',
      'วันที่พบ',
      'เดือน',
      'แผนก',
      'สถานที่',
      'ประเภทอันตราย/สภาพไม่ปลอดภัย',
      'รายละเอียด',
      'ระดับความเสี่ยง',
      'ผู้รายงาน',
      'การดำเนินการแก้ไข',
      'สถานะ',
      'รูปก่อนแก้ไข',
      'รูปหลังแก้ไข',
    ],
    ...nearMisses.map((n) => [
      n.id,
      n.date,
      n.month,
      n.department,
      n.location,
      n.hazardType,
      n.description,
      n.riskLevel,
      n.reportedBy,
      n.correctiveAction,
      n.status,
      formatImageField(n.beforeImage),
      formatImageField(n.afterImage),
    ]),
  ];
  await writeSheetValues(accessToken, cleanId, 'Near Miss', nearMissValues);

  // 4. การประเมินความเสี่ยง
  const risks = SHEStorage.getRisks();
  const riskValues: (string | number)[][] = [
    [
      'รหัส',
      'กิจกรรม / กระบวนการงาน',
      'แผนก / พื้นที่',
      'อันตรายที่อาจเกิดขึ้น',
      'ระดับความเสี่ยงก่อนควบคุม',
      'มาตรการควบคุมและป้องกัน',
      'ระดับความเสี่ยงหลังควบคุม',
      'ผู้ประเมิน',
      'วันที่ทบทวนล่าสุด',
      'สถานะ',
    ],
    ...risks.map((r) => [
      r.id,
      r.activity,
      r.department,
      r.hazard,
      r.riskBefore,
      r.controlMeasure,
      r.riskAfter,
      r.assessor,
      r.reviewDate,
      r.status,
    ]),
  ];
  await writeSheetValues(accessToken, cleanId, 'การประเมินความเสี่ยง', riskValues);

  // 5. กฎหมาย SHE
  const legals = SHEStorage.getLegals();
  const legalValues: (string | number)[][] = [
    [
      'รหัส',
      'หมวดหมู่กฎหมาย',
      'ชื่อกฎหมาย / กฎกระทรวง',
      'ข้อกำหนดตามกฎหมาย',
      'สถานะความสอดคล้อง',
      'รายละเอียดข้อบกพร่อง / Gap',
      'แผนงานปรับปรุง',
      'ผู้รับผิดชอบ',
      'กำหนดเสร็จสิ้น',
    ],
    ...legals.map((l) => [
      l.id,
      l.category,
      l.lawTitle,
      l.requirement,
      l.status,
      l.gapDetails || '',
      l.actionPlan,
      l.responsible,
      l.dueDate,
    ]),
  ];
  await writeSheetValues(accessToken, cleanId, 'กฎหมาย SHE', legalValues);

  // 6. ผลการตรวจความปลอดภัย
  const inspections = SHEStorage.getInspections();
  const inspectionValues: (string | number)[][] = [
    [
      'รหัสการตรวจ',
      'วันที่ตรวจ',
      'เดือน',
      'พื้นที่ / โซนที่ตรวจ',
      'ผู้ตรวจประเมิน',
      'ประเภทการตรวจ',
      'จำนวนรายการตรวจทั้งหมด',
      'จำนวนรายการที่ผ่าน',
      'คะแนนความปลอดภัย (%)',
      'ข้อพบเห็นและรายละเอียดแก้ไข',
      'สถานะ',
    ],
    ...inspections.map((i) => [
      i.id,
      i.date,
      i.month,
      i.area,
      i.inspector,
      i.category,
      i.totalCheck,
      i.passCheck,
      `${i.scorePercentage}%`,
      i.findingDetails,
      i.status,
    ]),
  ];
  await writeSheetValues(accessToken, cleanId, 'ผลการตรวจความปลอดภัย', inspectionValues);

  // 7. ใบอนุญาตทำงานเสี่ยง
  const workPermits = SHEStorage.getWorkPermits();
  const workPermitValues: (string | number)[][] = [
    [
      'รหัส',
      'เลขที่ใบอนุญาต (Permit No.)',
      'ประเภทงานเสี่ยงสูง',
      'สถานที่ปฏิบัติงาน',
      'แผนก / บริษัทผู้รับเหมา',
      'ผู้ปฏิบัติงาน / ผู้ขออนุญาต',
      'วันที่/เวลา เริ่มต้น',
      'วันที่/เวลา สิ้นสุด',
      'ผู้อนุมัติใบงาน',
      'สถานะ',
    ],
    ...workPermits.map((w) => [
      w.id,
      w.permitNo,
      w.permitType,
      w.location,
      w.department,
      w.contractorOrApplicant,
      w.startDate,
      w.endDate,
      w.approver,
      w.status,
    ]),
  ];
  await writeSheetValues(accessToken, cleanId, 'ใบอนุญาตทำงานเสี่ยง', workPermitValues);

  // 8. บันทึกการฝึกอบรม
  const trainings = SHEStorage.getTrainings();
  const trainingValues: (string | number)[][] = [
    [
      'รหัสหลักสูตร',
      'ชื่อหลักสูตรอบรม',
      'หมวดหมู่หลักสูตร',
      'วันที่อบรม',
      'ระยะเวลา (ชั่วโมง)',
      'วิทยากร / สถาบัน',
      'สถานที่จัดอบรม',
      'แผนกเป้าหมาย',
      'เป้าหมายผู้เข้าร่วม (คน)',
      'ผู้เข้าร่วมจริง (คน)',
      'อัตราการผ่านทดสอบ (%)',
      'สถานะหลักสูตร',
      'หมายเหตุเพิ่มเติม',
    ],
    ...trainings.map((t) => [
      t.id,
      t.courseName,
      t.category,
      t.trainingDate,
      t.durationHours,
      t.trainer,
      t.location,
      t.department,
      t.targetParticipants,
      t.actualParticipants,
      `${t.passPercentage}%`,
      t.status,
      t.notes || '',
    ]),
  ];
  await writeSheetValues(accessToken, cleanId, 'บันทึกการฝึกอบรม', trainingValues);

  // 9. ตัวชี้วัด KPI
  const kpis = SHEStorage.getKPIs();
  const kpiValues: (string | number)[][] = [
    [
      'เดือน',
      'ชื่อเดือน',
      'ชั่วโมงทำงานปลอดภัย (Safe Man-Hours)',
      'เป้าหมาย LTI (ครั้ง)',
      'เกิดขึ้นจริง LTI (ครั้ง)',
      'เป้าหมาย NLTI (ครั้ง)',
      'เกิดขึ้นจริง NLTI (ครั้ง)',
      'จำนวนการรายงาน Near Miss (เรื่อง)',
      'คะแนนการตรวจความปลอดภัยเฉลี่ย (%)',
      'ชั่วโมงอบรมเป้าหมาย (ชั่วโมง)',
      'ชั่วโมงอบรมทำได้จริง (ชั่วโมง)',
      'อัตราสอดคล้องกฎหมาย (%)',
    ],
    ...kpis.map((k) => [
      k.month,
      k.monthName,
      k.safeManHours,
      k.targetLTI,
      k.actualLTI,
      k.targetNLTI,
      k.actualNLTI,
      k.nearMissReported,
      `${k.inspectionScoreAvg}%`,
      k.trainingHoursTarget,
      k.trainingHoursActual,
      `${k.legalCompliancePercent}%`,
    ]),
  ];
  await writeSheetValues(accessToken, cleanId, 'ตัวชี้วัด KPI', kpiValues);

  // 10. ข่าวสารความปลอดภัย
  const newsList = SHEStorage.getNews();
  const newsValues: (string | number)[][] = [
    [
      'รหัส',
      'วันที่ประกาศ',
      'หัวข้อข่าวสาร',
      'หมวดหมู่',
      'ระดับความสำคัญ',
      'ผู้ประกาศ',
      'สรุปเนื้อหาสำคัญ',
      'รายละเอียดฉบับเต็ม',
    ],
    ...newsList.map((n) => [
      n.id,
      n.publishDate,
      n.title,
      n.category,
      n.priority,
      n.author,
      n.summary,
      n.content,
    ]),
  ];
  await writeSheetValues(accessToken, cleanId, 'ข่าวสารความปลอดภัย', newsValues);

  const syncedAt = new Date().toLocaleString('th-TH');
  return { success: true, syncedAt };
};
