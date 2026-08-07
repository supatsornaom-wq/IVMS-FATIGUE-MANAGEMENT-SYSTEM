import { google } from "googleapis";

// Initialize Google OAuth Auth Client
export function getGoogleSheetsAuth() {
  return new google.auth.GoogleAuth({
    scopes: [
      "https://www.googleapis.com/auth/spreadsheets",
      "https://www.googleapis.com/auth/drive.file",
      "https://www.googleapis.com/auth/drive",
    ],
  });
}

const SHEET_NAMES = {
  IVMS_ALARMS: "IVMS Alarms",
  FATIGUE_ALARMS: "Fatigue Alarms",
  TRUCK_ALARMS: "Truck Alarms",
  FATIGUE_TRUCK_ALARMS: "Fatigue Truck Alarms",
  VEHICLE_FLEET: "Vehicle Fleet",
  FATIGUE_VEHICLE_FLEET: "Fatigue Vehicle Fleet",
  ACCIDENTS: "Accidents & Incidents",
  NEAR_MISSES: "Near Misses",
  SAFETY_PLANS: "Safety Plans",
  IMPORT_LOGS: "Import Audit Logs",
};

/**
 * Creates a new Google Spreadsheet with all required tabs
 */
export async function createGoogleSpreadsheet(title: string = "SHE Safety & Fleet Data Management System") {
  const auth = getGoogleSheetsAuth();
  const sheets = google.sheets({ version: "v4", auth });

  const resource = {
    properties: {
      title,
    },
    sheets: Object.values(SHEET_NAMES).map((name) => ({
      properties: {
        title: name,
        gridProperties: {
          frozenRowCount: 1,
        },
      },
    })),
  };

  const spreadsheet = await sheets.spreadsheets.create({
    requestBody: resource,
  });

  const spreadsheetId = spreadsheet.data.spreadsheetId;
  const spreadsheetUrl = spreadsheet.data.spreadsheetUrl;

  return {
    spreadsheetId,
    spreadsheetUrl,
  };
}

/**
 * Writes or overwrites all application data into Google Sheets
 */
export async function writeAllDataToGoogleSheets(
  spreadsheetId: string,
  data: {
    ivmsAlarms?: any[];
    fatigueAlarms?: any[];
    truckAlarms?: any[];
    fatigueTruckAlarms?: any[];
    vehicleFleet?: any[];
    fatigueVehicleFleet?: any[];
    accidents?: any[];
    nearMisses?: any[];
    safetyPlans?: any[];
    importLogs?: any[];
  }
) {
  const auth = getGoogleSheetsAuth();
  const sheets = google.sheets({ version: "v4", auth });

  // Helper to safely format cell values
  const fmt = (v: any) => (v === undefined || v === null ? "" : String(v));

  // 1. IVMS Alarms
  const ivmsRows = [
    ["Event ID", "Date", "Month No", "Month", "Year", "Contract Group", "Plate", "Driver Name", "Alarm Type", "Event", "Total Alarm", "Latitude", "Longitude", "Location Name"],
    ...(data.ivmsAlarms || []).map((r) => [
      fmt(r.eventId), fmt(r.eventDate), fmt(r.monthNo), fmt(r.month), fmt(r.year), fmt(r.contractGroup), fmt(r.plate), fmt(r.driverName), fmt(r.alarmType), fmt(r.event), r.totalAlarm || 0, fmt(r.lat), fmt(r.lng), fmt(r.locationName)
    ]),
  ];

  // 2. Fatigue Alarms
  const fatigueRows = [
    ["Event ID", "Date", "Month No", "Month", "Year", "Contract Group", "Plate", "Driver Name", "Alarm Type", "Event", "Total Alarm", "Latitude", "Longitude", "Location Name"],
    ...(data.fatigueAlarms || []).map((r) => [
      fmt(r.eventId), fmt(r.eventDate), fmt(r.monthNo), fmt(r.month), fmt(r.year), fmt(r.contractGroup), fmt(r.plate), fmt(r.driverName), fmt(r.alarmType), fmt(r.event), r.totalAlarm || 0, fmt(r.lat), fmt(r.lng), fmt(r.locationName)
    ]),
  ];

  // 3. Truck Alarms
  const truckRows = [
    ["ID", "Date", "Month No", "Month", "Year", "Contract Group", "Plate", "Driver Name", "Alarm Type", "Event", "Total Alarm", "Total Mileage Km", "Imported At"],
    ...(data.truckAlarms || []).map((r) => [
      fmt(r.id), fmt(r.eventDate), fmt(r.monthNo), fmt(r.month), fmt(r.year), fmt(r.contractGroup), fmt(r.plate), fmt(r.driverName), fmt(r.alarmType), fmt(r.event), r.totalAlarm || 0, r.totalMileageKm || 0, fmt(r.importedAt)
    ]),
  ];

  // 4. Fatigue Truck Alarms
  const fatigueTruckRows = [
    ["ID", "Date", "Month No", "Month", "Year", "Contract Group", "Plate", "Driver Name", "Alarm Type", "Event", "Total Alarm", "Total Mileage Km", "Imported At"],
    ...(data.fatigueTruckAlarms || []).map((r) => [
      fmt(r.id), fmt(r.eventDate), fmt(r.monthNo), fmt(r.month), fmt(r.year), fmt(r.contractGroup), fmt(r.plate), fmt(r.driverName), fmt(r.alarmType), fmt(r.event), r.totalAlarm || 0, r.totalMileageKm || 0, fmt(r.importedAt)
    ]),
  ];

  // 5. Vehicle Fleet
  const fleetRows = [
    ["Plate", "Type", "Contract Group", "Driver Name", "Total Mileage Km", "Total Alarms", "Last Inspection Date", "Status"],
    ...(data.vehicleFleet || []).map((r) => [
      fmt(r.plate), fmt(r.type), fmt(r.contractGroup), fmt(r.driverName), r.totalMileageKm || 0, r.totalAlarms || 0, fmt(r.lastInspectionDate), fmt(r.status)
    ]),
  ];

  // 6. Fatigue Vehicle Fleet
  const fatigueFleetRows = [
    ["Plate", "Type", "Contract Group", "Driver Name", "Total Mileage Km", "Total Alarms", "Last Inspection Date", "Status"],
    ...(data.fatigueVehicleFleet || []).map((r) => [
      fmt(r.plate), fmt(r.type), fmt(r.contractGroup), fmt(r.driverName), r.totalMileageKm || 0, r.totalAlarms || 0, fmt(r.lastInspectionDate), fmt(r.status)
    ]),
  ];

  // 7. Accidents
  const accidentRows = [
    ["ID", "Date", "Month", "Department", "Fleet", "Contract Group", "Driver Name", "Vehicle Plate", "Location", "Province", "Time of Day", "HotSpot", "Incident Type", "Severity", "Lost Days", "Damage Cost", "Fuel Leak Liters", "Fault Status", "Transport Status", "Main Cause", "Description", "Corrective Action", "Responsible Person", "Status"],
    ...(data.accidents || []).map((r) => [
      fmt(r.id), fmt(r.date), fmt(r.month), fmt(r.department), fmt(r.fleet), fmt(r.contactGroup), fmt(r.driverName), fmt(r.vehiclePlate), fmt(r.location), fmt(r.province), fmt(r.timeOfDay), fmt(r.hotSpot), fmt(r.incidentType), fmt(r.severity), r.lostDays || 0, r.damageCost || 0, r.fuelLeakLiters || 0, fmt(r.faultStatus), fmt(r.transportStatus), fmt(r.mainCause || r.cause), fmt(r.description), fmt(r.correctiveAction), fmt(r.responsiblePerson), fmt(r.status)
    ]),
  ];

  // 8. Near Misses
  const nearMissRows = [
    ["ID", "Date", "Month", "Department", "Location", "Hazard Type", "Risk Level", "Reported By", "Corrective Action", "Status", "Before Image", "After Image"],
    ...(data.nearMisses || []).map((r) => [
      fmt(r.id), fmt(r.date), fmt(r.month), fmt(r.department), fmt(r.location), fmt(r.hazardType), fmt(r.riskLevel), fmt(r.reportedBy), fmt(r.correctiveAction), fmt(r.status), fmt(r.beforeImage), fmt(r.afterImage)
    ]),
  ];

  // 9. Safety Plans
  const planRows = [
    ["ID", "Title", "Category", "Related Module", "Target Months", "Planned Start Date", "Planned End Date", "Responsible Person", "Department", "Budget Planned", "Budget Actual", "Progress Percent", "Status", "KPI Target Metric", "Notes"],
    ...(data.safetyPlans || []).map((r) => [
      fmt(r.id), fmt(r.title), fmt(r.category), fmt(r.relatedModule), Array.isArray(r.targetMonths) ? r.targetMonths.join(",") : fmt(r.targetMonths), fmt(r.plannedStartDate), fmt(r.plannedEndDate), fmt(r.responsiblePerson), fmt(r.department), r.budgetPlanned || 0, r.budgetActual || 0, r.progressPercent || 0, fmt(r.status), fmt(r.kpiTargetMetric), fmt(r.notes)
    ]),
  ];

  // 10. Import Audit Logs
  const logRows = [
    ["ID", "Timestamp", "System Name", "File Name", "Record Count", "Added Count", "Updated Count", "Status", "Details"],
    ...(data.importLogs || []).map((r) => [
      fmt(r.id), fmt(r.timestamp), fmt(r.systemName), fmt(r.fileName), r.recordCount || 0, r.addedCount || 0, r.updatedCount || 0, fmt(r.status), fmt(r.details)
    ]),
  ];

  // Perform clear & batch update for each sheet
  const valueData = [
    { range: `'${SHEET_NAMES.IVMS_ALARMS}'!A1`, values: ivmsRows },
    { range: `'${SHEET_NAMES.FATIGUE_ALARMS}'!A1`, values: fatigueRows },
    { range: `'${SHEET_NAMES.TRUCK_ALARMS}'!A1`, values: truckRows },
    { range: `'${SHEET_NAMES.FATIGUE_TRUCK_ALARMS}'!A1`, values: fatigueTruckRows },
    { range: `'${SHEET_NAMES.VEHICLE_FLEET}'!A1`, values: fleetRows },
    { range: `'${SHEET_NAMES.FATIGUE_VEHICLE_FLEET}'!A1`, values: fatigueFleetRows },
    { range: `'${SHEET_NAMES.ACCIDENTS}'!A1`, values: accidentRows },
    { range: `'${SHEET_NAMES.NEAR_MISSES}'!A1`, values: nearMissRows },
    { range: `'${SHEET_NAMES.SAFETY_PLANS}'!A1`, values: planRows },
    { range: `'${SHEET_NAMES.IMPORT_LOGS}'!A1`, values: logRows },
  ];

  // Ensure sheet tabs exist before writing
  try {
    const meta = await sheets.spreadsheets.get({ spreadsheetId });
    const existingTitles = new Set(meta.data.sheets?.map((s) => s.properties?.title) || []);

    const missingTabs = Object.values(SHEET_NAMES).filter((name) => !existingTitles.has(name));
    if (missingTabs.length > 0) {
      await sheets.spreadsheets.batchUpdate({
        spreadsheetId,
        requestBody: {
          requests: missingTabs.map((title) => ({
            addSheet: { properties: { title, gridProperties: { frozenRowCount: 1 } } },
          })),
        },
      });
    }
  } catch (err) {
    console.warn("Notice checking sheet tabs:", err);
  }

  // Clear existing content and batch write new content
  for (const item of valueData) {
    try {
      const sheetName = item.range.split("!")[0].replace(/'/g, "");
      await sheets.spreadsheets.values.clear({
        spreadsheetId,
        range: `'${sheetName}'!A1:Z100000`,
      });
    } catch (clearErr) {
      console.warn("Clear sheet notice:", clearErr);
    }
  }

  await sheets.spreadsheets.values.batchUpdate({
    spreadsheetId,
    requestBody: {
      valueInputOption: "USER_ENTERED",
      data: valueData,
    },
  });

  return {
    success: true,
    spreadsheetUrl: `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`,
  };
}

/**
 * Reads all data from Google Sheets and parses back into structured JSON objects
 */
export async function readAllDataFromGoogleSheets(spreadsheetId: string) {
  const auth = getGoogleSheetsAuth();
  const sheets = google.sheets({ version: "v4", auth });

  const ranges = Object.values(SHEET_NAMES).map((name) => `'${name}'!A1:Z100000`);

  const response = await sheets.spreadsheets.values.batchGet({
    spreadsheetId,
    ranges,
  });

  const valueRanges = response.data.valueRanges || [];
  const getSheetValues = (sheetTitle: string): any[][] => {
    const found = valueRanges.find((r) => r.range && r.range.includes(sheetTitle));
    return found && found.values ? found.values : [];
  };

  // Helper to map rows skipping header (index 0)
  const parseRows = <T>(rows: any[][], mapper: (row: any[]) => T | null): T[] => {
    if (!rows || rows.length <= 1) return [];
    const results: T[] = [];
    for (let i = 1; i < rows.length; i++) {
      const mapped = mapper(rows[i]);
      if (mapped) results.push(mapped);
    }
    return results;
  };

  // 1. IVMS Alarms
  const ivmsAlarms = parseRows(getSheetValues(SHEET_NAMES.IVMS_ALARMS), (r) => {
    if (!r[6] && !r[7] && !r[9]) return null; // Needs plate or driver or event
    return {
      eventId: r[0] || undefined,
      eventDate: r[1] || undefined,
      monthNo: Number(r[2]) || 1,
      month: r[3] || "JAN",
      year: Number(r[4]) || 2026,
      contractGroup: r[5] || "COD-CLEAN/FUEL-SOUTH",
      plate: r[6] || "-",
      driverName: r[7] || "-",
      alarmType: r[8] || "Abnormal alarm",
      event: r[9] || "",
      totalAlarm: Number(r[10]) || 1,
      lat: r[11] ? Number(r[11]) : undefined,
      lng: r[12] ? Number(r[12]) : undefined,
      locationName: r[13] || undefined,
    };
  });

  // 2. Fatigue Alarms
  const fatigueAlarms = parseRows(getSheetValues(SHEET_NAMES.FATIGUE_ALARMS), (r) => {
    if (!r[6] && !r[7] && !r[9]) return null;
    return {
      eventId: r[0] || undefined,
      eventDate: r[1] || undefined,
      monthNo: Number(r[2]) || 1,
      month: r[3] || "JAN",
      year: Number(r[4]) || 2026,
      contractGroup: r[5] || "COD-CLEAN/FUEL-SOUTH",
      plate: r[6] || "-",
      driverName: r[7] || "-",
      alarmType: r[8] || "Fatigue",
      event: r[9] || "",
      totalAlarm: Number(r[10]) || 1,
      lat: r[11] ? Number(r[11]) : undefined,
      lng: r[12] ? Number(r[12]) : undefined,
      locationName: r[13] || undefined,
    };
  });

  // 3. Truck Alarms
  const truckAlarms = parseRows(getSheetValues(SHEET_NAMES.TRUCK_ALARMS), (r) => {
    if (!r[6] && !r[7]) return null;
    return {
      id: r[0] || `TAR-${Date.now()}`,
      eventDate: r[1] || undefined,
      monthNo: Number(r[2]) || 1,
      month: r[3] || "JAN",
      year: Number(r[4]) || 2026,
      contractGroup: r[5] || "COD-CLEAN/FUEL-SOUTH",
      plate: r[6] || "-",
      driverName: r[7] || "-",
      alarmType: r[8] || "Abnormal alarm",
      event: r[9] || "",
      totalAlarm: Number(r[10]) || 0,
      totalMileageKm: Number(r[11]) || 0,
      importedAt: r[12] || "",
    };
  });

  // 4. Fatigue Truck Alarms
  const fatigueTruckAlarms = parseRows(getSheetValues(SHEET_NAMES.FATIGUE_TRUCK_ALARMS), (r) => {
    if (!r[6] && !r[7]) return null;
    return {
      id: r[0] || `FTAR-${Date.now()}`,
      eventDate: r[1] || undefined,
      monthNo: Number(r[2]) || 1,
      month: r[3] || "JAN",
      year: Number(r[4]) || 2026,
      contractGroup: r[5] || "COD-CLEAN/FUEL-SOUTH",
      plate: r[6] || "-",
      driverName: r[7] || "-",
      alarmType: r[8] || "Fatigue",
      event: r[9] || "",
      totalAlarm: Number(r[10]) || 0,
      totalMileageKm: Number(r[11]) || 0,
      importedAt: r[12] || "",
    };
  });

  // 5. Vehicle Fleet
  const vehicleFleet = parseRows(getSheetValues(SHEET_NAMES.VEHICLE_FLEET), (r) => {
    if (!r[0]) return null; // Needs plate
    return {
      plate: r[0],
      type: r[1] || "รถหัวลากเทรลเลอร์",
      contractGroup: r[2] || "COD-CLEAN/FUEL-SOUTH",
      driverName: r[3] || "-",
      totalMileageKm: Number(r[4]) || 0,
      totalAlarms: Number(r[5]) || 0,
      lastInspectionDate: r[6] || new Date().toISOString().split("T")[0],
      status: (r[7] as any) || "พร้อมใช้งาน",
    };
  });

  // 6. Fatigue Vehicle Fleet
  const fatigueVehicleFleet = parseRows(getSheetValues(SHEET_NAMES.FATIGUE_VEHICLE_FLEET), (r) => {
    if (!r[0]) return null;
    return {
      plate: r[0],
      type: r[1] || "รถหัวลากเทรลเลอร์",
      contractGroup: r[2] || "COD-CLEAN/FUEL-SOUTH",
      driverName: r[3] || "-",
      totalMileageKm: Number(r[4]) || 0,
      totalAlarms: Number(r[5]) || 0,
      lastInspectionDate: r[6] || new Date().toISOString().split("T")[0],
      status: (r[7] as any) || "พร้อมใช้งาน",
    };
  });

  // 7. Accidents
  const accidents = parseRows(getSheetValues(SHEET_NAMES.ACCIDENTS), (r) => {
    if (!r[0] && !r[1]) return null;
    return {
      id: r[0] || `ACC-${Date.now()}`,
      date: r[1] || "",
      month: r[2] || "",
      department: r[3] || "",
      fleet: r[4] || "",
      contactGroup: r[5] || "",
      driverName: r[6] || "",
      vehiclePlate: r[7] || "",
      location: r[8] || "",
      province: r[9] || "",
      timeOfDay: r[10] || "",
      hotSpot: r[11] || "",
      incidentType: (r[12] as any) || "อุบัติเหตุจากการขนส่ง (Transport Accident)",
      severity: (r[13] as any) || "เล็กน้อย (Low)",
      lostDays: Number(r[14]) || 0,
      damageCost: Number(r[15]) || 0,
      fuelLeakLiters: Number(r[16]) || 0,
      faultStatus: (r[17] as any) || "ฝ่ายเราเป็นฝ่ายถูก",
      transportStatus: (r[18] as any) || "ขณะขนส่ง (In-Transit)",
      mainCause: r[19] || "",
      description: r[20] || "",
      correctiveAction: r[21] || "",
      responsiblePerson: r[22] || "",
      status: (r[23] as any) || "รอดำเนินการ",
    };
  });

  // 8. Near Misses
  const nearMisses = parseRows(getSheetValues(SHEET_NAMES.NEAR_MISSES), (r) => {
    if (!r[0] && !r[1]) return null;
    return {
      id: r[0] || `NM-${Date.now()}`,
      date: r[1] || "",
      month: r[2] || "",
      department: r[3] || "",
      location: r[4] || "",
      hazardType: r[5] || "",
      riskLevel: (r[6] as any) || "ปานกลาง",
      reportedBy: r[7] || "",
      correctiveAction: r[8] || "",
      status: (r[9] as any) || "รอดำเนินการ",
      beforeImage: r[10] || undefined,
      afterImage: r[11] || undefined,
    };
  });

  // 9. Safety Plans
  const safetyPlans = parseRows(getSheetValues(SHEET_NAMES.SAFETY_PLANS), (r) => {
    if (!r[0] && !r[1]) return null;
    return {
      id: r[0] || `PLAN-${Date.now()}`,
      title: r[1] || "",
      category: (r[2] as any) || "1. การบริหารจัดการและเป้าหมายความปลอดภัย (Safety Policy & Management)",
      relatedModule: (r[3] as any) || "IVMS",
      targetMonths: r[4] ? r[4].split(",") : [],
      plannedStartDate: r[5] || "",
      plannedEndDate: r[6] || "",
      responsiblePerson: r[7] || "",
      department: r[8] || "",
      budgetPlanned: Number(r[9]) || 0,
      budgetActual: Number(r[10]) || 0,
      progressPercent: Number(r[11]) || 0,
      status: (r[12] as any) || "ยังไม่เริ่ม",
      kpiTargetMetric: r[13] || undefined,
      notes: r[14] || undefined,
    };
  });

  // 10. Import Audit Logs
  const importLogs = parseRows(getSheetValues(SHEET_NAMES.IMPORT_LOGS), (r) => {
    if (!r[0] && !r[1]) return null;
    return {
      id: r[0] || `LOG-${Date.now()}`,
      timestamp: r[1] || "",
      systemName: (r[2] as any) || "IVMS",
      fileName: r[3] || "",
      recordCount: Number(r[4]) || 0,
      addedCount: Number(r[5]) || 0,
      updatedCount: Number(r[6]) || 0,
      status: (r[7] as any) || "SUCCESS",
      details: r[8] || "",
    };
  });

  return {
    ivmsAlarms,
    fatigueAlarms,
    truckAlarms,
    fatigueTruckAlarms,
    vehicleFleet,
    fatigueVehicleFleet,
    accidents,
    nearMisses,
    safetyPlans,
    importLogs,
  };
}
