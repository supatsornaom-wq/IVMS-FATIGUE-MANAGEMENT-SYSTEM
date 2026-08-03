import React, { useState, useMemo, useEffect } from 'react';
// @ts-ignore
import html2pdf from 'html2pdf.js';
import {
  FileText,
  Printer,
  Download,
  Plus,
  Search,
  CheckCircle2,
  AlertTriangle,
  UserCheck,
  ShieldCheck,
  Truck,
  Edit2,
  Trash2,
  Eye,
  Link,
  ChevronRight,
  Filter,
  Save,
  X,
  Layers,
  Award,
  Activity,
  Calendar,
  MapPin,
  Camera,
  FileCheck,
} from 'lucide-react';
import { TruckAlarmRecord, IvmsAlarmRecord, InvestigationReport } from '../types';
import { exportToExcel } from '../utils/excelExporter';

interface InvestigationReportViewProps {
  truckAlarms?: TruckAlarmRecord[];
  ivmsData?: IvmsAlarmRecord[];
  systemName?: string;
}

export const InvestigationReportView: React.FC<InvestigationReportViewProps> = ({
  truckAlarms = [],
  ivmsData = [],
  systemName = 'IVMS',
}) => {
  const [selectedGroup, setSelectedGroup] = useState<string>('ALL');
  const [selectedEventFilter, setSelectedEventFilter] = useState<string>('ALL');
  const [selectedYear, setSelectedYear] = useState<string>('ALL'); // Dropdown format: 'ALL', '2026', '2025', '2024'
  const [selectedMonth, setSelectedMonth] = useState<string>('ALL'); // Dropdown format: 'ALL', '1'..'12'
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [activeReportTab, setActiveReportTab] = useState<'top5' | 'editor' | 'list'>('top5');
  const [searchQuery, setSearchQuery] = useState('');

  // PDF Preview Modal State
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState<boolean>(false);
  const [previewReport, setPreviewReport] = useState<InvestigationReport | null>(null);

  // Initial Sample Investigation Reports
  const storageKey = `SHE_COMPLIANCE_INVESTIGATION_REPORTS_${systemName}`;

  const defaultReportsSample: InvestigationReport[] = [
    {
      id: 'inv-1',
      reportNo: `INV-${systemName}-2026-001`,
      investigationDate: '2026-07-24',
      incidentDate: '2026-07-20',
      contractGroup: 'COD-CLEAN/FUEL-SOUTH',
      plate: 'นศ.70-4136',
      driverName: 'นายสมชาย ใจดี',
      driverLicenseNo: '123456789012',
      event: 'ความเร็วเกินกำหนด (Over Speed)',
      alarmType: 'Safety alarm',
      totalAlarmCount: 88,
      rankInEvent: 1,
      locationOrRoute: 'สายสุราษฎร์ธานี - นครศรีธรรมราช (ทล.401 กม.45)',
      telematicsEvidence: 'คลิป VDO MDVR ตรวจพบรถวิ่งความเร็ว 92 กม./ชม. ในเขตจำกัดความเร็ว 80 กม./ชม. รวม 88 ครั้งในรอบเดือน',
      environmentalFactors: 'ช่วงเวลา 13:00 - 15:00 น. ถนนแห้งการจราจรคล่องตัว ผู้ขับขี่เร่งรีบทำรอบส่งสินค้า',
      rootCauseHuman: 'พนักงานขับรถต้องการทำเวลาเข้าคลังสินค้า ขาดความตระหนักด้านความปลอดภัยเรื่องระยะเบรก',
      rootCausePhysical: 'เข็มไมล์รถหน้าปัดตรง แต่การแจ้งเตือน Speeding เสียงเตือนในห้องผู้โดยสารเบาเกินไป',
      rootCauseManagement: 'ระบบติดตาม GPS แจ้งเตือนย้อนหลัง ยังไม่มีระบบสั่งการเตือนสด Real-time จากศูนย์ควบคุม Control Room',
      immediateAction: 'ออกหนังสือตักเตือนเป็นลายลักษณ์อักษร และปรับลดเงินรางวัลเบี้ยขยันประจำเดือน',
      longTermAction: `ส่งเข้าอบรมหลักสูตรขับรถปลอดภัย Defensive Driving 8 ชม. และเพิ่มระดับความดังสัญญาณเตือน ${systemName} ในห้องขับ`,
      disciplinaryAction: 'ภาคทัณฑ์ลายลักษณ์อักษร และติดตามพฤติกรรมเฝ้าระวังเข้มงวด 30 วัน',
      responsiblePerson: 'จป.วิชาชีพ นายสุพจน์ & ผู้จัดการฝ่ายขนส่ง',
      targetDate: '2026-08-15',
      status: 'อยู่ระหว่างดำเนินการ',
      investigatorName: 'นายสุพจน์ ปลอดภัย (จป.วิชาชีพ)',
      sheOfficerName: 'นางสาววิภาดา ความปลอดภัย',
      transportManagerName: 'นายวิชัย บริหารการขนส่ง',
      notes: 'รายงานส่งต่อฝ่าย HR และ Safety Committee เพื่อพิจารณาโบนัสประจำปี',
    },
    {
      id: 'inv-2',
      reportNo: `INV-${systemName}-2026-002`,
      investigationDate: '2026-07-22',
      incidentDate: '2026-07-18',
      contractGroup: 'STO/COD-AVIA-SOUTH',
      plate: 'สข.70-1288',
      driverName: 'นายประสิทธิ์ มั่นคง',
      driverLicenseNo: '987654321098',
      event: 'ขับรถส่าย/เหนื่อยล้า (Fatigue / Yawning)',
      alarmType: 'Safety alarm',
      totalAlarmCount: 42,
      rankInEvent: 1,
      locationOrRoute: 'เส้นทางหาดใหญ่ - พัทลุง (ทล.4)',
      telematicsEvidence: 'ระบบ DSM ตรวจจับการหาวติดต่อกันมากกว่า 5 ครั้ง และมีจังหวะตาปรือเกิน 2 วินาที',
      environmentalFactors: 'ช่วงเวลากลางคืน 02:00 - 04:00 น. อากาศเย็น ถนนตรงไม่มีไฟส่องสว่าง',
      rootCauseHuman: 'พนักงานพักผ่อนก่อนปฏิบัติงานไม่ครบ 8 ชั่วโมง เนื่องจากมีภารกิจทางบ้าน',
      rootCausePhysical: 'เบาะนั่งผู้ขับขี่เสื่อมสภาพ พัดลมระบายอากาศในห้องขับทำงานไม่เต็มประสิทธิภาพ',
      rootCauseManagement: 'ขาดการสุ่มตรวจวัดความพร้อม Fitness for Work ก่อนปล่อยรถรอบดึก',
      immediateAction: 'สั่งหยุดพักขับรถทันทีเมื่อตรวจพบ ให้พักนอนในจุดบริการทางหลวง 30 นาที',
      longTermAction: 'ติดตั้งระบบตรวจเช็คดวงตาและความพร้อม Fit to Drive ก่อนออกปฏิบัติงานรอบดึกทุกครั้ง',
      disciplinaryAction: 'ตักเตือนด้วยวาจา และบันทึกประวัติความเสี่ยงด้านสุขภาพ',
      responsiblePerson: 'นายกิตติศักดิ์ (หัวหน้าฟลีทหาดใหญ่)',
      targetDate: '2026-08-01',
      status: 'เสร็จสมบูรณ์',
      investigatorName: 'นายกิตติศักดิ์ ศรีสุข',
      sheOfficerName: 'นางสาววิภาดา ความปลอดภัย',
      transportManagerName: 'นายวิชัย บริหารการขนส่ง',
      notes: 'ดำเนินการเปลี่ยนเบาะนั่งใหม่และปรับปรุงระบบแอร์ห้องขับเรียบร้อยแล้ว',
    },
  ];

  const [reports, setReports] = useState<InvestigationReport[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return defaultReportsSample;
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setReports(parsed);
          setCurrentReport(parsed[0]);
          return;
        }
      }
    } catch {}
    setReports(defaultReportsSample);
    setCurrentReport(defaultReportsSample[0]);
  }, [systemName]);

  const saveReportsList = (updated: InvestigationReport[]) => {
    setReports(updated);
    try {
      localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch {}
  };

  // Active Report being edited / created / viewed
  const [currentReport, setCurrentReport] = useState<InvestigationReport>(reports[0]);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [deletingReport, setDeletingReport] = useState<InvestigationReport | null>(null);

  // Helper to format Thai date (e.g., 20 กรกฎาคม 2569)
  const formatThaiDate = (dateStr?: string) => {
    if (!dateStr) return '-';
    try {
      const parts = dateStr.split('-');
      if (parts.length === 3) {
        const year = Number(parts[0]);
        const monthIdx = Number(parts[1]) - 1;
        const day = Number(parts[2]);
        const monthsThai = [
          'มกราคม',
          'กุมภาพันธ์',
          'มีนาคม',
          'เมษายน',
          'พฤษภาคม',
          'มิถุนายน',
          'กรกฎาคม',
          'สิงหาคม',
          'กันยายน',
          'ตุลาคม',
          'พฤศจิกายน',
          'ธันวาคม',
        ];
        if (monthIdx >= 0 && monthIdx < 12) {
          const thaiYear = year > 2500 ? year : year + 543;
          return `${day} ${monthsThai[monthIdx]} ${thaiYear}`;
        }
      }
      return dateStr;
    } catch {
      return dateStr;
    }
  };

  // Extract all unique events from truckAlarms & ivmsData
  const availableEvents = useMemo(() => {
    const eventsSet = new Set<string>();
    truckAlarms.forEach((r) => {
      if (r.event) eventsSet.add(r.event);
    });
    ivmsData.forEach((r) => {
      if (r.event) eventsSet.add(r.event);
    });
    return Array.from(eventsSet).sort();
  }, [truckAlarms, ivmsData]);

  // Extract unique years from truckAlarms
  const availableYears = useMemo(() => {
    const years = new Set<number>([2026, 2025, 2024]);
    truckAlarms.forEach((r) => {
      if (r.year) years.add(Number(r.year));
    });
    return Array.from(years).sort((a, b) => b - a);
  }, [truckAlarms]);

  // Month choices for dropdown
  const monthOptions = [
    { value: 'ALL', label: 'ทุกเดือน (All Months)' },
    { value: '1', label: 'มกราคม (Jan)' },
    { value: '2', label: 'กุมภาพันธ์ (Feb)' },
    { value: '3', label: 'มีนาคม (Mar)' },
    { value: '4', label: 'เมษายน (Apr)' },
    { value: '5', label: 'พฤษภาคม (May)' },
    { value: '6', label: 'มิถุนายน (Jun)' },
    { value: '7', label: 'กรกฎาคม (Jul)' },
    { value: '8', label: 'สิงหาคม (Aug)' },
    { value: '9', label: 'กันยายน (Sep)' },
    { value: '10', label: 'ตุลาคม (Oct)' },
    { value: '11', label: 'พฤศจิกายน (Nov)' },
    { value: '12', label: 'ธันวาคม (Dec)' },
  ];

  // Aggregate Top 5 Plates per Event & Contract Group from TruckAlarms and IVMS Data
  const top5DataByEventAndGroup = useMemo(() => {
    // Structure: map[group][event] -> array of { plate, driverName, alarmType, totalAlarm }
    const plateAggMap: {
      [group: string]: {
        [event: string]: {
          [plate: string]: {
            plate: string;
            driverName: string;
            alarmType: string;
            totalAlarm: number;
          };
        };
      };
    } = {};

    // Combine records from both truckAlarms (Topic 3) and ivmsData (Topic 1 with plate)
    const allRecords = [
      ...truckAlarms,
      ...ivmsData.filter((r) => r.plate && r.plate !== '-' && r.plate !== 'ALL'),
    ];

    const normalizeYr = (yr: any): number => {
      const n = Number(yr) || 2026;
      return n > 2500 ? n - 543 : n;
    };

    allRecords.forEach((item) => {
      // 1. Year Filter Check (พ.ศ. / ค.ศ. Dropdown)
      if (selectedYear !== 'ALL') {
        const itemYear = normalizeYr(item.year);
        const filterYear = normalizeYr(selectedYear);
        if (itemYear !== filterYear) return;
      }

      // 2. Month Filter Check (1 - 12 Dropdown)
      if (selectedMonth !== 'ALL') {
        const itemMonth = Number(item.monthNo) || 1;
        if (itemMonth !== Number(selectedMonth)) return;
      }

      // 3. Custom Date Range Check (if user selected startDate or endDate)
      if (startDate || endDate) {
        const itemDateStr = (item as any).date || (item as any).incidentDate || (item as any).eventDate;
        if (itemDateStr) {
          if (startDate && itemDateStr < startDate) return;
          if (endDate && itemDateStr > endDate) return;
        } else {
          const itemYear = normalizeYr(item.year);
          const itemMonth = Number(item.monthNo) || 1;
          const itemMonthKey = `${itemYear}-${String(itemMonth).padStart(2, '0')}`;
          const startMonthKey = startDate ? startDate.substring(0, 7) : '2000-01';
          const endMonthKey = endDate ? endDate.substring(0, 7) : '2099-12';
          if (itemMonthKey < startMonthKey || itemMonthKey > endMonthKey) return;
        }
      }

      const group = item.contractGroup || 'COD-CLEAN/FUEL-SOUTH';
      const eventName = item.event || 'อื่นๆ';
      const plate = item.plate;
      if (!plate || plate === '-' || plate === 'ALL') return;

      if (!plateAggMap[group]) plateAggMap[group] = {};
      if (!plateAggMap[group][eventName]) plateAggMap[group][eventName] = {};

      const currentDriver = item.driverName && item.driverName !== 'ไม่ระบุชื่อ พขร.' && item.driverName !== '-'
        ? item.driverName
        : 'พนักงานขับรถ';

      if (!plateAggMap[group][eventName][plate]) {
        plateAggMap[group][eventName][plate] = {
          plate,
          driverName: currentDriver,
          alarmType: item.alarmType || 'Safety alarm',
          totalAlarm: 0,
        };
      } else {
        if (currentDriver !== 'พนักงานขับรถ' && plateAggMap[group][eventName][plate].driverName === 'พนักงานขับรถ') {
          plateAggMap[group][eventName][plate].driverName = currentDriver;
        }
      }

      plateAggMap[group][eventName][plate].totalAlarm += (Number(item.totalAlarm) || 1);
    });

    // Process into sorted arrays
    const result: {
      group: string;
      event: string;
      top5Plates: {
        rank: number;
        plate: string;
        driverName: string;
        alarmType: string;
        totalAlarm: number;
      }[];
    }[] = [];

    Object.keys(plateAggMap).forEach((group) => {
      if (selectedGroup !== 'ALL' && group !== selectedGroup) return;

      Object.keys(plateAggMap[group]).forEach((event) => {
        if (selectedEventFilter !== 'ALL' && event !== selectedEventFilter) return;

        const platesList = Object.values(plateAggMap[group][event])
          .filter((p) => p.totalAlarm > 0)
          .sort((a, b) => b.totalAlarm - a.totalAlarm)
          .slice(0, 5)
          .map((item, idx) => ({
            rank: idx + 1,
            ...item,
          }));

        if (platesList.length > 0) {
          result.push({
            group,
            event,
            top5Plates: platesList,
          });
        }
      });
    });

    return result;
  }, [truckAlarms, ivmsData, selectedGroup, selectedEventFilter, selectedYear, selectedMonth, startDate, endDate]);

  // Open Preview Modal
  const handleOpenPreview = (report: InvestigationReport) => {
    setPreviewReport(report);
    setIsPreviewModalOpen(true);
  };

  // Generate Report Form pre-filled from a selected Top 5 plate
  const handleGenerateReportFromTop5 = (
    group: string,
    event: string,
    item: { rank: number; plate: string; driverName: string; alarmType: string; totalAlarm: number }
  ) => {
    // Check if report already exists for this plate & event or plate
    const existing = reports.find(
      (r) => r.plate === item.plate && (r.event === event || r.alarmType === item.alarmType)
    ) || reports.find((r) => r.plate === item.plate);

    if (existing) {
      setCurrentReport(existing);
      setSelectedReportId(existing.id);
      setIsEditing(true);
      setActiveReportTab('editor');
      return;
    }

    const newReportNo = `INV-${systemName}-${new Date().getFullYear()}-${String(reports.length + 1).padStart(3, '0')}`;
    const newReport: InvestigationReport = {
      id: `inv-${Date.now()}`,
      reportNo: newReportNo,
      investigationDate: new Date().toISOString().split('T')[0],
      incidentDate: new Date().toISOString().split('T')[0],
      contractGroup: group,
      plate: item.plate,
      driverName: item.driverName || 'พนักงานขับรถ',
      driverLicenseNo: '-',
      event: event,
      alarmType: item.alarmType,
      totalAlarmCount: item.totalAlarm,
      rankInEvent: item.rank,
      locationOrRoute: `เส้นทางปฏิบัติงานจริง (ข้อมูลดึงจากระบบ ${systemName})`,
      telematicsEvidence: `ดึงสถิติจำนวนการเกิด Alarm ล่าสุดจากระบบ ${systemName} พบการเกิด ${event} สะสมจำนวน ${item.totalAlarm} ครั้ง (อันดับที่ ${item.rank} ของกลุ่ม ${group})`,
      environmentalFactors: 'การปฏิบัติงานตามตารางขนส่งประจำวัน',
      rootCauseHuman: 'ต้องทำการสอบสอบถามพฤติกรรมการขับขี่ และสาเหตุการเกิด Alarm ถี่กับพนักงานขับรถ',
      rootCausePhysical: 'ตรวจสอบอุปกรณ์กล้อง MDVR/GPS และสัญญาณเตือนในห้องผู้โดยสาร',
      rootCauseManagement: 'ทบทวนมาตรการติดตามพฤติกรรมเสี่ยง และการควบคุมรอบการวิ่ง',
      immediateAction: 'เรียกพนักงานเข้าพบเพื่อตักเตือน และบันทึกประวัติความเสี่ยงประจำเดือน',
      longTermAction: 'กำหนดแผนอบรมทบทวนความตระหนักด้านความปลอดภัย (Re-training)',
      disciplinaryAction: 'ดำเนินการตามขั้นตอนระเบียบบริษัท',
      responsiblePerson: 'เจ้าหน้าที่ จป.วิชาชีพ & หัวหน้าฟลีท',
      targetDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: 'อยู่ระหว่างดำเนินการ',
      investigatorName: 'เจ้าหน้าที่สอบสวนความปลอดภัย',
      sheOfficerName: 'เจ้าหน้าที่ จป.วิชาชีพ',
      transportManagerName: 'ผู้จัดการฝ่ายขนส่ง',
      notes: `รายงานสร้างโดยอัตโนมัติจากสถิติ Top 5 Alarm ${systemName}`,
    };

    saveReportsList([newReport, ...reports]);
    setCurrentReport(newReport);
    setSelectedReportId(newReport.id);
    setIsEditing(true);
    setActiveReportTab('editor');
  };

  // Delete report handler (opens custom confirmation modal)
  const handleDeleteReport = (reportIdToDelete: string) => {
    const reportToDelete = reports.find((r) => r.id === reportIdToDelete);
    if (reportToDelete) {
      setDeletingReport(reportToDelete);
    }
  };

  const confirmDeleteReport = (reportIdToDelete: string) => {
    saveReportsList(reports.filter((r) => r.id !== reportIdToDelete));
    if (selectedReportId === reportIdToDelete || currentReport?.id === reportIdToDelete) {
      setSelectedReportId(null);
      setIsEditing(false);
      setActiveReportTab('editor');
    }
    setDeletingReport(null);
  };

  const [isExportingPDF, setIsExportingPDF] = useState(false);

  // Printable Print Function (Opens clean printable window)
  const handlePrintPDF = (reportToPrint?: InvestigationReport | null | unknown) => {
    let target: InvestigationReport | null = null;
    if (reportToPrint && typeof reportToPrint === 'object' && 'reportNo' in reportToPrint && typeof (reportToPrint as any).reportNo === 'string') {
      target = reportToPrint as InvestigationReport;
    } else {
      target = previewReport || currentReport;
    }

    if (!target) {
      window.print();
      return;
    }

    try {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>${target.reportNo} - รายงานการสอบสวน</title>

              <style>
                @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@400;600;700;800&display=swap');
                * { box-sizing: border-box; }
                body {
                  font-family: 'Sarabun', 'TH Sarabun Chana', Arial, sans-serif;
                  margin: 0;
                  padding: 20px;
                  color: #0f172a;
                  background: #ffffff;
                  font-size: 12px;
                  line-height: 1.5;
                  -webkit-print-color-adjust: exact !important;
                  print-color-adjust: exact !important;
                }
                .report-container {
                  max-width: 800px;
                  margin: 0 auto;
                  border: 2px solid #0f172a;
                  border-radius: 8px;
                  padding: 24px;
                  background: #ffffff;
                }
                .header {
                  border-bottom: 2px solid #0f172a;
                  padding-bottom: 12px;
                  margin-bottom: 14px;
                  display: flex;
                  justify-content: space-between;
                  align-items: flex-start;
                }
                .section-title {
                  font-size: 11px;
                  font-weight: 800;
                  color: #581c87;
                  background: #f3e8ff;
                  padding: 6px 10px;
                  border-radius: 4px;
                  margin-top: 12px;
                  margin-bottom: 8px;
                  border: 1px solid #e9d5ff;
                  text-transform: uppercase;
                }
                .box {
                  background: #f8fafc;
                  border: 1px solid #cbd5e1;
                  padding: 10px;
                  border-radius: 6px;
                  margin-bottom: 6px;
                }
                .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
                .grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; }
                .grid-4 { display: grid; grid-template-columns: 1fr 1fr 1fr 1fr; gap: 8px; }
                @media print {
                  body { padding: 0; }
                  .no-print { display: none !important; }
                }
              </style>
            </head>
            <body>
              <div class="report-container">
                <div class="header">
                  <div>
                    <div style="font-size: 10px; font-weight: 800; color: #581c87; text-transform: uppercase;">SHE & FLEET SAFETY MANAGEMENT SYSTEM</div>
                    <h1 style="font-size: 18px; font-weight: 800; margin: 4px 0 0 0; color: #0f172a;">รายงานผลการสอบสวนอุบัติการณ์ & อลาร์มสะสม ${systemName}</h1>
                    <div style="font-size: 10px; color: #475569;">${systemName} & Telematics Incident Investigation Report • ISO 45001 Compliance</div>
                  </div>
                  <div style="text-align: right;">
                    <div style="font-size: 16px; font-weight: 800; color: #581c87; font-family: monospace;">${target.reportNo}</div>
                    <div style="font-size: 10px; color: #475569;">วันที่สอบสวน: <strong>${target.investigationDate || '-'}</strong></div>
                    <div style="font-size: 10px; color: #475569;">วันที่เกิดเหตุ: <strong>${target.incidentDate || '-'}</strong></div>
                    <div style="font-size: 10px; color: #475569;">กลุ่มสัญญา: <strong>${target.contractGroup || '-'}</strong></div>
                  </div>
                </div>

                <div class="section-title">ส่วนที่ 1: ข้อมูลทั่วไปยานพาหนะ และพนักงานขับรถ</div>
                <div class="box grid-4">
                  <div><span style="font-size: 9px; color: #64748b; font-weight: 600; display: block;">ทะเบียนรถ:</span><strong style="font-size: 13px; font-family: monospace;">${target.plate}</strong></div>
                  <div><span style="font-size: 9px; color: #64748b; font-weight: 600; display: block;">พนักงานขับรถ:</span><strong>${target.driverName}</strong> ${target.driverLicenseNo ? `<br/><span style="font-size:9px; color:#64748b;">(ใบขับขี่: ${target.driverLicenseNo})</span>` : ''}</div>
                  <div><span style="font-size: 9px; color: #64748b; font-weight: 600; display: block;">ประเภท Event / Alarm:</span><strong style="color: #581c87;">${target.event} (${target.alarmType})</strong></div>
                  <div><span style="font-size: 9px; color: #64748b; font-weight: 600; display: block;">จำนวนครั้งสะสม:</span><strong style="color: #b91c1c; font-size: 13px;">${target.totalAlarmCount} ครั้ง</strong> ${target.rankInEvent ? `<span style="font-size:9px; color:#b91c1c;">(อันดับ Top ${target.rankInEvent})</span>` : ''}</div>
                </div>
                <div class="box">
                  <span style="font-size: 9px; color: #64748b; font-weight: 600; display: block;">เส้นทาง / พิกัดสถานที่เกิดเหตุบ่อย:</span>
                  <strong>${target.locationOrRoute || '-'}</strong>
                </div>

                <div class="section-title">ส่วนที่ 2: หลักฐานจากระบบ ${systemName} / MDVR / GPS Telematics</div>
                <div class="box">
                  <strong style="font-size: 11px;">รายละเอียดคลิป VDO และข้อมูลความเร็ว GPS:</strong>
                  <div style="margin-top: 4px; background: #ffffff; padding: 8px; border: 1px solid #e2e8f0; border-radius: 4px; color: #334155;">${target.telematicsEvidence || '-'}</div>
                </div>
                <div class="box">
                  <strong style="font-size: 11px;">สภาพแวดล้อม สภาพอากาศ และช่วงเวลาเกิดเหตุ:</strong>
                  <div style="margin-top: 4px; background: #ffffff; padding: 8px; border: 1px solid #e2e8f0; border-radius: 4px; color: #334155;">${target.environmentalFactors || '-'}</div>
                </div>

                <div class="section-title">ส่วนที่ 3: การวิเคราะห์สาเหตุที่แท้จริง (Root Cause Analysis - 5 Whys)</div>
                <div class="grid-3">
                  <div class="box"><strong style="color: #581c87; font-size: 10px; display: block; margin-bottom: 4px;">1. ด้านบุคคล / พฤติกรรม:</strong>${target.rootCauseHuman || '-'}</div>
                  <div class="box"><strong style="color: #581c87; font-size: 10px; display: block; margin-bottom: 4px;">2. ด้านกายภาพ / อุปกรณ์:</strong>${target.rootCausePhysical || '-'}</div>
                  <div class="box"><strong style="color: #581c87; font-size: 10px; display: block; margin-bottom: 4px;">3. ด้านระบบบริหารจัดการ:</strong>${target.rootCauseManagement || '-'}</div>
                </div>

                <div class="section-title">ส่วนที่ 4: มาตรการแก้ไข ป้องกัน และการลงโทษตามระเบียบ</div>
                <div class="grid-2">
                  <div class="box"><strong style="color: #b91c1c; font-size: 10px; display: block; margin-bottom: 4px;">มาตรการแก้ไขทันที:</strong>${target.immediateAction || '-'}</div>
                  <div class="box"><strong style="color: #15803d; font-size: 10px; display: block; margin-bottom: 4px;">มาตรการป้องกันระยะยาว:</strong>${target.longTermAction || '-'}</div>
                </div>
                <div class="box grid-3">
                  <div><span style="font-size: 9px; color: #64748b; font-weight: 600; display: block;">การลงโทษตามระเบียบ:</span><strong>${target.disciplinaryAction || '-'}</strong></div>
                  <div><span style="font-size: 9px; color: #64748b; font-weight: 600; display: block;">ผู้รับผิดชอบ:</span><strong>${target.responsiblePerson || '-'}</strong></div>
                  <div><span style="font-size: 9px; color: #64748b; font-weight: 600; display: block;">กำหนดเสร็จ:</span><strong style="color: #15803d;">${target.targetDate || '-'}</strong></div>
                </div>

                ${target.notes ? `<div style="background: #fefce8; border: 1px solid #fef08a; padding: 8px; border-radius: 6px; margin-top: 6px; font-size: 11px;"><strong>หมายเหตุเพิ่มเติม:</strong> ${target.notes}</div>` : ''}

                <div style="margin-top: 16px; border-top: 2px solid #0f172a; padding-top: 12px;">
                  <div style="font-size: 11px; margin-bottom: 12px;"><strong>สถานะรายงานสอบสวน:</strong> <span style="padding: 3px 10px; border-radius: 12px; font-weight: 700; background: ${target.status === 'เสร็จสมบูรณ์' ? '#dcfce7; color: #15803d;' : '#fef3c7; color: #b45309;'}">${target.status}</span></div>
                  <div class="grid-3" style="text-align: center; font-size: 10px;">
                    <div style="border: 1px solid #cbd5e1; padding: 10px; border-radius: 6px; background: #ffffff;">
                      <div style="border-bottom: 1px dashed #64748b; height: 26px; margin-bottom: 6px;"></div>
                      <strong>(${target.investigatorName || '...................................'})</strong><br/>
                      <span style="color: #475569;">ผู้สอบสวนอุบัติการณ์ / หัวหน้าทีม</span><br/>
                      <span style="font-size: 8px; color: #64748b;">วันที่ ...../...../..........</span>
                    </div>
                    <div style="border: 1px solid #cbd5e1; padding: 10px; border-radius: 6px; background: #ffffff;">
                      <div style="border-bottom: 1px dashed #64748b; height: 26px; margin-bottom: 6px;"></div>
                      <strong>(${target.sheOfficerName || '...................................'})</strong><br/>
                      <span style="color: #475569;">เจ้าหน้าที่ความปลอดภัย (จป.วิชาชีพ)</span><br/>
                      <span style="font-size: 8px; color: #64748b;">วันที่ ...../...../..........</span>
                    </div>
                    <div style="border: 1px solid #cbd5e1; padding: 10px; border-radius: 6px; background: #ffffff;">
                      <div style="border-bottom: 1px dashed #64748b; height: 26px; margin-bottom: 6px;"></div>
                      <strong>(${target.transportManagerName || '...................................'})</strong><br/>
                      <span style="color: #475569;">ผู้จัดการฝ่ายขนส่ง / ผู้อนุมัติ</span><br/>
                      <span style="font-size: 8px; color: #64748b;">วันที่ ...../...../..........</span>
                    </div>
                  </div>
                </div>
              </div>
              <script>
                window.onload = function() {
                  setTimeout(function() {
                    window.print();
                  }, 300);
                };
              </script>
            </body>
          </html>
        `);
        printWindow.document.close();
      } else {
        window.print();
      }
    } catch {
      window.print();
    }
  };

  // Download Report directly as PDF file
  const handleDownloadPDF = async (reportToDownload?: InvestigationReport | null | unknown) => {
    let report: InvestigationReport | null = null;
    if (reportToDownload && typeof reportToDownload === 'object' && 'reportNo' in reportToDownload && typeof (reportToDownload as any).reportNo === 'string') {
      report = reportToDownload as InvestigationReport;
    } else {
      report = previewReport || currentReport;
    }

    if (!report) return;

    const originalScrollY = window.scrollY;
    const originalScrollX = window.scrollX;

    try {
      setIsExportingPDF(true);

      // Scroll to top so html2canvas reads coordinates correctly without vertical offset blanking
      window.scrollTo(0, 0);

      // Create a clean container placed at top-left of page with absolute positioning
      const pdfContainer = document.createElement('div');
      pdfContainer.style.position = 'absolute';
      pdfContainer.style.left = '0px';
      pdfContainer.style.top = '0px';
      pdfContainer.style.width = '794px'; // A4 standard width at 96dpi
      pdfContainer.style.zIndex = '99999';
      pdfContainer.style.backgroundColor = '#ffffff';
      pdfContainer.style.color = '#0f172a';
      pdfContainer.style.fontFamily = `'Sarabun', 'TH Sarabun Chana', 'Leelawadee UI', Arial, sans-serif`;
      pdfContainer.style.padding = '20px';
      pdfContainer.style.boxSizing = 'border-box';

      pdfContainer.innerHTML = `
        <div style="width: 100%; max-width: 754px; margin: 0 auto; background: #ffffff; color: #0f172a; padding: 20px; border: 2px solid #0f172a; border-radius: 8px; font-size: 12px; line-height: 1.5; box-sizing: border-box;">
          <!-- Header -->
          <div style="border-bottom: 2px solid #0f172a; padding-bottom: 12px; margin-bottom: 14px; display: flex; justify-content: space-between; align-items: flex-start;">
            <div>
              <div style="font-size: 10px; font-weight: 800; color: #581c87; letter-spacing: 0.5px; text-transform: uppercase;">SHE & FLEET SAFETY MANAGEMENT SYSTEM</div>
              <h1 style="font-size: 17px; font-weight: 800; color: #0f172a; margin: 4px 0 0 0; line-height: 1.3;">รายงานผลการสอบสวนอุบัติการณ์ & อลาร์มสะสม ${systemName}</h1>
              <div style="font-size: 10px; color: #475569;">${systemName} & Telematics Incident Investigation Report • ISO 45001 Compliance</div>
            </div>
            <div style="text-align: right; min-width: 180px;">
              <div style="font-size: 15px; font-weight: 800; color: #581c87; font-family: monospace;">${report.reportNo}</div>
              <div style="font-size: 10px; color: #475569;">วันที่สอบสวน: <strong>${report.investigationDate || '-'}</strong></div>
              <div style="font-size: 10px; color: #475569;">วันที่เกิดเหตุ: <strong>${report.incidentDate || '-'}</strong></div>
              <div style="font-size: 10px; color: #475569;">กลุ่มสัญญา: <strong>${report.contractGroup || '-'}</strong></div>
            </div>
          </div>

          <!-- Section 1 -->
          <div style="font-size: 11px; font-weight: 800; color: #581c87; background: #f3e8ff; padding: 6px 10px; border-radius: 4px; margin-top: 10px; margin-bottom: 8px; border: 1px solid #e9d5ff; text-transform: uppercase;">
            ส่วนที่ 1: ข้อมูลทั่วไปยานพาหนะ และพนักงานขับรถ
          </div>
          <div style="display: flex; flex-wrap: wrap; gap: 8px; background: #f8fafc; border: 1px solid #cbd5e1; padding: 10px; border-radius: 6px; margin-bottom: 6px;">
            <div style="flex: 1 1 22%; min-width: 150px;"><span style="font-size: 9px; color: #64748b; font-weight: 600; display: block;">ทะเบียนรถ:</span><span style="font-weight: 700; color: #0f172a; font-family: monospace; font-size: 13px;">${report.plate}</span></div>
            <div style="flex: 1 1 22%; min-width: 150px;"><span style="font-size: 9px; color: #64748b; font-weight: 600; display: block;">พนักงานขับรถ:</span><span style="font-weight: 700; color: #0f172a;">${report.driverName}</span> ${report.driverLicenseNo ? `<span style="font-size:9px; color:#64748b; display:block;">(ใบขับขี่: ${report.driverLicenseNo})</span>` : ''}</div>
            <div style="flex: 1 1 22%; min-width: 150px;"><span style="font-size: 9px; color: #64748b; font-weight: 600; display: block;">ประเภท Event / Alarm:</span><span style="font-weight: 700; color: #581c87;">${report.event} (${report.alarmType})</span></div>
            <div style="flex: 1 1 22%; min-width: 150px;"><span style="font-size: 9px; color: #64748b; font-weight: 600; display: block;">จำนวนครั้งสะสม:</span><span style="font-weight: 800; color: #b91c1c; font-family: monospace; font-size: 13px;">${report.totalAlarmCount} ครั้ง</span> ${report.rankInEvent ? `<span style="font-size:9px; color:#b91c1c;">(อันดับ Top ${report.rankInEvent})</span>` : ''}</div>
          </div>
          <div style="background: #f8fafc; border: 1px solid #cbd5e1; padding: 10px; border-radius: 6px;">
            <span style="font-size: 9px; color: #64748b; font-weight: 600; display: block;">เส้นทาง / พิกัดสถานที่เกิดเหตุบ่อย:</span>
            <span style="font-weight: 700; color: #0f172a;">${report.locationOrRoute || '-'}</span>
          </div>

          <!-- Section 2 -->
          <div style="font-size: 11px; font-weight: 800; color: #581c87; background: #f3e8ff; padding: 6px 10px; border-radius: 4px; margin-top: 12px; margin-bottom: 8px; border: 1px solid #e9d5ff; text-transform: uppercase;">
            ส่วนที่ 2: หลักฐานจากระบบ ${systemName} / MDVR / GPS Telematics
          </div>
          <div style="background: #f8fafc; border: 1px solid #cbd5e1; padding: 10px; border-radius: 6px; margin-bottom: 6px;">
            <strong style="color: #0f172a; font-size: 11px;">รายละเอียดคลิป VDO และข้อมูลความเร็ว GPS:</strong>
            <div style="margin-top: 4px; color: #334155; line-height: 1.5; background: #ffffff; padding: 8px; border: 1px solid #e2e8f0; border-radius: 4px;">${report.telematicsEvidence || '-'}</div>
          </div>
          <div style="background: #f8fafc; border: 1px solid #cbd5e1; padding: 10px; border-radius: 6px;">
            <strong style="color: #0f172a; font-size: 11px;">สภาพแวดล้อม สภาพอากาศ และช่วงเวลาเกิดเหตุ:</strong>
            <div style="margin-top: 4px; color: #334155; line-height: 1.5; background: #ffffff; padding: 8px; border: 1px solid #e2e8f0; border-radius: 4px;">${report.environmentalFactors || '-'}</div>
          </div>

          <!-- Section 3 -->
          <div style="font-size: 11px; font-weight: 800; color: #581c87; background: #f3e8ff; padding: 6px 10px; border-radius: 4px; margin-top: 12px; margin-bottom: 8px; border: 1px solid #e9d5ff; text-transform: uppercase;">
            ส่วนที่ 3: การวิเคราะห์สาเหตุที่แท้จริง (Root Cause Analysis - 5 Whys)
          </div>
          <div style="display: flex; gap: 8px; margin-bottom: 6px;">
            <div style="flex: 1; background: #f8fafc; border: 1px solid #cbd5e1; padding: 10px; border-radius: 6px;">
              <strong style="color: #581c87; font-size: 10px; display: block; margin-bottom: 4px;">1. ด้านบุคคล / พฤติกรรม (Human):</strong>
              <div style="color: #334155; line-height: 1.4;">${report.rootCauseHuman || '-'}</div>
            </div>
            <div style="flex: 1; background: #f8fafc; border: 1px solid #cbd5e1; padding: 10px; border-radius: 6px;">
              <strong style="color: #581c87; font-size: 10px; display: block; margin-bottom: 4px;">2. ด้านกายภาพ / อุปกรณ์ (Physical):</strong>
              <div style="color: #334155; line-height: 1.4;">${report.rootCausePhysical || '-'}</div>
            </div>
            <div style="flex: 1; background: #f8fafc; border: 1px solid #cbd5e1; padding: 10px; border-radius: 6px;">
              <strong style="color: #581c87; font-size: 10px; display: block; margin-bottom: 4px;">3. ด้านระบบบริหารจัดการ (Systemic):</strong>
              <div style="color: #334155; line-height: 1.4;">${report.rootCauseManagement || '-'}</div>
            </div>
          </div>

          <!-- Section 4 -->
          <div style="font-size: 11px; font-weight: 800; color: #581c87; background: #f3e8ff; padding: 6px 10px; border-radius: 4px; margin-top: 12px; margin-bottom: 8px; border: 1px solid #e9d5ff; text-transform: uppercase;">
            ส่วนที่ 4: มาตรการแก้ไข ป้องกัน และการลงโทษตามระเบียบ
          </div>
          <div style="display: flex; gap: 8px; margin-bottom: 6px;">
            <div style="flex: 1; background: #f8fafc; border: 1px solid #cbd5e1; padding: 10px; border-radius: 6px;">
              <strong style="color: #b91c1c; font-size: 10px; display: block; margin-bottom: 4px;">มาตรการแก้ไขทันที (Immediate Action):</strong>
              <div style="color: #334155; line-height: 1.4;">${report.immediateAction || '-'}</div>
            </div>
            <div style="flex: 1; background: #f8fafc; border: 1px solid #cbd5e1; padding: 10px; border-radius: 6px;">
              <strong style="color: #15803d; font-size: 10px; display: block; margin-bottom: 4px;">มาตรการป้องกันระยะยาว (Long-term Prevention):</strong>
              <div style="color: #334155; line-height: 1.4;">${report.longTermAction || '-'}</div>
            </div>
          </div>
          <div style="display: flex; gap: 8px; background: #f8fafc; border: 1px solid #cbd5e1; padding: 10px; border-radius: 6px;">
            <div style="flex: 1;"><span style="font-size: 9px; color: #64748b; font-weight: 600; display: block;">การลงโทษตามระเบียบ:</span><span style="font-weight: 700; color: #0f172a;">${report.disciplinaryAction || '-'}</span></div>
            <div style="flex: 1;"><span style="font-size: 9px; color: #64748b; font-weight: 600; display: block;">ผู้รับผิดชอบ:</span><span style="font-weight: 700; color: #0f172a;">${report.responsiblePerson || '-'}</span></div>
            <div style="flex: 1;"><span style="font-size: 9px; color: #64748b; font-weight: 600; display: block;">กำหนดเสร็จ:</span><span style="font-weight: 700; color: #15803d;">${report.targetDate || '-'}</span></div>
          </div>

          ${report.notes ? `
          <div style="background: #fefce8; border: 1px solid #fef08a; padding: 8px 10px; border-radius: 6px; margin-top: 8px; font-size: 11px;">
            <strong style="color: #854d0e;">หมายเหตุเพิ่มเติม:</strong> <span style="color: #713f12;">${report.notes}</span>
          </div>
          ` : ''}

          <!-- Status & Signatures -->
          <div style="margin-top: 16px; border-top: 2px solid #0f172a; padding-top: 12px;">
            <div style="display: flex; justify-content: space-between; align-items: center; font-size: 11px; margin-bottom: 12px;">
              <div><strong>สถานะรายงานสอบสวน:</strong> <span style="padding: 3px 10px; border-radius: 12px; font-weight: 700; background: ${report.status === 'เสร็จสมบูรณ์' ? '#dcfce7; color: #15803d; border: 1px solid #86efac;' : '#fef3c7; color: #b45309; border: 1px solid #fde68a;'}">${report.status}</span></div>
            </div>

            <div style="display: flex; gap: 12px; text-align: center; font-size: 10px;">
              <div style="flex: 1; border: 1px solid #cbd5e1; padding: 10px; border-radius: 6px; background: #ffffff;">
                <div style="border-bottom: 1px dashed #64748b; height: 26px; margin-bottom: 6px;"></div>
                <strong>(${report.investigatorName || '...................................'})</strong><br/>
                <span style="color: #475569;">ผู้สอบสวนอุบัติการณ์ / หัวหน้าทีม</span><br/>
                <span style="font-size: 8px; color: #64748b;">วันที่ ...../...../..........</span>
              </div>
              <div style="flex: 1; border: 1px solid #cbd5e1; padding: 10px; border-radius: 6px; background: #ffffff;">
                <div style="border-bottom: 1px dashed #64748b; height: 26px; margin-bottom: 6px;"></div>
                <strong>(${report.sheOfficerName || '...................................'})</strong><br/>
                <span style="color: #475569;">เจ้าหน้าที่ความปลอดภัย (จป.วิชาชีพ)</span><br/>
                <span style="font-size: 8px; color: #64748b;">วันที่ ...../...../..........</span>
              </div>
              <div style="flex: 1; border: 1px solid #cbd5e1; padding: 10px; border-radius: 6px; background: #ffffff;">
                <div style="border-bottom: 1px dashed #64748b; height: 26px; margin-bottom: 6px;"></div>
                <strong>(${report.transportManagerName || '...................................'})</strong><br/>
                <span style="color: #475569;">ผู้จัดการฝ่ายขนส่ง / ผู้อนุมัติ</span><br/>
                <span style="font-size: 8px; color: #64748b;">วันที่ ...../...../..........</span>
              </div>
            </div>
          </div>
        </div>
      `;

      document.body.appendChild(pdfContainer);

      // Brief delay for fonts/layout to settle
      await new Promise((resolve) => setTimeout(resolve, 200));

      const filename = `${report.reportNo}_${report.plate}_รายงานการสอบสวน.pdf`;
      const opt = {
        margin: [6, 6, 6, 6] as [number, number, number, number],
        filename: filename,
        image: { type: 'jpeg' as const, quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          logging: false,
          scrollY: 0,
          scrollX: 0,
          windowWidth: 800,
        },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' as const }
      };

      await html2pdf().set(opt).from(pdfContainer).save();

      document.body.removeChild(pdfContainer);
    } catch (err) {
      console.error('PDF export error:', err);
      handlePrintPDF(report);
    } finally {
      window.scrollTo(originalScrollX, originalScrollY);
      setIsExportingPDF(false);
    }
  };

  // Export List to Excel
  const handleExportExcel = () => {
    const dataToExport = reports.map((r) => ({
      'เลขที่รายงาน': r.reportNo,
      'วันที่สอบสวน': r.investigationDate,
      'กลุ่มสัญญา': r.contractGroup,
      'ทะเบียนรถ': r.plate,
      'พนักงานขับรถ': r.driverName,
      'เหตุการณ์ (Event)': r.event,
      'ประเภท Alarm': r.alarmType,
      'จำนวนครั้งสะสม': r.totalAlarmCount,
      'อันดับใน Event': r.rankInEvent || '-',
      'สาเหตุทางบุคคล': r.rootCauseHuman,
      'สาเหตุทางกายภาพ': r.rootCausePhysical,
      'มาตรการแก้ไข': r.immediateAction,
      'มาตรการป้องกัน': r.longTermAction,
      'สถานะการสอบสวน': r.status,
    }));
    exportToExcel(dataToExport, `รายงานผลการสอบสวน_${systemName}_${new Date().toISOString().split('T')[0]}`);
  };

  return (
    <div className="space-y-6">
      {/* Print CSS Rules */}
      <style>{`
        @media print {
          body, html {
            background-color: #ffffff !important;
            color: #000000 !important;
          }
          nav, header, footer, sidebar, .no-print {
            display: none !important;
          }
          .preview-modal-backdrop {
            position: static !important;
            background: transparent !important;
            padding: 0 !important;
            backdrop-filter: none !important;
            inset: auto !important;
          }
          .print-document {
            box-shadow: none !important;
            border: none !important;
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            color: #000000 !important;
            background-color: #ffffff !important;
          }
          .print-area {
            display: block !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 20px !important;
            background: white !important;
            color: black !important;
          }
          .print-area * {
            color: black !important;
            border-color: #cbd5e1 !important;
          }
          .print-border {
            border: 1px solid #000000 !important;
          }
          .page-break {
            page-break-before: always;
          }
        }
      `}</style>

      {/* Main Screen Header */}
      <div className="no-print bg-gradient-to-r from-slate-900 via-slate-900 to-sky-950 border border-slate-800 rounded-xl p-5 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-sky-500/20 text-sky-400 rounded-xl border border-sky-500/30">
              <FileCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white flex items-center gap-2">
                4. รายงานผลการสอบสวนอุบัติการณ์ & อลาร์มสะสม ({systemName})
                <span className="text-xs bg-sky-500/20 text-sky-300 border border-sky-500/40 px-2.5 py-0.5 rounded-full font-bold">
                  PDF & Print Ready
                </span>
              </h1>
              <p className="text-xs text-slate-300 font-medium mt-1.5">
                ดึงสถิติทะเบียนรถเกิด Event อลาร์มสูงสุด Top 5 อันดับแรก อัตโนมัติจากหัวข้อ 1. บันทึกสถิติ Alarm {systemName} ทำรายงานสอบสวนเชิงลึก
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="no-print flex items-center justify-between border-b border-slate-200 pb-2">
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setActiveReportTab('top5')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 cursor-pointer ${
              activeReportTab === 'top5'
                ? 'bg-amber-500 text-slate-950 shadow-md font-extrabold'
                : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>1. ทะเบียน Alarm สูงสุด 5 อันดับ (Top 5 Ranked)</span>
          </button>

          <button
            onClick={() => {
              setSelectedReportId(null);
              setActiveReportTab('editor');
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 cursor-pointer ${
              activeReportTab === 'editor'
                ? 'bg-purple-600 text-white shadow-md font-extrabold'
                : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>2. แบบฟอร์มรายงานผลการสอบสวน ({reports.filter((r) => r.status === 'อยู่ระหว่างดำเนินการ').length} รายการ)</span>
          </button>

          <button
            onClick={() => {
              setSelectedReportId(null);
              setActiveReportTab('list');
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 cursor-pointer ${
              activeReportTab === 'list'
                ? 'bg-sky-600 text-white shadow-md font-extrabold'
                : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>3. ประวัติรายงานที่เคยทำ ({reports.length} รายการ)</span>
          </button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* TAB 1: TOP 5 RANKED PLATES PER EVENT & CONTRACT GROUP    */}
      {/* ======================================================== */}
      {activeReportTab === 'top5' && (
        <div className="no-print space-y-6">
          {/* Enhanced Date Range & Filters Bar */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3.5 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-200 pb-3">
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-purple-600" />
                <span className="text-xs font-bold text-slate-900">กำหนดตัวกรองวันที่ & ดึงข้อมูล TOP 5 แต่ละ Event:</span>
              </div>

              {/* Quick Presets */}
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="text-slate-500 mr-1 font-semibold">เลือกด่วน:</span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedYear('2026');
                    setSelectedMonth('ALL');
                    setStartDate('');
                    setEndDate('');
                  }}
                  className={`px-2.5 py-1 rounded-lg border font-bold transition-all cursor-pointer ${
                    selectedYear === '2026' && selectedMonth === 'ALL' && !startDate && !endDate
                      ? 'bg-purple-600 text-white border-purple-500 shadow'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  พ.ศ. 2569 (2026)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedYear('2025');
                    setSelectedMonth('ALL');
                    setStartDate('');
                    setEndDate('');
                  }}
                  className={`px-2.5 py-1 rounded-lg border font-bold transition-all cursor-pointer ${
                    selectedYear === '2025' && selectedMonth === 'ALL' && !startDate && !endDate
                      ? 'bg-purple-600 text-white border-purple-500 shadow'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  พ.ศ. 2568 (2025)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedYear('2026');
                    setSelectedMonth('7');
                    setStartDate('');
                    setEndDate('');
                  }}
                  className={`px-2.5 py-1 rounded-lg border font-bold transition-all cursor-pointer ${
                    selectedYear === '2026' && selectedMonth === '7' && !startDate && !endDate
                      ? 'bg-purple-600 text-white border-purple-500 shadow'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  เดือนนี้ (ก.ค. 2569)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedYear('ALL');
                    setSelectedMonth('ALL');
                    setStartDate('');
                    setEndDate('');
                  }}
                  className={`px-2.5 py-1 rounded-lg border font-bold transition-all cursor-pointer ${
                    selectedYear === 'ALL' && selectedMonth === 'ALL' && !startDate && !endDate
                      ? 'bg-purple-600 text-white border-purple-500 shadow'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  ข้อมูลทั้งหมด (ทุกปี)
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                {/* Year Dropdown */}
                <div className="flex items-center space-x-1.5">
                  <span className="text-xs font-bold text-slate-700">ปี พ.ศ.:</span>
                  <select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(e.target.value)}
                    className="bg-slate-50 border border-slate-200 text-purple-700 text-xs font-bold rounded-lg px-3 py-1.5 focus:outline-none focus:border-purple-500"
                  >
                    <option value="ALL">ทุกปี พ.ศ. (All Years)</option>
                    {availableYears.map((yr) => (
                      <option key={yr} value={String(yr)}>
                        พ.ศ. {yr + 543} (ค.ศ. {yr})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Month Dropdown */}
                <div className="flex items-center space-x-1.5">
                  <span className="text-xs font-bold text-slate-700">เดือน:</span>
                  <select
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    className="bg-slate-50 border border-slate-200 text-purple-700 text-xs font-bold rounded-lg px-3 py-1.5 focus:outline-none focus:border-purple-500"
                  >
                    {monthOptions.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Specific Date Inputs */}
                <div className="flex items-center space-x-1.5">
                  <span className="text-xs font-bold text-slate-700">ตั้งแต่วันที่:</span>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="bg-slate-50 border border-slate-200 text-slate-900 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-purple-500 font-mono"
                  />
                </div>

                <div className="flex items-center space-x-1.5">
                  <span className="text-xs font-bold text-slate-700">ถึงวันที่:</span>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="bg-slate-50 border border-slate-200 text-slate-900 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-purple-500 font-mono"
                  />
                </div>

                {(startDate || endDate) && (
                  <button
                    type="button"
                    onClick={() => {
                      setStartDate('');
                      setEndDate('');
                    }}
                    className="text-[11px] text-amber-600 hover:text-amber-700 underline font-semibold px-1"
                  >
                    ล้างวันที่ระบุ
                  </button>
                )}

                {/* Group Selector */}
                <div className="flex items-center space-x-1.5">
                  <Filter className="w-3.5 h-3.5 text-amber-600" />
                  <span className="text-xs font-bold text-slate-700">กลุ่มสัญญา:</span>
                  <select
                    value={selectedGroup}
                    onChange={(e) => setSelectedGroup(e.target.value)}
                    className="bg-slate-50 border border-slate-200 text-slate-900 text-xs rounded-lg px-3 py-1.5 focus:outline-none focus:border-amber-500"
                  >
                    <option value="ALL">ทั้งหมด (All Contract Groups)</option>
                    <option value="COD-CLEAN/FUEL-SOUTH">COD-CLEAN/FUEL-SOUTH</option>
                    <option value="STO/COD-AVIA-SOUTH">STO/COD-AVIA-SOUTH</option>
                  </select>
                </div>

                {/* Event Selector */}
                <div className="flex items-center space-x-1.5">
                  <span className="text-xs font-bold text-slate-700">เหตุการณ์:</span>
                  <select
                    value={selectedEventFilter}
                    onChange={(e) => setSelectedEventFilter(e.target.value)}
                    className="bg-slate-50 border border-slate-200 text-slate-900 text-xs rounded-lg px-3 py-1.5 focus:outline-none focus:border-purple-500"
                  >
                    <option value="ALL">ทุกเหตุการณ์ (All Events)</option>
                    {availableEvents.map((evt) => (
                      <option key={evt} value={evt}>
                        {evt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="text-xs text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg flex items-center space-x-1.5 font-bold">
                <Activity className="w-3.5 h-3.5 text-amber-600" />
                <span>ดึง TOP 5 อัตโนมัติ: {top5DataByEventAndGroup.length} กลุ่ม Event</span>
              </div>
            </div>
          </div>

          {/* Render Cards per Event & Group */}
          {top5DataByEventAndGroup.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-500">
              <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-700">ไม่พบข้อมูลสถิติตามเงื่อนไขที่เลือก</p>
              <p className="text-xs text-slate-500 mt-1">
                โปรดเลือกเงื่อนไขกลุ่มสัญญา หรือตรวจสอบข้อมูลในหัวข้อ 1. บันทึกสถิติ Alarm {systemName}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {top5DataByEventAndGroup.map((section, idx) => (
                <div
                  key={`${section.group}-${section.event}-${idx}`}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm flex flex-col justify-between"
                >
                  <div>
                    {/* Header of Section */}
                    <div className="bg-slate-50 border-b border-slate-200 p-4 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-100 text-amber-800 border border-amber-200 rounded uppercase">
                          {section.group}
                        </span>
                        <h3 className="text-sm font-extrabold text-slate-900 mt-1.5 flex items-center gap-1.5">
                          <Activity className="w-4 h-4 text-purple-600" />
                          {section.event}
                        </h3>
                      </div>
                      <span className="text-xs text-slate-600 font-medium bg-white border border-slate-200 px-2.5 py-1 rounded-lg">
                        Top 5 ทะเบียนสะสมสูงสุด
                      </span>
                    </div>

                    {/* Table of Top 5 */}
                    <div className="p-3">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-200 text-slate-500 font-semibold text-[11px]">
                            <th className="py-2 px-2 text-center w-12">อันดับ</th>
                            <th className="py-2 px-2">ทะเบียนรถ / พขร.</th>
                            <th className="py-2 px-2 text-right">จำนวนเกิด Alarm</th>
                            <th className="py-2 px-2 text-center">ทำรายงาน</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {section.top5Plates.map((item) => {
                            const isRank1 = item.rank === 1;
                            const existingReport = reports.find(
                              (r) => r.plate === item.plate && (r.event === section.event || r.alarmType === item.alarmType)
                            ) || reports.find((r) => r.plate === item.plate);

                            const isInvestigated = existingReport && (existingReport.status === 'ทำรายงานเสร็จแล้ว' || existingReport.status === 'รายงานสอบสวนแล้ว' || existingReport.status === 'เสร็จสมบูรณ์');
                            const isInProgress = existingReport && existingReport.status === 'อยู่ระหว่างดำเนินการ';

                            return (
                              <tr key={item.plate} className="hover:bg-slate-50 transition-colors">
                                <td className="py-2.5 px-2 text-center">
                                  <span
                                    className={`inline-flex items-center justify-center w-6 h-6 rounded-full font-black text-xs ${
                                      item.rank === 1
                                        ? 'bg-purple-600 text-white shadow-sm'
                                        : item.rank === 2
                                        ? 'bg-amber-500 text-slate-950'
                                        : item.rank === 3
                                        ? 'bg-sky-500 text-slate-950'
                                        : 'bg-slate-100 text-slate-700'
                                    }`}
                                  >
                                    {item.rank}
                                  </span>
                                </td>
                                <td className="py-2.5 px-2">
                                  <div className="font-bold text-slate-900 font-mono flex items-center gap-1">
                                    <Truck className="w-3.5 h-3.5 text-slate-500" />
                                    {item.plate}
                                  </div>
                                  <p className="text-[11px] text-slate-500 mt-0.5">{item.driverName}</p>
                                </td>
                                <td className="py-2.5 px-2 text-right font-mono font-black text-amber-600 text-sm">
                                  {item.totalAlarm.toLocaleString()}{' '}
                                  <span className="text-[10px] text-slate-500 font-normal">ครั้ง</span>
                                </td>
                                <td className="py-2.5 px-2 text-center">
                                  {isInvestigated ? (
                                    <button
                                      onClick={() => {
                                        setCurrentReport(existingReport);
                                        setSelectedReportId(existingReport.id);
                                        setIsEditing(false);
                                        setActiveReportTab('editor');
                                      }}
                                      className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-lg text-[11px] font-bold transition-all cursor-pointer inline-flex items-center space-x-1"
                                      title="รายงานสำหรับทะเบียนนี้สอบสวนแล้ว (คลิกดู/แก้ไข)"
                                    >
                                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                      <span>ทำรายงานเสร็จแล้ว</span>
                                    </button>
                                  ) : isInProgress ? (
                                    <button
                                      onClick={() => {
                                        setCurrentReport(existingReport);
                                        setSelectedReportId(existingReport.id);
                                        setIsEditing(true);
                                        setActiveReportTab('editor');
                                      }}
                                      className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 rounded-lg text-[11px] font-bold transition-all cursor-pointer inline-flex items-center space-x-1"
                                      title="อยู่ระหว่างสอบสวน (คลิกเพื่อทำรายงานต่อ)"
                                    >
                                      <FileText className="w-3 h-3 text-amber-600" />
                                      <span>อยู่ระหว่างดำเนินการ</span>
                                    </button>
                                  ) : (
                                    <button
                                      onClick={() => handleGenerateReportFromTop5(section.group, section.event, item)}
                                      className="px-2.5 py-1 bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 rounded-lg text-[11px] font-bold transition-all cursor-pointer inline-flex items-center space-x-1"
                                      title="ดึงข้อมูลทะเบียนนี้เข้าแบบฟอร์มสอบสวน"
                                    >
                                      <FileCheck className="w-3 h-3 text-purple-600" />
                                      <span>สร้างรายงาน</span>
                                    </button>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-50 border-t border-slate-200 text-[11px] text-slate-500 flex items-center justify-between">
                    <span>* เรียงลำดับจากจำนวนครั้งสะสมในระบบ {systemName}</span>
                    <span className="text-emerald-700 font-medium">สถิติล่าสุดปี 2026</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 2: INVESTIGATION REPORT FORM EDITOR & PRINT PREVIEW  */}
      {/* ======================================================== */}
      {activeReportTab === 'editor' && selectedReportId === null && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-purple-600" />
                  รายการแบบฟอร์มรายงานผลการสอบสวน (เลือกรายงานเพื่อกดดูแบบฟอร์ม)
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  คลิกที่รายการด้านล่างเพื่อเปิดแสดงแบบฟอร์มรายงานสอบสวนฉบับเต็ม
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="ค้นหาเลขที่ / ทะเบียน / สัญญา..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="bg-slate-50 border border-slate-200 text-slate-900 text-xs rounded-lg pl-8 pr-3 py-1.5 focus:outline-none focus:border-purple-500 w-52 sm:w-64 font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Sequential List of Report Item Rows (Numbered 1, 2, 3, 4...) */}
            {(() => {
              const pendingList = reports
                .filter((r) => r.status === 'อยู่ระหว่างดำเนินการ')
                .filter(
                  (r) =>
                    r.plate.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    r.reportNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    r.driverName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    r.contractGroup.toLowerCase().includes(searchQuery.toLowerCase())
                );

              if (pendingList.length === 0) {
                return (
                  <div className="text-center py-12 px-4 bg-slate-50 rounded-xl border border-dashed border-slate-200 mt-5">
                    <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto mb-3 opacity-80" />
                    <h4 className="text-base font-bold text-slate-900 mb-1">ไม่มีแบบฟอร์มค้างดำเนินการ</h4>
                    <p className="text-xs text-slate-500 max-w-md mx-auto mb-4">
                      รายงานที่จัดทำ/สอบสวนเสร็จเรียบร้อยแล้วจะถูกย้ายไปจัดเก็บในหัวข้อที่ 3 "ประวัติรายงานที่เคยทำ"
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedReportId(null);
                        setActiveReportTab('list');
                      }}
                      className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs rounded-xl transition-all inline-flex items-center space-x-1.5 cursor-pointer shadow-sm"
                    >
                      <Layers className="w-4 h-4" />
                      <span>ดูประวัติรายงานที่ทำเสร็จแล้ว ({reports.length} รายการ)</span>
                    </button>
                  </div>
                );
              }

              return (
                <div className="space-y-3 mt-5">
                  {pendingList.map((r, index) => {
                    const thaiDate = formatThaiDate(r.incidentDate);
                    const seqNo = index + 1;
                    return (
                      <div
                        key={r.id}
                        onClick={() => {
                          setCurrentReport(r);
                          setSelectedReportId(r.id);
                        }}
                        className="bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-purple-300 rounded-xl p-4 transition-all duration-200 cursor-pointer shadow-sm hover:shadow-purple-500/10 group flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        {/* Left Side: Sequence Number + Primary Info */}
                        <div className="flex items-start md:items-center space-x-4 flex-1">
                          {/* Big Sequential Number Badge (1, 2, 3, 4...) */}
                          <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-purple-100 border border-purple-200 flex items-center justify-center font-bold font-mono text-purple-800 text-base group-hover:bg-purple-600 group-hover:text-white transition-all shadow-sm">
                            {seqNo}
                          </div>

                          {/* Summary Info */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 flex-1 text-xs">
                            {/* 1. เลขที่รายงาน */}
                            <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                              <span className="text-[10px] text-slate-500 font-medium block">1. เลขที่รายงาน:</span>
                              <span className="font-mono font-bold text-amber-700 text-xs mt-0.5 block">{r.reportNo}</span>
                            </div>

                            {/* 2. ทะเบียนรถ */}
                            <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                              <span className="text-[10px] text-slate-500 font-medium block">2. ทะเบียนรถ:</span>
                              <span className="font-mono font-bold text-slate-900 text-sm flex items-center gap-1 mt-0.5">
                                <Truck className="w-3.5 h-3.5 text-purple-600" />
                                {r.plate}
                              </span>
                            </div>

                            {/* 3. วันที่ เดือน ปีที่เกิด */}
                            <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                              <span className="text-[10px] text-slate-500 font-medium block">3. วันที่ เดือน ปีที่เกิด:</span>
                              <span className="font-bold text-amber-700 text-xs flex items-center gap-1 mt-0.5">
                                <Calendar className="w-3.5 h-3.5 text-amber-600" />
                                {thaiDate}
                              </span>
                            </div>

                            {/* 4. สัญญาที่เกิด */}
                            <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                              <span className="text-[10px] text-slate-500 font-medium block">4. สัญญาที่เกิด:</span>
                              <span
                                className={`inline-block font-bold text-xs mt-0.5 px-2 py-0.5 rounded ${
                                  r.contractGroup.includes('AVIA')
                                    ? 'bg-sky-50 text-sky-800 border border-sky-200'
                                    : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                }`}
                              >
                                {r.contractGroup}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Right Side: Event & Action Button */}
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between md:justify-end gap-3 border-t md:border-t-0 border-slate-200 pt-3 md:pt-0">
                          <div className="text-left md:text-right text-xs max-w-xs">
                            <span className="text-[10px] text-slate-500 block font-medium">เหตุการณ์:</span>
                            <span className="font-bold text-slate-800 line-clamp-1">{r.event}</span>
                          </div>

                          <button
                            type="button"
                            className="px-4 py-2 bg-purple-600 group-hover:bg-purple-700 text-white font-bold rounded-lg transition-all flex items-center space-x-1.5 shadow-sm text-xs cursor-pointer flex-shrink-0"
                          >
                            <Eye className="w-4 h-4 text-amber-300" />
                            <span>เปิดดูแบบฟอร์ม</span>
                            <ChevronRight className="w-4 h-4 ml-0.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* DETAILED REPORT FORM VIEW (WHEN REPORT IS SELECTED) */}
      {activeReportTab === 'editor' && selectedReportId !== null && (
        <div className="space-y-6">
          {/* Action Bar for Editor */}
          <div className="no-print bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm">
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => setSelectedReportId(null)}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg border border-slate-200 transition-all cursor-pointer flex items-center space-x-1.5"
                title="ย้อนกลับไปหน้ารายการรายงาน"
              >
                <ChevronRight className="w-4 h-4 text-slate-500 rotate-180" />
                <span>ย้อนกลับไปเลือกรายงาน</span>
              </button>

              <div className="hidden md:flex items-center space-x-2 text-xs font-mono bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                <span className="text-amber-700 font-bold">{currentReport.reportNo}</span>
                <span className="text-slate-300">|</span>
                <span className="text-slate-900 font-bold">{currentReport.plate}</span>
                <span className="text-slate-300">|</span>
                <span className="text-purple-700 font-semibold">{currentReport.contractGroup}</span>
                <span className="text-slate-300">|</span>
                <span className="text-amber-700">{formatThaiDate(currentReport.incidentDate)}</span>
              </div>

              <button
                onClick={() => setIsEditing(!isEditing)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5 ${
                  isEditing
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
                }`}
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>{isEditing ? 'โหมดแก้ไขข้อมูล (Editing)' : 'เปิดแก้ไขแบบฟอร์ม'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleDeleteReport(currentReport.id)}
                className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5"
                title="ลบรายงานนี้ออกจากระบบ"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>ลบรายงาน</span>
              </button>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => handleOpenPreview(currentReport)}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl shadow-sm transition-all flex items-center space-x-1.5 cursor-pointer"
              >
                <Eye className="w-4 h-4 text-amber-300" />
                <span>ดูพรีวิว PDF ก่อนพิมพ์</span>
              </button>

              <button
                onClick={() => handlePrintPDF(currentReport)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl border border-slate-200 transition-all flex items-center space-x-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4 text-purple-600" />
                <span>พิมพ์เอกสาร PDF</span>
              </button>
            </div>
          </div>

          {/* FORM EDITOR MODE */}
          {isEditing && (
            <div className="no-print bg-white border border-purple-200 rounded-xl p-6 shadow-sm space-y-6">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <h3 className="text-base font-bold text-purple-700 flex items-center gap-2">
                  <Edit2 className="w-5 h-5" />
                  แก้ไขรายละเอียดรายงานผลการสอบสวน (Report Editor)
                </h3>
                <span className="text-xs text-slate-500 font-mono">{currentReport.reportNo}</span>
              </div>

              {/* Form Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">เลขที่รายงาน:</label>
                  <input
                    type="text"
                    value={currentReport.reportNo}
                    onChange={(e) => setCurrentReport({ ...currentReport, reportNo: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg p-2 font-mono focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">วันที่สอบสวน:</label>
                  <input
                    type="date"
                    value={currentReport.investigationDate}
                    onChange={(e) => setCurrentReport({ ...currentReport, investigationDate: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg p-2 focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">วันที่เกิดเหตุ/ตรวจพบ:</label>
                  <input
                    type="date"
                    value={currentReport.incidentDate}
                    onChange={(e) => setCurrentReport({ ...currentReport, incidentDate: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg p-2 focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">กลุ่มสัญญา (Contract Group):</label>
                  <input
                    type="text"
                    value={currentReport.contractGroup}
                    onChange={(e) => setCurrentReport({ ...currentReport, contractGroup: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg p-2 focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">ทะเบียนรถ:</label>
                  <input
                    type="text"
                    value={currentReport.plate}
                    onChange={(e) => setCurrentReport({ ...currentReport, plate: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg p-2 font-mono font-bold text-amber-700 focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">พนักงานขับรถ (Driver Name):</label>
                  <input
                    type="text"
                    value={currentReport.driverName}
                    onChange={(e) => setCurrentReport({ ...currentReport, driverName: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg p-2 focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">เหตุการณ์ (Event):</label>
                  <input
                    type="text"
                    value={currentReport.event}
                    onChange={(e) => setCurrentReport({ ...currentReport, event: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg p-2 focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">ประเภท Alarm:</label>
                  <select
                    value={currentReport.alarmType}
                    onChange={(e) => setCurrentReport({ ...currentReport, alarmType: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg p-2 focus:border-purple-500 font-medium"
                  >
                    {systemName === 'FATIGUE' ? (
                      <>
                        <option value="Fatigue">Fatigue (อาการง่วงนอน/เหนื่อยล้า)</option>
                        <option value="Attention off road">Attention off road (เสียสมาธิ/ไม่มองทาง)</option>
                        <option value="Field of view exception">Field of view exception (กล้องเบี่ยงเบน/บดบัง)</option>
                        <option value="FATIGUE ไม่พร้อมใช้งาน">FATIGUE ไม่พร้อมใช้งาน</option>
                      </>
                    ) : (
                      <>
                        <option value="Safety alarm">Safety alarm</option>
                        <option value="Checking alarm">Checking alarm</option>
                        <option value="Abnormal alarm">Abnormal alarm</option>
                      </>
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">จำนวนครั้งสะสม (Total Alarm):</label>
                  <input
                    type="number"
                    value={currentReport.totalAlarmCount}
                    onChange={(e) => setCurrentReport({ ...currentReport, totalAlarmCount: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg p-2 font-mono focus:border-purple-500"
                  />
                </div>
              </div>

              {/* Text Areas for Investigation Sections */}
              <div className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-800 font-bold mb-1">1. สถานที่ / เส้นทางเกิดเหตุ:</label>
                  <input
                    type="text"
                    value={currentReport.locationOrRoute}
                    onChange={(e) => setCurrentReport({ ...currentReport, locationOrRoute: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg p-2 focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-800 font-bold mb-1">2. หลักฐานจากระบบ {systemName} / MDVR / GPS Telematics:</label>
                  <textarea
                    rows={2}
                    value={currentReport.telematicsEvidence}
                    onChange={(e) => setCurrentReport({ ...currentReport, telematicsEvidence: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg p-2 focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-800 font-bold mb-1">3. สภาพแวดล้อม / สภาพอากาศ / ช่วงเวลา:</label>
                  <textarea
                    rows={2}
                    value={currentReport.environmentalFactors}
                    onChange={(e) => setCurrentReport({ ...currentReport, environmentalFactors: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg p-2 focus:border-purple-500"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-amber-700 font-bold mb-1">สาเหตุทางด้านบุคคล/พฤติกรรม (Human Factor):</label>
                    <textarea
                      rows={3}
                      value={currentReport.rootCauseHuman}
                      onChange={(e) => setCurrentReport({ ...currentReport, rootCauseHuman: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg p-2 focus:border-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sky-700 font-bold mb-1">สาเหตุทางกายภาพ/อุปกรณ์ (Physical Factor):</label>
                    <textarea
                      rows={3}
                      value={currentReport.rootCausePhysical}
                      onChange={(e) => setCurrentReport({ ...currentReport, rootCausePhysical: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg p-2 focus:border-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-emerald-700 font-bold mb-1">สาเหตุทางระบบการจัดการ (Management System):</label>
                    <textarea
                      rows={3}
                      value={currentReport.rootCauseManagement}
                      onChange={(e) => setCurrentReport({ ...currentReport, rootCauseManagement: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg p-2 focus:border-purple-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-purple-700 font-bold mb-1">มาตรการแก้ไขทันที (Immediate Action):</label>
                    <textarea
                      rows={2}
                      value={currentReport.immediateAction}
                      onChange={(e) => setCurrentReport({ ...currentReport, immediateAction: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg p-2 focus:border-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-emerald-700 font-bold mb-1">มาตรการป้องกันระยะยาว (Long-term Prevention):</label>
                    <textarea
                      rows={2}
                      value={currentReport.longTermAction}
                      onChange={(e) => setCurrentReport({ ...currentReport, longTermAction: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg p-2 focus:border-purple-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-slate-800 font-bold mb-1">การลงโทษตามระเบียบวินัย:</label>
                    <input
                      type="text"
                      value={currentReport.disciplinaryAction}
                      onChange={(e) => setCurrentReport({ ...currentReport, disciplinaryAction: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg p-2 focus:border-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-800 font-bold mb-1">ผู้รับผิดชอบ:</label>
                    <input
                      type="text"
                      value={currentReport.responsiblePerson}
                      onChange={(e) => setCurrentReport({ ...currentReport, responsiblePerson: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg p-2 focus:border-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-800 font-bold mb-1">กำหนดเสร็จ (Target Date):</label>
                    <input
                      type="date"
                      value={currentReport.targetDate}
                      onChange={(e) => setCurrentReport({ ...currentReport, targetDate: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg p-2 focus:border-purple-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-slate-800 font-bold mb-1">ชื่อผู้สอบสวน:</label>
                    <input
                      type="text"
                      value={currentReport.investigatorName}
                      onChange={(e) => setCurrentReport({ ...currentReport, investigatorName: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg p-2 focus:border-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-800 font-bold mb-1">เจ้าหน้าที่ จป.วิชาชีพ:</label>
                    <input
                      type="text"
                      value={currentReport.sheOfficerName}
                      onChange={(e) => setCurrentReport({ ...currentReport, sheOfficerName: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg p-2 focus:border-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-800 font-bold mb-1">ผู้จัดการฝ่ายขนส่ง:</label>
                    <input
                      type="text"
                      value={currentReport.transportManagerName}
                      onChange={(e) => setCurrentReport({ ...currentReport, transportManagerName: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 text-slate-900 rounded-lg p-2 focus:border-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-800 font-bold mb-1">สถานะรายงาน:</label>
                    <select
                      value={currentReport.status}
                      onChange={(e) => setCurrentReport({ ...currentReport, status: e.target.value as any })}
                      className="w-full bg-slate-50 border border-slate-300 text-emerald-800 font-bold rounded-lg p-2 focus:border-purple-500 cursor-pointer"
                    >
                      <option value="อยู่ระหว่างดำเนินการ">อยู่ระหว่างดำเนินการ</option>
                      <option value="ทำรายงานเสร็จแล้ว">ทำรายงานเสร็จแล้ว</option>
                      <option value="รายงานสอบสวนแล้ว">รายงานสอบสวนแล้ว</option>
                      <option value="เสร็จสมบูรณ์">เสร็จสมบูรณ์</option>
                      <option value="เฝ้าระวังกรณีพิเศษ">เฝ้าระวังกรณีพิเศษ</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-3 border-t border-slate-200">
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => handleDeleteReport(currentReport.id)}
                    className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-xl border border-rose-200 transition-all flex items-center space-x-1.5 cursor-pointer"
                    title="ลบรายงานนี้ออกจากระบบ"
                  >
                    <Trash2 className="w-4 h-4 text-rose-600" />
                    <span>ลบรายงานนี้</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 transition-all flex items-center space-x-1 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                    <span>ปิดโหมดแก้ไข</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const updatedReport: InvestigationReport = {
                        ...currentReport,
                        status: 'ทำรายงานเสร็จแล้ว',
                      };
                      setCurrentReport(updatedReport);
                      const updated = reports.map((r) => (r.id === updatedReport.id ? updatedReport : r));
                      saveReportsList(updated);
                      setIsEditing(false);
                      setSelectedReportId(null);
                      setActiveReportTab('list');
                    }}
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center space-x-1 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>บันทึกการปรับปรุงรายงาน</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* OFFICIAL PRINTABLE PDF REPORT DOCUMENT */}
          {!isEditing && (
            <div className="print-area bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-sm text-slate-900 font-sans space-y-6">
            {/* Report Document Header */}
            <div className="border-b-2 border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-purple-50 text-purple-700 border border-purple-200 rounded-xl">
                  <ShieldCheck className="w-8 h-8" />
                </div>
                <div>
                  <span className="text-[10px] font-bold tracking-widest text-purple-700 uppercase">
                    SHE & FLEET SAFETY MANAGEMENT SYSTEM
                  </span>
                  <h2 className="text-xl font-black text-slate-900 tracking-wide">
                    รายงานผลการสอบสวนอุบัติการณ์ & อลาร์มสะสม {systemName}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {systemName} & Telematics Incident Investigation Report • ISO 45001 Compliance
                  </p>
                </div>
              </div>

              <div className="text-right text-xs">
                <p className="font-mono font-bold text-amber-700 text-sm">{currentReport.reportNo}</p>
                <p className="text-slate-500 mt-0.5">วันที่สอบสวน: {currentReport.investigationDate}</p>
                <p className="text-slate-500">กลุ่มสัญญา: {currentReport.contractGroup}</p>
              </div>
            </div>

            {/* Section 1: General Info */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-200 pb-1">
                <Truck className="w-4 h-4" />
                ส่วนที่ 1: ข้อมูลทั่วไปยานพาหนะ และเหตุการณ์ Alarm
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
                <div>
                  <span className="text-slate-500 text-[11px] block">ทะเบียนรถ:</span>
                  <span className="font-mono font-bold text-slate-900 text-sm">{currentReport.plate}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block">พนักงานขับรถ:</span>
                  <span className="font-bold text-slate-800">{currentReport.driverName}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block">ประเภท Event / Alarm:</span>
                  <span className="font-bold text-purple-800">
                    {currentReport.event} ({currentReport.alarmType})
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block">จำนวนครั้งเกิดสะสม:</span>
                  <span className="font-mono font-black text-amber-700 text-base">
                    {currentReport.totalAlarmCount} ครั้ง
                  </span>
                </div>
                <div className="col-span-2 sm:col-span-4 mt-1 pt-2 border-t border-slate-200">
                  <span className="text-slate-500 text-[11px] block">เส้นทาง / พิกัดสถานที่เกิดเหตุบ่อย:</span>
                  <span className="text-slate-700 font-medium">{currentReport.locationOrRoute}</span>
                </div>
              </div>
            </div>

            {/* Section 2: Telematics Findings */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-sky-800 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-200 pb-1">
                <Camera className="w-4 h-4" />
                ส่วนที่ 2: หลักฐานจากระบบ IVMS / MDVR / GPS Telematics
              </h3>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs space-y-2">
                <div>
                  <span className="font-bold text-slate-800 block mb-1">รายละเอียดคลิป VDO และข้อมูลความเร็ว GPS:</span>
                  <p className="text-slate-800 bg-white p-2.5 rounded-lg border border-slate-200 leading-relaxed">
                    {currentReport.telematicsEvidence}
                  </p>
                </div>
                <div>
                  <span className="font-bold text-slate-800 block mb-1">สภาพแวดล้อม สภาพอากาศ และช่วงเวลาที่เกิดเหตุ:</span>
                  <p className="text-slate-800 bg-white p-2.5 rounded-lg border border-slate-200 leading-relaxed">
                    {currentReport.environmentalFactors}
                  </p>
                </div>
              </div>
            </div>

            {/* Section 3: Root Cause Analysis */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-200 pb-1">
                <AlertTriangle className="w-4 h-4" />
                ส่วนที่ 3: การวิเคราะห์สาเหตุที่แท้จริง (Root Cause Analysis - 5 Whys)
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                  <span className="font-bold text-amber-800 block mb-1">1. ด้านบุคคล / พฤติกรรม (Human Factor):</span>
                  <p className="text-slate-700 leading-relaxed">{currentReport.rootCauseHuman}</p>
                </div>

                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                  <span className="font-bold text-sky-800 block mb-1">2. ด้านกายภาพ / อุปกรณ์ (Physical Factor):</span>
                  <p className="text-slate-700 leading-relaxed">{currentReport.rootCausePhysical}</p>
                </div>

                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                  <span className="font-bold text-emerald-800 block mb-1">3. ด้านระบบบริหารจัดการ (Systemic Factor):</span>
                  <p className="text-slate-700 leading-relaxed">{currentReport.rootCauseManagement}</p>
                </div>
              </div>
            </div>

            {/* Section 4: Corrective & Preventive Actions */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-emerald-800 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-200 pb-1">
                <CheckCircle2 className="w-4 h-4" />
                ส่วนที่ 4: มาตรการแก้ไข ป้องกัน และการลงโทษตามระเบียบ
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                  <span className="font-bold text-purple-800 block mb-1">มาตรการแก้ไขทันที (Immediate Action):</span>
                  <p className="text-slate-700 leading-relaxed">{currentReport.immediateAction}</p>
                </div>

                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                  <span className="font-bold text-emerald-800 block mb-1">มาตรการป้องกันระยะยาว (Long-term Prevention):</span>
                  <p className="text-slate-700 leading-relaxed">{currentReport.longTermAction}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs">
                <div>
                  <span className="text-slate-500 block">การลงโทษตามระเบียบ:</span>
                  <span className="font-bold text-amber-800">{currentReport.disciplinaryAction}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">ผู้รับผิดชอบดำเนินการ:</span>
                  <span className="font-semibold text-slate-800">{currentReport.responsiblePerson}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">กำหนดเสร็จ (Target Date):</span>
                  <span className="font-mono font-bold text-emerald-700">{currentReport.targetDate}</span>
                </div>
              </div>
            </div>

            {/* Section 5: Signatures & Verification */}
            <div className="pt-4 border-t border-slate-200 space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-700">สถานะการสอบสวน:</span>
                <span className="px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-300 font-bold rounded-full">
                  {currentReport.status}
                </span>
              </div>

              {/* Signature Boxes */}
              <div className="grid grid-cols-3 gap-4 pt-4 text-center text-xs">
                <div className="border border-slate-200 p-3.5 rounded-xl bg-slate-50">
                  <div className="h-10 border-b border-dashed border-slate-300 mb-2"></div>
                  <div className="flex items-center justify-center">
                    <span className="text-slate-500 font-bold mr-1">(</span>
                    <input
                      type="text"
                      value={currentReport.investigatorName || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCurrentReport(prev => ({ ...prev, investigatorName: val }));
                      }}
                      placeholder="พิมพ์ชื่อผู้สอบสวน..."
                      className="text-center font-bold text-amber-800 bg-transparent border-b border-slate-300 hover:border-purple-500 focus:border-purple-500 focus:outline-none px-1 py-0.5 text-xs w-full max-w-[210px]"
                    />
                    <span className="text-slate-500 font-bold ml-1">)</span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-1">ผู้สอบสวนอุบัติการณ์ / หัวหน้าทีม</p>
                  <p className="text-[10px] text-slate-500 mt-1">วันที่ ...../...../..........</p>
                </div>

                <div className="border border-slate-200 p-3.5 rounded-xl bg-slate-50">
                  <div className="h-10 border-b border-dashed border-slate-300 mb-2"></div>
                  <div className="flex items-center justify-center">
                    <span className="text-slate-500 font-bold mr-1">(</span>
                    <input
                      type="text"
                      value={currentReport.sheOfficerName || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCurrentReport(prev => ({ ...prev, sheOfficerName: val }));
                      }}
                      placeholder="พิมพ์ชื่อ จป.วิชาชีพ..."
                      className="text-center font-bold text-amber-800 bg-transparent border-b border-slate-300 hover:border-purple-500 focus:border-purple-500 focus:outline-none px-1 py-0.5 text-xs w-full max-w-[210px]"
                    />
                    <span className="text-slate-500 font-bold ml-1">)</span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-1">เจ้าหน้าที่ความปลอดภัย (จป.วิชาชีพ)</p>
                  <p className="text-[10px] text-slate-500 mt-1">วันที่ ...../...../..........</p>
                </div>

                <div className="border border-slate-200 p-3.5 rounded-xl bg-slate-50">
                  <div className="h-10 border-b border-dashed border-slate-300 mb-2"></div>
                  <div className="flex items-center justify-center">
                    <span className="text-slate-500 font-bold mr-1">(</span>
                    <input
                      type="text"
                      value={currentReport.transportManagerName || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCurrentReport(prev => ({ ...prev, transportManagerName: val }));
                      }}
                      placeholder="พิมพ์ชื่อ ผจก.ขนส่ง..."
                      className="text-center font-bold text-amber-800 bg-transparent border-b border-slate-300 hover:border-purple-500 focus:border-purple-500 focus:outline-none px-1 py-0.5 text-xs w-full max-w-[210px]"
                    />
                    <span className="text-slate-500 font-bold ml-1">)</span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-1">ผู้จัดการฝ่ายขนส่ง / ผู้อนุมัติ</p>
                  <p className="text-[10px] text-slate-500 mt-1">วันที่ ...../...../..........</p>
                </div>
              </div>
            </div>
          </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 3: LIST OF SAVED INVESTIGATION REPORTS               */}
      {/* ======================================================== */}
      {activeReportTab === 'list' && (
        <div className="no-print space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-sky-600" />
              รายการรายงานผลการสอบสวนที่บันทึกแล้ว ({reports.length} รายการ)
            </h3>

            <div className="relative w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="ค้นหาตามทะเบียน / เลขที่..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-xs rounded-lg pl-8 pr-3 py-1.5 focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                  <th className="py-3 px-3">เลขที่รายงาน</th>
                  <th className="py-3 px-3">กลุ่มสัญญา</th>
                  <th className="py-3 px-3">ทะเบียน / พขร.</th>
                  <th className="py-3 px-3">เหตุการณ์ (Event)</th>
                  <th className="py-3 px-3 text-center">สะสม</th>
                  <th className="py-3 px-3">สถานะ</th>
                  <th className="py-3 px-3 text-center">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {reports
                  .filter(
                    (r) =>
                      r.plate.toLowerCase().includes(searchQuery.toLowerCase()) ||
                      r.reportNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
                      r.driverName.toLowerCase().includes(searchQuery.toLowerCase())
                  )
                  .map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-3 font-mono font-bold text-amber-700">{r.reportNo}</td>
                      <td className="py-3 px-3">
                        <span className="text-[10px] px-2 py-0.5 bg-slate-100 text-slate-700 rounded font-semibold">
                          {r.contractGroup}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-bold text-slate-900 font-mono">{r.plate}</div>
                        <p className="text-[11px] text-slate-500">{r.driverName}</p>
                      </td>
                      <td className="py-3 px-3 font-medium text-slate-800">
                        {r.event}
                        <span className="block text-[10px] text-purple-700 font-normal">{r.alarmType}</span>
                      </td>
                      <td className="py-3 px-3 text-center font-mono font-bold text-amber-700">
                        {r.totalAlarmCount}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                            r.status === 'ทำรายงานเสร็จแล้ว' || r.status === 'รายงานสอบสวนแล้ว' || r.status === 'เสร็จสมบูรณ์'
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                              : 'bg-amber-50 text-amber-800 border border-amber-300'
                          }`}
                        >
                          {r.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center">
                        <div className="flex items-center justify-center space-x-1.5">
                          <button
                            onClick={() => handleOpenPreview(r)}
                            className="px-2.5 py-1 bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 rounded-lg text-xs font-bold transition-all cursor-pointer inline-flex items-center space-x-1"
                            title="ดูพรีวิวเอกสารก่อนสั่งพิมพ์ PDF"
                          >
                            <Eye className="w-3 h-3 text-purple-600" />
                            <span>พรีวิว PDF</span>
                          </button>

                          <button
                            onClick={() => {
                              setCurrentReport(r);
                              setSelectedReportId(r.id);
                              setActiveReportTab('editor');
                              setIsEditing(true);
                            }}
                            className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-lg text-xs font-bold transition-all cursor-pointer inline-flex items-center space-x-1"
                            title="แก้ไขข้อมูลรายงาน"
                          >
                            <Edit2 className="w-3 h-3 text-sky-600" />
                            <span>แก้ไข</span>
                          </button>

                          <button
                            onClick={() => handleDeleteReport(r.id)}
                            className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-bold transition-all cursor-pointer inline-flex items-center space-x-1"
                            title="ลบรายงานนี้ออกจากระบบ"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>ลบ</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* PDF PRINT PREVIEW MODAL                                   */}
      {/* ======================================================== */}
      {isPreviewModalOpen && previewReport && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-md flex flex-col items-center justify-start p-3 sm:p-6 animate-fade-in preview-modal-backdrop">
          {/* Modal Floating Top Bar (no-print) */}
          <div className="no-print sticky top-0 z-20 w-full max-w-4xl bg-white border border-slate-200 rounded-2xl p-4 mb-4 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center space-x-3">
              <span className="p-2.5 bg-purple-50 text-purple-700 rounded-xl border border-purple-200">
                <Eye className="w-5 h-5" />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-extrabold bg-purple-100 text-purple-800 border border-purple-200 px-2 py-0.5 rounded uppercase tracking-wider">
                    PDF PREVIEW MODE
                  </span>
                  <span className="text-xs font-mono font-bold text-amber-700">{previewReport.reportNo}</span>
                </div>
                <h3 className="text-xs font-bold text-slate-900 mt-0.5">
                  ตัวอย่างก่อนพิมพ์เอกสาร: ทะเบียน {previewReport.plate} ({previewReport.event})
                </h3>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => handlePrintPDF(previewReport)}
                className="px-4 py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl shadow-sm transition-all flex items-center space-x-2 cursor-pointer"
                title="สั่งพิมพ์เอกสาร หรือเลือก บันทึกเป็น PDF ผ่านเบราว์เซอร์"
              >
                <Printer className="w-4 h-4 text-amber-300" />
                <span>พิมพ์เอกสาร</span>
              </button>

              <button
                onClick={() => handleDownloadPDF(previewReport)}
                disabled={isExportingPDF}
                className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-sm transition-all flex items-center space-x-2 cursor-pointer"
                title="ดาวน์โหลดไฟล์รายงานเป็น PDF"
              >
                <Download className="w-4 h-4 text-white" />
                <span>{isExportingPDF ? 'กำลังสร้าง PDF...' : 'ดาวน์โหลด PDF'}</span>
              </button>

              <button
                onClick={() => {
                  setIsPreviewModalOpen(false);
                  setPreviewReport(null);
                }}
                className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl border border-slate-200 transition-all flex items-center space-x-1.5 cursor-pointer"
                title="ปิดหน้าต่างพรีวิว"
              >
                <X className="w-4 h-4" />
                <span>ปิด</span>
              </button>
            </div>
          </div>

          {/* Printable Document Paper */}
          <div className="print-document bg-white text-slate-900 rounded-xl shadow-2xl p-6 sm:p-10 max-w-4xl w-full my-auto font-sans border border-slate-300 space-y-6 text-xs sm:text-sm">
            {/* Header */}
            <div className="border-b-2 border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-purple-100 text-purple-800 border border-purple-300 rounded-xl">
                  <ShieldCheck className="w-8 h-8" />
                </div>
                <div>
                  <span className="text-[10px] font-bold tracking-widest text-purple-900 uppercase">
                    SHE & FLEET SAFETY MANAGEMENT SYSTEM
                  </span>
                  <h1 className="text-lg sm:text-xl font-black text-slate-900 tracking-wide">
                    รายงานผลการสอบสวนอุบัติการณ์ & อลาร์มสะสม {systemName}
                  </h1>
                  <p className="text-xs text-slate-600">
                    {systemName} & Telematics Incident Investigation Report • ISO 45001 Compliance
                  </p>
                </div>
              </div>

              <div className="text-right text-xs">
                <p className="font-mono font-bold text-purple-900 text-base">{previewReport.reportNo}</p>
                <p className="text-slate-600 mt-0.5">วันที่สอบสวน: {previewReport.investigationDate}</p>
                <p className="text-slate-600">กลุ่มสัญญา: {previewReport.contractGroup}</p>
              </div>
            </div>

            {/* Section 1 */}
            <div className="space-y-2">
              <h3 className="text-xs font-black text-purple-900 uppercase tracking-wider bg-purple-50 p-2 rounded border border-purple-200 flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-purple-700" />
                ส่วนที่ 1: ข้อมูลทั่วไปยานพาหนะ และพนักงานขับรถ
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3.5 rounded border border-slate-200 text-xs">
                <div>
                  <span className="text-slate-500 text-[11px] block">ทะเบียนรถ:</span>
                  <span className="font-mono font-bold text-slate-900 text-sm">{previewReport.plate}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block">พนักงานขับรถ:</span>
                  <span className="font-bold text-slate-900">{previewReport.driverName}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block">ประเภท Event / Alarm:</span>
                  <span className="font-bold text-purple-900">
                    {previewReport.event} ({previewReport.alarmType})
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px] block">จำนวนครั้งเกิดสะสม:</span>
                  <span className="font-mono font-black text-purple-700 text-base">
                    {previewReport.totalAlarmCount} ครั้ง
                  </span>
                </div>
                <div className="col-span-2 sm:col-span-4 mt-1 pt-2 border-t border-slate-200">
                  <span className="text-slate-500 text-[11px] block">เส้นทาง / พิกัดสถานที่เกิดเหตุบ่อย:</span>
                  <span className="text-slate-800 font-medium">{previewReport.locationOrRoute}</span>
                </div>
              </div>
            </div>

            {/* Section 2 */}
            <div className="space-y-2">
              <h3 className="text-xs font-black text-purple-900 uppercase tracking-wider bg-purple-50 p-2 rounded border border-purple-200 flex items-center gap-1.5">
                <Camera className="w-4 h-4 text-purple-700" />
                ส่วนที่ 2: หลักฐานจากระบบ {systemName} / MDVR / GPS Telematics
              </h3>
              <div className="bg-slate-50 p-3.5 rounded border border-slate-200 text-xs space-y-2">
                <div>
                  <span className="font-bold text-slate-800 block mb-0.5">รายละเอียดคลิป VDO และข้อมูลความเร็ว GPS:</span>
                  <p className="text-slate-800 bg-white p-2.5 rounded border border-slate-200 leading-relaxed">
                    {previewReport.telematicsEvidence}
                  </p>
                </div>
                <div>
                  <span className="font-bold text-slate-800 block mb-0.5">สภาพแวดล้อม สภาพอากาศ และช่วงเวลาเกิดเหตุ:</span>
                  <p className="text-slate-800 bg-white p-2.5 rounded border border-slate-200 leading-relaxed">
                    {previewReport.environmentalFactors}
                  </p>
                </div>
              </div>
            </div>

            {/* Section 3 */}
            <div className="space-y-2">
              <h3 className="text-xs font-black text-purple-900 uppercase tracking-wider bg-purple-50 p-2 rounded border border-purple-200 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                ส่วนที่ 3: การวิเคราะห์สาเหตุที่แท้จริง (Root Cause Analysis - 5 Whys)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="bg-slate-50 p-3 rounded border border-slate-200">
                  <span className="font-bold text-purple-900 block mb-1">1. ด้านบุคคล / พฤติกรรม (Human Factor):</span>
                  <p className="text-slate-800 leading-relaxed">{previewReport.rootCauseHuman}</p>
                </div>
                <div className="bg-slate-50 p-3 rounded border border-slate-200">
                  <span className="font-bold text-purple-900 block mb-1">2. ด้านกายภาพ / อุปกรณ์ (Physical Factor):</span>
                  <p className="text-slate-800 leading-relaxed">{previewReport.rootCausePhysical}</p>
                </div>
                <div className="bg-slate-50 p-3 rounded border border-slate-200">
                  <span className="font-bold text-purple-900 block mb-1">3. ด้านระบบบริหารจัดการ (Systemic Factor):</span>
                  <p className="text-slate-800 leading-relaxed">{previewReport.rootCauseManagement}</p>
                </div>
              </div>
            </div>

            {/* Section 4 */}
            <div className="space-y-2">
              <h3 className="text-xs font-black text-purple-900 uppercase tracking-wider bg-purple-50 p-2 rounded border border-purple-200 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                ส่วนที่ 4: มาตรการแก้ไข ป้องกัน และการลงโทษตามระเบียบ
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-50 p-3 rounded border border-slate-200">
                  <span className="font-bold text-purple-700 block mb-1">มาตรการแก้ไขทันที (Immediate Action):</span>
                  <p className="text-slate-800 leading-relaxed">{previewReport.immediateAction}</p>
                </div>
                <div className="bg-slate-50 p-3 rounded border border-slate-200">
                  <span className="font-bold text-emerald-700 block mb-1">มาตรการป้องกันระยะยาว (Long-term Prevention):</span>
                  <p className="text-slate-800 leading-relaxed">{previewReport.longTermAction}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-3 rounded border border-slate-200 text-xs">
                <div>
                  <span className="text-slate-500 block">การลงโทษตามระเบียบ:</span>
                  <span className="font-bold text-purple-900">{previewReport.disciplinaryAction}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">ผู้รับผิดชอบดำเนินการ:</span>
                  <span className="font-semibold text-slate-800">{previewReport.responsiblePerson}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">กำหนดเสร็จ (Target Date):</span>
                  <span className="font-mono font-bold text-emerald-700">{previewReport.targetDate}</span>
                </div>
              </div>
            </div>

            {/* Section 5: Signatures */}
            <div className="pt-4 border-t-2 border-slate-800 space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-800">สถานะการสอบสวน:</span>
                <span className="px-3 py-1 bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold rounded-full">
                  {previewReport.status}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-4 text-center text-xs pt-2">
                <div className="border border-slate-300 p-3.5 rounded bg-slate-50">
                  <div className="h-10 border-b border-dashed border-slate-400 mb-2"></div>
                  <div className="flex items-center justify-center">
                    <span className="text-slate-700 font-bold mr-1">(</span>
                    <input
                      type="text"
                      value={previewReport.investigatorName || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setPreviewReport(prev => prev ? ({ ...prev, investigatorName: val }) : null);
                        setCurrentReport(prev => ({ ...prev, investigatorName: val }));
                      }}
                      placeholder="พิมพ์ชื่อผู้สอบสวน..."
                      className="text-center font-bold text-slate-900 bg-transparent border-b border-slate-300 hover:border-purple-600 focus:border-purple-600 focus:bg-white focus:outline-none px-1 py-0.5 text-xs w-full max-w-[210px]"
                    />
                    <span className="text-slate-700 font-bold ml-1">)</span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-1">ผู้สอบสวนอุบัติการณ์ / หัวหน้าทีม</p>
                  <p className="text-[10px] text-slate-500 mt-1">วันที่ ...../...../..........</p>
                </div>

                <div className="border border-slate-300 p-3.5 rounded bg-slate-50">
                  <div className="h-10 border-b border-dashed border-slate-400 mb-2"></div>
                  <div className="flex items-center justify-center">
                    <span className="text-slate-700 font-bold mr-1">(</span>
                    <input
                      type="text"
                      value={previewReport.sheOfficerName || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setPreviewReport(prev => prev ? ({ ...prev, sheOfficerName: val }) : null);
                        setCurrentReport(prev => ({ ...prev, sheOfficerName: val }));
                      }}
                      placeholder="พิมพ์ชื่อ จป.วิชาชีพ..."
                      className="text-center font-bold text-slate-900 bg-transparent border-b border-slate-300 hover:border-purple-600 focus:border-purple-600 focus:bg-white focus:outline-none px-1 py-0.5 text-xs w-full max-w-[210px]"
                    />
                    <span className="text-slate-700 font-bold ml-1">)</span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-1">เจ้าหน้าที่ความปลอดภัย (จป.วิชาชีพ)</p>
                  <p className="text-[10px] text-slate-500 mt-1">วันที่ ...../...../..........</p>
                </div>

                <div className="border border-slate-300 p-3.5 rounded bg-slate-50">
                  <div className="h-10 border-b border-dashed border-slate-400 mb-2"></div>
                  <div className="flex items-center justify-center">
                    <span className="text-slate-700 font-bold mr-1">(</span>
                    <input
                      type="text"
                      value={previewReport.transportManagerName || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setPreviewReport(prev => prev ? ({ ...prev, transportManagerName: val }) : null);
                        setCurrentReport(prev => ({ ...prev, transportManagerName: val }));
                      }}
                      placeholder="พิมพ์ชื่อ ผจก.ขนส่ง..."
                      className="text-center font-bold text-slate-900 bg-transparent border-b border-slate-300 hover:border-purple-600 focus:border-purple-600 focus:bg-white focus:outline-none px-1 py-0.5 text-xs w-full max-w-[210px]"
                    />
                    <span className="text-slate-700 font-bold ml-1">)</span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-1">ผู้จัดการฝ่ายขนส่ง / ผู้อนุมัติ</p>
                  <p className="text-[10px] text-slate-500 mt-1">วันที่ ...../...../..........</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL (Custom modal replacing window.confirm) */}
      {deletingReport && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center space-x-3 text-rose-600">
              <div className="p-3 bg-rose-50 rounded-xl border border-rose-200">
                <Trash2 className="w-6 h-6 text-rose-600" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">ยืนยันการลบรายงาน</h3>
                <p className="text-xs text-rose-600 font-medium">การลบนี้จะไม่สามารถย้อนกลับได้</p>
              </div>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">เลขที่รายงาน:</span>
                <span className="font-mono font-bold text-amber-700">{deletingReport.reportNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">ทะเบียนรถ:</span>
                <span className="font-bold text-slate-900">{deletingReport.plate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">เหตุการณ์:</span>
                <span className="text-slate-800 font-medium">{deletingReport.event}</span>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              คุณแน่ใจหรือไม่ว่าต้องการลบรายงานฉบับนี้ออกจากระบบ? เมื่อยืนยัน ข้อมูลรายงานจะถูกลบออกจากรายการถาวร
            </p>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setDeletingReport(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 transition-all cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={() => confirmDeleteReport(deletingReport.id)}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center space-x-1.5 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>ยืนยันลบข้อมูล</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
