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
  // View mode tab: 'matrix' | 'table'
  const [viewMode, setViewMode] = useState<'matrix' | 'table'>('matrix');

  // Filter States
  const [filterFleet, setFilterFleet] = useState<string>('ALL');
  const [filterYear, setFilterYear] = useState<number>(2026);
  const [filterMonth, setFilterMonth] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Modals
  const [isAddEditModalOpen, setIsAddEditModalOpen] = useState<boolean>(false);
  const [editingRecord, setEditingRecord] = useState<TruckShipmentRecord | null>(null);
  
  const [isClearAllModalOpen, setIsClearAllModalOpen] = useState<boolean>(false);

  const [isImportModalOpen, setIsImportModalOpen] = useState<boolean>(false);
  const [importType, setImportType] = useState<'trips' | 'monthly_matrix'>('trips');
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
    const prevCount = shipments.length;
    onUpdateShipments([]);
    SHEStorage.setTruckShipments([]);
    setSearchTerm('');
    setFilterFleet('ALL');
    setFilterYear(0);
    setFilterMonth('ALL');
    setFilterStatus('ALL');

    SHEStorage.addImportLog({
      systemName: 'FLEET',
      moduleName: 'สถิติเที่ยววิ่ง (TRIP SHIPMENT - รีเซ็ต/ล้างข้อมูล)',
      fileName: 'รีเซ็ตข้อมูลทั้งหมด',
      recordCount: prevCount,
      status: 'SYSTEM',
      details: `รีเซ็ต/ล้างข้อมูลเที่ยววิ่งทั้งหมดเป็น 0 (ลบไป ${prevCount} รายการ)`,
    });

    setIsClearAllModalOpen(false);
  };

  // Sanitize shipments: fix any abnormal numbers and clean shipment numbers to match 10-digit document numbers (e.g., 2213517487)
  const sanitizedShipments = useMemo(() => {
    return shipments.map((s, idx) => {
      let tripCount = Number(s.tripCount);
      if (isNaN(tripCount) || tripCount <= 0 || tripCount > 100) {
        tripCount = 1;
      }
      let distanceKm = Number(s.distanceKm);
      if (isNaN(distanceKm) || distanceKm < 0 || distanceKm > 50000) {
        distanceKm = 150;
      }

      // Format shipmentNo as a strict 10-digit document shipment number (e.g. 2213517487)
      let rawNo = (s.shipmentNo || '').trim();
      let cleanShipmentNo = '';
      if (/^\d{10}$/.test(rawNo)) {
        cleanShipmentNo = rawNo;
      } else {
        const digits = rawNo.replace(/\D/g, '');
        if (digits.length === 10) {
          cleanShipmentNo = digits;
        } else if (digits.length > 10) {
          cleanShipmentNo = digits.slice(-10);
        } else if (digits.length >= 5) {
          if (digits.startsWith('2213')) {
            cleanShipmentNo = digits.padEnd(10, '0').slice(0, 10);
          } else {
            cleanShipmentNo = `2213${digits.slice(-6).padStart(6, '0')}`;
          }
        } else {
          cleanShipmentNo = `${2213517480 + (idx + 1)}`;
        }
      }

      return {
        ...s,
        shipmentNo: cleanShipmentNo,
        tripCount,
        distanceKm,
      };
    });
  }, [shipments]);

  // Filtered Shipments
  const filteredShipments = useMemo(() => {
    return sanitizedShipments.filter((item) => {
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
  }, [sanitizedShipments, filterFleet, filterYear, filterMonth, filterStatus, searchTerm]);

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

    // Aggregate filtered year shipments from sanitizedShipments
    sanitizedShipments.forEach((s) => {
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
  }, [sanitizedShipments, uniqueTruckPlates, filterYear, filterFleet, searchTerm]);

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
    const autoNo = `${2213908000 + nextNo}`;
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
    csv += 'ทะเบียนรถ,ชื่อพนักงาน,กลุ่มงานหรือสัญญา,วัน/เดือน/ปี ที่ขนส่ง,Shipment Number,คลังต้นทาง (Plant Name),ลูกค้าปลายทาง (Customer Name),ทะเบียนหาง,ประเภทสินค้า,เที่ยววิ่ง,ระยะทาง(กม.),สถานะ,หมายเหตุ\n';
    filteredShipments.forEach((item) => {
      csv += `"${item.plate}","${item.driverName}","${item.contractGroup}","${item.date}","${item.shipmentNo}","${item.origin}","${item.destination}","${item.trailerPlate || ''}","${item.productType || ''}",${item.tripCount},${item.distanceKm || 0},"${item.status}","${item.notes || ''}"\n`;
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

      SHEStorage.addImportLog({
        systemName: 'FLEET',
        moduleName: 'สถิติเที่ยววิ่ง (TRIP SHIPMENT - บันทึกเที่ยววิ่งรายเดือน)',
        fileName: `บันทึกเที่ยววิ่งรายเดือน (${monthName} ${batchYear})`,
        recordCount: newRecords.length,
        status: 'SUCCESS',
        details: `บันทึกเที่ยววิ่งรายเดือน (${monthName} ${batchYear}) จำนวน ${newRecords.length} ทะเบียนรถ`,
      });

      alert(`บันทึกเที่ยววิ่งรายเดือน (${monthName} ${batchYear}) สำเร็จจำนวน ${newRecords.length} ทะเบียนรถ!`);
      setIsBatchMonthModalOpen(false);
    } else {
      alert('กรุณาระบุเที่ยววิ่งสำหรับอย่างน้อย 1 ทะเบียนรถ');
    }
  };

  // Parse date string to normalized ISO date, year, monthNo (supports YYYY-MM-DD, DD/MM/YYYY, BE 2569, Thai months)
  const parseDateStringToISO = (rawDateStr: string) => {
    if (!rawDateStr || !rawDateStr.trim()) {
      const today = new Date();
      return {
        dateStr: today.toISOString().split('T')[0],
        year: today.getFullYear(),
        monthNo: today.getMonth() + 1,
      };
    }

    const clean = rawDateStr.trim();

    // YYYY-MM-DD or YYYY/MM/DD
    const ymdMatch = clean.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
    if (ymdMatch) {
      let year = Number(ymdMatch[1]);
      const monthNo = Number(ymdMatch[2]);
      const dayNo = Number(ymdMatch[3]);
      if (year > 2400) year -= 543;
      const isoDate = `${year}-${String(monthNo).padStart(2, '0')}-${String(dayNo).padStart(2, '0')}`;
      return { dateStr: isoDate, year, monthNo };
    }

    // DD/MM/YYYY or DD-MM-YYYY or DD.MM.YYYY
    const dmyMatch = clean.match(/^(\d{1,2})[-/. ](\d{1,2})[-/. ](\d{4})/);
    if (dmyMatch) {
      const dayNo = Number(dmyMatch[1]);
      const monthNo = Number(dmyMatch[2]);
      let year = Number(dmyMatch[3]);
      if (year > 2400) year -= 543;
      const isoDate = `${year}-${String(monthNo).padStart(2, '0')}-${String(dayNo).padStart(2, '0')}`;
      return { dateStr: isoDate, year, monthNo };
    }

    // Thai Short Month (e.g. 1 ส.ค. 2026 or 1 ส.ค. 2569)
    const thaiMonthIndex = MONTH_SHORT_TH.findIndex((m) => clean.includes(m));
    if (thaiMonthIndex >= 0) {
      const monthNo = thaiMonthIndex + 1;
      const digits = clean.match(/\d+/g) || [];
      if (digits.length >= 2) {
        let dayNo = Number(digits[0]);
        let year = Number(digits[1]);
        if (dayNo > 31 && year <= 31) {
          const tmp = dayNo; dayNo = year; year = tmp;
        }
        if (year < 100) year += 2000;
        if (year > 2400) year -= 543;
        const isoDate = `${year}-${String(monthNo).padStart(2, '0')}-${String(dayNo).padStart(2, '0')}`;
        return { dateStr: isoDate, year, monthNo };
      }
    }

    // JS Date fallback
    const jsDate = new Date(clean);
    if (!isNaN(jsDate.getTime())) {
      let year = jsDate.getFullYear();
      if (year > 2400) year -= 543;
      const monthNo = jsDate.getMonth() + 1;
      const dayNo = jsDate.getDate();
      const isoDate = `${year}-${String(monthNo).padStart(2, '0')}-${String(dayNo).padStart(2, '0')}`;
      return { dateStr: isoDate, year, monthNo };
    }

    const fallbackYear = new Date().getFullYear();
    return { dateStr: `${fallbackYear}-08-01`, year: fallbackYear, monthNo: 8 };
  };

  // Parse line to columns with auto-delimiter detection (comma, tab, semicolon, pipe)
  const parseLineToCols = (line: string): string[] => {
    let delimiter = ',';
    if (line.includes('\t')) delimiter = '\t';
    else if (line.includes(';') && !line.includes(',')) delimiter = ';';
    else if (line.includes('|') && !line.includes(',')) delimiter = '|';
    return line.split(delimiter).map((c) => c.trim().replace(/^["']|["']$/g, ''));
  };

  // Universal File Reader Handler (Supports .xlsx, .xls, .csv, .txt, .tsv, .json, .dat, .ods, etc.)
  const handleFileSelect = async (file: File) => {
    if (!file) return;
    setIsLoadingFile(true);
    setAttachedFileName(file.name);
    const fileSizeKb = (file.size / 1024).toFixed(1);
    setAttachedFileSize(`${fileSizeKb} KB`);

    try {
      const arrayBuffer = await file.arrayBuffer();
      let parsedText = '';

      // 1. Try parsing with SheetJS (XLSX) first for Excel (.xlsx, .xls) and spreadsheets
      try {
        const workbook = XLSX.read(arrayBuffer, { type: 'array', cellDates: true, dateNF: 'yyyy-mm-dd' });
        if (workbook && workbook.SheetNames.length > 0) {
          const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
          const rawRows = XLSX.utils.sheet_to_json<any[]>(firstSheet, { header: 1, raw: false, dateNF: 'yyyy-mm-dd' });
          if (rawRows && rawRows.length > 0) {
            const csvLines = rawRows
              .filter((row) => Array.isArray(row) && row.some((cell) => cell !== null && cell !== undefined && String(cell).trim() !== ''))
              .map((row) =>
                row.map((cell) => {
                  const str = String(cell ?? '').trim();
                  return str.includes(',') || str.includes('"') || str.includes('\n')
                    ? `"${str.replace(/"/g, '""')}"`
                    : str;
                }).join(',')
              );
            parsedText = csvLines.join('\n');
          } else {
            parsedText = XLSX.utils.sheet_to_csv(firstSheet, { FS: ',' });
          }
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
        const lowerHeader = parsedText.slice(0, 1500).toLowerCase();
        if (
          lowerHeader.includes('vehicle number') ||
          lowerHeader.includes('vehicle') ||
          lowerHeader.includes('fullname th') ||
          lowerHeader.includes('shipment number') ||
          lowerHeader.includes('plant name th') ||
          lowerHeader.includes('customer name') ||
          lowerHeader.includes('ทะเบียนรถ') ||
          lowerHeader.includes('ชื่อพนักงาน') ||
          lowerHeader.includes('วัน/เดือน/ปี') ||
          lowerHeader.includes('คลังต้นทาง') ||
          lowerHeader.includes('ลูกค้าปลายทาง')
        ) {
          setImportType('trips');
        }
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
      alert('กรุณาป้อนข้อมูล CSV หรือแนบไฟล์ข้อมูลนำเข้า (Excel, CSV, TXT)');
      return;
    }
    const lines = importText.trim().split('\n').filter((l) => l.trim().length > 0);
    const newRecords: TruckShipmentRecord[] = [];

    if (importType === 'trips') {
      // Import Individual Trips CSV / Excel File
      let headerLineIndex = -1;
      let fieldMap: { [key: string]: number } = {};

      // Scan up to first 10 lines for header row
      for (let i = 0; i < Math.min(10, lines.length); i++) {
        const cols = parseLineToCols(lines[i]);
        const lowerCols = cols.map((c) => c.trim().toLowerCase());

        const isHeader = lowerCols.some(
          (c) =>
            c.includes('ทะเบียน') ||
            c.includes('plate') ||
            c.includes('vehicle') ||
            c.includes('shipment') ||
            c.includes('วันที่') ||
            c.includes('date') ||
            c.includes('driver') ||
            c.includes('fullname') ||
            c.includes('พนักงาน') ||
            c.includes('ต้นทาง') ||
            c.includes('origin') ||
            c.includes('plant') ||
            c.includes('ลูกค้า') ||
            c.includes('customer') ||
            c.includes('ปลายทาง') ||
            c.includes('สัญญา') ||
            c.includes('กลุ่มงาน') ||
            c.includes('contract') ||
            c.includes('สินค้า')
        );

        if (isHeader) {
          headerLineIndex = i;
          lowerCols.forEach((colText, idx) => {
            if (colText.includes('ทะเบียนหาง') || colText.includes('trailer')) {
              fieldMap['trailerPlate'] = idx;
            } else if (colText.includes('vehicle number') || colText.includes('vehicle') || colText.includes('ทะเบียนรถ') || colText.includes('ทะเบียน') || colText.includes('plate') || colText.includes('รถ')) {
              fieldMap['plate'] = idx;
            } else if (colText.includes('fullname th') || colText.includes('fullname') || colText.includes('ชื่อพนักงาน') || colText.includes('พนักงาน') || colText.includes('driver') || colText.includes('คนขับ')) {
              fieldMap['driverName'] = idx;
            } else if (colText.includes('contract id') || colText.includes('กลุ่มงาน') || colText.includes('สัญญา') || colText.includes('contract') || colText.includes('fleet')) {
              fieldMap['contractGroup'] = idx;
            } else if (colText.includes('date') || colText.includes('วัน') || colText.includes('ขนส่ง')) {
              fieldMap['date'] = idx;
            } else if (colText.includes('shipment number') || colText.includes('shipment no') || colText.includes('shipment_no') || colText.includes('shipmentno') || colText.includes('shipment') || colText.includes('เลขที่') || colText.includes('ใบงาน') || colText.includes('ใบส่ง') || colText.includes('เอกสาร')) {
              fieldMap['shipmentNo'] = idx;
            } else if (colText.includes('plant name th') || colText.includes('plant name') || colText.includes('คลังต้นทาง') || colText.includes('plant') || colText.includes('ต้นทาง') || colText.includes('origin')) {
              fieldMap['origin'] = idx;
            } else if (colText.includes('customer name') || colText.includes('ลูกค้าปลายทาง') || colText.includes('ลูกค้า') || colText.includes('customer') || colText.includes('ปลายทาง') || colText.includes('destination')) {
              fieldMap['destination'] = idx;
            } else if (colText.includes('สินค้า') || colText.includes('product')) {
              fieldMap['productType'] = idx;
            } else if (colText.includes('เที่ยว') || colText.includes('trip') || colText.includes('จำนวน')) {
              fieldMap['tripCount'] = idx;
            } else if (colText.includes('ระยะทาง') || colText.includes('distance') || colText.includes('กม') || colText.includes('ไมล์') || colText.includes('mileage')) {
              fieldMap['distanceKm'] = idx;
            } else if (colText.includes('สถานะ') || colText.includes('status')) {
              fieldMap['status'] = idx;
            } else if (colText.includes('หมายเหตุ') || colText.includes('note') || colText.includes('remark')) {
              fieldMap['notes'] = idx;
            }
          });
          break;
        }
      }

      const dataLines = headerLineIndex >= 0 ? lines.slice(headerLineIndex + 1) : lines;

      dataLines.forEach((line, idx) => {
        const cols = parseLineToCols(line);
        if (cols.length >= 2) {
          let plate = 'นศ.70-0000';
          let driverName = 'พนักงานขับรถ';
          let contractGroup = 'COD-CLEAN/FUEL-SOUTH';
          let rawDateStr = '';
          let shipmentNo = `SHP-IMP-${Date.now()}-${idx}`;
          let origin = 'คลังน้ำมัน';
          let destination = 'สถานีบริการ';
          let trailerPlate = '';
          let productType = 'น้ำมันดีเซล B7';
          let tripCount = 1;
          let distanceKm = 150;
          let fuelUsedLiters = 45;
          let status = 'เสร็จสิ้น';
          let notes = '';

          if (headerLineIndex >= 0 && Object.keys(fieldMap).length > 0) {
            if (fieldMap['plate'] !== undefined && cols[fieldMap['plate']]) plate = cols[fieldMap['plate']];
            if (fieldMap['driverName'] !== undefined && cols[fieldMap['driverName']]) driverName = cols[fieldMap['driverName']];
            if (fieldMap['contractGroup'] !== undefined && cols[fieldMap['contractGroup']]) contractGroup = cols[fieldMap['contractGroup']];
            if (fieldMap['date'] !== undefined && cols[fieldMap['date']]) rawDateStr = cols[fieldMap['date']];
            if (fieldMap['shipmentNo'] !== undefined && cols[fieldMap['shipmentNo']]) shipmentNo = cols[fieldMap['shipmentNo']];
            if (fieldMap['origin'] !== undefined && cols[fieldMap['origin']]) origin = cols[fieldMap['origin']];
            if (fieldMap['destination'] !== undefined && cols[fieldMap['destination']]) destination = cols[fieldMap['destination']];
            if (fieldMap['trailerPlate'] !== undefined && cols[fieldMap['trailerPlate']]) trailerPlate = cols[fieldMap['trailerPlate']];
            if (fieldMap['productType'] !== undefined && cols[fieldMap['productType']]) productType = cols[fieldMap['productType']];
            
            // Trip count validation (1 row = 1 trip)
            if (fieldMap['tripCount'] !== undefined && cols[fieldMap['tripCount']]) {
              const parsedTrip = Number(cols[fieldMap['tripCount']]);
              tripCount = (!isNaN(parsedTrip) && parsedTrip > 0 && parsedTrip <= 100) ? parsedTrip : 1;
            } else {
              tripCount = 1;
            }

            // Distance validation
            if (fieldMap['distanceKm'] !== undefined && cols[fieldMap['distanceKm']]) {
              const parsedDist = Number(cols[fieldMap['distanceKm']]);
              distanceKm = (!isNaN(parsedDist) && parsedDist >= 0 && parsedDist <= 10000) ? parsedDist : 150;
            } else {
              distanceKm = 150;
            }

            if (fieldMap['status'] !== undefined && cols[fieldMap['status']]) status = cols[fieldMap['status']];
            if (fieldMap['notes'] !== undefined && cols[fieldMap['notes']]) notes = cols[fieldMap['notes']];
          } else {
            // Positional fallback:
            const col0 = cols[0] || '';
            const isCol0Plate = /[0-9]{2}-|นศ|กข|ฮฮ|สข|ภก|ทบ/.test(col0);

            if (isCol0Plate) {
              plate = cols[0] || 'นศ.70-0000';
              driverName = cols[1] || 'พนักงานขับรถ';
              contractGroup = cols[2] || 'COD-CLEAN/FUEL-SOUTH';
              rawDateStr = cols[3] || '';
              shipmentNo = cols[4] || `SHP-IMP-${Date.now()}-${idx}`;
              origin = cols[5] || 'คลังน้ำมัน';
              destination = cols[6] || 'สถานีบริการ / ลูกค้า';
              trailerPlate = cols[7] || '';
              productType = cols[8] || 'น้ำมันดีเซล B7';
              const parsedT = Number(cols[9]);
              tripCount = (!isNaN(parsedT) && parsedT > 0 && parsedT <= 100) ? parsedT : 1;
              const parsedD = Number(cols[10]);
              distanceKm = (!isNaN(parsedD) && parsedD >= 0 && parsedD <= 10000) ? parsedD : 150;
              status = cols[11] || 'เสร็จสิ้น';
              notes = cols[12] || '';
            } else {
              shipmentNo = cols[0] || `SHP-IMP-${Date.now()}-${idx}`;
              rawDateStr = cols[1] || '';
              contractGroup = cols[2] || 'COD-CLEAN/FUEL-SOUTH';
              plate = cols[3] || 'นศ.70-0000';
              trailerPlate = cols[4] || '';
              driverName = cols[5] || 'พนักงานขับรถ';
              origin = cols[6] || 'คลังน้ำมัน';
              destination = cols[7] || 'สถานีบริการ / ลูกค้า';
              productType = cols[8] || 'น้ำมันดีเซล B7';
              const parsedT = Number(cols[9]);
              tripCount = (!isNaN(parsedT) && parsedT > 0 && parsedT <= 100) ? parsedT : 1;
              const parsedD = Number(cols[10]);
              distanceKm = (!isNaN(parsedD) && parsedD >= 0 && parsedD <= 10000) ? parsedD : 150;
              fuelUsedLiters = Number(cols[11]) || 45;
              status = cols[12] || 'เสร็จสิ้น';
              notes = cols[13] || '';
            }
          }

          const parsedDate = parseDateStringToISO(rawDateStr);
          const monthCode = MONTH_CODES[parsedDate.monthNo - 1] || 'AUG';

          newRecords.push({
            id: `shp-imp-${Date.now()}-${idx}`,
            shipmentNo,
            date: parsedDate.dateStr,
            month: monthCode,
            year: parsedDate.year,
            monthNo: parsedDate.monthNo,
            contractGroup,
            plate,
            trailerPlate,
            driverName,
            origin,
            destination,
            productType,
            tripCount,
            distanceKm,
            fuelUsedLiters,
            status: (status as any) || 'เสร็จสิ้น',
            importedAt: new Date().toLocaleString('th-TH'),
            notes,
          });
        }
      });
    } else {
      // Import Monthly Trip Matrix CSV / Excel File
      let monthColIndices: { [monthNo: number]: number } = {};
      let headerLineIndex = -1;

      for (let i = 0; i < Math.min(10, lines.length); i++) {
        const cols = parseLineToCols(lines[i]);
        const lowerCols = cols.map((c) => c.trim().toLowerCase());

        const isMatrixHeader = lowerCols.some(
          (c) =>
            c.includes('jan') ||
            c.includes('feb') ||
            c.includes('ม.ค.') ||
            c.includes('มกราคม') ||
            c.includes('ก.พ.') ||
            c.includes('กุมภาพันธ์') ||
            c.includes('plate') ||
            c.includes('ทะเบียน')
        );

        if (isMatrixHeader) {
          headerLineIndex = i;
          lowerCols.forEach((colText, idx) => {
            if (colText.includes('ม.ค.') || colText.includes('มกรา') || colText === 'jan' || colText.includes('january')) monthColIndices[1] = idx;
            else if (colText.includes('ก.พ.') || colText.includes('กุมภาพันธ์') || colText === 'feb' || colText.includes('february')) monthColIndices[2] = idx;
            else if (colText.includes('มี.ค.') || colText.includes('มีนา') || colText === 'mar' || colText.includes('march')) monthColIndices[3] = idx;
            else if (colText.includes('เม.ย.') || colText.includes('เมษา') || colText === 'apr' || colText.includes('april')) monthColIndices[4] = idx;
            else if (colText.includes('พ.ค.') || colText.includes('พฤษภา') || colText === 'may') monthColIndices[5] = idx;
            else if (colText.includes('มิ.ย.') || colText.includes('มิถุนา') || colText === 'jun' || colText.includes('june')) monthColIndices[6] = idx;
            else if (colText.includes('ก.ค.') || colText.includes('กรกฎา') || colText === 'jul' || colText.includes('july')) monthColIndices[7] = idx;
            else if (colText.includes('ส.ค.') || colText.includes('สิงหา') || colText === 'aug' || colText.includes('august')) monthColIndices[8] = idx;
            else if (colText.includes('ก.ย.') || colText.includes('กันยา') || colText === 'sep' || colText.includes('september')) monthColIndices[9] = idx;
            else if (colText.includes('ต.ค.') || colText.includes('ตุลา') || colText === 'oct' || colText.includes('october')) monthColIndices[10] = idx;
            else if (colText.includes('พ.ย.') || colText.includes('พฤศจิกา') || colText === 'nov' || colText.includes('november')) monthColIndices[11] = idx;
            else if (colText.includes('ธ.ค.') || colText.includes('ธันวา') || colText === 'dec' || colText.includes('december')) monthColIndices[12] = idx;
          });
          break;
        }
      }

      const dataLines = headerLineIndex >= 0 ? lines.slice(headerLineIndex + 1) : lines;

      dataLines.forEach((line, idx) => {
        const cols = parseLineToCols(line);
        if (cols.length >= 4) {
          const plate = cols[0];
          const contractGroup = cols[1] || 'COD-CLEAN/FUEL-SOUTH';
          const driverName = cols[2] || 'พนักงานขับรถ';
          let year = Number(cols[3]) || 2026;
          if (year > 2400) year -= 543;

          for (let m = 1; m <= 12; m++) {
            const colIdx = monthColIndices[m] !== undefined ? monthColIndices[m] : 3 + m;
            const tripVal = Number(cols[colIdx]) || 0;
            if (tripVal > 0) {
              const monthCode = MONTH_CODES[m - 1];
              const monthName = MONTH_NAMES_TH[m - 1];
              newRecords.push({
                id: `shp-mimp-${plate}-${year}-${m}-${Date.now()}-${idx}`,
                shipmentNo: `SHP-${year}${String(m).padStart(2, '0')}-${plate.replace(/[^0-9a-zA-Z]/g, '')}`,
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

      const totalAddedTrips = newRecords.reduce((sum, r) => sum + (Number(r.tripCount) || 1), 0);

      SHEStorage.addImportLog({
        systemName: 'FLEET',
        moduleName: 'สถิติเที่ยววิ่ง (TRIP SHIPMENT - นำเข้าข้อมูล)',
        fileName: attachedFileName || 'นำเข้าข้อความ/ไฟล์ Excel/CSV',
        recordCount: newRecords.length,
        status: 'SUCCESS',
        details: `นำเข้าข้อมูลเที่ยววิ่งสำเร็จจำนวน ${newRecords.length} รายการ (รวม ${totalAddedTrips} เที่ยววิ่ง)`,
      });

      alert(`นำเข้าข้อมูลเที่ยววิ่งสำเร็จจำนวน ${newRecords.length} รายการ (รวม ${totalAddedTrips.toLocaleString()} เที่ยววิ่ง)! ระบบสะสมสถิติเที่ยววิ่งของทุกทะเบียนรถเรียบร้อยแล้ว`);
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
      template = `Vehicle Number, Fullname TH, Contract ID, Date, Shipment Number, Plant Name TH, Customer Name
นศ.70-5832, นายสมชาย ดีงาม, COD-CLEAN/FUEL-SOUTH, 2026-08-01, 2213908381, คลังน้ำมันสุราษฎร์ธานี 2, สถานีเติมน้ำมันอากาศยานภูเก็ต
นศ.70-5903, นายวิชัย มีสุข, STO/COD-AVIA-SOUTH, 2026-08-02, 2213908402, คลังน้ำมันสงขลา, สนามบินหาดใหญ่ (HDY)`;
    } else {
      template = `Plate, ContractGroup, DriverName, Year, Jan, Feb, Mar, Apr, May, Jun, Jul, Aug, Sep, Oct, Nov, Dec
นศ.70-5832, COD-CLEAN/FUEL-SOUTH, นายสมชาย ดีงาม, 2026, 14, 18, 16, 20, 15, 19, 22, 5, 0, 0, 0, 0
นศ.70-5903, STO/COD-AVIA-SOUTH, นายวิชัย มีสุข, 2026, 12, 14, 18, 15, 16, 13, 17, 3, 0, 0, 0, 0`;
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
              onClick={() => setIsClearAllModalOpen(true)}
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
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
              onClick={() => setViewMode('matrix')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                viewMode === 'matrix'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>1. สรุปรายเดือน (Monthly Matrix)</span>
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
              <span>2. ประวัติเที่ยววิ่ง (Table Log)</span>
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



      {/* VIEW MODE 2: MONTHLY MATRIX PIVOT TABLE */}
      {viewMode === 'matrix' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center space-x-2">
                <BarChart3 className="w-4 h-4 text-amber-600" />
                <span>ตารางสรุปจำนวนเที่ยววิ่งรายเดือน แยกตามทะเบียนรถ (สรุปจำนวน เที่ยววิ่ง/ครั้ง)</span>
              </h3>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                นับจากรายการทะเบียน 1 ทะเบียน ต่อ 1 เที่ยว ในแนวคอลัมน์แนวตั้ง (มกราคม - ธันวาคม ปี {filterYear === 0 ? '2026' : filterYear})
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100 text-slate-700 uppercase font-black tracking-wider border-b border-slate-200">
                  <th className="py-3 px-3">ลำดับ</th>
                  <th className="py-3 px-3">ทะเบียนรถ</th>
                  <th className="py-3 px-3">กลุ่มงาน/สัญญา</th>
                  <th className="py-3 px-3">พนักงานขับรถ</th>
                  {MONTH_SHORT_TH.map((m) => (
                    <th key={m} className="py-3 px-2 text-center">{m}</th>
                  ))}
                  <th className="py-3 px-3 text-center bg-amber-100 text-amber-950 whitespace-nowrap">รวมเที่ยววิ่ง/ครั้ง</th>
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
                            count > 0 ? 'bg-amber-50/60 text-amber-950' : 'text-slate-400'
                          }`}
                        >
                          {count}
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
                      สรุปรวมจำนวนเที่ยววิ่ง (เที่ยววิ่ง/ครั้ง):
                    </td>
                    {Array.from({ length: 12 }).map((_, mIdx) => {
                      const colSum = truckCardsData.reduce((sum, t) => sum + (t.monthlyTrips[mIdx] || 0), 0);
                      return (
                        <td key={mIdx} className="py-3 px-2 text-center font-mono font-black text-amber-400">
                          {colSum}
                        </td>
                      );
                    })}
                    <td className="py-3 px-3 text-center font-mono font-black text-amber-400 bg-slate-950 text-xs whitespace-nowrap">
                      {truckCardsData.reduce((sum, t) => sum + t.totalTrips, 0).toLocaleString()} ครั้ง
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
                  <th className="py-3 px-3 text-center">ลำดับ</th>
                  <th className="py-3 px-3">ทะเบียนรถ</th>
                  <th className="py-3 px-3">ชื่อพนักงาน</th>
                  <th className="py-3 px-3">กลุ่มงานหรือสัญญา</th>
                  <th className="py-3 px-3">วัน/เดือน/ปี ที่ขนส่ง</th>
                  <th className="py-3 px-3">Shipment Number</th>
                  <th className="py-3 px-3">คลังต้นทาง (Plant Name)</th>
                  <th className="py-3 px-3">ลูกค้าปลายทาง (Customer Name)</th>
                  <th className="py-3 px-3 text-center">เที่ยววิ่ง</th>
                  <th className="py-3 px-3 text-center">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-800 font-medium">
                {filteredShipments.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="py-12 text-center text-slate-500">
                      ไม่พบประวัติเที่ยววิ่งตามเงื่อนไขที่เลือก
                    </td>
                  </tr>
                ) : (
                  filteredShipments.map((item, idx) => (
                    <tr key={item.id} className="hover:bg-amber-50/40 transition-colors">
                      <td className="py-3 px-3 font-mono text-slate-500 text-center">{idx + 1}</td>
                      <td className="py-3 px-3 font-bold text-slate-900">
                        <div>{item.plate}</div>
                        {item.trailerPlate && (
                          <div className="text-[10px] text-slate-500 font-normal">หาง: {item.trailerPlate}</div>
                        )}
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-800">{item.driverName}</td>
                      <td className="py-3 px-3">
                        <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold ${
                          item.contractGroup.includes('STO')
                            ? 'bg-sky-100 text-sky-800 border border-sky-300'
                            : 'bg-indigo-100 text-indigo-800 border border-indigo-300'
                        }`}>
                          {item.contractGroup}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono text-slate-600">{item.date}</td>
                      <td className="py-3 px-3 font-bold text-indigo-950 font-mono">{item.shipmentNo}</td>
                      <td className="py-3 px-3 font-bold text-slate-900">{item.origin}</td>
                      <td className="py-3 px-3 font-bold text-slate-900">{item.destination}</td>
                      <td className="py-3 px-3 text-center">
                        <span className="inline-block bg-amber-100 text-amber-950 font-black font-mono px-2 py-0.5 rounded border border-amber-300">
                          {item.tripCount} เที่ยว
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
                onClick={() => setImportType('trips')}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  importType === 'trips'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                1. ประวัติเที่ยววิ่งรายวัน (Daily Trip Logs - รายทะเบียน)
              </button>

              <button
                type="button"
                onClick={() => setImportType('monthly_matrix')}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  importType === 'monthly_matrix'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                2. สรุปเที่ยววิ่งรายเดือนสะสม (Monthly Matrix)
              </button>
            </div>

            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-slate-800">
                {importType === 'trips'
                  ? 'รูปแบบคอลัมน์ CSV/Excel รายการเที่ยววิ่ง (ทะเบียนรถ, ชื่อพนักงาน, กลุ่มงานหรือสัญญา, วัน/เดือน/ปี ที่ขนส่ง, Shipment Number, คลังต้นทาง, ลูกค้าปลายทาง):'
                  : 'รูปแบบคอลัมน์ CSV/Excel สรุปรายเดือน (Plate, ContractGroup, DriverName, Year, Jan..Dec):'}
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
              {importType === 'trips' ? (
                <div>
                  <span className="text-emerald-400">Vehicle Number (ทะเบียนรถ), Fullname TH (ชื่อพนักงาน), Contract ID (กลุ่มงานหรือสัญญา), Date (วัน/เดือน/ปี ที่ขนส่ง), Shipment Number, Plant Name TH (คลังต้นทาง), Customer Name (ลูกค้าปลายทาง)</span>
                  <br />
                  <span className="text-slate-400">นศ.70-5832, นายสมชาย ดีงาม, COD-CLEAN/FUEL-SOUTH, 2026-08-01, 2213908381, คลังน้ำมันสุราษฎร์ธานี 2, สถานีเติมน้ำมันอากาศยานภูเก็ต</span>
                </div>
              ) : (
                <div>
                  <span className="text-emerald-400">Plate, ContractGroup, DriverName, Year, Jan, Feb, Mar, Apr, May, Jun, Jul, Aug, Sep, Oct, Nov, Dec</span>
                  <br />
                  <span className="text-slate-400">นศ.70-5832, COD-CLEAN/FUEL-SOUTH, นายสมชาย ดีงาม, 2026, 14, 18, 16, 20, 15, 19, 22, 5, 0, 0, 0, 0</span>
                </div>
              )}
            </div>

            <div className="bg-amber-50 border border-amber-200 p-2.5 rounded-xl text-xs text-amber-900 font-medium flex items-center space-x-2">
              <span className="font-extrabold text-amber-700 shrink-0">💡 หลักการนับเที่ยววิ่ง:</span>
              <span>ระบบจะนับทุก 1 รายการทะเบียนในไฟล์เป็น 1 เที่ยววิ่ง (1 ครั้ง) ในแนวคอลัมน์แนวตั้ง และสรุปยอดเที่ยววิ่งรายเดือนให้อัตโนมัติ</span>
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

      {/* Clear All / Reset Confirmation Modal */}
      {isClearAllModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-rose-200 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-rose-100 border border-rose-200 flex items-center justify-center text-rose-600 mx-auto shadow-inner">
                <RotateCcw className="w-8 h-8 text-rose-600" />
              </div>
              
              <div>
                <h3 className="text-lg font-black text-slate-900">
                  ยืนยันการล้างข้อมูลและรีเซ็ตเที่ยววิ่งเป็น 0
                </h3>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  คุณกำลังจะลบข้อมูลรายการเที่ยววิ่งทั้งหมดจำนวน <span className="font-extrabold text-rose-600 font-mono text-sm">{shipments.length} รายการ</span> และรีเซ็ตสถิติเที่ยววิ่งสะสมทุกทะเบียนรถกลับเป็น <span className="font-extrabold text-rose-600">0 เที่ยว</span>
                </p>
                <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-2.5 mt-3 font-medium">
                  ⚠️ การดำเนินการนี้จะลบรายการเที่ยววิ่งทั้งหมดในระบบ แต่ท่านสามารถบันทึกหรือนำเข้าข้อมูลใหม่ได้ทันที
                </p>
              </div>

              <div className="flex items-center justify-center space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsClearAllModalOpen(false)}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer transition-colors"
                >
                  ยกเลิก
                </button>
                <button
                  type="button"
                  onClick={handleClearAllShipments}
                  className="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-extrabold shadow-md hover:shadow-lg cursor-pointer transition-all flex items-center space-x-1.5"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>ยืนยันรีเซ็ตเป็น 0</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
