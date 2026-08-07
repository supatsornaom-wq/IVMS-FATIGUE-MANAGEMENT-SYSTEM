import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import * as XLSX from "xlsx";
import dotenv from "dotenv";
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
} from "./src/utils/alarmUtils";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // API Health Check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Google Sheets API: Create New Spreadsheet
  app.post("/api/sheets/create", async (req, res) => {
    try {
      const { createGoogleSpreadsheet } = await import("./server/googleSheets");
      const { title } = req.body;
      const result = await createGoogleSpreadsheet(title);
      return res.json({ success: true, ...result });
    } catch (err: any) {
      console.error("Create Google Spreadsheet Error:", err);
      return res.status(500).json({
        error: err.message || "Failed to create Google Spreadsheet",
      });
    }
  });

  // Google Sheets API: Sync / Write All Application Data
  app.post("/api/sheets/sync", async (req, res) => {
    try {
      const { writeAllDataToGoogleSheets } = await import("./server/googleSheets");
      const { spreadsheetId, data } = req.body;
      if (!spreadsheetId) {
        return res.status(400).json({ error: "Missing spreadsheetId" });
      }
      const result = await writeAllDataToGoogleSheets(spreadsheetId, data || {});
      return res.json({ success: true, ...result });
    } catch (err: any) {
      console.error("Sync Google Sheets Error:", err);
      return res.status(500).json({
        error: err.message || "Failed to sync data to Google Sheets",
      });
    }
  });

  // Google Sheets API: Read All Application Data
  app.get("/api/sheets/read", async (req, res) => {
    try {
      const { readAllDataFromGoogleSheets } = await import("./server/googleSheets");
      const spreadsheetId = req.query.spreadsheetId as string;
      if (!spreadsheetId) {
        return res.status(400).json({ error: "Missing spreadsheetId" });
      }
      const data = await readAllDataFromGoogleSheets(spreadsheetId);
      return res.json({
        success: true,
        data,
        spreadsheetUrl: `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`,
      });
    } catch (err: any) {
      console.error("Read Google Sheets Error:", err);
      return res.status(500).json({
        error: err.message || "Failed to read data from Google Sheets",
      });
    }
  });

  // API Parse Document (PDF / Excel / CSV / Word / Text / Images) via Gemini AI for maximum accuracy
  app.post("/api/parse-document", async (req, res) => {
    try {
      const { fileData, fileName, mimeType, systemName = 'IVMS' } = req.body;

      if (!fileData) {
        return res.status(400).json({ error: "No file data provided" });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({
          error: "GEMINI_API_KEY is not configured on the server.",
        });
      }

      const ai = new GoogleGenAI({ apiKey });

      let cleanBase64 = fileData;
      let effectiveMime = mimeType || "application/pdf";

      if (fileData.includes(";base64,")) {
        const parts = fileData.split(";base64,");
        effectiveMime = parts[0].replace("data:", "");
        cleanBase64 = parts[1];
      }

      // Infer mimeType from extension if generic or missing
      if (!effectiveMime || effectiveMime === 'application/octet-stream' || effectiveMime === '') {
        const ext = (fileName || '').split('.').pop()?.toLowerCase();
        if (ext === 'pdf') effectiveMime = 'application/pdf';
        else if (ext === 'csv') effectiveMime = 'text/csv';
        else if (ext === 'txt' || ext === 'log' || ext === 'tsv') effectiveMime = 'text/plain';
        else if (ext === 'json') effectiveMime = 'application/json';
        else if (ext === 'xlsx') effectiveMime = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
        else if (ext === 'xls') effectiveMime = 'application/vnd.ms-excel';
        else if (ext === 'docx') effectiveMime = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
        else if (ext === 'doc') effectiveMime = 'application/msword';
        else if (ext === 'png') effectiveMime = 'image/png';
        else if (ext === 'jpg' || ext === 'jpeg') effectiveMime = 'image/jpeg';
        else if (ext === 'webp') effectiveMime = 'image/webp';
        else if (ext === 'bmp') effectiveMime = 'image/bmp';
      }

      let prompt = '';

      if (systemName === 'FATIGUE') {
        prompt = `คุณเป็น AI ผู้เชี่ยวชาญระดับสูงในการอ่านและทำความสะอาดข้อมูลเอกสารรายงานสถิติ FATIGUE Management (อาการง่วงนอน, การเสียสมาธิ, และสภาวะกล้อง/เซ็นเซอร์)
โปรดอ่านไฟล์เอกสารนี้ (${fileName || 'document'}) อย่างละเอียดที่สุดทุกหน้า ทุกตาราง และทุกคอลัมน์ ไม่ว่าจะเป็นรูปแบบ PDF, Excel, CSV, Word, TXT หรือรูปภาพ
สกัดข้อมูลออกมาเป็น JSON Array ของ Object โดยรักษาความแม่นยำของ "คำนำหน้า ชื่อ นามสกุล", "ป้ายทะเบียนรถ", "กลุ่มงาน/สัญญา" และ "ประเภทเหตุการณ์ FATIGUE" ให้ถูกต้อง 100%:

รูปแบบโครงสร้าง JSON Array ที่ต้องการ:
[
  {
    "eventId": "EVT-2026-000123",
    "plate": "นศ.70-4136",
    "driverName": "นายวิชาญ ใจตรง",
    "contractGroup": "COD-CLEAN/FUEL-SOUTH",
    "monthNo": 1,
    "month": "JAN",
    "year": 2026,
    "alarmType": "Fatigue",
    "event": "Fatigue - microsleep",
    "totalAlarm": 5
  }
]

ข้อกำหนดความแม่นยำในการสกัดข้อมูลระบบ FATIGUE:
0. **ข้อห้ามสำคัญที่สุด (เอา Speed ออก)**:
   - ห้ามสกัดหรือนำเข้าเหตุการณ์หรือคอลัมน์เกี่ยวกับความเร็ว (Speeding / ความเร็วเกินกำหนด / Speed km/h / ขับเร็ว / Over Speed / สิบล้อขับเร็ว / กึ่งพ่วงขับเร็ว) เด็ดขาด เนื่องจากความเร็วเป็นข้อมูลของระบบ IVMS ไม่ใช่ระบบ FATIGUE
1. **Event ID (eventId)**: เลขที่ Event ID / ID เหตุการณ์ / Incident ID (หากมีในไฟล์ ให้สกัดเก็บไว้เพื่อใช้คัดกรองข้อมูลซ้ำ)
2. **การจัดประเภท alarmType & event ของระบบ FATIGUE อย่างละเอียด**:
   - **Fatigue**:
     * "Fatigue - microsleep" (หลับใน / อาการง่วงนอน / หลับตา)
     * "Fatigue - drowsiness" (หาวนอน / อาการเหนื่อยล้า / เพลีย)
   - **Attention off road**:
     * "Attention off road - cell phone use" (ใช้โทรศัพท์ขณะขับขี่ / คุยโทรศัพท์)
     * "Attention off road - distracted driving" (เสียสมาธิ / ไม่มองทาง / สูบบุหรี่ / หันมองข้าง / ก้มหน้า / เหม่อลอย / ทานอาหาร)
     * "Attention off road - notifiable distracted driving" (เสียสมาธิร้ายแรง)
     * "Attention off road - notifiable eye closure" (หลับตาต่อเนื่อง)
     * "Attention off road - Other distraction" (สิ่งรบกวนอื่นๆ)
   - **Field of view exception**:
     * "Field of view exception - camera misaligned" (มุมมองกล้องเบี่ยงเบน / กล้องเอียง)
     * "Field of view exception - camera out of focus" (กล้องเบลอ / ไม่ชัด / หลุดโฟกัส)
     * "Field of view exception - facial features obscured" (กล้องถูกปิดบัง / บดบังใบหน้า / สวมแว่นดำ)
     * "Field of view exception - operator out of position" (ตรวจไม่พบ พขร. / ไม่พบคนขับ)
     * "Field of view exception - sensors covered" (เลนส์กล้องไม่สะอาด / เซ็นเซอร์ถูกปิดบัง / เลนส์สกปรก)
     * "Field of view exception - fatigue ไม่พร้อมใช้งาน" (กล้อง/เซ็นเซอร์ขัดข้อง / MDVR ไม่พร้อม / DMS ขัดข้อง)
3. **ชื่อ-นามสกุล พขร. (driverName)**: คำนำหน้า ชื่อ นามสกุล ครบถ้วน (หากไม่มี ใส่ "-")
4. **ป้ายทะเบียนรถ (plate)**: ทะเบียนรถ เช่น "นศ.70-4136" (หากไม่มี ใส่ "-")
5. **กลุ่มสัญญา (contractGroup)**: "COD-CLEAN/FUEL-SOUTH" หรือ "STO/COD-AVIA-SOUTH"
6. **ปี (year)** & **เดือน (monthNo & month)**: ค.ศ. เช่น 2026 และ 1=JAN..12=DEC
7. **totalAlarm**: จำนวนครั้ง (ตัวเลข Integer)

ตอบกลับเฉพาะ JSON array เท่านั้น ห้ามใส่ข้อความอธิบายใดๆ นอกเหนือจาก JSON array`;
      } else if (systemName === 'FLEET') {
        prompt = `คุณเป็น AI ผู้เชี่ยวชาญในการอ่านและสกัดข้อมูลยานพาหนะและพนักงานขับรถ (Vehicle Fleet List)
โปรดอ่านไฟล์เอกสารนี้ (${fileName || 'document'}) อย่างละเอียดที่สุดทุกหน้า ทุกตาราง และทุกคอลัมน์
สกัดข้อมูลเป็น JSON Array ของ Object:

[
  {
    "plate": "นศ.70-4136",
    "type": "รถหัวลากเทรลเลอร์",
    "contractGroup": "COD-CLEAN/FUEL-SOUTH",
    "driverName": "นายวิชาญ ใจตรง",
    "totalMileageKm": 125400,
    "status": "พร้อมใช้งาน"
  }
]

ข้อกำหนด:
1. plate: ทะเบียนรถครบถ้วน
2. type: ประเภทรถ เช่น "รถหัวลากเทรลเลอร์", "รถสิบล้อ", "รถปิกอัพ"
3. contractGroup: "COD-CLEAN/FUEL-SOUTH" หรือ "STO/COD-AVIA-SOUTH"
4. driverName: คำนำหน้า ชื่อ นามสกุล พขร. ประจำรถ
5. totalMileageKm: เลขไมล์สะสม (ตัวเลข)
6. status: "พร้อมใช้งาน", "ซ่อมบำรุง", หรือ "งดใช้งาน"

ตอบกลับเฉพาะ JSON array เท่านั้น`;
      } else {
        prompt = `คุณเป็น AI ผู้เชี่ยวชาญระดับสูงในการอ่านและทำความสะอาดข้อมูลเอกสารรายงาน IVMS (In-Vehicle Monitoring System) สถิติ Alarm และข้อมูลยานพาหนะ/พนักงานขับรถ
โปรดอ่านไฟล์เอกสารนี้ (${fileName || 'document'}) อย่างละเอียดที่สุดทุกหน้า ทุกตาราง และทุกคอลัมน์ ไม่ว่าจะเป็นรูปแบบ PDF, Excel, CSV, Word, TXT หรือรูปภาพ
สกัดข้อมูลออกมาเป็น JSON Array ของ Object โดยรักษาความแม่นยำของ "คำนำหน้า ชื่อ นามสกุล", "ป้ายทะเบียนรถ", "กลุ่มงาน/สัญญา" และ "ประเภทเหตุการณ์" ให้ถูกต้องที่สุด 100%:

รูปแบบโครงสร้าง JSON Array ที่ต้องการ:
[
  {
    "eventId": "EVT-2026-000123",
    "plate": "นศ.70-4136",
    "driverName": "นายวิชาญ ใจตรง",
    "contractGroup": "COD-CLEAN/FUEL-SOUTH",
    "monthNo": 1,
    "month": "JAN",
    "year": 2026,
    "alarmType": "Abnormal alarm",
    "event": "จอดนอกจุดที่กำหนด",
    "totalAlarm": 12,
    "lat": 8.4304,
    "lng": 99.9631,
    "locationName": "ต.นาสาร อ.พระพรหม จ.นครศรีธรรมราช"
  }
]

ข้อกำหนดความแม่นยำในการสกัดข้อมูล:
0. **Event ID (eventId)**: เลขที่ Event ID / ID เหตุการณ์ / Incident ID (หากมีในไฟล์ ให้สกัดเก็บไว้เพื่อใช้คัดกรองข้อมูลซ้ำ)
1. **ชื่อ-นามสกุล พขร. (driverName)**:
   - สกัดคำนำหน้า (นาย / นาง / นางสาว / Mr. / Ms. ฯลฯ) พร้อมชื่อและนามสกุลให้ครบถ้วนถูกต้อง ห้ามตัดชื่อหรือสะกดผิด
   - หากในไฟล์แยกคอลัมน์คำนำหน้า, ชื่อ, นามสกุล ให้รวมเป็น "คำนำหน้าชื่อ นามสกุล" (เช่น "นายวิชาญ ใจตรง")
   - หากไม่มีชื่อ พขร. ให้ใส่ "-"
2. **ป้ายทะเบียนรถ (plate)**:
   - สกัดหมายเลขทะเบียนรถ เช่น "นศ.70-4136", "70-4350" ให้ครบถ้วน
   - หากไม่มี ให้ใส่ "-"
3. **ปี (year)**:
   - ระบุปี ค.ศ. เช่น 2025 หรือ 2026 (ถ้าเป็น พ.ศ. 2568 -> 2025, พ.ศ. 2569 -> 2026)
4. **เดือน (monthNo & month)**:
   - 1=JAN, 2=FEB, 3=MAR, 4=APR, 5=MAY, 6=JUN, 7=JUL, 8=AUG, 9=SEP, 10=OCT, 11=NOV, 12=DEC
5. **กลุ่มสัญญา (contractGroup)**:
   - ระบุเป็น "COD-CLEAN/FUEL-SOUTH" หรือ "STO/COD-AVIA-SOUTH" เท่านั้น
   - หากมีคำว่า "STO/COD-AVIA-SOUTH", "STO-COD-AVIA-SOUTH", "AVIA", "AVIA-SOUTH", "น้ำมันเครื่องบิน", "สุราษฎร์ธานี" หรือฟลีทเอเวีย ให้ระบุเป็น "STO/COD-AVIA-SOUTH"
   - หากมีคำว่า "-S" ต่อท้าย (เช่น COD-CLEAN/FUEL-SOUTH-S) ให้ตัด -S ออก เป็น "COD-CLEAN/FUEL-SOUTH"
6. **การจัดประเภท Alarm (alarmType & event)**:
   - "Safety alarm": ความเร็วเกินกำหนดสิบล้อ, ความเร็วเกินกำหนดกึ่งพ่วง, เบรกกะทันหัน, ออกตัวกระชาก, ไม่คาดเข็มขัดนิรภัย, มีโอกาสเกิดอุบัติเหตุ, ขับรถสะสมเกิน 10 ชั่วโมง, ขับรถต่อเนื่องเกิน 4 ชั่วโมง, ความเร็วเกินกำหนดในพื้นที่ควบคุม, มีการกดปุ่มฉุกเฉิน
   - "Abnormal alarm": ไม่ได้รูดบัตร, จอดรถติดเครื่องนานเกินกว่ากำหนด, จอดนอกจุดที่กำหนด, รถออกนอกเส้นทางที่กำหนด, สวิตซ์ปิดกล้อง, สวิตซ์ปิดกล้องในคลัง, เข้าในพื้นที่ห้ามเข้า, พขร ถูกระงับ/Blacklist ขึ้นขับขี่
   - "Checking alarm": MDVR ไม่พร้อมใช้งาน, กล้องไม่พร้อมใช้งาน, HDD ไม่พร้อมใช้งาน, SD ไม่พร้อมใช้งาน, สัญญาณ GPS ขาดหายต่อเนื่อง, ระบบไฟ GPS ผิดปกติ, สัญญาณ 3G ขาดหายต่อเนื่อง, อุปกรณ์ GPS ลัดวงจร
7. **ข้อห้ามสำคัญ**:
   - หากพบหัวข้อ "แจ้งเตือนการขับขี่ก่อน 10 ชั่วโมง" หรือ "แจ้งเตือนการขับขี่ก่อน 4 ชั่วโมง" ให้ข้ามไป ห้ามสกัดนำเข้าเด็ดขาด
8. **totalAlarm**: จำนวนครั้ง (ตัวเลข Integer)
9. **พิกัดและสถานที่ (lat, lng, locationName)**:
   - สกัดพิกัดละติจูด (lat) และลองจิจูด (lng) เป็นตัวเลขทศนิยม (เช่น 8.4304, 99.9631) หากมีในไฟล์
   - สกัดชื่อสถานที่, ตำบล, อำเภอ, จังหวัด (locationName) เช่น "ต.นาสาร อ.พระพรหม จ.นครศรีธรรมราช" หรือ "คลังน้ำมันสุราษฎร์ธานี" หากมีในไฟล์

ตอบกลับเฉพาะ JSON array เท่านั้น ห้ามใส่ข้อความอธิบายใดๆ นอกเหนือจาก JSON array`;
      }

      // Prepare contents for Gemini AI based on file type
      let parts: any[] = [];
      const ext = (fileName || '').split('.').pop()?.toLowerCase();
      const isExcel = ext === 'xlsx' || ext === 'xls' || effectiveMime.includes('spreadsheet') || effectiveMime.includes('excel');
      const isTextCsv = ext === 'csv' || ext === 'txt' || ext === 'tsv' || ext === 'json' || ext === 'log' || effectiveMime.includes('csv') || effectiveMime.includes('text');

      if (isExcel) {
        try {
          const buffer = Buffer.from(cleanBase64, 'base64');
          const workbook = XLSX.read(buffer, { type: 'buffer', cellDates: true, raw: false });
          let combinedText = '';
          workbook.SheetNames.forEach((sheetName) => {
            const sheet = workbook.Sheets[sheetName];
            if (sheet) {
              const csv = XLSX.utils.sheet_to_csv(sheet);
              if (csv && csv.trim()) {
                combinedText += `\n=== SHEET: ${sheetName} ===\n${csv}\n`;
              }
            }
          });

          if (combinedText.trim()) {
            parts = [
              { text: `นี่คือข้อมูลทั้งหมดในตารางของไฟล์ Excel (${fileName || 'document'}):\n\n${combinedText}` },
              { text: prompt },
            ];
          } else {
            throw new Error('ไม่พบข้อมูลในไฟล์ Excel');
          }
        } catch (excelErr) {
          console.warn('Excel to text conversion notice:', excelErr);
          // Fallback if XLSX fails: send as plain text
          const rawText = Buffer.from(cleanBase64, 'base64').toString('utf-8');
          parts = [
            { text: `เนื้อหาไฟล์ (${fileName || 'document'}):\n\n${rawText}` },
            { text: prompt },
          ];
        }
      } else if (isTextCsv) {
        const rawText = Buffer.from(cleanBase64, 'base64').toString('utf-8');
        parts = [
          { text: `เนื้อหาข้อความในไฟล์ (${fileName || 'document'}):\n\n${rawText}` },
          { text: prompt },
        ];
      } else {
        // PDF and Image files natively supported by Gemini inlineData
        parts = [
          {
            inlineData: {
              mimeType: effectiveMime.startsWith('image/') || effectiveMime === 'application/pdf' ? effectiveMime : 'application/pdf',
              data: cleanBase64,
            },
          },
          { text: prompt },
        ];
      }

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: [
          {
            role: "user",
            parts,
          },
        ],
        config: {
          responseMimeType: "application/json",
        },
      });

      const responseText = response.text || "";

      // Helper function to robustly parse JSON response from Gemini
      const safeParseJSON = (rawText: string): any[] => {
        if (!rawText) return [];
        let cleaned = rawText.trim();

        if (cleaned.startsWith("```")) {
          cleaned = cleaned.replace(/^```[a-z]*\n?/i, "").replace(/\n?```$/i, "");
        }

        // Remove non-printable control characters except newline (\n), carriage return (\r), tab (\t)
        cleaned = cleaned.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "");

        // Try standard JSON.parse
        try {
          const parsed = JSON.parse(cleaned);
          if (Array.isArray(parsed)) return parsed;
          if (parsed && typeof parsed === "object") return [parsed];
        } catch (e) {
          // Standard parse failed, attempt repairs
        }

        // Repair 1: Fix trailing commas before ] or }
        let repaired = cleaned.replace(/,\s*([\]}])/g, "$1");

        // Repair 2: Handle truncated JSON array
        if (!repaired.endsWith("]")) {
          const lastObjectClose = repaired.lastIndexOf("}");
          if (lastObjectClose !== -1) {
            repaired = repaired.substring(0, lastObjectClose + 1) + "]";
            const firstBracket = repaired.indexOf("[");
            if (firstBracket !== -1) {
              repaired = repaired.substring(firstBracket);
            } else {
              repaired = "[" + repaired + "]";
            }
            try {
              const parsed = JSON.parse(repaired);
              if (Array.isArray(parsed)) return parsed;
            } catch (e) {
              // Fallthrough
            }
          }
        }

        // Repair 3: Regex extract all individual valid JSON objects
        const results: any[] = [];
        const objectRegex = /\{[\s\S]*?\}/g;
        let match: RegExpExecArray | null;
        while ((match = objectRegex.exec(cleaned)) !== null) {
          try {
            const objStr = match[0].replace(/,\s*([\}])/g, "$1");
            const obj = JSON.parse(objStr);
            if (obj && typeof obj === "object") {
              results.push(obj);
            }
          } catch (e) {
            // Ignore malformed chunk
          }
        }

        if (results.length > 0) {
          return results;
        }

        throw new Error("โครงสร้างข้อมูลในไฟล์มีขนาดใหญ่เกินกำหนด หรือ JSON ไม่สมบูรณ์");
      };

      const rawRecords = safeParseJSON(responseText);

      const parsedRecords = Array.isArray(rawRecords)
        ? rawRecords
            .filter((r: any) => {
              if (isExcludedAlarmEvent(r.event, systemName)) return false;
              if (systemName === 'FATIGUE' && isSpeedAlarmEvent(r.event)) return false;
              return true;
            })
            .map((r: any) => {
              const driverName = normalizeDriverName(r.driverName, r.title, r.firstName, r.lastName);
              const plate = normalizeVehiclePlate(r.plate || r.vehiclePlate);
              const group = normalizeContractGroup(
                r.contractGroup || r.contract || r.group,
                `${plate} ${driverName} ${r.sheetName || ''}`
              );
              const event = normalizeEventName(r.event);
              const alarmType = getAlarmTypeForEvent(event, systemName);
              const mInfo = normalizeMonthNameAndNo(r.monthNo || r.month || r.eventDate || r.date || fileName);
              const year = normalizeYearValue(r.year || r.eventDate || r.date || fileName);
              const totalAlarm = Number(r.totalAlarm || r.count || 1);

              return {
                eventId: r.eventId || undefined,
                eventDate: r.eventDate || r.date || undefined,
                plate,
                driverName,
                contractGroup: group,
                event,
                alarmType,
                monthNo: mInfo.monthNo,
                month: mInfo.month,
                year,
                totalAlarm,
                lat: r.lat ? Number(r.lat) : undefined,
                lng: r.lng ? Number(r.lng) : undefined,
                locationName: r.locationName || undefined,
              };
            })
            .filter((r: any) => {
              if (systemName === 'FATIGUE' && isSpeedAlarmEvent(r.event)) return false;
              return true;
            })
        : [];
      return res.json({ success: true, records: parsedRecords });
    } catch (err: any) {
      console.error("Parse Document Error:", err);
      let errorMsg = err.message || "Failed to parse document with Gemini API";
      if (
        errorMsg.includes('429') ||
        errorMsg.includes('RESOURCE_EXHAUSTED') ||
        errorMsg.includes('Quota exceeded') ||
        errorMsg.includes('quota') ||
        errorMsg.includes('rate-limits') ||
        errorMsg.includes('generativelanguage') ||
        errorMsg.includes('generate_content_free_tier_requests')
      ) {
        errorMsg = "โควตาการใช้งาน Gemini AI ฟรีประจำวันเต็มแล้ว (Quota Exceeded) กรุณาใช้อัปโหลดไฟล์ Excel / CSV Direct หรือลองใหม่อีกครั้งในภายหลัง";
      } else if (errorMsg.trim().startsWith('{') && (errorMsg.includes('error') || errorMsg.includes('code'))) {
        errorMsg = "โควตาการใช้งาน Gemini AI ฟรีประจำวันเต็มแล้ว (Quota Exceeded) กรุณาใช้อัปโหลดไฟล์ Excel / CSV Direct หรือลองใหม่อีกครั้งในภายหลัง";
      }
      return res.status(500).json({
        error: errorMsg,
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
