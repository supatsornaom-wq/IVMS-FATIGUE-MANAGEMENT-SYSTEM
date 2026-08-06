import React, { useState, useMemo, useRef } from 'react';
import {
  Truck,
  Filter,
  Upload,
  Plus,
  Search,
  Trash2,
  Edit2,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Layers,
  FileSpreadsheet,
  RefreshCw,
  X,
  FileText,
  ShieldAlert,
  ArrowUpDown,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Download,
  FileUp,
  Loader2,
  Sparkles,
  Check,
  AlertCircle,
  Info,
  MapPin,
  ExternalLink,
  Copy,
  Map as MapIcon,
  Navigation,
  Eye,
  Calendar,
  History,
  Power,
} from 'lucide-react';
import { ImportLogsModal } from './ImportLogsModal';
import * as XLSX from 'xlsx';
import { TruckAlarmRecord } from '../types';
import {
  isExcludedAlarmEvent,
  getAlarmTypeForEvent,
  normalizeEventName,
  normalizeContractGroup,
  getStrictDeduplicationKey,
  normalizeDriverName,
  normalizeVehiclePlate,
  normalizeMonthNameAndNo,
  normalizeYearValue,
  formatRawDateToDdMmYyyy,
  inferMissingDriverNamesPass,
  generateLocationHotspotsForAlarms,
  SAFETY_ALARM_EVENTS,
  ABNORMAL_ALARM_EVENTS,
  CHECKING_ALARM_EVENTS,
  FATIGUE_ALARM_EVENTS,
  ATTENTION_OFF_ROAD_EVENTS,
  FIELD_OF_VIEW_EXCEPTION_EVENTS,
  sanitizeErrorMessage,
} from '../utils/alarmUtils';
import { parseDocumentUnified } from '../utils/documentParser';
import { SHEStorage } from '../utils/storage';

interface TruckAlarmStatsViewProps {
  truckAlarms: TruckAlarmRecord[];
  onUpdateTruckAlarms: (records: TruckAlarmRecord[]) => void;
  lastUpdated: string;
  onUpdateLastUpdated: (dateTimeStr: string) => void;
  systemName?: string;
}

const MONTH_NAMES = [
  { no: 1, short: 'JAN', nameTh: 'มกราคม' },
  { no: 2, short: 'FEB', nameTh: 'กุมภาพันธ์' },
  { no: 3, short: 'MAR', nameTh: 'มีนาคม' },
  { no: 4, short: 'APR', nameTh: 'เมษายน' },
  { no: 5, short: 'MAY', nameTh: 'พฤษภาคม' },
  { no: 6, short: 'JUN', nameTh: 'มิถุนายน' },
  { no: 7, short: 'JUL', nameTh: 'กรกฎาคม' },
  { no: 8, short: 'AUG', nameTh: 'สิงหาคม' },
  { no: 9, short: 'SEP', nameTh: 'กันยายน' },
  { no: 10, short: 'OCT', nameTh: 'ตูลม' },
  { no: 11, short: 'NOV', nameTh: 'พฤศจิกายน' },
  { no: 12, short: 'DEC', nameTh: 'ธันวาคม' },
];

export const TruckAlarmStatsView: React.FC<TruckAlarmStatsViewProps> = ({
  truckAlarms,
  onUpdateTruckAlarms,
  lastUpdated,
  onUpdateLastUpdated,
  systemName = 'IVMS',
}) => {
  // Filters
  const [filterFleet, setFilterFleet] = useState<string>('ALL');
  const [filterYear, setFilterYear] = useState<number>(2026);
  const [filterMonth, setFilterMonth] = useState<string>('ALL');
  const [filterPlate, setFilterPlate] = useState<string>('ALL');
  const [filterAlarmType, setFilterAlarmType] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Helper to get 2 latest months counting backwards from current month
  const latestTwoMonths = useMemo(() => {
    const MONTHS_LIST = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const currentIdx = new Date().getMonth(); // 0-11
    const prevIdx = (currentIdx - 1 + 12) % 12;
    return {
      m1: MONTHS_LIST[prevIdx],
      m2: MONTHS_LIST[currentIdx],
    };
  }, []);

  // Modals
  const [isImportModalOpen, setIsImportModalOpen] = useState<boolean>(false);
  const [isImportLogsOpen, setIsImportLogsOpen] = useState<boolean>(false);
  const [isAddEditModalOpen, setIsAddEditModalOpen] = useState<boolean>(false);
  const [editingRecord, setEditingRecord] = useState<TruckAlarmRecord | null>(null);
  const [deletingRecordId, setDeletingRecordId] = useState<string | null>(null);

  // Trip Count ("จำนวนเที่ยววิ่ง") Management States
  const [isTripModalOpen, setIsTripModalOpen] = useState<boolean>(false);
  const [tripTab, setTripTab] = useState<'single' | 'batch'>('batch');
  const [tripSingleForm, setTripSingleForm] = useState({
    contractGroup: 'COD-CLEAN/FUEL-SOUTH',
    plate: 'นศ.70-4136',
    driverName: 'นายสุนทร มีสุข',
    year: 2026,
    monthNo: 1,
    tripCount: 1,
  });
  const [tripBatchGroup, setTripBatchGroup] = useState<string>('COD-CLEAN/FUEL-SOUTH');
  const [tripBatchYear, setTripBatchYear] = useState<number>(2026);
  const [tripBatchMonthNo, setTripBatchMonthNo] = useState<number>(1);
  const [batchTruckRows, setBatchTruckRows] = useState<Array<{ plate: string; driverName: string; tripCount: number }>>([]);
  const [tripBatchSearch, setTripBatchSearch] = useState<string>('');

  // Auto populate batch trucks when group/year/monthNo changes
  const populateBatchTrucks = React.useCallback(
    (group: string, yr: number, mNo: number) => {
      const fleetList = systemName === 'FATIGUE' ? SHEStorage.getFatigueVehicleFleet() : SHEStorage.getVehicleFleet();
      const setOfPlates = new Set<string>();
      const rows: Array<{ plate: string; driverName: string; tripCount: number }> = [];

      // 1. From fleet
      fleetList.forEach((v) => {
        if (!v.plate || v.plate === '-') return;
        const normFleetGrp = normalizeContractGroup(v.contractGroup || '');
        const normTargetGrp = normalizeContractGroup(group);
        if (normFleetGrp === normTargetGrp || group === 'ALL') {
          if (!setOfPlates.has(v.plate)) {
            setOfPlates.add(v.plate);
            const existing = truckAlarms.find(
              (r) =>
                r.plate === v.plate &&
                normalizeContractGroup(r.contractGroup) === normTargetGrp &&
                r.year === yr &&
                r.monthNo === mNo &&
                (r.event === 'จำนวนเที่ยววิ่ง' || r.event.includes('เที่ยววิ่ง'))
            );
            rows.push({
              plate: v.plate,
              driverName: v.driverName || 'พขร.ประจำรถ',
              tripCount: existing ? existing.totalAlarm : 0,
            });
          }
        }
      });

      // 2. From truckAlarms records
      truckAlarms.forEach((rec) => {
        if (!rec.plate || rec.plate === '-') return;
        const normRecGrp = normalizeContractGroup(rec.contractGroup || '');
        const normTargetGrp = normalizeContractGroup(group);
        if (normRecGrp === normTargetGrp) {
          if (!setOfPlates.has(rec.plate)) {
            setOfPlates.add(rec.plate);
            const existing = truckAlarms.find(
              (r) =>
                r.plate === rec.plate &&
                normalizeContractGroup(r.contractGroup) === normTargetGrp &&
                r.year === yr &&
                r.monthNo === mNo &&
                (r.event === 'จำนวนเที่ยววิ่ง' || r.event.includes('เที่ยววิ่ง'))
            );
            rows.push({
              plate: rec.plate,
              driverName: rec.driverName || 'พขร.ประจำรถ',
              tripCount: existing ? existing.totalAlarm : 0,
            });
          }
        }
      });

      // Sort by plate
      rows.sort((a, b) => a.plate.localeCompare(b.plate, 'th'));
      setBatchTruckRows(rows);
    },
    [truckAlarms, systemName]
  );

  React.useEffect(() => {
    if (isTripModalOpen && tripTab === 'batch') {
      populateBatchTrucks(tripBatchGroup, tripBatchYear, tripBatchMonthNo);
    }
  }, [isTripModalOpen, tripTab, tripBatchGroup, tripBatchYear, tripBatchMonthNo, populateBatchTrucks]);

  const handleOpenTripModal = () => {
    setIsTripModalOpen(true);
    setTripTab('batch');
    setTripBatchGroup(filterFleet !== 'ALL' ? filterFleet : 'COD-CLEAN/FUEL-SOUTH');
    setTripBatchYear(filterYear !== 0 ? filterYear : 2026);
    setTripBatchMonthNo(filterMonth !== 'ALL' && MONTH_SHORT_MAP[filterMonth] ? MONTH_SHORT_MAP[filterMonth] : 1);
  };

  const handleSaveSingleTrip = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tripSingleForm.plate) return;
    const selectedMonthObj = MONTH_NAMES.find((m) => m.no === tripSingleForm.monthNo) || MONTH_NAMES[0];
    const newTimestampStr = getFormattedTimestampStr();

    const existingRecIdx = truckAlarms.findIndex(
      (r) =>
        r.plate === tripSingleForm.plate.trim() &&
        normalizeContractGroup(r.contractGroup) === normalizeContractGroup(tripSingleForm.contractGroup) &&
        r.year === Number(tripSingleForm.year) &&
        r.monthNo === selectedMonthObj.no &&
        (r.event === 'จำนวนเที่ยววิ่ง' || r.event.includes('เที่ยววิ่ง'))
    );

    let updated: TruckAlarmRecord[];
    if (existingRecIdx >= 0) {
      updated = [...truckAlarms];
      updated[existingRecIdx] = {
        ...updated[existingRecIdx],
        totalAlarm: Number(tripSingleForm.tripCount),
        importedAt: newTimestampStr,
      };
    } else {
      const newRec: TruckAlarmRecord = {
        id: `TAR-TRIP-${Date.now()}`,
        plate: tripSingleForm.plate.trim(),
        driverName: tripSingleForm.driverName.trim() || 'พขร.ประจำรถ',
        contractGroup: tripSingleForm.contractGroup,
        year: Number(tripSingleForm.year),
        monthNo: selectedMonthObj.no,
        month: selectedMonthObj.short,
        alarmType: 'Safety alarm',
        event: 'จำนวนเที่ยววิ่ง',
        totalAlarm: Number(tripSingleForm.tripCount),
        importedAt: newTimestampStr,
      };
      updated = [newRec, ...truckAlarms];
    }

    onUpdateTruckAlarms(updated);
    if (systemName === 'FATIGUE') {
      SHEStorage.setFatigueTruckAlarms(updated);
    } else {
      SHEStorage.setTruckAlarms(updated);
    }
    onUpdateLastUpdated(newTimestampStr);
    SHEStorage.addImportLog({
      systemName: systemName as any,
      moduleName: 'บันทึกเที่ยววิ่งประจำเดือน',
      fileName: 'บันทึกเที่ยววิ่งด้วยตนเอง',
      recordCount: 1,
      status: 'SUCCESS',
      details: `บันทึกเที่ยววิ่งรถ ${tripSingleForm.plate} สัญญา ${tripSingleForm.contractGroup}: ${tripSingleForm.tripCount} เที่ยว (${selectedMonthObj.short}/${tripSingleForm.year})`,
    });
    setIsTripModalOpen(false);
  };

  const handleSaveBatchTrips = () => {
    const selectedMonthObj = MONTH_NAMES.find((m) => m.no === tripBatchMonthNo) || MONTH_NAMES[0];
    const newTimestampStr = getFormattedTimestampStr();

    let updatedList = [...truckAlarms];
    let savedCount = 0;

    batchTruckRows.forEach((row) => {
      if (row.tripCount < 0) return;
      const existingIdx = updatedList.findIndex(
        (r) =>
          r.plate === row.plate &&
          normalizeContractGroup(r.contractGroup) === normalizeContractGroup(tripBatchGroup) &&
          r.year === Number(tripBatchYear) &&
          r.monthNo === selectedMonthObj.no &&
          (r.event === 'จำนวนเที่ยววิ่ง' || r.event.includes('เที่ยววิ่ง'))
      );

      if (existingIdx >= 0) {
        updatedList[existingIdx] = {
          ...updatedList[existingIdx],
          totalAlarm: Number(row.tripCount),
          importedAt: newTimestampStr,
        };
        savedCount++;
      } else if (row.tripCount > 0) {
        updatedList.unshift({
          id: `TAR-TRIP-BATCH-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          plate: row.plate,
          driverName: row.driverName || 'พขร.ประจำรถ',
          contractGroup: tripBatchGroup,
          year: Number(tripBatchYear),
          monthNo: selectedMonthObj.no,
          month: selectedMonthObj.short,
          alarmType: 'Safety alarm',
          event: 'จำนวนเที่ยววิ่ง',
          totalAlarm: Number(row.tripCount),
          importedAt: newTimestampStr,
        });
        savedCount++;
      }
    });

    onUpdateTruckAlarms(updatedList);
    if (systemName === 'FATIGUE') {
      SHEStorage.setFatigueTruckAlarms(updatedList);
    } else {
      SHEStorage.setTruckAlarms(updatedList);
    }
    onUpdateLastUpdated(newTimestampStr);
    SHEStorage.addImportLog({
      systemName: systemName as any,
      moduleName: 'บันทึกเที่ยววิ่งแบบกลุ่ม',
      fileName: 'บันทึกเที่ยววิ่งประจำเดือน',
      recordCount: savedCount,
      status: 'SUCCESS',
      details: `อัปเดตเที่ยววิ่งกลุ่มสัญญา ${tripBatchGroup} จำนวน ${savedCount} คัน ประจำเดือน ${selectedMonthObj.short}/${tripBatchYear}`,
    });
    setIsTripModalOpen(false);
  };

  // Bulk Selection & Delete States
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isBulkDeleteModalOpen, setIsBulkDeleteModalOpen] = useState<boolean>(false);
  const [isClearAllModalOpen, setIsClearAllModalOpen] = useState<boolean>(false);

  // Edit Mode State (Read-only mode protection against accidental clearing)
  const [isEditMode, setIsEditMode] = useState<boolean>(false);

  // Location Hotspots & Map Preview States
  const [selectedLocationMap, setSelectedLocationMap] = useState<any | null>(null);
  const [locationSearchQuery, setLocationSearchQuery] = useState<string>('');
  const [locationEventFilter, setLocationEventFilter] = useState<string>('ALL');
  const [locationRiskFilter, setLocationRiskFilter] = useState<string>('ALL');
  const [locationYearFilter, setLocationYearFilter] = useState<string>('ALL');
  const [locationMonthFilter, setLocationMonthFilter] = useState<string>('ALL');
  const [locationCurrentPage, setLocationCurrentPage] = useState<number>(1);
  const [locationItemsPerPage, setLocationItemsPerPage] = useState<number>(10);
  const [copiedCoords, setCopiedCoords] = useState<boolean>(false);

  // Enhanced Import modal form states
  const [importTab, setImportTab] = useState<'file' | 'text'>('file');
  const [importMode, setImportMode] = useState<'topic' | 'auto'>('topic');
  const [selectedGroup, setSelectedGroup] = useState<'Safety alarm' | 'Abnormal alarm' | 'Checking alarm'>('Safety alarm');
  const [selectedSubTopic, setSelectedSubTopic] = useState<string>(
    systemName === 'FATIGUE' ? FATIGUE_ALARM_EVENTS[0] : SAFETY_ALARM_EVENTS[0]
  );
  const [importStartDate, setImportStartDate] = useState<string>('2026-06-01');
  const [importEndDate, setImportEndDate] = useState<string>('2026-07-25');
  const [importTime, setImportTime] = useState<string>('14:30');

  // Auto set default group and subtopic when systemName changes
  React.useEffect(() => {
    if (systemName === 'FATIGUE') {
      setSelectedGroup('Safety alarm');
      setSelectedSubTopic(FATIGUE_ALARM_EVENTS[0]);
    } else {
      setSelectedGroup('Safety alarm');
      setSelectedSubTopic(SAFETY_ALARM_EVENTS[0]);
    }
  }, [systemName]);

  // Formatter for importedAt timestamp string with date range
  const getFormattedTimestampStr = () => {
    try {
      const startFormatted = importStartDate
        ? new Date(importStartDate).toLocaleDateString('th-TH', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })
        : '';
      const endFormatted = importEndDate
        ? new Date(importEndDate).toLocaleDateString('th-TH', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })
        : '';

      if (startFormatted && endFormatted) {
        return `ช่วงวันที่ ${startFormatted} ถึง ${endFormatted} เวลา ${importTime} น.`;
      } else if (endFormatted) {
        return `ถึงวันที่ ${endFormatted} เวลา ${importTime} น.`;
      } else if (startFormatted) {
        return `ตั้งแต่วันที่ ${startFormatted} เวลา ${importTime} น.`;
      }
      return `เวลา ${importTime} น.`;
    } catch {
      return `ช่วงวันที่ ${importStartDate} ถึง ${importEndDate} เวลา ${importTime} น.`;
    }
  };
  const [autoDeduplicate, setAutoDeduplicate] = useState<boolean>(true);
  const [importStrategy, setImportStrategy] = useState<'update' | 'accumulate' | 'append'>('update');
  const [importText, setImportText] = useState<string>('');
  const [isParsingFile, setIsParsingFile] = useState<boolean>(false);
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [previewRecords, setPreviewRecords] = useState<TruckAlarmRecord[]>([]);
  const [importResultMsg, setImportResultMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sub-topics list based on group
  const subTopicList = useMemo(() => {
    if (systemName === 'FATIGUE') {
      if (selectedGroup === 'Safety alarm' || (selectedGroup as string) === 'Fatigue') return FATIGUE_ALARM_EVENTS;
      if (selectedGroup === 'Abnormal alarm' || (selectedGroup as string) === 'Attention off road') return ATTENTION_OFF_ROAD_EVENTS;
      return FIELD_OF_VIEW_EXCEPTION_EVENTS;
    }
    if (selectedGroup === 'Safety alarm') return SAFETY_ALARM_EVENTS;
    if (selectedGroup === 'Abnormal alarm') return ABNORMAL_ALARM_EVENTS;
    return CHECKING_ALARM_EVENTS;
  }, [selectedGroup, systemName]);

  // Handle group change
  const handleGroupSelect = (group: 'Safety alarm' | 'Abnormal alarm' | 'Checking alarm') => {
    setSelectedGroup(group);
    if (systemName === 'FATIGUE') {
      let defaultTopic: string = FATIGUE_ALARM_EVENTS[0];
      if (group === 'Abnormal alarm') defaultTopic = ATTENTION_OFF_ROAD_EVENTS[0];
      if (group === 'Checking alarm') defaultTopic = FIELD_OF_VIEW_EXCEPTION_EVENTS[0];
      setSelectedSubTopic(defaultTopic);
      return;
    }
    let defaultTopic: string = SAFETY_ALARM_EVENTS[0];
    if (group === 'Abnormal alarm') defaultTopic = ABNORMAL_ALARM_EVENTS[0];
    if (group === 'Checking alarm') defaultTopic = CHECKING_ALARM_EVENTS[0];
    setSelectedSubTopic(defaultTopic);
  };

  // Download Sample Template for chosen Sub-topic
  const handleDownloadTemplate = () => {
    const csvContent = `ทะเบียนรถ,พขร.,กลุ่มสัญญา,เดือน(ลำดับ),ปี,จำนวนครั้ง\nนศ.70-4136,นายสุนทร มีสุข,COD-CLEAN/FUEL-SOUTH,1,2026,3\nนศ.70-4329,นายสมชาย ใจดี,STO/COD-AVIA-SOUTH,1,2026,1`;
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `แม่แบบ_Import_${selectedSubTopic.replace(/[\/\s]/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Process imported records from file/text according to mode
  const processParsedRows = (rawRows: any[]): TruckAlarmRecord[] => {
    const validRows = rawRows.filter((r) => {
      const ev = r.event || r['EVENT (เหตุการณ์)'] || r['EVENT'] || r['เหตุการณ์'] || r['รายการ'] || selectedSubTopic;
      return !isExcludedAlarmEvent(ev);
    });

    const fleet = systemName === 'FATIGUE' ? SHEStorage.getFatigueVehicleFleet() : SHEStorage.getVehicleFleet();

    const isSpecificSubTopicSelected = Boolean(
      selectedSubTopic &&
      selectedSubTopic !== 'ทั้งหมด' &&
      selectedSubTopic !== 'ALL' &&
      selectedSubTopic !== 'เหตุการณ์ทั้งหมด'
    );

    const mapped = validRows.map((r, idx) => {
      const rawPlate = r.plate || r.vehiclePlate || r['Plate'] || r['plate'] || r['ทะเบียน'] || r['ทะเบียนรถ'] || r['ป้ายทะเบียน'] || r['เลขทะเบียน'];
      let plateNormalized = normalizeVehiclePlate(rawPlate !== undefined && rawPlate !== null ? String(rawPlate) : '');

      const rawDriver = r.driverName || r['Driver'] || r['driver'] || r['Driver Name'] || r['พขร.'] || r['พขร'] || r['คนขับ'] || r['ชื่อ-นามสกุล'] || r['ชื่อ พขร.'] || r['ชื่อคนขับ'];
      const rawTitle = r['คำนำหน้า'] || r['Title'] || r['Prefix'];
      const rawFirst = r['ชื่อ'] || r['FirstName'] || r['First Name'];
      const rawLast = r['นามสกุล'] || r['LastName'] || r['Last Name'];
      let driverNameNormalized = normalizeDriverName(rawDriver, rawTitle, rawFirst, rawLast);

      // If plate is missing but driver is known, lookup plate from fleet or existing records
      if (plateNormalized === '-' && driverNameNormalized !== '-') {
        const foundInFleet = fleet.find((v) => normalizeDriverName(v.driverName) === driverNameNormalized);
        if (foundInFleet) {
          plateNormalized = foundInFleet.plate;
        } else {
          const foundInRec = truckAlarms.find((rec) => normalizeDriverName(rec.driverName) === driverNameNormalized && rec.plate !== '-');
          if (foundInRec) {
            plateNormalized = foundInRec.plate;
          }
        }
      }

      const plate = plateNormalized !== '-' ? plateNormalized : '-';

      const rawGroup = r.contractGroup || r.contract || r.group || r['กลุ่มสัญญา'] || r['Contract group'] || r['สัญญา'] || r['Contract'] || r['Group'] || r['สายงาน'] || r['ศูนย์'] || r.sheetName;
      const contractGroup = normalizeContractGroup(String(rawGroup || ''), `${r.sheetName || ''} ${plate} ${driverNameNormalized}`);

      const rawDate = r.eventDate || r.date || r.incidentDate || r.dateTime || r.timestamp || r['วันที่'] || r['วันเวลา'] || r['วัน/เวลา'] || r['วัน/เดือน/ปี'] || r['เดือน/ปี'] || r['เดือน/ ปี'] || r['Month/Year'] || r['Date'] || r['DateTime'] || r['Date/Time'] || r['Timestamp'] || r['เวลาเกิดเหตุ'] || r['เวลาเกิด'] || r['เวลา'] || r['เดือน'] || r['Month'] || '';
      const fileContext = r.sheetName || r.fileName || uploadedFileName || importEndDate || importStartDate || '';
      const rawMonthInput = r.monthNo || r['Month No.'] || r['MonthNo'] || r.month || r['Month'] || r['เดือน'] || r['เดือน/ปี'] || rawDate;
      let mInfo = normalizeMonthNameAndNo(rawMonthInput, fileContext);

      const year = normalizeYearValue(r.year || r['YEAR'] || r['Year'] || r['ปี'] || r['เดือน/ปี'] || rawDate, fileContext);

      let rawAlarmVal = Number.NaN;
      if (r.totalAlarm !== undefined && r.totalAlarm !== null && String(r.totalAlarm).trim() !== '') {
        rawAlarmVal = Number(String(r.totalAlarm).replace(/,/g, ''));
      } else {
        const altCount = r['Total alarm'] || r['Total Alarm'] || r['จำนวนครั้ง'] || r['จำนวน (ครั้ง)'] || r['จำนวน'] || r['จำนวนเหตุการณ์'] || r['ยอดรวม'] || r['รวมทั้งสิ้น'] || r['Count'] || r['count'] || r['total_alarm'] || r['occurrences'] || r['Occurrences'] || r['Freq'] || r['frequency'] || r['ครั้ง'] || r['รวม'];
        if (altCount !== undefined && altCount !== null && String(altCount).trim() !== '') {
          rawAlarmVal = Number(String(altCount).replace(/,/g, ''));
        }
      }
      const totalAlarm = !isNaN(rawAlarmVal) && rawAlarmVal >= 0 ? rawAlarmVal : 1;

      const rawEv = String(r.event || r['EVENT (เหตุการณ์)'] || r['EVENT'] || r['เหตุการณ์'] || r['รายการ'] || r['Alarm'] || r['เหตุเตือนภัย'] || '').trim();
      const normFromRawEv = rawEv && rawEv !== '-' && rawEv !== 'เหตุการณ์ทั่วไป' && rawEv !== 'ไม่ระบุ' ? normalizeEventName(rawEv) : undefined;

      let finalEvent = 'เหตุการณ์ทั่วไป';
      if (isSpecificSubTopicSelected) {
        finalEvent = selectedSubTopic;
      } else if (normFromRawEv && normFromRawEv !== 'เหตุการณ์ทั่วไป') {
        finalEvent = normFromRawEv;
      } else if (normFromRawEv) {
        finalEvent = normFromRawEv;
      } else {
        finalEvent = selectedSubTopic || 'เหตุการณ์ทั่วไป';
      }

      const finalType = getAlarmTypeForEvent(finalEvent, systemName) || selectedGroup;

      // Format date according to document (e.g. 26/07/2026)
      const formattedDateStr = formatRawDateToDdMmYyyy(rawDate, mInfo.monthNo, year, mInfo.month);

      return {
        id: `TAR-PREV-${Date.now()}-${idx}`,
        eventId: (() => {
          const rawEventId = r.eventId || r.event_id || r['Event ID'] || r['EventID'] || r['ID'] || r['ID เหตุการณ์'] || r['เลขที่ Event ID'] || r['EventId'] || r['ID_EVENT'] || r['Event_ID'] || r['Incident ID'] || r['เลขที่'];
          return rawEventId !== undefined && rawEventId !== null && String(rawEventId).trim() !== '' && String(rawEventId).trim() !== '-' ? String(rawEventId).trim() : undefined;
        })(),
        eventDate: formattedDateStr,
        plate,
        driverName: driverNameNormalized,
        contractGroup,
        year,
        monthNo: mInfo.monthNo,
        month: mInfo.month,
        alarmType: finalType,
        event: finalEvent,
        totalAlarm,
        importedAt: getFormattedTimestampStr(),
      };
    });

    // Run smart driver name inference pass across batch, vehicle fleet, and existing records
    const inferred = inferMissingDriverNamesPass(mapped, fleet, truckAlarms);

    // Group records by vehicle plate (and event, month, year) to consolidate counts based on vehicle plate occurrences in document
    const aggregatedMap = new Map<string, TruckAlarmRecord>();

    inferred.forEach((item) => {
      const p = item.plate && item.plate !== '-' ? normalizeVehiclePlate(item.plate) : 'ไม่ระบุทะเบียน';
      const d = item.driverName && item.driverName !== '-' ? item.driverName : 'ไม่ระบุชื่อ พขร.';
      const normEv = isSpecificSubTopicSelected
        ? selectedSubTopic
        : (normalizeEventName(item.event || 'เหตุการณ์ทั่วไป') || item.event || 'เหตุการณ์ทั่วไป');
      const mInfo = normalizeMonthNameAndNo(item.month || item.monthNo || item.eventDate);
      const mName = mInfo.month || 'ไม่ระบุเดือน';
      const yVal = normalizeYearValue(item.year || item.eventDate || 2026);

      // Consolidate per vehicle plate + event + month + year for Section 3 truck statistics
      const key = `${p}_${normEv}_${mName}_${yVal}`;
      const itemAlarmCount = Number.isFinite(Number(item.totalAlarm)) ? Number(item.totalAlarm) : 1;

      if (!aggregatedMap.has(key)) {
        aggregatedMap.set(key, {
          ...item,
          plate: p,
          driverName: d,
          event: normEv,
          month: mName,
          monthNo: mInfo.monthNo,
          year: yVal,
          totalAlarm: itemAlarmCount,
        });
      } else {
        const existing = aggregatedMap.get(key)!;
        // Accumulate total alarm count accurately from document row occurrences / values per truck plate
        existing.totalAlarm += itemAlarmCount;

        // Keep the more specific driver name if existing is default/generic
        if ((existing.driverName === 'ไม่ระบุชื่อ พขร.' || existing.driverName === '-') && d !== 'ไม่ระบุชื่อ พขร.' && d !== '-') {
          existing.driverName = d;
        }
        // Keep the more specific contract group if existing is generic
        if ((existing.contractGroup === '-' || existing.contractGroup === 'General') && item.contractGroup && item.contractGroup !== '-') {
          existing.contractGroup = item.contractGroup;
        }
        // Keep the more detailed eventDate
        if (item.eventDate && item.eventDate.includes('/') && item.eventDate.length > (existing.eventDate || '').length) {
          existing.eventDate = item.eventDate;
        }
      }
    });

    return Array.from(aggregatedMap.values());
  };

  // Handle File Input (Supports ALL file extensions: .xlsx, .csv, .pdf, .docx, .txt, .png, etc.)
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadedFileName(file.name);
    setIsParsingFile(true);
    setImportResultMsg(null);

    try {
      const sysType = (systemName as 'IVMS' | 'FATIGUE' | 'FLEET') || 'IVMS';
      const rawRecords = await parseDocumentUnified(file, sysType);

      if (!rawRecords || rawRecords.length === 0) {
        throw new Error('ไม่พบรายการข้อมูลสถิติ Alarm ในไฟล์ที่แนบ');
      }

      const formatted = processParsedRows(rawRecords);
      setPreviewRecords(formatted);
      setImportResultMsg({
        type: 'success',
        text: `อ่านและวิเคราะห์ไฟล์สำเร็จ! พบข้อมูล ${formatted.length} รายการ (พร้อมตรวจสอบความถูกต้อง)`,
      });
    } catch (err: any) {
      console.error('File Upload Error:', err);
      setImportResultMsg({ type: 'error', text: sanitizeErrorMessage(err) });
    } finally {
      setIsParsingFile(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Parse Text Input
  const handleParseText = () => {
    if (!importText.trim()) {
      setImportResultMsg({ type: 'error', text: 'กรุณาใส่ข้อความข้อมูลก่อนกดวิเคราะห์' });
      return;
    }

    try {
      let rawRows: any[] = [];
      if (importText.trim().startsWith('[') && importText.trim().endsWith(']')) {
        rawRows = JSON.parse(importText);
      } else {
        const lines = importText.split('\n').filter((l) => l.trim().length > 0);
        lines.forEach((line, idx) => {
          if (idx === 0 && (line.toLowerCase().includes('plate') || line.includes('ทะเบียน'))) return;
          const cols = line.split(/,|\t|\|/).map((c) => c.trim());
          if (cols.length >= 1 && cols[0]) {
            if (cols.length >= 4 && !isNaN(parseInt(cols[3], 10))) {
              // Format: Plate, ContractGroup, Event, Count, MonthNo, Year
              rawRows.push({
                plate: cols[0],
                contractGroup: cols[1],
                event: cols[2],
                totalAlarm: parseInt(cols[3], 10) || 1,
                monthNo: cols[4] ? parseInt(cols[4], 10) : undefined,
                year: cols[5] ? parseInt(cols[5], 10) : undefined,
              });
            } else if (cols.length >= 2 && !isNaN(parseInt(cols[1], 10))) {
              // Format: Plate, Count, MonthNo, Year
              rawRows.push({
                plate: cols[0],
                totalAlarm: parseInt(cols[1], 10) || 1,
                monthNo: cols[2] ? parseInt(cols[2], 10) : undefined,
                year: cols[3] ? parseInt(cols[3], 10) : undefined,
              });
            } else if (cols.length >= 3) {
              // Format: Plate, ContractGroup, Event
              rawRows.push({
                plate: cols[0],
                contractGroup: cols[1],
                event: cols[2],
                totalAlarm: 1,
              });
            } else {
              rawRows.push({
                plate: cols[0],
                totalAlarm: 1,
              });
            }
          }
        });
      }

      const formatted = processParsedRows(rawRows);
      if (formatted.length === 0) {
        setImportResultMsg({ type: 'error', text: 'ไม่พบรายการข้อมูลที่ถูกต้อง' });
        return;
      }

      setPreviewRecords(formatted);
      setImportResultMsg({
        type: 'success',
        text: `แปลงข้อความสำเร็จ! พบข้อมูล ${formatted.length} รายการ`,
      });
    } catch (err) {
      setImportResultMsg({ type: 'error', text: 'รูปแบบข้อความไม่ถูกต้อง กรุณาตรวจสอบตัวอย่าง' });
    }
  };

  // Confirm Import Execution
  const handleConfirmImport = () => {
    if (previewRecords.length === 0) {
      setImportResultMsg({ type: 'error', text: 'ไม่พบข้อมูลสำหรับนำเข้า กรุณาแนบไฟล์หรือวางข้อความก่อน' });
      return;
    }

    const newTimestampStr = getFormattedTimestampStr();
    let addedCount = 0;
    let updatedCount = 0;

    let currentList = [...truckAlarms];

    previewRecords.forEach((entry, idx) => {
      const normPlate = normalizeVehiclePlate(entry.plate);
      const normEv = normalizeEventName(entry.event) || entry.event;
      const entryCount = Number(entry.totalAlarm) ?? 1;

      let matchIdx = -1;
      if (importStrategy !== 'append' && autoDeduplicate) {
        matchIdx = currentList.findIndex((r) => {
          // If Event ID is present, deduplicate strictly by Event ID
          if (entry.eventId && r.eventId) {
            return String(r.eventId).trim().toUpperCase() === String(entry.eventId).trim().toUpperCase();
          }

          const rPlate = normalizeVehiclePlate(r.plate);
          const rEv = normalizeEventName(r.event) || r.event;
          return (
            rPlate === normPlate &&
            rEv === normEv &&
            r.year === entry.year &&
            r.monthNo === entry.monthNo
          );
        });
      }

      if (matchIdx >= 0) {
        const existing = currentList[matchIdx];
        const newTotalAlarm = importStrategy === 'accumulate'
          ? (Number(existing.totalAlarm) || 0) + entryCount
          : entryCount; // 'update' strategy replaces count with new imported count

        currentList[matchIdx] = {
          ...existing,
          ...entry,
          id: existing.id, // keep original ID
          totalAlarm: newTotalAlarm,
          driverName:
            entry.driverName && entry.driverName !== 'ไม่ระบุชื่อ พขร.' && entry.driverName !== '-'
              ? entry.driverName
              : existing.driverName,
          contractGroup:
            entry.contractGroup && entry.contractGroup !== '-' ? entry.contractGroup : existing.contractGroup,
          importedAt: newTimestampStr,
        };
        updatedCount++;
      } else {
        // New record: ADD to list
        const newRecord: TruckAlarmRecord = {
          ...entry,
          id: entry.id || `TAR-IMP-${Date.now()}-${idx}`,
          totalAlarm: entryCount,
          importedAt: newTimestampStr,
        };
        currentList = [newRecord, ...currentList];
        addedCount++;
      }
    });

    onUpdateTruckAlarms(currentList);
    if (systemName === 'FATIGUE') {
      SHEStorage.setFatigueTruckAlarms(currentList);
    } else {
      SHEStorage.setTruckAlarms(currentList);
    }

    onUpdateLastUpdated(newTimestampStr);
    if (systemName === 'FATIGUE') {
      SHEStorage.setFatigueTruckAlarmsLastUpdated(newTimestampStr);
    } else {
      SHEStorage.setTruckAlarmsLastUpdated(newTimestampStr);
    }

    // Reset filters to ensure newly imported records are visible in the table immediately
    setFilterFleet('ALL');
    setFilterYear(0);
    setFilterMonth('ALL');
    setFilterPlate('ALL');
    setFilterAlarmType('ALL');
    setSearchQuery('');
    setCurrentPage(1);

    // Record Import Log for Audit Trail
    SHEStorage.addImportLog({
      systemName: systemName as any,
      moduleName: systemName === 'FATIGUE' ? 'สถิติรายทะเบียน (FATIGUE)' : 'สถิติรายทะเบียน (IVMS)',
      fileName: uploadedFileName || 'ไฟล์ข้อมูลสถิติรายทะเบียน',
      recordCount: previewRecords.length,
      addedCount,
      duplicateCount: updatedCount,
      status: 'SUCCESS',
      details: `นำเข้าข้อมูลสำเร็จ: เพิ่มรายการใหม่ ${addedCount} รายการ, อัปเดตข้อมูลเดิม ${updatedCount} รายการ, รวมสะสม ${currentList.length} รายการ`,
    });

    setIsImportModalOpen(false);
    setPreviewRecords([]);
    setImportText('');
    setUploadedFileName('');
    setImportResultMsg(null);
  };

  // Single Add/Edit modal form states
  const [formData, setFormData] = useState<Partial<TruckAlarmRecord>>({
    plate: 'นศ.70-4136',
    driverName: 'นายสุนทร มีสุข',
    contractGroup: 'COD-CLEAN/FUEL-SOUTH',
    year: 2026,
    monthNo: 1,
    month: 'JAN',
    alarmType: 'Safety alarm',
    event: 'ความเร็วเกินกำหนดสิบล้อ',
    totalAlarm: 1,
  });

  // Extract unique lists for filters
  const availableFleets = useMemo(() => {
    const set = new Set<string>();
    truckAlarms.forEach((r) => r.contractGroup && set.add(r.contractGroup));
    return ['ALL', ...Array.from(set)];
  }, [truckAlarms]);

  const availableYears = useMemo(() => {
    const set = new Set<number>();
    truckAlarms.forEach((r) => r.year && set.add(r.year));
    return [2026, 2025, ...Array.from(set)].filter((v, i, a) => a.indexOf(v) === i).sort((a, b) => b - a);
  }, [truckAlarms]);

  const availablePlates = useMemo(() => {
    const set = new Set<string>();
    truckAlarms.forEach((r) => r.plate && set.add(r.plate));
    return ['ALL', ...Array.from(set).sort()];
  }, [truckAlarms]);

  const MONTH_SHORT_MAP: Record<string, number> = useMemo(() => ({
    JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6,
    JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12,
  }), []);

  // Filtered dataset
  const filteredRecords = useMemo(() => {
    return truckAlarms.filter((r) => {
      const matchFleet = filterFleet === 'ALL' || normalizeContractGroup(r.contractGroup) === normalizeContractGroup(filterFleet);
      const matchYear = filterYear === 0 || r.year === filterYear;
      
      const targetMonthNo = MONTH_SHORT_MAP[filterMonth];
      let matchMonth = true;
      if (filterMonth === 'ALL' || filterMonth === 'FULL_YEAR') {
        matchMonth = true;
      } else {
        matchMonth = r.month === filterMonth || (targetMonthNo !== undefined && r.monthNo === targetMonthNo);
      }

      const effectiveType = r.alarmType || getAlarmTypeForEvent(r.event, systemName);
      const isNotReady = r.alarmType === 'FATIGUE ไม่พร้อมใช้งาน' || r.event === 'FATIGUE ไม่พร้อมใช้งาน' || effectiveType === 'FATIGUE ไม่พร้อมใช้งาน';
      const matchPlate = filterPlate === 'ALL' || r.plate === filterPlate;

      let matchType = filterAlarmType === 'ALL';
      if (!matchType) {
        if (filterAlarmType === 'FATIGUE ไม่พร้อมใช้งาน') {
          matchType = isNotReady;
        } else if (filterAlarmType === 'Attention off road') {
          matchType = !isNotReady && (r.alarmType === 'Attention off road' || effectiveType === 'Attention off road' || (systemName !== 'FATIGUE' && (r.alarmType === 'Checking alarm' || effectiveType === 'Checking alarm')));
        } else {
          matchType =
            r.alarmType === filterAlarmType ||
            effectiveType === filterAlarmType ||
            (filterAlarmType === 'Fatigue' && (r.alarmType === 'Safety alarm' || effectiveType === 'Safety alarm')) ||
            (filterAlarmType === 'Field of view exception' && (r.alarmType === 'Abnormal alarm' || effectiveType === 'Abnormal alarm')) ||
            (filterAlarmType === 'Safety alarm' && (r.alarmType === 'Fatigue' || effectiveType === 'Fatigue')) ||
            (filterAlarmType === 'Checking alarm' && (r.alarmType === 'Attention off road' || effectiveType === 'Attention off road')) ||
            (filterAlarmType === 'Abnormal alarm' && (r.alarmType === 'Field of view exception' || effectiveType === 'Field of view exception'));
        }
      }
      const matchSearch =
        !searchQuery ||
        r.plate.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (r.driverName && r.driverName.toLowerCase().includes(searchQuery.toLowerCase())) ||
        r.event.toLowerCase().includes(searchQuery.toLowerCase());

      return matchFleet && matchYear && matchMonth && matchPlate && matchType && matchSearch;
    });
  }, [truckAlarms, filterFleet, filterYear, filterMonth, filterPlate, filterAlarmType, searchQuery, MONTH_SHORT_MAP]);

  // Pagination & Sorting State
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(10);

  // Sorted records: Latest Year -> Latest Month -> Total Alarm DESC
  const sortedRecords = useMemo(() => {
    return [...filteredRecords].sort((a, b) => {
      const yearA = Number(a.year) || 0;
      const yearB = Number(b.year) || 0;
      if (yearA !== yearB) return yearB - yearA; // Latest year first

      const monthA = Number(a.monthNo) || MONTH_SHORT_MAP[a.month?.toUpperCase()] || 0;
      const monthB = Number(b.monthNo) || MONTH_SHORT_MAP[b.month?.toUpperCase()] || 0;
      if (monthA !== monthB) return monthB - monthA; // Latest month first

      return (b.totalAlarm || 0) - (a.totalAlarm || 0);
    });
  }, [filteredRecords, MONTH_SHORT_MAP]);

  // Reset to page 1 on filter changes
  React.useEffect(() => {
    setCurrentPage(1);
  }, [filterFleet, filterYear, filterMonth, filterPlate, filterAlarmType, searchQuery]);

  const totalPages = useMemo(() => Math.ceil(sortedRecords.length / itemsPerPage) || 1, [sortedRecords.length, itemsPerPage]);

  const paginatedRecords = useMemo(() => {
    const startIdx = (currentPage - 1) * itemsPerPage;
    return sortedRecords.slice(startIdx, startIdx + itemsPerPage);
  }, [sortedRecords, currentPage, itemsPerPage]);

  // Location Source Records based on locationYearFilter and locationMonthFilter
  const locationSourceRecords = useMemo(() => {
    return truckAlarms.filter((r) => {
      const matchFleet = filterFleet === 'ALL' || r.contractGroup === filterFleet;
      let matchYear = true;
      if (locationYearFilter !== 'ALL') {
        matchYear = String(r.year) === String(locationYearFilter);
      }
      let matchMonth = true;
      if (locationMonthFilter !== 'ALL') {
        matchMonth =
          r.month === locationMonthFilter ||
          String(r.monthNo) === locationMonthFilter ||
          (r.importedAt && Boolean(r.importedAt.includes(locationMonthFilter)));
      }
      const matchPlate = filterPlate === 'ALL' || r.plate === filterPlate;
      return matchFleet && matchYear && matchMonth && matchPlate;
    });
  }, [truckAlarms, filterFleet, locationYearFilter, locationMonthFilter, filterPlate]);

  // Location Hotspots computation
  const locationHotspots = useMemo(() => {
    return generateLocationHotspotsForAlarms(locationSourceRecords);
  }, [locationSourceRecords]);

  const locationEventsList = useMemo(() => {
    return Array.from(new Set(locationHotspots.map((h) => h.event))).filter(Boolean);
  }, [locationHotspots]);

  const filteredHotspots = useMemo(() => {
    return locationHotspots.filter((h) => {
      if (locationEventFilter !== 'ALL' && h.event !== locationEventFilter) return false;
      if (locationRiskFilter !== 'ALL' && h.riskLevel !== locationRiskFilter) return false;
      if (locationSearchQuery.trim()) {
        const q = locationSearchQuery.toLowerCase().trim();
        const matchPlate = String(h.plate || '').toLowerCase().includes(q);
        const matchDriver = String(h.driverName || '').toLowerCase().includes(q);
        const matchLoc = String(h.locationName || '').toLowerCase().includes(q);
        const matchEvent = String(h.event || '').toLowerCase().includes(q);
        if (!matchPlate && !matchDriver && !matchLoc && !matchEvent) return false;
      }
      return true;
    });
  }, [locationHotspots, locationEventFilter, locationRiskFilter, locationSearchQuery]);

  // Reset location pagination to page 1 on filter changes
  React.useEffect(() => {
    setLocationCurrentPage(1);
  }, [
    locationEventFilter,
    locationRiskFilter,
    locationSearchQuery,
    locationYearFilter,
    locationMonthFilter,
    filterFleet,
    filterPlate,
  ]);

  const locationTotalPages = useMemo(
    () => Math.ceil(filteredHotspots.length / locationItemsPerPage) || 1,
    [filteredHotspots.length, locationItemsPerPage]
  );

  const paginatedHotspots = useMemo(() => {
    const startIdx = (locationCurrentPage - 1) * locationItemsPerPage;
    return filteredHotspots.slice(startIdx, startIdx + locationItemsPerPage);
  }, [filteredHotspots, locationCurrentPage, locationItemsPerPage]);

  const getPageNumbers = (current: number, total: number) => {
    const pages: (number | string)[] = [];
    if (total <= 7) {
      for (let i = 1; i <= total; i++) pages.push(i);
    } else {
      pages.push(1);
      if (current > 3) pages.push('...');

      const start = Math.max(2, current - 1);
      const end = Math.min(total - 1, current + 1);

      for (let i = start; i <= end; i++) {
        if (!pages.includes(i)) pages.push(i);
      }

      if (current < total - 2) pages.push('...');
      pages.push(total);
    }
    return pages;
  };

  // Summary statistics
  const summaryStats = useMemo(() => {
    const totalAlarms = filteredRecords.reduce((sum, r) => sum + (r.totalAlarm || 0), 0);

    const safetyAlarms = filteredRecords
      .filter((r) => {
        const type = r.alarmType || getAlarmTypeForEvent(r.event, systemName);
        return type === 'Safety alarm' || type === 'Fatigue';
      })
      .reduce((sum, r) => sum + (r.totalAlarm || 0), 0);

    const checkingAlarms = filteredRecords
      .filter((r) => {
        const type = r.alarmType || getAlarmTypeForEvent(r.event, systemName);
        if (systemName === 'FATIGUE') {
          return (type === 'Attention off road' || type === 'Checking alarm') && r.event !== 'FATIGUE ไม่พร้อมใช้งาน' && type !== 'FATIGUE ไม่พร้อมใช้งาน';
        }
        return type === 'Checking alarm' || type === 'Attention off road';
      })
      .reduce((sum, r) => sum + (r.totalAlarm || 0), 0);

    const abnormalAlarms = filteredRecords
      .filter((r) => {
        const type = r.alarmType || getAlarmTypeForEvent(r.event, systemName);
        return type === 'Abnormal alarm' || type === 'Field of view exception';
      })
      .reduce((sum, r) => sum + (r.totalAlarm || 0), 0);

    const fatigueNotReadyAlarms = filteredRecords
      .filter((r) => {
        const type = r.alarmType || getAlarmTypeForEvent(r.event, systemName);
        return type === 'FATIGUE ไม่พร้อมใช้งาน' || r.event === 'FATIGUE ไม่พร้อมใช้งาน';
      })
      .reduce((sum, r) => sum + (r.totalAlarm || 0), 0);

    const totalTrips = filteredRecords
      .filter((r) => r.event === 'จำนวนเที่ยววิ่ง' || r.event.includes('เที่ยววิ่ง'))
      .reduce((sum, r) => sum + (r.totalAlarm || 0), 0);

    const uniqueTrucks = new Set(filteredRecords.map((r) => r.plate)).size;

    return { totalAlarms, safetyAlarms, checkingAlarms, abnormalAlarms, fatigueNotReadyAlarms, uniqueTrucks, totalTrips };
  }, [filteredRecords, systemName]);

  // Delete record
  const handleDeleteRecord = (id: string) => {
    setDeletingRecordId(id);
  };

  const confirmDeleteRecord = () => {
    if (deletingRecordId) {
      const targetRec = truckAlarms.find((r) => r.id === deletingRecordId);
      const updated = truckAlarms.filter((r) => r.id !== deletingRecordId);
      onUpdateTruckAlarms(updated);
      setSelectedIds((prev) => prev.filter((i) => i !== deletingRecordId));
      setDeletingRecordId(null);

      SHEStorage.addImportLog({
        systemName: systemName as any,
        moduleName: systemName === 'FATIGUE' ? 'สถิติรายทะเบียน (FATIGUE - ลบข้อมูล)' : 'สถิติรายทะเบียน (IVMS - ลบข้อมูล)',
        fileName: 'ลบข้อมูลด้วยตนเอง',
        recordCount: 1,
        status: 'WARNING',
        details: `ลบสถิติรายทะเบียน: ${targetRec ? `${targetRec.plate} (${targetRec.event})` : deletingRecordId}`,
      });
    }
  };

  const isAllSelected = useMemo(() => {
    return paginatedRecords.length > 0 && paginatedRecords.every((row) => selectedIds.includes(row.id));
  }, [paginatedRecords, selectedIds]);

  const handleToggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedIds((prev) => prev.filter((id) => !paginatedRecords.some((row) => row.id === id)));
    } else {
      const pageIds = paginatedRecords.map((row) => row.id);
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  const handleToggleSelectRow = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const handleExecuteBulkDelete = () => {
    if (selectedIds.length === 0) return;
    const deletedCount = selectedIds.length;
    const updated = truckAlarms.filter((r) => !selectedIds.includes(r.id));
    onUpdateTruckAlarms(updated);
    setSelectedIds([]);
    setIsBulkDeleteModalOpen(false);

    SHEStorage.addImportLog({
      systemName: systemName as any,
      moduleName: systemName === 'FATIGUE' ? 'สถิติรายทะเบียน (FATIGUE - ลบข้อมูลแบบกลุ่ม)' : 'สถิติรายทะเบียน (IVMS - ลบข้อมูลแบบกลุ่ม)',
      fileName: 'ลบข้อมูลแบบกลุ่ม',
      recordCount: deletedCount,
      status: 'WARNING',
      details: `ลบข้อมูลสถิติรายทะเบียนจำนวน ${deletedCount} รายการ`,
    });
  };

  const handleClearAllData = () => {
    const deletedCount = truckAlarms.length;
    onUpdateTruckAlarms([]);
    if (onUpdateLastUpdated) {
      onUpdateLastUpdated('ยังไม่มีการนำเข้าข้อมูล');
    }
    setSelectedIds([]);
    setIsClearAllModalOpen(false);

    SHEStorage.addImportLog({
      systemName: systemName as any,
      moduleName: systemName === 'FATIGUE' ? 'สถิติรายทะเบียน (FATIGUE - รีเซ็ต/ล้างข้อมูล)' : 'สถิติรายทะเบียน (IVMS - รีเซ็ต/ล้างข้อมูล)',
      fileName: 'รีเซ็ตข้อมูลทั้งหมด',
      recordCount: deletedCount,
      status: 'SYSTEM',
      details: `รีเซ็ต/ล้างข้อมูลสถิติรายทะเบียนทั้งหมด (ลบไป ${deletedCount} รายการ)`,
    });
  };

  // Open add/edit modal
  const handleOpenAddModal = () => {
    setEditingRecord(null);
    setFormData({
      plate: 'นศ.70-4136',
      driverName: 'นายสุนทร มีสุข',
      contractGroup: 'COD-CLEAN/FUEL-SOUTH',
      year: 2026,
      monthNo: 1,
      month: 'JAN',
      alarmType: 'Safety alarm',
      event: 'ความเร็วเกินกำหนดสิบล้อ',
      totalAlarm: 1,
    });
    setIsAddEditModalOpen(true);
  };

  const handleOpenEditModal = (record: TruckAlarmRecord) => {
    setEditingRecord(record);

    // Resolve monthNo & month string properly if missing
    let mNo = record.monthNo;
    let mStr = record.month;
    if (!mNo || mNo < 1 || mNo > 12) {
      if (mStr) {
        const found = MONTH_NAMES.find((m) => m.short === mStr || m.nameTh === mStr);
        if (found) mNo = found.no;
      }
      if (!mNo && record.eventDate) {
        const mInfo = normalizeMonthNameAndNo(record.eventDate);
        if (mInfo.monthNo) mNo = mInfo.monthNo;
        if (mInfo.month) mStr = mInfo.month;
      }
    }

    setFormData({
      ...record,
      plate: record.plate || '',
      driverName: record.driverName || '-',
      contractGroup: record.contractGroup || 'COD-CLEAN/FUEL-SOUTH',
      year: record.year || 2026,
      monthNo: mNo || 7,
      month: mStr || 'JUL',
      alarmType: record.alarmType || (systemName === 'FATIGUE' ? 'Fatigue' : 'Safety alarm'),
      event: record.event || '',
      totalAlarm: record.totalAlarm ?? 1,
      eventDate: record.eventDate || '',
    });
    setIsAddEditModalOpen(true);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.plate || !formData.event) return;

    if (isExcludedAlarmEvent(formData.event)) {
      alert('หัวข้อนี้ถูกกำหนดให้ไม่นำเข้าสู่ระบบ');
      return;
    }

    const selectedMonthObj = MONTH_NAMES.find((m) => m.no === (formData.monthNo || 1)) || MONTH_NAMES[0];
    const normEvent = normalizeEventName((formData.event || '').trim());
    const derivedType = formData.alarmType || getAlarmTypeForEvent(normEvent, systemName);
    const normPlate = normalizeVehiclePlate((formData.plate || '').trim());

    const recordToSave: TruckAlarmRecord = {
      ...(editingRecord || {}),
      id: editingRecord ? editingRecord.id : `TAR-${Date.now()}`,
      plate: normPlate,
      driverName: formData.driverName?.trim() || '-',
      contractGroup: formData.contractGroup || 'COD-CLEAN/FUEL-SOUTH',
      year: Number(formData.year) || 2026,
      monthNo: selectedMonthObj.no,
      month: selectedMonthObj.short,
      alarmType: derivedType,
      event: normEvent,
      totalAlarm: Number(formData.totalAlarm) >= 0 ? Number(formData.totalAlarm) : 1,
      importedAt: editingRecord?.importedAt || lastUpdated,
      eventDate: formData.eventDate?.trim() || editingRecord?.eventDate,
    };

    let updated: TruckAlarmRecord[];
    if (editingRecord) {
      updated = truckAlarms.map((r) => (r.id === editingRecord.id ? recordToSave : r));
      SHEStorage.addImportLog({
        systemName: systemName as any,
        moduleName: systemName === 'FATIGUE' ? 'สถิติรายทะเบียน (FATIGUE - แก้ไขข้อมูล)' : 'สถิติรายทะเบียน (IVMS - แก้ไขข้อมูล)',
        fileName: 'แก้ไขข้อมูลด้วยตนเอง',
        recordCount: 1,
        updatedCount: 1,
        status: 'SUCCESS',
        details: `แก้ไขรายการทะเบียน: ${recordToSave.plate} (${recordToSave.event}), จำนวน ${recordToSave.totalAlarm} ครั้ง`,
      });
    } else {
      updated = [recordToSave, ...truckAlarms];
      SHEStorage.addImportLog({
        systemName: systemName as any,
        moduleName: systemName === 'FATIGUE' ? 'สถิติรายทะเบียน (FATIGUE - เพิ่มข้อมูล)' : 'สถิติรายทะเบียน (IVMS - เพิ่มข้อมูล)',
        fileName: 'เพิ่มข้อมูลด้วยตนเอง',
        recordCount: 1,
        addedCount: 1,
        status: 'SUCCESS',
        details: `เพิ่มรายการทะเบียนใหม่: ${recordToSave.plate} (${recordToSave.event}), จำนวน ${recordToSave.totalAlarm} ครั้ง`,
      });
    }

    onUpdateTruckAlarms(updated);
    setIsAddEditModalOpen(false);
    setEditingRecord(null);
  };

  // Execute Batch Import with Auto-Deduplication Logic
  const handleExecuteImport = () => {
    if (!importText.trim()) {
      setImportResultMsg({ type: 'error', text: 'กรุณาใส่ข้อมูล หรือวางข้อความรายงานก่อนกดยืนยัน' });
      return;
    }

    // Format new last updated timestamp string
    const newTimestampStr = getFormattedTimestampStr();

    // Parsing logic: CSV, Tab-separated, or JSON array
    let newEntries: Partial<TruckAlarmRecord>[] = [];

    try {
      if (importText.trim().startsWith('[') && importText.trim().endsWith(']')) {
        // Parse JSON
        newEntries = JSON.parse(importText);
      } else {
        // Parse CSV / TSV lines
        const lines = importText.split('\n').filter((l) => l.trim().length > 0);
        lines.forEach((line, idx) => {
          // ignore header line if contains 'plate' or 'ทะเบียน'
          if (idx === 0 && (line.toLowerCase().includes('plate') || line.includes('ทะเบียน'))) return;

          const cols = line.split(/,|\t|\|/).map((c) => c.trim());
          if (cols.length >= 4) {
            // Sample columns format: Plate, ContractGroup, Event, TotalAlarm, [MonthNo], [Year]
            const plate = cols[0];
            const contractGroup = normalizeContractGroup(cols[1], plate);
            const event = cols[2];
            const totalAlarm = parseInt(cols[3], 10) || 1;
            const monthNo = cols[4] ? parseInt(cols[4], 10) : 1;
            const year = cols[5] ? parseInt(cols[5], 10) : 2026;

            const monthObj = MONTH_NAMES.find((m) => m.no === monthNo) || MONTH_NAMES[0];

            newEntries.push({
              plate,
              contractGroup,
              event,
              totalAlarm,
              monthNo: monthObj.no,
              month: monthObj.short,
              year,
            });
          }
        });
      }
    } catch (err) {
      setImportResultMsg({ type: 'error', text: 'รูปแบบข้อมูลไม่ถูกต้อง กรุณาตรวจสอบตัวอย่างรูปแบบการนำเข้า' });
      return;
    }

    // Filter out excluded events
    newEntries = newEntries.filter((e) => !isExcludedAlarmEvent(e.event));

    if (newEntries.length === 0) {
      setImportResultMsg({ type: 'error', text: 'ไม่พบรายการข้อมูลที่สามารถอ่านได้ หรือข้อมูลเป็นหัวข้อที่ถูกยกเว้น' });
      return;
    }

    // Deduplication key generator helper
    const getSignature = (r: { plate?: string; year?: number; monthNo?: number; contractGroup?: string; event?: string }) => {
      const ev = normalizeEventName((r.event || '').trim());
      return `${(r.plate || '').trim()}_${r.year || 2026}_${r.monthNo || 1}_${(r.contractGroup || '').trim()}_${ev}`;
    };

    const existingSignatures = new Set(truckAlarms.map((r) => getSignature(r)));

    let addedCount = 0;
    let duplicateCount = 0;
    const finalNewRecords: TruckAlarmRecord[] = [];

    newEntries.forEach((entry, idx) => {
      const sig = getSignature(entry);
      if (autoDeduplicate && existingSignatures.has(sig)) {
        duplicateCount++;
      } else {
        existingSignatures.add(sig); // add to set for self-dedup in current batch
        addedCount++;
        const mObj = MONTH_NAMES.find((m) => m.no === (entry.monthNo || 1)) || MONTH_NAMES[0];
        const normEv = normalizeEventName((entry.event || 'สถิติ Alarm').trim());
        const derivedType = getAlarmTypeForEvent(normEv, systemName);

        finalNewRecords.push({
          id: `TAR-IMP-${Date.now()}-${idx}`,
          plate: entry.plate || 'นศ.70-4136',
          driverName: entry.driverName || 'พขร.ประจำรถ',
          contractGroup: entry.contractGroup || 'COD-CLEAN/FUEL-SOUTH',
          year: entry.year || 2026,
          monthNo: mObj.no,
          month: mObj.short,
          alarmType: derivedType,
          event: normEv,
          totalAlarm: Number(entry.totalAlarm) || 1,
          importedAt: newTimestampStr,
        });
      }
    });

    const updatedList = [...finalNewRecords, ...truckAlarms];
    onUpdateTruckAlarms(updatedList);
    onUpdateLastUpdated(newTimestampStr);

    setImportResultMsg({
      type: 'success',
      text: `นำเข้าสำเร็จ! เพิ่มข้อมูลใหม่ ${addedCount} รายการ ${autoDeduplicate ? `(ตัดข้อมูลซ้ำทิ้ง ${duplicateCount} รายการ)` : ''}`,
    });

    setTimeout(() => {
      setIsImportModalOpen(false);
      setImportText('');
      setImportResultMsg(null);
    }, 1800);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-sky-950 border border-slate-800 rounded-xl p-5 md:p-6 shadow-md relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-60 h-60 bg-sky-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1.5">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-sky-500/20 text-sky-400 rounded-xl border border-sky-500/30">
                <Truck className="w-6 h-6" />
              </div>
              <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">
                3. บันทึกสถิติ Alarm {systemName} รายทะเบียน (Truck Statistics)
              </h1>
            </div>
            <p className="text-slate-300 text-xs md:text-sm pl-12 font-medium">
              บริหารจัดการและนำเข้าสถิติ {systemName} รายคัน/รายทะเบียน พร้อมระบบคัดกรองข้อมูล
            </p>
          </div>

          {/* Import Timestamp Badge & Action */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="bg-slate-800/90 border border-slate-700 px-4 py-2.5 rounded-xl flex items-center space-x-2.5 shadow-sm">
              <Clock className="w-4 h-4 text-emerald-400 animate-pulse" />
              <div className="text-left">
                <span className="block text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                  ข้อมูลนำเข้าล่าสุด
                </span>
                <span className="text-xs font-bold text-emerald-300">{lastUpdated}</span>
              </div>
            </div>

            <button
              onClick={() => setIsImportLogsOpen(true)}
              className="bg-amber-950/80 hover:bg-amber-900 text-amber-200 font-bold px-4 py-2.5 rounded-xl text-xs flex items-center space-x-2 shadow-sm transition-all cursor-pointer border border-amber-700/80"
              title="ดูประวัติการนำเข้าข้อมูลสถิติรายคันย้อนหลัง"
            >
              <History className="w-4 h-4 text-amber-400" />
              <span>ประวัติการนำเข้า</span>
            </button>

            <button
              onClick={() => setIsImportModalOpen(true)}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs flex items-center space-x-2 shadow-sm transition-all cursor-pointer border border-amber-300"
            >
              <Upload className="w-4 h-4" />
              <span>นำเข้าข้อมูล (Import)</span>
            </button>

            {isEditMode && (
              <button
                onClick={() => setIsClearAllModalOpen(true)}
                className="bg-rose-950/80 hover:bg-rose-900 text-rose-200 font-bold px-3 py-2.5 rounded-xl text-xs flex items-center space-x-1.5 border border-rose-800/80 transition-all cursor-pointer shadow-sm animate-fade-in"
                title={`ล้างข้อมูลสถิติ ${systemName} ทั้งหมด`}
              >
                <Trash2 className="w-4 h-4 text-rose-400" />
                <span>ล้างข้อมูลทั้งหมด</span>
              </button>
            )}

            <button
              onClick={handleOpenAddModal}
              className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center space-x-2 border border-slate-800 transition-all cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4 text-amber-400" />
              <span>เพิ่มสถิติใหม่</span>
            </button>
          </div>
        </div>
      </div>

      {/* Edit Mode / Clear Mode Notification Banner */}
      <div
        className={`p-3 md:p-3.5 rounded-xl border flex flex-col sm:flex-row items-center justify-between gap-3 shadow-2xs transition-all ${
          isEditMode
            ? 'bg-rose-50 border-rose-200 text-rose-900'
            : 'bg-amber-100/95 border-amber-300 text-amber-950'
        }`}
      >
        <div className="flex items-center space-x-2.5 text-xs md:text-sm font-semibold">
          <span className="text-base">{isEditMode ? '🔓' : '🔒'}</span>
          <span>
            {isEditMode
              ? 'โหมดล้างข้อมูลเปิดอยู่ — คุณสามารถกดปุ่ม "ล้างข้อมูลทั้งหมด" เพื่อลบข้อมูลสถิติได้แล้ว'
              : 'โหมดอ่านอย่างเดียว — กดปุ่มขวาเพื่อเปิดโหมดล้างข้อมูลทั้งหมด (กันเปลี่ยนแปลงและลบข้อมูลพลาด)'}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setIsEditMode(!isEditMode)}
          className={`px-3.5 py-1.5 rounded-lg text-xs md:text-sm font-bold flex items-center space-x-1.5 transition-all shadow-2xs cursor-pointer whitespace-nowrap ${
            isEditMode
              ? 'bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-600'
              : 'bg-blue-600 hover:bg-blue-500 text-white'
          }`}
        >
          <span>{isEditMode ? '🔒 ปิดโหมดล้างข้อมูล' : '🗑️ เปิดโหมดล้างข้อมูลทั้งหมด'}</span>
        </button>
      </div>

      {/* Metric Cards Summary */}
      <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 ${systemName === 'FATIGUE' ? 'xl:grid-cols-6' : 'xl:grid-cols-5'} gap-3.5`}>
        {/* Total Alarms - Blue/Sky tone */}
        <div className="bg-gradient-to-br from-sky-50 via-sky-100/60 to-blue-50 border border-sky-300 rounded-xl p-4 flex items-center justify-between shadow-sm hover:shadow transition-shadow">
          <div>
            <p className="text-xs text-sky-950 font-bold">จำนวน Alarm รายทะเบียนรวม</p>
            <p className="text-2xl font-black text-sky-900 mt-1 font-mono">{summaryStats.totalAlarms.toLocaleString()} ครั้ง</p>
            <p className="text-[11px] text-sky-800 font-bold mt-0.5">{filteredRecords.length} รายการที่กรอง</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-sky-600 text-white border border-sky-700 flex items-center justify-center shadow-xs">
            <Layers className="w-5 h-5" />
          </div>
        </div>

        {/* Safety Alarm / Fatigue - Emerald/Green tone */}
        <div className="bg-gradient-to-br from-emerald-50 via-emerald-100/60 to-green-50 border border-emerald-300 rounded-xl p-4 flex items-center justify-between shadow-sm hover:shadow transition-shadow">
          <div>
            <p className="text-xs text-emerald-950 font-bold">
              {systemName === 'FATIGUE' ? 'Fatigue (อาการง่วงนอน/เหนื่อยล้า)' : 'Safety Alarm'}
            </p>
            <p className="text-2xl font-black text-emerald-800 mt-1 font-mono">{summaryStats.safetyAlarms.toLocaleString()} ครั้ง</p>
            <p className="text-[11px] text-emerald-800 font-bold mt-0.5">
              {systemName === 'FATIGUE' ? 'ง่วงนอน / หลับตา / หาว / เหนื่อยล้า' : 'ความเร็ว / ชั่วโมงขับ / เข็มขัด'}
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-600 text-white border border-emerald-700 flex items-center justify-center shadow-xs">
            <ShieldAlert className="w-5 h-5" />
          </div>
        </div>

        {/* Checking Alarm / Attention off road - Amber/Yellow tone */}
        <div className="bg-gradient-to-br from-amber-50 via-amber-100/60 to-yellow-50 border border-amber-300 rounded-xl p-4 flex items-center justify-between shadow-sm hover:shadow transition-shadow">
          <div>
            <p className="text-xs text-amber-950 font-bold">
              {systemName === 'FATIGUE' ? 'Attention off road (เสียสมาธิ/ไม่มองทาง)' : 'Checking Alarm'}
            </p>
            <p className="text-2xl font-black text-amber-800 mt-1 font-mono">{summaryStats.checkingAlarms.toLocaleString()} ครั้ง</p>
            <p className="text-[11px] text-amber-800 font-bold mt-0.5">
              {systemName === 'FATIGUE' ? 'ใช้โทรศัพท์ / ไม่มองทาง' : 'ไม่รูดบัตร / MDVR / กล้องดับ'}
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-amber-500 text-white border border-amber-600 flex items-center justify-center shadow-xs">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        {/* FATIGUE ไม่พร้อมใช้งาน - Card if FATIGUE system */}
        {systemName === 'FATIGUE' && (
          <div className="bg-gradient-to-br from-purple-50 via-purple-100/60 to-indigo-50 border border-purple-300 rounded-xl p-4 flex items-center justify-between shadow-sm hover:shadow transition-shadow">
            <div>
              <p className="text-xs text-purple-950 font-bold">FATIGUE ไม่พร้อมใช้งาน</p>
              <p className="text-2xl font-black text-purple-800 mt-1 font-mono">{summaryStats.fatigueNotReadyAlarms.toLocaleString()} ครั้ง</p>
              <p className="text-[11px] text-purple-800 font-bold mt-0.5">ระบบ / กล้อง FATIGUE ไม่พร้อมใช้งาน</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-purple-600 text-white border border-purple-700 flex items-center justify-center shadow-xs">
              <Power className="w-5 h-5" />
            </div>
          </div>
        )}

        {/* Abnormal Alarm / Field of view exception - Rose/Red tone */}
        <div className="bg-gradient-to-br from-rose-50 via-rose-100/60 to-red-50 border border-rose-300 rounded-xl p-4 flex items-center justify-between shadow-sm hover:shadow transition-shadow">
          <div>
            <p className="text-xs text-rose-950 font-bold">
              {systemName === 'FATIGUE' ? 'Field of view exception (กล้องเบี่ยงเบน/บดบัง)' : 'Abnormal Alarm'}
            </p>
            <p className="text-2xl font-black text-rose-800 mt-1 font-mono">{summaryStats.abnormalAlarms.toLocaleString()} ครั้ง</p>
            <p className="text-[11px] text-rose-800 font-bold mt-0.5">
              {systemName === 'FATIGUE' ? 'มุมมองกล้องเบี่ยงเบน / ถูกปิดบัง' : 'จอดติดเครื่อง / นอกเส้นทาง'}
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-rose-600 text-white border border-rose-700 flex items-center justify-center shadow-xs">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        {/* Unique Trucks - Teal/Cyan tone */}
        <div className="bg-gradient-to-br from-teal-50 via-teal-100/60 to-cyan-50 border border-teal-300 rounded-xl p-4 flex items-center justify-between shadow-sm hover:shadow transition-shadow">
          <div>
            <p className="text-xs text-teal-950 font-bold">จำนวนรถที่มีประวัติ Alarm</p>
            <p className="text-2xl font-black text-teal-800 mt-1 font-mono">{summaryStats.uniqueTrucks} คัน</p>
            <p className="text-[11px] text-teal-800 font-bold mt-0.5">แยกตามทะเบียนรถ</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-teal-600 text-white border border-teal-700 flex items-center justify-center shadow-xs">
            <Truck className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div className="flex items-center space-x-2 text-amber-700 text-xs font-bold uppercase tracking-wider">
            <SlidersHorizontal className="w-4 h-4" />
            <span>ตัวกรองสถิติรายทะเบียน (Filters)</span>
          </div>
          <button
            onClick={() => {
              setFilterFleet('ALL');
              setFilterYear(2026);
              setFilterMonth('ALL');
              setFilterPlate('ALL');
              setFilterAlarmType('ALL');
              setSearchQuery('');
            }}
            className="text-xs text-slate-500 hover:text-amber-700 flex items-center space-x-1 transition-colors cursor-pointer font-medium"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>ล้างตัวกรองทั้งหมด</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          {/* Fleet Dropdown */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">ฟลีท / กลุ่มสัญญา</label>
            <select
              value={filterFleet}
              onChange={(e) => setFilterFleet(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:border-amber-500 focus:bg-white"
            >
              <option value="ALL">ทุกกลุ่มสัญญา (All Fleets)</option>
              {availableFleets
                .filter((f) => f !== 'ALL')
                .map((fleet) => (
                  <option key={fleet} value={fleet}>
                    {fleet}
                  </option>
                ))}
            </select>
          </div>

          {/* Year Dropdown */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">ปี (Year)</label>
            <select
              value={filterYear}
              onChange={(e) => setFilterYear(Number(e.target.value))}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:border-amber-500 focus:bg-white"
            >
              <option value={0}>ทุกปี (All Years)</option>
              {availableYears.map((yr) => (
                <option key={yr} value={yr}>
                  ปี {yr + 543} ({yr})
                </option>
              ))}
            </select>
          </div>

          {/* Month Dropdown */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">เดือน (Month)</label>
            <select
              value={filterMonth}
              onChange={(e) => setFilterMonth(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:border-amber-500 focus:bg-white"
            >
              <option value="ALL">ทุกเดือนในรอบปี (JAN - DEC)</option>
              {MONTH_NAMES.map((m) => (
                <option key={m.short} value={m.short}>
                  {m.short} ({m.nameTh})
                </option>
              ))}
            </select>
          </div>

          {/* Vehicle Plate Dropdown */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">ทะเบียนรถ (Plate)</label>
            <select
              value={filterPlate}
              onChange={(e) => setFilterPlate(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:border-amber-500 focus:bg-white"
            >
              <option value="ALL">ทุกทะเบียนรถ (All Vehicles)</option>
              {availablePlates
                .filter((p) => p !== 'ALL')
                .map((plate) => (
                  <option key={plate} value={plate}>
                    {plate}
                  </option>
                ))}
            </select>
          </div>

          {/* Alarm Type Dropdown */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">หมวดหมู่ Alarm</label>
            <select
              value={filterAlarmType}
              onChange={(e) => setFilterAlarmType(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:border-amber-500 focus:bg-white"
            >
              <option value="ALL">ทุกหมวดหมู่ (All Types)</option>
              {systemName === 'FATIGUE' ? (
                <>
                  <option value="Fatigue">Fatigue (อาการง่วงนอน/เหนื่อยล้า)</option>
                  <option value="Attention off road">Attention off road (เสียสมาธิ/ไม่มองทาง)</option>
                  <option value="Field of view exception">Field of view exception (กล้องเบี่ยงเบน/บดบัง)</option>
                  <option value="FATIGUE ไม่พร้อมใช้งาน">FATIGUE ไม่พร้อมใช้งาน</option>
                </>
              ) : (
                <>
                  <option value="Safety alarm">Safety alarm (ความปลอดภัย)</option>
                  <option value="Checking alarm">Checking alarm (ระบบอุปกรณ์)</option>
                  <option value="Abnormal alarm">Abnormal alarm (ความผิดปกติ)</option>
                </>
              )}
            </select>
          </div>

          {/* Search Box */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">ค้นหา (Search)</label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="ทะเบียน/พขร./เหตุการณ์..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-8 pr-3 py-2 text-xs font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:border-amber-500 focus:bg-white"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bulk Action Banner */}
      {selectedIds.length > 0 && (
        <div className="bg-rose-950/80 border border-rose-500/50 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 shadow-lg text-xs animate-fadeIn">
          <div className="flex items-center space-x-3 text-rose-200">
            <span className="font-bold text-white bg-rose-900/90 px-2.5 py-1 rounded border border-rose-700/80 font-mono text-xs">
              เลือกอยู่ {selectedIds.length.toLocaleString()} รายการ
            </span>
            <span className="text-slate-300 ml-2.5 text-xs">
              (จากสถิติที่แสดงอยู่ {filteredRecords.length.toLocaleString()} รายการ)
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setSelectedIds([])}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg font-medium cursor-pointer transition-colors"
            >
              ยกเลิกการเลือก
            </button>
            <button
              onClick={() => setIsBulkDeleteModalOpen(true)}
              className="px-4 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg font-semibold cursor-pointer transition-colors flex items-center space-x-1.5 shadow-md shadow-rose-950"
            >
              <Trash2 className="w-4 h-4" />
              <span>ลบรายการที่เลือก ({selectedIds.length})</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Table View - Clean White Theme inside Red Box */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <FileSpreadsheet className="w-4.5 h-4.5 text-amber-600" />
            <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              ตารางบันทึกสถิติ Alarm รายทะเบียน ({filteredRecords.length} รายการ)
            </span>
          </div>
          <span className="text-[11px] text-slate-600 font-bold">
            แสดงข้อมูลตามตัวกรองที่เลือก
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-800">
            <thead className="bg-slate-100 text-slate-900 uppercase text-[11px] tracking-wider border-b border-slate-200 font-bold">
              <tr>
                <th className="py-3.5 px-3 text-center w-10">
                  <input
                    type="checkbox"
                    checked={isAllSelected}
                    onChange={handleToggleSelectAll}
                    className="w-4 h-4 rounded border-slate-300 bg-white text-amber-600 focus:ring-amber-500 cursor-pointer accent-amber-600"
                    title="เลือก/ยกเลิกเลือกทั้งหมด"
                  />
                </th>
                <th className="py-3.5 px-4">ทะเบียนรถ</th>
                <th className="py-3.5 px-4">พนักงานขับรถ</th>
                <th className="py-3.5 px-4">กลุ่มสัญญา / ฟลีท</th>
                <th className="py-3.5 px-4 text-center">วันที่ / เดือน / ปี</th>
                <th className="py-3.5 px-4">หมวด Alarm</th>
                <th className="py-3.5 px-4">หัวข้อเหตุการณ์ (Event)</th>
                <th className="py-3.5 px-4 text-right">จำนวนครั้ง</th>
                <th className="py-3.5 px-4 text-center">วันเวลาที่นำเข้า</th>
                <th className="py-3.5 px-4 text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white font-medium">
              {paginatedRecords.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-500">
                    <p className="text-sm font-bold text-slate-700">ไม่พบสถิติ Alarm ตามเงื่อนไขที่เลือก</p>
                    <p className="text-xs mt-1 text-slate-500">ลองปรับเปลี่ยนตัวกรอง หรือกดยินยอมนำเข้าข้อมูลใหม่</p>
                  </td>
                </tr>
              ) : (
                paginatedRecords.map((item) => {
                  const effectiveType = item.alarmType || getAlarmTypeForEvent(item.event, systemName);
                  const isSafetyOrFatigue = effectiveType === 'Safety alarm' || effectiveType === 'Fatigue';
                  const isAttentionOrChecking = effectiveType === 'Checking alarm' || effectiveType === 'Attention off road';
                  const isSelected = selectedIds.includes(item.id);

                  return (
                    <tr
                      key={item.id}
                      className={`transition-colors ${
                        isSelected ? 'bg-amber-50/80 border-l-4 border-l-amber-500' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-3 px-3 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelectRow(item.id)}
                          className="w-4 h-4 rounded border-slate-300 bg-white text-amber-600 focus:ring-amber-500 cursor-pointer accent-amber-600"
                        />
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-1 rounded-md border border-slate-300 text-sm">
                          {item.plate}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-900">
                        {item.driverName || '-'}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                            item.contractGroup.includes('AVIA')
                              ? 'bg-sky-50 text-sky-800 border-sky-300'
                              : 'bg-emerald-50 text-emerald-800 border-emerald-300'
                          }`}
                        >
                          {item.contractGroup}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center font-mono">
                        <span className="text-slate-800 font-bold">
                          {item.eventDate || `${item.year} / ${item.month}`}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center space-x-1 text-[10px] font-bold px-2.5 py-0.5 rounded-md border ${
                            isSafetyOrFatigue
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                              : isAttentionOrChecking
                              ? 'bg-amber-50 text-amber-800 border-amber-300'
                              : 'bg-rose-50 text-rose-800 border-rose-300'
                          }`}
                        >
                          {effectiveType}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-900 font-bold">
                        {item.event === 'จำนวนเที่ยววิ่ง' ? (
                          <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-cyan-100 text-cyan-950 border border-cyan-300 font-bold text-xs shadow-xs">
                            <Truck className="w-3.5 h-3.5 text-cyan-700" />
                            <span>จำนวนเที่ยววิ่ง</span>
                          </span>
                        ) : (
                          item.event
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-black text-amber-800 text-sm font-mono">
                        {item.totalAlarm.toLocaleString()} {item.event === 'จำนวนเที่ยววิ่ง' ? 'เที่ยว' : 'ครั้ง'}
                      </td>
                      <td className="py-3 px-4 text-center text-[11px] text-slate-600 font-medium">
                        {item.importedAt || lastUpdated}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center space-x-1">
                          <button
                            onClick={() => handleOpenEditModal(item)}
                            className="p-1.5 text-slate-500 hover:text-amber-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                            title="แก้ไข"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteRecord(item.id)}
                            className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                            title="ลบ"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination Bar - White background theme */}
      {sortedRecords.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 text-xs shadow-sm">
          <div className="flex flex-wrap items-center gap-3 text-slate-700 font-medium">
            <div>
              แสดง <span className="font-bold text-slate-900">{(currentPage - 1) * itemsPerPage + 1}</span> -{' '}
              <span className="font-bold text-slate-900">{Math.min(currentPage * itemsPerPage, sortedRecords.length)}</span> จากทั้งหมด{' '}
              <span className="font-bold text-amber-700">{sortedRecords.length.toLocaleString()}</span> รายการ
            </div>
            <div className="flex items-center space-x-1.5 border-l border-slate-200 pl-3">
              <span className="text-[11px] text-slate-500 font-bold">แสดงหน้าละ:</span>
              <select
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="bg-slate-50 border border-slate-300 rounded-lg px-2 py-1 text-xs text-slate-800 font-bold focus:outline-none focus:border-amber-600 cursor-pointer shadow-xs"
              >
                <option value={10}>10 รายการ</option>
                <option value={15}>15 รายการ</option>
                <option value={25}>25 รายการ</option>
                <option value={50}>50 รายการ</option>
                <option value={100}>100 รายการ</option>
              </select>
            </div>
          </div>

          <div className="flex items-center space-x-1.5">
            <button
              onClick={() => setCurrentPage(1)}
              disabled={currentPage === 1}
              className="p-2 bg-slate-100 hover:bg-slate-200 disabled:opacity-30 text-slate-800 rounded-lg font-bold cursor-pointer transition-colors border border-slate-300"
              title="หน้าแรกสุด"
            >
              <ChevronsLeft className="w-4 h-4" />
            </button>

            <button
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="px-3 py-2 bg-slate-100 hover:bg-slate-200 disabled:opacity-30 text-slate-800 rounded-lg font-bold cursor-pointer transition-colors border border-slate-300 flex items-center space-x-1"
              title="หน้าก่อนหน้า"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline text-xs">ก่อนหน้า</span>
            </button>

            <div className="flex items-center space-x-1 px-1">
              {getPageNumbers(currentPage, totalPages).map((p, i) =>
                typeof p === 'number' ? (
                  <button
                    key={i}
                    onClick={() => setCurrentPage(p)}
                    className={`min-w-[34px] h-8 px-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      currentPage === p
                        ? 'bg-amber-600 text-white shadow-xs border border-amber-600'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border border-slate-300'
                    }`}
                  >
                    {p}
                  </button>
                ) : (
                  <span key={i} className="px-1 text-slate-500 font-mono font-bold">
                    ...
                  </span>
                )
              )}
            </div>

            <button
              onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-2 bg-slate-100 hover:bg-slate-200 disabled:opacity-30 text-slate-800 rounded-lg font-bold cursor-pointer transition-colors border border-slate-300 flex items-center space-x-1"
              title="หน้าถัดไป"
            >
              <span className="hidden sm:inline text-xs">ถัดไป</span>
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => setCurrentPage(totalPages)}
              disabled={currentPage === totalPages}
              className="p-2 bg-slate-100 hover:bg-slate-200 disabled:opacity-30 text-slate-800 rounded-lg font-bold cursor-pointer transition-colors border border-slate-300"
              title="หน้าท้ายสุด"
            >
              <ChevronsRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* SECTION: Frequent Alarm Locations & Coordinates (ตำแหน่งที่เกิดอลาร์มบ่อยตาม Event & ทะเบียน) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 md:p-6 shadow-xs space-y-5">
        {/* Section Header with Light Brown Background Tone */}
        <div className="bg-[#FAF3EA] border border-[#E6D7C3] rounded-xl p-4 md:p-5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-[#EFE3D3] text-[#6B4E2E] rounded-xl border border-[#DECDB8] shadow-2xs">
                <MapPin className="w-5 h-5 animate-bounce" />
              </div>
              <h2 className="text-lg font-bold text-[#3D2C1D] tracking-tight flex items-center gap-2">
                <span>ตำแหน่งที่เกิดอลาร์มบ่อย (แต่ละ Event & ทะเบียน)</span>
                <span className="text-xs bg-[#EFE3D3] text-[#5C4022] px-2.5 py-0.5 rounded-full border border-[#DFCDB8] font-bold font-mono">
                  {filteredHotspots.length} จุดพิกัด
                </span>
              </h2>
            </div>
            <p className="text-xs text-[#6E5A47] pl-11 font-medium">
              วิเคราะห์และค้นหาตำแหน่งพิกัด Lat,Long ที่เกิดเหตุการณ์บ่อยที่สุด สามารถเลือกประเภท Event และกดเชื่อมต่อไปยัง Google Maps ได้ทันที
            </p>
          </div>

          <div className="flex items-center space-x-2 self-start md:self-auto">
            <span className="text-xs text-[#7A6653] font-medium">พบจุดเสี่ยงสะสม:</span>
            <span className="text-xs font-black text-rose-700 bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200 font-mono shadow-2xs">
              {locationHotspots.filter((h) => h.riskLevel === 'HIGH').length} จุดเสี่ยงสูง
            </span>
          </div>
        </div>

        {/* Quick Year & Month Selection Buttons */}
        <div className="space-y-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
          {/* Year Buttons */}
          <div className="flex flex-wrap items-center gap-1.5 pb-2 border-b border-slate-200">
            <div className="text-xs font-bold text-amber-800 flex items-center space-x-1.5 mr-2 pl-1 min-w-[100px]">
              <Calendar className="w-4 h-4 text-amber-700" />
              <span>กดเลือกปี:</span>
            </div>

            <button
              onClick={() => setLocationYearFilter('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                locationYearFilter === 'ALL'
                  ? 'bg-amber-500 text-slate-950 shadow-xs'
                  : 'bg-white text-slate-700 hover:text-slate-900 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              ทุกปี (All Years)
            </button>

            {availableYears.map((yr) => {
              const hasDataForYear = truckAlarms.some((r) => String(r.year) === String(yr));
              const isSelected = String(locationYearFilter) === String(yr);

              return (
                <button
                  key={yr}
                  onClick={() => setLocationYearFilter(String(yr))}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5 ${
                    isSelected
                      ? 'bg-amber-500 text-slate-950 shadow-xs'
                      : hasDataForYear
                      ? 'bg-white text-slate-800 hover:bg-slate-100 border border-slate-200'
                      : 'bg-slate-100/80 text-slate-400 border border-slate-200'
                  }`}
                  title={`ดูตำแหน่งพิกัดปี ค.ศ. ${yr} (พ.ศ. ${yr + 543})`}
                >
                  <span>ปี {yr} ({yr + 543})</span>
                  {hasDataForYear && (
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isSelected ? 'bg-slate-950' : 'bg-emerald-500'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Month Buttons */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <div className="text-xs font-bold text-amber-800 flex items-center space-x-1.5 mr-2 pl-1 min-w-[100px]">
              <Calendar className="w-4 h-4 text-amber-700" />
              <span>กดเลือกเดือน:</span>
            </div>

            <button
              onClick={() => setLocationMonthFilter('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                locationMonthFilter === 'ALL'
                  ? 'bg-amber-500 text-slate-950 shadow-xs'
                  : 'bg-white text-slate-700 hover:text-slate-900 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              ทุกเดือน (All Months)
            </button>

            {MONTH_NAMES.map((m) => {
              const hasDataForMonth = truckAlarms.some((r) => {
                const matchYr = locationYearFilter === 'ALL' || String(r.year) === String(locationYearFilter);
                return matchYr && (r.month === m.short || String(r.monthNo) === String(m.no));
              });
              const isSelected = locationMonthFilter === m.short;

              return (
                <button
                  key={m.short}
                  onClick={() => setLocationMonthFilter(m.short)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer flex items-center space-x-1 ${
                    isSelected
                      ? 'bg-amber-500 text-slate-950 font-bold shadow-xs'
                      : hasDataForMonth
                      ? 'bg-white text-slate-800 hover:bg-slate-100 border border-slate-200'
                      : 'bg-slate-100/80 text-slate-400 border border-slate-200'
                  }`}
                  title={`ดูตำแหน่งพิกัดประจำเดือน ${m.nameTh}`}
                >
                  <span>{m.nameTh}</span>
                  {hasDataForMonth && (
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isSelected ? 'bg-slate-950' : 'bg-emerald-500'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Filters for Location Hotspots */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
          {/* Year Dropdown Filter */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1 flex items-center space-x-1">
              <Calendar className="w-3 h-3 text-amber-700" />
              <span>เลือกปี (Year)</span>
            </label>
            <select
              value={locationYearFilter}
              onChange={(e) => setLocationYearFilter(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:border-amber-500"
            >
              <option value="ALL">ทุกปี (All Years)</option>
              {availableYears.map((yr) => (
                <option key={yr} value={String(yr)}>
                  ปี {yr} (พ.ศ. {yr + 543})
                </option>
              ))}
            </select>
          </div>

          {/* Month Dropdown Filter */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1 flex items-center space-x-1">
              <Calendar className="w-3 h-3 text-amber-700" />
              <span>เลือกเดือน (Month)</span>
            </label>
            <select
              value={locationMonthFilter}
              onChange={(e) => setLocationMonthFilter(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:border-amber-500"
            >
              <option value="ALL">ทุกเดือน (All Months)</option>
              {MONTH_NAMES.map((m) => (
                <option key={m.short} value={m.short}>
                  {m.nameTh} ({m.short})
                </option>
              ))}
            </select>
          </div>

          {/* Event Filter */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1 flex items-center space-x-1">
              <Filter className="w-3 h-3 text-amber-700" />
              <span>เลือกประเภท Event</span>
            </label>
            <select
              value={locationEventFilter}
              onChange={(e) => setLocationEventFilter(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:border-amber-500"
            >
              <option value="ALL">ทุกประเภท Event ({locationEventsList.length} รายการ)</option>
              {locationEventsList.map((evt) => (
                <option key={evt} value={evt}>
                  {evt}
                </option>
              ))}
            </select>
          </div>

          {/* Risk Level Filter */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1 flex items-center space-x-1">
              <AlertTriangle className="w-3 h-3 text-amber-700" />
              <span>ระดับความเสี่ยง (Risk Level)</span>
            </label>
            <select
              value={locationRiskFilter}
              onChange={(e) => setLocationRiskFilter(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:border-amber-500"
            >
              <option value="ALL">ทุกระดับความเสี่ยง</option>
              <option value="HIGH">🔴 เสี่ยงสูง (เกิดซ้ำ ≥ 8 ครั้ง)</option>
              <option value="MEDIUM">🟡 เสี่ยงปานกลาง (เกิดซ้ำ 4-7 ครั้ง)</option>
              <option value="LOW">🟢 เสี่ยงต่ำ/ทั่วไป (เกิดซ้ำ 1-3 ครั้ง)</option>
            </select>
          </div>

          {/* Search Location / Plate / Driver */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1 flex items-center space-x-1">
              <Search className="w-3 h-3 text-amber-700" />
              <span>ค้นหา พิกัด / ทะเบียน / คนขับ / สถานที่</span>
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="ค้นหา เช่น นศ.70-5400, จอดนอกจุด, พระพรหม..."
                value={locationSearchQuery}
                onChange={(e) => setLocationSearchQuery(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl pl-3 pr-8 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-amber-500"
              />
              {locationSearchQuery && (
                <button
                  onClick={() => setLocationSearchQuery('')}
                  className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-700"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Hotspot Items Grid / Table */}
        {filteredHotspots.length === 0 ? (
          <div className="text-center py-10 bg-slate-50 rounded-xl border border-dashed border-slate-300">
            <MapPin className="w-8 h-8 text-slate-400 mx-auto mb-2 animate-bounce" />
            <p className="text-xs text-slate-700 font-bold">ไม่พบข้อมูลพิกัดสถานที่ตามเงื่อนไขที่ค้นหา</p>
            <p className="text-[11px] text-slate-500 mt-1">ลองปรับเปลี่ยนตัวกรอง Event หรือคำค้นหา</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-xs text-slate-800">
              <thead className="bg-slate-100 text-slate-700 uppercase font-mono text-[10px] tracking-wider border-b border-slate-200 font-bold">
                <tr>
                  <th className="py-3 px-3.5 text-center w-12">#</th>
                  <th className="py-3 px-3.5">ทะเบียน / พขร.</th>
                  <th className="py-3 px-3.5">หัวข้อเหตุการณ์ (Event)</th>
                  <th className="py-3 px-3.5">ตำแหน่งเกิดเหตุบ่อยที่สุด / สถานที่</th>
                  <th className="py-3 px-3.5">พิกัด GPS (Lat, Long)</th>
                  <th className="py-3 px-3.5 text-center">เกิดซ้ำ</th>
                  <th className="py-3 px-3.5 text-center">ระดับเสี่ยง</th>
                  <th className="py-3 px-3.5 text-right">เปิดแผนที่</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {paginatedHotspots.map((spot, index) => {
                  const globalIndex = (locationCurrentPage - 1) * locationItemsPerPage + index + 1;
                  const googleMapsUrl = `https://www.google.com/maps?q=${spot.lat},${spot.lng}`;

                  return (
                    <tr key={spot.id || index} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-3.5 text-center font-mono text-slate-400">{globalIndex}</td>
                      <td className="py-3 px-3.5">
                        <div className="font-bold text-amber-900 font-mono text-xs">{spot.plate}</div>
                        <div className="text-[11px] text-slate-600">{spot.driverName}</div>
                      </td>
                      <td className="py-3 px-3.5">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-bold bg-amber-50 text-amber-900 border border-amber-200">
                          {spot.event}
                        </span>
                      </td>
                      <td className="py-3 px-3.5 max-w-xs">
                        <div className="text-slate-900 text-xs font-medium leading-snug line-clamp-2">
                          {spot.locationName}
                        </div>
                        <div className="text-[10px] text-slate-500 mt-0.5">{spot.contractGroup}</div>
                      </td>
                      <td className="py-3 px-3.5">
                        <div className="font-mono text-xs text-emerald-800 font-bold bg-emerald-50 px-2 py-1 rounded border border-emerald-200 inline-flex items-center gap-1.5">
                          <span>{spot.lat.toFixed(4)}, {spot.lng.toFixed(4)}</span>
                        </div>
                      </td>
                      <td className="py-3 px-3.5 text-center font-black font-mono text-amber-700 text-sm">
                        {spot.occurrences} ครั้ง
                      </td>
                      <td className="py-3 px-3.5 text-center">
                        {spot.riskLevel === 'HIGH' ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-800 border border-rose-200">
                            🔴 เสี่ยงสูง
                          </span>
                        ) : spot.riskLevel === 'MEDIUM' ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                            🟡 ปานกลาง
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                            🟢 ทั่วไป
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3.5 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end space-x-1.5">
                          <button
                            onClick={() => setSelectedLocationMap(spot)}
                            className="bg-slate-100 hover:bg-slate-200 text-slate-800 px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1 border border-slate-300 transition-colors cursor-pointer"
                            title="เปิดดูตัวอย่างแผนที่แบบฝังในระบบ"
                          >
                            <Eye className="w-3.5 h-3.5 text-amber-700" />
                            <span className="hidden sm:inline">แผนที่</span>
                          </button>

                          <a
                            href={googleMapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-amber-500 hover:bg-amber-600 text-slate-950 px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1 transition-colors cursor-pointer shadow-xs"
                            title="เปิดตำแหน่งพิกัดใน Google Maps ในแท็บใหม่"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Google Maps</span>
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filteredHotspots.length > 0 && (
              <div className="p-3.5 flex flex-col md:flex-row items-center justify-between bg-slate-50 text-slate-600 text-xs border-t border-slate-200 font-medium gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <span>
                    แสดง <span className="font-bold text-slate-900">{(locationCurrentPage - 1) * locationItemsPerPage + 1}</span> -{' '}
                    <span className="font-bold text-slate-900">{Math.min(locationCurrentPage * locationItemsPerPage, filteredHotspots.length)}</span> จากทั้งหมด{' '}
                    <span className="font-bold text-amber-700">{filteredHotspots.length.toLocaleString()}</span> รายการจุดพิกัด
                  </span>
                  <div className="flex items-center space-x-1.5 border-l border-slate-200 pl-3">
                    <span className="text-[11px] text-slate-500 font-bold">แสดงหน้าละ:</span>
                    <select
                      value={locationItemsPerPage}
                      onChange={(e) => {
                        setLocationItemsPerPage(Number(e.target.value));
                        setLocationCurrentPage(1);
                      }}
                      className="bg-white border border-slate-300 rounded-lg px-2 py-1 text-xs text-slate-800 font-bold focus:outline-none focus:border-amber-600 cursor-pointer shadow-xs"
                    >
                      <option value={10}>10 รายการ</option>
                      <option value={20}>20 รายการ</option>
                      <option value={50}>50 รายการ</option>
                      <option value={100}>100 รายการ</option>
                      <option value={200}>200 รายการ</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center space-x-1.5">
                  <button
                    onClick={() => setLocationCurrentPage(1)}
                    disabled={locationCurrentPage === 1}
                    className="p-1.5 bg-white hover:bg-slate-100 disabled:opacity-30 text-slate-800 rounded-lg font-bold cursor-pointer transition-colors border border-slate-300"
                    title="หน้าแรกสุด"
                  >
                    <ChevronsLeft className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => setLocationCurrentPage((prev) => Math.max(1, prev - 1))}
                    disabled={locationCurrentPage === 1}
                    className="px-2.5 py-1.5 bg-white hover:bg-slate-100 disabled:opacity-30 text-slate-800 rounded-lg font-bold cursor-pointer transition-colors border border-slate-300 flex items-center space-x-1"
                    title="หน้าก่อนหน้า"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span className="hidden sm:inline text-xs">ก่อนหน้า</span>
                  </button>

                  <div className="flex items-center space-x-1 px-1">
                    {getPageNumbers(locationCurrentPage, locationTotalPages).map((p, i) =>
                      typeof p === 'number' ? (
                        <button
                          key={i}
                          onClick={() => setLocationCurrentPage(p)}
                          className={`w-7 h-7 rounded-lg font-bold text-xs flex items-center justify-center transition-colors cursor-pointer border ${
                            locationCurrentPage === p
                              ? 'bg-amber-500 text-slate-950 border-amber-600 shadow-xs'
                              : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'
                          }`}
                        >
                          {p}
                        </button>
                      ) : (
                        <span key={i} className="px-1 text-slate-400 font-bold">
                          ...
                        </span>
                      )
                    )}
                  </div>

                  <button
                    onClick={() => setLocationCurrentPage((prev) => Math.min(locationTotalPages, prev + 1))}
                    disabled={locationCurrentPage === locationTotalPages}
                    className="px-2.5 py-1.5 bg-white hover:bg-slate-100 disabled:opacity-30 text-slate-800 rounded-lg font-bold cursor-pointer transition-colors border border-slate-300 flex items-center space-x-1"
                    title="หน้าถัดไป"
                  >
                    <span className="hidden sm:inline text-xs">ถัดไป</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => setLocationCurrentPage(locationTotalPages)}
                    disabled={locationCurrentPage === locationTotalPages}
                    className="p-1.5 bg-white hover:bg-slate-100 disabled:opacity-30 text-slate-800 rounded-lg font-bold cursor-pointer transition-colors border border-slate-300"
                    title="หน้าท้ายสุด"
                  >
                    <ChevronsRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* MAP PREVIEW MODAL */}
      {selectedLocationMap && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 md:p-5 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-3xl overflow-hidden shadow-2xl my-auto p-5 relative space-y-4">
            <button
              onClick={() => {
                setSelectedLocationMap(null);
                setCopiedCoords(false);
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-1.5 rounded-lg bg-slate-100 cursor-pointer z-10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Header */}
            <div className="flex items-center space-x-3 border-b border-slate-200 pb-3">
              <div className="p-2.5 bg-amber-500/20 text-amber-800 rounded-xl border border-amber-500/30">
                <MapPin className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <span>ตำแหน่งพิกัด Google Maps: {selectedLocationMap.event}</span>
                </h3>
                <p className="text-xs text-slate-600">
                  ทะเบียน {selectedLocationMap.plate} — พขร. {selectedLocationMap.driverName} ({selectedLocationMap.contractGroup})
                </p>
              </div>
            </div>

            {/* Location Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1">
                <span className="text-[10px] text-slate-500 font-bold uppercase">สถานที่ / จุดเกิดเหตุ</span>
                <p className="font-semibold text-slate-800 line-clamp-2">{selectedLocationMap.locationName}</p>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1">
                <span className="text-[10px] text-slate-500 font-bold uppercase">พิกัด GPS (Lat, Long)</span>
                <div className="flex items-center justify-between">
                  <p className="font-mono font-bold text-emerald-700 text-xs">
                    {selectedLocationMap.lat.toFixed(6)}, {selectedLocationMap.lng.toFixed(6)}
                  </p>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(`${selectedLocationMap.lat}, ${selectedLocationMap.lng}`);
                      setCopiedCoords(true);
                      setTimeout(() => setCopiedCoords(false), 2000);
                    }}
                    className="p-1 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded cursor-pointer transition-colors"
                    title="คัดลอกพิกัด"
                  >
                    {copiedCoords ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1">
                <span className="text-[10px] text-slate-500 font-bold uppercase">จำนวนครั้งที่เกิดซ้ำ</span>
                <p className="font-black text-amber-800 text-sm font-mono">{selectedLocationMap.occurrences} ครั้ง</p>
              </div>
            </div>

            {/* Embedded Live Google Map */}
            <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-100 h-80">
              <iframe
                title="Google Maps Location"
                width="100%"
                height="100%"
                frameBorder="0"
                style={{ border: 0 }}
                src={`https://maps.google.com/maps?q=${selectedLocationMap.lat},${selectedLocationMap.lng}&z=15&output=embed`}
                allowFullScreen
                loading="lazy"
              ></iframe>
            </div>

            {/* Modal Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
              <span className="text-[11px] text-slate-500 font-medium">
                ข้อมูลวันที่เกิดเหตุล่าสุด: {selectedLocationMap.lastOccurred || 'มิถุนายน 2026'}
              </span>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => {
                    setSelectedLocationMap(null);
                    setCopiedCoords(false);
                  }}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer transition-colors border border-slate-200"
                >
                  ปิดหน้าต่าง
                </button>

                <a
                  href={`https://www.google.com/maps?q=${selectedLocationMap.lat},${selectedLocationMap.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-colors cursor-pointer shadow-xs"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>เปิดดูใน Google Maps App/Web</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 1: Batch Data Import Modal by Alarm Group & Sub-topic */}
      {isImportModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 md:p-5 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-3xl overflow-hidden shadow-2xl my-auto p-5 md:p-6 relative space-y-4 max-h-[92vh] flex flex-col">
            <button
              onClick={() => {
                setIsImportModalOpen(false);
                setPreviewRecords([]);
                setImportResultMsg(null);
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-1.5 rounded-lg bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Header */}
            <div className="flex items-center space-x-3 border-b border-slate-200 pb-3.5 shrink-0">
              <div className="p-2.5 bg-amber-500/20 text-amber-800 rounded-xl border border-amber-500/30">
                <Upload className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base md:text-lg font-black text-slate-900 tracking-tight">
                  นำเข้าสถิติ IVMS รายทะเบียน (PDF / Excel Import)
                </h3>
                <p className="text-xs text-slate-600">
                  รองรับการนำเข้าไฟล์แยกตามหัวข้อย่อย หรือสแกนหลายหัวข้ออัตโนมัติ พร้อมระบบตัดข้อมูลซ้ำ
                </p>
              </div>
            </div>

            {/* Scrollable Content Container */}
            <div className="space-y-4 overflow-y-auto pr-1 flex-1">
              {/* Step 1: Select Import Mode & Format */}
              <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-800 flex items-center space-x-1.5">
                    <Layers className="w-4 h-4 text-amber-700" />
                    <span>1. เลือกโหมดและรูปแบบไฟล์ที่จะนำเข้า</span>
                  </span>

                  {/* Tab Switch: File vs Text */}
                  <div className="bg-slate-200 p-1 rounded-lg border border-slate-300 flex items-center space-x-1">
                    <button
                      type="button"
                      onClick={() => setImportTab('file')}
                      className={`px-3 py-1 rounded-md text-xs font-bold transition-all cursor-pointer ${
                        importTab === 'file'
                          ? 'bg-amber-500 text-slate-950 shadow-xs'
                          : 'text-slate-700 hover:text-slate-900'
                      }`}
                    >
                      📁 แนบไฟล์ Excel/PDF
                    </button>
                    <button
                      type="button"
                      onClick={() => setImportTab('text')}
                      className={`px-3 py-1 rounded-md text-xs font-bold transition-all cursor-pointer ${
                        importTab === 'text'
                          ? 'bg-amber-500 text-slate-950 shadow-xs'
                          : 'text-slate-700 hover:text-slate-900'
                      }`}
                    >
                      📝 วางข้อความ CSV/TSV
                    </button>
                  </div>
                </div>

                {/* Import Mode Radio Options */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <label
                    className={`p-3 rounded-xl border text-xs cursor-pointer transition-all flex items-start space-x-2.5 ${
                      importMode === 'topic'
                        ? 'bg-amber-500/10 border-amber-500/50 text-slate-900'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="importMode"
                      checked={importMode === 'topic'}
                      onChange={() => setImportMode('topic')}
                      className="mt-0.5 text-amber-600 accent-amber-600"
                    />
                    <div>
                      <span className="font-bold block text-amber-900">นำเข้าไฟล์แยกตามหัวข้อย่อย (Topic-Specific File)</span>
                      <span className="text-[11px] text-slate-500 block mt-0.5">
                        ระบบจะกำหนดหัวข้อเหตุการณ์ให้ข้อมูลทุกแถวตรงตามหัวข้อที่เลือกอัตโนมัติ
                      </span>
                    </div>
                  </label>

                  <label
                    className={`p-3 rounded-xl border text-xs cursor-pointer transition-all flex items-start space-x-2.5 ${
                      importMode === 'auto'
                        ? 'bg-amber-500/10 border-amber-500/50 text-slate-900'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="importMode"
                      checked={importMode === 'auto'}
                      onChange={() => setImportMode('auto')}
                      className="mt-0.5 text-amber-600 accent-amber-600"
                    />
                    <div>
                      <span className="font-bold block text-amber-900">รวมหลายหัวข้อ / AI Auto Scan</span>
                      <span className="text-[11px] text-slate-500 block mt-0.5">
                        ระบบ/AI จะอ่านหัวข้อจากไฟล์หรือตารางเพื่อคัดแยกประเภทให้อัตโนมัติ
                      </span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Step 2: Select Group & Sub-topic (When in 'topic' mode) */}
              {importMode === 'topic' && (
                <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-800 flex items-center space-x-1.5">
                      <ShieldAlert className="w-4 h-4 text-amber-700" />
                      <span>2. ระบุหมวดหมู่ และหัวข้อย่อยของไฟล์รายงาน</span>
                    </span>

                    <button
                      type="button"
                      onClick={handleDownloadTemplate}
                      className="text-[11px] text-amber-700 hover:text-amber-800 flex items-center space-x-1 font-bold cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>ดาวน์โหลดแม่แบบ Excel/CSV</span>
                    </button>
                  </div>

                  {/* 3 Main Group Buttons */}
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => handleGroupSelect('Safety alarm')}
                      className={`p-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer text-center ${
                        selectedGroup === 'Safety alarm'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-300 shadow-2xs'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <span className="block text-[10px] uppercase font-bold text-emerald-700">
                        {systemName === 'FATIGUE' ? 'Fatigue' : 'Safety Alarm'}
                      </span>
                      <span>
                        {systemName === 'FATIGUE' ? 'ง่วงนอน/เหนื่อยล้า' : 'ความปลอดภัย'} (
                        {systemName === 'FATIGUE' ? FATIGUE_ALARM_EVENTS.length : SAFETY_ALARM_EVENTS.length})
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleGroupSelect('Abnormal alarm')}
                      className={`p-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer text-center ${
                        selectedGroup === 'Abnormal alarm'
                          ? 'bg-amber-50 text-amber-900 border-amber-300 shadow-2xs'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <span className="block text-[10px] uppercase font-bold text-amber-700">
                        {systemName === 'FATIGUE' ? 'Attention off road' : 'Abnormal Alarm'}
                      </span>
                      <span>
                        {systemName === 'FATIGUE' ? 'เสียสมาธิ/ไม่มองทาง' : 'ความผิดปกติ'} (
                        {systemName === 'FATIGUE' ? ATTENTION_OFF_ROAD_EVENTS.length : ABNORMAL_ALARM_EVENTS.length})
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleGroupSelect('Checking alarm')}
                      className={`p-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer text-center ${
                        selectedGroup === 'Checking alarm'
                          ? 'bg-rose-50 text-rose-900 border-rose-300 shadow-2xs'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <span className="block text-[10px] uppercase font-bold text-rose-700">
                        {systemName === 'FATIGUE' ? 'Field of view exception' : 'Checking Alarm'}
                      </span>
                      <span>
                        {systemName === 'FATIGUE' ? 'กล้องเบี่ยงเบน/บดบัง' : 'ระบบอุปกรณ์'} (
                        {systemName === 'FATIGUE' ? FIELD_OF_VIEW_EXCEPTION_EVENTS.length : CHECKING_ALARM_EVENTS.length})
                      </span>
                    </button>
                  </div>

                  {/* Sub-topic Dropdown & Quick Selector */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      เลือกหัวข้อย่อยสำหรับไฟล์นี้ (Specific Sub-topic)
                    </label>
                    <select
                      value={selectedSubTopic}
                      onChange={(e) => setSelectedSubTopic(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-xs font-bold text-amber-900 focus:outline-none focus:border-amber-500"
                    >
                      {subTopicList.map((topic) => (
                        <option key={topic} value={topic}>
                          {topic}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* Step 3: Date Range, Time & Deduplication Config */}
              <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl space-y-3">
                <div className="flex items-center space-x-2 text-xs font-bold text-amber-800">
                  <Clock className="w-4 h-4 text-amber-700" />
                  <span>3. กำหนดช่วงวันที่นำเข้าข้อมูล (Date Range) & ระบบตัดข้อมูลซ้ำ</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      ตั้งแต่วันที่ (Start Date)
                    </label>
                    <input
                      type="date"
                      value={importStartDate}
                      onChange={(e) => setImportStartDate(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      ถึงวันที่ (End Date)
                    </label>
                    <input
                      type="date"
                      value={importEndDate}
                      onChange={(e) => setImportEndDate(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      เวลาที่นำเข้า (Time)
                    </label>
                    <input
                      type="time"
                      value={importTime}
                      onChange={(e) => setImportTime(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200 space-y-2">
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-amber-700 shrink-0" />
                    <p className="text-xs font-bold text-slate-900">โหมดการจัดการข้อมูลเมื่อมีข้อมูลเดิมในระบบ (Duplicate Record Strategy)</p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <label className={`flex items-start space-x-2 p-2.5 rounded-xl border cursor-pointer transition-all ${importStrategy === 'update' ? 'bg-amber-50/80 border-amber-500/80 ring-1 ring-amber-500/50 shadow-xs' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'}`}>
                      <input
                        type="radio"
                        name="importStrategy"
                        value="update"
                        checked={importStrategy === 'update'}
                        onChange={() => setImportStrategy('update')}
                        className="mt-0.5 text-amber-600 accent-amber-600"
                      />
                      <div>
                        <p className="text-xs font-bold text-slate-900">อัปเดต/แทนที่ยอดเดิม</p>
                        <p className="text-[10px] text-slate-500 leading-tight">แทนที่ "จำนวนครั้ง" ของทะเบียนในเดือนนั้นด้วยยอดใหม่จากไฟล์ (แนะนำ)</p>
                      </div>
                    </label>

                    <label className={`flex items-start space-x-2 p-2.5 rounded-xl border cursor-pointer transition-all ${importStrategy === 'accumulate' ? 'bg-amber-50/80 border-amber-500/80 ring-1 ring-amber-500/50 shadow-xs' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'}`}>
                      <input
                        type="radio"
                        name="importStrategy"
                        value="accumulate"
                        checked={importStrategy === 'accumulate'}
                        onChange={() => setImportStrategy('accumulate')}
                        className="mt-0.5 text-amber-600 accent-amber-600"
                      />
                      <div>
                        <p className="text-xs font-bold text-slate-900">บวกสะสมจำนวนเพิ่ม</p>
                        <p className="text-[10px] text-slate-500 leading-tight">นำยอด "จำนวนครั้ง" จากไฟล์ไปบวกเพิ่มเข้ากับยอดเดิมที่มีในระบบ</p>
                      </div>
                    </label>

                    <label className={`flex items-start space-x-2 p-2.5 rounded-xl border cursor-pointer transition-all ${importStrategy === 'append' ? 'bg-amber-50/80 border-amber-500/80 ring-1 ring-amber-500/50 shadow-xs' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'}`}>
                      <input
                        type="radio"
                        name="importStrategy"
                        value="append"
                        checked={importStrategy === 'append'}
                        onChange={() => setImportStrategy('append')}
                        className="mt-0.5 text-amber-600 accent-amber-600"
                      />
                      <div>
                        <p className="text-xs font-bold text-slate-900">เพิ่มเป็นรายการใหม่</p>
                        <p className="text-[10px] text-slate-500 leading-tight">เพิ่มข้อมูลทุกแถวในไฟล์เป็นรายการใหม่โดยไม่ตรวจสอบข้อมูลซ้ำ</p>
                      </div>
                    </label>
                  </div>
                </div>
              </div>

              {/* Step 4: Upload File or Paste Text */}
              {importTab === 'file' ? (
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-700">
                    แนบไฟล์รายงาน (.xlsx, .xls, .csv, .pdf)
                  </label>

                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-slate-300 hover:border-amber-500 bg-slate-50 hover:bg-amber-50/20 rounded-2xl p-6 text-center cursor-pointer transition-all space-y-2 group"
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.xlsx,.xls,.csv,.tsv,.doc,.docx,.txt,.json,.png,.jpg,.jpeg,.webp,.bmp,*/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />

                    {isParsingFile ? (
                      <div className="flex flex-col items-center justify-center space-y-2 py-3">
                        <Loader2 className="w-8 h-8 text-amber-600 animate-spin" />
                        <p className="text-xs font-bold text-amber-900">กำลังสแกนและอ่านข้อมูลไฟล์...</p>
                      </div>
                    ) : (
                      <>
                        <div className="p-3 bg-amber-500/10 text-amber-800 rounded-2xl w-12 h-12 mx-auto flex items-center justify-center border border-amber-500/20 group-hover:scale-105 transition-transform">
                          <FileUp className="w-6 h-6" />
                        </div>
                        <p className="text-xs font-bold text-slate-800">
                          {uploadedFileName ? (
                            <span className="text-emerald-700">ไฟล์ที่เลือก: {uploadedFileName}</span>
                          ) : (
                            'คลิกเพื่อเลือกไฟล์ หรือลากไฟล์มาวางที่นี่'
                          )}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          รองรับทุกนามสกุลไฟล์: Excel (.xlsx, .csv), PDF (.pdf), Word (.docx), ข้อความ (.txt), รูปภาพ (.png, .jpg)
                        </p>
                      </>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-700">
                      วางข้อความรายงาน (ฟอร์แมต: ทะเบียนรถ, กลุ่มสัญญา, เหตุการณ์, จำนวนครั้ง, เดือน, ปี)
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const sample = `นศ.70-4136, COD-CLEAN/FUEL-SOUTH, ${selectedSubTopic}, 5, 1, 2026\nนศ.70-4329, STO/COD-AVIA-SOUTH, ${selectedSubTopic}, 8, 1, 2026`;
                        setImportText(sample);
                      }}
                      className="text-[11px] text-amber-700 hover:underline cursor-pointer font-bold"
                    >
                      โหลดข้อความตัวอย่าง
                    </button>
                  </div>

                  <textarea
                    rows={4}
                    value={importText}
                    onChange={(e) => setImportText(e.target.value)}
                    placeholder={`นศ.70-4136, 5, 1, 2026\nนศ.70-4329, 8, 1, 2026`}
                    className="w-full bg-white border border-slate-300 rounded-xl p-3 text-xs font-mono text-amber-900 placeholder-slate-400 focus:outline-none focus:border-amber-500"
                  />

                  <button
                    type="button"
                    onClick={handleParseText}
                    className="w-full bg-slate-100 hover:bg-slate-200 text-amber-900 border border-slate-300 font-bold py-2 rounded-xl text-xs transition-colors cursor-pointer flex items-center justify-center space-x-1.5"
                  >
                    <Sparkles className="w-4 h-4 text-amber-700" />
                    <span>วิเคราะห์ข้อมูลจากข้อความ (Parse Text)</span>
                  </button>
                </div>
              )}

              {/* Step 5: Result / Message Banner */}
              {importResultMsg && (
                <div
                  className={`p-3 rounded-xl text-xs font-bold flex items-center space-x-2 ${
                    importResultMsg.type === 'success'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-rose-50 text-rose-800 border border-rose-200'
                  }`}
                >
                  {importResultMsg.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  )}
                  <span>{importResultMsg.text}</span>
                </div>
              )}

              {/* Step 6: Live Preview Table before final import */}
              {previewRecords.length > 0 && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-800 flex items-center space-x-1.5">
                      <FileSpreadsheet className="w-4 h-4 text-amber-700" />
                      <span>รายการที่จะนำเข้าสู่ระบบ ({previewRecords.length} รายการ)</span>
                    </span>
                    <span className="text-[10px] text-slate-500 font-medium">
                      ตรวจสอบความถูกต้องก่อนกดยืนยัน
                    </span>
                  </div>

                  <div className="max-h-48 overflow-y-auto border border-slate-200 rounded-lg bg-white">
                    <table className="w-full text-left text-[11px] text-slate-800">
                      <thead className="bg-slate-100 text-slate-700 uppercase text-[9px] sticky top-0 font-bold border-b border-slate-200">
                        <tr>
                          <th className="py-2 px-3">ทะเบียนรถ</th>
                          <th className="py-2 px-3">พขร.</th>
                          <th className="py-2 px-3">กลุ่มสัญญา</th>
                          <th className="py-2 px-3 text-center">วันที่ / เดือน / ปี</th>
                          <th className="py-2 px-3">หมวด/หัวข้อ</th>
                          <th className="py-2 px-3 text-right">จำนวน</th>
                          <th className="py-2 px-2 text-center w-8">ลบ</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium">
                        {previewRecords.map((rec, idx) => (
                          <tr key={idx} className="hover:bg-slate-50">
                            <td className="py-1.5 px-3 font-mono font-bold text-amber-900">{rec.plate}</td>
                            <td className="py-1.5 px-3 text-slate-700">{rec.driverName}</td>
                            <td className="py-1.5 px-3">{rec.contractGroup}</td>
                            <td className="py-1.5 px-3 text-center font-mono">
                              {rec.eventDate || `${rec.month}/${rec.year}`}
                            </td>
                            <td className="py-1.5 px-3">
                              <span className="text-amber-800 font-bold">{rec.event}</span>
                            </td>
                            <td className="py-1.5 px-3 text-right font-black text-slate-900">{rec.totalAlarm}</td>
                            <td className="py-1.5 px-2 text-center">
                              <button
                                type="button"
                                onClick={() => setPreviewRecords(previewRecords.filter((_, i) => i !== idx))}
                                className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors cursor-pointer"
                                title="ลบรายการนี้ออกจากการนำเข้า"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-200 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setIsImportModalOpen(false);
                  setPreviewRecords([]);
                  setImportResultMsg(null);
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 bg-slate-50 border border-slate-200 transition-colors cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleConfirmImport}
                disabled={previewRecords.length === 0}
                className="px-5 py-2 rounded-xl text-xs font-bold text-slate-950 bg-amber-500 hover:bg-amber-600 disabled:opacity-40 disabled:hover:bg-amber-500 transition-colors cursor-pointer shadow-xs flex items-center space-x-1.5"
              >
                <Check className="w-4 h-4" />
                <span>ยืนยันการนำเข้าข้อมูล ({previewRecords.length} รายการ)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Single Add / Edit Record Modal */}
      {isAddEditModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl p-6 relative">
            <button
              onClick={() => setIsAddEditModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-1 rounded-lg bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-slate-900 mb-4 border-b border-slate-200 pb-3">
              {editingRecord ? 'แก้ไขสถิติ Alarm รายทะเบียน' : 'เพิ่มสถิติ Alarm รายทะเบียนใหม่'}
            </h3>

            <form onSubmit={handleSaveForm} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">ทะเบียนรถ (Plate)</label>
                  <input
                    type="text"
                    required
                    value={formData.plate || ''}
                    onChange={(e) => setFormData({ ...formData, plate: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-amber-500 font-mono font-bold"
                    placeholder="นศ.70-4136"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">พนักงานขับรถ (Driver)</label>
                  <input
                    type="text"
                    value={formData.driverName || ''}
                    onChange={(e) => setFormData({ ...formData, driverName: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-amber-500 font-medium"
                    placeholder="นายสุนทร มีสุข"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">กลุ่มสัญญา / ฟลีท</label>
                  <select
                    value={formData.contractGroup || 'COD-CLEAN/FUEL-SOUTH'}
                    onChange={(e) => setFormData({ ...formData, contractGroup: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-amber-500 font-semibold"
                  >
                    <option value="COD-CLEAN/FUEL-SOUTH">COD-CLEAN/FUEL-SOUTH</option>
                    <option value="STO/COD-AVIA-SOUTH">STO/COD-AVIA-SOUTH</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">หมวดหมู่ Alarm</label>
                  <select
                    value={formData.alarmType || (systemName === 'FATIGUE' ? 'Fatigue' : 'Safety alarm')}
                    onChange={(e) => setFormData({ ...formData, alarmType: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-amber-500 font-semibold"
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
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">ปี (Year)</label>
                  <select
                    value={formData.year || 2026}
                    onChange={(e) => setFormData({ ...formData, year: Number(e.target.value) })}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-amber-500 font-semibold"
                  >
                    <option value={2026}>2026 (๒๕๖๙)</option>
                    <option value={2025}>2025 (๒๕๖๘)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">เดือน (Month)</label>
                  <select
                    value={formData.monthNo || 1}
                    onChange={(e) => setFormData({ ...formData, monthNo: Number(e.target.value) })}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-amber-500 font-semibold"
                  >
                    {MONTH_NAMES.map((m) => (
                      <option key={m.no} value={m.no}>
                        {m.short} ({m.nameTh})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">จำนวนครั้ง (Count)</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={formData.totalAlarm ?? 1}
                    onChange={(e) => setFormData({ ...formData, totalAlarm: Number(e.target.value) })}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-amber-900 focus:outline-none focus:border-amber-500 font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">หัวข้อเหตุการณ์ (Event)</label>
                <input
                  type="text"
                  required
                  value={formData.event || ''}
                  onChange={(e) => setFormData({ ...formData, event: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-amber-500 font-medium"
                  placeholder="ความเร็วเกินกำหนดสิบล้อ, จอดนอกจุดที่กำหนด..."
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">วันที่ / เวลาของเหตุการณ์ (Event Date/Time)</label>
                <input
                  type="text"
                  value={formData.eventDate || ''}
                  onChange={(e) => setFormData({ ...formData, eventDate: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-amber-500 font-mono"
                  placeholder="เช่น 25/07/2026 23:59:56 หรือ 07/08/2026 (เว้นว่างได้)"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsAddEditModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 bg-slate-50 border border-slate-200 cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold text-slate-950 bg-amber-500 hover:bg-amber-600 cursor-pointer shadow-xs"
                >
                  บันทึกข้อมูล
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Single Record Confirmation Modal */}
      {deletingRecordId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-xl max-w-sm w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center space-x-3 text-rose-700">
              <AlertTriangle className="w-6 h-6 shrink-0 text-rose-600" />
              <h3 className="font-bold text-slate-900 text-base">ยืนยันการลบรายการสถิติ</h3>
            </div>
            <p className="text-xs text-slate-600 font-medium">
              คุณต้องการลบรายการสถิตินี้ใช่หรือไม่? การลบข้อมูลจะมีผลกับแดชบอร์ดและสถิติรวมทันที
            </p>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setDeletingRecordId(null)}
                className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded-lg text-xs font-bold transition-colors cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                onClick={confirmDeleteRecord}
                className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer shadow-xs"
              >
                ยืนยันการลบ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Bulk Records Confirmation Modal */}
      {isBulkDeleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center space-x-3 text-rose-700">
              <AlertTriangle className="w-6 h-6 shrink-0 text-rose-600" />
              <h3 className="font-bold text-slate-900 text-base">ยืนยันการลบ {selectedIds.length} รายการ</h3>
            </div>
            <p className="text-xs text-slate-600 font-medium">
              คุณกำลังจะลบสถิติ Alarm จำนวน <strong className="text-rose-700 font-mono text-sm">{selectedIds.length}</strong> รายการที่เลือก การดำเนินการนี้จะไม่สามารถย้อนกลับได้
            </p>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setIsBulkDeleteModalOpen(false)}
                className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded-lg text-xs font-bold transition-colors cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleExecuteBulkDelete}
                className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer shadow-xs"
              >
                ลบทั้งหมดที่เลือก
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clear All Records Confirmation Modal */}
      {isClearAllModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-center space-x-3 text-rose-700">
              <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-lg">
                <AlertTriangle className="w-6 h-6 text-rose-600" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">ล้างข้อมูลสถิติ {systemName} ทั้งหมด?</h3>
                <p className="text-xs text-slate-500 font-medium">ยืนยันการลบข้อมูลสถิติทั้งหมดในระบบ {systemName}</p>
              </div>
            </div>
            <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-200 leading-relaxed font-medium">
              ระบบจะทำการลบข้อมูลสถิติรายคัน/รายทะเบียนทั้งหมดในระบบ <strong className="text-amber-800">{systemName}</strong> ออก การดำเนินการนี้ไม่สามารถย้อนกลับได้ คุณต้องการดำเนินการต่อหรือไม่?
            </p>

            {!isEditMode && (
              <div className="bg-amber-100/95 border border-amber-300 rounded-xl p-3 flex flex-col sm:flex-row items-center justify-between gap-2 text-amber-950">
                <div className="flex items-center space-x-2 text-xs font-semibold">
                  <span>🔒</span>
                  <span>โหมดอ่านอย่างเดียว — ต้องเปิดโหมดแก้ไขก่อนจึงจะล้างข้อมูลได้</span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsEditMode(true)}
                  className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-3 py-1.5 rounded-lg text-xs flex items-center space-x-1 shrink-0 cursor-pointer shadow-xs"
                >
                  <span>✏️</span>
                  <span>เปิดโหมดแก้ไข</span>
                </button>
              </div>
            )}

            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setIsClearAllModalOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded-lg text-xs font-bold cursor-pointer transition-colors"
              >
                ยกเลิก
              </button>
              {!isEditMode ? (
                <button
                  type="button"
                  onClick={() => setIsEditMode(true)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold cursor-pointer transition-colors flex items-center space-x-1.5 shadow-xs"
                >
                  <span>✏️</span>
                  <span>เปิดโหมดแก้ไขก่อนล้างข้อมูล</span>
                </button>
              ) : (
                <button
                  onClick={handleClearAllData}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold cursor-pointer transition-colors flex items-center space-x-1.5 shadow-xs"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>ยืนยันล้างข้อมูลทั้งหมด</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Import Logs Modal */}
      <ImportLogsModal
        isOpen={isImportLogsOpen}
        onClose={() => setIsImportLogsOpen(false)}
        currentSystemName={systemName}
      />

      {/* MODAL: Add / Manage Trips Modal ("จำนวนเที่ยววิ่ง") */}
      {isTripModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl p-6 relative flex flex-col max-h-[90vh]">
            <button
              onClick={() => setIsTripModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-1 rounded-lg bg-slate-100 cursor-pointer z-10"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3 mb-4 border-b border-slate-200 pb-3">
              <div className="p-2.5 bg-cyan-50 border border-cyan-200 rounded-xl text-cyan-700">
                <Truck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  บันทึกสถิติ "จำนวนเที่ยววิ่ง" ประจำเดือน ({systemName})
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  เพิ่มและอัปเดตจำนวนเที่ยววิ่งในแต่ละเดือนของแต่ละสัญญา แต่ละคัน
                </p>
              </div>
            </div>

            {/* Mode Switcher Tabs */}
            <div className="flex bg-slate-100 p-1 rounded-xl mb-4 font-bold text-xs shrink-0">
              <button
                type="button"
                onClick={() => setTripTab('batch')}
                className={`flex-1 py-2 rounded-lg transition-all cursor-pointer flex items-center justify-center space-x-2 ${
                  tripTab === 'batch'
                    ? 'bg-cyan-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Layers className="w-4 h-4" />
                <span>บันทึกแบบกลุ่มแยกตามสัญญา ( Batch )</span>
              </button>
              <button
                type="button"
                onClick={() => setTripTab('single')}
                className={`flex-1 py-2 rounded-lg transition-all cursor-pointer flex items-center justify-center space-x-2 ${
                  tripTab === 'single'
                    ? 'bg-cyan-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Plus className="w-4 h-4" />
                <span>บันทึกเฉพาะคันเดี่ยว ( Single )</span>
              </button>
            </div>

            {tripTab === 'batch' ? (
              <div className="space-y-4 flex-1 overflow-hidden flex flex-col">
                {/* Batch Selectors Bar */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200 shrink-0">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">กลุ่มสัญญา</label>
                    <select
                      value={tripBatchGroup}
                      onChange={(e) => setTripBatchGroup(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-cyan-500 font-semibold"
                    >
                      <option value="COD-CLEAN/FUEL-SOUTH">COD-CLEAN/FUEL-SOUTH</option>
                      <option value="STO/COD-AVIA-SOUTH">STO/COD-AVIA-SOUTH</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">ปี (Year)</label>
                    <select
                      value={tripBatchYear}
                      onChange={(e) => setTripBatchYear(Number(e.target.value))}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-cyan-500 font-semibold"
                    >
                      <option value={2026}>2026 (๒๕๖๙)</option>
                      <option value={2025}>2025 (๒๕๖๘)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">เดือน (Month)</label>
                    <select
                      value={tripBatchMonthNo}
                      onChange={(e) => setTripBatchMonthNo(Number(e.target.value))}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-cyan-500 font-semibold"
                    >
                      {MONTH_NAMES.map((m) => (
                        <option key={m.no} value={m.no}>
                          {m.short} ({m.nameTh})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Batch Quick Fill Bar */}
                <div className="flex items-center justify-between gap-2 shrink-0 bg-cyan-50/50 p-2.5 rounded-xl border border-cyan-200">
                  <div className="flex items-center space-x-2 flex-1">
                    <Search className="w-4 h-4 text-slate-400 shrink-0" />
                    <input
                      type="text"
                      value={tripBatchSearch}
                      onChange={(e) => setTripBatchSearch(e.target.value)}
                      placeholder="ค้นหาตามทะเบียน หรือ พขร..."
                      className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-xs text-slate-900 focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const inputVal = prompt('ป้อนจำนวนเที่ยววิ่งที่ต้องการกำหนดให้ทุกคันในกลุ่มนี้:', '20');
                      if (inputVal !== null && !isNaN(Number(inputVal))) {
                        const count = Math.max(0, Number(inputVal));
                        setBatchTruckRows((prev) => prev.map((r) => ({ ...r, tripCount: count })));
                      }
                    }}
                    className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-xs font-bold cursor-pointer transition-colors shadow-xs shrink-0 flex items-center space-x-1"
                  >
                    <span>⚡ เติมเที่ยววิ่งเท่ากันทุกคัน</span>
                  </button>
                </div>

                {/* Batch Trucks List Table */}
                <div className="flex-1 overflow-y-auto border border-slate-200 rounded-xl bg-white max-h-64">
                  <table className="w-full text-left text-xs text-slate-800">
                    <thead className="bg-slate-100 text-slate-700 uppercase text-[10px] sticky top-0 font-bold border-b border-slate-200">
                      <tr>
                        <th className="py-2.5 px-3">ลำดับ</th>
                        <th className="py-2.5 px-3">ทะเบียนรถ</th>
                        <th className="py-2.5 px-3">พนักงานขับรถ</th>
                        <th className="py-2.5 px-3 text-right">จำนวนเที่ยววิ่ง (เที่ยว)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium">
                      {batchTruckRows
                        .filter(
                          (r) =>
                            !tripBatchSearch ||
                            r.plate.toLowerCase().includes(tripBatchSearch.toLowerCase()) ||
                            r.driverName.toLowerCase().includes(tripBatchSearch.toLowerCase())
                        )
                        .map((row, idx) => (
                          <tr key={row.plate} className="hover:bg-slate-50">
                            <td className="py-2 px-3 text-slate-400 font-mono text-[11px]">{idx + 1}</td>
                            <td className="py-2 px-3 font-mono font-bold text-slate-900 bg-slate-50 rounded px-1.5">
                              {row.plate}
                            </td>
                            <td className="py-2 px-3 text-slate-700">{row.driverName}</td>
                            <td className="py-2 px-3 text-right">
                              <input
                                type="number"
                                min={0}
                                value={row.tripCount}
                                onChange={(e) => {
                                  const val = Number(e.target.value);
                                  setBatchTruckRows((prev) =>
                                    prev.map((r) => (r.plate === row.plate ? { ...r, tripCount: val } : r))
                                  );
                                }}
                                className="w-24 text-right bg-white border border-slate-300 focus:border-cyan-500 rounded-lg px-2 py-1 text-xs font-bold text-cyan-900 focus:outline-none"
                              />
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-200 shrink-0">
                  <span className="text-xs text-slate-500 font-medium">
                    รวม {batchTruckRows.length} คัน ในสัญญา {tripBatchGroup}
                  </span>
                  <div className="flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={() => setIsTripModalOpen(false)}
                      className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 bg-slate-50 border border-slate-200 cursor-pointer"
                    >
                      ยกเลิก
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveBatchTrips}
                      className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-cyan-600 hover:bg-cyan-700 cursor-pointer shadow-xs flex items-center space-x-1.5"
                    >
                      <Check className="w-4 h-4" />
                      <span>บันทึกข้อมูลเที่ยววิ่งกลุ่มสัญญา</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSaveSingleTrip} className="space-y-4 shrink-0">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">กลุ่มสัญญา / ฟลีท</label>
                    <select
                      value={tripSingleForm.contractGroup}
                      onChange={(e) => setTripSingleForm({ ...tripSingleForm, contractGroup: e.target.value })}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-cyan-500 font-semibold"
                    >
                      <option value="COD-CLEAN/FUEL-SOUTH">COD-CLEAN/FUEL-SOUTH</option>
                      <option value="STO/COD-AVIA-SOUTH">STO/COD-AVIA-SOUTH</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">ทะเบียนรถ (Plate)</label>
                    <input
                      type="text"
                      required
                      value={tripSingleForm.plate}
                      onChange={(e) => setTripSingleForm({ ...tripSingleForm, plate: e.target.value })}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-cyan-500 font-mono font-bold"
                      placeholder="นศ.70-4136"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">พนักงานขับรถ (Driver)</label>
                    <input
                      type="text"
                      value={tripSingleForm.driverName}
                      onChange={(e) => setTripSingleForm({ ...tripSingleForm, driverName: e.target.value })}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-cyan-500 font-medium"
                      placeholder="นายสุนทร มีสุข"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">จำนวนเที่ยววิ่ง (Trip Count)</label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={tripSingleForm.tripCount}
                      onChange={(e) => setTripSingleForm({ ...tripSingleForm, tripCount: Number(e.target.value) })}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-cyan-900 focus:outline-none focus:border-cyan-500 font-bold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">ปี (Year)</label>
                    <select
                      value={tripSingleForm.year}
                      onChange={(e) => setTripSingleForm({ ...tripSingleForm, year: Number(e.target.value) })}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-cyan-500 font-semibold"
                    >
                      <option value={2026}>2026 (๒๕๖๙)</option>
                      <option value={2025}>2025 (๒๕๖๘)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">เดือน (Month)</label>
                    <select
                      value={tripSingleForm.monthNo}
                      onChange={(e) => setTripSingleForm({ ...tripSingleForm, monthNo: Number(e.target.value) })}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-cyan-500 font-semibold"
                    >
                      {MONTH_NAMES.map((m) => (
                        <option key={m.no} value={m.no}>
                          {m.short} ({m.nameTh})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => setIsTripModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 bg-slate-50 border border-slate-200 cursor-pointer"
                  >
                    ยกเลิก
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-cyan-600 hover:bg-cyan-700 cursor-pointer shadow-xs flex items-center space-x-1.5"
                  >
                    <Check className="w-4 h-4" />
                    <span>บันทึกข้อมูลเที่ยววิ่ง</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
