import React, { useState, useEffect } from 'react';
import { 
  FileSpreadsheet, 
  Copy, 
  Check, 
  X, 
  ExternalLink,
  ShieldCheck,
  RefreshCw,
  PlusCircle,
  LogOut,
  Sparkles,
  AlertCircle
} from 'lucide-react';
import { User } from 'firebase/auth';
import { SHEStorage } from '../utils/storage';
import { exportToStyledExcel } from '../utils/excelExporter';
import { 
  signInWithGoogle, 
  googleSignOut, 
  initAuthListener, 
  getCachedAccessToken 
} from '../lib/googleAuth';
import { 
  createSHESpreadsheet, 
  syncAllSHEDataToGoogleSheet, 
  getSavedSpreadsheetId, 
  setSavedSpreadsheetId, 
  getAutoSyncSetting, 
  setAutoSyncSetting,
  extractSpreadsheetId 
} from '../lib/googleSheets';

interface ExportDataModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ExportDataModal: React.FC<ExportDataModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(getCachedAccessToken());
  const [spreadsheetIdInput, setSpreadsheetIdInput] = useState<string>(getSavedSpreadsheetId());
  const [autoSync, setAutoSync] = useState<boolean>(getAutoSyncSetting());
  
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [isCreatingSheet, setIsCreatingSheet] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = initAuthListener(
      (currentUser, token) => {
        setUser(currentUser);
        setAccessToken(token);
      },
      () => {
        setUser(null);
        setAccessToken(null);
      }
    );
    return () => unsubscribe();
  }, []);

  if (!isOpen) return null;

  const csvContent = SHEStorage.generateGoogleSheetsCSV();
  const cleanSpreadsheetId = extractSpreadsheetId(spreadsheetIdInput);

  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsAuthenticating(true);
    try {
      const res = await signInWithGoogle();
      if (res) {
        setUser(res.user);
        setAccessToken(res.accessToken);
        setSuccessMessage(`เข้าสู่ระบบ Google สำเร็จแล้ว (${res.user.email})`);
      }
    } catch (err: any) {
      console.error('Google Sign in error:', err);
      if (err.code === 'auth/popup-blocked') {
        setErrorMessage('หน้าต่าง ป๊อปอัพ (Popup) ถูกบล็อกโดยเบราว์เซอร์ กรุณาอนุญาตป๊อปอัพ หรือเปิดแอปนี้ในแท็บใหม่แล้วลองอีกครั้ง');
      } else if (err.code === 'auth/popup-closed-by-user') {
        setErrorMessage('หน้าต่างล็อกอินถูกปิดก่อนที่จะเสร็จสมบูรณ์ กรุณากด Sign in with Google ใหม่อีกครั้ง');
      } else {
        setErrorMessage(err.message || 'ไม่สามารถเข้าสู่ระบบ Google ได้ กรุณาลองใหม่อีกครั้ง');
      }
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleGoogleSignOut = async () => {
    try {
      await googleSignOut();
      setUser(null);
      setAccessToken(null);
      setSuccessMessage('ออกจากระบบ Google เรียบร้อยแล้ว');
    } catch (err: any) {
      console.error(err);
    }
  };

  const handleCreateNewSheet = async () => {
    if (!accessToken) {
      setErrorMessage('กรุณากด "Sign in with Google" เพื่อล็อกอินก่อนสร้างไฟล์ใหม่');
      return;
    }
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsCreatingSheet(true);

    try {
      const { spreadsheetId: newId } = await createSHESpreadsheet(
        accessToken,
        `ระบบบริหารความปลอดภัย SHE (${new Date().toLocaleDateString('th-TH')})`
      );
      setSpreadsheetIdInput(newId);
      
      // Sync initial data immediately
      const { syncedAt } = await syncAllSHEDataToGoogleSheet(accessToken, newId);
      setLastSyncedAt(syncedAt);
      setSuccessMessage(`สร้าง Google Sheet ใหม่และซิงค์ข้อมูลสำเร็จแล้ว!`);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'ไม่สามารถสร้าง Google Sheet ได้');
    } finally {
      setIsCreatingSheet(false);
    }
  };

  const handleManualSyncNow = async () => {
    if (!user || !accessToken) {
      setErrorMessage('กรุณากด "Sign in with Google" เพื่อล็อกอินก่อนซิงค์ข้อมูล');
      return;
    }

    if (!cleanSpreadsheetId) {
      setErrorMessage('กรุณาใส่ Google Spreadsheet ID / URL หรือกดปุ่ม "สร้างไฟล์ใหม่" ก่อนซิงค์');
      return;
    }

    setErrorMessage(null);
    setSuccessMessage(null);
    setIsSyncing(true);

    try {
      const { syncedAt } = await syncAllSHEDataToGoogleSheet(accessToken, cleanSpreadsheetId);
      setLastSyncedAt(syncedAt);
      setSuccessMessage('ซิงค์ข้อมูลทั้งหมดไปยัง Google Sheet สำเร็จเรียบร้อยแล้ว!');
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'ไม่สามารถซิงค์ข้อมูลไปยัง Google Sheet ได้');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleAutoSyncToggle = (e: React.ChangeEvent<HTMLInputElement>) => {
    const enabled = e.target.checked;
    setAutoSync(enabled);
    setAutoSyncSetting(enabled);
  };

  const handleSpreadsheetIdInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSpreadsheetIdInput(val);
    const clean = extractSpreadsheetId(val);
    setSavedSpreadsheetId(clean);
  };

  const handleCopyClipboard = () => {
    navigator.clipboard.writeText(csvContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleDownloadExcel = () => {
    const safetyPlans = SHEStorage.getSafetyPlans();
    const legals = SHEStorage.getLegals();
    const inspections = SHEStorage.getInspections();
    const accidents = SHEStorage.getAccidents();
    const permits = SHEStorage.getWorkPermits();
    const kpis = SHEStorage.getKPIs();
    const trainings = SHEStorage.getTrainings();

    const sections = [
      {
        title: '1. แผนงานความปลอดภัย อาชีวอนามัย และสิ่งแวดล้อมประจำปี (Safety Master Action Plan)',
        headers: ['รหัส', 'ชื่อแผนงาน', 'หมวดหมู่', 'หัวข้อที่เกี่ยวข้อง', 'ผู้รับผิดชอบ', 'แผนก', 'งบวางแผน (บาท)', 'งบใช้จริง (บาท)', 'ความคืบหน้า (%)', 'สถานะ'],
        rows: safetyPlans.map(p => [
          { text: p.id, align: 'center' as const, isBold: true },
          { text: p.title, isBold: true },
          p.category,
          p.relatedModule,
          p.responsiblePerson,
          p.department,
          { text: (p.budgetPlanned || 0).toLocaleString(), align: 'right' as const },
          { text: (p.budgetActual || 0).toLocaleString(), align: 'right' as const },
          { text: `${p.progressPercent}%`, align: 'center' as const, isBold: true },
          { text: p.status, badgeStyle: p.status === 'เสร็จสิ้น' ? 'success' as const : p.status === 'กำลังดำเนินการ' ? 'info' as const : 'warning' as const, align: 'center' as const },
        ]),
      },
      {
        title: '2. ทะเบียนกฎหมายความปลอดภัย อาชีวอนามัย และสิ่งแวดล้อม (Legal Register)',
        headers: ['รหัส', 'หมวดหมู่', 'ชื่อกฎหมาย/ประกาศ', 'สาระสำคัญ', 'สถานะประเมิน', 'ผู้รับผิดชอบ', 'กำหนดเสร็จ'],
        rows: legals.map(l => [
          { text: l.id, align: 'center' as const, isBold: true },
          l.category,
          { text: l.lawTitle, isBold: true },
          l.requirement,
          { text: l.status, badgeStyle: l.status === 'สอดคล้อง' ? 'success' as const : 'warning' as const, align: 'center' as const },
          l.responsible,
          { text: l.dueDate, align: 'center' as const },
        ]),
      },
      {
        title: '3. ผลการตรวจประเมินความปลอดภัย (Safety Inspection)',
        headers: ['รหัส', 'วันที่ตรวจ', 'พื้นที่', 'ผู้ตรวจ', 'หมวดหมู่', 'คะแนน (%)', 'สถานะ'],
        rows: inspections.map(i => [
          { text: i.id, align: 'center' as const, isBold: true },
          { text: i.date, align: 'center' as const },
          { text: i.area, isBold: true },
          i.inspector,
          i.category,
          { text: `${i.scorePercentage}%`, badgeStyle: i.scorePercentage >= 90 ? 'success' as const : 'warning' as const, align: 'center' as const },
          { text: i.status, badgeStyle: i.status === 'ดำเนินการเสร็จสิ้น' ? 'success' as const : 'warning' as const, align: 'center' as const },
        ]),
      },
      {
        title: '4. บันทึกอุบัติเหตุและอุบัติการณ์ (Accident & Incident)',
        headers: ['รหัส', 'วันที่เกิดเหตุ', 'ฟลีท', 'พนักงานขับรถ', 'ทะเบียนรถ', 'สถานที่/จังหวัด', 'ประเภทอุบัติเหตุ', 'ความรุนแรง', 'ความรับผิด', 'มูลค่าเสียหาย (บาท)', 'สถานะ'],
        rows: accidents.map(a => [
          { text: a.id, align: 'center' as const, isBold: true },
          { text: a.date, align: 'center' as const },
          a.fleet || a.department,
          a.driverName || '-',
          a.vehiclePlate || '-',
          `${a.location} ${a.province ? '(' + a.province + ')' : ''}`,
          a.incidentType,
          { text: a.severity, badgeStyle: a.severity === 'LTI' ? 'danger' as const : 'warning' as const, align: 'center' as const },
          { text: a.faultStatus || '-', align: 'center' as const },
          { text: (a.damageCost || 0).toLocaleString(), align: 'right' as const },
          { text: a.status, align: 'center' as const },
        ]),
      },
      {
        title: '5. ใบอนุญาตทำงานเสี่ยงภัย (E-Work Permit)',
        headers: ['เลขที่ใบอนุญาต', 'ประเภทงานเสี่ยง', 'สถานที่', 'ผู้ขออนุญาต', 'วันที่เริ่มงาน', 'สถานะ'],
        rows: permits.map(p => [
          { text: p.permitNo, align: 'center' as const, isBold: true },
          p.permitType,
          p.location,
          p.contractorOrApplicant,
          { text: p.startDate, align: 'center' as const },
          { text: p.status, badgeStyle: p.status === 'อนุมัติ/กำลังทำงาน' ? 'success' as const : 'warning' as const, align: 'center' as const },
        ]),
      },
      {
        title: '6. ดัชนีชี้วัดความปลอดภัย (Safety KPI)',
        headers: ['เดือน', 'ชั่วโมงปลอดภัย', 'LTI (ครั้ง)', 'NLTI (ครั้ง)', 'Near-Miss', 'คะแนนตรวจ (%)', 'ชั่วโมงอบรมจริง'],
        rows: kpis.map(k => [
          { text: k.monthName, align: 'center' as const, isBold: true },
          { text: k.safeManHours.toLocaleString(), align: 'right' as const },
          { text: k.actualLTI, align: 'center' as const },
          { text: k.actualNLTI, align: 'center' as const },
          { text: k.nearMissReported, align: 'center' as const },
          { text: `${k.inspectionScoreAvg}%`, align: 'center' as const },
          { text: k.trainingHoursActual, align: 'center' as const },
        ]),
      },
      {
        title: '7. ประวัติการฝึกอบรมความปลอดภัย (Safety Training)',
        headers: ['รหัส', 'ชื่อหลักสูตร', 'หมวดหมู่', 'วันที่อบรม', 'ชั่วโมงอบรม', 'วิทยากร', 'ผ่านจริง (คน)', 'สถานะ'],
        rows: trainings.map(t => [
          { text: t.id, align: 'center' as const, isBold: true },
          { text: t.courseName, isBold: true },
          t.category,
          { text: t.trainingDate, align: 'center' as const },
          { text: t.durationHours, align: 'center' as const },
          t.trainer,
          { text: `${t.actualParticipants} คน`, align: 'center' as const },
          { text: t.status, badgeStyle: t.status === 'เสร็จสิ้น' ? 'success' as const : 'warning' as const, align: 'center' as const },
        ]),
      },
    ];

    exportToStyledExcel(
      `SHE_Compliance_Master_Report_${new Date().toISOString().split('T')[0]}`,
      'รายงานสรุปข้อมูลความปลอดภัย อาชีวอนามัย และสิ่งแวดล้อม (SHE Compliance Master Export)',
      sections,
      [
        { label: 'กฎหมายในทะเบียน', value: legals.length },
        { label: 'การตรวจประเมิน', value: inspections.length },
        { label: 'อุบัติเหตุบันทึก', value: accidents.length },
        { label: 'ใบอนุญาตทำงาน', value: permits.length },
        { label: 'หลักสูตรอบรม', value: trainings.length },
      ]
    );
  };

  const spreadsheetUrl = cleanSpreadsheetId ? `https://docs.google.com/spreadsheets/d/${cleanSpreadsheetId}` : null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-6 shadow-2xl text-slate-200 relative my-8">
        
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Title */}
        <div className="flex items-center space-x-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
            <FileSpreadsheet className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              เชื่อมต่อและส่งออกข้อมูล Google Sheets
              <span className="bg-emerald-500/20 text-emerald-300 text-[10px] px-2 py-0.5 rounded-full border border-emerald-500/30">
                Google Sheets API
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              ส่งออกและซิงค์ข้อมูลความปลอดภัย SHE ไปยัง Google Sheets อัตโนมัติ
            </p>
          </div>
        </div>

        {/* Status Alerts */}
        {errorMessage && (
          <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300 flex items-start space-x-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <div className="leading-relaxed">{errorMessage}</div>
          </div>
        )}

        {successMessage && (
          <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-300 flex items-start space-x-2">
            <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div className="leading-relaxed">{successMessage}</div>
          </div>
        )}

        {/* SECTION 1: Google Integration Card */}
        <div className="bg-slate-800/90 border border-emerald-500/30 rounded-xl p-5 mb-5 shadow-inner">
          <div className="flex items-center justify-between mb-3 border-b border-slate-700/60 pb-3 flex-wrap gap-2">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <h4 className="text-sm font-semibold text-white">ขั้นตอนที่ 1: เข้าสู่ระบบด้วย Google</h4>
            </div>

            {user ? (
              <div className="flex items-center space-x-2 bg-slate-900/80 px-2.5 py-1 rounded-lg border border-slate-700 text-xs">
                {user.photoURL ? (
                  <img src={user.photoURL} alt="Profile" className="w-4 h-4 rounded-full" />
                ) : (
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                )}
                <span className="text-slate-200 font-medium truncate max-w-[140px]">{user.email}</span>
                <button
                  onClick={handleGoogleSignOut}
                  className="text-slate-400 hover:text-rose-400 ml-1 cursor-pointer"
                  title="ออกจากระบบ"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={handleGoogleSignIn}
                disabled={isAuthenticating}
                className="gsi-material-button inline-flex items-center space-x-2 bg-white hover:bg-slate-100 text-slate-800 font-medium text-xs px-3.5 py-1.5 rounded-lg border border-slate-300 transition-colors shadow-sm cursor-pointer disabled:opacity-50"
              >
                <div className="gsi-material-button-icon shrink-0">
                  <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-4 h-4">
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                  </svg>
                </div>
                <span>{isAuthenticating ? 'กำลังเข้าสู่ระบบ...' : 'Sign in with Google'}</span>
              </button>
            )}
          </div>

          {!user ? (
            <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-700/60 text-xs text-slate-300">
              <p className="leading-relaxed">
                🔑 กดปุ่ม <strong className="text-emerald-400 font-semibold">Sign in with Google</strong> ด้านบนเพื่อยืนยันตัวตนและมอบสิทธิ์การเขียนไฟล์ลงใน Google Drive / Google Sheets ของคุณ
              </p>
            </div>
          ) : (
            <div className="space-y-4 text-xs">
              
              {/* Step 2: Spreadsheet ID / Create */}
              <div>
                <label className="block text-slate-300 font-medium mb-1 flex items-center justify-between">
                  <span>ขั้นตอนที่ 2: Google Spreadsheet ID หรือ ลิงก์ URL:</span>
                  {spreadsheetUrl && (
                    <a
                      href={spreadsheetUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-emerald-400 hover:text-emerald-300 underline font-medium inline-flex items-center space-x-1"
                    >
                      <span>เปิด Google Sheets</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </label>
                
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={spreadsheetIdInput}
                    onChange={handleSpreadsheetIdInputChange}
                    placeholder="วางลิงก์ Google Sheet หรือกดสร้างไฟล์ใหม่"
                    className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-emerald-500 text-xs"
                  />

                  <button
                    onClick={handleCreateNewSheet}
                    disabled={isCreatingSheet}
                    className="inline-flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-3.5 py-2 rounded-xl transition-colors cursor-pointer shrink-0 disabled:opacity-50"
                  >
                    {isCreatingSheet ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <PlusCircle className="w-3.5 h-3.5" />
                    )}
                    <span>สร้างไฟล์ใหม่</span>
                  </button>
                </div>
                {cleanSpreadsheetId && (
                  <p className="mt-1 text-[11px] text-slate-400">
                    ID ที่ระบุ: <span className="font-mono text-emerald-400">{cleanSpreadsheetId}</span>
                  </p>
                )}
              </div>

              {/* Step 3: Action Toolbar for Syncing */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-700/50">
                
                {/* Auto Sync Toggle */}
                <label className="flex items-center space-x-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={autoSync}
                    onChange={handleAutoSyncToggle}
                    className="w-4 h-4 text-emerald-500 rounded border-slate-700 bg-slate-950 focus:ring-emerald-500 focus:ring-offset-slate-900 cursor-pointer"
                  />
                  <span className="text-slate-300 font-medium">ซิงค์อัตโนมัติเมื่อเพิ่ม/แก้ไขข้อมูล</span>
                </label>

                {/* Sync Now Button */}
                <button
                  onClick={handleManualSyncNow}
                  disabled={isSyncing || !cleanSpreadsheetId}
                  className="inline-flex items-center space-x-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2 rounded-xl transition-colors shadow-md cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                  <span>{isSyncing ? 'กำลังซิงค์ข้อมูล...' : 'ซิงค์ข้อมูลไป Google Sheets ตอนนี้'}</span>
                </button>

              </div>

              {lastSyncedAt && (
                <p className="text-[11px] text-emerald-400 font-mono text-right">
                  ✓ ซิงค์ล่าสุดเมื่อ: {lastSyncedAt}
                </p>
              )}

            </div>
          )}
        </div>

        {/* SECTION 2: Manual Export & Download Options */}
        <div className="border-t border-slate-800 pt-4">
          <h4 className="text-xs font-semibold text-slate-400 mb-3 uppercase tracking-wider">
            ทางเลือกการดาวน์โหลดแบบไฟล์และคัดลอก (Manual Options):
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
            <button
              onClick={handleCopyClipboard}
              className="flex items-center justify-center space-x-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold py-2.5 px-4 rounded-xl border border-slate-700 transition-colors cursor-pointer text-xs"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-400">คัดลอกเรียบร้อยแล้ว!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-slate-400" />
                  <span>คัดลอก CSV (สำหรับวางใน Google Sheets)</span>
                </>
              )}
            </button>

            <button
              onClick={handleDownloadExcel}
              className="flex items-center justify-center space-x-2 bg-slate-800 hover:bg-slate-700 text-emerald-300 font-semibold py-2.5 px-4 rounded-xl border border-emerald-500/30 transition-colors cursor-pointer text-xs"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              <span>ดาวน์โหลดไฟล์ Excel (.XLS)</span>
            </button>
          </div>

          {/* CSV Preview Accordion / Textarea */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1">
              ตัวอย่างโครงสร้างข้อมูล CSV:
            </label>
            <textarea
              readOnly
              rows={3}
              value={csvContent}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 font-mono text-[10px] text-emerald-400/90 focus:outline-none select-all"
            />
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-800 flex justify-between items-center text-xs text-slate-400">
          <span>Google Sheets API v4 (OAuth 2.0 Secure Sync)</span>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl transition-colors cursor-pointer"
          >
            ปิดหน้าต่าง
          </button>
        </div>

      </div>
    </div>
  );
};
