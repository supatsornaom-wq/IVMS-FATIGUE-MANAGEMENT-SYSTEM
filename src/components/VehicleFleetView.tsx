import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import * as XLSX from 'xlsx';
import {
  Truck,
  Search,
  ShieldCheck,
  AlertTriangle,
  Download,
  Plus,
  Edit2,
  Trash2,
  X,
  Check,
  Link,
  Unlink,
  Layers,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  CheckSquare,
  RotateCcw,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Upload,
  FileUp,
  FileSpreadsheet,
  Loader2,
} from 'lucide-react';
import { VehicleFleetItem, IvmsAlarmRecord, TruckAlarmRecord } from '../types';
import { INITIAL_VEHICLE_FLEET } from '../data/ivmsData';
import { exportToExcel } from '../utils/excelExporter';
import { SHEStorage } from '../utils/storage';
import { normalizePlateValue, normalizeContractGroup } from '../utils/alarmUtils';

interface VehicleFleetViewProps {
  vehicles?: VehicleFleetItem[];
  onUpdateVehicles?: (updatedList: VehicleFleetItem[]) => void;
  ivmsData?: IvmsAlarmRecord[];
  truckAlarms?: TruckAlarmRecord[];
  systemName?: string;
}

export const VehicleFleetView: React.FC<VehicleFleetViewProps> = ({
  vehicles,
  onUpdateVehicles,
  ivmsData,
  truckAlarms,
  systemName = 'IVMS',
}) => {
  // Initialize state from props or storage
  const [fleetList, setFleetList] = useState<VehicleFleetItem[]>(() => {
    if (vehicles !== undefined) return vehicles;
    const saved = systemName === 'FATIGUE' ? SHEStorage.getFatigueVehicleFleet() : SHEStorage.getVehicleFleet();
    return saved !== null && saved !== undefined ? saved : [];
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [filterContract, setFilterContract] = useState('ALL');

  // Control Data Linking (Default = false as requested: "ยกเลิกการลิ้งค์ข้อมูลอัติโนมัติ ให้มีปุ่มกด ก่อนจะลิ้งค์ข้อมูล")
  const [isLiveLinked, setIsLiveLinked] = useState<boolean>(false);

  // Undo / History Stack & Toast Notifications
  const [historyStack, setHistoryStack] = useState<VehicleFleetItem[][]>([]);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'warn' } | null>(null);

  // Multi-select & Bulk Delete State
  const [selectedPlates, setSelectedPlates] = useState<string[]>([]);
  const [isBulkDeleteModalOpen, setIsBulkDeleteModalOpen] = useState(false);

  // Clear All Data & Edit Mode State
  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const [isClearAllModalOpen, setIsClearAllModalOpen] = useState<boolean>(false);

  // Pagination State
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(10);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<VehicleFleetItem | null>(null);
  const [deletingPlate, setDeletingPlate] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState<VehicleFleetItem>({
    plate: '',
    type: 'รถหัวลากเทรลเลอร์',
    contractGroup: 'COD-CLEAN/FUEL-SOUTH',
    driverName: '',
    totalMileageKm: 0,
    totalAlarms: 0,
    lastInspectionDate: new Date().toISOString().split('T')[0],
    status: 'พร้อมใช้งาน',
  });

  // File Import State for Vehicle Fleet
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [parseError, setParseError] = useState<string | null>(null);
  const [rawImportedFleet, setRawImportedFleet] = useState<VehicleFleetItem[]>([]);
  const [importFleetMode, setImportFleetMode] = useState<'append' | 'replace'>('append');

  // Handle Fleet File Upload (Supports ALL extensions: XLSX, CSV, PDF, DOCX, TXT, PNG, etc.)
  const handleFleetFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
            const allParsedFleet: VehicleFleetItem[] = [];

            for (const sheetName of workbook.SheetNames) {
              const worksheet = workbook.Sheets[sheetName];
              const jsonRows: any[] = XLSX.utils.sheet_to_json(worksheet);
              if (!jsonRows || jsonRows.length === 0) continue;

              jsonRows.forEach((row) => {
                const rawPlate = row['Plate'] || row['plate'] || row['ทะเบียน'] || row['ทะเบียนรถ'] || row['ป้ายทะเบียน'];
                const plate = normalizePlateValue(String(rawPlate || ''));
                if (!plate || plate === '-') return;

                const rawDriver = row['Driver'] || row['driverName'] || row['driver'] || row['พขร.'] || row['พขร'] || row['ชื่อ พขร.'] || row['ชื่อคนขับ'] || '';
                const rawType = row['Type'] || row['type'] || row['ประเภทรถ'] || row['หมวดหมู่'] || 'รถหัวลากเทรลเลอร์';
                const rawGroup = row['Contract group'] || row['contractGroup'] || row['กลุ่มสัญญา'] || row['สัญญา'] || 'COD-CLEAN/FUEL-SOUTH';
                const rawMileage = Number(row['totalMileageKm'] || row['เลขไมล์'] || row['ไมล์สะสม'] || row['Mileage'] || 0);

                allParsedFleet.push({
                  plate,
                  type: rawType,
                  contractGroup: normalizeContractGroup(rawGroup, sheetName),
                  driverName: String(rawDriver || '').trim(),
                  totalMileageKm: rawMileage,
                  totalAlarms: 0,
                  lastInspectionDate: new Date().toISOString().split('T')[0],
                  status: 'พร้อมใช้งาน',
                });
              });
            }

            if (allParsedFleet.length === 0) {
              await parseFleetWithGemini(file);
              return;
            }

            setRawImportedFleet(allParsedFleet);
            setIsImportModalOpen(true);
          } catch (excelErr) {
            await parseFleetWithGemini(file);
          } finally {
            setIsParsing(false);
          }
        };
        reader.readAsBinaryString(file);
      } else {
        await parseFleetWithGemini(file);
        setIsParsing(false);
      }
    } catch (err: any) {
      setParseError(err.message || 'เกิดข้อผิดพลาดในการอ่านไฟล์');
      setIsParsing(false);
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const parseFleetWithGemini = async (file: File) => {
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
              systemName: 'FLEET',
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
            throw new Error(data.error || 'ไม่สามารถวิเคราะห์ไฟล์ยานพาหนะด้วย Gemini AI ได้');
          }

          const rawRecords = data.records || [];
          const formatted: VehicleFleetItem[] = rawRecords
            .map((r: any) => {
              const plate = normalizePlateValue(r.plate || '');
              if (!plate || plate === '-') return null;

              return {
                plate,
                type: r.type || 'รถหัวลากเทรลเลอร์',
                contractGroup: normalizeContractGroup(r.contractGroup || '', plate),
                driverName: String(r.driverName || '').trim(),
                totalMileageKm: Number(r.totalMileageKm) || 0,
                totalAlarms: 0,
                lastInspectionDate: new Date().toISOString().split('T')[0],
                status: r.status || 'พร้อมใช้งาน',
              };
            })
            .filter(Boolean);

          if (formatted.length === 0) {
            throw new Error('ไม่พบข้อมูลรายการทะเบียนรถในไฟล์ที่แนบ');
          }

          setRawImportedFleet(formatted);
          setIsImportModalOpen(true);
          resolve();
        } catch (err: any) {
          setParseError(err.message || 'เกิดข้อผิดพลาดขณะวิเคราะห์ไฟล์');
          reject(err);
        }
      };
      reader.onerror = (e) => reject(e);
      reader.readAsDataURL(file);
    });
  };

  const handleConfirmFleetImport = () => {
    pushToHistory();
    let updatedFleet: VehicleFleetItem[] = [];

    if (importFleetMode === 'replace') {
      updatedFleet = rawImportedFleet;
    } else {
      const existingPlates = new Set(fleetList.map((v) => v.plate));
      const newItems = rawImportedFleet.filter((v) => !existingPlates.has(v.plate));
      updatedFleet = [...fleetList, ...newItems];
    }

    updateFleet(updatedFleet, `นำเข้าข้อมูลรายการยานพาหนะสำเร็จ (${rawImportedFleet.length} รายการ)`);
    setIsImportModalOpen(false);
    setRawImportedFleet([]);
  };

  // Keep synced with parent props if provided
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (vehicles) {
      setFleetList(vehicles);
    }
  }, [vehicles]);

  // Reset pagination when search or filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterContract]);

  // Save history before modifying fleetList
  const pushToHistory = () => {
    setHistoryStack((prev) => [...prev, JSON.parse(JSON.stringify(fleetList))]);
  };

  const updateFleet = (newList: VehicleFleetItem[], notificationMsg?: string) => {
    setFleetList(newList);
    if (systemName === 'FATIGUE') {
      SHEStorage.setFatigueVehicleFleet(newList);
    } else {
      SHEStorage.setVehicleFleet(newList);
    }
    if (onUpdateVehicles) {
      onUpdateVehicles(newList);
    }
    if (notificationMsg) {
      setToast({ message: notificationMsg, type: 'success' });
    }
  };

  // Undo Last Action
  const handleUndo = () => {
    if (historyStack.length === 0) return;
    const previousState = historyStack[historyStack.length - 1];
    setHistoryStack((prev) => prev.slice(0, prev.length - 1));
    setFleetList(previousState);
    if (systemName === 'FATIGUE') {
      SHEStorage.setFatigueVehicleFleet(previousState);
    } else {
      SHEStorage.setVehicleFleet(previousState);
    }
    if (onUpdateVehicles) {
      onUpdateVehicles(previousState);
    }
    setToast({ message: 'กดย้อนกลับ คืนค่าสถานะก่อนหน้าเรียบร้อยแล้ว', type: 'info' });
  };

  // Reset to Default Initial Data
  const handleResetToDefault = () => {
    if (window.confirm('คุณต้องการรีเซ็ตรายการยานพาหนะกลับเป็นค่าเริ่มต้น (20 คัน) ใช่หรือไม่?')) {
      pushToHistory();
      updateFleet(INITIAL_VEHICLE_FLEET, 'คืนค่ารายการยานพาหนะเริ่มต้นเรียบร้อยแล้ว');
      setSelectedPlates([]);
    }
  };

  // Clear All Vehicles Data
  const handleClearAllData = () => {
    pushToHistory();
    updateFleet([], `ล้างข้อมูลรายการยานพาหนะ ${systemName} ทั้งหมดเรียบร้อยแล้ว`);
    setSelectedPlates([]);
    setIsClearAllModalOpen(false);
  };

  const handleOpenAddModal = () => {
    setEditingVehicle(null);
    setFormData({
      plate: '',
      type: 'รถหัวลากเทรลเลอร์',
      contractGroup: 'COD-CLEAN/FUEL-SOUTH',
      driverName: '',
      totalMileageKm: 50000,
      totalAlarms: 0,
      lastInspectionDate: new Date().toISOString().split('T')[0],
      status: 'พร้อมใช้งาน',
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (vehicle: VehicleFleetItem) => {
    setEditingVehicle(vehicle);
    setFormData({ ...vehicle });
    setIsModalOpen(true);
  };

  const handleSaveVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.plate.trim()) {
      alert('กรุณากรอกทะเบียนรถ');
      return;
    }

    pushToHistory();
    let updatedList: VehicleFleetItem[];
    if (editingVehicle) {
      // Edit existing
      updatedList = fleetList.map((item) =>
        item.plate === editingVehicle.plate ? { ...formData } : item
      );
      updateFleet(updatedList, `บันทึกการแก้ไขรถทะเบียน ${formData.plate} เรียบร้อยแล้ว`);
    } else {
      // Add new - check duplicate plate
      const exists = fleetList.some((item) => item.plate.trim() === formData.plate.trim());
      if (exists) {
        alert('ทะเบียนรถนี้มีอยู่ในระบบแล้ว');
        return;
      }
      updatedList = [formData, ...fleetList];
      updateFleet(updatedList, `เพิ่มรถทะเบียน ${formData.plate} เข้าสู่ระบบเรียบร้อยแล้ว`);
    }

    setIsModalOpen(false);
  };

  // Deletion logic (Single)
  const handleDeleteVehicle = (plate: string) => {
    pushToHistory();
    const updatedList = fleetList.filter((item) => item.plate !== plate);
    updateFleet(updatedList, `ลบข้อมูลรถทะเบียน ${plate} ออกจากระบบเรียบร้อยแล้ว`);
    setSelectedPlates((prev) => prev.filter((p) => p !== plate));
    setDeletingPlate(null);
  };

  // Deletion logic (Bulk)
  const handleBulkDelete = () => {
    if (selectedPlates.length === 0) return;
    pushToHistory();
    const count = selectedPlates.length;
    const updatedList = fleetList.filter((item) => !selectedPlates.includes(item.plate));
    updateFleet(updatedList, `ลบข้อมูลยานพาหนะจำนวน ${count} รายการ ออกจากระบบเรียบร้อยแล้ว`);
    setSelectedPlates([]);
    setIsBulkDeleteModalOpen(false);
  };

  // Map truck alarms per plate from BOTH truckAlarms prop (Topic 3) AND ivmsData prop (Topic 1)
  const liveAlarmsByPlateMap = useMemo(() => {
    const map: { [plateKey: string]: number } = {};

    // 1. Process truckAlarms (Topic 3 - per-truck detailed records)
    if (truckAlarms && truckAlarms.length > 0) {
      truckAlarms.forEach((item) => {
        if (item.plate) {
          const key = normalizePlateValue(item.plate);
          if (key && key !== 'ALL') {
            map[key] = (map[key] || 0) + (Number(item.totalAlarm) || 0);
          }
        }
      });
    }

    // 2. Process ivmsData (Topic 1) for records that have plate specified
    if (ivmsData && ivmsData.length > 0) {
      ivmsData.forEach((item) => {
        if (item.plate) {
          const key = normalizePlateValue(item.plate);
          if (key && key !== 'ALL') {
            // If truckAlarms is empty, populate from ivmsData directly
            if (!truckAlarms || truckAlarms.length === 0) {
              map[key] = (map[key] || 0) + (Number(item.totalAlarm) || 0);
            }
          }
        }
      });
    }

    return map;
  }, [truckAlarms, ivmsData]);

  const filteredFleet = useMemo(() => {
    return fleetList.filter((item) => {
      const matchSearch =
        item.plate.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.driverName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.type.toLowerCase().includes(searchTerm.toLowerCase());
      const matchContract =
        filterContract === 'ALL' ||
        normalizeContractGroup(item.contractGroup) === normalizeContractGroup(filterContract);
      return matchSearch && matchContract;
    });
  }, [fleetList, searchTerm, filterContract]);

  // Pagination Calculations
  const totalPages = Math.max(1, Math.ceil(filteredFleet.length / itemsPerPage));

  // Adjust page if current page exceeds totalPages
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  const paginatedFleet = useMemo(() => {
    const startIdx = (currentPage - 1) * itemsPerPage;
    return filteredFleet.slice(startIdx, startIdx + itemsPerPage);
  }, [filteredFleet, currentPage, itemsPerPage]);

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

  // Selection Handlers
  const toggleSelectPlate = (plate: string) => {
    setSelectedPlates((prev) =>
      prev.includes(plate) ? prev.filter((p) => p !== plate) : [...prev, plate]
    );
  };

  const toggleSelectAllPage = () => {
    const pagePlates = paginatedFleet.map((f) => f.plate);
    const isAllPageSelected = pagePlates.every((p) => selectedPlates.includes(p));

    if (isAllPageSelected) {
      setSelectedPlates((prev) => prev.filter((p) => !pagePlates.includes(p)));
    } else {
      setSelectedPlates((prev) => Array.from(new Set([...prev, ...pagePlates])));
    }
  };

  const toggleSelectAllFiltered = () => {
    const allFilteredPlates = filteredFleet.map((f) => f.plate);
    const isAllFilteredSelected = allFilteredPlates.every((p) => selectedPlates.includes(p));

    if (isAllFilteredSelected) {
      setSelectedPlates([]);
    } else {
      setSelectedPlates(allFilteredPlates);
    }
  };

  const totalMileage = filteredFleet.reduce((sum, f) => sum + (f.totalMileageKm || 0), 0);

  // Calculate vehicle alarms depending on whether live link is ON or OFF
  const getVehicleAlarms = useCallback(
    (f: VehicleFleetItem) => {
      if (isLiveLinked) {
        const key = normalizePlateValue(f.plate);
        if (key && liveAlarmsByPlateMap[key] !== undefined) {
          return liveAlarmsByPlateMap[key];
        }
      }
      return f.totalAlarms || 0;
    },
    [isLiveLinked, liveAlarmsByPlateMap]
  );

  const totalAlarms = useMemo(() => {
    return filteredFleet.reduce((sum, f) => sum + getVehicleAlarms(f), 0);
  }, [filteredFleet, getVehicleAlarms]);

  const handleExport = () => {
    const data = filteredFleet.map((f) => ({
      'ทะเบียนรถ (Plate)': f.plate,
      'ประเภทรถ (Type)': f.type,
      'กลุ่มสัญญา (Contract Group)': f.contractGroup,
      'พนักงานขับรถ (Driver)': f.driverName,
      'จำนวน Alarm สะสม': getVehicleAlarms(f),
      'ระยะทางสะสม (km)': f.totalMileageKm,
      'วันที่ตรวจล่าสุด': f.lastInspectionDate,
      'สถานะตัวรถ': f.status,
    }));
    exportToExcel(data, `Vehicle_Fleet_Report_${new Date().toISOString().split('T')[0]}`);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Action Toast Banner with Immediate Undo */}
      {toast && (
        <div className="bg-sky-950/90 border border-sky-600/60 rounded-xl p-3.5 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-3 animate-fade-in text-xs text-sky-100">
          <div className="flex items-center space-x-2.5">
            <CheckCircle2 className="w-5 h-5 text-sky-400 shrink-0" />
            <span className="font-semibold">{toast.message}</span>
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            {historyStack.length > 0 && (
              <button
                onClick={handleUndo}
                className="inline-flex items-center space-x-1 px-3 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg font-bold transition-all shadow cursor-pointer text-xs"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>กดย้อนกลับ (Undo)</span>
              </button>
            )}
            <button
              onClick={() => setToast(null)}
              className="p-1 text-slate-400 hover:text-white rounded transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-sky-950 border border-slate-800 rounded-xl p-5 shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center">
            <Truck className="w-6 h-6 text-sky-400 mr-2.5 shrink-0" />
            ข้อมูลรถ ทะเบียน ระยะทาง (km) & อลาร์มสะสมรายคัน (Vehicle Fleet & Mileage)
          </h1>
          <p className="text-xs text-slate-300 mt-1.5 flex flex-wrap items-center gap-2 font-medium">
            <span>จัดการข้อมูลทะเบียนรถ ระยะทางวิ่งสะสม และการลบข้อมูลแบบเดี่ยว/กลุ่ม</span>
            {isLiveLinked ? (
              <span className="px-2.5 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-md text-[11px] font-bold inline-flex items-center animate-pulse">
                <Link className="w-3.5 h-3.5 mr-1 text-emerald-400" />
                กำลังเชื่อมโยงข้อมูลสด IVMS
              </span>
            ) : (
              <span className="px-2.5 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded-md text-[11px] font-bold inline-flex items-center">
                <Unlink className="w-3.5 h-3.5 mr-1 text-amber-400" />
                ไม่ได้เชื่อมโยงข้อมูลสด (ใช้สถิติในระบบ)
              </span>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Data Linking Manual Toggle Button */}
          <button
            onClick={() => {
              setIsLiveLinked((prev) => !prev);
              setToast({
                message: !isLiveLinked
                  ? 'เปิดการเชื่อมโยงข้อมูลสดกับ 1. บันทึกสถิติ Alarm IVMS เรียบร้อยแล้ว'
                  : 'ยกเลิกการเชื่อมโยงข้อมูลสด กลับมาใช้ข้อมูลสถิติเดิมในระบบ',
                type: 'info',
              });
            }}
            className={`inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-all shadow-md cursor-pointer border ${
              isLiveLinked
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-400'
                : 'bg-amber-500 hover:bg-amber-400 text-slate-950 border-amber-300 font-bold'
            }`}
            title="กดเพื่อเปิด/ปิด การเชื่อมโยงข้อมูลสดกับระบบสถิติ Alarm IVMS"
          >
            {isLiveLinked ? (
              <>
                <Unlink className="w-4 h-4" />
                <span>ยกเลิกเชื่อมโยงสด</span>
              </>
            ) : (
              <>
                <Link className="w-4 h-4" />
                <span>กดเพื่อเชื่อมโยงข้อมูลสด (IVMS)</span>
              </>
            )}
          </button>

          {/* Undo Action Button */}
          {historyStack.length > 0 && (
            <button
              onClick={handleUndo}
              className="inline-flex items-center space-x-1.5 px-3 py-2 bg-amber-600/30 text-amber-200 border border-amber-500/60 hover:bg-amber-600/40 rounded-lg text-xs font-bold cursor-pointer transition-all"
              title="กดย้อนกลับการกระทำก่อนหน้า"
            >
              <RotateCcw className="w-4 h-4 text-amber-400" />
              <span>กดย้อนกลับ ({historyStack.length})</span>
            </button>
          )}

          {/* Clear All Data Button - Only shown when 'เปิดโหมดล้างข้อมูลทั้งหมด' is activated */}
          {isEditMode && (
            <button
              onClick={() => setIsClearAllModalOpen(true)}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-bold cursor-pointer transition-all shadow-md animate-fade-in"
              title="ล้างข้อมูลยานพาหนะทั้งหมดในระบบ"
            >
              <Trash2 className="w-4 h-4" />
              <span>ล้างข้อมูลทั้งหมด</span>
            </button>
          )}



          {/* Hidden Fleet File Input */}
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFleetFileUpload}
            accept=".pdf,.xlsx,.xls,.csv,.tsv,.doc,.docx,.txt,.json,.png,.jpg,.jpeg,.webp,.bmp,*/*"
            className="hidden"
          />

          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isParsing}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 bg-violet-600 hover:bg-violet-500 disabled:bg-slate-700 text-white rounded-lg text-xs font-bold cursor-pointer transition-all shadow-md"
            title="นำเข้าไฟล์ข้อมูลยานพาหนะ (รองรับ Excel, PDF, Word, รูปภาพ, ข้อความ)"
          >
            {isParsing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            <span>{isParsing ? 'กำลังสแกนไฟล์...' : 'นำเข้าไฟล์ยานพาหนะ'}</span>
          </button>

          <button
            onClick={handleOpenAddModal}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-bold cursor-pointer transition-all shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>เพิ่มยานพาหนะใหม่</span>
          </button>

          <button
            onClick={handleExport}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold cursor-pointer transition-all shadow-md"
          >
            <Download className="w-4 h-4" />
            <span>ส่งออก Excel</span>
          </button>
        </div>
      </div>

      {/* Clear Data Mode Notification Banner */}
      <div
        className={`p-3 rounded-xl border flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs transition-all ${
          isEditMode
            ? 'bg-rose-950/80 border-rose-800 text-rose-100'
            : 'bg-amber-950/80 border-amber-800/80 text-amber-100'
        }`}
      >
        <div className="flex items-center space-x-2.5 text-xs md:text-sm font-semibold">
          <span className="text-base">{isEditMode ? '🔓' : '🔒'}</span>
          <span>
            {isEditMode
              ? `โหมดล้างข้อมูลเปิดอยู่ — คุณสามารถกดปุ่ม "ล้างข้อมูลทั้งหมด" เพื่อลบรายการยานพาหนะ (${fleetList.length} รายการ) ออกจากระบบได้แล้ว`
              : `โหมดอ่านอย่างเดียว (${systemName}) — กดปุ่ม "เปิดโหมดล้างข้อมูลทั้งหมด" หากต้องการเปิดสิทธิ์ล้างข้อมูลหรือลบรายการ`}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setIsEditMode(!isEditMode)}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer shrink-0 ${
            isEditMode
              ? 'bg-rose-600 hover:bg-rose-700 text-white'
              : 'bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold'
          }`}
        >
          <span>{isEditMode ? '🔒 ปิดโหมดล้างข้อมูล' : '🗑️ เปิดโหมดล้างข้อมูลทั้งหมด'}</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-slate-900 via-sky-950/70 to-slate-900 border border-sky-500/30 rounded-xl p-4 flex items-center justify-between shadow-md hover:border-sky-500/50 transition-all">
          <div>
            <p className="text-xs text-sky-200 font-bold">จำนวนรถทั้งหมดในระบบ (Fleet)</p>
            <h2 className="text-3xl font-black text-white mt-1 font-mono">{filteredFleet.length} คัน</h2>
            <p className="text-[11px] text-sky-400 mt-1 font-bold flex items-center">
              <Truck className="w-3.5 h-3.5 mr-1 text-sky-400" />
              ระบบทะเบียนยานพาหนะ
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-sky-500/20 border border-sky-500/40 flex items-center justify-center text-sky-400 shadow-xs">
            <Truck className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-slate-900 via-emerald-950/70 to-slate-900 border border-emerald-500/30 rounded-xl p-4 flex items-center justify-between shadow-md hover:border-emerald-500/50 transition-all">
          <div>
            <p className="text-xs text-emerald-200 font-bold">ระยะทางวิ่งสะสมรวม (Total Mileage)</p>
            <h2 className="text-3xl font-black text-emerald-400 mt-1 font-mono">
              {totalMileage.toLocaleString()} กม.
            </h2>
            <p className="text-[11px] text-emerald-400 mt-1 font-bold flex items-center">
              <ShieldCheck className="w-3.5 h-3.5 mr-1 text-emerald-400" />
              สะสมจากการปฏิบัติงานจริง
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-xs">
            <ShieldCheck className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-slate-900 via-amber-950/70 to-slate-900 border border-amber-500/30 rounded-xl p-4 flex items-center justify-between shadow-md hover:border-amber-500/50 transition-all">
          <div>
            <p className="text-xs text-amber-200 font-bold">อลาร์มสะสมรวมทุกคัน</p>
            <h2 className="text-3xl font-black text-amber-400 mt-1 font-mono">
              {totalAlarms.toLocaleString()} ครั้ง
            </h2>
            <div className="mt-1 flex items-center">
              {isLiveLinked ? (
                <span className="text-[11px] text-emerald-400 font-bold flex items-center">
                  <Link className="w-3.5 h-3.5 mr-1 text-emerald-400" />
                  ลิ้งค์ข้อมูลสดจาก 1. บันทึกสถิติ IVMS
                </span>
              ) : (
                <span className="text-[11px] text-amber-300 font-bold flex items-center">
                  <Unlink className="w-3.5 h-3.5 mr-1 text-amber-400" />
                  ใช้ข้อมูลสถิติเดิมในระบบ
                </span>
              )}
            </div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shadow-xs">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Filters & Bulk Action Toolbar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-3 shadow-sm">
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="ค้นหาทะเบียน, พนักงานขับรถ, ประเภทรถ..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 font-medium"
            />
          </div>

          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <span className="text-xs text-slate-300 font-bold whitespace-nowrap">กลุ่มสัญญา:</span>
            <select
              value={filterContract}
              onChange={(e) => setFilterContract(e.target.value)}
              className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white font-bold focus:outline-none focus:border-sky-500 cursor-pointer"
            >
              <option value="ALL">ทุกกลุ่มสัญญา</option>
              <option value="COD-CLEAN/FUEL-SOUTH">COD-CLEAN/FUEL-SOUTH</option>
              <option value="STO/COD-AVIA-SOUTH">STO/COD-AVIA-SOUTH</option>
            </select>
          </div>
        </div>

        {/* Bulk Actions Button */}
        <div className="flex items-center space-x-2 w-full md:w-auto justify-end">
          {selectedPlates.length > 0 ? (
            <div className="flex items-center space-x-2 bg-rose-950/80 border border-rose-700/80 px-3 py-1.5 rounded-lg animate-fade-in shadow-sm">
              <span className="text-xs font-bold text-rose-200">
                เลือกแล้ว {selectedPlates.length} รายการ
              </span>
              <button
                onClick={() => setIsBulkDeleteModalOpen(true)}
                className="inline-flex items-center space-x-1.5 px-3 py-1 bg-rose-600 hover:bg-rose-500 text-white rounded text-xs font-bold transition-all shadow cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>ลบรายการที่เลือก ({selectedPlates.length})</span>
              </button>
              <button
                onClick={() => setSelectedPlates([])}
                className="p-1 text-slate-300 hover:text-white rounded transition-colors"
                title="ยกเลิกการเลือก"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={toggleSelectAllFiltered}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 bg-sky-950/80 hover:bg-sky-900/80 text-sky-200 rounded-lg text-xs font-bold transition-colors border border-sky-700/60 cursor-pointer shadow-xs"
              title="เลือกทุกรายการที่ค้นพบ"
            >
              <CheckSquare className="w-4 h-4 text-sky-400" />
              <span>เลือกทั้งหมด ({filteredFleet.length})</span>
            </button>
          )}
        </div>
      </div>

      {/* Table - Clean White Theme inside Red Box */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left text-slate-800">
            <thead className="bg-slate-100 text-slate-900 uppercase text-[11px] font-bold border-b border-slate-200 tracking-wider">
              <tr>
                <th className="py-3.5 px-3 w-10 text-center">
                  <input
                    type="checkbox"
                    checked={
                      paginatedFleet.length > 0 &&
                      paginatedFleet.every((f) => selectedPlates.includes(f.plate))
                    }
                    onChange={toggleSelectAllPage}
                    className="w-4 h-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500 bg-white cursor-pointer accent-sky-600"
                    title="เลือก/ยกเลิก ทั้งหมดในหน้านี้"
                  />
                </th>
                <th className="py-3.5 px-3">ทะเบียนรถ</th>
                <th className="py-3.5 px-3">ประเภทรถ</th>
                <th className="py-3.5 px-3">กลุ่มสัญญา</th>
                <th className="py-3.5 px-3">พนักงานขับรถประจำคัน</th>
                <th className="py-3.5 px-3 text-right">ระยะทางสะสม (KM)</th>
                <th className="py-3.5 px-3 text-right">
                  <span>อลาร์มสะสม (ครั้ง)</span>
                  {isLiveLinked && (
                    <span className="ml-1 text-[10px] text-emerald-700 font-bold">
                      (ลิ้งค์สด)
                    </span>
                  )}
                </th>
                <th className="py-3.5 px-3 text-center">วันที่ตรวจสภาพล่าสุด</th>
                <th className="py-3.5 px-3 text-center">สถานะตัวรถ</th>
                <th className="py-3.5 px-3 text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {paginatedFleet.map((fleet) => {
                const isSelected = selectedPlates.includes(fleet.plate);
                return (
                  <tr
                    key={fleet.plate}
                    className={`transition-colors ${
                      isSelected
                        ? 'bg-sky-50/80 border-l-4 border-l-sky-600'
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-3 px-3 text-center">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelectPlate(fleet.plate)}
                        className="w-4 h-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500 bg-white cursor-pointer accent-sky-600"
                      />
                    </td>
                    <td className="py-3 px-3 font-bold text-slate-900 font-mono text-sm">{fleet.plate}</td>
                    <td className="py-3 px-3 text-slate-700 font-medium">{fleet.type}</td>
                    <td className="py-3 px-3">
                      <span className="px-2.5 py-1 rounded bg-slate-100 border border-slate-300 text-[10px] font-bold text-slate-800">
                        {fleet.contractGroup}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-900 font-bold">{fleet.driverName}</td>
                    <td className="py-3 px-3 text-right font-mono text-emerald-700 font-bold text-sm">
                      {fleet.totalMileageKm.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-amber-700 font-black text-sm">
                      {getVehicleAlarms(fleet).toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-center text-slate-600 font-medium">{fleet.lastInspectionDate}</td>
                    <td className="py-3 px-3 text-center">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          fleet.status === 'พร้อมใช้งาน'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                            : fleet.status === 'เข้าศูนย์ซ่อม'
                            ? 'bg-rose-50 text-rose-800 border-rose-300'
                            : 'bg-amber-50 text-amber-800 border-amber-300'
                        }`}
                      >
                        {fleet.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center space-x-1">
                      <button
                        onClick={() => handleOpenEditModal(fleet)}
                        className="p-1.5 text-slate-500 hover:text-sky-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                        title="แก้ไขข้อมูลรถ"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeletingPlate(fleet.plate)}
                        className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                        title="ลบข้อมูลรถ"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filteredFleet.length === 0 && (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-500">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <AlertCircle className="w-8 h-8 text-slate-400" />
                      <p className="text-sm font-bold text-slate-700">ไม่พบข้อมูลยานพาหนะตามเงื่อนไขที่ค้นหา</p>
                      {historyStack.length > 0 && (
                        <button
                          onClick={handleUndo}
                          className="mt-2 inline-flex items-center space-x-1 px-3 py-1.5 bg-amber-500 text-slate-950 rounded-lg text-xs font-bold hover:bg-amber-400 cursor-pointer shadow-xs"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>กดย้อนกลับ คืนค่าที่ลบไป</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination Bar - White background tone matching the table */}
      {filteredFleet.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 text-xs shadow-sm">
          <div className="flex flex-wrap items-center gap-3 text-slate-700 font-medium">
            <div>
              แสดง <span className="font-bold text-slate-900">{(currentPage - 1) * itemsPerPage + 1}</span> -{' '}
              <span className="font-bold text-slate-900">{Math.min(currentPage * itemsPerPage, filteredFleet.length)}</span> จากทั้งหมด{' '}
              <span className="font-bold text-sky-700">{filteredFleet.length.toLocaleString()}</span> รายการ
            </div>
            <div className="flex items-center space-x-1.5 border-l border-slate-200 pl-3">
              <span className="text-[11px] text-slate-500 font-bold">แสดงหน้าละ:</span>
              <select
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="bg-slate-50 border border-slate-300 rounded-lg px-2 py-1 text-xs text-slate-800 font-bold focus:outline-none focus:border-sky-600 cursor-pointer shadow-xs"
              >
                <option value={10}>10 รายการ</option>
                <option value={15}>15 รายการ</option>
                <option value={20}>20 รายการ</option>
                <option value={50}>50 รายการ</option>
                <option value={100}>100 รายการ</option>
              </select>
            </div>
            {selectedPlates.length > 0 && (
              <div className="text-amber-800 font-bold border-l border-slate-200 pl-3 flex items-center gap-2">
                <span>เลือกอยู่ {selectedPlates.length} รายการ</span>
                <button
                  onClick={() => setSelectedPlates([])}
                  className="text-[11px] text-slate-600 hover:text-slate-900 underline cursor-pointer"
                >
                  ยกเลิกการเลือก
                </button>
              </div>
            )}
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
                        ? 'bg-sky-600 text-white shadow-xs border border-sky-600'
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

      {/* Add / Edit Vehicle Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-lg w-full p-6 shadow-2xl relative space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h2 className="text-base font-bold text-white flex items-center">
                <Truck className="w-5 h-5 text-sky-400 mr-2" />
                {editingVehicle ? 'แก้ไขข้อมูลยานพาหนะ' : 'เพิ่มยานพาหนะใหม่เข้าสู่ระบบ'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveVehicle} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-medium">ทะเบียนรถ (Plate) *</label>
                <input
                  type="text"
                  required
                  disabled={!!editingVehicle}
                  placeholder="เช่น นศ.70-5999"
                  value={formData.plate}
                  onChange={(e) => setFormData({ ...formData, plate: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white focus:outline-none focus:border-sky-500 disabled:opacity-50 font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">ประเภทรถ</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white focus:outline-none focus:border-sky-500"
                  >
                    <option value="รถหัวลากเทรลเลอร์">รถหัวลากเทรลเลอร์</option>
                    <option value="รถบรรทุกสิบล้อ">รถบรรทุกสิบล้อ</option>
                    <option value="รถบรรทุกหกล้อ">รถบรรทุกหกล้อ</option>
                    <option value="รถกระบะขนส่ง">รถกระบะขนส่ง</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-medium">กลุ่มสัญญา</label>
                  <select
                    value={formData.contractGroup}
                    onChange={(e) => setFormData({ ...formData, contractGroup: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white focus:outline-none focus:border-sky-500"
                  >
                    <option value="COD-CLEAN/FUEL-SOUTH">COD-CLEAN/FUEL-SOUTH</option>
                    <option value="STO/COD-AVIA-SOUTH">STO/COD-AVIA-SOUTH</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">พนักงานขับรถประจำคัน</label>
                <input
                  type="text"
                  placeholder="เช่น นายสมชาย ใจดี"
                  value={formData.driverName}
                  onChange={(e) => setFormData({ ...formData, driverName: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1 font-medium">ระยะทางสะสม (km)</label>
                  <input
                    type="number"
                    value={formData.totalMileageKm}
                    onChange={(e) => setFormData({ ...formData, totalMileageKm: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white focus:outline-none focus:border-sky-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-medium">วันที่ตรวจสภาพล่าสุด</label>
                  <input
                    type="date"
                    value={formData.lastInspectionDate}
                    onChange={(e) => setFormData({ ...formData, lastInspectionDate: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-medium">สถานะตัวรถ</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white focus:outline-none focus:border-sky-500"
                >
                  <option value="พร้อมใช้งาน">พร้อมใช้งาน</option>
                  <option value="เข้าศูนย์ซ่อม">เข้าศูนย์ซ่อม</option>
                  <option value="เฝ้าระวัง">เฝ้าระวัง</option>
                </select>
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg font-semibold transition-colors cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-lg font-semibold transition-colors flex items-center space-x-1 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>บันทึกข้อมูล</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Single Delete Confirmation Modal */}
      {deletingPlate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-sm w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center space-x-3 text-rose-400">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h3 className="font-bold text-white text-base">ยืนยันการลบยานพาหนะ</h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              คุณต้องการลบข้อมูลรถทะเบียน <strong className="text-white font-mono">{deletingPlate}</strong> ใช่หรือไม่? ระบบจะบันทึกสถานะก่อนลบไว้ และท่านสามารถกดย้อนกลับ (Undo) เพื่อดึงข้อมูลคืนได้เสมอ
            </p>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setDeletingPlate(null)}
                className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                onClick={() => handleDeleteVehicle(deletingPlate)}
                className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center space-x-1 shadow-md shadow-rose-950/50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>ยืนยันการลบข้อมูลจริง</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Delete Confirmation Modal */}
      {isBulkDeleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-md w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center space-x-3 text-rose-400">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h3 className="font-bold text-white text-base">ยืนยันการลบยานพาหนะแบบกลุ่ม</h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              คุณกำลังจะลบข้อมูลยานพาหนะจำนวน <strong className="text-rose-400 text-sm font-bold">{selectedPlates.length} รายการ</strong> ออกจากระบบจริง (ระบบจะเก็บสถานะย้อนกลับ Undo เผื่อกรณีลบผิดพลาด)
            </p>
            <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 max-h-36 overflow-y-auto text-xs space-y-1 font-mono text-slate-300">
              <div className="text-[11px] text-slate-500 font-sans mb-1 font-semibold">รายการทะเบียนที่จะถูกลบ:</div>
              {selectedPlates.map((p) => (
                <div key={p} className="flex items-center text-rose-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mr-2"></span>
                  {p}
                </div>
              ))}
            </div>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setIsBulkDeleteModalOpen(false)}
                className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleBulkDelete}
                className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-bold transition-colors flex items-center space-x-1.5 shadow-lg shadow-rose-950/50 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>ยืนยันลบ {selectedPlates.length} รายการ</span>
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Clear All Data Modal */}
      {isClearAllModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 shadow-2xl space-y-4 text-slate-900">
            <div className="flex items-center space-x-3 text-rose-700">
              <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-lg">
                <AlertTriangle className="w-6 h-6 text-rose-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">ล้างข้อมูลยานพาหนะทั้งหมด ({systemName})?</h3>
                <p className="text-xs text-slate-600 mt-0.5 font-medium">ยืนยันการลบข้อมูลทะเบียนรถและระยะทางวิ่งสะสมทั้งหมด</p>
              </div>
            </div>
            <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-200 leading-relaxed font-medium">
              ระบบจะทำการลบข้อมูลรายการยานพาหนะสะสมทั้งหมดออก ({fleetList.length} รายการ) การดำเนินการนี้ไม่สามารถย้อนกลับได้ คุณต้องการดำเนินการต่อหรือไม่?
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
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold cursor-pointer transition-colors shadow-sm flex items-center space-x-1.5"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>ยืนยันล้างข้อมูลทั้งหมด</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Fleet Import Preview Modal */}
      {isImportModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="bg-slate-950 p-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-violet-500/10 text-violet-400 rounded-xl border border-violet-500/20">
                  <Upload className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    ตรวจสอบข้อมูลยานพาหนะที่อ่านพบจากไฟล์ ({rawImportedFleet.length} รายการ)
                  </h3>
                  <p className="text-xs text-slate-400">
                    ไฟล์: <span className="text-sky-400 font-medium">{uploadedFileName}</span>
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsImportModalOpen(false)}
                className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-5 overflow-y-auto space-y-4 flex-1">
              {/* Mode Selector */}
              <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="text-xs text-slate-300">
                  <span className="font-bold text-white block mb-0.5">รูปแบบการบันทึกข้อมูล:</span>
                  เลือกเพิ่มต่อท้ายข้อมูลที่มีอยู่ หรือทดแทนรายการยานพาหนะเดิมทั้งหมด
                </div>

                <div className="flex items-center space-x-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setImportFleetMode('append')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition-all ${
                      importFleetMode === 'append'
                        ? 'bg-sky-600 text-white border-sky-500 shadow-xs'
                        : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                    }`}
                  >
                    ➕ เพิ่มต่อท้าย (Append)
                  </button>
                  <button
                    type="button"
                    onClick={() => setImportFleetMode('replace')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition-all ${
                      importFleetMode === 'replace'
                        ? 'bg-rose-600 text-white border-rose-500 shadow-xs'
                        : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                    }`}
                  >
                    🔄 แทนที่ทั้งหมด (Replace)
                  </button>
                </div>
              </div>

              {/* Table Preview */}
              <div className="border border-slate-800 rounded-xl overflow-hidden">
                <div className="max-h-80 overflow-y-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-950 text-slate-300 font-bold sticky top-0 border-b border-slate-800">
                      <tr>
                        <th className="p-3">#</th>
                        <th className="p-3">ป้ายทะเบียน</th>
                        <th className="p-3">พนักงานขับรถ (พขร.)</th>
                        <th className="p-3">ประเภทรถ</th>
                        <th className="p-3">กลุ่มสัญญา</th>
                        <th className="p-3 text-right">ไมล์สะสม (กม.)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-slate-200">
                      {rawImportedFleet.map((v, i) => (
                        <tr key={i} className="hover:bg-slate-800/40 transition-colors">
                          <td className="p-3 text-slate-500 font-medium">{i + 1}</td>
                          <td className="p-3 font-bold text-sky-400">{v.plate}</td>
                          <td className="p-3 text-slate-200">{v.driverName || '-'}</td>
                          <td className="p-3 text-slate-300">{v.type}</td>
                          <td className="p-3">
                            <span className="px-2 py-0.5 bg-slate-800 border border-slate-700 rounded text-[11px] font-semibold text-slate-300">
                              {v.contractGroup}
                            </span>
                          </td>
                          <td className="p-3 text-right font-mono font-semibold text-slate-300">
                            {v.totalMileageKm.toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
              <span className="text-xs text-slate-400">
                พบยานพาหนะพร้อมบันทึก <span className="font-bold text-emerald-400">{rawImportedFleet.length}</span> คัน
              </span>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setIsImportModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-bold cursor-pointer transition-colors"
                >
                  ยกเลิก
                </button>
                <button
                  onClick={handleConfirmFleetImport}
                  className="px-5 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-lg text-xs font-bold cursor-pointer transition-colors shadow-md flex items-center space-x-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>ยืนยันบันทึกข้อมูลเข้าฐานข้อมูล</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
