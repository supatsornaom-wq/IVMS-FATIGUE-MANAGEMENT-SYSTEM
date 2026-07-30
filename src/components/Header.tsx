import React from 'react';
import { 
  Truck, 
  FileSpreadsheet, 
  Download, 
  RotateCcw, 
  Calendar,
  AlertTriangle,
  Award
} from 'lucide-react';
import { SHEStorage } from '../utils/storage';
import { calculateSafeWorkingDaysStats } from '../utils/dateUtils';
import { AccidentRecord } from '../types';

interface HeaderProps {
  selectedMonth: string;
  setSelectedMonth: (month: string) => void;
  onOpenExportModal: () => void;
  totalLTI?: number;
  totalNLTI?: number;
  accidents?: AccidentRecord[];
}

export const Header: React.FC<HeaderProps> = ({
  selectedMonth,
  setSelectedMonth,
  onOpenExportModal,
  totalLTI = 0,
  totalNLTI = 0,
  accidents = [],
}) => {
  const safeDaysStats = calculateSafeWorkingDaysStats(accidents);

  const monthsOptions = [
    { value: 'ALL', label: '📊 สรุปภาพรวมทุกปี (2024 - 2026)' },
    { value: '2026', label: '📅 สรุปภาพรวมปี 2569 (2026)' },
    { value: '2025', label: '📅 สรุปภาพรวมปี 2568 (2025)' },
    { value: '2024', label: '📅 สรุปภาพรวมปี 2567 (2024)' },
    
    // 2026 Months
    { value: '2026-01', label: 'มกราคม 2026' },
    { value: '2026-02', label: 'กุมภาพันธ์ 2026' },
    { value: '2026-03', label: 'มีนาคม 2026' },
    { value: '2026-04', label: 'เมษายน 2026' },
    { value: '2026-05', label: 'พฤษภาคม 2026' },
    { value: '2026-06', label: 'มิถุนายน 2026' },
    { value: '2026-07', label: 'กรกฎาคม 2026' },
    { value: '2026-08', label: 'สิงหาคม 2026' },
    { value: '2026-09', label: 'กันยายน 2026' },
    { value: '2026-10', label: 'ตุลาคม 2026' },
    { value: '2026-11', label: 'พฤศจิกายน 2026' },
    { value: '2026-12', label: 'ธันวาคม 2026' },

    // 2025 Months
    { value: '2025-01', label: 'มกราคม 2025' },
    { value: '2025-02', label: 'กุมภาพันธ์ 2025' },
    { value: '2025-03', label: 'มีนาคม 2025' },
    { value: '2025-04', label: 'เมษายน 2025' },
    { value: '2025-05', label: 'พฤษภาคม 2025' },
    { value: '2025-06', label: 'มิถุนายน 2025' },
    { value: '2025-07', label: 'กรกฎาคม 2025' },
    { value: '2025-08', label: 'สิงหาคม 2025' },
    { value: '2025-09', label: 'กันยายน 2025' },
    { value: '2025-10', label: 'ตุลาคม 2025' },
    { value: '2025-11', label: 'พฤศจิกายน 2025' },
    { value: '2025-12', label: 'ธันวาคม 2025' },

    // 2024 Months
    { value: '2024-01', label: 'มกราคม 2024' },
    { value: '2024-02', label: 'กุมภาพันธ์ 2024' },
    { value: '2024-03', label: 'มีนาคม 2024' },
    { value: '2024-04', label: 'เมษายน 2024' },
    { value: '2024-05', label: 'พฤษภาคม 2024' },
    { value: '2024-06', label: 'มิถุนายน 2024' },
    { value: '2024-07', label: 'กรกฎาคม 2024' },
    { value: '2024-08', label: 'สิงหาคม 2024' },
    { value: '2024-09', label: 'กันยายน 2024' },
    { value: '2024-10', label: 'ตุลาคม 2024' },
    { value: '2024-11', label: 'พฤศจิกายน 2024' },
    { value: '2024-12', label: 'ธันวาคม 2024' },
  ];

  return (
    <header className="bg-white text-slate-900 border-b border-slate-200 sticky top-0 z-30 shadow-sm">
      <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Logo & Title */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-600 shadow-sm shrink-0">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg sm:text-xl font-black tracking-tight text-slate-900">
                  ระบบบริหารจัดการระบบ IVMS และ FATIGUE MANAGEMENT
                </h1>
                <span className="bg-amber-100 text-amber-900 text-xs px-2.5 py-0.5 rounded-full border border-amber-300 font-bold shrink-0">
                  IVMS & Fatigue System
                </span>
              </div>
              <p className="text-xs text-slate-600 font-medium mt-0.5">
                ติดตามพฤติกรรมการขับขี่ ความเร็ว ความเหนื่อยล้า และสถิติการแจ้งเตือน IVMS รถขนส่ง
              </p>
            </div>
          </div>

        </div>
      </div>
    </header>
  );
};
