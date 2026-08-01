import React, { useState, useMemo } from 'react';
import {
  FileText,
  X,
  Search,
  Download,
  Trash2,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  Database,
  RefreshCw,
  Filter,
  History,
  Layers,
  Truck,
  Activity,
} from 'lucide-react';
import { ImportLogEntry } from '../types';
import { SHEStorage } from '../utils/storage';

interface ImportLogsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentSystemName?: string;
}

export const ImportLogsModal: React.FC<ImportLogsModalProps> = ({
  isOpen,
  onClose,
  currentSystemName,
}) => {
  const [logs, setLogs] = useState<ImportLogEntry[]>(() => SHEStorage.getImportLogs());
  const [selectedSystem, setSelectedSystem] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');

  const reloadLogs = () => {
    setLogs(SHEStorage.getImportLogs());
  };

  const handleClearLogs = () => {
    if (window.confirm('คุณแน่ใจหรือไม่ว่าต้องการล้างประวัติการนำเข้าข้อมูลทั้งหมด?')) {
      SHEStorage.clearImportLogs();
      setLogs([]);
    }
  };

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const matchSys =
        selectedSystem === 'ALL' ||
        (log.systemName && log.systemName.toUpperCase() === selectedSystem.toUpperCase());
      const matchStatus = selectedStatus === 'ALL' || log.status === selectedStatus;
      const matchSearch =
        !searchQuery ||
        log.moduleName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (log.fileName && log.fileName.toLowerCase().includes(searchQuery.toLowerCase())) ||
        log.timestamp.includes(searchQuery) ||
        (log.details && log.details.toLowerCase().includes(searchQuery.toLowerCase()));

      return matchSys && matchStatus && matchSearch;
    });
  }, [logs, selectedSystem, selectedStatus, searchQuery]);

  const stats = useMemo(() => {
    const totalCount = logs.length;
    const totalRecords = logs.reduce((acc, curr) => acc + (curr.recordCount || 0), 0);
    const fatigueCount = logs.filter((l) => l.systemName === 'FATIGUE').length;
    const ivmsCount = logs.filter((l) => l.systemName === 'IVMS').length;
    return { totalCount, totalRecords, fatigueCount, ivmsCount };
  }, [logs]);

  const handleExportCSV = () => {
    if (filteredLogs.length === 0) return;
    let csv = '\uFEFF'; // BOM
    csv += 'ลำดับ,วันที่เวลา,ระบบ,หัวข้อข้อมูล,ชื่อไฟล์,จำนวนเรคคอร์ด,เพิ่มใหม่,ซ้ำ,สถานะ,รายละเอียด\n';
    filteredLogs.forEach((l, idx) => {
      csv += `"${idx + 1}","${l.timestamp}","${l.systemName || '-'}","${l.moduleName}","${l.fileName || '-'}","${l.recordCount || 0}","${l.addedCount || 0}","${l.duplicateCount || 0}","${l.status}","${(l.details || '').replace(/"/g, '""')}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `บันทึกประวัติการนำเข้าข้อมูล_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-5xl flex flex-col max-h-[90vh] overflow-hidden animate-in fade-in duration-200">
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
                บันทึกประวัติการนำเข้าข้อมูล (Import History Logs)
                {currentSystemName && (
                  <span className="px-2.5 py-0.5 text-xs rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 font-semibold">
                    {currentSystemName}
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-400">
                ระบบเก็บบันทึกประวัติการสแกนและนำเข้าไฟล์ข้อมูลตั้งแต่วันนี้เป็นต้นไป ทุกหัวข้อ (IVMS / FATIGUE / FLEET)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Stats Summary Bar */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-3.5 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium">รายการนำเข้ารวม</p>
              <p className="text-base font-bold text-slate-900">{stats.totalCount} ครั้ง</p>
            </div>
          </div>

          <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium">เรคคอร์ดนำเข้าสะสม</p>
              <p className="text-base font-bold text-emerald-700">{stats.totalRecords.toLocaleString()} รายการ</p>
            </div>
          </div>

          <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium">FATIGUE Import</p>
              <p className="text-base font-bold text-purple-700">{stats.fatigueCount} ครั้ง</p>
            </div>
          </div>

          <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium">IVMS Import</p>
              <p className="text-base font-bold text-sky-700">{stats.ivmsCount} ครั้ง</p>
            </div>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="p-4 sm:px-6 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[280px]">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="ค้นหาชื่อไฟล์, หัวข้อ, หรือรายละเอียด..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div className="flex items-center space-x-2">
              <span className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                <Filter className="w-3.5 h-3.5" /> ระบบ:
              </span>
              <select
                value={selectedSystem}
                onChange={(e) => setSelectedSystem(e.target.value)}
                className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                <option value="ALL">ทั้งหมด (All Systems)</option>
                <option value="FATIGUE">FATIGUE MANAGEMENT</option>
                <option value="IVMS">IVMS</option>
                <option value="FLEET">FLEET (ทะเบียนรถ)</option>
              </select>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={reloadLogs}
              className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" /> รีเฟรช
            </button>
            <button
              onClick={handleExportCSV}
              disabled={filteredLogs.length === 0}
              className="px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors flex items-center gap-1.5 disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" /> ส่งออก CSV
            </button>
            <button
              onClick={handleClearLogs}
              disabled={logs.length === 0}
              className="px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors flex items-center gap-1.5 disabled:opacity-50"
            >
              <Trash2 className="w-3.5 h-3.5" /> ล้างประวัติ
            </button>
          </div>
        </div>

        {/* Table Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-50/50">
          {filteredLogs.length === 0 ? (
            <div className="py-16 text-center bg-white rounded-xl border border-dashed border-slate-300">
              <History className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-slate-700">ยังไม่มีประวัติการนำเข้าข้อมูล</h3>
              <p className="text-xs text-slate-500 mt-1">
                เมื่อคุณทำการสแกนไฟล์หรือนำเข้าข้อมูลในระบบ IVMS, FATIGUE หรือ FLEET รายการจะถูกเก็บบันทึกที่นี่โดยอัตโนมัติ
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-700">
                  <thead className="bg-slate-100 text-slate-700 font-bold uppercase tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3 text-center w-12">#</th>
                      <th className="px-4 py-3">วันที่-เวลา นำเข้า</th>
                      <th className="px-4 py-3 text-center">ระบบ</th>
                      <th className="px-4 py-3">หัวข้อ / หมวดหมู่ข้อมูล</th>
                      <th className="px-4 py-3">ชื่อไฟล์นำเข้า</th>
                      <th className="px-4 py-3 text-right">จำนวนเรคคอร์ด</th>
                      <th className="px-4 py-3 text-center">สถานะ</th>
                      <th className="px-4 py-3">รายละเอียดเพิ่มเติม</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {filteredLogs.map((log, index) => {
                      const isFatigue = log.systemName === 'FATIGUE';
                      const isIvms = log.systemName === 'IVMS';
                      const isFleet = log.systemName === 'FLEET';

                      return (
                        <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="px-4 py-3 text-center font-medium text-slate-400">
                            {index + 1}
                          </td>
                          <td className="px-4 py-3 font-semibold text-slate-900 whitespace-nowrap">
                            <span className="flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 text-slate-400" />
                              {log.timestamp}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-center whitespace-nowrap">
                            {isFatigue ? (
                              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-100 text-purple-800 border border-purple-200">
                                FATIGUE
                              </span>
                            ) : isIvms ? (
                              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sky-100 text-sky-800 border border-sky-200">
                                IVMS
                              </span>
                            ) : isFleet ? (
                              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                                FLEET
                              </span>
                            ) : (
                              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-800 border border-slate-200">
                                {log.systemName || 'SYSTEM'}
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 font-bold text-slate-800 whitespace-nowrap">
                            {log.moduleName}
                          </td>
                          <td className="px-4 py-3 font-medium text-slate-600 max-w-[180px] truncate" title={log.fileName}>
                            <span className="flex items-center gap-1">
                              <FileText className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                              <span className="truncate">{log.fileName || '-'}</span>
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right font-bold text-slate-900 whitespace-nowrap">
                            {log.recordCount.toLocaleString()} รายการ
                            {log.duplicateCount && log.duplicateCount > 0 ? (
                              <div className="text-[10px] text-amber-600 font-normal">
                                (ตัดซ้ำ {log.duplicateCount})
                              </div>
                            ) : null}
                          </td>
                          <td className="px-4 py-3 text-center whitespace-nowrap">
                            {log.status === 'SUCCESS' ? (
                              <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md font-bold text-[11px] border border-emerald-200">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> สำเร็จ
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md font-bold text-[11px] border border-amber-200">
                                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" /> มีข้อสงสัย
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-slate-500 max-w-[240px] truncate" title={log.details}>
                            {log.details || '-'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-100 px-6 py-3 border-t border-slate-200 flex items-center justify-between">
          <p className="text-xs text-slate-500">
            * ประวัติการนำเข้าข้อมูลบันทึกตามมาตรฐานการตรวจสอบความปลอดภัย ISO 45001 & SHE Telematics Audit Trail
          </p>
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-bold text-slate-700 bg-white hover:bg-slate-200 border border-slate-300 rounded-lg transition-colors"
          >
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>
  );
};
