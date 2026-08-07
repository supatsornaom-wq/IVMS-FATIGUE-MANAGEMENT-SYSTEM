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
  onOpenGoogleSheetsModal?: () => void;
  totalLTI?: number;
  totalNLTI?: number;
  accidents?: AccidentRecord[];
}

export const Header: React.FC<HeaderProps> = ({
  selectedMonth,
  setSelectedMonth,
  onOpenExportModal,
  onOpenGoogleSheetsModal,
  totalLTI = 0,
  totalNLTI = 0,
  accidents = [],
}) => {
  const safeDaysStats = calculateSafeWorkingDaysStats(accidents);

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

          {/* Action Buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            {onOpenGoogleSheetsModal && (
              <button
                onClick={onOpenGoogleSheetsModal}
                className="inline-flex items-center gap-2 px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-xl font-semibold text-xs transition-all shadow-sm"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                <span>Google Sheets Sync</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              </button>
            )}

            <button
              onClick={onOpenExportModal}
              className="inline-flex items-center gap-2 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 rounded-xl font-semibold text-xs transition-all shadow-sm"
            >
              <Download className="w-4 h-4 text-slate-600" />
              <span>ส่งออกข้อมูล (Export)</span>
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};
