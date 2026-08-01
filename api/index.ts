import express from "express";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import {
  isExcludedAlarmEvent,
  getAlarmTypeForEvent,
  normalizeEventName,
  normalizeContractGroup,
  normalizeDriverName,
  normalizeVehiclePlate,
  normalizeMonthNameAndNo,
  normalizeYearValue,
} from "../src/utils/alarmUtils";

dotenv.config();

export const maxDuration = 60; // Max duration for Vercel Serverless Function (60 seconds)

const app = express();

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// API Health Check
app.get(["/api/health", "/health"], (req, res) => {
  res.json({ status: "ok" });
});

// API Parse Document
app.post(["/api/parse-document", "/parse-document"], async (req, res) => {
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
0. **Event ID (eventId)**: เลขที่ Event ID / ID เหตุการณ์ / Incident ID (หากมีในไฟล์ ให้สกัดเก็บไว้เพื่อใช้คัดกรองข้อมูลซ้ำ)
1. **การจัดประเภท alarmType & event ของระบบ FATIGUE**:
   - **Fatigue**:
     * "Fatigue - microsleep" (หลับใน / อาการง่วงนอน / หลับตา)
     * "Fatigue - drowsiness" (หาวนอน / อาการเหนื่อยล้า)
   - **Attention off road**:
     * "Attention off road - cell phone use" (ใช้โทรศัพท์ขณะขับขี่)
     * "Attention off road - distracted driving" (เสียสมาธิ / ไม่มองทาง / สูบบุหรี่ / หันมองข้าง / เหม่อลอย)
     * "Attention off road - notifiable distracted driving"
     * "Attention off road - notifiable eye closure"
   - **Field of view exception**:
     * "Field of view exception - camera misaligned" (มุมมองกล้องเบี่ยงเบน)
     * "Field of view exception - camera out of focus" (กล้องเบลอ / ไม่ชัด)
     * "Field of view exception - facial features obscured" (กล้องถูกปิดบัง / บดบังใบหน้า)
     * "Field of view exception - operator out of position" (ตรวจไม่พบ พขร.)
     * "Field of view exception - sensors covered" (เลนส์กล้องไม่สะอาด / เซ็นเซอร์ถูกปิดบัง)
     * "Field of view exception - fatigue ไม่พร้อมใช้งาน" (กล้อง/เซ็นเซอร์ขัดข้อง / MDVR ไม่พร้อม)
2. **ชื่อ-นามสกุล พขร. (driverName)**: คำนำหน้า ชื่อ นามสกุล ครบถ้วน (หากไม่มี ใส่ "-")
3. **ป้ายทะเบียนรถ (plate)**: ทะเบียนรถ เช่น "นศ.70-4136" (หากไม่มี ใส่ "-")
4. **กลุ่มสัญญา (contractGroup)**: "COD-CLEAN/FUEL-SOUTH" หรือ "STO/COD-AVIA-SOUTH"
5. **ปี (year)** & **เดือน (monthNo & month)**: ค.ศ. เช่น 2026 และ 1=JAN..12=DEC
6. **totalAlarm**: จำนวนครั้ง (ตัวเลข Integer)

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
    "eventDate": "2026-07-24 10:15:00",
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
0. **Event ID (eventId) & Event Date (eventDate)**: เลขที่ Event ID / ID เหตุการณ์ และ วันที่เกิดเหตุ/เวลาเกิดเหตุ (Event Date e.g. "2026-07-24 10:15:00" หรือ "2026-07-24")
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
   - สกัดพิกัดละติจูด (lat) และลองจิจูด (lng) เป็นตัวเลขทศนิยม (เช่น 8.961963, 99.292508)
   - **สำคัญมาก**: หากในไฟล์แยกคอลัมน์ Latitude และ Longitude อยู่คนละคอลัมน์กัน ให้นำค่าจากคอลัมน์ Latitude และ Longitude มารวมกันในรูปแบบ "Latitude, Longitude" (เช่น "8.961963, 99.292508") ใส่ในคอลัมน์ locationName ด้วย เพื่อให้นำไปค้นหาและแสดงตำแหน่งบนแผนที่ได้อย่างถูกต้อง 100%

ตอบกลับเฉพาะ JSON array เท่านั้น ห้ามใส่ข้อความอธิบายใดๆ นอกเหนือจาก JSON array`;
    }

    let responseText = "";
    const modelsToTry = ["gemini-2.0-flash", "gemini-1.5-flash"];
    let lastError: any = null;

    for (const modelName of modelsToTry) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: [
            {
              role: "user",
              parts: [
                {
                  inlineData: {
                    mimeType: effectiveMime,
                    data: cleanBase64,
                  },
                },
                {
                  text: prompt,
                },
              ],
            },
          ],
          config: {
            responseMimeType: "application/json",
          },
        });

        responseText = response.text || "";
        if (responseText) {
          lastError = null;
          break;
        }
      } catch (err) {
        lastError = err;
        console.warn(`Model ${modelName} failed, trying next fallback:`, err);
      }
    }

    if (lastError && !responseText) {
      throw lastError;
    }

    const safeParseJSON = (rawText: string): any[] => {
      if (!rawText) return [];
      let cleaned = rawText.trim();

      if (cleaned.startsWith("```")) {
        cleaned = cleaned.replace(/^```[a-z]*\n?/i, "").replace(/\n?```$/i, "");
      }

      cleaned = cleaned.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "");

      try {
        const parsed = JSON.parse(cleaned);
        if (Array.isArray(parsed)) return parsed;
        if (parsed && typeof parsed === "object") return [parsed];
      } catch (e) {
        // Continue to repairs
      }

      let repaired = cleaned.replace(/,\s*([\]}])/g, "$1");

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
          // Ignore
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
          .filter((r: any) => !isExcludedAlarmEvent(r.event))
          .map((r: any) => {
            const driverName = normalizeDriverName(r.driverName, r.title, r.firstName, r.lastName);
            const plate = normalizeVehiclePlate(r.plate || r.vehiclePlate);
            const group = normalizeContractGroup(
              r.contractGroup || r.contract || r.group,
              `${plate} ${driverName} ${r.sheetName || ''}`
            );
            const event = normalizeEventName(r.event);
            const alarmType = getAlarmTypeForEvent(event);
            const mInfo = normalizeMonthNameAndNo(r.monthNo || r.month);
            const year = normalizeYearValue(r.year);
            const totalAlarm = Number(r.totalAlarm || r.count || 1);

            return {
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

export default app;
