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
  const [inputWebAppUrl, setInputWebAppUrl] = useState('');
  const [activeTab, setActiveTab] = useState<'gas' | 'oauth'>('gas');
  const [isCreating, setIsCreating] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isPulling, setIsPulling] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [copiedScript, setCopiedScript] = useState(false);
  const [showScriptCode, setShowScriptCode] = useState(false);

  const gasScriptCode = `function doPost(e) {
  try {
    var contents = JSON.parse(e.postData.contents);
    if (contents.action === "sync") {
      var ss = SpreadsheetApp.getActiveSpreadsheet();
      var data = contents.data;
      var sheetNames = {
        ivmsAlarms: "IVMS Alarms",
        fatigueAlarms: "Fatigue Alarms",
        truckAlarms: "Truck Alarms",
        fatigueTruckAlarms: "Fatigue Truck Alarms",
        vehicleFleet: "Vehicle Fleet",
        fatigueVehicleFleet: "Fatigue Vehicle Fleet",
        accidents: "Accidents & Incidents",
        nearMisses: "Near Misses",
        safetyPlans: "Safety Plans",
        importLogs: "Import Audit Logs"
      };
      
      for (var key in data) {
        if (data.hasOwnProperty(key) && sheetNames[key]) {
          var title = sheetNames[key];
          var sheet = ss.getSheetByName(title);
          if (!sheet) { sheet = ss.insertSheet(title); }
          sheet.clear();
          var list = data[key] || [];
          if (list.length > 0) {
            var headers = Object.keys(list[0]);
            var rows = [headers];
            for (var i = 0; i < list.length; i++) {
              var row = [];
              for (var j = 0; j < headers.length; j++) {
                row.push(list[i][headers[j]] !== undefined ? String(list[i][headers[j]]) : "");
              }
              rows.push(row);
            }
            sheet.getRange(1, 1, rows.length, headers.length).setValues(rows);
          }
        }
      }
      return ContentService.createTextOutput(JSON.stringify({ status: "success" })).setMimeType(ContentService.MimeType.JSON);
    }
  } catch(err) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: err.toString() })).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  try {
    var action = e && e.parameter ? e.parameter.action : "";
    if (action === "read") {
      var ss = SpreadsheetApp.getActiveSpreadsheet();
      var sheetNames = {
        ivmsAlarms: "IVMS Alarms",
        fatigueAlarms: "Fatigue Alarms",
        truckAlarms: "Truck Alarms",
        fatigueTruckAlarms: "Fatigue Truck Alarms",
        vehicleFleet: "Vehicle Fleet",
        fatigueVehicleFleet: "Fatigue Vehicle Fleet",
        accidents: "Accidents & Incidents",
        nearMisses: "Near Misses",
        safetyPlans: "Safety Plans",
        importLogs: "Import Audit Logs"
      };
      var data = {};
      for (var key in sheetNames) {
        var sheet = ss.getSheetByName(sheetNames[key]);
        data[key] = [];
        if (sheet) {
          var values = sheet.getDataRange().getValues();
          if (values.length > 1) {
            var headers = values[0];
            for (var i = 1; i < values.length; i++) {
              var obj = {};
              for (var j = 0; j < headers.length; j++) {
                obj[headers[j]] = values[i][j];
              }
              data[key].push(obj);
            }
          }
        }
      }
      return ContentService.createTextOutput(JSON.stringify({ status: "success", data: data })).setMimeType(ContentService.MimeType.JSON);
    }
    return ContentService.createTextOutput(JSON.stringify({ status: "success", message: "SHE Apps Script Active" })).setMimeType(ContentService.MimeType.JSON);
  } catch(err) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: err.toString() })).setMimeType(ContentService.MimeType.JSON);
  }
}`;

  useEffect(() => {
    if (isOpen) {
      const cfg = GoogleSheetsService.getConfig();
      setConfig(cfg);
      setInputSpreadsheetId(cfg.spreadsheetId);
      setInputWebAppUrl(cfg.webAppUrl || '');
      setStatusMessage(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSaveWebAppUrl = async () => {
    const url = inputWebAppUrl.trim();
    if (!url || !url.startsWith('http')) {
      setStatusMessage({ type: 'error', text: 'กรุณากรอก Web App URL ที่ถูกต้อง (เริ่มต้นด้วย https://script.google.com/...)' });
      return;
    }

    setIsSyncing(true);
    setStatusMessage({ type: 'info', text: 'กำลังเชื่อมต่อและซิงค์ข้อมูลกับ Google Apps Script Web App...' });
    try {
      GoogleSheetsService.saveConfig({ webAppUrl: url, syncMethod: 'gas' });
      await GoogleSheetsService.syncAllData();
      const updatedCfg = GoogleSheetsService.getConfig();
      setConfig(updatedCfg);
      setStatusMessage({
        type: 'success',
        text: 'เชื่อมต่อและซิงค์ข้อมูลไปยัง Google Sheet ผ่าน Apps Script เรียบร้อยแล้ว!',
      });
      if (onDataLoaded) onDataLoaded();
    } catch (err: any) {
      setStatusMessage({
        type: 'error',
        text: err.message || 'ไม่สามารถเชื่อมต่อ Google Apps Script Web App ได้ กรุณาตรวจสอบสิทธิ์การปรับใช้งานเป็น "Anyone" (ทุกคน)',
      });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleConnectExistingSheet = async () => {
    const cleanId = inputSpreadsheetId.trim();
    if (!cleanId) {
      setStatusMessage({ type: 'error', text: 'กรุณากรอก Spreadsheet ID หรือ URL' });
      return;
    }

    let targetId = cleanId;
    if (cleanId.includes('/d/')) {
      const match = cleanId.match(/\/d\/([a-zA-Z0-9-_]+)/);
      if (match) targetId = match[1];
    }

    setIsSyncing(true);
    setStatusMessage({ type: 'info', text: 'กำลังเชื่อมต่อและซิงค์ข้อมูลกับ Google Sheet...' });
    try {
      GoogleSheetsService.saveConfig({ spreadsheetId: targetId, syncMethod: 'oauth' });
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
        text: err.message || 'เกิดข้อผิดพลาด Google Sheets API: กรุณาใช้งานผ่านวิธี Google Apps Script (วิธีที่ 1) เพื่อข้ามการตั้งค่า GCP',
      });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSyncNow = async () => {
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

  const copyScriptToClipboard = () => {
    navigator.clipboard.writeText(gasScriptCode);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2000);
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
          {/* Method Selector Tabs */}
          <div className="flex border-b border-slate-700 text-xs font-semibold">
            <button
              onClick={() => setActiveTab('gas')}
              className={`pb-3 px-4 flex items-center gap-2 border-b-2 transition-colors ${
                activeTab === 'gas'
                  ? 'border-emerald-500 text-emerald-400 font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>วิธีที่ 1: Google Apps Script (แนะนำ 🌟)</span>
              <span className="px-1.5 py-0.5 text-[10px] bg-emerald-500/20 text-emerald-300 rounded font-normal">
                ง่ายที่สุด / ไม่ติด GCP
              </span>
            </button>
            <button
              onClick={() => setActiveTab('oauth')}
              className={`pb-3 px-4 flex items-center gap-2 border-b-2 transition-colors ${
                activeTab === 'oauth'
                  ? 'border-emerald-500 text-emerald-400 font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>วิธีที่ 2: Google Sheets API / OAuth</span>
            </button>
          </div>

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
          <div className="p-4 bg-slate-800/60 rounded-xl border border-slate-700/80 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                สถานะการเชื่อมต่อปัจจุบัน
              </span>
              {config.webAppUrl || config.spreadsheetId ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  เชื่อมต่อแล้ว ({config.webAppUrl ? 'Apps Script Web App' : 'Sheets API'})
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-full">
                  <span className="w-2 h-2 rounded-full bg-amber-400" />
                  ยังไม่ได้เชื่อมต่อ Google Sheet
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
              <div>
                ซิงค์ล่าสุด:{' '}
                <span className="text-slate-200 font-medium">
                  {config.lastSyncedAt || 'ยังไม่มีการซิงค์'}
                </span>
              </div>
            </div>
          </div>

          {/* TAB 1: Google Apps Script Web App (Recommended) */}
          {activeTab === 'gas' && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 space-y-3">
                <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                  ขั้นตอนการเชื่อมต่อด้วย Google Apps Script (3 สเต็ปง่ายๆ):
                </h4>
                <ol className="text-xs text-slate-300 space-y-2 list-decimal list-inside leading-relaxed">
                  <li>
                    เปิดไฟล์ Google Sheet ของคุณ แล้วไปที่เมนู <strong className="text-white">ส่วนขยาย (Extensions) &rarr; Apps Script</strong>
                  </li>
                  <li>
                    คัดลอกโค้ดสคริปต์ด้านล่างนี้ วางแทนที่โค้ดเดิมทั้งหมด แล้วกด <strong className="text-white">บันทึก (Save)</strong>:
                    <div className="mt-2">
                      <button
                        onClick={copyScriptToClipboard}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        {copiedScript ? 'คัดลอกโค้ดสคริปต์แล้ว!' : 'คัดลอกโค้ด Apps Script'}
                      </button>
                      <button
                        onClick={() => setShowScriptCode(!showScriptCode)}
                        className="ml-2 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-medium transition-colors"
                      >
                        {showScriptCode ? 'ซ่อนโค้ด' : 'ดูโค้ดสคริปต์'}
                      </button>
                    </div>
                    {showScriptCode && (
                      <pre className="mt-2 p-3 bg-slate-900 rounded-lg border border-slate-800 text-[11px] font-mono text-emerald-300 max-h-48 overflow-y-auto whitespace-pre-wrap">
                        {gasScriptCode}
                      </pre>
                    )}
                  </li>
                  <li>
                    กดปุ่ม <strong className="text-white">ปรับใช้งาน (Deploy) &rarr; การปรับใช้งานใหม่ (New deployment)</strong> เลือกประเภทเป็น <strong className="text-white">เว็บแอป (Web app)</strong> ตั้งค่า <strong className="text-emerald-300 font-bold">ผู้ที่มีสิทธิ์เข้าถึง (Who has access) = ทุกคน (Anyone)</strong> แล้วนำ URL มาวางช่องด้านล่าง:
                  </li>
                </ol>

                <div className="pt-2 space-y-2">
                  <label className="text-xs font-semibold text-slate-200">
                    วาง Web App URL ของ Google Apps Script ที่นี่:
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={inputWebAppUrl}
                      onChange={(e) => setInputWebAppUrl(e.target.value)}
                      placeholder="https://script.google.com/macros/s/AKfycbx.../exec"
                      className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                    <button
                      onClick={handleSaveWebAppUrl}
                      disabled={isSyncing || !inputWebAppUrl.trim()}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg transition-colors disabled:opacity-50"
                    >
                      เชื่อมต่อ
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Direct Spreadsheet ID / OAuth */}
          {activeTab === 'oauth' && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-950/50 rounded-xl border border-slate-800 space-y-4">
                <div className="text-xs text-slate-400">
                  ใส่ Spreadsheet ID หรือ URL ของ Google Sheet ของคุณเพื่อเชื่อมต่อผ่าน Google Sheets API
                </div>

                <div className="space-y-2">
                  <label className="text-xs text-slate-300">Spreadsheet ID หรือ URL:</label>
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
          )}

          {/* Sync Actions & Auto Sync */}
          <div className="space-y-4 pt-2 border-t border-slate-800">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Settings2 className="w-4 h-4 text-emerald-400" />
              จัดการและสั่งการซิงค์ข้อมูล (Actions)
            </h3>

            {(config.webAppUrl || config.spreadsheetId) && (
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
