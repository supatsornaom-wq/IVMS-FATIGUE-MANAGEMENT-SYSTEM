import React, { useState, useMemo } from 'react';
import * as XLSX from 'xlsx';
import {
  Route,
  Plus,
  FileSpreadsheet,
  Download,
  Search,
  Filter,
  Trash2,
  Edit,
  Truck,
  MapPin,
  CheckCircle2,
  Clock,
  AlertCircle,
  XCircle,
  X,
  FileUp,
  LayoutGrid,
  Table as TableIcon,
  BarChart3,
  Calendar,
  Layers,
  ChevronRight,
  Copy,
  Check,
  UserCheck,
  RotateCcw,
  Paperclip,
  Upload,
  FileText
} from 'lucide-react';
import { TruckShipmentRecord } from '../types';
import { SHEStorage } from '../utils/storage';

interface TruckShipmentViewProps {
  shipments: TruckShipmentRecord[];
  onUpdateShipments: (updated: TruckShipmentRecord[]) => void;
}

const MONTH_NAMES_TH = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
];

const MONTH_SHORT_TH = [
  'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
  'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
];

const MONTH_CODES = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

const MONTH_SHORT_MAP: { [key: string]: number } = {
  'JAN': 1, 'FEB': 2, 'MAR': 3, 'APR': 4, 'MAY': 5, 'JUN': 6,
  'JUL': 7, 'AUG': 8, 'SEP': 9, 'OCT': 10, 'NOV': 11, 'DEC': 12
};

export const TruckShipmentView: React.FC<TruckShipmentViewProps> = ({
  shipments,
  onUpdateShipments,
}) => {
  // View mode tab: 'cards' | 'matrix' | 'table'
  const [viewMode, setViewMode] = useState<'cards' | 'matrix' | 'table'>('cards');

  // Filter States
  const [filterFleet, setFilterFleet] = useState<string>('ALL');
  const [filterYear, setFilterYear] = useState<number>(2026);
  const [filterMonth, setFilterMonth] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Modals
  const [isAddEditModalOpen, setIsAddEditModalOpen] = useState<boolean>(false);
  const [editingRecord, setEditingRecord] = useState<TruckShipmentRecord | null>(null);
  
  const [isImportModalOpen, setIsImportModalOpen] = useState<boolean>(false);
  const [importType, setImportType] = useState<'trips' | 'monthly_matrix'>('monthly_matrix');
  const [importText, setImportText] = useState<string>('');
  const [copiedTemplate, setCopiedTemplate] = useState<boolean>(false);
  const [attachedFileName, setAttachedFileName] = useState<string>('');
  const [attachedFileSize, setAttachedFileSize] = useState<string>('');
  const [isLoadingFile, setIsLoadingFile] = useState<boolean>(false);

  const [isBatchMonthModalOpen, setIsBatchMonthModalOpen] = useState<boolean>(false);
  const [batchMonth, setBatchMonth] = useState<number>(8); // August
  const [batchYear, setBatchYear] = useState<number>(2026);
  const [batchTripCounts, setBatchTripCounts] = useState<{ [plate: string]: number }>({});

  // Single Form State
  const [formData, setFormData] = useState<Partial<TruckShipmentRecord>>({
    shipmentNo: '',
    date: new Date().toISOString().split('T')[0],
    contractGroup: 'COD-CLEAN/FUEL-SOUTH',
    plate: '',
    trailerPlate: '',
    driverName: '',
    origin: 'คลังน้ำมันสุราษฎร์ธานี',
    destination: 'สถานีบริการน้ำมันหาดใหญ่',
    productType: 'น้ำมันดีเซล B7',
    tripCount: 1,
    distanceKm: 200,
    fuelUsedLiters: 60,
    status: 'เสร็จสิ้น',
    notes: '',
  });

  // Unique Truck Plates List
  const uniqueTruckPlates = useMemo(() => {
    const DEFAULT_FLEET_TRUCKS = [
      { plate: 'นศ.70-5832', contractGroup: 'COD-CLEAN/FUEL-SOUTH', driverName: 'นายสมชาย ดีงาม', trailerPlate: 'นศ.70-3801' },
      { plate: 'นศ.70-5903', contractGroup: 'STO/COD-AVIA-SOUTH', driverName: 'นายวิชัย มีสุข', trailerPlate: 'นศ.70-3812' },
      { plate: 'นศ.70-5599', contractGroup: 'COD-CLEAN/FUEL-SOUTH', driverName: 'นายประเสริฐ ชัยเจริญ', trailerPlate: 'นศ.70-3815' },
      { plate: 'นศ.70-5823', contractGroup: 'STO/COD-AVIA-SOUTH', driverName: 'นายอนันต์ บุญหลาย', trailerPlate: 'นศ.70-3820' },
      { plate: 'นศ.70-5842', contractGroup: 'COD-CLEAN/FUEL-SOUTH', driverName: 'นายกิตติศักดิ์ แก้วมณี', trailerPlate: 'นศ.70-3825' },
      { plate: 'นศ.70-5894', contractGroup: 'COD-CLEAN/FUEL-SOUTH', driverName: 'นายณรงค์วิทย์ ศรีสวัสดิ์', trailerPlate: 'นศ.70-3830' },
    ];

    const map = new Map<string, { plate: string; contractGroup: string; driverName: string; trailerPlate?: string }>();
    shipments.forEach((s) => {
      if (s.plate && !map.has(s.plate)) {
        map.set(s.plate, {
          plate: s.plate,
          contractGroup: s.contractGroup || 'COD-CLEAN/FUEL-SOUTH',
          driverName: s.driverName || 'พนักงานขับรถ',
          trailerPlate: s.trailerPlate || '',
        });
      }
    });

    DEFAULT_FLEET_TRUCKS.forEach((t) => {
      if (!map.has(t.plate)) {
        map.set(t.plate, t);
      }
    });

    return Array.from(map.values());
  }, [shipments]);

  // Clear / Reset All Shipments to 0
  const handleClearAllShipments = () => {
    if (confirm('คุณต้องการลบข้อมูลเที่ยววิ่งทั้งหมด และรีเซ็ตสถิติเที่ยววิ่งเป็น 0 หรือไม่?')) {
      onUpdateShipments([]);
      SHEStorage.setTruckShipments([]);
      alert('ลบข้อมูลเที่ยววิ่งเรียบร้อยแล้ว สถิติทั้งหมดถูกรีเซ็ตเป็น 0');
    }
  };

  // Filtered Shipments
  const filteredShipments = useMemo(() => {
    return shipments.filter((item) => {
      if (filterFleet !== 'ALL' && item.contractGroup !== filterFleet) return false;
      if (filterYear !== 0 && item.year !== filterYear) return false;
      if (filterMonth !== 'ALL') {
        const itemMonthNo = item.monthNo || (MONTH_SHORT_MAP[item.month] || 0);
        const targetMonthNo = MONTH_SHORT_MAP[filterMonth] || 0;
        if (targetMonthNo > 0 && itemMonthNo !== targetMonthNo) return false;
      }
      if (filterStatus !== 'ALL' && item.status !== filterStatus) return false;
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const matchShipment = item.shipmentNo?.toLowerCase().includes(q);
        const matchPlate = item.plate?.toLowerCase().includes(q);
        const matchDriver = item.driverName?.toLowerCase().includes(q);
        const matchOrigin = item.origin?.toLowerCase().includes(q);
        const matchDest = item.destination?.toLowerCase().includes(q);
        if (!matchShipment && !matchPlate && !matchDriver && !matchOrigin && !matchDest) {
          return false;
        }
      }
      return true;
    });
  }, [shipments, filterFleet, filterYear, filterMonth, filterStatus, searchTerm]);

  // Grouped Truck Summary Cards (ทะเบียนรถ + สถิติเที่ยววิ่ง 12 เดือน)
  const truckCardsData = useMemo(() => {
    // Group shipments by Truck Plate for the selected Year & Contract Filter
    const plateMap: {
      [plate: string]: {
        plate: string;
        trailerPlate?: string;
        contractGroup: string;
        driverName: string;
        totalTrips: number;
        totalDistance: number;
        monthlyTrips: number[]; // 12 months (0-indexed)
        lastDate: string;
        latestOrigin: string;
        latestDest: string;
        recordsCount: number;
      };
    } = {};

    // First ensure all known plates are present
    uniqueTruckPlates.forEach((t) => {
      if (filterFleet !== 'ALL' && t.contractGroup !== filterFleet) return;
      plateMap[t.plate] = {
        plate: t.plate,
        trailerPlate: t.trailerPlate,
        contractGroup: t.contractGroup,
        driverName: t.driverName,
        totalTrips: 0,
        totalDistance: 0,
        monthlyTrips: new Array(12).fill(0),
        lastDate: '',
        latestOrigin: '',
        latestDest: '',
        recordsCount: 0,
      };
    });

    // Aggregate filtered year shipments
    shipments.forEach((s) => {
      if (filterYear !== 0 && s.year !== filterYear) return;
      if (filterFleet !== 'ALL' && s.contractGroup !== filterFleet) return;
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const matchPlate = s.plate?.toLowerCase().includes(q);
        const matchDriver = s.driverName?.toLowerCase().includes(q);
        if (!matchPlate && !matchDriver) return;
      }

      if (!plateMap[s.plate]) {
        plateMap[s.plate] = {
          plate: s.plate,
          trailerPlate: s.trailerPlate || '',
          contractGroup: s.contractGroup || 'COD-CLEAN/FUEL-SOUTH',
          driverName: s.driverName || 'พนักงานขับรถ',
          totalTrips: 0,
          totalDistance: 0,
          monthlyTrips: new Array(12).fill(0),
          lastDate: '',
          latestOrigin: '',
          latestDest: '',
          recordsCount: 0,
        };
      }

      const mIndex = (s.monthNo || MONTH_SHORT_MAP[s.month] || 1) - 1;
      const trips = Number(s.tripCount) || 1;
      const dist = Number(s.distanceKm) || 0;

      if (mIndex >= 0 && mIndex < 12) {
        plateMap[s.plate].monthlyTrips[mIndex] += trips;
      }
      plateMap[s.plate].totalTrips += trips;
      plateMap[s.plate].totalDistance += dist;
      plateMap[s.plate].recordsCount += 1;

      if (s.driverName && s.driverName !== 'พนักงานขับรถ') {
        plateMap[s.plate].driverName = s.driverName;
      }
      if (s.trailerPlate) {
        plateMap[s.plate].trailerPlate = s.trailerPlate;
      }
      if (!plateMap[s.plate].lastDate || s.date > plateMap[s.plate].lastDate) {
        plateMap[s.plate].lastDate = s.date;
        plateMap[s.plate].latestOrigin = s.origin;
        plateMap[s.plate].latestDest = s.destination;
      }
    });

    return Object.values(plateMap).sort((a, b) => b.totalTrips - a.totalTrips);
  }, [shipments, uniqueTruckPlates, filterYear, filterFleet, searchTerm]);

  // Overall KPIs
  const stats = useMemo(() => {
    const totalTrips = filteredShipments.reduce((sum, item) => sum + (Number(item.tripCount) || 1), 0);
    const totalDistance = filteredShipments.reduce((sum, item) => sum + (Number(item.distanceKm) || 0), 0);
    const activeTrucks = new Set(filteredShipments.map((item) => item.plate)).size;
    const completedShipments = filteredShipments.filter((item) => item.status === 'เสร็จสิ้น').length;
    return { totalTrips, totalDistance, activeTrucks, completedShipments };
  }, [filteredShipments]);

  // Open Add Modal
  const handleOpenAddModal = () => {
    const nextNo = shipments.length + 1;
    const autoNo = `SHP-2026-${String(nextNo).padStart(3, '0')}`;
    setEditingRecord(null);
    setFormData({
      shipmentNo: autoNo,
      date: new Date().toISOString().split('T')[0],
      contractGroup: filterFleet !== 'ALL' ? filterFleet : 'COD-CLEAN/FUEL-SOUTH',
      plate: '',
      trailerPlate: '',
      driverName: '',
      origin: 'คลังน้ำมันสุราษฎร์ธานี',
      destination: 'สถานีบริการน้ำมัน',
      productType: 'น้ำมันดีเซล B7',
      tripCount: 1,
      distanceKm: 200,
      fuelUsedLiters: 60,
      status: 'เสร็จสิ้น',
      notes: '',
    });
    setIsAddEditModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEditModal = (record: TruckShipmentRecord) => {
    setEditingRecord(record);
    setFormData({ ...record });
    setIsAddEditModalOpen(true);
  };

  // Save Add / Edit
  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.shipmentNo || !formData.plate || !formData.date) {
      alert('กรุณากรอกข้อมูลเลขที่ Shipment, ทะเบียนรถ และวันที่');
      return;
    }

    const eventDate = new Date(formData.date || '');
    const monthNo = eventDate.getMonth() + 1;
    const year = eventDate.getFullYear();
    const monthCode = MONTH_CODES[monthNo - 1] || 'JAN';

    if (editingRecord) {
      const updated = shipments.map((item) =>
        item.id === editingRecord.id
          ? {
              ...item,
              ...formData,
              year,
              monthNo,
              month: monthCode,
            } as TruckShipmentRecord
          : item
      );
      onUpdateShipments(updated);
      SHEStorage.setTruckShipments(updated);
    } else {
      const newRecord: TruckShipmentRecord = {
        id: `shp-${Date.now()}`,
        shipmentNo: formData.shipmentNo || `SHP-${Date.now()}`,
        date: formData.date || new Date().toISOString().split('T')[0],
        month: monthCode,
        year,
        monthNo,
        contractGroup: formData.contractGroup || 'COD-CLEAN/FUEL-SOUTH',
        plate: formData.plate || 'นศ.70-0000',
        trailerPlate: formData.trailerPlate || '',
        driverName: formData.driverName || 'พนักงานขับรถ',
        origin: formData.origin || 'คลังน้ำมัน',
        destination: formData.destination || 'สถานีบริการ',
        productType: formData.productType || 'น้ำมันเชื้อเพลิง',
        tripCount: Number(formData.tripCount) || 1,
        distanceKm: Number(formData.distanceKm) || 0,
        fuelUsedLiters: Number(formData.fuelUsedLiters) || 0,
        status: (formData.status as any) || 'เสร็จสิ้น',
        importedAt: new Date().toLocaleString('th-TH'),
        notes: formData.notes || '',
      };
      const updated = [newRecord, ...shipments];
      onUpdateShipments(updated);
      SHEStorage.setTruckShipments(updated);
    }
    setIsAddEditModalOpen(false);
  };

  // Delete Record
  const handleDeleteRecord = (id: string) => {
    if (confirm('คุณต้องการลบรายการเที่ยววิ่ง Truck Shipment นี้ใช่หรือไม่?')) {
      const updated = shipments.filter((item) => item.id !== id);
      onUpdateShipments(updated);
      SHEStorage.setTruckShipments(updated);
    }
  };

  // Export CSV
  const handleExportCSV = () => {
    let csv = '\uFEFF';
    csv += 'เลขที่ Shipment,วันที่,กลุ่มสัญญา,ทะเบียนหัว,ทะเบียนหาง,พนักงานขับรถ,ต้นทาง,ปลายทาง,ประเภทสินค้า,เที่ยววิ่ง,ระยะทาง(กม.),สถานะ,หมายเหตุ\n';
    filteredShipments.forEach((item) => {
      csv += `"${item.shipmentNo}","${item.date}","${item.contractGroup}","${item.plate}","${item.trailerPlate || ''}","${item.driverName}","${item.origin}","${item.destination}","${item.productType || ''}",${item.tripCount},${item.distanceKm || 0},"${item.status}","${item.notes || ''}"\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `truck_shipments_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Open Quick Batch Monthly Entry Modal
  const handleOpenBatchMonthModal = () => {
    const initialCounts: { [plate: string]: number } = {};
    truckCardsData.forEach((tc) => {
      const currentCount = tc.monthlyTrips[batchMonth - 1] || 0;
      initialCounts[tc.plate] = currentCount;
    });
    setBatchTripCounts(initialCounts);
    setIsBatchMonthModalOpen(true);
  };

  // Save Quick Batch Monthly Entries
  const handleSaveBatchMonth = () => {
    const monthCode = MONTH_CODES[batchMonth - 1] || 'AUG';
    const monthName = MONTH_NAMES_TH[batchMonth - 1];
    const newRecords: TruckShipmentRecord[] = [];

    Object.entries(batchTripCounts).forEach(([plate, count], idx) => {
      const tripNum = Number(count);
      if (tripNum > 0) {
        const truckInfo = uniqueTruckPlates.find((t) => t.plate === plate);
        const contractGroup = truckInfo?.contractGroup || 'COD-CLEAN/FUEL-SOUTH';
        const driverName = truckInfo?.driverName || 'พนักงานขับรถ';
        const trailerPlate = truckInfo?.trailerPlate || '';

        newRecords.push({
          id: `shp-batch-${batchYear}-${batchMonth}-${plate}-${Date.now()}`,
          shipmentNo: `SHP-BATCH-${batchYear}${String(batchMonth).padStart(2, '0')}-${idx + 1}`,
          date: `${batchYear}-${String(batchMonth).padStart(2, '0')}-01`,
          month: monthCode,
          year: batchYear,
          monthNo: batchMonth,
          contractGroup,
          plate,
          trailerPlate,
          driverName,
          origin: 'คลังน้ำมันหลัก',
          destination: 'สถานีบริการ / ลูกค้า',
          productType: 'น้ำมันเชื้อเพลิง',
          tripCount: Number(count),
          distanceKm: Number(count) * 220, // Estimated avg km
          fuelUsedLiters: Number(count) * 65,
          status: 'เสร็จสิ้น',
          importedAt: new Date().toLocaleString('th-TH'),
          notes: `บันทึกเที่ยววิ่งรวมประจำเดือน ${monthName} ${batchYear}`,
        });
      }
    });

    if (newRecords.length > 0) {
      const updated = [...newRecords, ...shipments];
      onUpdateShipments(updated);
      SHEStorage.setTruckShipments(updated);
      alert(`บันทึกเที่ยววิ่งรายเดือน (${monthName} ${batchYear}) สำเร็จจำนวน ${newRecords.length} ทะเบียนรถ!`);
      setIsBatchMonthModalOpen(false);
    } else {
      alert('กรุณาระบุเที่ยววิ่งสำหรับอย่างน้อย 1 ทะเบียนรถ');
    }
  };

  // Parse line to columns with auto-delimiter detection (comma, tab, semicolon, pipe)
  const parseLineToCols = (line: string): string[] => {
    let delimiter = ',';
    if (line.includes('\t')) delimiter = '\t';
    else if (line.includes(';') && !line.includes(',')) delimiter = ';';
    else if (line.includes('|') && !line.includes(',')) delimiter = '|';
    return line.split(delimiter).map((c) => c.trim().replace(/^["']|["']$/g, ''));
  };

  // Universal File Reader Handler (Supports .csv, .xlsx, .xls, .txt, .tsv, .json, .dat, .ods, etc.)
  const handleFileSelect = async (file: File) => {
    if (!file) return;
    setIsLoadingFile(true);
    setAttachedFileName(file.name);
    const fileSizeKb = (file.size / 1024).toFixed(1);
    setAttachedFileSize(`${fileSizeKb} KB`);

    try {
      const arrayBuffer = await file.arrayBuffer();
      let parsedText = '';

      // 1. Try parsing with SheetJS (XLSX) first for spreadsheet/structured files
      try {
        const workbook = XLSX.read(arrayBuffer, { type: 'array' });
        if (workbook && workbook.SheetNames.length > 0) {
          const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
          parsedText = XLSX.utils.sheet_to_csv(firstSheet, { FS: ',' });
        }
      } catch (xlsxErr) {
        console.warn('XLSX read failed, attempting plain text reader:', xlsxErr);
      }

      // 2. Fallback to raw text or JSON if XLSX didn't produce content
      if (!parsedText || !parsedText.trim()) {
        const text = await file.text();
        if (file.name.toLowerCase().endsWith('.json')) {
          try {
            const jsonObj = JSON.parse(text);
            if (Array.isArray(jsonObj) && jsonObj.length > 0 && typeof jsonObj[0] === 'object') {
              const keys = Object.keys(jsonObj[0]);
              const header = keys.join(',');
              const rows = jsonObj.map((obj) =>
                keys.map((k) => String(obj[k] ?? '').replace(/,/g, ' ')).join(',')
              );
              parsedText = [header, ...rows].join('\n');
            } else {
              parsedText = text;
            }
          } catch {
            parsedText = text;
          }
        } else {
          parsedText = text;
        }
      }

      if (parsedText && parsedText.trim()) {
        setImportText(parsedText.trim());
      } else {
        alert(`ไม่พบข้อมูลในไฟล์ ${file.name}`);
      }
    } catch (err) {
      console.error('File read error:', err);
      alert(`ไม่สามารถอ่านไฟล์ ${file.name} ได้: ${(err as Error).message}`);
    } finally {
      setIsLoadingFile(false);
    }
  };

  // Handle Import Process
  const handleImportData = () => {
    if (!importText.trim()) {
      alert('กรุณาป้อนข้อมูล CSV หรือแนบไฟล์ข้อมูลนำเข้า');
      return;
    }
    const lines = importText.trim().split('\n').filter((l) => l.trim().length > 0);
    const newRecords: TruckShipmentRecord[] = [];

    if (importType === 'trips') {
      // Import Individual Trips CSV / File
      lines.forEach((line, idx) => {
        if (idx === 0 && (line.includes('Shipment') || line.includes('วันที่') || line.includes('ทะเบียน'))) {
          return;
        }
        const cols = parseLineToCols(line);
        if (cols.length >= 3) {
          const shipmentNo = cols[0] || `SHP-IMP-${Date.now()}-${idx}`;
          const dateStr = cols[1] || new Date().toISOString().split('T')[0];
          const eventDate = new Date(dateStr);
          const monthNo = isNaN(eventDate.getTime()) ? 8 : eventDate.getMonth() + 1;
          const year = isNaN(eventDate.getTime()) ? 2026 : eventDate.getFullYear();

          newRecords.push({
            id: `shp-imp-${Date.now()}-${idx}`,
            shipmentNo,
            date: dateStr,
            month: MONTH_CODES[monthNo - 1] || 'AUG',
            year,
            monthNo,
            contractGroup: cols[2] || 'COD-CLEAN/FUEL-SOUTH',
            plate: cols[3] || 'นศ.70-0000',
            trailerPlate: cols[4] || '',
            driverName: cols[5] || 'พนักงานขับรถ',
            origin: cols[6] || 'คลังน้ำมัน',
            destination: cols[7] || 'สถานีบริการ',
            productType: cols[8] || 'น้ำมันดีเซล B7',
            tripCount: Number(cols[9]) || 1,
            distanceKm: Number(cols[10]) || 150,
            fuelUsedLiters: Number(cols[11]) || 45,
            status: (cols[12] as any) || 'เสร็จสิ้น',
            importedAt: new Date().toLocaleString('th-TH'),
            notes: cols[13] || '',
          });
        }
      });
    } else {
      // Import Monthly Trip Matrix CSV / File (Plate, ContractGroup, Driver, Year, Jan, Feb, Mar, Apr, May, Jun, Jul, Aug, Sep, Oct, Nov, Dec)
      lines.forEach((line, idx) => {
        if (idx === 0 && (line.includes('Plate') || line.includes('ทะเบียน') || line.includes('Jan'))) {
          return;
        }
        const cols = parseLineToCols(line);
        if (cols.length >= 4) {
          const plate = cols[0];
          const contractGroup = cols[1] || 'COD-CLEAN/FUEL-SOUTH';
          const driverName = cols[2] || 'พนักงานขับรถ';
          const year = Number(cols[3]) || 2026;

          // Months Jan - Dec are cols[4] to cols[15]
          for (let m = 1; m <= 12; m++) {
            const tripVal = Number(cols[3 + m]) || 0;
            if (tripVal > 0) {
              const monthCode = MONTH_CODES[m - 1];
              const monthName = MONTH_NAMES_TH[m - 1];
              newRecords.push({
                id: `shp-mimp-${plate}-${year}-${m}-${Date.now()}-${idx}`,
                shipmentNo: `SHP-${year}${String(m).padStart(2, '0')}-${plate.replace(/[^0-9]/g, '')}`,
                date: `${year}-${String(m).padStart(2, '0')}-01`,
                month: monthCode,
                year,
                monthNo: m,
                contractGroup,
                plate,
                trailerPlate: '',
                driverName,
                origin: 'คลังน้ำมันหลัก',
                destination: 'สถานีบริการ / ลูกค้า',
                productType: 'น้ำมันเชื้อเพลิง',
                tripCount: tripVal,
                distanceKm: tripVal * 250,
                fuelUsedLiters: tripVal * 70,
                status: 'เสร็จสิ้น',
                importedAt: new Date().toLocaleString('th-TH'),
                notes: `นำเข้าสรุปเที่ยววิ่งรายเดือน ${monthName} ${year}`,
              });
            }
          }
        }
      });
    }

    if (newRecords.length > 0) {
      const updated = [...newRecords, ...shipments];
      onUpdateShipments(updated);
      SHEStorage.setTruckShipments(updated);
      alert(`นำเข้าข้อมูลเที่ยววิ่งสำเร็จจำนวน ${newRecords.length} รายการ!`);
      setIsImportModalOpen(false);
      setImportText('');
      setAttachedFileName('');
      setAttachedFileSize('');
    } else {
      alert('ไม่พบรูปแบบข้อมูลที่ถูกต้อง กรุณาตรวจสอบรูปแบบไฟล์หรือข้อมูล CSV');
    }
  };

  // Copy Sample CSV Template
  const handleCopyTemplate = () => {
    let template = '';
    if (importType === 'trips') {
      template = `ShipmentNo, Date, ContractGroup, Plate, TrailerPlate, DriverName, Origin, Destination, ProductType, Trips, DistanceKm, FuelLiters, Status, Notes
SHP-2026-101, 2026-08-01, COD-CLEAN/FUEL-SOUTH, นศ.70-5832, นศ.70-3801, นายสมชาย ดีงาม, คลังสุราษฎร์ธานี, หาดใหญ่, น้ำมันดีเซล B7, 2, 310, 95, เสร็จสิ้น, ขนส่งตามแผน
SHP-2026-102, 2026-08-02, STO/COD-AVIA-SOUTH, นศ.70-5903, นศ.70-3812, นายวิชัย มีสุข, คลังสงขลา, สนามบินภูเก็ต (HKT), น้ำมันเครื่องบิน Jet A-1, 1, 420, 130, เสร็จสิ้น, ขนส่งปกติ`;
    } else {
      template = `Plate, ContractGroup, DriverName, Year, Jan, Feb, Mar, Apr, May, Jun, Jul, Aug, Sep, Oct, Nov, Dec
นศ.70-5832, COD-CLEAN/FUEL-SOUTH, นายสมชาย ดีงาม, 2026, 14, 18, 16, 20, 15, 19, 22, 5, 0, 0, 0, 0
นศ.70-5903, STO/COD-AVIA-SOUTH, นายวิชัย มีสุข, 2026, 12, 14, 18, 15, 16, 13, 17, 3, 0, 0, 0, 0
นศ.70-5599, COD-CLEAN/FUEL-SOUTH, นายประเสริฐ ชัยเจริญ, 2026, 15, 12, 18, 14, 16, 17, 21, 0, 0, 0, 0, 0`;
    }
    navigator.clipboard.writeText(template);
    setCopiedTemplate(true);
    setTimeout(() => setCopiedTemplate(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white rounded-2xl p-6 shadow-xl border border-slate-700/80 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center space-x-3">
              <div className="w-11 h-11 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-400 shadow-inner">
                <Route className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl md:text-2xl font-black tracking-tight text-white flex items-center gap-2">
                  <span>5. ข้อมูลเที่ยววิ่ง Truck Shipment</span>
                  <span className="text-xs bg-amber-500/20 text-amber-300 font-bold px-2.5 py-0.5 rounded-full border border-amber-400/30">
                    Truck Fleet Logistics
                  </span>
                </h1>
                <p className="text-xs text-slate-300 font-medium mt-1">
                  ระบบบริหารสถิติเที่ยววิ่งขนส่งรายทะเบียน แยกตามกลุ่มงาน และสรุปจำนวนเที่ยววิ่งรายเดือน (ม.ค. - ธ.ค.)
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleOpenAddModal}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-3.5 py-2 rounded-xl text-xs flex items-center space-x-1.5 shadow-md transition-all cursor-pointer border border-amber-400"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>+ เพิ่มเที่ยววิ่ง</span>
            </button>

            <button
              onClick={handleOpenBatchMonthModal}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-3.5 py-2 rounded-xl text-xs flex items-center space-x-1.5 shadow-sm transition-all cursor-pointer border border-indigo-400"
            >
              <Calendar className="w-4 h-4" />
              <span>บันทึกเที่ยววิ่งรายเดือนด่วน</span>
            </button>

            <button
              onClick={() => setIsImportModalOpen(true)}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-3.5 py-2 rounded-xl text-xs flex items-center space-x-1.5 shadow-sm transition-all cursor-pointer border border-emerald-400"
            >
              <FileUp className="w-4 h-4" />
              <span>นำเข้าข้อมูล (Import)</span>
            </button>

            <button
              onClick={handleExportCSV}
              className="bg-slate-700/80 hover:bg-slate-700 text-slate-100 font-bold px-3.5 py-2 rounded-xl text-xs flex items-center space-x-1.5 shadow-sm transition-all cursor-pointer border border-slate-600"
            >
              <Download className="w-4 h-4" />
              <span>ส่งออก (CSV)</span>
            </button>

            <button
              onClick={handleClearAllShipments}
              className="bg-rose-600/90 hover:bg-rose-500 text-white font-bold px-3.5 py-2 rounded-xl text-xs flex items-center space-x-1.5 shadow-sm transition-all cursor-pointer border border-rose-400"
              title="ลบข้อมูลเที่ยววิ่งทั้งหมด และรีเซ็ตเป็น 0"
            >
              <RotateCcw className="w-4 h-4" />
              <span>รีเซ็ตเที่ยววิ่งเป็น 0</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Trips Card */}
        <div className="bg-gradient-to-br from-amber-50 via-amber-100/60 to-orange-50 border border-amber-300 rounded-2xl p-4 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs text-amber-900 font-extrabold flex items-center space-x-1">
              <Truck className="w-4 h-4 text-amber-700" />
              <span>จำนวนเที่ยววิ่งรวม (Total Trips)</span>
            </p>
            <p className="text-3xl font-black text-amber-950 mt-1 font-mono">
              {stats.totalTrips.toLocaleString()} <span className="text-sm font-bold">เที่ยว</span>
            </p>
            <p className="text-[11px] text-amber-800 font-medium mt-0.5">ปี {filterYear === 0 ? 'ทั้งหมด' : filterYear}</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-bold shadow-sm shrink-0">
            <Route className="w-6 h-6" />
          </div>
        </div>

        {/* Total Distance Card */}
        <div className="bg-gradient-to-br from-indigo-50 via-indigo-100/60 to-sky-50 border border-indigo-300 rounded-2xl p-4 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs text-indigo-900 font-extrabold flex items-center space-x-1">
              <MapPin className="w-4 h-4 text-indigo-700" />
              <span>ระยะทางขนส่งรวม (Total Distance)</span>
            </p>
            <p className="text-3xl font-black text-indigo-950 mt-1 font-mono">
              {stats.totalDistance.toLocaleString()} <span className="text-sm font-bold">กม.</span>
            </p>
            <p className="text-[11px] text-indigo-800 font-medium mt-0.5">ระยะทางรวมสะสม</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold shadow-sm shrink-0">
            <MapPin className="w-6 h-6" />
          </div>
        </div>

        {/* Active Trucks Card */}
        <div className="bg-gradient-to-br from-cyan-50 via-cyan-100/60 to-teal-50 border border-cyan-300 rounded-2xl p-4 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs text-cyan-900 font-extrabold flex items-center space-x-1">
              <Truck className="w-4 h-4 text-cyan-700" />
              <span>จำนวนรถที่มีเที่ยววิ่ง</span>
            </p>
            <p className="text-3xl font-black text-cyan-950 mt-1 font-mono">
              {stats.activeTrucks.toLocaleString()} <span className="text-sm font-bold">คัน</span>
            </p>
            <p className="text-[11px] text-cyan-800 font-medium mt-0.5">ทะเบียนรถในสัญญา</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-cyan-600 text-white flex items-center justify-center font-bold shadow-sm shrink-0">
            <Truck className="w-6 h-6" />
          </div>
        </div>

        {/* Completed Shipments Card */}
        <div className="bg-gradient-to-br from-emerald-50 via-emerald-100/60 to-teal-50 border border-emerald-300 rounded-2xl p-4 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs text-emerald-900 font-extrabold flex items-center space-x-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              <span>เที่ยววิ่งสำเร็จ</span>
            </p>
            <p className="text-3xl font-black text-emerald-950 mt-1 font-mono">
              {stats.completedShipments.toLocaleString()} <span className="text-sm font-bold">รายการ</span>
            </p>
            <p className="text-[11px] text-emerald-800 font-medium mt-0.5">ส่งมอบสินค้าสมบูรณ์</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold shadow-sm shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Control Bar & Mode Tabs */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          
          {/* View Mode Switcher */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 self-start">
            <button
              onClick={() => setViewMode('cards')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                viewMode === 'cards'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              <span>1. การ์ดรายทะเบียน (Cards)</span>
            </button>

            <button
              onClick={() => setViewMode('matrix')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                viewMode === 'matrix'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>2. สรุปรายเดือน (Monthly Matrix)</span>
            </button>

            <button
              onClick={() => setViewMode('table')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <TableIcon className="w-4 h-4" />
              <span>3. ประวัติเที่ยววิ่ง (Table Log)</span>
            </button>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Fleet Filter */}
            <div className="flex items-center space-x-1.5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
              <span className="text-xs font-bold text-slate-700">กลุ่มสัญญา:</span>
              <select
                value={filterFleet}
                onChange={(e) => setFilterFleet(e.target.value)}
                className="bg-transparent text-xs font-bold text-slate-900 focus:outline-none cursor-pointer"
              >
                <option value="ALL">รวมทุกสัญญา (ALL)</option>
                <option value="COD-CLEAN/FUEL-SOUTH">COD-CLEAN/FUEL-SOUTH</option>
                <option value="STO/COD-AVIA-SOUTH">STO/COD-AVIA-SOUTH</option>
              </select>
            </div>

            {/* Year Filter */}
            <div className="flex items-center space-x-1.5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
              <span className="text-xs font-bold text-slate-700">ปี:</span>
              <select
                value={filterYear}
                onChange={(e) => setFilterYear(Number(e.target.value))}
                className="bg-transparent text-xs font-bold text-slate-900 focus:outline-none cursor-pointer"
              >
                <option value={0}>รวมทุกปี</option>
                <option value={2026}>2026</option>
                <option value={2025}>2025</option>
              </select>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-60">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="ค้นหา ทะเบียน, พขร., เส้นทาง..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-1.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/50"
              />
            </div>
          </div>
        </div>
      </div>

      {/* VIEW MODE 1: TRUCK CARDS WITH MONTHLY TRIP BREAKDOWN */}
      {viewMode === 'cards' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center space-x-2">
              <LayoutGrid className="w-4 h-4 text-amber-600" />
              <span>การ์ดข้อมูลเที่ยววิ่งแยกตามทะเบียนรถ ({truckCardsData.length} ทะเบียน)</span>
            </h3>
            <span className="text-xs text-slate-500 font-medium">
              แสดงสถิติเที่ยววิ่งสะสมและรายละเอียด 12 เดือน (ม.ค. - ธ.ค.)
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {truckCardsData.length === 0 ? (
              <div className="col-span-full bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
                <Truck className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                <p className="font-bold text-sm">ไม่พบทะเบียนรถตามเงื่อนไขที่เลือก</p>
                <p className="text-xs text-slate-400 mt-1">กดปุ่ม "+ เพิ่มเที่ยววิ่ง" หรือ "นำเข้าข้อมูล" เพื่อเพิ่มสถิติ</p>
              </div>
            ) : (
              truckCardsData.map((truck) => (
                <div
                  key={truck.plate}
                  className="bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col group"
                >
                  {/* Card Header */}
                  <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white p-4 relative">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="text-lg font-black font-mono text-amber-400 tracking-tight">
                            {truck.plate}
                          </span>
                          {truck.trailerPlate && (
                            <span className="text-[10px] bg-slate-700 text-slate-200 px-2 py-0.5 rounded border border-slate-600 font-mono">
                              หาง: {truck.trailerPlate}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center space-x-1.5 text-xs text-slate-300 font-medium mt-1">
                          <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                          <span>{truck.driverName}</span>
                        </div>
                      </div>

                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-black border uppercase tracking-wider ${
                        truck.contractGroup.includes('STO')
                          ? 'bg-sky-500/20 text-sky-300 border-sky-400/40'
                          : 'bg-indigo-500/20 text-indigo-300 border-indigo-400/40'
                      }`}>
                        {truck.contractGroup.split('/')[0]}
                      </span>
                    </div>

                    {/* Badge Cumulative Total */}
                    <div className="mt-3 pt-2 border-t border-slate-700/80 flex items-center justify-between text-xs">
                      <span className="text-slate-400 font-medium">รวมเที่ยววิ่งปี {filterYear === 0 ? '2026' : filterYear}:</span>
                      <span className="bg-amber-500 text-slate-950 font-black font-mono px-2.5 py-0.5 rounded-lg shadow-sm">
                        {truck.totalTrips.toLocaleString()} เที่ยว
                      </span>
                    </div>
                  </div>

                  {/* Card Body: Monthly Trips Breakdown Grid (ม.ค. - ธ.ค.) */}
                  <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-[11px] font-extrabold text-slate-700 uppercase tracking-wider mb-2 flex items-center justify-between">
                        <span>จำนวนเที่ยววิ่งรายเดือน (ม.ค. - ธ.ค.)</span>
                        <span className="text-slate-400 font-normal">กม. รวม: {truck.totalDistance.toLocaleString()}</span>
                      </p>

                      {/* 12 Months Grid */}
                      <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
                        {MONTH_SHORT_TH.map((mName, mIdx) => {
                          const count = truck.monthlyTrips[mIdx] || 0;
                          return (
                            <div
                              key={mName}
                              className={`p-1.5 rounded-xl border text-center transition-colors ${
                                count > 0
                                  ? 'bg-amber-500/10 border-amber-400/50 text-amber-950 font-bold'
                                  : 'bg-slate-50 border-slate-200 text-slate-400'
                              }`}
                            >
                              <div className="text-[10px] text-slate-500 font-medium">{mName}</div>
                              <div className={`text-xs font-mono font-black mt-0.5 ${count > 0 ? 'text-amber-950' : 'text-slate-300'}`}>
                                {count > 0 ? `${count}` : '-'}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Latest Route info */}
                    {truck.lastDate && (
                      <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-[11px] space-y-1">
                        <div className="flex items-center justify-between text-slate-500 font-medium">
                          <span>เที่ยววิ่งล่าสุด:</span>
                          <span className="font-mono text-slate-700">{truck.lastDate}</span>
                        </div>
                        {truck.latestOrigin && truck.latestDest && (
                          <div className="text-slate-800 font-bold flex items-center space-x-1 truncate">
                            <span className="truncate">{truck.latestOrigin}</span>
                            <span className="text-amber-600 font-black">→</span>
                            <span className="truncate">{truck.latestDest}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* VIEW MODE 2: MONTHLY MATRIX PIVOT TABLE */}
      {viewMode === 'matrix' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center space-x-2">
                <BarChart3 className="w-4 h-4 text-amber-600" />
                <span>ตารางสรุปจำนวนเที่ยววิ่งรายเดือน แยกตามทะเบียนรถ (Monthly Matrix Table)</span>
              </h3>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                เปรียบเทียบจำนวนเที่ยววิ่งมกราคม - ธันวาคม สำหรับปี {filterYear === 0 ? '2026' : filterYear}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100 text-slate-700 uppercase font-black tracking-wider border-b border-slate-200">
                  <th className="py-3 px-3">ลำดับ</th>
                  <th className="py-3 px-3">ทะเบียนรถ</th>
                  <th className="py-3 px-3">กลุ่มสัญญา</th>
                  <th className="py-3 px-3">พนักงานขับรถ</th>
                  {MONTH_SHORT_TH.map((m) => (
                    <th key={m} className="py-3 px-2 text-center">{m}</th>
                  ))}
                  <th className="py-3 px-3 text-center bg-amber-100 text-amber-950">รวมเที่ยววิ่ง</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-800 font-medium">
                {truckCardsData.length === 0 ? (
                  <tr>
                    <td colSpan={17} className="py-12 text-center text-slate-500">
                      ไม่พบข้อมูลเที่ยววิ่งตามเงื่อนไขที่เลือก
                    </td>
                  </tr>
                ) : (
                  truckCardsData.map((truck, idx) => (
                    <tr key={truck.plate} className="hover:bg-amber-50/40 transition-colors">
                      <td className="py-3 px-3 font-mono text-slate-400 text-center">{idx + 1}</td>
                      <td className="py-3 px-3 font-bold text-slate-900 font-mono">
                        <div>{truck.plate}</div>
                        {truck.trailerPlate && (
                          <div className="text-[10px] text-slate-500 font-normal">หาง: {truck.trailerPlate}</div>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                          truck.contractGroup.includes('STO')
                            ? 'bg-sky-100 text-sky-800 border border-sky-300'
                            : 'bg-indigo-100 text-indigo-800 border border-indigo-300'
                        }`}>
                          {truck.contractGroup}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-800">{truck.driverName}</td>
                      
                      {/* Monthly Columns */}
                      {truck.monthlyTrips.map((count, mIdx) => (
                        <td
                          key={mIdx}
                          className={`py-3 px-2 text-center font-mono font-bold ${
                            count > 0 ? 'bg-amber-50/60 text-amber-950' : 'text-slate-300'
                          }`}
                        >
                          {count > 0 ? count : '-'}
                        </td>
                      ))}

                      {/* Total Trips */}
                      <td className="py-3 px-3 text-center font-mono font-black text-amber-950 bg-amber-100/70 border-l border-amber-200">
                        {truck.totalTrips.toLocaleString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>

              {/* Matrix Footer Totals */}
              {truckCardsData.length > 0 && (
                <tfoot>
                  <tr className="bg-slate-900 text-white font-bold text-xs border-t-2 border-slate-700">
                    <td colSpan={4} className="py-3 px-3 text-right uppercase font-black">
                      รวมเที่ยววิ่งทุกทะเบียน:
                    </td>
                    {Array.from({ length: 12 }).map((_, mIdx) => {
                      const colSum = truckCardsData.reduce((sum, t) => sum + (t.monthlyTrips[mIdx] || 0), 0);
                      return (
                        <td key={mIdx} className="py-3 px-2 text-center font-mono font-black text-amber-400">
                          {colSum > 0 ? colSum : '-'}
                        </td>
                      );
                    })}
                    <td className="py-3 px-3 text-center font-mono font-black text-amber-400 bg-slate-950 text-sm">
                      {truckCardsData.reduce((sum, t) => sum + t.totalTrips, 0).toLocaleString()}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </div>
      )}

      {/* VIEW MODE 3: INDIVIDUAL SHIPMENT LOG TABLE */}
      {viewMode === 'table' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center space-x-2">
                <Route className="w-4 h-4 text-amber-600" />
                <span>ประวัติรายการเที่ยววิ่งทั้งหมด ({filteredShipments.length} รายการ)</span>
              </h3>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                รายการเที่ยววิ่งขนส่งสินค้า ต้นทาง-ปลายทาง ละเอียดรายวัน
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100 text-slate-700 uppercase font-black tracking-wider border-b border-slate-200">
                  <th className="py-3 px-3">ลำดับ</th>
                  <th className="py-3 px-3">เลขที่ Shipment</th>
                  <th className="py-3 px-3">วันที่</th>
                  <th className="py-3 px-3">กลุ่มสัญญา</th>
                  <th className="py-3 px-3">ทะเบียนรถ</th>
                  <th className="py-3 px-3">พนักงานขับรถ</th>
                  <th className="py-3 px-3">เส้นทาง (ต้นทาง → ปลายทาง)</th>
                  <th className="py-3 px-3">สินค้า</th>
                  <th className="py-3 px-3 text-center">เที่ยววิ่ง</th>
                  <th className="py-3 px-3 text-right">ระยะทาง (กม.)</th>
                  <th className="py-3 px-3 text-center">สถานะ</th>
                  <th className="py-3 px-3 text-center">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-800 font-medium">
                {filteredShipments.length === 0 ? (
                  <tr>
                    <td colSpan={12} className="py-12 text-center text-slate-500">
                      ไม่พบประวัติเที่ยววิ่งตามเงื่อนไขที่เลือก
                    </td>
                  </tr>
                ) : (
                  filteredShipments.map((item, idx) => (
                    <tr key={item.id} className="hover:bg-amber-50/40 transition-colors">
                      <td className="py-3 px-3 font-mono text-slate-500 text-center">{idx + 1}</td>
                      <td className="py-3 px-3 font-bold text-indigo-950 font-mono">{item.shipmentNo}</td>
                      <td className="py-3 px-3 font-mono text-slate-600">{item.date}</td>
                      <td className="py-3 px-3">
                        <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold ${
                          item.contractGroup.includes('STO')
                            ? 'bg-sky-100 text-sky-800 border border-sky-300'
                            : 'bg-indigo-100 text-indigo-800 border border-indigo-300'
                        }`}>
                          {item.contractGroup}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-bold text-slate-900">
                        <div>{item.plate}</div>
                        {item.trailerPlate && (
                          <div className="text-[10px] text-slate-500 font-normal">หาง: {item.trailerPlate}</div>
                        )}
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-800">{item.driverName}</td>
                      <td className="py-3 px-3">
                        <div className="flex items-center space-x-1 text-slate-900 font-bold">
                          <span>{item.origin}</span>
                          <span className="text-amber-600 font-black">→</span>
                          <span>{item.destination}</span>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-slate-600 font-medium">{item.productType || '-'}</td>
                      <td className="py-3 px-3 text-center">
                        <span className="inline-block bg-amber-100 text-amber-950 font-black font-mono px-2 py-0.5 rounded border border-amber-300">
                          {item.tripCount} เที่ยว
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-extrabold text-slate-900">
                        {(item.distanceKm || 0).toLocaleString()} กม.
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                          item.status === 'เสร็จสิ้น'
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                            : item.status === 'กำลังขนส่ง'
                            ? 'bg-amber-100 text-amber-800 border-amber-300 animate-pulse'
                            : item.status === 'รอดำเนินการ'
                            ? 'bg-slate-100 text-slate-700 border-slate-300'
                            : 'bg-rose-100 text-rose-800 border-rose-300'
                        }`}>
                          {item.status === 'เสร็จสิ้น' && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
                          {item.status === 'กำลังขนส่ง' && <Clock className="w-3 h-3 text-amber-600" />}
                          {item.status === 'รอดำเนินการ' && <AlertCircle className="w-3 h-3 text-slate-500" />}
                          {item.status === 'ยกเลิก' && <XCircle className="w-3 h-3 text-rose-600" />}
                          <span>{item.status}</span>
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center">
                        <div className="flex items-center justify-center space-x-1">
                          <button
                            onClick={() => handleOpenEditModal(item)}
                            className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                            title="แก้ไข"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteRecord(item.id)}
                            className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title="ลบ"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL 1: ADD / EDIT SINGLE SHIPMENT */}
      {isAddEditModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-extrabold text-slate-900 flex items-center space-x-2">
                <Route className="w-5 h-5 text-amber-600" />
                <span>{editingRecord ? 'แก้ไขข้อมูลเที่ยววิ่ง Truck Shipment' : 'เพิ่มเที่ยววิ่งใหม่ (Add Truck Shipment)'}</span>
              </h3>
              <button
                onClick={() => setIsAddEditModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="space-y-4 text-xs font-medium">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">เลขที่ Shipment *</label>
                  <input
                    type="text"
                    required
                    value={formData.shipmentNo || ''}
                    onChange={(e) => setFormData({ ...formData, shipmentNo: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-bold font-mono focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">วันที่ขนส่ง *</label>
                  <input
                    type="date"
                    required
                    value={formData.date || ''}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-bold font-mono focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">กลุ่มสัญญา *</label>
                  <select
                    value={formData.contractGroup || 'COD-CLEAN/FUEL-SOUTH'}
                    onChange={(e) => setFormData({ ...formData, contractGroup: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                  >
                    <option value="COD-CLEAN/FUEL-SOUTH">COD-CLEAN/FUEL-SOUTH</option>
                    <option value="STO/COD-AVIA-SOUTH">STO/COD-AVIA-SOUTH</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">ทะเบียนรถหัวลาก *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. นศ.70-5832"
                    value={formData.plate || ''}
                    onChange={(e) => setFormData({ ...formData, plate: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">ทะเบียนรถหาง</label>
                  <input
                    type="text"
                    placeholder="e.g. นศ.70-3801"
                    value={formData.trailerPlate || ''}
                    onChange={(e) => setFormData({ ...formData, trailerPlate: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">ชื่อพนักงานขับรถ (พขร.)</label>
                  <input
                    type="text"
                    placeholder="e.g. นายสมชาย ดีงาม"
                    value={formData.driverName || ''}
                    onChange={(e) => setFormData({ ...formData, driverName: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">ต้นทาง (Origin)</label>
                  <input
                    type="text"
                    value={formData.origin || ''}
                    onChange={(e) => setFormData({ ...formData, origin: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">ปลายทาง (Destination)</label>
                  <input
                    type="text"
                    value={formData.destination || ''}
                    onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">ประเภทสินค้า</label>
                  <input
                    type="text"
                    placeholder="e.g. น้ำมันดีเซล B7, Jet A-1"
                    value={formData.productType || ''}
                    onChange={(e) => setFormData({ ...formData, productType: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">จำนวนเที่ยววิ่ง (เที่ยว)</label>
                  <input
                    type="number"
                    min={1}
                    value={formData.tripCount || 1}
                    onChange={(e) => setFormData({ ...formData, tripCount: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">ระยะทาง (กิโลเมตร)</label>
                  <input
                    type="number"
                    min={0}
                    value={formData.distanceKm || 0}
                    onChange={(e) => setFormData({ ...formData, distanceKm: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">สถานะเที่ยววิ่ง</label>
                  <select
                    value={formData.status || 'เสร็จสิ้น'}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                  >
                    <option value="เสร็จสิ้น">เสร็จสิ้น</option>
                    <option value="กำลังขนส่ง">กำลังขนส่ง</option>
                    <option value="รอดำเนินการ">รอดำเนินการ</option>
                    <option value="ยกเลิก">ยกเลิก</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">หมายเหตุ</label>
                <textarea
                  rows={2}
                  value={formData.notes || ''}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="รายละเอียดเพิ่มเติม..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-medium focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsAddEditModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl font-extrabold shadow-md cursor-pointer"
                >
                  บันทึกเที่ยววิ่ง
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: BATCH MONTHLY QUICK TRIP ENTRY */}
      {isBatchMonthModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-extrabold text-slate-900 flex items-center space-x-2">
                <Calendar className="w-5 h-5 text-indigo-600" />
                <span>บันทึกเที่ยววิ่งรวมประจำเดือน (Quick Batch Monthly Entry)</span>
              </h3>
              <button
                onClick={() => setIsBatchMonthModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-indigo-50 p-3 rounded-xl border border-indigo-200 text-xs text-indigo-900 space-y-1">
              <p className="font-bold">กรอกจำนวนเที่ยววิ่งประจำเดือนแยกตามทะเบียนรถอย่างรวดเร็ว:</p>
              <p>ระบบจะอัปเดตสถิติเที่ยววิ่งรวมในเดือนที่เลือกให้กับทะเบียนรถแต่ละคันอัตโนมัติ</p>
            </div>

            {/* Select Month and Year */}
            <div className="flex flex-wrap items-center gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
              <div className="flex items-center space-x-2">
                <label className="text-xs font-bold text-slate-700">เดือน:</label>
                <select
                  value={batchMonth}
                  onChange={(e) => setBatchMonth(Number(e.target.value))}
                  className="bg-white border border-slate-300 text-xs font-bold text-slate-900 rounded-lg p-2 focus:outline-none"
                >
                  {MONTH_NAMES_TH.map((m, idx) => (
                    <option key={m} value={idx + 1}>{m}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center space-x-2">
                <label className="text-xs font-bold text-slate-700">ปี:</label>
                <select
                  value={batchYear}
                  onChange={(e) => setBatchYear(Number(e.target.value))}
                  className="bg-white border border-slate-300 text-xs font-bold text-slate-900 rounded-lg p-2 focus:outline-none"
                >
                  <option value={2026}>2026</option>
                  <option value={2025}>2025</option>
                </select>
              </div>
            </div>

            {/* List of Trucks to enter trip counts */}
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {uniqueTruckPlates.map((truck) => (
                  <div
                    key={truck.plate}
                    className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-center justify-between"
                  >
                    <div>
                      <span className="font-bold font-mono text-slate-900 text-xs block">{truck.plate}</span>
                      <span className="text-[10px] text-slate-500 font-medium">{truck.driverName} ({truck.contractGroup.split('/')[0]})</span>
                    </div>

                    <div className="flex items-center space-x-1.5">
                      <input
                        type="number"
                        min={0}
                        value={batchTripCounts[truck.plate] ?? 0}
                        onChange={(e) =>
                          setBatchTripCounts({
                            ...batchTripCounts,
                            [truck.plate]: Number(e.target.value),
                          })
                        }
                        className="w-20 bg-white border border-slate-300 rounded-lg p-1.5 text-center font-bold text-amber-950 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                      <span className="text-xs font-medium text-slate-600">เที่ยว</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setIsBatchMonthModalOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleSaveBatchMonth}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-extrabold shadow-md cursor-pointer"
              >
                บันทึกสถิติเที่ยววิ่ง
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: IMPORT DATA CSV / EXCEL */}
      {isImportModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-extrabold text-slate-900 flex items-center space-x-2">
                <FileUp className="w-5 h-5 text-emerald-600" />
                <span>นำเข้าข้อมูล Truck Shipment (Import CSV / Excel)</span>
              </h3>
              <button
                onClick={() => setIsImportModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Import Mode Selector */}
            <div className="flex items-center space-x-2 bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setImportType('monthly_matrix')}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  importType === 'monthly_matrix'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                1. สรุปเที่ยววิ่งรายเดือนของแต่ละทะเบียน (Monthly Matrix)
              </button>

              <button
                type="button"
                onClick={() => setImportType('trips')}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  importType === 'trips'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                2. ประวัติเที่ยววิ่งรายวัน (Daily Trip Logs)
              </button>
            </div>

            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-slate-800">
                {importType === 'monthly_matrix'
                  ? 'รูปแบบคอลัมน์ CSV สรุปรายเดือน (Plate, ContractGroup, DriverName, Year, Jan..Dec):'
                  : 'รูปแบบคอลัมน์ CSV เที่ยววิ่งรายวัน (ShipmentNo, Date, ContractGroup, Plate...):'}
              </p>
              <button
                type="button"
                onClick={handleCopyTemplate}
                className="text-[11px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 px-2.5 py-1 rounded-lg flex items-center space-x-1 cursor-pointer transition-colors"
              >
                {copiedTemplate ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedTemplate ? 'คัดลอกแล้ว!' : 'คัดลอกตัวอย่าง CSV'}</span>
              </button>
            </div>

            <div className="bg-slate-900 text-slate-200 p-3 rounded-xl font-mono text-[11px] overflow-x-auto leading-relaxed">
              {importType === 'monthly_matrix' ? (
                <div>
                  <span className="text-emerald-400">Plate, ContractGroup, DriverName, Year, Jan, Feb, Mar, Apr, May, Jun, Jul, Aug, Sep, Oct, Nov, Dec</span>
                  <br />
                  <span className="text-slate-400">นศ.70-5832, COD-CLEAN/FUEL-SOUTH, นายสมชาย ดีงาม, 2026, 14, 18, 16, 20, 15, 19, 22, 5, 0, 0, 0, 0</span>
                </div>
              ) : (
                <div>
                  <span className="text-emerald-400">ShipmentNo, Date, ContractGroup, Plate, TrailerPlate, DriverName, Origin, Destination, ProductType, Trips, DistanceKm, FuelLiters, Status, Notes</span>
                  <br />
                  <span className="text-slate-400">SHP-2026-101, 2026-08-01, COD-CLEAN/FUEL-SOUTH, นศ.70-5832, นศ.70-3801, นายสมชาย ดีงาม, คลังสุราษฎร์ธานี, หาดใหญ่, ดีเซล B7, 2, 310, 95, เสร็จสิ้น, ขนส่งปกติ</span>
                </div>
              )}
            </div>

            {/* File Attachment Upload Zone - Supports ALL Extensions */}
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                  handleFileSelect(e.dataTransfer.files[0]);
                }
              }}
              className="border-2 border-dashed border-emerald-300 hover:border-emerald-500 bg-emerald-50/50 hover:bg-emerald-50 rounded-2xl p-4 text-center transition-all cursor-pointer relative"
            >
              <input
                type="file"
                accept="*"
                id="shipment-file-import-input"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleFileSelect(e.target.files[0]);
                  }
                }}
              />
              <label
                htmlFor="shipment-file-import-input"
                className="cursor-pointer flex flex-col items-center justify-center space-y-1.5"
              >
                <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 shadow-sm">
                  <Paperclip className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800">
                    คลิกเพื่อแนบไฟล์ หรือลากไฟล์มาวางที่นี่
                  </p>
                  <p className="text-[11px] font-semibold text-emerald-700 mt-0.5">
                    รองรับทุกนามสกุลไฟล์ (.csv, .xlsx, .xls, .txt, .tsv, .json, .dat, .ods ฯลฯ)
                  </p>
                </div>
              </label>

              {attachedFileName && (
                <div className="mt-3 inline-flex items-center space-x-2 bg-emerald-100/90 border border-emerald-300 text-emerald-900 px-3 py-1.5 rounded-xl text-xs font-bold shadow-sm">
                  <FileText className="w-4 h-4 text-emerald-700" />
                  <span>{attachedFileName} ({attachedFileSize})</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setAttachedFileName('');
                      setAttachedFileSize('');
                      setImportText('');
                    }}
                    className="text-emerald-700 hover:text-rose-600 font-extrabold ml-2 p-0.5"
                    title="ลบไฟล์แนบ"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {isLoadingFile && (
                <p className="text-xs font-bold text-emerald-700 animate-pulse mt-2">
                  กำลังอ่านและแปลงข้อมูลในไฟล์...
                </p>
              )}
            </div>

            <textarea
              rows={6}
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder="หรือวางข้อมูล CSV / ข้อความจากไฟล์ที่นี่..."
              className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />

            <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setIsImportModalOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleImportData}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-extrabold shadow-md cursor-pointer"
              >
                ยืนยันการนำเข้าข้อมูล
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
