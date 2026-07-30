import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  isExcludedAlarmEvent,
  getAlarmTypeForEvent,
  normalizeEventName as normalizeEventNameUtil,
  normalizeContractGroup as normalizeContractGroupUtil,
  getStrictDeduplicationKey,
  normalizeDriverName,
  normalizeVehiclePlate,
  normalizeMonthNameAndNo,
  normalizeYearValue,
  inferMissingDriverNamesPass,
} from '../utils/alarmUtils';
import {
  Search,
  Filter,
  Plus,
  FileSpreadsheet,
  Trash2,
  Edit2,
  CheckCircle2,
  AlertTriangle,
  Info,
  Layers,
  ArrowUpDown,
  Download,
  UploadCloud,
  FileUp,
  Loader2,
  Check,
  AlertCircle,
  FileText,
  X,
  RefreshCw,
  CheckSquare,
  Clock,
  Calendar,
  Sparkles,
  CopyX,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { IvmsAlarmRecord } from '../types';
import { RAW_IVMS_DATA } from '../data/ivmsData';
import { exportToExcel } from '../utils/excelExporter';
import { SHEStorage } from '../utils/storage';

const formatThaiDateTime = (d: Date = new Date()): string => {
  const day = d.getDate();
  const monthsThai = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
  ];
  const month = monthsThai[d.getMonth()];
  const year = d.getFullYear();
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${day} ${month} ${year} เวลา ${hours}:${minutes} น.`;
};

interface IvmsAlarmViewProps {
  ivmsData?: IvmsAlarmRecord[];
  onUpdateIvmsData?: (newList: IvmsAlarmRecord[]) => void;
  onAddRecord?: (newRecord: IvmsAlarmRecord) => void;
  onUpdateRecord?: (updatedRecord: IvmsAlarmRecord) => void;
  onDeleteRecord?: (id: string) => void;
  systemName?: string;
}

export const IvmsAlarmView: React.FC<IvmsAlarmViewProps> = ({
  ivmsData = RAW_IVMS_DATA,
  onUpdateIvmsData,
  onAddRecord,
  onUpdateRecord,
  onDeleteRecord,
  systemName = 'IVMS',
}) => {
  const [dataList, setDataList] = useState<IvmsAlarmRecord[]>(ivmsData);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedYear, setSelectedYear] = useState<string>('ALL');
  const [selectedMonth, setSelectedMonth] = useState<string>('ALL');
  const [selectedContractGroup, setSelectedContractGroup] = useState<string>('ALL');
  const [selectedAlarmType, setSelectedAlarmType] = useState<string>('ALL');

  // Last Updated Timestamp State
  const [lastUpdatedTime, setLastUpdatedTime] = useState<string>('24 กรกฎาคม 2026 เวลา 10:00 น.');
  const [isEditingLastUpdated, setIsEditingLastUpdated] = useState<boolean>(false);
  const [tempLastUpdatedInput, setTempLastUpdatedInput] = useState<string>('');

  // Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<IvmsAlarmRecord | null>(null);
  const [deletingRecordId, setDeletingRecordId] = useState<string | null>(null);

  // Bulk Selection State
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isBulkDeleteModalOpen, setIsBulkDeleteModalOpen] = useState(false);

  // File Upload & Deduplication State
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [rawImportedRecords, setRawImportedRecords] = useState<IvmsAlarmRecord[]>([]);
  const [autoDeduplicate, setAutoDeduplicate] = useState<boolean>(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [importMode, setImportMode] = useState<'append' | 'replace'>('append');
  const [isClearAllModalOpen, setIsClearAllModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);

  const handleClearAllData = () => {
    setDataList([]);
    handleUpdateDataList([]);
    if (systemName === 'FATIGUE') {
      SHEStorage.setFatigueAlarms([]);
    } else {
      SHEStorage.setIvmsAlarms([]);
    }
    setSelectedIds([]);
    setIsClearAllModalOpen(false);
  };

  // Key generator to check duplicate record equivalence (Year, Month, Day, Hour, Minute, Second, Plate, Event)
  const getRecordKey = (r: any) => {
    return getStrictDeduplicationKey(r);
  };

  // Calculate deduplicated list and duplicate count dynamically
  const { finalImportedRecords, duplicateCount } = useMemo(() => {
    if (!rawImportedRecords || rawImportedRecords.length === 0) {
      return { finalImportedRecords: [], duplicateCount: 0 };
    }

    const existingKeys = new Set(dataList.map(getRecordKey));
    const seenBatchKeys = new Set<string>();
    let dupes = 0;
    const result: (IvmsAlarmRecord & { isDuplicate?: boolean })[] = [];

    for (const rec of rawImportedRecords) {
      const key = getRecordKey(rec);
      const isDuplicateInSystem = existingKeys.has(key);
      const isDuplicateInBatch = seenBatchKeys.has(key);

      if (isDuplicateInSystem || isDuplicateInBatch) {
        dupes++;
        if (!autoDeduplicate) {
          result.push({ ...rec, isDuplicate: true });
        }
      } else {
        seenBatchKeys.add(key);
        result.push(rec);
      }
    }

    return { finalImportedRecords: result, duplicateCount: dupes };
  }, [rawImportedRecords, dataList, autoDeduplicate]);

  // Helper to normalize contract group names
  const normalizeContractGroup = (rawGroup?: string, fallbackContext?: string): string => {
    return normalizeContractGroupUtil(rawGroup, fallbackContext);
  };

  // Helper to normalize speed alarm event categories clearly
  const normalizeEventName = (rawEvent?: string): string => {
    return normalizeEventNameUtil(rawEvent);
  };

  // Load saved data from storage
  useEffect(() => {
    const saved = systemName === 'FATIGUE' ? SHEStorage.getFatigueAlarms() : SHEStorage.getIvmsAlarms();
    if (saved && saved.length > 0) {
      const sanitized = saved
        .filter((item) => !isExcludedAlarmEvent(item.event))
        .map((item) => {
          const normEvent = normalizeEventNameUtil(item.event);
          return {
            ...item,
            contractGroup: normalizeContractGroup(item.contractGroup),
            event: normEvent,
            alarmType: getAlarmTypeForEvent(normEvent, systemName),
          };
        });
      setDataList(sanitized);
    } else if (ivmsData && ivmsData.length > 0) {
      setDataList(ivmsData);
    } else {
      setDataList([]);
    }
    const savedLastUpdated = systemName === 'FATIGUE' ? SHEStorage.getFatigueLastUpdated() : SHEStorage.getIvmsLastUpdated();
    if (savedLastUpdated) {
      setLastUpdatedTime(savedLastUpdated);
    }
  }, [systemName, ivmsData]);

  // Update helper
  const handleUpdateDataList = (newList: IvmsAlarmRecord[]) => {
    const sanitized = newList
      .filter((item) => !isExcludedAlarmEvent(item.event))
      .map((item) => {
        const normEvent = normalizeEventNameUtil(item.event);
        return {
          ...item,
          contractGroup: normalizeContractGroup(item.contractGroup),
          event: normEvent,
          alarmType: getAlarmTypeForEvent(normEvent),
        };
      });
    setDataList(sanitized);
    if (systemName === 'FATIGUE') {
      SHEStorage.setFatigueAlarms(sanitized);
    } else {
      SHEStorage.setIvmsAlarms(sanitized);
    }
    if (onUpdateIvmsData) {
      onUpdateIvmsData(sanitized);
    }
  };

  // Form State
  const [formData, setFormData] = useState<Partial<IvmsAlarmRecord>>({
    monthNo: 1,
    month: 'JAN',
    year: 2025,
    contractGroup: 'COD-CLEAN/FUEL-SOUTH',
    alarmType: 'Abnormal alarm',
    event: 'จอดนอกจุดที่กำหนด',
    totalAlarm: 1,
  });

  // Unique list of options for filters
  const contractGroups = ['ALL', 'COD-CLEAN/FUEL-SOUTH', 'STO/COD-AVIA-SOUTH'];
  const alarmTypes = systemName === 'FATIGUE'
    ? ['ALL', 'Fatigue', 'Attention off road', 'Field of view exception']
    : ['ALL', 'Abnormal alarm', 'Checking alarm', 'Safety alarm'];
  const months = ['ALL', 'JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const years = ['ALL', '2025', '2026'];

  // File Upload Parser Function (Supports ALL file extensions: XLSX, XLS, CSV, TSV, PDF, DOC, DOCX, TXT, JSON, PNG, JPG, WEBP, etc.)
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadedFileName(file.name);
    setIsParsing(true);
    setParseError(null);

    const ext = file.name.split('.').pop()?.toLowerCase();

    try {
      if (ext === 'xlsx' || ext === 'xls' || ext === 'csv' || ext === 'tsv') {
        const reader = new FileReader();
        reader.onload = async (evt) => {
          try {
            const bstr = evt.target?.result;
            const workbook = XLSX.read(bstr, { type: 'binary' });
            const allParsedRows: IvmsAlarmRecord[] = [];
            let globalIdx = 0;

            for (const sheetName of workbook.SheetNames) {
              const worksheet = workbook.Sheets[sheetName];
              const jsonRows: any[] = XLSX.utils.sheet_to_json(worksheet);
              if (!jsonRows || jsonRows.length === 0) continue;

              jsonRows.forEach((row) => {
                const rawEv = row['EVENT (เหตุการณ์)'] || row['EVENT'] || row['event'] || row['เหตุการณ์'] || row['รายการ'];
                if (isExcludedAlarmEvent(rawEv)) return;

                const rawEventId = row['Event ID'] || row['EventID'] || row['eventId'] || row['event_id'] || row['ID'] || row['ID เหตุการณ์'] || row['เลขที่ Event ID'] || row['EventId'] || row['ID_EVENT'] || row['Event_ID'] || row['Incident ID'] || row['เลขที่'];
                const cleanEventId = rawEventId !== undefined && rawEventId !== null && String(rawEventId).trim() !== '' && String(rawEventId).trim() !== '-' ? String(rawEventId).trim() : undefined;

                const year = normalizeYearValue(row['YEAR'] || row['year'] || row['ปี'] || row['Year']);
                const monthInfo = normalizeMonthNameAndNo(row['Month'] || row['month'] || row['เดือน'] || row['Month No.'] || row['monthNo']);
                
                const rawDriver = row['Driver'] || row['driverName'] || row['driver'] || row['Driver Name'] || row['พขร.'] || row['พขร'] || row['คนขับ'] || row['ชื่อ-นามสกุล'] || row['ชื่อ พขร.'] || row['ชื่อคนขับ'];
                const rawTitle = row['คำนำหน้า'] || row['Title'] || row['Prefix'];
                const rawFirst = row['ชื่อ'] || row['FirstName'] || row['First Name'];
                const rawLast = row['นามสกุล'] || row['LastName'] || row['Last Name'];
                const driverName = normalizeDriverName(rawDriver, rawTitle, rawFirst, rawLast);

                const rawPlate = row['Plate'] || row['plate'] || row['vehiclePlate'] || row['ทะเบียน'] || row['ทะเบียนรถ'] || row['ป้ายทะเบียน'];
                const plate = normalizeVehiclePlate(rawPlate);

                const rawGroup = row['Contract group'] || row['contractGroup'] || row['กลุ่มสัญญา'] || row['สัญญา'] || row['Contract'] || row['Group'] || sheetName;
                const contractGroup = normalizeContractGroupUtil(String(rawGroup || ''), `${sheetName} ${plate} ${driverName}`);

                const rawEvent = row['EVENT (เหตุการณ์)'] || row['EVENT'] || row['event'] || row['เหตุการณ์'] || row['รายการ'] || 'เหตุการณ์ทั่วไป';
                const event = normalizeEventNameUtil(rawEvent);
                const alarmType = getAlarmTypeForEvent(event, systemName);
                const totalAlarm = Number(
                  row['Total alarm (จำนวนครั้ง)'] || row['Total alarm'] || row['totalAlarm'] || row['จำนวนครั้ง'] || row['Total'] || row['Count'] || 1
                );

                globalIdx++;
                allParsedRows.push({
                  id: `IVMS-IMP-${Date.now()}-${globalIdx}`,
                  eventId: cleanEventId,
                  no: globalIdx,
                  monthNo: monthInfo.monthNo,
                  month: monthInfo.month,
                  year,
                  contractGroup,
                  alarmType,
                  event,
                  totalAlarm,
                  plate: plate !== '-' ? plate : undefined,
                  driverName: driverName !== '-' ? driverName : undefined,
                });
              });
            }

            if (allParsedRows.length === 0) {
              console.warn('XLSX parsed 0 rows, sending to Gemini AI parser...');
              await parseFileWithGemini(file);
              return;
            }

            const fleetList = systemName === 'FATIGUE' ? SHEStorage.getFatigueVehicleFleet() : SHEStorage.getVehicleFleet();
            const inferredExcelRows = inferMissingDriverNamesPass(allParsedRows, fleetList, dataList);
            setRawImportedRecords(inferredExcelRows);
            setIsImportModalOpen(true);
          } catch (excelErr: any) {
            console.warn('Excel direct parse error, attempting Gemini AI parse...', excelErr);
            await parseFileWithGemini(file);
          } finally {
            setIsParsing(false);
          }
        };
        reader.readAsBinaryString(file);
      } else {
        // Send ALL other file formats (.pdf, .doc, .docx, .txt, .json, .png, .jpg, .jpeg, .webp, etc.) to Gemini AI
        await parseFileWithGemini(file);
        setIsParsing(false);
      }
    } catch (err: any) {
      console.error('File Upload Error:', err);
      setParseError(err.message || 'เกิดข้อผิดพลาดในการอ่านไฟล์');
      setIsParsing(false);
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const parseFileWithGemini = async (file: File) => {
    return new Promise<void>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const base64Data = reader.result as string;
          const res = await fetch('/api/parse-document', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              fileData: base64Data,
              fileName: file.name,
              mimeType: file.type || 'application/octet-stream',
              systemName,
            }),
          });

          const responseText = await res.text();
          let data: any = {};
          try {
            data = JSON.parse(responseText);
          } catch (e) {
            if (!res.ok) {
              throw new Error(`ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์อ่านไฟล์ได้ (${res.status}): โปรดตรวจสอบว่าได้ตั้งค่า GEMINI_API_KEY ใน Vercel แล้ว`);
            }
            throw new Error('ตอบกลับจากเซิร์ฟเวอร์อยู่ในรูปแบบที่ไม่ถูกต้อง');
          }

          if (!res.ok || !data.success) {
            throw new Error(data.error || 'ไม่สามารถวิเคราะห์ไฟล์ด้วย Gemini AI ได้');
          }

          const rawRecords = data.records || [];
          const formatted: IvmsAlarmRecord[] = rawRecords
            .filter((r: any) => !isExcludedAlarmEvent(r.event))
            .map((r: any, idx: number) => {
              const rawEvId = r.eventId || r.event_id || r['Event ID'] || r['EventID'] || r['ID'] || r['ID เหตุการณ์'] || r['เลขที่ Event ID'];
              const cleanEventId = rawEvId !== undefined && rawEvId !== null && String(rawEvId).trim() !== '' && !String(rawEvId).startsWith('IVMS-') && String(rawEvId).trim() !== '-' ? String(rawEvId).trim() : undefined;

              const event = normalizeEventNameUtil(r.event || 'รายการจากการสแกนเอกสาร');
              const alarmType = r.alarmType || getAlarmTypeForEvent(event, systemName);
              const driverName = normalizeDriverName(r.driverName, r.title, r.firstName, r.lastName);
              const plate = normalizeVehiclePlate(r.plate || r.vehiclePlate);
              const mInfo = normalizeMonthNameAndNo(r.monthNo || r.month);
              const year = normalizeYearValue(r.year);

              return {
                id: `IVMS-AI-${Date.now()}-${idx}`,
                eventId: cleanEventId,
                no: idx + 1,
                monthNo: mInfo.monthNo,
                month: mInfo.month,
                year,
                contractGroup: normalizeContractGroupUtil(r.contractGroup, `${plate} ${driverName}`),
                alarmType,
                event,
                totalAlarm: Number(r.totalAlarm) || 1,
                plate: plate !== '-' ? plate : undefined,
                driverName: driverName !== '-' ? driverName : undefined,
              };
            });

          if (formatted.length === 0) {
            throw new Error('ไม่พบรายการข้อมูลสถิติ Alarm ในไฟล์ที่แนบ');
          }

          const fleetList = systemName === 'FATIGUE' ? SHEStorage.getFatigueVehicleFleet() : SHEStorage.getVehicleFleet();
          const inferredFormatted = inferMissingDriverNamesPass(formatted, fleetList, dataList);
          setRawImportedRecords(inferredFormatted);
          setIsImportModalOpen(true);
          resolve();
        } catch (err: any) {
          setParseError(err.message || 'เกิดข้อผิดพลาดขณะวิเคราะห์ข้อมูลจากไฟล์');
          reject(err);
        }
      };
      reader.onerror = (e) => reject(e);
      reader.readAsDataURL(file);
    });
  };

  const handleConfirmImport = () => {
    let finalRecords: IvmsAlarmRecord[] = [];
    if (importMode === 'replace') {
      finalRecords = finalImportedRecords.map((r, i) => ({ ...r, no: i + 1 }));
    } else {
      const combined = [...finalImportedRecords, ...dataList];
      finalRecords = combined.map((r, i) => ({ ...r, no: i + 1 }));
    }

    handleUpdateDataList(finalRecords);

    // Update Last Updated Date/Time automatically upon import
    const newTimestamp = formatThaiDateTime(new Date());
    setLastUpdatedTime(newTimestamp);
    if (systemName === 'FATIGUE') {
      SHEStorage.setFatigueLastUpdated(newTimestamp);
    } else {
      SHEStorage.setIvmsLastUpdated(newTimestamp);
    }

    setIsImportModalOpen(false);
    setRawImportedRecords([]);
  };

  // Filtered dataset
  const filteredData = useMemo(() => {
    return dataList.filter((item) => {
      const matchSearch =
        searchTerm === '' ||
        item.event.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.contractGroup.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.alarmType.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.plate && item.plate.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (item.driverName && item.driverName.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchYear = selectedYear === 'ALL' || String(item.year) === selectedYear;
      const matchMonth = selectedMonth === 'ALL' || item.month === selectedMonth;
      const matchContract = selectedContractGroup === 'ALL' || item.contractGroup === selectedContractGroup;
      const matchType = selectedAlarmType === 'ALL' || item.alarmType === selectedAlarmType;

      return matchSearch && matchYear && matchMonth && matchContract && matchType;
    });
  }, [dataList, searchTerm, selectedYear, selectedMonth, selectedContractGroup, selectedAlarmType]);

  // Pagination & Sorting State
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(15);

  const MONTH_ORDER_MAP: Record<string, number> = useMemo(() => ({
    JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6,
    JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12,
  }), []);

  // Sorted dataset: Year DESC -> Month DESC (latest first) -> Total Alarm DESC
  const sortedData = useMemo(() => {
    return [...filteredData].sort((a, b) => {
      const yearA = Number(a.year) || 0;
      const yearB = Number(b.year) || 0;
      if (yearA !== yearB) {
        return yearB - yearA; // Latest year first
      }

      const monthA = Number(a.monthNo) || MONTH_ORDER_MAP[a.month?.toUpperCase()] || 0;
      const monthB = Number(b.monthNo) || MONTH_ORDER_MAP[b.month?.toUpperCase()] || 0;
      if (monthA !== monthB) {
        return monthB - monthA; // Latest month first
      }

      return (b.totalAlarm || 0) - (a.totalAlarm || 0);
    });
  }, [filteredData, MONTH_ORDER_MAP]);

  // Reset to page 1 whenever search or filter criteria change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedYear, selectedMonth, selectedContractGroup, selectedAlarmType]);

  const totalPages = useMemo(() => Math.ceil(sortedData.length / itemsPerPage) || 1, [sortedData.length, itemsPerPage]);

  const paginatedData = useMemo(() => {
    const startIdx = (currentPage - 1) * itemsPerPage;
    return sortedData.slice(startIdx, startIdx + itemsPerPage);
  }, [sortedData, currentPage, itemsPerPage]);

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

  // Statistics
  const totalAlarmsInView = useMemo(() => {
    return filteredData.reduce((sum, item) => sum + (item.totalAlarm || 0), 0);
  }, [filteredData]);

  const type1 = systemName === 'FATIGUE' ? 'Fatigue' : 'Abnormal alarm';
  const type2 = systemName === 'FATIGUE' ? 'Attention off road' : 'Checking alarm';
  const type3 = systemName === 'FATIGUE' ? 'Field of view exception' : 'Safety alarm';

  const abnormalCount = useMemo(() => {
    return filteredData
      .filter((item) => item.alarmType === type1 || (systemName === 'FATIGUE' && item.alarmType === 'Abnormal alarm'))
      .reduce((sum, item) => sum + (item.totalAlarm || 0), 0);
  }, [filteredData, type1, systemName]);

  const checkingCount = useMemo(() => {
    return filteredData
      .filter((item) => item.alarmType === type2 || (systemName === 'FATIGUE' && item.alarmType === 'Checking alarm'))
      .reduce((sum, item) => sum + (item.totalAlarm || 0), 0);
  }, [filteredData, type2, systemName]);

  const safetyCount = useMemo(() => {
    return filteredData
      .filter((item) => item.alarmType === type3 || (systemName === 'FATIGUE' && item.alarmType === 'Safety alarm'))
      .reduce((sum, item) => sum + (item.totalAlarm || 0), 0);
  }, [filteredData, type3, systemName]);

  // Bulk Selection Helpers
  const isAllSelected = useMemo(() => {
    return paginatedData.length > 0 && paginatedData.every((row) => selectedIds.includes(row.id));
  }, [paginatedData, selectedIds]);

  const handleToggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedIds((prev) => prev.filter((id) => !paginatedData.some((row) => row.id === id)));
    } else {
      const pageIds = paginatedData.map((row) => row.id);
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  const handleToggleSelectRow = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const handleExecuteBulkDelete = () => {
    if (selectedIds.length === 0) return;
    const newList = dataList.filter((item) => !selectedIds.includes(item.id));
    handleUpdateDataList(newList);
    setSelectedIds([]);
    setIsBulkDeleteModalOpen(false);
  };

  // Form submit
  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.event || formData.totalAlarm === undefined) return;

    const monthMap: Record<string, number> = {
      JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6,
      JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12,
    };
    const selectedMonthStr = (formData.month || 'JAN').toUpperCase();
    const calculatedMonthNo = monthMap[selectedMonthStr] || 1;

    if (editingRecord) {
      const updatedItem: IvmsAlarmRecord = {
        ...editingRecord,
        ...(formData as IvmsAlarmRecord),
        month: selectedMonthStr,
        monthNo: calculatedMonthNo,
        contractGroup: normalizeContractGroup(formData.contractGroup || editingRecord.contractGroup),
        event: normalizeEventName(formData.event || editingRecord.event),
      };
      const newList = dataList.map((d) => (d.id === editingRecord.id ? updatedItem : d));
      handleUpdateDataList(newList);
      if (onUpdateRecord) onUpdateRecord(updatedItem);
    } else {
      const newItem: IvmsAlarmRecord = {
        id: `IVMS-${Date.now()}`,
        no: dataList.length + 1,
        monthNo: calculatedMonthNo,
        month: selectedMonthStr,
        year: formData.year || 2026,
        contractGroup: normalizeContractGroup(formData.contractGroup || 'COD-CLEAN/FUEL-SOUTH'),
        alarmType: (formData.alarmType as any) || 'Abnormal alarm',
        event: normalizeEventName(formData.event || ''),
        totalAlarm: Number(formData.totalAlarm) || 0,
      };
      const newList = [newItem, ...dataList];
      handleUpdateDataList(newList);
      if (onAddRecord) onAddRecord(newItem);
    }

    setIsAddModalOpen(false);
    setEditingRecord(null);
  };

  const confirmDeleteRecord = () => {
    if (deletingRecordId) {
      const newList = dataList.filter((d) => d.id !== deletingRecordId);
      handleUpdateDataList(newList);
      if (onDeleteRecord) onDeleteRecord(deletingRecordId);
      setDeletingRecordId(null);
    }
  };

  const handleExportExcel = () => {
    const exportData = filteredData.map((d) => ({
      'ลำดับ (No.)': d.no,
      'Month No.': d.monthNo,
      'Month': d.month,
      'YEAR': d.year,
      'Contract group': d.contractGroup,
      'ALARM TYPE': d.alarmType,
      'EVENT (เหตุการณ์)': d.event,
      'Total alarm (จำนวนครั้ง)': d.totalAlarm,
    }));
    exportToExcel(exportData, `IVMS_Alarm_Report_${new Date().toISOString().split('T')[0]}`);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Hidden File Input (Accepts ALL extensions) */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUpload}
        accept=".pdf,.xlsx,.xls,.csv,.tsv,.doc,.docx,.txt,.json,.png,.jpg,.jpeg,.webp,.bmp,*/*"
        className="hidden"
      />

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-sky-950 border border-slate-800 rounded-xl p-5 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center">
            <Layers className="w-6 h-6 text-sky-400 mr-2.5 shrink-0" />
            บันทึกสถิติการเกิด Alarm ระบบ {systemName} ({systemName} Alarm Raw Data & Logs)
          </h1>
          <p className="text-xs text-slate-300 font-medium mt-1.5">
            ข้อมูลจากระบบติดตามพฤติกรรมการขับขี่ {systemName} (COD-CLEAN/FUEL-SOUTH + STO-COD/AVIA-SOUTH) ประจำปี 2025 - 2026
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* File Upload Button */}
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isParsing}
            className="inline-flex items-center space-x-1.5 px-3 py-2 bg-indigo-950/80 text-indigo-200 border border-indigo-700/80 rounded-lg hover:bg-indigo-900 text-xs font-bold cursor-pointer transition-all disabled:opacity-50 shadow-sm"
            title="แนบไฟล์ PDF หรือ Excel เพื่อให้ระบบอ่านข้อมูลสถิติโดยอัตโนมัติ"
          >
            {isParsing ? (
              <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
            ) : (
              <UploadCloud className="w-4 h-4 text-indigo-400" />
            )}
            <span>
              {isParsing
                ? 'กำลังวิเคราะห์ไฟล์...'
                : systemName === 'FATIGUE'
                ? 'แนบไฟล์ PDF/Excel Fatigue event นำเข้าข้อมูล'
                : 'แนบไฟล์ PDF/Excel Truck summary นำเข้าข้อมูล'}
            </span>
          </button>

          <button
            onClick={handleExportExcel}
            className="inline-flex items-center space-x-1.5 px-3 py-2 bg-emerald-950/80 text-emerald-200 border border-emerald-700/80 rounded-lg hover:bg-emerald-900 text-xs font-bold cursor-pointer transition-all shadow-sm"
          >
              <Download className="w-4 h-4" />
              <span>ส่งออก Excel</span>
            </button>
          {isEditMode && (
            <button
              onClick={() => setIsClearAllModalOpen(true)}
              className="inline-flex items-center space-x-1.5 px-3 py-2 bg-rose-50 text-rose-700 border border-rose-200 rounded-lg hover:bg-rose-100 text-xs font-bold cursor-pointer transition-all shadow-sm animate-fade-in"
              title="ล้างข้อมูลสถิติ IVMS เก่าทั้งหมดที่เคยนำเข้าระบบ"
            >
              <Trash2 className="w-4 h-4 text-rose-600" />
              <span>ล้างข้อมูลเก่าทั้งหมด</span>
            </button>
          )}
            <button
              onClick={() => {
                setEditingRecord(null);
                setFormData({
                  monthNo: 1,
                  month: 'JAN',
                  year: 2025,
                  contractGroup: 'COD-CLEAN/FUEL-SOUTH',
                  alarmType: 'Abnormal alarm',
                  event: '',
                  totalAlarm: 1,
                });
                setIsAddModalOpen(true);
              }}
              className="inline-flex items-center space-x-1.5 px-3 py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700 text-xs font-bold cursor-pointer transition-all shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>+ บันทึก Alarm ใหม่</span>
            </button>
          </div>
        </div>

        {/* Clear Data Mode Notification Banner */}
        <div
          className={`p-3 rounded-xl border flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs transition-all ${
            isEditMode
              ? 'bg-rose-50 border-rose-200 text-rose-900'
              : 'bg-amber-100/95 border-amber-300 text-amber-950'
          }`}
        >
          <div className="flex items-center space-x-2.5 text-xs md:text-sm font-semibold">
            <span className="text-base">{isEditMode ? '🔓' : '🔒'}</span>
            <span>
              {isEditMode
                ? 'โหมดล้างข้อมูลเปิดอยู่ — คุณสามารถกดปุ่ม "ล้างข้อมูลเก่าทั้งหมด" เพื่อลบข้อมูลสถิติได้แล้ว'
                : 'โหมดอ่านอย่างเดียว — กดปุ่มขวาเพื่อเปิดโหมดล้างข้อมูลทั้งหมด (กันเปลี่ยนแปลงและลบข้อมูลพลาด)'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsEditMode(!isEditMode)}
            className={`px-3.5 py-1.5 rounded-lg text-xs md:text-sm font-bold flex items-center space-x-1.5 transition-all shadow-xs cursor-pointer whitespace-nowrap ${
              isEditMode
                ? 'bg-slate-700 hover:bg-slate-800 text-white'
                : 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-900/20'
            }`}
          >
            <span>{isEditMode ? '🔒 ปิดโหมดล้างข้อมูล' : '🗑️ เปิดโหมดล้างข้อมูลทั้งหมด'}</span>
          </button>
        </div>

        {/* Data Up-To-Date Status Indicator */}
        <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center space-x-2 text-sky-900 bg-sky-50 border border-sky-200 px-3.5 py-2 rounded-xl shadow-sm">
            <Clock className="w-4 h-4 text-sky-600 shrink-0 animate-pulse" />
            <span>
              <strong className="text-slate-900 font-bold">ข้อมูลล่าสุดในระบบอัปเดตถึงวันที่/เวลา:</strong>{' '}
              <span className="text-sky-700 font-bold font-mono text-xs">{lastUpdatedTime}</span>
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => {
                const nowStr = formatThaiDateTime(new Date());
                setLastUpdatedTime(nowStr);
                SHEStorage.setIvmsLastUpdated(nowStr);
              }}
              className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-[11px] font-bold transition-colors cursor-pointer flex items-center space-x-1 border border-slate-300"
              title="ตั้งเวลาอัปเดตข้อมูลให้เป็นวันเวลาปัจจุบัน"
            >
              <RefreshCw className="w-3 h-3 text-sky-600" />
              <span>อัปเดตเป็นเวลาปัจจุบัน</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setTempLastUpdatedInput(lastUpdatedTime);
                setIsEditingLastUpdated(true);
              }}
              className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-[11px] font-bold transition-colors cursor-pointer flex items-center space-x-1 border border-slate-300"
              title="ระบุวัน/เวลาอัปเดตข้อมูลด้วยตนเอง"
            >
              <Edit2 className="w-3 h-3 text-amber-600" />
              <span>ระบุวัน/เวลาเอง</span>
            </button>
          </div>
        </div>

      {/* Parsing error notification */}
      {parseError && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-rose-800 text-xs flex items-center justify-between font-medium">
          <div className="flex items-center space-x-2">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            <span>{parseError}</span>
          </div>
          <button
            onClick={() => setParseError(null)}
            className="text-rose-600 hover:text-rose-800 p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* KPI Cards summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* All Alarms - Blue tone */}
        <div className="bg-gradient-to-br from-sky-50 via-sky-100/60 to-blue-50 border border-sky-300 rounded-xl p-4 flex items-center justify-between shadow-sm hover:shadow transition-shadow">
          <div>
            <p className="text-xs text-sky-950 font-bold">อลาร์มทั้งหมด (Filtered)</p>
            <h2 className="text-2xl font-black text-sky-900 mt-1 font-mono">{totalAlarmsInView.toLocaleString()}</h2>
            <p className="text-[10px] text-sky-800 font-bold mt-0.5">จาก {filteredData.length} รายการบันทึก</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-sky-600 text-white border border-sky-700 flex items-center justify-center shadow-xs">
            <Layers className="w-5 h-5" />
          </div>
        </div>

        {/* Abnormal Alarm / Fatigue - Red tone */}
        <div className="bg-gradient-to-br from-rose-50 via-rose-100/60 to-red-50 border border-rose-300 rounded-xl p-4 flex items-center justify-between shadow-sm hover:shadow transition-shadow">
          <div>
            <p className="text-xs text-rose-950 font-bold">
              {systemName === 'FATIGUE' ? 'Fatigue (อาการง่วงนอน/เหนื่อยล้า)' : 'Abnormal Alarm (ผิดปกติ)'}
            </p>
            <h2 className="text-2xl font-black text-rose-700 mt-1 font-mono">{abnormalCount.toLocaleString()}</h2>
            <p className="text-[10px] text-rose-800 font-bold mt-0.5">
              {totalAlarmsInView > 0 ? Math.round((abnormalCount / totalAlarmsInView) * 100) : 0}% ของทั้งหมด
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-rose-600 text-white border border-rose-700 flex items-center justify-center shadow-xs">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        {/* Checking Alarm / Attention off road - Amber/Yellow tone */}
        <div className="bg-gradient-to-br from-amber-50 via-amber-100/60 to-yellow-50 border border-amber-300 rounded-xl p-4 flex items-center justify-between shadow-sm hover:shadow transition-shadow">
          <div>
            <p className="text-xs text-amber-950 font-bold">
              {systemName === 'FATIGUE' ? 'Attention off road (เสียสมาธิ/ไม่มองทาง)' : 'Checking Alarm (ตรวจเช็คระบบ)'}
            </p>
            <h2 className="text-2xl font-black text-amber-700 mt-1 font-mono">{checkingCount.toLocaleString()}</h2>
            <p className="text-[10px] text-amber-800 font-bold mt-0.5">
              {totalAlarmsInView > 0 ? Math.round((checkingCount / totalAlarmsInView) * 100) : 0}% ของทั้งหมด
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-amber-500 text-white border border-amber-600 flex items-center justify-center shadow-xs">
            <Info className="w-5 h-5" />
          </div>
        </div>

        {/* Safety Alarm / Field of view exception - Emerald/Green tone */}
        <div className="bg-gradient-to-br from-emerald-50 via-emerald-100/60 to-green-50 border border-emerald-300 rounded-xl p-4 flex items-center justify-between shadow-sm hover:shadow transition-shadow">
          <div>
            <p className="text-xs text-emerald-950 font-bold">
              {systemName === 'FATIGUE' ? 'Field of view exception (กล้องเบี่ยงเบน/บดบัง)' : 'Safety Alarm (พฤติกรรมขับขี่)'}
            </p>
            <h2 className="text-2xl font-black text-emerald-700 mt-1 font-mono">{safetyCount.toLocaleString()}</h2>
            <p className="text-[10px] text-emerald-800 font-bold mt-0.5">
              {totalAlarmsInView > 0 ? Math.round((safetyCount / totalAlarmsInView) * 100) : 0}% ของทั้งหมด
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-600 text-white border border-emerald-700 flex items-center justify-center shadow-xs">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter Controls Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3 shadow-sm">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="ค้นหาชื่อเหตุการณ์ (EVENT), กลุ่มสัญญา..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-900 font-medium placeholder-slate-400 focus:outline-none focus:border-sky-600 focus:ring-1 focus:ring-sky-600 shadow-sm"
            />
          </div>

          {/* Quick Select Filters */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {/* Year */}
            <div className="flex items-center space-x-1">
              <span className="text-slate-700 font-bold text-[11px]">ปี:</span>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-xs text-slate-900 font-bold focus:outline-none focus:border-sky-600 cursor-pointer shadow-sm"
              >
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y === 'ALL' ? 'ทุกปี' : y}
                  </option>
                ))}
              </select>
            </div>

            {/* Month */}
            <div className="flex items-center space-x-1">
              <span className="text-slate-700 font-bold text-[11px]">เดือน:</span>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-xs text-slate-900 font-bold focus:outline-none focus:border-sky-600 cursor-pointer shadow-sm"
              >
                {months.map((m) => (
                  <option key={m} value={m}>
                    {m === 'ALL' ? 'ทุกเดือน' : m}
                  </option>
                ))}
              </select>
            </div>

            {/* Contract Group */}
            <div className="flex items-center space-x-1">
              <span className="text-slate-700 font-bold text-[11px]">กลุ่มสัญญา:</span>
              <select
                value={selectedContractGroup}
                onChange={(e) => setSelectedContractGroup(e.target.value)}
                className="bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-xs text-slate-900 font-bold focus:outline-none focus:border-sky-600 cursor-pointer shadow-sm"
              >
                {contractGroups.map((cg) => (
                  <option key={cg} value={cg}>
                    {cg === 'ALL' ? 'ทุกกลุ่มสัญญา' : cg}
                  </option>
                ))}
              </select>
            </div>

            {/* Alarm Type */}
            <div className="flex items-center space-x-1">
              <span className="text-slate-700 font-bold text-[11px]">ประเภท Alarm:</span>
              <select
                value={selectedAlarmType}
                onChange={(e) => setSelectedAlarmType(e.target.value)}
                className="bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-xs text-slate-900 font-bold focus:outline-none focus:border-sky-600 cursor-pointer shadow-sm"
              >
                {alarmTypes.map((at) => (
                  <option key={at} value={at}>
                    {at === 'ALL' ? 'ทุกประเภท' : at}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Bulk Action Banner */}
      {selectedIds.length > 0 && (
        <div className="bg-rose-50 border border-rose-300 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 shadow-sm text-xs animate-fadeIn">
          <div className="flex items-center space-x-3 text-rose-900">
            <div className="p-1.5 bg-rose-100 rounded-lg text-rose-700 border border-rose-200">
              <CheckSquare className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-rose-900 bg-rose-100 px-2.5 py-1 rounded border border-rose-300 font-mono text-xs">
                เลือกอยู่ {selectedIds.length.toLocaleString()} รายการ
              </span>
              <span className="text-slate-700 ml-2.5 text-xs font-semibold">
                (จากสถิติ IVMS Alarm ทั้งหมดที่แสดงอยู่ {filteredData.length.toLocaleString()} รายการ)
              </span>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setSelectedIds([])}
              className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 rounded-lg font-bold cursor-pointer transition-colors shadow-sm"
            >
              ยกเลิกการเลือก
            </button>
            <button
              onClick={() => setIsBulkDeleteModalOpen(true)}
              className="px-4 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold cursor-pointer transition-colors flex items-center space-x-1.5 shadow-sm"
            >
              <Trash2 className="w-4 h-4" />
              <span>ลบรายการที่เลือก ({selectedIds.length})</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Data Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left text-slate-800">
            <thead className="bg-slate-100 text-slate-900 uppercase text-[11px] font-bold border-b border-slate-300 tracking-wider">
              <tr>
                <th className="py-3 px-3 text-center w-10">
                  <input
                    type="checkbox"
                    checked={isAllSelected}
                    onChange={handleToggleSelectAll}
                    className="w-4 h-4 rounded border-slate-300 bg-white text-sky-600 focus:ring-sky-500 cursor-pointer"
                    title="เลือก/ยกเลิกเลือกทั้งหมด"
                  />
                </th>
                <th className="py-3 px-3 text-center w-12">ลำดับ</th>
                <th className="py-3 px-3">เดือน/ปี</th>
                <th className="py-3 px-3">ทะเบียน</th>
                <th className="py-3 px-3">กลุ่มสัญญา (CONTRACT GROUP)</th>
                <th className="py-3 px-3">ประเภท ALARM</th>
                <th className="py-3 px-3">เหตุการณ์ (EVENT)</th>
                <th className="py-3 px-3 text-right">จำนวนครั้ง (TOTAL ALARM)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-medium">
              {paginatedData.length > 0 ? (
                paginatedData.map((row, idx) => {
                  const isSelected = selectedIds.includes(row.id);
                  const absoluteIndex = (currentPage - 1) * itemsPerPage + idx + 1;
                  let badgeBg = 'bg-slate-100 text-slate-800 border-slate-300';
                  if (row.alarmType === 'Abnormal alarm' || row.alarmType === 'Fatigue') {
                    badgeBg = 'bg-rose-100 text-rose-800 border-rose-300';
                  } else if (row.alarmType === 'Checking alarm' || row.alarmType === 'Attention off road') {
                    badgeBg = 'bg-amber-100 text-amber-800 border-amber-300';
                  } else if (row.alarmType === 'Safety alarm' || row.alarmType === 'Field of view exception') {
                    badgeBg = 'bg-emerald-100 text-emerald-800 border-emerald-300';
                  }

                  return (
                    <tr
                      key={row.id}
                      className={`transition-colors ${
                        isSelected ? 'bg-sky-50/80' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-2.5 px-3 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelectRow(row.id)}
                          className="w-4 h-4 rounded border-slate-300 bg-white text-sky-600 focus:ring-sky-500 cursor-pointer"
                        />
                      </td>
                      <td className="py-2.5 px-3 text-center text-slate-500 font-mono font-medium">{absoluteIndex}</td>
                      <td className="py-2.5 px-3 font-bold text-slate-900 whitespace-nowrap">
                        {row.month} {row.year} <span className="text-[10px] text-slate-500 font-semibold">(M{row.monthNo})</span>
                      </td>
                      <td className="py-2.5 px-3 font-bold text-slate-900">
                        {row.plate ? (
                          <span className="px-2 py-0.5 rounded bg-sky-50 border border-sky-200 font-mono text-[11px] text-sky-900 font-bold whitespace-nowrap">
                            {row.plate}
                          </span>
                        ) : (
                          <span className="text-slate-400 font-mono text-[11px] font-semibold">-</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-slate-900 font-bold">
                        <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-300 font-mono text-[11px] text-slate-900 font-bold">
                          {row.contractGroup}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${badgeBg}`}>
                          {row.alarmType}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-slate-900 font-bold">{row.event}</td>
                      <td className="py-2.5 px-3 text-right font-black text-slate-900 font-mono text-sm">
                        {row.totalAlarm > 0 ? row.totalAlarm.toLocaleString() : '-'}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500 font-medium">
                    ไม่พบข้อมูลรายการ Alarm ที่ตรงกับเงื่อนไขการค้นหา
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination Bar */}
      {sortedData.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 text-xs shadow-sm text-slate-800">
          <div className="flex flex-wrap items-center gap-3 text-slate-600 font-medium">
            <div>
              แสดง <span className="font-bold text-slate-900">{(currentPage - 1) * itemsPerPage + 1}</span> -{' '}
              <span className="font-bold text-slate-900">{Math.min(currentPage * itemsPerPage, sortedData.length)}</span> จากทั้งหมด{' '}
              <span className="font-bold text-sky-700">{sortedData.length.toLocaleString()}</span> รายการ
            </div>
            <div className="flex items-center space-x-1.5 border-l border-slate-200 pl-3">
              <span className="text-[11px] text-slate-600 font-semibold">แสดงหน้าละ:</span>
              <select
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="bg-white border border-slate-300 rounded-lg px-2 py-1 text-xs text-slate-900 font-bold focus:outline-none focus:border-sky-600 cursor-pointer shadow-sm"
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
              className="p-2 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:hover:bg-white text-slate-800 rounded-lg font-bold cursor-pointer transition-colors border border-slate-300 shadow-sm"
              title="หน้าแรกสุด"
            >
              <ChevronsLeft className="w-4 h-4" />
            </button>

            <button
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="px-3 py-2 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:hover:bg-white text-slate-800 rounded-lg font-bold cursor-pointer transition-colors border border-slate-300 shadow-sm flex items-center space-x-1"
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
                        ? 'bg-sky-600 text-white shadow-sm border border-sky-600 font-bold'
                        : 'bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 font-bold'
                    }`}
                  >
                    {p}
                  </button>
                ) : (
                  <span key={i} className="px-1 text-slate-400 font-mono">
                    ...
                  </span>
                )
              )}
            </div>

            <button
              onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-2 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:hover:bg-white text-slate-800 rounded-lg font-bold cursor-pointer transition-colors border border-slate-300 shadow-sm flex items-center space-x-1"
              title="หน้าถัดไป"
            >
              <span className="hidden sm:inline text-xs">ถัดไป</span>
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => setCurrentPage(totalPages)}
              disabled={currentPage === totalPages}
              className="p-2 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:hover:bg-white text-slate-800 rounded-lg font-bold cursor-pointer transition-colors border border-slate-300 shadow-sm"
              title="หน้าท้ายสุด"
            >
              <ChevronsRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Modal Add/Edit */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 shadow-2xl space-y-4 text-slate-900">
            <h2 className="text-base font-bold text-slate-900 flex items-center">
              <Plus className="w-5 h-5 text-sky-600 mr-2" />
              {editingRecord ? 'แก้ไขรายการ IVMS Alarm' : 'เพิ่มรายการ IVMS Alarm ใหม่'}
            </h2>

            <form onSubmit={handleSaveForm} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">เดือน (Month)</label>
                  <select
                    value={formData.month}
                    onChange={(e) => setFormData({ ...formData, month: e.target.value })}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-900 font-semibold focus:outline-none focus:border-sky-600 shadow-sm"
                  >
                    {['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'].map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">ปี (Year)</label>
                  <select
                    value={formData.year}
                    onChange={(e) => setFormData({ ...formData, year: Number(e.target.value) })}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-900 font-semibold focus:outline-none focus:border-sky-600 shadow-sm"
                  >
                    <option value={2025}>2025</option>
                    <option value={2026}>2026</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">กลุ่มสัญญา (Contract Group)</label>
                <select
                  value={formData.contractGroup}
                  onChange={(e) => setFormData({ ...formData, contractGroup: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-900 font-semibold focus:outline-none focus:border-sky-600 shadow-sm"
                >
                  <option value="COD-CLEAN/FUEL-SOUTH">COD-CLEAN/FUEL-SOUTH</option>
                  <option value="STO/COD-AVIA-SOUTH">STO/COD-AVIA-SOUTH</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">ประเภท Alarm</label>
                <select
                  value={formData.alarmType}
                  onChange={(e) => setFormData({ ...formData, alarmType: e.target.value as any })}
                  className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-900 font-semibold focus:outline-none focus:border-sky-600 shadow-sm"
                >
                  {systemName === 'FATIGUE' ? (
                    <>
                      <option value="Fatigue">Fatigue (อาการง่วงนอน/เหนื่อยล้า)</option>
                      <option value="Attention off road">Attention off road (เสียสมาธิ/ไม่มองทาง)</option>
                      <option value="Field of view exception">Field of view exception (กล้องเบี่ยงเบน/บดบัง)</option>
                    </>
                  ) : (
                    <>
                      <option value="Abnormal alarm">Abnormal alarm (ผิดปกติ)</option>
                      <option value="Checking alarm">Checking alarm (ตรวจเช็คระบบ)</option>
                      <option value="Safety alarm">Safety alarm (พฤติกรรมขับขี่)</option>
                    </>
                  )}
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">เหตุการณ์ (EVENT)</label>
                <input
                  type="text"
                  required
                  placeholder={
                    systemName === 'FATIGUE'
                      ? 'เช่น Fatigue - microsleep, Attention off road - cell phone use...'
                      : 'เช่น ความเร็วเกินกำหนดกึ่งพ่วง, จอดนอกจุดที่กำหนด...'
                  }
                  value={formData.event || ''}
                  onChange={(e) => setFormData({ ...formData, event: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-900 font-semibold focus:outline-none focus:border-sky-600 shadow-sm"
                />
                <div className="mt-2 space-y-1">
                  <p className="text-[11px] text-slate-600 font-bold">
                    {systemName === 'FATIGUE' ? '⚡ เลือกด่วนเหตุการณ์ FATIGUE:' : '⚡ เลือกด่วนหมวดหมู่ความเร็วเกินกำหนด:'}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {systemName === 'FATIGUE' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, event: 'Fatigue - microsleep', alarmType: 'Fatigue' })}
                          className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-800 text-[11px] font-bold rounded-lg cursor-pointer transition-colors"
                        >
                          + Fatigue - microsleep
                        </button>
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, event: 'Fatigue - drowsiness', alarmType: 'Fatigue' })}
                          className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-800 text-[11px] font-bold rounded-lg cursor-pointer transition-colors"
                        >
                          + Fatigue - drowsiness
                        </button>
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, event: 'Attention off road - cell phone use', alarmType: 'Attention off road' })}
                          className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-800 text-[11px] font-bold rounded-lg cursor-pointer transition-colors"
                        >
                          + Attention off road - cell phone use
                        </button>
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, event: 'Attention off road - distracted driving', alarmType: 'Attention off road' })}
                          className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-800 text-[11px] font-bold rounded-lg cursor-pointer transition-colors"
                        >
                          + Attention off road - distracted driving
                        </button>
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, event: 'Field of view exception - camera misaligned', alarmType: 'Field of view exception' })}
                          className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800 text-[11px] font-bold rounded-lg cursor-pointer transition-colors"
                        >
                          + Camera misaligned
                        </button>
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, event: 'Field of view exception - fatigue ไม่พร้อมใช้งาน', alarmType: 'Field of view exception' })}
                          className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800 text-[11px] font-bold rounded-lg cursor-pointer transition-colors"
                        >
                          + Fatigue ไม่พร้อมใช้งาน
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setFormData({
                              ...formData,
                              event: 'ความเร็วเกินกำหนดกึ่งพ่วง',
                              alarmType: 'Safety alarm',
                            })
                          }
                          className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800 text-[11px] font-bold rounded-lg cursor-pointer transition-colors"
                        >
                          + ความเร็วเกินกำหนดกึ่งพ่วง
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setFormData({
                              ...formData,
                              event: 'ความเร็วเกินกำหนดสิบล้อ',
                              alarmType: 'Safety alarm',
                            })
                          }
                          className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800 text-[11px] font-bold rounded-lg cursor-pointer transition-colors"
                        >
                          + ความเร็วเกินกำหนดสิบล้อ
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setFormData({
                              ...formData,
                              event: 'ความเร็วเกินกำหนดในพื้นที่ควบคุม',
                              alarmType: 'Safety alarm',
                            })
                          }
                          className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800 text-[11px] font-bold rounded-lg cursor-pointer transition-colors"
                        >
                          + ความเร็วเกินกำหนดในพื้นที่ควบคุม
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setFormData({
                              ...formData,
                              event: 'มีการกดปุ่มฉุกเฉิน',
                              alarmType: 'Safety alarm',
                            })
                          }
                          className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-800 text-[11px] font-bold rounded-lg cursor-pointer transition-colors"
                        >
                          + มีการกดปุ่มฉุกเฉิน
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">จำนวนครั้ง (Total Alarm)</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={formData.totalAlarm !== undefined ? formData.totalAlarm : 0}
                  onChange={(e) => setFormData({ ...formData, totalAlarm: Number(e.target.value) })}
                  className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-900 font-mono font-bold focus:outline-none focus:border-sky-600 shadow-sm"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-800 rounded-lg hover:bg-slate-200 cursor-pointer text-xs font-bold border border-slate-300"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700 cursor-pointer font-bold text-xs shadow-sm"
                >
                  บันทึกข้อมูล
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingRecordId && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-sm w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center space-x-3 text-rose-700">
              <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-lg">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">ยืนยันการลบข้อมูล</h3>
                <p className="text-xs text-slate-600 mt-0.5 font-medium">ต้องการลบรายการ IVMS Alarm นี้ใช่หรือไม่?</p>
              </div>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800">
              {(() => {
                const item = dataList.find((d) => d.id === deletingRecordId);
                if (!item) return 'ไม่พบข้อมูล';
                return (
                  <div>
                    <p className="font-bold text-slate-900">{item.event}</p>
                    <p className="text-slate-600 mt-1 font-medium">
                      {item.month} {item.year} • {item.contractGroup} • {item.totalAlarm.toLocaleString()} ครั้ง
                    </p>
                  </div>
                );
              })()}
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletingRecordId(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 rounded-lg text-xs font-bold cursor-pointer transition-colors"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={confirmDeleteRecord}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold cursor-pointer transition-colors shadow-sm flex items-center space-x-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>ลบข้อมูล</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Delete Confirmation Modal */}
      {isBulkDeleteModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center space-x-3 text-rose-700">
              <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-lg">
                <Trash2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">ยืนยันการลบหลายรายการ</h3>
                <p className="text-xs text-slate-600 mt-0.5 font-medium">
                  คุณกำลังจะลบรายการ IVMS Alarm ทั้งหมด{' '}
                  <span className="text-rose-700 font-bold font-mono text-sm">{selectedIds.length}</span> รายการ
                </p>
              </div>
            </div>

            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs space-y-2">
              <div className="text-amber-800 font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                <span>คำเตือน: การลบข้อมูลกลุ่มนี้จะไม่สามารถกู้คืนได้</span>
              </div>
              <p className="text-slate-700 leading-relaxed font-medium">
                ข้อมูลบันทึก Alarm จำนวน {selectedIds.length} รายการที่เลือกไว้จะถูกลบออกจากระบบ และปรับปรุงสถิติแดชบอร์ดโดยอัตโนมัติ
              </p>
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setIsBulkDeleteModalOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 rounded-lg text-xs font-bold cursor-pointer transition-colors"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleExecuteBulkDelete}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold cursor-pointer transition-colors shadow-sm flex items-center space-x-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>ยืนยันลบ {selectedIds.length} รายการ</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Last Updated Timestamp Modal */}
      {isEditingLastUpdated && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center space-x-2 text-sky-700">
                <Clock className="w-5 h-5" />
                <h3 className="text-base font-bold text-slate-900">ระบุวัน/เวลาล่าสุดของข้อมูลในระบบ</h3>
              </div>
              <button
                onClick={() => setIsEditingLastUpdated(false)}
                className="text-slate-500 hover:text-slate-800 p-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <label className="block text-xs text-slate-700 font-bold">
                ระบุวันที่และเวลาที่ข้อมูลอัปเดตล่าสุด (เช่น 24 กรกฎาคม 2026 เวลา 15:30 น.)
              </label>
              <input
                type="text"
                value={tempLastUpdatedInput}
                onChange={(e) => setTempLastUpdatedInput(e.target.value)}
                placeholder="เช่น 24 กรกฎาคม 2026 เวลา 15:30 น."
                className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-xs text-slate-900 focus:outline-none focus:border-sky-600 font-mono font-bold shadow-sm"
              />

              <div className="flex flex-wrap gap-1.5 pt-1">
                <p className="w-full text-[11px] text-slate-700 font-bold">⚡ ปุ่มทางลัดเลือกตั้งเวลา:</p>
                <button
                  type="button"
                  onClick={() => setTempLastUpdatedInput(formatThaiDateTime(new Date()))}
                  className="px-2.5 py-1 bg-sky-50 hover:bg-sky-100 border border-sky-300 text-sky-800 text-[11px] font-bold rounded-lg cursor-pointer transition-colors"
                >
                  วันเวลาปัจจุบัน
                </button>
                <button
                  type="button"
                  onClick={() => setTempLastUpdatedInput('31 ธันวาคม 2025 เวลา 23:59 น.')}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 text-[11px] font-bold rounded-lg cursor-pointer transition-colors"
                >
                  สิ้นปี 2025
                </button>
                <button
                  type="button"
                  onClick={() => setTempLastUpdatedInput('31 มกราคม 2026 เวลา 23:59 น.')}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 text-[11px] font-bold rounded-lg cursor-pointer transition-colors"
                >
                  สิ้นเดือน JAN 2026
                </button>
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setIsEditingLastUpdated(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 rounded-lg text-xs font-bold cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={() => {
                  if (tempLastUpdatedInput.trim()) {
                    setLastUpdatedTime(tempLastUpdatedInput.trim());
                    if (systemName === 'FATIGUE') {
                      SHEStorage.setFatigueLastUpdated(tempLastUpdatedInput.trim());
                    } else {
                      SHEStorage.setIvmsLastUpdated(tempLastUpdatedInput.trim());
                    }
                  }
                  setIsEditingLastUpdated(false);
                }}
                className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-bold cursor-pointer shadow-sm"
              >
                บันทึกการระบุเวลา
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Import Preview Modal */}
      {isImportModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 bg-sky-100 text-sky-700 rounded-lg border border-sky-200">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    ตรวจสอบสถิติที่อ่านได้จากเอกสาร
                    <span className="text-xs bg-sky-100 text-sky-800 border border-sky-200 px-2 py-0.5 rounded-full font-bold">
                      {uploadedFileName}
                    </span>
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5 font-medium">
                    ระบบวิเคราะห์สถิติจากไฟล์ PDF / Excel เรียบร้อยแล้ว พร้อมระบบคัดกรองข้อมูลซ้ำซ้อน
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsImportModalOpen(false)}
                className="text-slate-500 hover:text-slate-800 p-1 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4 overflow-y-auto flex-1 text-xs">
              {/* Duplicate Notice Banner */}
              {duplicateCount > 0 && autoDeduplicate && (
                <div className="bg-emerald-50 border border-emerald-300 rounded-lg p-3 text-emerald-900 flex items-center justify-between gap-2 shadow-sm">
                  <div className="flex items-center space-x-2">
                    <CopyX className="w-5 h-5 text-emerald-700 shrink-0" />
                    <div>
                      <p className="font-bold text-emerald-900">
                        ตัดข้อมูลซ้ำตามเลขที่ "Event ID" ออกให้อัตโนมัติ: ตรวจพบเลข Event ID ซ้ำกับระบบเดิมหรือในไฟล์เดียวกัน {duplicateCount} รายการ
                      </p>
                      <p className="text-[11px] text-emerald-800 font-semibold mt-0.5">
                        ระบบคัดกรองยึดตาม Event ID เป็นหลัก นำเข้าเฉพาะรายการใหม่ที่ไม่เคยถูกบันทึก ({finalImportedRecords.length} รายการ)
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-md font-mono text-[11px] font-bold shrink-0">
                    -{duplicateCount} Event ID ซ้ำ
                  </span>
                </div>
              )}

              {duplicateCount > 0 && !autoDeduplicate && (
                <div className="bg-amber-50 border border-amber-300 rounded-lg p-3 text-amber-900 flex items-center space-x-2 shadow-sm">
                  <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0" />
                  <div>
                    <p className="font-bold text-amber-900">
                      ⚠️ ตรวจพบรายการเลขที่ "Event ID" ซ้ำ {duplicateCount} รายการ (ปิดตัวกรองข้อมูลซ้ำอยู่)
                    </p>
                    <p className="text-[11px] text-amber-800 font-semibold mt-0.5">
                      รายการที่เลข Event ID ซ้ำจะถูกทำเครื่องหมายกำกับไว้ในตารางพรีวิว
                    </p>
                  </div>
                </div>
              )}

              {/* Stats Overview Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg">
                  <div className="text-slate-600 text-[11px] font-bold">รายการทั้งหมดในไฟล์</div>
                  <div className="text-xl font-black text-slate-900 mt-1 font-mono">
                    {rawImportedRecords.length.toLocaleString()} <span className="text-xs font-bold text-slate-500">รายการ</span>
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg">
                  <div className="text-slate-600 text-[11px] font-bold">นำเข้าจริง (หลังกรอง)</div>
                  <div className="text-xl font-black text-sky-700 mt-1 font-mono">
                    {finalImportedRecords.length.toLocaleString()} <span className="text-xs font-bold text-slate-500">รายการ</span>
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg">
                  <div className="text-slate-600 text-[11px] font-bold">ยอดรวม Total Alarm</div>
                  <div className="text-xl font-black text-amber-700 mt-1 font-mono">
                    {finalImportedRecords.reduce((s, r) => s + (r.totalAlarm || 0), 0).toLocaleString()} <span className="text-xs font-bold text-slate-500">ครั้ง</span>
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg">
                  <div className="text-slate-600 text-[11px] font-bold">ข้อมูลซ้ำที่ตัดออก</div>
                  <div className="text-xl font-black text-emerald-700 mt-1 font-mono">
                    {duplicateCount.toLocaleString()} <span className="text-xs font-bold text-slate-500">รายการ</span>
                  </div>
                </div>
              </div>

              {/* Import Options & Deduplication Toggle */}
              <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex items-center space-x-3">
                  <label className="flex items-center space-x-2 text-xs text-sky-900 font-bold cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={autoDeduplicate}
                      onChange={(e) => setAutoDeduplicate(e.target.checked)}
                      className="rounded border-slate-300 text-sky-600 focus:ring-sky-500 w-4 h-4 cursor-pointer"
                    />
                    <span className="flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-sky-600" />
                      ตัดข้อมูลซ้ำที่เคยนำเข้าระบบแล้วออกให้อัตโนมัติ (Deduplicate)
                    </span>
                  </label>
                </div>

                <div className="flex items-center space-x-4 border-t md:border-t-0 pt-2 md:pt-0 border-slate-200">
                  <span className="text-slate-700 font-bold text-[11px]">รูปแบบการบันทึก:</span>
                  <label className="flex items-center space-x-1.5 cursor-pointer text-slate-800 font-semibold hover:text-slate-900">
                    <input
                      type="radio"
                      name="importMode"
                      value="append"
                      checked={importMode === 'append'}
                      onChange={() => setImportMode('append')}
                      className="text-sky-600 focus:ring-sky-500"
                    />
                    <span>เพิ่มสะสมต่อจากเดิม</span>
                  </label>
                  <label className="flex items-center space-x-1.5 cursor-pointer text-slate-800 font-semibold hover:text-slate-900">
                    <input
                      type="radio"
                      name="importMode"
                      value="replace"
                      checked={importMode === 'replace'}
                      onChange={() => setImportMode('replace')}
                      className="text-sky-600 focus:ring-sky-500"
                    />
                    <span className="text-rose-700 font-bold">เขียนทับเดิม</span>
                  </label>
                </div>
              </div>

              {/* Data Table Preview */}
              <div className="border border-slate-200 rounded-lg overflow-hidden bg-white max-h-60 overflow-y-auto shadow-inner">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-100 sticky top-0 text-[11px] text-slate-800 uppercase tracking-wider border-b border-slate-200 font-bold">
                    <tr>
                      <th className="py-2 px-3">#</th>
                      <th className="py-2 px-3">ปี</th>
                      <th className="py-2 px-3">เดือน</th>
                      <th className="py-2 px-3">ทะเบียน</th>
                      <th className="py-2 px-3">กลุ่มสัญญา</th>
                      <th className="py-2 px-3">ประเภท Alarm</th>
                      <th className="py-2 px-3">เหตุการณ์ (Event)</th>
                      <th className="py-2 px-3 text-right">จำนวนครั้ง</th>
                      <th className="py-2 px-3 text-center w-12">ลบ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-mono text-[11px]">
                    {finalImportedRecords.map((rec, i) => (
                      <tr key={rec.id || i} className={`hover:bg-slate-50 text-slate-800 font-medium ${(rec as any).isDuplicate ? 'bg-amber-50' : ''}`}>
                        <td className="py-1.5 px-3 text-slate-500">{i + 1}</td>
                        <td className="py-1.5 px-3 text-sky-700 font-bold">{rec.year}</td>
                        <td className="py-1.5 px-3 text-amber-800 font-bold">{rec.month}</td>
                        <td className="py-1.5 px-3 font-bold text-slate-900 font-mono text-[11px]">
                          {rec.plate || '-'}
                        </td>
                        <td className="py-1.5 px-3 text-slate-900 font-bold">{rec.contractGroup}</td>
                        <td className="py-1.5 px-3">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${
                              rec.alarmType === 'Abnormal alarm'
                                ? 'bg-rose-100 text-rose-800 border-rose-300'
                                : rec.alarmType === 'Checking alarm'
                                ? 'bg-amber-100 text-amber-800 border-amber-300'
                                : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                            }`}
                          >
                            {rec.alarmType}
                          </span>
                        </td>
                        <td className="py-1.5 px-3 text-slate-900 font-sans max-w-xs truncate font-bold">
                          {rec.event}
                          {(rec as any).isDuplicate && (
                            <span className="ml-2 px-1.5 py-0.5 bg-amber-100 text-amber-800 border border-amber-300 rounded text-[9px] font-mono font-bold">
                              ข้อมูลซ้ำ
                            </span>
                          )}
                        </td>
                        <td className="py-1.5 px-3 text-right font-black text-slate-900">{rec.totalAlarm.toLocaleString()}</td>
                        <td className="py-1.5 px-3 text-center">
                          <button
                            onClick={() => {
                              setRawImportedRecords(rawImportedRecords.filter((r) => r.id !== rec.id));
                            }}
                            className="text-slate-400 hover:text-rose-600 p-1 transition-colors cursor-pointer"
                            title="ลบรายการนี้จากการนำเข้า"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {finalImportedRecords.length === 0 && (
                      <tr>
                        <td colSpan={8} className="py-8 text-center text-slate-500 font-sans font-medium">
                          ไม่พบรายการข้อมูลใหม่ที่สามารถนำเข้าได้ (ข้อมูลซ้ำทั้งหมด)
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
              <div className="text-slate-700 text-xs flex items-center gap-1.5 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>ยืนยันเพื่อนำเข้า {finalImportedRecords.length} รายการสู่ระบบ (วันเวลาจะอัปเดตเป็นปัจจุบัน)</span>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => setIsImportModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 rounded-lg text-xs font-bold cursor-pointer transition-colors"
                >
                  ยกเลิก
                </button>
                <button
                  type="button"
                  onClick={handleConfirmImport}
                  disabled={finalImportedRecords.length === 0}
                  className="px-4 py-2 bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white rounded-lg text-xs font-bold cursor-pointer transition-colors shadow-sm flex items-center space-x-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>ยืนยันการนำเข้าข้อมูล ({finalImportedRecords.length})</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Clear All Data Modal */}
      {isClearAllModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center space-x-3 text-rose-700">
              <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-lg">
                <AlertTriangle className="w-6 h-6 text-rose-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">ล้างข้อมูลเก่าทั้งหมด?</h3>
                <p className="text-xs text-slate-600 mt-0.5 font-medium">ยืนยันการลบข้อมูลสถิติ IVMS เก่าทั้งหมดในระบบ</p>
              </div>
            </div>
            <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-200 leading-relaxed font-medium">
              ระบบจะทำการลบข้อมูลสถิติการเกิด Alarm IVMS เก่าทั้งหมดออก การดำเนินการนี้ไม่สามารถย้อนกลับได้ คุณต้องการดำเนินการต่อหรือไม่?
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

            <div className="flex items-center justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setIsClearAllModalOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 rounded-lg text-xs font-bold cursor-pointer transition-colors"
              >
                ยกเลิก
              </button>
              {!isEditMode ? (
                <button
                  type="button"
                  onClick={() => setIsEditMode(true)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold cursor-pointer transition-colors flex items-center space-x-1.5 shadow-sm"
                >
                  <span>✏️</span>
                  <span>เปิดโหมดแก้ไขก่อนล้างข้อมูล</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleClearAllData}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold cursor-pointer transition-colors flex items-center space-x-1.5 shadow-sm"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>ยืนยันล้างข้อมูลทั้งหมด</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
