import React, { useState, useEffect } from 'react';
import {
  FileSpreadsheet,
  RefreshCw,
  ExternalLink,
  Plus,
  Copy,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  CloudDownload,
  CloudUpload,
  Settings2,
} from 'lucide-react';
import { GoogleSheetsService, GoogleSheetsConfig } from '../utils/googleSheetsService';

interface GoogleSheetsSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDataLoaded?: () => void;
}

export const GoogleSheetsSyncModal: React.FC<GoogleSheetsSyncModalProps> = ({
  isOpen,
  onClose,
  onDataLoaded,
}) => {
  const [config, setConfig] = useState<GoogleSheetsConfig>(GoogleSheetsService.getConfig());
  const [inputSpreadsheetId, setInputSpreadsheetId] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isPulling, setIsPulling] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const cfg = GoogleSheetsService.getConfig();
      setConfig(cfg);
      setInputSpreadsheetId(cfg.spreadsheetId);
      setStatusMessage(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCreateNewSheet = async () => {
    setIsCreating(true);
    setStatusMessage({ type: 'info', text: 'กำลังสร้าง Google Spreadsheet ใหม่...' });
    try {
      const res = await GoogleSheetsService.createSpreadsheet();
      const updatedCfg = GoogleSheetsService.getConfig();
      setConfig(updatedCfg);
      setInputSpreadsheetId(res.spreadsheetId);

      // Immediately sync current data to newly created sheet
      setStatusMessage({ type: 'info', text: 'กำลังเขียนข้อมูลเริ่มต้นลงใน Google Sheet...' });
      await GoogleSheetsService.syncAllData(res.spreadsheetId);

      const finalCfg = GoogleSheetsService.getConfig();
      setConfig(finalCfg);
      setStatusMessage({
        type: 'success',
        text: 'สร้างและเชื่อมต่อ Google Sheet เรียบร้อยแล้ว! ข้อมูลถูกซิงค์สำเร็จ',
      });
      if (onDataLoaded) onDataLoaded();
    } catch (err: any) {
      setStatusMessage({
        type: 'error',
        text: err.message || 'เกิดข้อผิดพลาดในการสร้าง Google Sheet',
      });
    } finally {
      setIsCreating(false);
    }
  };

  const handleConnectExistingSheet = async () => {
    const cleanId = inputSpreadsheetId.trim();
    if (!cleanId) {
      setStatusMessage({ type: 'error', text: 'กรุณากรอก Spreadsheet ID หรือ URL' });
      return;
    }

    // Extract ID if full URL pasted
    let targetId = cleanId;
    if (cleanId.includes('/d/')) {
      const match = cleanId.match(/\/d\/([a-zA-Z0-9-_]+)/);
      if (match) targetId = match[1];
    }

    setIsSyncing(true);
    setStatusMessage({ type: 'info', text: 'กำลังเชื่อมต่อและซิงค์ข้อมูลกับ Google Sheet...' });
    try {
      GoogleSheetsService.saveConfig({ spreadsheetId: targetId });
      await GoogleSheetsService.syncAllData(targetId);
      const updatedCfg = GoogleSheetsService.getConfig();
      setConfig(updatedCfg);
      setStatusMessage({
        type: 'success',
        text: 'เชื่อมต่อและซิงค์ข้อมูลไปยัง Google Sheet สำเร็จแล้ว!',
      });
      if (onDataLoaded) onDataLoaded();
    } catch (err: any) {
      setStatusMessage({
        type: 'error',
        text: err.message || 'ไม่สามารถเชื่อมต่อ Google Sheet ได้ กรุณาตรวจสอบ ID หรือการอนุญาตสิทธิ์',
      });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSyncNow = async () => {
    if (!config.spreadsheetId) return;
    setIsSyncing(true);
    setStatusMessage({ type: 'info', text: 'กำลังส่งข้อมูลไปบันทึกบน Google Sheet...' });
    try {
      await GoogleSheetsService.syncAllData();
      const updatedCfg = GoogleSheetsService.getConfig();
      setConfig(updatedCfg);
      setStatusMessage({
        type: 'success',
        text: 'ส่งข้อมูลไปเขียนบน Google Sheet สำเร็จแล้ว!',
      });
      if (onDataLoaded) onDataLoaded();
    } catch (err: any) {
      setStatusMessage({
        type: 'error',
        text: err.message || 'เกิดข้อผิดพลาดในการซิงค์ข้อมูล',
      });
    } finally {
      setIsSyncing(false);
    }
  };

  const handlePullData = async () => {
    if (!config.spreadsheetId) return;
    setIsPulling(true);
    setStatusMessage({ type: 'info', text: 'กำลังดึงข้อมูลล่าสุดจาก Google Sheet...' });
    try {
      await GoogleSheetsService.readAllData();
      const updatedCfg = GoogleSheetsService.getConfig();
      setConfig(updatedCfg);
      setStatusMessage({
        type: 'success',
        text: 'ดึงข้อมูลล่าสุดจาก Google Sheet และอัปเดตระบบเรียบร้อยแล้ว!',
      });
      if (onDataLoaded) onDataLoaded();
    } catch (err: any) {
      setStatusMessage({
        type: 'error',
        text: err.message || 'เกิดข้อผิดพลาดในการดึงข้อมูลจาก Google Sheet',
      });
    } finally {
      setIsPulling(false);
    }
  };

  const handleToggleAutoSync = () => {
    const updated = GoogleSheetsService.saveConfig({ autoSync: !config.autoSync });
    setConfig(updated);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-emerald-500/30 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl shadow-emerald-950/50 text-slate-100">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-800/80 border-b border-slate-700/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                เชื่อมต่อ Google Sheets API (OAuth)
                <span className="px-2 py-0.5 text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full">
                  Vercel & Multi-Device Live
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                ซิงค์ข้อมูลทุกระบบ (IVMS, Fatigue, Fleet, Accidents) ไปยัง Google Sheet อัตโนมัติ
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Alert Status Banner */}
          {statusMessage && (
            <div
              className={`p-4 rounded-xl text-sm flex items-start gap-3 border ${
                statusMessage.type === 'success'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : statusMessage.type === 'error'
                  ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                  : 'bg-sky-500/10 border-sky-500/30 text-sky-300'
              }`}
            >
              {statusMessage.type === 'success' && <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-400" />}
              {statusMessage.type === 'error' && <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-400" />}
              {statusMessage.type === 'info' && <Loader2 className="w-5 h-5 shrink-0 mt-0.5 animate-spin text-sky-400" />}
              <div className="flex-1 font-medium">{statusMessage.text}</div>
            </div>
          )}

          {/* Current Connection Status Box */}
          <div className="p-5 bg-slate-800/60 rounded-xl border border-slate-700/80 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                สถานะการเชื่อมต่อปัจจุบัน
              </span>
              {config.spreadsheetId ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  เชื่อมต่อ Google Sheet แล้ว
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-full">
                  <span className="w-2 h-2 rounded-full bg-amber-400" />
                  ยังไม่ได้เชื่อมต่อ Google Sheet
                </span>
              )}
            </div>

            {config.spreadsheetId ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2 bg-slate-950/70 p-3 rounded-lg border border-slate-800 text-xs font-mono text-emerald-400">
                  <span className="text-slate-500 font-sans">ID:</span>
                  <span className="truncate flex-1">{config.spreadsheetId}</span>
                  <button
                    onClick={() => copyToClipboard(config.spreadsheetId)}
                    className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition-colors"
                    title="คัดลอก ID"
                  >
                    {copied ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-slate-400 border-t border-slate-800">
                  <div>
                    ซิงค์ล่าสุด:{' '}
                    <span className="text-slate-200 font-medium">
                      {config.lastSyncedAt || 'ยังไม่มีการซิงค์'}
                    </span>
                  </div>

                  <a
                    href={config.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${config.spreadsheetId}/edit`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 font-medium hover:underline"
                  >
                    เปิดไฟล์ใน Google Sheets <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400 leading-relaxed">
                สร้าง Google Sheet ใหม่ทันที หรือกรอก Spreadsheet ID ของไฟล์ที่มีอยู่แล้ว เพื่อเริ่มต้นซิงค์ข้อมูลระบบ
              </p>
            )}
          </div>

          {/* Actions Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Settings2 className="w-4 h-4 text-emerald-400" />
              จัดการและสั่งการซิงค์ข้อมูล (Actions)
            </h3>

            {/* If connected: Show Sync Now and Pull Data */}
            {config.spreadsheetId && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={handleSyncNow}
                  disabled={isSyncing || isPulling}
                  className="flex items-center justify-center gap-2 px-4 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm font-semibold rounded-xl transition-all shadow-lg shadow-emerald-900/30"
                >
                  {isSyncing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CloudUpload className="w-4 h-4" />
                  )}
                  ส่งข้อมูลไป Google Sheet (Push)
                </button>

                <button
                  onClick={handlePullData}
                  disabled={isSyncing || isPulling}
                  className="flex items-center justify-center gap-2 px-4 py-3 bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white text-sm font-semibold rounded-xl transition-all shadow-lg shadow-sky-900/30"
                >
                  {isPulling ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CloudDownload className="w-4 h-4" />
                  )}
                  ดึงข้อมูลล่าสุดจาก Google Sheet (Pull)
                </button>
              </div>
            )}

            {/* Auto-Sync Toggle Option */}
            <div className="flex items-center justify-between p-4 bg-slate-800/40 rounded-xl border border-slate-700/60">
              <div>
                <div className="text-sm font-medium text-white">Auto-Sync อัตโนมัติ</div>
                <div className="text-xs text-slate-400">
                  ส่งข้อมูลไปบันทึกบน Google Sheet ทุกครั้งที่มีการนำเข้าข้อมูล อัปเดต หรือแก้ไข
                </div>
              </div>
              <button
                onClick={handleToggleAutoSync}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  config.autoSync ? 'bg-emerald-500' : 'bg-slate-700'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    config.autoSync ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Create New or Change ID Section */}
            <div className="p-4 bg-slate-950/50 rounded-xl border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300">
                  {config.spreadsheetId ? 'สลับไปยัง Google Sheet อื่น' : '1. สร้าง Google Sheet ใหม่ทันที'}
                </span>
                {!config.spreadsheetId && (
                  <button
                    onClick={handleCreateNewSheet}
                    disabled={isCreating}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg transition-colors shadow-md disabled:opacity-50"
                  >
                    {isCreating ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Plus className="w-3.5 h-3.5" />
                    )}
                    สร้างไฟล์ Google Sheet ใหม่ให้อัตโนมัติ
                  </button>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-xs text-slate-400">
                  {config.spreadsheetId ? 'Spreadsheet ID / URL' : '2. หรือใส่ Spreadsheet ID ของไฟล์เดิม:'}
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={inputSpreadsheetId}
                    onChange={(e) => setInputSpreadsheetId(e.target.value)}
                    placeholder="https://docs.google.com/spreadsheets/d/1Xxxxxxx/edit หรือ Spreadsheet ID"
                    className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    onClick={handleConnectExistingSheet}
                    disabled={isSyncing || !inputSpreadsheetId.trim()}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-xs font-medium rounded-lg border border-slate-700 transition-colors disabled:opacity-50"
                  >
                    เชื่อมต่อ
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-800/80 border-t border-slate-700/80 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-2 text-emerald-400">
            <CheckCircle2 className="w-4 h-4" />
            เชื่อมต่อผ่าน Google Workspace APIs / OAuth ปลอดภัย 100%
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg transition-colors"
          >
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>
  );
};
