import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  LabelList,
} from 'recharts';
import {
  ShieldAlert,
  AlertOctagon,
  Award,
  FileCheck,
  CheckCircle2,
  Zap,
  TrendingUp,
  Activity,
  CalendarCheck,
  Users,
  GraduationCap,
  Truck,
  Filter,
  Layers,
  Info,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  BarChart2,
  RotateCcw,
  Maximize2,
  Minimize2,
  Route,
} from 'lucide-react';
import {
  AccidentRecord,
  NearMissRecord,
  SafetyInspection,
  SafetyKPI,
  WorkPermit,
  LegalCompliance,
  SafetyTrainingRecord,
  IvmsAlarmRecord,
  VehicleFleetItem,
  TruckAlarmRecord,
  TruckShipmentRecord,
} from '../types';
import { SHEStorage } from '../utils/storage';
import { calculateSafeWorkingDaysStats } from '../utils/dateUtils';
import { getAlarmTypeForEvent } from '../utils/alarmUtils';
import { RAW_IVMS_DATA, INITIAL_VEHICLE_FLEET, INITIAL_TRUCK_ALARM_RECORDS } from '../data/ivmsData';

const EVENT_COLORS: { [key: string]: string } = {
  // Safety Alarm Events
  'ความเร็วเกินกำหนดสิบล้อ': '#f43f5e',
  'สิบล้อขับเร็วมากกว่า 3 ครั้งใน 1 ชม': '#e11d48',
  'ความเร็วเกินกำหนดกึ่งพ่วง': '#fb7185',
  'กึ่งพ่วงขับเร็วมากกว่า 3 ครั้งใน 1 ชม': '#fda4af',
  'เบรกกะทันหัน': '#f97316',
  'ออกตัวกระชาก': '#fb923c',
  'ไม่คาดเข็มขัดนิรภัย': '#eab308',
  'มีโอกาสเกิดอุบัติเหตุ': '#dc2626',
  'ขับรถสะสมเกิน 10 ชั่วโมง': '#d97706',
  'ขับรถต่อเนื่องเกิน 4 ชั่วโมง': '#f59e0b',
  'ความเร็วเกินกำหนดในพื้นที่ควบคุม': '#ef4444',
  'มีการกดปุ่มฉุกเฉิน': '#ff2a55',

  // Abnormal Alarm Events (Matches user screenshot)
  'จอดนอกจุดที่กำหนด': '#0284c7', // Sky / dark blue
  'จอดรถติดเครื่องนานเกินกว่ากำหนด': '#0369a1',
  'จอดรถติดเครื่องนานกว่าที่กำหนด': '#0369a1', // Sky medium
  'รถออกนอกเส้นทางที่กำหนด': '#06b6d4', // Cyan
  'ไม่ได้รูดบัตร': '#10b981', // Emerald green
  'สวิตซ์ปิดกล้อง': '#84cc16', // Lime green
  'สวิตปิดกล้อง': '#84cc16',
  'สวิตซ์ปิดกล้องในคลัง': '#a3e635', // Light lime green
  'สวิตปิดกล้องในคลัง': '#a3e635',
  'เข้าในพื้นที่ห้ามเข้า': '#8b5cf6', // Violet
  'พขร ถูกระงับ/Blacklist ขึ้นขับขี่': '#ec4899', // Pink

  // Checking Alarm Events
  'MDVR ไม่พร้อมใช้งาน': '#38bdf8',
  'กล้องไม่พร้อมใช้งาน': '#818cf8',
  'HDD ไม่พร้อมใช้งาน': '#6366f1',
  'SD ไม่พร้อมใช้งาน': '#4f46e5',
  'สัญญาณ GPS ขาดหายต่อเนื่อง': '#0ea5e9',
  'GPS ขาดหายต่อเนื่อง': '#0284c7',
  'GPS ถูกถอด/หลุดหลวม': '#2563eb',
  'ระบบไฟ GPS ผิดปกติ': '#1d4ed8',
  'สัญญาณ 3G ขาดหายต่อเนื่อง': '#06b6d4',
  'อุปกรณ์ GPS ลัดวงจร': '#0891b2',
  'การเชื่อมต่อซิมการ์ดของ GPS ผิดปกติ': '#0d9488',
  'มีการรบกวนสัญญาณ GPS': '#14b8a6',
};

const FALLBACK_EVENT_COLORS = [
  '#0284c7', '#06b6d4', '#10b981', '#84cc16', '#eab308',
  '#f97316', '#f43f5e', '#8b5cf6', '#ec4899', '#3b82f6', '#38bdf8', '#a3e635'
];

interface DashboardViewProps {
  selectedMonth: string;
  accidents: AccidentRecord[];
  nearMisses: NearMissRecord[];
  inspections: SafetyInspection[];
  kpis: SafetyKPI[];
  workPermits: WorkPermit[];
  legals: LegalCompliance[];
  trainings?: SafetyTrainingRecord[];
  customIvmsData?: IvmsAlarmRecord[];
  vehicles?: VehicleFleetItem[];
  truckAlarms?: TruckAlarmRecord[];
  truckShipments?: TruckShipmentRecord[];
  systemName?: string;
  onNavigateToTruckStats?: (group?: string, plate?: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  selectedMonth,
  accidents,
  nearMisses,
  inspections,
  kpis,
  workPermits,
  legals,
  trainings = [],
  customIvmsData,
  vehicles,
  truckAlarms,
  truckShipments,
  systemName = 'IVMS',
  onNavigateToTruckStats,
}) => {
  // Use either custom user-added IVMS data or empty records
  const allIvmsData = customIvmsData !== undefined ? customIvmsData : [];
  
  // Use truckAlarms directly from Section 3 (หัวข้อที่ 3) for the bar charts
  const allTruckAlarms = useMemo(() => {
    return truckAlarms !== undefined ? truckAlarms : [];
  }, [truckAlarms]);

  // Use truckShipments or fall back to storage
  const effectiveShipments = useMemo(() => {
    if (truckShipments && truckShipments.length > 0) return truckShipments;
    return SHEStorage.getTruckShipments();
  }, [truckShipments]);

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

  // IVMS Filter States (matching Page 11 interactive layout)
  const [filterYear, setFilterYear] = useState<number>(2026);
  const [filterContractGroup, setFilterContractGroup] = useState<string>('ALL');
  const [filterAlarmType, setFilterAlarmType] = useState<string>('ALL');
  const [filterMonth, setFilterMonth] = useState<string>('ALL');
  const [filterEvent, setFilterEvent] = useState<string>('ALL');

  // Month comparison selectors for Alarm by Truck charts (Defaulting to 2 latest months)
  const [compMonthA, setCompMonthA] = useState<string>(() => latestTwoMonths.m1);
  const [compMonthB, setCompMonthB] = useState<string>(() => latestTwoMonths.m2);
  const [compYear, setCompYear] = useState<number>(2026);
  const [compFleet, setCompFleet] = useState<string>('ALL');

  // Interactive state for expanding 1 of 3 comparison charts full width
  const [expandedChart, setExpandedChart] = useState<'ALL' | 'CHART1' | 'CHART2' | 'CHART3'>('ALL');

  // Year selector for Yearly Trend Line Chart (2 contract groups comparison)
  const [trendYear, setTrendYear] = useState<number>(2026);

  // Detailed Event Breakdown Chart Filter States
  const [eventDetailYear, setEventDetailYear] = useState<number>(2026);
  const [eventDetailMonth1, setEventDetailMonth1] = useState<string>(() => latestTwoMonths.m1);
  const [eventDetailMonth2, setEventDetailMonth2] = useState<string>(() => latestTwoMonths.m2);
  const [eventDetailContract, setEventDetailContract] = useState<string>('ALL');

  // Detailed Event Breakdown Chart Data Computation
  const { eventBreakdownChartData, abnormalCount, checkingCount, safetyCount } = useMemo(() => {
    const MASTER_EVENTS: { alarmType: string; event: string }[] = systemName === 'FATIGUE' ? [
      // Fatigue (2)
      { alarmType: 'Fatigue', event: 'Fatigue - microsleep' },
      { alarmType: 'Fatigue', event: 'Fatigue - drowsiness' },

      // Attention off road (4)
      { alarmType: 'Attention off road', event: 'Attention off road - cell phone use' },
      { alarmType: 'Attention off road', event: 'Attention off road - distracted driving' },
      { alarmType: 'Attention off road', event: 'Attention off road - notifiable distracted driving' },
      { alarmType: 'Attention off road', event: 'Attention off road - notifiable eye closure' },

      // FATIGUE ไม่พร้อมใช้งาน
      { alarmType: 'FATIGUE ไม่พร้อมใช้งาน', event: 'FATIGUE ไม่พร้อมใช้งาน' },

      // Field of view exception (6)
      { alarmType: 'Field of view exception', event: 'Field of view exception - camera misaligned' },
      { alarmType: 'Field of view exception', event: 'Field of view exception - camera out of focus' },
      { alarmType: 'Field of view exception', event: 'Field of view exception - facial features obscured' },
      { alarmType: 'Field of view exception', event: 'Field of view exception - operator out of position' },
      { alarmType: 'Field of view exception', event: 'Field of view exception - sensors covered' },
      { alarmType: 'Field of view exception', event: 'Field of view exception - fatigue ไม่พร้อมใช้งาน' },
    ] : [
      // Abnormal alarm (10)
      { alarmType: 'Abnormal alarm', event: 'เข้าในพื้นที่ห้ามเข้า' },
      { alarmType: 'Abnormal alarm', event: 'จอดนอกจุดที่กำหนด' },
      { alarmType: 'Abnormal alarm', event: 'จอดรถติดเครื่องนานกว่าที่กำหนด' },
      { alarmType: 'Abnormal alarm', event: 'พขร.ถูกระงับ/Blacklist ขึ้นขับขี่' },
      { alarmType: 'Abnormal alarm', event: 'พขร.ที่รูดบัตรไม่ตรงกับ SAP' },
      { alarmType: 'Abnormal alarm', event: 'ไม่ได้รูดบัตร' },
      { alarmType: 'Abnormal alarm', event: 'รถออกนอกเส้นทางที่กำหนด' },
      { alarmType: 'Abnormal alarm', event: 'รูดบัตรซ้ำ' },
      { alarmType: 'Abnormal alarm', event: 'สวิทซ์ปิดกล้อง' },
      { alarmType: 'Abnormal alarm', event: 'สวิทซ์ปิดกล้องในคลัง' },

      // Checking alarm (11)
      { alarmType: 'Checking alarm', event: 'GPS ถูกถอดหลุดหลวม' },
      { alarmType: 'Checking alarm', event: 'HDD ไม่พร้อมใช้งาน' },
      { alarmType: 'Checking alarm', event: 'MDVR ไม่พร้อมใช้งาน' },
      { alarmType: 'Checking alarm', event: 'SD ไม่พร้อมใช้งาน' },
      { alarmType: 'Checking alarm', event: 'กล้องไม่พร้อมใช้งาน' },
      { alarmType: 'Checking alarm', event: 'การเชื่อมต่อซิมการ์ดของ GPS ผิดปกติ' },
      { alarmType: 'Checking alarm', event: 'มีการรบกวนสัญญาณ GPS' },
      { alarmType: 'Checking alarm', event: 'ระบบไฟ GPS ผิดปกติ' },
      { alarmType: 'Checking alarm', event: 'สัญญาณ 3G ขาดหายต่อเนื่อง' },
      { alarmType: 'Checking alarm', event: 'สัญญาณ GPS ขาดหายต่อเนื่อง' },
      { alarmType: 'Checking alarm', event: 'อุปกรณ์ GPS ลัดวงจร' },

      // Safety alarm (14)
      { alarmType: 'Safety alarm', event: 'กึ่งพ่วงขับเร็วมากกว่า 3 ครั้ง ใน 1 ชม.' },
      { alarmType: 'Safety alarm', event: 'ขับรถต่อเนื่องเกิน 4 ชม.' },
      { alarmType: 'Safety alarm', event: 'ขับรถสะสมเกิน 10 ชม.' },
      { alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดกึ่งพ่วง' },
      { alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดในพื้นที่ควบคุม' },
      { alarmType: 'Safety alarm', event: 'ความเร็วเกินกำหนดสิบล้อ' },
      { alarmType: 'Safety alarm', event: 'เบรกกะทันหัน' },
      { alarmType: 'Safety alarm', event: 'เบรกกะทันหัน 3 ครั้ง ใน 1 ชม.' },
      { alarmType: 'Safety alarm', event: 'มีการกดปุ่มฉุกเฉิน' },
      { alarmType: 'Safety alarm', event: 'มีโอกาสเกิดอุบัติเหตุ' },
      { alarmType: 'Safety alarm', event: 'ไม่คาดเข็มขัดนิรภัย' },
      { alarmType: 'Safety alarm', event: 'สิบล้อขับเร็วมากกว่า 3 ครั้ง ใน 1 ชม.' },
      { alarmType: 'Safety alarm', event: 'ออกตัวกระชาก' },
      { alarmType: 'Safety alarm', event: 'ออกตัวกระชาก 3 ครั้งใน 1 ชม.' },
    ];

    const map: Record<string, { m1Val: number; m2Val: number; alarmType: string }> = {};
    MASTER_EVENTS.forEach((item) => {
      map[item.event] = { m1Val: 0, m2Val: 0, alarmType: item.alarmType };
    });

    const defaultType = systemName === 'FATIGUE' ? 'Fatigue' : 'Safety alarm';
    allIvmsData.forEach((rec) => {
      if (!map[rec.event]) {
        map[rec.event] = { m1Val: 0, m2Val: 0, alarmType: rec.alarmType || defaultType };
      }
    });

    const findKey = (evtName: string) => {
      if (map[evtName]) return evtName;
      const alt1 = evtName.replace('สวิทซ์', 'สวิตช์');
      if (map[alt1]) return alt1;
      const alt2 = evtName.replace('สวิตช์', 'สวิทซ์');
      if (map[alt2]) return alt2;
      return evtName;
    };

    allIvmsData.forEach((rec) => {
      if (eventDetailYear !== 0 && rec.year !== eventDetailYear) return;
      if (eventDetailContract !== 'ALL' && rec.contractGroup !== eventDetailContract) return;

      const targetKey = findKey(rec.event);
      if (map[targetKey]) {
        if (rec.month === eventDetailMonth1) {
          map[targetKey].m1Val += rec.totalAlarm || 0;
        }
        if (rec.month === eventDetailMonth2) {
          map[targetKey].m2Val += rec.totalAlarm || 0;
        }
      }
    });

    const dataList = Object.keys(map).map((evt) => ({
      event: evt,
      alarmType: map[evt].alarmType,
      m1Val: map[evt].m1Val,
      m2Val: map[evt].m2Val,
    }));

    const type1 = systemName === 'FATIGUE' ? 'Fatigue' : 'Abnormal alarm';
    const type2 = systemName === 'FATIGUE' ? 'Attention off road' : 'Checking alarm';
    const type3 = systemName === 'FATIGUE' ? 'Field of view exception' : 'Safety alarm';

    const abCnt = dataList.filter((d) => d.alarmType === type1).length || 1;
    const chCnt = dataList.filter((d) => d.alarmType === type2).length || 1;
    const saCnt = dataList.filter((d) => d.alarmType === type3).length || 1;

    return {
      eventBreakdownChartData: dataList,
      abnormalCount: abCnt,
      checkingCount: chCnt,
      safetyCount: saCnt,
    };
  }, [allIvmsData, eventDetailYear, eventDetailMonth1, eventDetailMonth2, eventDetailContract, systemName]);

  // 3-Month comparison selectors for Contract Group chart
  const [groupMonth1, setGroupMonth1] = useState<string>('APR');
  const [groupMonth2, setGroupMonth2] = useState<string>('MAY');
  const [groupMonth3, setGroupMonth3] = useState<string>('JUN');
  const [groupYear, setGroupYear] = useState<number>(2026);

  // Top BAD Alarm view mode ('plate' for ทะเบียนรถ 10 อันดับ, 'event' for เหตุการณ์)
  const [topViewMode, setTopViewMode] = useState<'plate' | 'event'>('plate');


  // Filtered IVMS dataset
  const filteredIvms = useMemo(() => {
    return allIvmsData.filter((item) => {
      const matchYear = filterYear === 0 || item.year === filterYear;
      const matchContract = filterContractGroup === 'ALL' || item.contractGroup === filterContractGroup;
      const matchType = filterAlarmType === 'ALL' || item.alarmType === filterAlarmType;
      
      let matchMonth = true;
      if (filterMonth === 'ALL' || filterMonth === 'FULL_YEAR') {
        matchMonth = true;
      } else {
        matchMonth = item.month === filterMonth;
      }

      const matchEvent = filterEvent === 'ALL' || item.event === filterEvent;
      return matchYear && matchContract && matchType && matchMonth && matchEvent;
    });
  }, [allIvmsData, filterYear, filterContractGroup, filterAlarmType, filterMonth, filterEvent, latestTwoMonths]);

  // Aggregate KPI summary metrics for IVMS
  const totalAlarms = useMemo(() => {
    return filteredIvms.reduce((sum, item) => sum + item.totalAlarm, 0);
  }, [filteredIvms]);

  const cleanFuelAlarms = useMemo(() => {
    return filteredIvms
      .filter((i) => i.contractGroup === 'COD-CLEAN/FUEL-SOUTH')
      .reduce((sum, i) => sum + i.totalAlarm, 0);
  }, [filteredIvms]);

  const aviaSouthAlarms = useMemo(() => {
    return filteredIvms
      .filter((i) => i.contractGroup === 'STO/COD-AVIA-SOUTH')
      .reduce((sum, i) => sum + i.totalAlarm, 0);
  }, [filteredIvms]);

  const typeKey1 = systemName === 'FATIGUE' ? 'Fatigue' : 'Abnormal alarm';
  const typeKey2 = systemName === 'FATIGUE' ? 'Attention off road' : 'Checking alarm';
  const typeKey3 = systemName === 'FATIGUE' ? 'Field of view exception' : 'Safety alarm';

  const abnormalAlarmsCount = useMemo(() => {
    return filteredIvms
      .filter((i) => i.alarmType === typeKey1 || (systemName === 'FATIGUE' && i.alarmType === 'Abnormal alarm'))
      .reduce((sum, i) => sum + i.totalAlarm, 0);
  }, [filteredIvms, typeKey1, systemName]);

  const checkingAlarmsCount = useMemo(() => {
    return filteredIvms
      .filter((i) => {
        if (systemName === 'FATIGUE') {
          return (i.alarmType === 'Attention off road' || i.alarmType === 'Checking alarm') && i.event !== 'FATIGUE ไม่พร้อมใช้งาน' && i.alarmType !== 'FATIGUE ไม่พร้อมใช้งาน';
        }
        return i.alarmType === typeKey2 || i.alarmType === 'Checking alarm';
      })
      .reduce((sum, i) => sum + i.totalAlarm, 0);
  }, [filteredIvms, typeKey2, systemName]);

  const fatigueNotReadyAlarmsCount = useMemo(() => {
    return filteredIvms
      .filter((i) => i.alarmType === 'FATIGUE ไม่พร้อมใช้งาน' || i.event === 'FATIGUE ไม่พร้อมใช้งาน')
      .reduce((sum, i) => sum + i.totalAlarm, 0);
  }, [filteredIvms]);

  const safetyAlarmsCount = useMemo(() => {
    return filteredIvms
      .filter((i) => i.alarmType === typeKey3 || (systemName === 'FATIGUE' && i.alarmType === 'Safety alarm'))
      .reduce((sum, i) => sum + i.totalAlarm, 0);
  }, [filteredIvms, typeKey3, systemName]);

  // Contract Group Pie Data
  const contractGroupPieData = [
    { name: 'COD-CLEAN FUEL-SOUTH', value: cleanFuelAlarms, color: '#f59e0b' },
    { name: 'STO/COD AVIA-SOUTH', value: aviaSouthAlarms, color: '#3b82f6' },
  ];

  // Alarm Type Pie Data
  const alarmTypePieData = systemName === 'FATIGUE' ? [
    { name: typeKey1, value: abnormalAlarmsCount, color: '#10b981' },
    { name: typeKey2, value: checkingAlarmsCount, color: '#f59e0b' },
    { name: 'FATIGUE ไม่พร้อมใช้งาน', value: fatigueNotReadyAlarmsCount, color: '#8b5cf6' },
    { name: typeKey3, value: safetyAlarmsCount, color: '#f43f5e' },
  ] : [
    { name: typeKey1, value: abnormalAlarmsCount, color: '#f43f5e' },
    { name: typeKey2, value: checkingAlarmsCount, color: '#f59e0b' },
    { name: typeKey3, value: safetyAlarmsCount, color: '#10b981' },
  ];

  // Chart 1: Monthly Stacked Bar Chart (JAN - DEC) by Alarm Type (using Section 1 Ivms dataset)
  const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

  // Full year IVMS dataset for 12-month trend charts (filtered by year, contract, type, event)
  const fullYearIvms = useMemo(() => {
    return allIvmsData.filter((item) => {
      const matchYear = filterYear === 0 || item.year === filterYear;
      const matchContract = filterContractGroup === 'ALL' || item.contractGroup === filterContractGroup;
      const matchType = filterAlarmType === 'ALL' || item.alarmType === filterAlarmType;
      const matchEvent = filterEvent === 'ALL' || item.event === filterEvent;
      return matchYear && matchContract && matchType && matchEvent;
    });
  }, [allIvmsData, filterYear, filterContractGroup, filterAlarmType, filterEvent]);

  // Set of months that actually have recorded data in Topic 1 dataset
  const monthsWithIvmsData = useMemo(() => {
    const set = new Set<string>();
    fullYearIvms.forEach((item) => {
      if (item.month && item.totalAlarm > 0) {
        set.add(String(item.month).toUpperCase().trim());
      }
    });
    return set;
  }, [fullYearIvms]);

  const monthlyTypeStackedData = useMemo(() => {
    return MONTHS.map((m) => {
      const monthItems = fullYearIvms.filter((i) => i.month === m);
      const val1 = monthItems
        .filter((i) => i.alarmType === typeKey1 || (systemName === 'FATIGUE' && i.alarmType === 'Abnormal alarm'))
        .reduce((sum, i) => sum + i.totalAlarm, 0);
      const val2 = monthItems
        .filter((i) => {
          if (systemName === 'FATIGUE') {
            return (i.alarmType === 'Attention off road' || i.alarmType === 'Checking alarm') && i.event !== 'FATIGUE ไม่พร้อมใช้งาน' && i.alarmType !== 'FATIGUE ไม่พร้อมใช้งาน';
          }
          return i.alarmType === typeKey2 || i.alarmType === 'Checking alarm';
        })
        .reduce((sum, i) => sum + i.totalAlarm, 0);
      const val4 = monthItems
        .filter((i) => i.alarmType === 'FATIGUE ไม่พร้อมใช้งาน' || i.event === 'FATIGUE ไม่พร้อมใช้งาน')
        .reduce((sum, i) => sum + i.totalAlarm, 0);
      const val3 = monthItems
        .filter((i) => i.alarmType === typeKey3 || (systemName === 'FATIGUE' && i.alarmType === 'Safety alarm'))
        .reduce((sum, i) => sum + i.totalAlarm, 0);

      const totalVal = val1 + val2 + val3 + val4;

      return {
        month: m,
        [typeKey1]: val1,
        [typeKey2]: val2,
        'FATIGUE ไม่พร้อมใช้งาน': val4,
        [typeKey3]: val3,
        Total: totalVal,
        hasData: monthsWithIvmsData.has(m) || totalVal > 0,
      };
    });
  }, [fullYearIvms, typeKey1, typeKey2, typeKey3, systemName, monthsWithIvmsData]);

  // Chart 2: Grouped Bar Chart comparing Contract Groups (COD-CLEAN/FUEL-SOUTH, STO/COD-AVIA-SOUTH, Total) across 3 selected months
  const formatMonthKey = (mCode: string, year: number) => {
    const shortM = mCode.charAt(0).toUpperCase() + mCode.slice(1).toLowerCase();
    const beYear = String((year || 2026) + 543).slice(-2);
    return `${shortM}-${beYear}`;
  };

  const month1Key = useMemo(() => formatMonthKey(groupMonth1, groupYear), [groupMonth1, groupYear]);
  const month2Key = useMemo(() => {
    let key = formatMonthKey(groupMonth2, groupYear);
    if (key === month1Key) key += ' ';
    return key;
  }, [groupMonth2, groupYear, month1Key]);
  const month3Key = useMemo(() => {
    let key = formatMonthKey(groupMonth3, groupYear);
    if (key === month1Key || key === month2Key) key += '  ';
    return key;
  }, [groupMonth3, groupYear, month1Key, month2Key]);

  const groupComparisonData = useMemo(() => {
    const getSum = (mCode: string, gName: string) => {
      return allIvmsData
        .filter((item) => {
          const yMatch = groupYear === 0 || item.year === groupYear;
          const mMatch = item.month === mCode;
          const gMatch = gName === 'Total' || item.contractGroup === gName;
          return yMatch && mMatch && gMatch;
        })
        .reduce((sum, item) => sum + (item.totalAlarm || 0), 0);
    };

    const categories = ['COD-CLEAN/FUEL-SOUTH', 'STO/COD-AVIA-SOUTH', 'Total'];

    return categories.map((cat) => ({
      groupName: cat,
      [month1Key]: getSum(groupMonth1, cat),
      [month2Key]: getSum(groupMonth2, cat),
      [month3Key]: getSum(groupMonth3, cat),
    }));
  }, [allIvmsData, groupMonth1, groupMonth2, groupMonth3, groupYear, month1Key, month2Key, month3Key]);

  // Chart 3: Top BAD Alarm Event Horizontal Ranking
  const topEventsData = useMemo(() => {
    const eventMap: { [key: string]: number } = {};
    filteredIvms.forEach((item) => {
      if (item.totalAlarm > 0) {
        eventMap[item.event] = (eventMap[item.event] || 0) + item.totalAlarm;
      }
    });

    return Object.keys(eventMap)
      .map((ev) => ({
        event: ev,
        count: eventMap[ev],
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8); // Top 8 BAD events
  }, [filteredIvms]);

  // Chart 3b: Top 10 License Plates with most BAD Alarm events (ทะเบียนรถที่เกิดอลาร์มบ่อยสุด 10 อันดับ)
  const topBadTrucksData = useMemo(() => {
    const plateMap: {
      [plate: string]: {
        plate: string;
        count: number;
        driverName: string;
        contractGroup: string;
      };
    } = {};

    allTruckAlarms.forEach((item) => {
      const matchYear = filterYear === 0 || item.year === filterYear;
      const matchContract = filterContractGroup === 'ALL' || item.contractGroup === filterContractGroup;
      const matchType = filterAlarmType === 'ALL' || item.alarmType === filterAlarmType;
      
      let matchMonth = true;
      if (filterMonth === 'ALL' || filterMonth === 'FULL_YEAR') {
        matchMonth = true;
      } else {
        matchMonth = item.month === filterMonth;
      }

      const matchEvent = filterEvent === 'ALL' || item.event === filterEvent;

      if (matchYear && matchContract && matchType && matchMonth && matchEvent) {
        const pKey = item.plate ? item.plate.trim() : 'ไม่ระบุทะเบียน';
        if (!plateMap[pKey]) {
          plateMap[pKey] = {
            plate: pKey,
            count: 0,
            driverName: item.driverName || '-',
            contractGroup: item.contractGroup || '-',
          };
        }
        plateMap[pKey].count += item.totalAlarm || 0;
        if (item.driverName && plateMap[pKey].driverName === '-') {
          plateMap[pKey].driverName = item.driverName;
        }
      }
    });

    return Object.values(plateMap)
      .filter((item) => item.count > 0)
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)
      .map((item) => ({
        ...item,
        displayLabel: item.plate,
      }));
  }, [allTruckAlarms, filterYear, filterContractGroup, filterAlarmType, filterMonth, filterEvent]);

  // Chart 4: % MoM Change (Month over Month percentage change calculated from Section 1 dataset)
  const momChangeData = useMemo(() => {
    const list: { month: string; percentChange: number; hasData: boolean }[] = [];
    let prevTotal: number | null = null;
    let isFirstRecordedMonth = true;

    monthlyTypeStackedData.forEach((mItem) => {
      if (!mItem.hasData) {
        list.push({ month: mItem.month, percentChange: 0, hasData: false });
      } else {
        if (isFirstRecordedMonth || prevTotal === null) {
          list.push({ month: mItem.month, percentChange: 0, hasData: true });
          isFirstRecordedMonth = false;
        } else {
          const change = prevTotal > 0 ? ((mItem.Total - prevTotal) / prevTotal) * 100 : 0;
          list.push({ month: mItem.month, percentChange: Number(change.toFixed(2)), hasData: true });
        }
        prevTotal = mItem.Total;
      }
    });

    return list;
  }, [monthlyTypeStackedData]);

  // Interactive state for Cumulative Alarms vs Cumulative Trips Chart
  const [cumChartViewMode, setCumChartViewMode] = useState<'BOTH' | 'CUMULATIVE' | 'MONTHLY'>('BOTH');
  const [isCumTableOpen, setIsCumTableOpen] = useState<boolean>(false);

  // Cumulative Alarms vs Cumulative Trips (รายเดือน)
  const monthlyCumulativeComparisonData = useMemo(() => {
    const MONTH_NAMES_TH = [
      'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
      'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
    ];
    let cumAlarms = 0;
    let cumTrips = 0;

    return MONTHS.map((mEn, idx) => {
      const mTh = MONTH_NAMES_TH[idx];
      const mNo = idx + 1;

      // Filter Monthly Alarms from fullYearIvms
      const monthAlarmVal = fullYearIvms
        .filter((i) => {
          if (i.month === mEn) return true;
          if (typeof i.month === 'number' && i.month === mNo) return true;
          if (typeof i.month === 'string') {
            const u = i.month.toUpperCase().trim();
            return u === mEn || u === mTh || Number(u) === mNo;
          }
          return false;
        })
        .reduce((sum, i) => sum + (i.totalAlarm || 0), 0);

      // Filter Monthly Trips from effectiveShipments
      const monthTripVal = effectiveShipments
        .filter((s) => {
          const matchYear = filterYear === 0 || s.year === filterYear;
          const matchContract = filterContractGroup === 'ALL' || s.contractGroup === filterContractGroup;
          let matchMonth = false;
          if (s.monthNo) {
            matchMonth = s.monthNo === mNo;
          } else if (s.month) {
            const u = s.month.toUpperCase().trim();
            matchMonth = u === mEn || u === mTh || Number(u) === mNo;
          } else if (s.date) {
            const d = new Date(s.date);
            if (!isNaN(d.getTime())) {
              matchMonth = d.getMonth() + 1 === mNo;
            }
          }
          return matchYear && matchContract && matchMonth;
        })
        .reduce((sum, s) => {
          const cnt = Number(s.tripCount);
          return sum + (isNaN(cnt) || cnt <= 0 ? 1 : cnt);
        }, 0);

      cumAlarms += monthAlarmVal;
      cumTrips += monthTripVal;

      const alarmRatePer100 = monthTripVal > 0 ? Number(((monthAlarmVal / monthTripVal) * 100).toFixed(2)) : 0;
      const cumAlarmRatePer100 = cumTrips > 0 ? Number(((cumAlarms / cumTrips) * 100).toFixed(2)) : 0;

      return {
        month: mEn,
        monthTh: mTh,
        monthNo: mNo,
        monthlyAlarms: monthAlarmVal,
        monthlyTrips: monthTripVal,
        cumulativeAlarms: monthAlarmVal > 0 || monthTripVal > 0 ? cumAlarms : 0,
        cumulativeTrips: monthTripVal > 0 ? cumTrips : 0,
        alarmRate: alarmRatePer100,
        cumAlarmRate: monthTripVal > 0 ? cumAlarmRatePer100 : 0,
      };
    });
  }, [fullYearIvms, effectiveShipments, filterYear, filterContractGroup]);

  // Overall cumulative totals for KPI summary
  const lastCumulative = useMemo(() => {
    if (monthlyCumulativeComparisonData.length === 0) {
      return { totalTrips: 0, totalAlarms: 0, overallRate: 0 };
    }
    const totalTrips = monthlyCumulativeComparisonData.reduce((sum, d) => sum + d.monthlyTrips, 0);
    const totalAlarms = monthlyCumulativeComparisonData.reduce((sum, d) => sum + d.monthlyAlarms, 0);
    const overallRate = totalTrips > 0 ? Number(((totalAlarms / totalTrips) * 100).toFixed(2)) : 0;

    return {
      totalTrips,
      totalAlarms,
      overallRate,
    };
  }, [monthlyCumulativeComparisonData]);

  // Unified Y-Axis Max Domain so Alarms and Trips share the exact same scale
  // Ensures line graph sits below bar graph whenever alarm count < trip count
  const chartMaxYDomain = useMemo(() => {
    let maxVal = 0;
    monthlyCumulativeComparisonData.forEach((d) => {
      if (d.monthlyTrips > maxVal) maxVal = d.monthlyTrips;
      if (d.monthlyAlarms > maxVal) maxVal = d.monthlyAlarms;
    });
    if (maxVal <= 0) return 100;
    const padded = maxVal * 1.15;
    const magnitude = Math.pow(10, Math.floor(Math.log10(padded)));
    const normalized = padded / magnitude;
    const roundedNorm = Math.ceil(normalized * 2) / 2;
    return Math.max(10, Math.ceil(roundedNorm * magnitude));
  }, [monthlyCumulativeComparisonData]);

  // Unique Events for Filter Dropdown dynamically filtered by selected Alarm Type, Contract Group, and Year
  const uniqueEvents = useMemo(() => {
    const set = new Set<string>();

    // Standard checking alarm events (including MDVR ไม่พร้อมใช้งาน) when Checking alarm or ALL is selected
    if (filterAlarmType === 'Checking alarm' || filterAlarmType === 'ALL') {
      set.add('MDVR ไม่พร้อมใช้งาน');
      set.add('กล้องไม่พร้อมใช้งาน');
      set.add('HDD ไม่พร้อมใช้งาน');
      set.add('SD ไม่พร้อมใช้งาน');
      set.add('GPS ถูกถอด/หลุดหลวม');
      set.add('การเชื่อมต่อซิมการ์ดของ GPS ผิดปกติ');
      set.add('มีการรบกวนสัญญาณ GPS');
      set.add('ระบบไฟ GPS ผิดปกติ');
      set.add('สัญญาณ 3G ขาดหายต่อเนื่อง');
      set.add('สัญญาณ GPS ขาดหายต่อเนื่อง');
      set.add('อุปกรณ์ GPS ลัดวงจร');
    }

    allIvmsData.forEach((i) => {
      const matchYear = filterYear === 0 || i.year === filterYear;
      const matchContract = filterContractGroup === 'ALL' || i.contractGroup === filterContractGroup;
      const matchType = filterAlarmType === 'ALL' || i.alarmType === filterAlarmType;
      if (matchYear && matchContract && matchType) {
        set.add(i.event);
      }
    });
    return ['ALL', ...Array.from(set).sort()];
  }, [allIvmsData, filterYear, filterContractGroup, filterAlarmType]);

  // Reset selected filterEvent if it is no longer present in uniqueEvents
  useEffect(() => {
    if (filterEvent !== 'ALL' && !uniqueEvents.includes(filterEvent)) {
      setFilterEvent('ALL');
    }
  }, [uniqueEvents, filterEvent]);

  // --- SHE Safety KPI Calculations below ---
  const safeDaysStats = calculateSafeWorkingDaysStats(accidents);
  const ltiCount = accidents.filter((a) => a.severity === 'LTI').length;
  const nltiCount = accidents.filter((a) => a.severity === 'NLTI').length;
  const totalAccidents = ltiCount + nltiCount;
  const nearMissCount = nearMisses.length;
  const activePermits = workPermits.filter((w) => w.status === 'อนุมัติ/กำลังทำงาน').length;
  const avgInspectionScore =
    inspections.length > 0
      ? Math.round(inspections.reduce((sum, i) => sum + i.scorePercentage, 0) / inspections.length)
      : 95;
  const legalCompliancePercent =
    legals.length > 0 ? Math.round((legals.filter((l) => l.status === 'สอดคล้อง').length / legals.length) * 100) : 100;

  // --- CHART DATA AGGREGATORS FOR TRUCK ALARMS & YEARLY TREND ---

  // List of available contract groups dynamically extracted from allTruckAlarms
  const availableContractGroups = useMemo(() => {
    const set = new Set<string>();
    allTruckAlarms.forEach((r) => {
      if (r.contractGroup) set.add(r.contractGroup.trim());
    });
    return Array.from(set).sort();
  }, [allTruckAlarms]);

  // Helper function to build comparison data grouped by Plate and Event
  const buildPlateEventComparisonData = useCallback(
    (targetAlarmType: string) => {
      const plateMap: {
        [plate: string]: {
          driverName: string;
          contractGroup: string;
          totalCombined: number;
          events: { [eventName: string]: number };
        };
      } = {};
      const uniqueEventsSet = new Set<string>();

      allTruckAlarms.forEach((r) => {
        const yMatch = compYear === 0 || r.year === compYear;
        const fMatch = compFleet === 'ALL' || r.contractGroup === compFleet;
        const mMatch = compMonthA === 'ALL' || compMonthB === 'ALL' || r.month === compMonthA || r.month === compMonthB;
        const effectiveType = r.alarmType || getAlarmTypeForEvent(r.event, systemName);

        const isMatch = effectiveType === targetAlarmType ||
          (systemName === 'FATIGUE' && (
            (targetAlarmType === 'Fatigue' && (effectiveType === 'Fatigue' || effectiveType === 'Abnormal alarm')) ||
            (targetAlarmType === 'Attention off road' && (effectiveType === 'Attention off road' || effectiveType === 'Checking alarm')) ||
            (targetAlarmType === 'Field of view exception' && (effectiveType === 'Field of view exception' || effectiveType === 'Safety alarm'))
          ));

        if (yMatch && fMatch && mMatch && isMatch) {
          const plateKey = r.plate ? r.plate.trim() : 'ไม่ระบุทะเบียน';
          const eventName = r.event ? r.event.trim() : 'ไม่ระบุ Event';
          const cnt = r.totalAlarm || 1;

          if (!plateMap[plateKey]) {
            plateMap[plateKey] = {
              driverName: r.driverName || '',
              contractGroup: r.contractGroup || '',
              totalCombined: 0,
              events: {},
            };
          }

          if (r.driverName && !plateMap[plateKey].driverName) {
            plateMap[plateKey].driverName = r.driverName;
          }
          if (r.contractGroup && !plateMap[plateKey].contractGroup) {
            plateMap[plateKey].contractGroup = r.contractGroup;
          }

          plateMap[plateKey].events[eventName] = (plateMap[plateKey].events[eventName] || 0) + cnt;
          plateMap[plateKey].totalCombined += cnt;
          uniqueEventsSet.add(eventName);
        }
      });

      const eventsList = Array.from(uniqueEventsSet);

      const data = Object.keys(plateMap)
        .map((plate) => {
          const cg = plateMap[plate].contractGroup || '-';
          return {
            plate,
            displayLabel: plate,
            driverName: plateMap[plate].driverName || '-',
            contractGroup: cg,
            totalCombined: plateMap[plate].totalCombined,
            ...plateMap[plate].events,
          };
        })
        .filter((item) => item.totalCombined > 0)
        .sort((a, b) => b.totalCombined - a.totalCombined)
        .slice(0, 10);

      return { data, events: eventsList };
    },
    [allTruckAlarms, compMonthA, compMonthB, compYear, compFleet, systemName]
  );

  const targetType1 = systemName === 'FATIGUE' ? 'Fatigue' : 'Abnormal alarm';
  const targetType2 = systemName === 'FATIGUE' ? 'Attention off road' : 'Checking alarm';
  const targetType3 = systemName === 'FATIGUE' ? 'Field of view exception' : 'Safety alarm';

  const safetyComparisonData = useMemo(
    () => buildPlateEventComparisonData(targetType3),
    [buildPlateEventComparisonData, targetType3]
  );

  const checkingComparisonData = useMemo(
    () => buildPlateEventComparisonData(targetType2),
    [buildPlateEventComparisonData, targetType2]
  );

  const abnormalComparisonData = useMemo(
    () => buildPlateEventComparisonData(targetType1),
    [buildPlateEventComparisonData, targetType1]
  );

  // 3. Yearly Line Trend Chart (Comparing the 2 Contract Groups)
  const ALL_MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

  const yearlyContractGroupTrend = useMemo(() => {
    return ALL_MONTHS.map((m) => {
      const cleanFuelValIvms = allIvmsData
        .filter((r) => r.month === m && (trendYear === 0 || r.year === trendYear) && r.contractGroup === 'COD-CLEAN/FUEL-SOUTH')
        .reduce((sum, r) => sum + (r.totalAlarm || 0), 0);
      const cleanFuelValTruck = allTruckAlarms
        .filter((r) => r.month === m && (trendYear === 0 || r.year === trendYear) && r.contractGroup === 'COD-CLEAN/FUEL-SOUTH')
        .reduce((sum, r) => sum + (r.totalAlarm || 0), 0);

      const aviaSouthValIvms = allIvmsData
        .filter((r) => r.month === m && (trendYear === 0 || r.year === trendYear) && r.contractGroup === 'STO/COD-AVIA-SOUTH')
        .reduce((sum, r) => sum + (r.totalAlarm || 0), 0);
      const aviaSouthValTruck = allTruckAlarms
        .filter((r) => r.month === m && (trendYear === 0 || r.year === trendYear) && r.contractGroup === 'STO/COD-AVIA-SOUTH')
        .reduce((sum, r) => sum + (r.totalAlarm || 0), 0);

      return {
        month: m,
        'COD-CLEAN/FUEL-SOUTH': Math.max(cleanFuelValIvms, cleanFuelValTruck),
        'STO/COD-AVIA-SOUTH': Math.max(aviaSouthValIvms, aviaSouthValTruck),
      };
    });
  }, [allIvmsData, allTruckAlarms, trendYear]);

  return (

    <div className="space-y-6 pb-12 text-slate-200">
      {/* ======================================================== */}
      {/* SECTION 1: IVMS ALARM REPLICA DASHBOARD (PAGE 11 OF FILE) */}
      {/* ======================================================== */}

      {/* Main Page Title Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-sky-950 border border-slate-800 rounded-xl p-5 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg md:text-xl font-bold text-white flex items-center tracking-tight">
            <Truck className="w-6 h-6 text-sky-400 mr-2.5 shrink-0" />
            สถิติการเกิด Alarm ระบบ {systemName} (COD-CLEAN/FUEL-SOUTH + STO-COD/AVIA-SOUTH)
          </h1>
          <p className="text-xs text-slate-300 font-medium mt-1.5">
            แดชบอร์ดสรุปผลการแจ้งเตือนพฤติกรรมการขับขี่ และระบบติดตาม GPS
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="px-2.5 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded-full font-bold">
            COD-CLEAN/FUEL-SOUTH: {cleanFuelAlarms.toLocaleString()} ครั้ง
          </span>
          <span className="px-2.5 py-1 bg-sky-500/20 text-sky-300 border border-sky-500/40 rounded-full font-bold">
            STO/COD-AVIA-SOUTH: {aviaSouthAlarms.toLocaleString()} ครั้ง
          </span>
        </div>
      </div>

      {/* TOP DASHBOARD INTERACTIVE FILTER TOOLBAR */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-3">
        {/* Filter Header & Active State Badge + Reset */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
          <div className="flex items-center space-x-2.5">
            <div className="p-1.5 bg-sky-100 border border-sky-300 rounded-lg text-sky-700">
              <Filter className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider block">
                ตัวกรองแดชบอร์ด {systemName} (Top Dashboard Control Panel)
              </span>
              <span className="text-[11px] text-slate-600 font-medium">
                เลือกเงื่อนไขเพื่อกรองผลลัพธ์กราฟและสถิติด้านล่างทันที
              </span>
            </div>
          </div>

          {/* Reset & Active Filter Indicator */}
          <div className="flex items-center space-x-2">
            {(filterYear !== 2026 || filterContractGroup !== 'ALL' || filterAlarmType !== 'ALL' || filterMonth !== 'ALL' || filterEvent !== 'ALL') && (
              <span className="px-2.5 py-1 bg-amber-100 text-amber-900 border border-amber-300 rounded-full text-[11px] font-bold flex items-center space-x-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                <span>กำลังกรองข้อมูล</span>
              </span>
            )}
            <button
              onClick={() => {
                setFilterYear(2026);
                setFilterContractGroup('ALL');
                setFilterAlarmType('ALL');
                setFilterMonth('ALL');
                setFilterEvent('ALL');
                setCompMonthA(latestTwoMonths.m1);
                setCompMonthB(latestTwoMonths.m2);
              }}
              className="px-3 py-1.5 text-xs text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg transition-all cursor-pointer flex items-center space-x-1.5 font-bold"
            >
              <RotateCcw className="w-3.5 h-3.5 text-sky-600" />
              <span>ล้างตัวกรองทั้งหมด</span>
            </button>
          </div>
        </div>

        {/* Filter Controls Horizontal Row/Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-1">
          {/* 1. YEAR (ปี) */}
          <div className="space-y-1">
            <label className="text-[10px] font-extrabold text-slate-700 uppercase tracking-wider block">
              1. YEAR (ปี)
            </label>
            <select
              value={filterYear}
              onChange={(e) => setFilterYear(Number(e.target.value))}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-sky-500 transition-colors cursor-pointer"
            >
              <option value={2026}>ปี 2026 (ค.ศ. 2026)</option>
              <option value={2025}>ปี 2025 (ค.ศ. 2025)</option>
            </select>
          </div>

          {/* 2. CONTRACT GROUP (กลุ่มงาน) */}
          <div className="space-y-1">
            <label className="text-[10px] font-extrabold text-slate-700 uppercase tracking-wider block">
              2. CONTRACT GROUP (กลุ่มงาน)
            </label>
            <select
              value={filterContractGroup}
              onChange={(e) => setFilterContractGroup(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-sky-500 transition-colors cursor-pointer"
            >
              <option value="ALL">ทั้งหมด (All Contract Groups)</option>
              <option value="COD-CLEAN/FUEL-SOUTH">COD-CLEAN/FUEL-SOUTH</option>
              <option value="STO/COD-AVIA-SOUTH">STO/COD-AVIA-SOUTH</option>
            </select>
          </div>

          {/* 3. ALARM TYPE (ประเภทอลาร์ม) */}
          <div className="space-y-1">
            <label className="text-[10px] font-extrabold text-slate-700 uppercase tracking-wider block">
              3. ALARM TYPE (ประเภทอลาร์ม)
            </label>
            <select
              value={filterAlarmType}
              onChange={(e) => setFilterAlarmType(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-sky-500 transition-colors cursor-pointer"
            >
              <option value="ALL">ทั้งหมด (All Alarm Types)</option>
              {systemName === 'FATIGUE' ? (
                <>
                  <option value="Fatigue">Fatigue (อาการง่วงนอน/เหนื่อยล้า)</option>
                  <option value="Attention off road">Attention off road (เสียสมาธิ/ไม่มองทาง)</option>
                  <option value="Field of view exception">Field of view exception (กล้องเบี่ยงเบน/บดบัง)</option>
                  <option value="FATIGUE ไม่พร้อมใช้งาน">FATIGUE ไม่พร้อมใช้งาน</option>
                </>
              ) : (
                <>
                  <option value="Abnormal alarm">Abnormal alarm (ผิดปกติ)</option>
                  <option value="Checking alarm">Checking alarm (ตรวจเช็ค)</option>
                  <option value="Safety alarm">Safety alarm (พฤติกรรม)</option>
                </>
              )}
            </select>
          </div>

          {/* 4. MONTH (เดือน) */}
          <div className="space-y-1">
            <label className="text-[10px] font-extrabold text-slate-700 uppercase tracking-wider block">
              4. MONTH (เดือน)
            </label>
            <select
              value={filterMonth}
              onChange={(e) => setFilterMonth(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-sky-500 transition-colors cursor-pointer"
            >
              <option value="ALL">ทุกเดือนในรอบปี (JAN - DEC)</option>
              {MONTHS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          {/* 5. EVENT (เหตุการณ์เฉพาะ) */}
          <div className="space-y-1">
            <label className="text-[10px] font-extrabold text-slate-700 uppercase tracking-wider block">
              5. EVENT (เหตุการณ์เฉพาะ)
            </label>
            <select
              value={filterEvent}
              onChange={(e) => setFilterEvent(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-sky-500 transition-colors cursor-pointer truncate"
            >
              {uniqueEvents.map((ev) => (
                <option key={ev} value={ev}>
                  {ev === 'ALL' ? 'ทุกเหตุการณ์ (All Events)' : ev}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Top Banner KPI Donut & Total Cards (Page 11 Top Header) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: ToTal alarm */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex items-center justify-between relative overflow-hidden">
          <div className="z-10">
            <span className="text-xs uppercase tracking-wider font-extrabold text-slate-600">Total Alarm</span>
            <h2 className="text-4xl font-black text-amber-600 mt-1 font-mono tracking-tight">
              {totalAlarms.toLocaleString()}
            </h2>
            <p className="text-xs text-slate-600 font-medium mt-1">จำนวนการเกิดการแจ้งเตือนสะสมรวม</p>
          </div>
          <div className="w-16 h-16 rounded-2xl bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-700 shrink-0">
            <AlertTriangle className="w-8 h-8" />
          </div>
        </div>

        {/* Card 2: Donut Chart - สัดส่วนตามกลุ่มสัญญา (Contract Group) */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex items-center justify-between">
          <div className="w-1/2">
            <span className="text-xs font-extrabold text-slate-900 block">สัดส่วนตามกลุ่มงาน</span>
            <div className="mt-2 space-y-1 text-[11px]">
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                <span className="text-slate-700 font-medium">CLEAN FUEL:</span>
                <strong className="text-slate-900 font-mono">
                  {totalAlarms > 0 ? Math.round((cleanFuelAlarms / totalAlarms) * 100) : 0}%
                </strong>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-500"></span>
                <span className="text-slate-700 font-medium">AVIA SOUTH:</span>
                <strong className="text-slate-900 font-mono">
                  {totalAlarms > 0 ? Math.round((aviaSouthAlarms / totalAlarms) * 100) : 0}%
                </strong>
              </div>
            </div>
          </div>
          <div className="w-1/2 h-28 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={contractGroupPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={28}
                  outerRadius={45}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {contractGroupPieData.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '8px', color: '#0f172a', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 3: Donut Chart - สัดส่วนตามประเภท Alarm (Alarm Type) */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex items-center justify-between">
          <div className="w-1/2">
            <span className="text-xs font-extrabold text-slate-900 block">สัดส่วนประเภท Alarm</span>
            <div className="mt-1.5 space-y-1 text-[11px]">
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                <span className="text-slate-700 font-medium">{typeKey1}:</span>
                <strong className="text-rose-700 font-mono font-bold">
                  {totalAlarms > 0 ? Math.round((abnormalAlarmsCount / totalAlarms) * 100) : 0}%
                </strong>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                <span className="text-slate-700 font-medium">{typeKey2}:</span>
                <strong className="text-amber-700 font-mono font-bold">
                  {totalAlarms > 0 ? Math.round((checkingAlarmsCount / totalAlarms) * 100) : 0}%
                </strong>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                <span className="text-slate-700 font-medium">{typeKey3}:</span>
                <strong className="text-emerald-700 font-mono font-bold">
                  {totalAlarms > 0 ? Math.round((safetyAlarmsCount / totalAlarms) * 100) : 0}%
                </strong>
              </div>
            </div>
          </div>
          <div className="w-1/2 h-28 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={alarmTypePieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={28}
                  outerRadius={45}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {alarmTypePieData.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '8px', color: '#0f172a', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Main Content Layout with Full Width Visual Analytics */}
      <div className="space-y-6">
          {/* Chart 1: ภาพรวมสถิติการเกิด Alarm ระบบ IVMS (Monthly Stacked Bar) */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 border-b border-slate-200 pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center">
                  <BarChart2 className="w-5 h-5 text-amber-600 mr-2" />
                  ภาพรวมสถิติการเกิด Alarm ระบบ {systemName || 'IVMS'}
                </h2>
                <p className="text-xs text-slate-600 font-medium">
                  กราฟแท่งแสดงจำนวนการเกิด Alarm สะสมรายเดือน แยกตามประเภท {typeKey1}, {typeKey2}{systemName === 'FATIGUE' ? ', FATIGUE ไม่พร้อมใช้งาน' : ''} และ {typeKey3}
                </p>
              </div>
              <div className="flex items-center space-x-2 text-[10px] font-bold">
                <span className="flex items-center text-rose-700">
                  <span className="w-2.5 h-2.5 rounded bg-rose-500 mr-1"></span> {typeKey1}
                </span>
                <span className="flex items-center text-amber-700">
                  <span className="w-2.5 h-2.5 rounded bg-amber-500 mr-1"></span> {typeKey2}
                </span>
                {systemName === 'FATIGUE' && (
                  <span className="flex items-center text-purple-700">
                    <span className="w-2.5 h-2.5 rounded bg-purple-500 mr-1"></span> FATIGUE ไม่พร้อมใช้งาน
                  </span>
                )}
                <span className="flex items-center text-emerald-700">
                  <span className="w-2.5 h-2.5 rounded bg-emerald-500 mr-1"></span> {typeKey3}
                </span>
              </div>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyTypeStackedData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="month" stroke="#475569" fontSize={12} fontWeight={600} />
                  <YAxis stroke="#475569" fontSize={12} fontWeight={600} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '8px', color: '#0f172a', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                  />
                  <Bar dataKey={typeKey1} stackId="a" fill="#f43f5e" radius={[0, 0, 0, 0]}>
                    <LabelList
                      dataKey={typeKey1}
                      position="center"
                      fill="#ffffff"
                      fontSize={11}
                      fontWeight={700}
                      formatter={(val: any) => (val && Number(val) > 0 ? Number(val).toLocaleString() : '')}
                    />
                  </Bar>
                  <Bar dataKey={typeKey2} stackId="a" fill="#f59e0b" radius={[0, 0, 0, 0]}>
                    <LabelList
                      dataKey={typeKey2}
                      position="center"
                      fill="#ffffff"
                      fontSize={11}
                      fontWeight={700}
                      formatter={(val: any) => (val && Number(val) > 0 ? Number(val).toLocaleString() : '')}
                    />
                  </Bar>
                  {systemName === 'FATIGUE' && (
                    <Bar dataKey="FATIGUE ไม่พร้อมใช้งาน" stackId="a" fill="#8b5cf6" radius={[0, 0, 0, 0]}>
                      <LabelList
                        dataKey="FATIGUE ไม่พร้อมใช้งาน"
                        position="center"
                        fill="#ffffff"
                        fontSize={11}
                        fontWeight={700}
                        formatter={(val: any) => (val && Number(val) > 0 ? Number(val).toLocaleString() : '')}
                      />
                    </Bar>
                  )}
                  <Bar dataKey={typeKey3} stackId="a" fill="#10b981" radius={[4, 4, 0, 0]}>
                    <LabelList
                      dataKey={typeKey3}
                      position="center"
                      fill="#ffffff"
                      fontSize={11}
                      fontWeight={700}
                      formatter={(val: any) => (val && Number(val) > 0 ? Number(val).toLocaleString() : '')}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 1.5: จำนวน Alarm แต่ละประเภท (Detailed Category Column Chart matching reference image) */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 border-b border-slate-200 pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center flex-wrap gap-1">
                  <BarChart2 className="w-5 h-5 text-sky-600 mr-1 shrink-0" />
                  <span>จำนวน Alarm แต่ละประเภท</span>
                  <span className="text-sky-700 font-mono font-bold">เดือน {eventDetailMonth1}</span>
                  <span className="text-slate-600">เทียบกับเดือน</span>
                  <span className="text-sky-700 font-mono font-bold">{eventDetailMonth2}</span>
                  <span className="text-slate-600">สัญญา</span>
                  <span className="text-amber-700 font-bold">
                    {eventDetailContract === 'ALL' ? 'ทั้งหมด (All Contracts)' : eventDetailContract}
                  </span>
                </h2>
                <p className="text-xs text-slate-600 font-medium mt-0.5">
                  กราฟแสดงจำนวนการเกิด Alarm รายประเภทเหตุการณ์ย่อย เปรียบเทียบ 2 เดือน และจัดหมวดหมู่ตาม {typeKey1}, {typeKey2} และ {typeKey3}
                </p>
              </div>

              {/* Filters for Month 1, Month 2, Contract, Year */}
              <div className="flex flex-wrap items-center gap-2">
                <div>
                  <label className="block text-[10px] text-blue-700 font-bold mb-0.5">เดือนที่ 1</label>
                  <select
                    value={eventDetailMonth1}
                    onChange={(e) => setEventDetailMonth1(e.target.value)}
                    className="bg-slate-50 border border-blue-300 rounded-lg px-2.5 py-1 text-xs text-blue-900 font-bold focus:outline-none cursor-pointer"
                  >
                    {['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'].map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] text-sky-700 font-bold mb-0.5">เดือนที่ 2</label>
                  <select
                    value={eventDetailMonth2}
                    onChange={(e) => setEventDetailMonth2(e.target.value)}
                    className="bg-slate-50 border border-sky-300 rounded-lg px-2.5 py-1 text-xs text-sky-900 font-bold focus:outline-none cursor-pointer"
                  >
                    {['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'].map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] text-slate-700 font-bold mb-0.5">สัญญา / กลุ่มงาน</label>
                  <select
                    value={eventDetailContract}
                    onChange={(e) => setEventDetailContract(e.target.value)}
                    className="bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1 text-xs text-slate-900 font-bold focus:outline-none cursor-pointer"
                  >
                    <option value="ALL">ทุกสัญญา (All Contracts)</option>
                    <option value="COD-CLEAN/FUEL-SOUTH">COD-CLEAN/FUEL-SOUTH</option>
                    <option value="STO/COD-AVIA-SOUTH">STO/COD-AVIA-SOUTH</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] text-amber-700 font-bold mb-0.5">ปี</label>
                  <select
                    value={eventDetailYear}
                    onChange={(e) => setEventDetailYear(Number(e.target.value))}
                    className="bg-slate-50 border border-amber-300 rounded-lg px-2.5 py-1 text-xs text-amber-900 font-bold focus:outline-none cursor-pointer"
                  >
                    <option value={2026}>2026</option>
                    <option value={2025}>2025</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Legend */}
            <div className="flex items-center justify-end space-x-4 text-xs font-bold pr-2">
              <div className="flex items-center space-x-1.5">
                <span className="w-3 h-3 rounded-sm bg-blue-600"></span>
                <span className="text-slate-800">เดือน {eventDetailMonth1}</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="w-3 h-3 rounded-sm bg-sky-500"></span>
                <span className="text-slate-800">เดือน {eventDetailMonth2}</span>
              </div>
              <div className="flex items-center space-x-1.5 bg-red-50 border border-red-200 px-2.5 py-0.5 rounded-full">
                <span className="w-3.5 h-3.5 rounded-full bg-red-600 text-white text-[9px] font-black flex items-center justify-center leading-none">▲</span>
                <span className="text-red-700 font-bold text-xs">เฉพาะค่าที่เพิ่มสูงขึ้น</span>
              </div>
            </div>

            {/* Chart Area */}
            <div className="overflow-x-auto pb-2">
              <div className="min-w-[1100px]">
                <div className="h-[380px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={eventBreakdownChartData}
                      margin={{ top: 32, right: 15, left: 0, bottom: 120 }}
                      barCategoryGap="15%"
                      barGap={2}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={true} horizontal={true} />
                      <XAxis
                        dataKey="event"
                        interval={0}
                        angle={-90}
                        textAnchor="end"
                        tick={{ fill: '#334155', fontSize: 10, fontWeight: 600 }}
                        height={120}
                      />
                      <YAxis stroke="#475569" fontSize={11} fontWeight={600} allowDecimals={false} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '8px', color: '#0f172a', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                        formatter={(value: any, name: any, item: any) => {
                          const m1 = item?.payload?.m1Val ?? 0;
                          const m2 = item?.payload?.m2Val ?? 0;
                          const isM2 = name === `เดือน ${eventDetailMonth2}`;
                          if (isM2 && m2 > m1) {
                            const diff = m2 - m1;
                            return [`${value} ครั้ง (🔺 เพิ่มขึ้น +${diff} ครั้ง)`, name];
                          }
                          return [`${value} ครั้ง`, name];
                        }}
                      />
                      <Bar dataKey="m1Val" name={`เดือน ${eventDetailMonth1}`} fill="#2563eb" radius={[3, 3, 0, 0]}>
                        <LabelList
                          dataKey="m1Val"
                          position="top"
                          formatter={(val: number) => (val > 0 ? val : '')}
                          style={{ fill: '#1d4ed8', fontSize: 10, fontWeight: 'bold' }}
                        />
                      </Bar>
                      <Bar dataKey="m2Val" name={`เดือน ${eventDetailMonth2}`} fill="#0ea5e9" radius={[3, 3, 0, 0]}>
                        <LabelList
                          dataKey="m2Val"
                          position="top"
                          content={(props: any) => {
                            const { x, y, width, value, index, payload } = props;
                            if (value === undefined || value === null || value <= 0) return null;

                            const item = payload || (eventBreakdownChartData && eventBreakdownChartData[index]);
                            const m1 = item?.m1Val ?? 0;
                            const m2 = item?.m2Val ?? value ?? 0;
                            const isIncrease = m2 > m1;

                            const cx = x + width / 2;

                            return (
                              <g>
                                {isIncrease && (
                                  <g transform={`translate(${cx}, ${y - 15})`}>
                                    <rect
                                      x={-11}
                                      y={-10}
                                      width={22}
                                      height={12}
                                      rx={3}
                                      fill="#dc2626"
                                      stroke="#ffffff"
                                      strokeWidth={1}
                                    />
                                    <text
                                      x={0}
                                      y={-1}
                                      fill="#ffffff"
                                      textAnchor="middle"
                                      fontSize={9}
                                      fontWeight="900"
                                    >
                                      ▲
                                    </text>
                                  </g>
                                )}
                                <text
                                  x={cx}
                                  y={isIncrease ? y - 2 : y - 3}
                                  fill={isIncrease ? '#dc2626' : '#0369a1'}
                                  textAnchor="middle"
                                  fontSize={10}
                                  fontWeight={isIncrease ? '900' : 'bold'}
                                >
                                  {value}
                                </text>
                              </g>
                            );
                          }}
                        />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Bottom Category Brackets matching image */}
                <div className="pt-2.5 border-t border-slate-200 ml-[40px]">
                  <div
                    className="grid text-center font-bold gap-1.5"
                    style={{ gridTemplateColumns: `${abnormalCount}fr ${checkingCount}fr ${safetyCount}fr` }}
                  >
                    {/* TypeKey1 Category Segment */}
                    <div className="py-2 px-2 bg-gradient-to-r from-rose-600 to-red-600 text-white rounded-lg border border-rose-700 shadow-xs flex items-center justify-center space-x-1.5 transition-all">
                      <span className="w-2 h-2 rounded-full bg-white animate-pulse shrink-0"></span>
                      <span className="text-xs md:text-sm font-black tracking-wide uppercase">{typeKey1}</span>
                    </div>

                    {/* TypeKey2 Category Segment */}
                    <div className="py-2 px-2 bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 rounded-lg border border-amber-600 shadow-xs flex items-center justify-center space-x-1.5 transition-all">
                      <span className="w-2 h-2 rounded-full bg-slate-950 shrink-0"></span>
                      <span className="text-xs md:text-sm font-black tracking-wide uppercase">{typeKey2}</span>
                    </div>

                    {/* TypeKey3 Category Segment */}
                    <div className="py-2 px-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-lg border border-emerald-700 shadow-xs flex items-center justify-center space-x-1.5 transition-all">
                      <span className="w-2 h-2 rounded-full bg-white shrink-0"></span>
                      <span className="text-xs md:text-sm font-black tracking-wide uppercase">{typeKey3}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Grid 2-Column: Chart 2 (สถิติอลาร์ม แยกตามกลุ่มงาน) & Chart 3 (Top BAD Alarm EVENT) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Chart 2: สถิติอลาร์ม แยกตามกลุ่มงาน (Grouped Bar Chart - 3 Month Comparison matching reference layout) */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3">
              <div className="border-b border-slate-200 pb-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 flex items-center">
                    <Layers className="w-4 h-4 text-sky-600 mr-2 shrink-0" />
                    สถิติอลาร์ม แยกตามกลุ่มงาน
                  </h3>
                  <p className="text-[11px] text-slate-600 font-medium mt-0.5">
                    เปรียบเทียบ COD-CLEAN/FUEL-SOUTH, STO/COD-AVIA-SOUTH และ Total ({groupMonth1}, {groupMonth2}, {groupMonth3} {groupYear !== 0 ? groupYear : ''})
                  </p>
                </div>

                {/* Month & Year Selectors */}
                <div className="flex flex-wrap items-center gap-2">
                  <div>
                    <label className="block text-[9px] text-blue-800 font-bold mb-0.5">เดือน 1</label>
                    <select
                      value={groupMonth1}
                      onChange={(e) => setGroupMonth1(e.target.value)}
                      className="bg-slate-50 border border-blue-300 rounded-lg px-2 py-0.5 text-[11px] text-blue-900 font-bold"
                    >
                      {['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'].map((m) => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[9px] text-sky-800 font-bold mb-0.5">เดือน 2</label>
                    <select
                      value={groupMonth2}
                      onChange={(e) => setGroupMonth2(e.target.value)}
                      className="bg-slate-50 border border-sky-300 rounded-lg px-2 py-0.5 text-[11px] text-sky-900 font-bold"
                    >
                      {['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'].map((m) => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[9px] text-cyan-800 font-bold mb-0.5">เดือน 3</label>
                    <select
                      value={groupMonth3}
                      onChange={(e) => setGroupMonth3(e.target.value)}
                      className="bg-slate-50 border border-cyan-300 rounded-lg px-2 py-0.5 text-[11px] text-cyan-900 font-bold"
                    >
                      {['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'].map((m) => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[9px] text-slate-700 font-bold mb-0.5">ปี</label>
                    <select
                      value={groupYear}
                      onChange={(e) => setGroupYear(Number(e.target.value))}
                      className="bg-slate-50 border border-slate-300 rounded-lg px-2 py-0.5 text-[11px] text-slate-800 font-bold"
                    >
                      <option value={2026}>2026 (2569)</option>
                      <option value={2025}>2025 (2568)</option>
                      <option value={0}>ทุกปี</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={groupComparisonData} margin={{ top: 20, right: 10, left: -10, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis
                      dataKey="groupName"
                      stroke="#475569"
                      fontSize={10}
                      fontWeight="bold"
                      tickLine={false}
                      interval={0}
                      height={40}
                    />
                    <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                    <Tooltip
                      content={({ active, payload, label }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="bg-white border border-slate-200 p-3 rounded-lg text-xs shadow-xl space-y-1">
                              <p className="font-bold text-sky-800">🏢 กลุ่มงาน: {label}</p>
                              <div className="pt-1.5 mt-1 border-t border-slate-200 space-y-1">
                                {payload.map((entry: any, index: number) => (
                                  <div key={index} className="flex justify-between items-center gap-6">
                                    <span style={{ color: entry.color }} className="font-bold">
                                      {entry.name}:
                                    </span>
                                    <span className="font-bold text-slate-900">{entry.value.toLocaleString()} ครั้ง</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Legend
                      verticalAlign="bottom"
                      align="center"
                      wrapperStyle={{ paddingTop: '8px', fontSize: '11px' }}
                      formatter={(value) => <span className="text-slate-800 font-semibold px-1">{value}</span>}
                    />
                    <Bar dataKey={month1Key} name={month1Key} fill="#1d6ec0" radius={[3, 3, 0, 0]}>
                      <LabelList
                        dataKey={month1Key}
                        position="top"
                        fill="#1e40af"
                        fontSize={10}
                        fontWeight="bold"
                        formatter={(v: number) => (v > 0 ? v.toLocaleString() : '')}
                      />
                    </Bar>
                    <Bar dataKey={month2Key} name={month2Key} fill="#0292cf" radius={[3, 3, 0, 0]}>
                      <LabelList
                        dataKey={month2Key}
                        position="top"
                        content={(props: any) => {
                          const { x, y, width, value, payload } = props;
                          if (value === undefined || value === null || value <= 0) return null;
                          const v1 = payload?.[month1Key] ?? 0;
                          const isInc = value > v1;
                          const cx = x + width / 2;
                          return (
                            <g>
                              {isInc && (
                                <g transform={`translate(${cx}, ${y - 14})`}>
                                  <rect x={-10} y={-9} width={20} height={11} rx={3} fill="#dc2626" stroke="#ffffff" strokeWidth={1} />
                                  <text x={0} y={-1} fill="#ffffff" textAnchor="middle" fontSize={8} fontWeight="900">▲</text>
                                </g>
                              )}
                              <text x={cx} y={isInc ? y - 2 : y - 3} fill={isInc ? '#dc2626' : '#0369a1'} textAnchor="middle" fontSize={10} fontWeight={isInc ? '900' : 'bold'}>
                                {value.toLocaleString()}
                              </text>
                            </g>
                          );
                        }}
                      />
                    </Bar>
                    <Bar dataKey={month3Key} name={month3Key} fill="#00c7db" radius={[3, 3, 0, 0]}>
                      <LabelList
                        dataKey={month3Key}
                        position="top"
                        content={(props: any) => {
                          const { x, y, width, value, payload } = props;
                          if (value === undefined || value === null || value <= 0) return null;
                          const v2 = payload?.[month2Key] ?? 0;
                          const isInc = value > v2;
                          const cx = x + width / 2;
                          return (
                            <g>
                              {isInc && (
                                <g transform={`translate(${cx}, ${y - 14})`}>
                                  <rect x={-10} y={-9} width={20} height={11} rx={3} fill="#dc2626" stroke="#ffffff" strokeWidth={1} />
                                  <text x={0} y={-1} fill="#ffffff" textAnchor="middle" fontSize={8} fontWeight="900">▲</text>
                                </g>
                              )}
                              <text x={cx} y={isInc ? y - 2 : y - 3} fill={isInc ? '#dc2626' : '#0e7490'} textAnchor="middle" fontSize={10} fontWeight={isInc ? '900' : 'bold'}>
                                {value.toLocaleString()}
                              </text>
                            </g>
                          );
                        }}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 3: TOP BAD Alarm EVENT (ทะเบียนรถที่เกิดอลาร์มบ่อยสุด 10 อันดับ) */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3">
              <div className="border-b border-slate-200 pb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-rose-700 flex items-center">
                    <AlertOctagon className="w-4 h-4 text-rose-600 mr-2 shrink-0" />
                    TOP BAD Alarm EVENT (ทะเบียนรถที่เกิดอลาร์มบ่อยสุด)
                  </h3>
                  <p className="text-[11px] text-slate-600 font-medium mt-0.5">
                    10 อันดับ ทะเบียนรถที่พบอลาร์มสูงสุด ตามเงื่อนไขการค้นหา
                  </p>
                </div>

                {/* View Mode Toggle Switch */}
                <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-300 shrink-0">
                  <button
                    type="button"
                    onClick={() => setTopViewMode('plate')}
                    className={`px-2.5 py-1 text-[11px] font-bold rounded-md transition-all ${
                      topViewMode === 'plate'
                        ? 'bg-rose-600 text-white shadow-sm'
                        : 'text-slate-700 hover:text-slate-900'
                    }`}
                  >
                    🚚 ทะเบียนรถ (Top 10)
                  </button>
                  <button
                    type="button"
                    onClick={() => setTopViewMode('event')}
                    className={`px-2.5 py-1 text-[11px] font-bold rounded-md transition-all ${
                      topViewMode === 'event'
                        ? 'bg-rose-600 text-white shadow-sm'
                        : 'text-slate-700 hover:text-slate-900'
                    }`}
                  >
                    ⚠️ รายเหตุการณ์
                  </button>
                </div>
              </div>

              <div className="h-64 w-full">
                {topViewMode === 'plate' ? (
                  topBadTrucksData.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-slate-500 text-xs">
                      <Info className="w-8 h-8 mb-2 text-slate-400" />
                      <span>ไม่พบข้อมูลทะเบียนรถที่เกิดอลาร์มตามเงื่อนไขที่เลือก</span>
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={topBadTrucksData} margin={{ top: 20, right: 10, left: -15, bottom: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                        <XAxis
                          dataKey="plate"
                          stroke="#475569"
                          fontSize={10.5}
                          fontWeight="bold"
                          interval={0}
                          angle={-25}
                          textAnchor="end"
                          height={45}
                        />
                        <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                        <Tooltip
                          content={({ active, payload, label }) => {
                            if (active && payload && payload.length) {
                              const item = payload[0].payload;
                              return (
                                <div className="bg-white border border-slate-200 p-3 rounded-lg text-xs shadow-xl space-y-1">
                                  <p className="font-bold text-rose-700">🚚 ทะเบียน: {label}</p>
                                  {item.driverName && item.driverName !== '-' && (
                                    <p className="text-slate-700">👤 พขร.: {item.driverName}</p>
                                  )}
                                  {item.contractGroup && item.contractGroup !== '-' && (
                                    <p className="text-slate-600">📋 สัญญา: {item.contractGroup}</p>
                                  )}
                                  <div className="pt-1.5 mt-1 border-t border-slate-200 flex justify-between items-center gap-4">
                                    <span className="text-rose-700 font-bold">อลาร์มรวม:</span>
                                    <span className="font-bold text-slate-900">{item.count.toLocaleString()} ครั้ง</span>
                                  </div>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        <Bar dataKey="count" fill="#e11d48" radius={[4, 4, 0, 0]}>
                          <LabelList
                            dataKey="count"
                            position="top"
                            fill="#be123c"
                            fontSize={10}
                            fontWeight="bold"
                            formatter={(val: number) => (val > 0 ? val.toLocaleString() : '')}
                          />
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  )
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart layout="vertical" data={topEventsData} margin={{ top: 10, right: 25, left: 10, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                      <XAxis type="number" stroke="#64748b" fontSize={11} />
                      <YAxis dataKey="event" type="category" stroke="#475569" fontSize={10} width={130} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', color: '#0f172a' }}
                      />
                      <Bar dataKey="count" fill="#e11d48" radius={[0, 4, 4, 0]}>
                        <LabelList
                          dataKey="count"
                          position="right"
                          fill="#be123c"
                          fontSize={10}
                          fontWeight="bold"
                          formatter={(val: number) => (val > 0 ? val.toLocaleString() : '')}
                        />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>

          {/* Chart 4: เปรียบเทียบสถิติจากเดือนที่แล้วเพิ่มขึ้นหรือลดลงกี่ % (MoM % Change) */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <div className="border-b border-slate-200 pb-3 mb-3 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center">
                  <TrendingUp className="w-4 h-4 text-emerald-600 mr-2" />
                  เปรียบเทียบสถิติจากเดือนที่แล้วเพิ่มขึ้นหรือลดลงกี่ % (% MoM Change)
                </h3>
                <p className="text-xs text-slate-600 font-medium">
                  อัตราการเปลี่ยนแปลงจำนวนการเกิด Alarm เมื่อเปรียบเทียบกับเดือนก่อนหน้า
                </p>
              </div>
            </div>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={momChangeData} margin={{ top: 25, right: 10, left: -10, bottom: 25 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="month" stroke="#334155" fontSize={11} fontWeight="bold" />
                  <YAxis stroke="#334155" fontSize={11} fontWeight="bold" unit="%" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', borderRadius: '8px', color: '#0f172a', fontWeight: 'bold' }}
                    formatter={(val: any, _name: any, item: any) => {
                      if (!item?.payload?.hasData) return ['ไม่มีข้อมูลบันทึก', 'สถานะ'];
                      return [`${val}%`, 'เปลี่ยนแปลงจากเดือนก่อน'];
                    }}
                  />
                  <Bar dataKey="percentChange" radius={[3, 3, 0, 0]}>
                    <LabelList
                      dataKey="percentChange"
                      content={(props: any) => {
                        const { x, y, width, height, value, index } = props;
                        if (value === undefined || value === null) return null;
                        const entry = momChangeData[index];
                        if (!entry || !entry.hasData) return null;

                        const numVal = Number(value);
                        const isPositive = numVal >= 0;
                        const labelY = isPositive ? y - 8 : y + height + 15;
                        const textColor = numVal === 0 ? '#475569' : isPositive ? '#b91c1c' : '#047857';
                        return (
                          <text
                            x={x + width / 2}
                            y={labelY}
                            fill={textColor}
                            textAnchor="middle"
                            fontSize={11}
                            fontWeight="800"
                            stroke="#ffffff"
                            strokeWidth={3}
                            paintOrder="stroke fill"
                          >
                            {numVal > 0 ? `+${numVal}%` : `${numVal}%`}
                          </text>
                        );
                      }}
                    />
                    {momChangeData.map((entry, index) => {
                      if (!entry.hasData) {
                        return <Cell key={`mom-${index}`} fill="transparent" />;
                      }
                      if (entry.percentChange === 0) {
                        return <Cell key={`mom-${index}`} fill="#94a3b8" />;
                      }
                      return (
                        <Cell key={`mom-${index}`} fill={entry.percentChange > 0 ? '#e11d48' : '#10b981'} />
                      );
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* ======================================================== */}
          {/* CHART 5: MONTHLY ALARMS VS TRIPS COMPARISON              */}
          {/* ======================================================== */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-200 pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <BarChart2 className="w-5 h-5 text-indigo-600" />
                  <span>กราฟเปรียบเทียบจำนวนอลาร์ม กับจำนวนเที่ยววิ่ง รายเดือน</span>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-indigo-100 text-indigo-900 border border-indigo-200">
                    ระบบ {systemName}
                  </span>
                </h2>
                <p className="text-xs text-slate-600 font-medium mt-0.5">
                  เปรียบเทียบจำนวนการเกิด Alarm แต่ละเดือน กับจำนวนเที่ยววิ่งขนส่ง (Trips) แต่ละเดือน ({filterContractGroup === 'ALL' ? 'ทุกกลุ่มสัญญา' : filterContractGroup})
                </p>
              </div>
            </div>

            {/* KPI Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-3.5 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold text-blue-800">จำนวนเที่ยววิ่งรวม (Total Trips)</p>
                  <p className="text-2xl font-black text-blue-950 font-mono mt-0.5">
                    {lastCumulative.totalTrips.toLocaleString()} <span className="text-xs font-bold text-blue-800">เที่ยว</span>
                  </p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                  <Route className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-gradient-to-br from-amber-50 to-rose-50 border border-rose-200 rounded-xl p-3.5 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold text-rose-900">จำนวนอลาร์มรวม (Total Alarms)</p>
                  <p className="text-2xl font-black text-rose-950 font-mono mt-0.5">
                    {lastCumulative.totalAlarms.toLocaleString()} <span className="text-xs font-bold text-rose-800">ครั้ง ({systemName})</span>
                  </p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-rose-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                  <ShieldAlert className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-gradient-to-br from-purple-50 to-emerald-50 border border-purple-200 rounded-xl p-3.5 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold text-purple-900">อัตราส่วน อลาร์ม/100 เที่ยววิ่ง</p>
                  <p className="text-2xl font-black text-purple-950 font-mono mt-0.5">
                    {lastCumulative.overallRate} <span className="text-xs font-bold text-purple-800">ครั้ง / 100 เที่ยว</span>
                  </p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-purple-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                  <TrendingUp className="w-5 h-5" />
                </div>
              </div>
            </div>

            {/* Composed Chart */}
            <div className="h-80 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={monthlyCumulativeComparisonData} margin={{ top: 25, right: 25, left: 10, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="month" stroke="#334155" fontSize={12} fontWeight={700} />
                  <YAxis
                    yAxisId="alarms"
                    orientation="left"
                    stroke="#dc2626"
                    fontSize={11}
                    fontWeight={700}
                    domain={[0, chartMaxYDomain]}
                    allowDecimals={false}
                    label={{ value: `อลาร์ม (${systemName})`, angle: -90, position: 'insideLeft', style: { fill: '#dc2626', fontSize: '11px', fontWeight: '800' } }}
                  />
                  <YAxis
                    yAxisId="trips"
                    orientation="right"
                    stroke="#2563eb"
                    fontSize={11}
                    fontWeight={700}
                    domain={[0, chartMaxYDomain]}
                    allowDecimals={false}
                    label={{ value: 'เที่ยววิ่ง (เที่ยว)', angle: 90, position: 'insideRight', style: { fill: '#2563eb', fontSize: '11px', fontWeight: '800' } }}
                  />
                  <Tooltip
                    content={({ active, payload, label }) => {
                      if (!active || !payload || !payload.length) return null;
                      const item = payload[0].payload;
                      return (
                        <div className="bg-white border border-slate-300 rounded-xl p-3 shadow-xl text-xs font-medium space-y-2 min-w-[220px]">
                          <p className="font-extrabold text-slate-900 border-b border-slate-100 pb-1 flex justify-between items-center">
                            <span>เดือน {item.monthTh} ({label})</span>
                            <span className="text-[10px] text-slate-500 font-bold">ข้อมูลประจำเดือน</span>
                          </p>
                          <div className="space-y-1.5">
                            <div className="flex justify-between items-center text-blue-700">
                              <span className="font-bold flex items-center"><span className="w-2.5 h-2.5 rounded-sm bg-blue-500 mr-1.5"></span> เที่ยววิ่งประจำเดือน:</span>
                              <span className="font-mono font-black">{item.monthlyTrips.toLocaleString()} เที่ยว</span>
                            </div>
                            <div className="flex justify-between items-center text-rose-700">
                              <span className="font-bold flex items-center"><span className="w-2.5 h-2.5 rounded-sm bg-rose-600 mr-1.5"></span> อลาร์มประจำเดือน ({systemName}):</span>
                              <span className="font-mono font-black">{item.monthlyAlarms.toLocaleString()} ครั้ง</span>
                            </div>
                            <div className="flex justify-between items-center text-purple-800 font-extrabold border-t border-slate-100 pt-1.5">
                              <span>อัตราส่วนประจำเดือน:</span>
                              <span className="font-mono">{item.alarmRate} ครั้ง / 100 เที่ยว</span>
                            </div>
                          </div>
                        </div>
                      );
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />

                  <Bar
                    yAxisId="trips"
                    dataKey="monthlyTrips"
                    name="เที่ยววิ่งประจำเดือน (Monthly Trips)"
                    fill="#60a5fa"
                    radius={[4, 4, 0, 0]}
                    opacity={0.75}
                  >
                    <LabelList
                      dataKey="monthlyTrips"
                      content={(props: any) => {
                        const { x, y, width, height, value } = props;
                        if (value === undefined || value === null || Number(value) <= 0) return null;
                        const isTallEnough = height && height > 22;
                        const labelY = isTallEnough ? y + 14 : y - 10;
                        const textColor = isTallEnough ? "#0f2771" : "#1e40af";
                        return (
                          <text
                            x={x + width / 2}
                            y={labelY}
                            fill={textColor}
                            fontSize={10}
                            fontWeight={800}
                            textAnchor="middle"
                            stroke="#ffffff"
                            strokeWidth={3}
                            paintOrder="stroke fill"
                          >
                            {Number(value).toLocaleString()}
                          </text>
                        );
                      }}
                    />
                  </Bar>

                  <Line
                    yAxisId="alarms"
                    type="monotone"
                    dataKey="monthlyAlarms"
                    name={`อลาร์มประจำเดือน (${systemName})`}
                    stroke="#dc2626"
                    strokeWidth={3}
                    dot={{ r: 5, fill: '#dc2626', strokeWidth: 2, stroke: '#ffffff' }}
                    activeDot={{ r: 7 }}
                  >
                    <LabelList
                      dataKey="monthlyAlarms"
                      content={(props: any) => {
                        const { x, y, value, index } = props;
                        if (value === undefined || value === null || Number(value) <= 0) return null;
                        const valStr = Number(value).toLocaleString();
                        
                        let labelY = y - 12;
                        const item = monthlyCumulativeComparisonData[index];
                        if (item && item.monthlyTrips > 0) {
                          const diffRatio = Math.abs(item.monthlyTrips - item.monthlyAlarms) / chartMaxYDomain;
                          if (diffRatio < 0.08) {
                            labelY = item.monthlyAlarms <= item.monthlyTrips ? y + 16 : y - 16;
                          }
                        }

                        return (
                          <g>
                            <text
                              x={x}
                              y={labelY}
                              fill="#b91c1c"
                              fontSize={10}
                              fontWeight={800}
                              textAnchor="middle"
                              stroke="#ffffff"
                              strokeWidth={4}
                              paintOrder="stroke fill"
                            >
                              {valStr}
                            </text>
                          </g>
                        );
                      }}
                    />
                  </Line>
                </ComposedChart>
              </ResponsiveContainer>
            </div>

            {/* Toggleable Data Table */}
            <div className="pt-2 border-t border-slate-100">
              <button
                onClick={() => setIsCumTableOpen(!isCumTableOpen)}
                className="text-xs font-bold text-indigo-700 hover:text-indigo-900 flex items-center gap-1 transition-colors"
              >
                <span>{isCumTableOpen ? '▲ ซ่อนตารางรายละเอียดสรุปรายเดือน' : '▼ แสดงตารางรายละเอียดสรุปรายเดือน (Monthly Summary Table)'}</span>
              </button>

              {isCumTableOpen && (
                <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200">
                  <table className="w-full text-xs text-left text-slate-800 font-medium">
                    <thead className="bg-slate-100 text-slate-900 font-bold border-b border-slate-200">
                      <tr>
                        <th className="py-2.5 px-3">เดือน</th>
                        <th className="py-2.5 px-3 text-right text-blue-800 font-extrabold">เที่ยววิ่งประจำเดือน</th>
                        <th className="py-2.5 px-3 text-right text-rose-700 font-extrabold">อลาร์มประจำเดือน ({systemName})</th>
                        <th className="py-2.5 px-3 text-right text-purple-900 font-extrabold">อัตราส่วน (อลาร์ม/100 เที่ยว)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 font-mono">
                      {monthlyCumulativeComparisonData.map((row) => (
                        <tr key={row.month} className="hover:bg-slate-50 transition-colors">
                          <td className="py-2 px-3 font-sans font-bold text-slate-900">{row.monthTh} ({row.month})</td>
                          <td className="py-2 px-3 text-right font-bold text-blue-700">{row.monthlyTrips.toLocaleString()}</td>
                          <td className="py-2 px-3 text-right font-bold text-rose-700">{row.monthlyAlarms.toLocaleString()}</td>
                          <td className="py-2 px-3 text-right font-bold text-purple-800">{row.alarmRate}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ======================================================== */}
        {/* NEW CHARTS: ALARM BY TRUCK & YEARLY COMPARISON TREND     */}
        {/* ======================================================== */}
        <div className="col-span-full pt-6 border-t border-slate-200 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center">
                <BarChart2 className="w-5 h-5 text-amber-600 mr-2" />
                กราฟแสดงสถิติ Alarm รายทะเบียน (Truck Alarm Charts)
              </h2>
              <p className="text-xs text-slate-600 font-medium mt-0.5">
                เปรียบเทียบสถิติการเกิด Alarm รายทะเบียนรถ (Top ทะเบียนที่เกิด Alarm สูงสุด) เปรียบเทียบ 2 เดือน สามารถเลือกสัญญาได้
              </p>
            </div>

            {/* Shared Month & Contract Comparison Selectors */}
            <div className="flex flex-wrap items-center gap-2">
              <div>
                <label className="block text-[10px] text-amber-800 font-bold mb-0.5">เดือนที่ 1</label>
                <select
                  value={compMonthA}
                  onChange={(e) => setCompMonthA(e.target.value)}
                  className="bg-slate-50 border border-amber-300 rounded-lg px-2.5 py-1 text-xs text-amber-900 font-bold"
                >
                  {['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'].map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] text-emerald-800 font-bold mb-0.5">เดือนที่ 2</label>
                <select
                  value={compMonthB}
                  onChange={(e) => setCompMonthB(e.target.value)}
                  className="bg-slate-50 border border-emerald-300 rounded-lg px-2.5 py-1 text-xs text-emerald-900 font-bold"
                >
                  {['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'].map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] text-sky-800 font-bold mb-0.5">เลือกสัญญา / กลุ่มงาน</label>
                <select
                  value={compFleet}
                  onChange={(e) => setCompFleet(e.target.value)}
                  className="bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1 text-xs text-sky-900 font-bold"
                >
                  <option value="ALL">ทุกสัญญา (All Contracts)</option>
                  <option value="COD-CLEAN/FUEL-SOUTH">COD-CLEAN/FUEL-SOUTH</option>
                  <option value="STO/COD-AVIA-SOUTH">STO/COD-AVIA-SOUTH</option>
                  {availableContractGroups
                    .filter((g) => g !== 'COD-CLEAN/FUEL-SOUTH' && g !== 'STO/COD-AVIA-SOUTH')
                    .map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] text-slate-700 font-bold mb-0.5">ปี</label>
                <select
                  value={compYear}
                  onChange={(e) => setCompYear(Number(e.target.value))}
                  className="bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1 text-xs text-slate-800 font-bold"
                >
                  <option value={2026}>2026</option>
                  <option value={2025}>2025</option>
                  <option value={0}>ทุกปี</option>
                </select>
              </div>
            </div>
          </div>

          {/* Top Banner when 1 Chart is expanded */}
          {expandedChart !== 'ALL' && (
            <div className="mb-4 bg-sky-50 border border-sky-200 rounded-xl p-3 flex items-center justify-between gap-3 shadow-sm animate-fadeIn">
              <div className="flex items-center space-x-2 text-sky-900 font-bold text-xs">
                <Maximize2 className="w-4 h-4 text-sky-600 shrink-0" />
                <span>
                  กำลังขยายแนวกว้างแสดงกราฟ:{' '}
                  <span className="text-sky-700 font-extrabold underline">
                    {expandedChart === 'CHART1'
                      ? `Alarm by truck (${typeKey3})`
                      : expandedChart === 'CHART2'
                      ? `Alarm by truck (${typeKey2})`
                      : `Alarm by truck (${typeKey1})`}
                  </span>
                </span>
              </div>
              <button
                onClick={() => setExpandedChart('ALL')}
                className="inline-flex items-center space-x-1.5 px-3 py-1 bg-white hover:bg-slate-100 text-sky-900 border border-sky-300 rounded-lg text-xs font-bold transition-colors cursor-pointer shadow-sm shrink-0"
              >
                <Minimize2 className="w-3.5 h-3.5" />
                <span>แสดงกลับทั้ง 3 กราฟ</span>
              </button>
            </div>
          )}

          {/* Grid for 2 Month Comparison Bar Charts */}
          <div className={`grid gap-5 transition-all duration-300 ${expandedChart === 'ALL' ? 'grid-cols-1 xl:grid-cols-3 lg:grid-cols-2' : 'grid-cols-1'}`}>
            {/* Chart 1: Alarm by truck (Safety alarm) */}
            {(expandedChart === 'ALL' || expandedChart === 'CHART1') && (
              <div className={`bg-white border rounded-xl p-5 shadow-sm space-y-3 transition-all duration-300 ${expandedChart === 'CHART1' ? 'border-rose-400 ring-2 ring-rose-100' : 'border-slate-200'}`}>
                <div
                  onClick={() => setExpandedChart(expandedChart === 'CHART1' ? 'ALL' : 'CHART1')}
                  className="border-b border-slate-200 pb-3 flex items-center justify-between gap-2 cursor-pointer hover:bg-slate-50 p-2 -m-2 rounded-t-xl transition-colors group select-none"
                  title={expandedChart === 'CHART1' ? 'คลิกเพื่อย่อกลับขนาดปกติ' : 'คลิกเพื่อขยายกราฟนี้เต็มแนวกว้าง (ซ่อนอีก 2 กราฟ)'}
                >
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 flex items-center group-hover:text-rose-700 transition-colors">
                      <ShieldAlert className="w-4 h-4 text-rose-600 mr-2 shrink-0" />
                      Alarm by truck ({typeKey3}) - รายทะเบียนรถ
                    </h3>
                    <p className="text-[11px] text-slate-600 font-medium mt-0.5">
                      เปรียบเทียบสถิติและประเภท Event รายทะเบียน ({compMonthA} & {compMonthB} {compYear !== 0 ? compYear : 'รวมทุกปี'}) {compFleet !== 'ALL' ? `• สัญญา: ${compFleet}` : '• รวมทุกสัญญา'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] bg-rose-100 text-rose-800 border border-rose-300 px-2 py-0.5 rounded font-bold">
                      {typeKey3}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setExpandedChart(expandedChart === 'CHART1' ? 'ALL' : 'CHART1');
                      }}
                      className={`inline-flex items-center space-x-1 px-2 py-1 rounded text-[11px] font-bold border transition-colors ${
                        expandedChart === 'CHART1'
                          ? 'bg-rose-600 text-white border-rose-700 shadow-sm'
                          : 'bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-700 border-slate-300'
                      }`}
                    >
                      {expandedChart === 'CHART1' ? (
                        <>
                          <Minimize2 className="w-3.5 h-3.5" />
                          <span>ย่อกลับ</span>
                        </>
                      ) : (
                        <>
                          <Maximize2 className="w-3.5 h-3.5" />
                          <span>ขยายแนวกว้าง</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className={`${expandedChart === 'CHART1' ? 'h-[420px]' : 'h-72'} w-full transition-all duration-300`}>
                  {safetyComparisonData.data.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-slate-500 text-xs">
                      <Info className="w-8 h-8 mb-2 text-slate-400" />
                      <span>ไม่พบข้อมูล {typeKey3} ในช่วงเวลา / สัญญาที่เลือก</span>
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={safetyComparisonData.data}
                        margin={{ top: 20, right: 10, left: -20, bottom: 45 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                        <XAxis
                          dataKey="plate"
                          stroke="#475569"
                          fontSize={10}
                          fontWeight="bold"
                          interval={0}
                          angle={-25}
                          textAnchor="end"
                          height={50}
                        />
                        <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                        <Tooltip
                          content={({ active, payload, label }) => {
                            if (active && payload && payload.length) {
                              const item = payload[0].payload;
                              return (
                                <div className="bg-white border border-slate-200 p-3 rounded-lg text-xs shadow-xl space-y-1">
                                  <p className="font-bold text-amber-800">🚚 ทะเบียน: {label}</p>
                                  {item.driverName && item.driverName !== '-' && (
                                    <p className="text-slate-700">👤 พขร.: {item.driverName}</p>
                                  )}
                                  {item.contractGroup && item.contractGroup !== '-' && (
                                    <p className="text-slate-600">📋 สัญญา: {item.contractGroup}</p>
                                  )}
                                  <p className="text-slate-600 border-b border-slate-200 pb-1">
                                    ยอดรวมอลาร์ม: <span className="text-slate-900 font-bold">{item.totalCombined} ครั้ง</span>
                                  </p>
                                  <div className="pt-1 space-y-1">
                                    {payload
                                      .filter((entry: any) => entry.value > 0)
                                      .map((entry: any, index: number) => (
                                        <div key={index} className="flex justify-between items-center gap-4">
                                          <span style={{ color: entry.color }} className="font-bold flex items-center gap-1">
                                            <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: entry.color }} />
                                            {entry.name}:
                                          </span>
                                          <span className="font-bold text-slate-900">{entry.value} ครั้ง</span>
                                        </div>
                                      ))}
                                  </div>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        {safetyComparisonData.events.map((evt, idx) => {
                          const color = EVENT_COLORS[evt] || FALLBACK_EVENT_COLORS[idx % FALLBACK_EVENT_COLORS.length];
                          return (
                            <Bar key={evt} dataKey={evt} name={evt} fill={color} radius={[3, 3, 0, 0]}>
                              <LabelList
                                dataKey={evt}
                                position="top"
                                fill="#0f172a"
                                fontSize={10}
                                fontWeight="bold"
                                formatter={(val: number) => (val > 0 ? val : '')}
                              />
                            </Bar>
                          );
                        })}
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>

                {/* Event Name list below graph (ล่างกราฟ) */}
                {safetyComparisonData.events.length > 0 && (
                  <div className="pt-2 border-t border-slate-200">
                    <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-slate-700">
                      {safetyComparisonData.events.map((evt, idx) => {
                        const color = EVENT_COLORS[evt] || FALLBACK_EVENT_COLORS[idx % FALLBACK_EVENT_COLORS.length];
                        return (
                          <div key={evt} className="flex items-center gap-1.5 bg-slate-100 border border-slate-200 px-2 py-1 rounded-md">
                            <span className="w-2.5 h-2.5 rounded-sm inline-block shrink-0" style={{ backgroundColor: color }} />
                            <span className="font-semibold text-slate-800">{evt}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Chart 2: Alarm by truck (Checking alarm) */}
            {(expandedChart === 'ALL' || expandedChart === 'CHART2') && (
              <div className={`bg-white border rounded-xl p-5 shadow-sm space-y-3 transition-all duration-300 ${expandedChart === 'CHART2' ? 'border-sky-400 ring-2 ring-sky-100' : 'border-slate-200'}`}>
                <div
                  onClick={() => setExpandedChart(expandedChart === 'CHART2' ? 'ALL' : 'CHART2')}
                  className="border-b border-slate-200 pb-3 flex items-center justify-between gap-2 cursor-pointer hover:bg-slate-50 p-2 -m-2 rounded-t-xl transition-colors group select-none"
                  title={expandedChart === 'CHART2' ? 'คลิกเพื่อย่อกลับขนาดปกติ' : 'คลิกเพื่อขยายกราฟนี้เต็มแนวกว้าง (ซ่อนอีก 2 กราฟ)'}
                >
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 flex items-center group-hover:text-sky-700 transition-colors">
                      <AlertTriangle className="w-4 h-4 text-sky-600 mr-2 shrink-0" />
                      Alarm by truck ({typeKey2}) - รายทะเบียนรถ
                    </h3>
                    <p className="text-[11px] text-slate-600 font-medium mt-0.5">
                      เปรียบเทียบสถิติและประเภท Event รายทะเบียน ({compMonthA} & {compMonthB} {compYear !== 0 ? compYear : 'รวมทุกปี'}) {compFleet !== 'ALL' ? `• สัญญา: ${compFleet}` : '• รวมทุกสัญญา'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] bg-sky-100 text-sky-800 border border-sky-300 px-2 py-0.5 rounded font-bold">
                      {typeKey2}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setExpandedChart(expandedChart === 'CHART2' ? 'ALL' : 'CHART2');
                      }}
                      className={`inline-flex items-center space-x-1 px-2 py-1 rounded text-[11px] font-bold border transition-colors ${
                        expandedChart === 'CHART2'
                          ? 'bg-sky-600 text-white border-sky-700 shadow-sm'
                          : 'bg-slate-100 hover:bg-sky-50 text-slate-700 hover:text-sky-700 border-slate-300'
                      }`}
                    >
                      {expandedChart === 'CHART2' ? (
                        <>
                          <Minimize2 className="w-3.5 h-3.5" />
                          <span>ย่อกลับ</span>
                        </>
                      ) : (
                        <>
                          <Maximize2 className="w-3.5 h-3.5" />
                          <span>ขยายแนวกว้าง</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className={`${expandedChart === 'CHART2' ? 'h-[420px]' : 'h-72'} w-full transition-all duration-300`}>
                  {checkingComparisonData.data.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-slate-500 text-xs">
                      <Info className="w-8 h-8 mb-2 text-slate-400" />
                      <span>ไม่พบข้อมูล {typeKey2} ในช่วงเวลา / สัญญาที่เลือก</span>
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={checkingComparisonData.data}
                        margin={{ top: 20, right: 10, left: -20, bottom: 45 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                        <XAxis
                          dataKey="plate"
                          stroke="#475569"
                          fontSize={10}
                          fontWeight="bold"
                          interval={0}
                          angle={-25}
                          textAnchor="end"
                          height={50}
                        />
                        <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                        <Tooltip
                          content={({ active, payload, label }) => {
                            if (active && payload && payload.length) {
                              const item = payload[0].payload;
                              return (
                                <div className="bg-white border border-slate-200 p-3 rounded-lg text-xs shadow-xl space-y-1">
                                  <p className="font-bold text-sky-800">🚚 ทะเบียน: {label}</p>
                                  {item.driverName && item.driverName !== '-' && (
                                    <p className="text-slate-700">👤 พขร.: {item.driverName}</p>
                                  )}
                                  {item.contractGroup && item.contractGroup !== '-' && (
                                    <p className="text-slate-600">📋 สัญญา: {item.contractGroup}</p>
                                  )}
                                  <p className="text-slate-600 border-b border-slate-200 pb-1">
                                    ยอดรวมอลาร์ม: <span className="text-slate-900 font-bold">{item.totalCombined} ครั้ง</span>
                                  </p>
                                  <div className="pt-1 space-y-1">
                                    {payload
                                      .filter((entry: any) => entry.value > 0)
                                      .map((entry: any, index: number) => (
                                        <div key={index} className="flex justify-between items-center gap-4">
                                          <span style={{ color: entry.color }} className="font-bold flex items-center gap-1">
                                            <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: entry.color }} />
                                            {entry.name}:
                                          </span>
                                          <span className="font-bold text-slate-900">{entry.value} ครั้ง</span>
                                        </div>
                                      ))}
                                  </div>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        {checkingComparisonData.events.map((evt, idx) => {
                          const color = EVENT_COLORS[evt] || FALLBACK_EVENT_COLORS[idx % FALLBACK_EVENT_COLORS.length];
                          return (
                            <Bar key={evt} dataKey={evt} name={evt} fill={color} radius={[3, 3, 0, 0]}>
                              <LabelList
                                dataKey={evt}
                                position="top"
                                fill="#0f172a"
                                fontSize={10}
                                fontWeight="bold"
                                formatter={(val: number) => (val > 0 ? val : '')}
                              />
                            </Bar>
                          );
                        })}
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>

                {/* Event Name list below graph (ล่างกราฟ) */}
                {checkingComparisonData.events.length > 0 && (
                  <div className="pt-2 border-t border-slate-200">
                    <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-slate-700">
                      {checkingComparisonData.events.map((evt, idx) => {
                        const color = EVENT_COLORS[evt] || FALLBACK_EVENT_COLORS[idx % FALLBACK_EVENT_COLORS.length];
                        return (
                          <div key={evt} className="flex items-center gap-1.5 bg-slate-100 border border-slate-200 px-2 py-1 rounded-md">
                            <span className="w-2.5 h-2.5 rounded-sm inline-block shrink-0" style={{ backgroundColor: color }} />
                            <span className="font-semibold text-slate-800">{evt}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Chart 3: Alarm by truck (Abnormal alarm) */}
            {(expandedChart === 'ALL' || expandedChart === 'CHART3') && (
              <div className={`bg-white border rounded-xl p-5 shadow-sm space-y-3 transition-all duration-300 ${expandedChart === 'CHART3' ? 'border-purple-400 ring-2 ring-purple-100' : 'border-slate-200'}`}>
                <div
                  onClick={() => setExpandedChart(expandedChart === 'CHART3' ? 'ALL' : 'CHART3')}
                  className="border-b border-slate-200 pb-3 flex items-center justify-between gap-2 cursor-pointer hover:bg-slate-50 p-2 -m-2 rounded-t-xl transition-colors group select-none"
                  title={expandedChart === 'CHART3' ? 'คลิกเพื่อย่อกลับขนาดปกติ' : 'คลิกเพื่อขยายกราฟนี้เต็มแนวกว้าง (ซ่อนอีก 2 กราฟ)'}
                >
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 flex items-center group-hover:text-purple-700 transition-colors">
                      <AlertTriangle className="w-4 h-4 text-purple-600 mr-2 shrink-0" />
                      Alarm by truck ({typeKey1}) - รายทะเบียนรถ
                    </h3>
                    <p className="text-[11px] text-slate-600 font-medium mt-0.5">
                      เปรียบเทียบสถิติและประเภท Event รายทะเบียน ({compMonthA} & {compMonthB} {compYear !== 0 ? compYear : 'รวมทุกปี'}) {compFleet !== 'ALL' ? `• สัญญา: ${compFleet}` : '• รวมทุกสัญญา'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] bg-purple-100 text-purple-800 border border-purple-300 px-2 py-0.5 rounded font-bold">
                      {typeKey1}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setExpandedChart(expandedChart === 'CHART3' ? 'ALL' : 'CHART3');
                      }}
                      className={`inline-flex items-center space-x-1 px-2 py-1 rounded text-[11px] font-bold border transition-colors ${
                        expandedChart === 'CHART3'
                          ? 'bg-purple-600 text-white border-purple-700 shadow-sm'
                          : 'bg-slate-100 hover:bg-purple-50 text-slate-700 hover:text-purple-700 border-slate-300'
                      }`}
                    >
                      {expandedChart === 'CHART3' ? (
                        <>
                          <Minimize2 className="w-3.5 h-3.5" />
                          <span>ย่อกลับ</span>
                        </>
                      ) : (
                        <>
                          <Maximize2 className="w-3.5 h-3.5" />
                          <span>ขยายแนวกว้าง</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className={`${expandedChart === 'CHART3' ? 'h-[420px]' : 'h-72'} w-full transition-all duration-300`}>
                  {abnormalComparisonData.data.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-slate-500 text-xs">
                      <Info className="w-8 h-8 mb-2 text-slate-400" />
                      <span>ไม่พบข้อมูล {typeKey1} ในช่วงเวลา / สัญญาที่เลือก</span>
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={abnormalComparisonData.data}
                        margin={{ top: 20, right: 10, left: -20, bottom: 45 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                        <XAxis
                          dataKey="plate"
                          stroke="#475569"
                          fontSize={10}
                          fontWeight="bold"
                          interval={0}
                          angle={-25}
                          textAnchor="end"
                          height={50}
                        />
                        <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                        <Tooltip
                          content={({ active, payload, label }) => {
                            if (active && payload && payload.length) {
                              const item = payload[0].payload;
                              return (
                                <div className="bg-white border border-slate-200 p-3 rounded-lg text-xs shadow-xl space-y-1">
                                  <p className="font-bold text-purple-800">🚚 ทะเบียน: {label}</p>
                                  {item.driverName && item.driverName !== '-' && (
                                    <p className="text-slate-700">👤 พขร.: {item.driverName}</p>
                                  )}
                                  {item.contractGroup && item.contractGroup !== '-' && (
                                    <p className="text-slate-600">📋 สัญญา: {item.contractGroup}</p>
                                  )}
                                  <p className="text-slate-600 border-b border-slate-200 pb-1">
                                    ยอดรวมอลาร์ม: <span className="text-slate-900 font-bold">{item.totalCombined} ครั้ง</span>
                                  </p>
                                  <div className="pt-1 space-y-1">
                                    {payload
                                      .filter((entry: any) => entry.value > 0)
                                      .map((entry: any, index: number) => (
                                        <div key={index} className="flex justify-between items-center gap-4">
                                          <span style={{ color: entry.color }} className="font-bold flex items-center gap-1">
                                            <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: entry.color }} />
                                            {entry.name}:
                                          </span>
                                          <span className="font-bold text-slate-900">{entry.value} ครั้ง</span>
                                        </div>
                                      ))}
                                  </div>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        {abnormalComparisonData.events.map((evt, idx) => {
                          const color = EVENT_COLORS[evt] || FALLBACK_EVENT_COLORS[idx % FALLBACK_EVENT_COLORS.length];
                          return (
                            <Bar key={evt} dataKey={evt} name={evt} fill={color} radius={[3, 3, 0, 0]}>
                              <LabelList
                                dataKey={evt}
                                position="top"
                                fill="#0f172a"
                                fontSize={10}
                                fontWeight="bold"
                                formatter={(val: number) => (val > 0 ? val : '')}
                              />
                            </Bar>
                          );
                        })}
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>

                {/* Event Name list below graph (ล่างกราฟ) */}
                {abnormalComparisonData.events.length > 0 && (
                  <div className="pt-2 border-t border-slate-200">
                    <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-slate-700">
                      {abnormalComparisonData.events.map((evt, idx) => {
                        const color = EVENT_COLORS[evt] || FALLBACK_EVENT_COLORS[idx % FALLBACK_EVENT_COLORS.length];
                        return (
                          <div key={evt} className="flex items-center gap-1.5 bg-slate-100 border border-slate-200 px-2 py-1 rounded-md">
                            <span className="w-2.5 h-2.5 rounded-sm inline-block shrink-0" style={{ backgroundColor: color }} />
                            <span className="font-semibold text-slate-800">{evt}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Chart 3: แนวโน้มสถิติรายปี (กราฟเส้น เปรียบเทียบ 2 กลุ่มงาน) */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3">
            <div className="border-b border-slate-200 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center">
                  <TrendingUp className="w-4 h-4 text-emerald-600 mr-2" />
                  แนวโน้มสถิติรายปี (กราฟเส้น เปรียบเทียบ 2 กลุ่มงาน)
                </h3>
                <p className="text-xs text-slate-600 font-medium mt-0.5">
                  เปรียบเทียบยอดรวม Alarm รายเดือนระหว่าง COD-CLEAN/FUEL-SOUTH และ STO/COD-AVIA-SOUTH
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold text-slate-700">เลือกปี:</span>
                <select
                  value={trendYear}
                  onChange={(e) => setTrendYear(Number(e.target.value))}
                  className="bg-slate-50 border border-slate-300 rounded-lg px-3 py-1 text-xs font-bold text-amber-900"
                >
                  <option value={2026}>2026</option>
                  <option value={2025}>2025</option>
                  <option value={0}>รวมทุกปี</option>
                </select>
              </div>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={yearlyContractGroupTrend} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', color: '#0f172a' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Line
                    type="monotone"
                    dataKey="COD-CLEAN/FUEL-SOUTH"
                    name="COD-CLEAN/FUEL-SOUTH"
                    stroke="#059669"
                    strokeWidth={3}
                    dot={{ r: 4, fill: '#059669' }}
                    activeDot={{ r: 6 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="STO/COD-AVIA-SOUTH"
                    name="STO/COD-AVIA-SOUTH"
                    stroke="#0284c7"
                    strokeWidth={3}
                    dot={{ r: 4, fill: '#0284c7' }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>


      {/* ======================================================== */}
      {/* SECTION 2: IVMS FLEET OPERATIONAL PERFORMANCE SUMMARY   */}
      {/* ======================================================== */}
      {(() => {
        const fleetList = vehicles !== undefined ? vehicles : [];
        const totalFleetCount = fleetList.length;
        const cleanFuelCount = fleetList.filter(
          (v) => v.contractGroup === 'COD-CLEAN/FUEL-SOUTH'
        ).length;
        const aviaSouthCount = fleetList.filter(
          (v) => v.contractGroup === 'STO/COD-AVIA-SOUTH'
        ).length;
        // If systemName is FATIGUE, pull distance mileage from IVMS MANAGEMENT dashboard fleet
        const ivmsFleetList = systemName === 'FATIGUE' ? (SHEStorage.getVehicleFleet() || []) : fleetList;
        const totalFleetMileage = ivmsFleetList.reduce((sum, v) => sum + (v.totalMileageKm || 0), 0);
        const mileageFleetCount = ivmsFleetList.length > 0 ? ivmsFleetList.length : totalFleetCount;
        const avgMileage = mileageFleetCount > 0 ? Math.round(totalFleetMileage / mileageFleetCount) : 0;
        const readyCount = fleetList.filter((v) => v.status === 'พร้อมใช้งาน').length;
        const repairCount = fleetList.filter((v) => v.status === 'เข้าศูนย์ซ่อม').length;
        const watchCount = fleetList.filter((v) => v.status === 'เฝ้าระวัง').length;
        const readinessRate = totalFleetCount > 0 ? Math.round((readyCount / totalFleetCount) * 100) : 0;

        const truckAlarmsByPlateMap: { [plate: string]: number } = {};
        if (allTruckAlarms && allTruckAlarms.length > 0) {
          allTruckAlarms.forEach((item) => {
            if (item.plate) {
              truckAlarmsByPlateMap[item.plate] = (truckAlarmsByPlateMap[item.plate] || 0) + (item.totalAlarm || 0);
            }
          });
        }

        const totalFleetAlarms = fleetList.reduce((sum, v) => {
          const alarms = truckAlarmsByPlateMap[v.plate] !== undefined ? truckAlarmsByPlateMap[v.plate] : (v.totalAlarms || 0);
          return sum + alarms;
        }, 0);

        return (
          <div className="pt-6 border-t border-slate-200 space-y-4">
            <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-slate-900 flex items-center">
                  <Truck className="w-5 h-5 text-emerald-600 mr-2" />
                  สรุปสถานะฟลีตรถขนส่งและการปฏิบัติงาน (IVMS Transport Fleet Operational Summary)
                </h2>
                <p className="text-xs text-slate-600 font-medium mt-0.5">
                  ภาพรวมจำนวนยานพาหนะ ไมล์สะสมรวม ประสิทธิภาพการขับขี่ปลอดภัย และการตรวจสอบสภาพรถ (ลิ้งค์ข้อมูลสดกับข้อ 2. ข้อมูลยานพาหนะ & ไมล์สะสม)
                </p>
              </div>
              <span className="px-3 py-1 bg-sky-100 text-sky-800 border border-sky-300 rounded-lg text-xs font-bold inline-flex items-center self-start sm:self-auto shadow-sm">
                <Truck className="w-3.5 h-3.5 mr-1.5" />
                เชื่อมโยงสดแล้ว ({totalFleetCount} คัน)
              </span>
            </div>

            {/* 4 Grid Fleet KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Card 1: Total Fleet Vehicles */}
              <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-700">จำนวนรถขนส่งในระบบ (Fleet)</p>
                    <h3 className="text-2xl font-black text-amber-700 mt-1 font-mono">
                      {totalFleetCount} <span className="text-xs font-normal text-slate-600">คัน</span>
                    </h3>
                  </div>
                  <div className="w-10 h-10 rounded-lg bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-700">
                    <Truck className="w-5 h-5" />
                  </div>
                </div>
                <p className="text-[10px] text-slate-600 font-medium mt-2">
                  CLEAN FUEL: <span className="font-bold text-slate-900">{cleanFuelCount}</span> คัน • AVIA SOUTH: <span className="font-bold text-slate-900">{aviaSouthCount}</span> คัน
                </p>
              </div>

              {/* Card 2: Total Distance Mileage */}
              <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-700">ระยะทางไมล์สะสมรวม</p>
                    <h3 className="text-2xl font-black text-emerald-700 mt-1 font-mono">
                      {totalFleetMileage.toLocaleString()} <span className="text-xs font-normal text-slate-600">กม.</span>
                    </h3>
                  </div>
                  <div className="w-10 h-10 rounded-lg bg-emerald-100 border border-emerald-300 flex items-center justify-center text-emerald-700">
                    <Activity className="w-5 h-5" />
                  </div>
                </div>
                <p className="text-[10px] text-slate-600 font-medium mt-2">เฉลี่ย <span className="font-bold text-emerald-800">{avgMileage.toLocaleString()}</span> กม./คัน</p>
              </div>

              {/* Card 3: Safe Driving Index Score / Total Fleet Alarms */}
              <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-700">อลาร์มสะสมรวมฟลีตรถ</p>
                    <h3 className="text-2xl font-black text-amber-700 mt-1 font-mono">
                      {totalFleetAlarms.toLocaleString()} <span className="text-xs font-normal text-slate-600">ครั้ง</span>
                    </h3>
                  </div>
                  <div className="w-10 h-10 rounded-lg bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-700">
                    <Award className="w-5 h-5" />
                  </div>
                </div>
                <p className="text-[10px] text-slate-600 font-medium mt-2">คำนวณสดตามทะเบียนรถปัจจุบัน</p>
              </div>

              {/* Card 4: GPS & IVMS Readiness */}
              <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-700">ความพร้อมใช้งาน (Ready)</p>
                    <h3 className="text-2xl font-black text-sky-700 mt-1 font-mono">{readinessRate}%</h3>
                  </div>
                  <div className="w-10 h-10 rounded-lg bg-sky-100 border border-sky-300 flex items-center justify-center text-sky-700">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                </div>
                <p className="text-[10px] text-slate-600 font-medium mt-2">
                  พร้อม <span className="font-bold text-emerald-700">{readyCount}</span> • ซ่อม <span className="font-bold text-rose-700">{repairCount}</span> • เฝ้าระวัง <span className="font-bold text-amber-700">{watchCount}</span>
                </p>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
