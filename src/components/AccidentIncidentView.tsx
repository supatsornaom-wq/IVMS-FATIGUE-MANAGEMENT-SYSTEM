import React, { useState, useRef } from 'react';
import { 
  Activity, 
  Plus, 
  Search, 
  CheckCircle2, 
  Clock, 
  Pencil, 
  Trash2, 
  FileSpreadsheet,
  Truck,
  MapPin,
  User,
  AlertOctagon,
  AlertTriangle,
  Droplets,
  Paperclip,
  FileText,
  Upload,
  Download,
  X
} from 'lucide-react';
import { AccidentRecord, InjurySeverity, StatusType } from '../types';
import { exportToStyledExcel } from '../utils/excelExporter';

interface AccidentIncidentViewProps {
  accidents: AccidentRecord[];
  onAddAccident: (newAccident: AccidentRecord) => void;
  onUpdateAccident: (updatedAccident: AccidentRecord) => void;
  onDeleteAccident: (id: string) => void;
}

export const AccidentIncidentView: React.FC<AccidentIncidentViewProps> = ({
  accidents,
  onAddAccident,
  onUpdateAccident,
  onDeleteAccident,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFleet, setSelectedFleet] = useState<string>('ทั้งหมด');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AccidentRecord | null>(null);
  const [deletingAccidentId, setDeletingAccidentId] = useState<string | null>(null);

  // Form State
  const [fleet, setFleet] = useState('สุราษฎร์ธานี');
  const [department, setDepartment] = useState('ฟลีทสุราษฎร์ธานี');
  const [contactGroup, setContactGroup] = useState('STO/COD-AVIA-SOUTH');
  const [driverName, setDriverName] = useState('');
  const [vehiclePlate, setVehiclePlate] = useState('');
  const [location, setLocation] = useState('');
  const [province, setProvince] = useState('สุราษฎร์ธานี');
  const [timeOfDay, setTimeOfDay] = useState('10:00');
  const [hotSpot, setHotSpot] = useState('');
  const [incidentType, setIncidentType] = useState('ความผิดคู่กรณี');
  const [severity, setSeverity] = useState<InjurySeverity>('NLTI');
  const [lostDays, setLostDays] = useState(0);
  const [damageCost, setDamageCost] = useState<number>(0);
  const [fuelLeakLiters, setFuelLeakLiters] = useState<number>(0);
  const [faultStatus, setFaultStatus] = useState('ฝ่ายถูก');
  const [transportStatus, setTransportStatus] = useState('ระหว่างการขนส่งขาไป (รถหนัก)');
  const [description, setDescription] = useState('');
  const [cause, setCause] = useState('');
  const [mainCause, setMainCause] = useState('');
  const [correctiveAction, setCorrectiveAction] = useState('');
  const [responsiblePerson, setResponsiblePerson] = useState('');
  const [status, setStatus] = useState<StatusType>('ดำเนินการเสร็จสิ้น');
  const [reportFileName, setReportFileName] = useState<string>('');
  const [reportFileData, setReportFileData] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const quickFileInputRef = useRef<HTMLInputElement>(null);
  const [quickAttachTargetId, setQuickAttachTargetId] = useState<string | null>(null);

  const fleetList = ['ทั้งหมด', 'สระบุรี', 'สุราษฎร์ธานี', 'สงขลา'];

  const filteredAccidents = accidents.filter(a => {
    const matchFleet = selectedFleet === 'ทั้งหมด' || (a.fleet || a.department).includes(selectedFleet);
    const searchLower = searchTerm.toLowerCase();
    const matchSearch = 
      a.description.toLowerCase().includes(searchLower) ||
      a.cause.toLowerCase().includes(searchLower) ||
      (a.department && a.department.toLowerCase().includes(searchLower)) ||
      (a.fleet && a.fleet.toLowerCase().includes(searchLower)) ||
      (a.driverName && a.driverName.toLowerCase().includes(searchLower)) ||
      (a.vehiclePlate && a.vehiclePlate.toLowerCase().includes(searchLower)) ||
      (a.province && a.province.toLowerCase().includes(searchLower)) ||
      (a.reportFileName && a.reportFileName.toLowerCase().includes(searchLower)) ||
      a.incidentType.toLowerCase().includes(searchLower);
    return matchFleet && matchSearch;
  });

  const totalDamageCost = accidents.reduce((sum, a) => sum + (a.damageCost || 0), 0);
  const totalFuelLeak = accidents.reduce((sum, a) => sum + (a.fuelLeakLiters || 0), 0);

  const handleOpenAdd = () => {
    setEditingItem(null);
    setFleet('สุราษฎร์ธานี');
    setDepartment('ฟลีทสุราษฎร์ธานี');
    setContactGroup('STO/COD-AVIA-SOUTH');
    setDriverName('');
    setVehiclePlate('');
    setLocation('');
    setProvince('สุราษฎร์ธานี');
    setTimeOfDay('10:00');
    setHotSpot('');
    setIncidentType('ความผิดคู่กรณี');
    setSeverity('NLTI');
    setLostDays(0);
    setDamageCost(0);
    setFuelLeakLiters(0);
    setFaultStatus('ฝ่ายถูก');
    setTransportStatus('ระหว่างการขนส่งขาไป (รถหนัก)');
    setDescription('');
    setCause('');
    setMainCause('');
    setCorrectiveAction('');
    setResponsiblePerson('เจ้าหน้าที่ความปลอดภัย');
    setStatus('ดำเนินการเสร็จสิ้น');
    setReportFileName('');
    setReportFileData('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: AccidentRecord) => {
    setEditingItem(item);
    setFleet(item.fleet || 'สุราษฎร์ธานี');
    setDepartment(item.department || `ฟลีท${item.fleet || 'สุราษฎร์ธานี'}`);
    setContactGroup(item.contactGroup || '');
    setDriverName(item.driverName || '');
    setVehiclePlate(item.vehiclePlate || '');
    setLocation(item.location);
    setProvince(item.province || '');
    setTimeOfDay(item.timeOfDay || '10:00');
    setHotSpot(item.hotSpot || '');
    setIncidentType(item.incidentType);
    setSeverity(item.severity);
    setLostDays(item.lostDays);
    setDamageCost(item.damageCost || 0);
    setFuelLeakLiters(item.fuelLeakLiters || 0);
    setFaultStatus(item.faultStatus || 'ฝ่ายถูก');
    setTransportStatus(item.transportStatus || 'ระหว่างการขนส่งขาไป (รถหนัก)');
    setDescription(item.description);
    setCause(item.cause);
    setMainCause(item.mainCause || item.cause);
    setCorrectiveAction(item.correctiveAction);
    setResponsiblePerson(item.responsiblePerson);
    setStatus(item.status);
    setReportFileName(item.reportFileName || '');
    setReportFileData(item.reportFileData || '');
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    setDeletingAccidentId(id);
  };

  const confirmDeleteAccident = () => {
    if (deletingAccidentId) {
      onDeleteAccident(deletingAccidentId);
      setDeletingAccidentId(null);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setReportFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setReportFileData(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const triggerQuickAttach = (item: AccidentRecord) => {
    setQuickAttachTargetId(item.id);
    if (quickFileInputRef.current) {
      quickFileInputRef.current.value = '';
      quickFileInputRef.current.click();
    }
  };

  const handleQuickFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !quickAttachTargetId) return;

    const targetRecord = accidents.find(a => a.id === quickAttachTargetId);
    if (!targetRecord) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const fileDataStr = (event.target?.result as string) || '';
      const updatedRecord: AccidentRecord = {
        ...targetRecord,
        reportFileName: file.name,
        reportFileData: fileDataStr,
      };
      onUpdateAccident(updatedRecord);
      setQuickAttachTargetId(null);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!location || !description) {
      alert('กรุณากรอกสถานที่และรายละเอียดอุบัติเหตุ');
      return;
    }

    if (editingItem) {
      const updatedRecord: AccidentRecord = {
        ...editingItem,
        fleet,
        department: `ฟลีท${fleet}`,
        contactGroup,
        driverName,
        vehiclePlate,
        location,
        province,
        timeOfDay,
        hotSpot,
        incidentType,
        severity,
        lostDays: severity === 'LTI' ? (lostDays || 1) : 0,
        damageCost: Number(damageCost) || 0,
        fuelLeakLiters: Number(fuelLeakLiters) || 0,
        faultStatus,
        transportStatus,
        description,
        cause: cause || mainCause,
        mainCause,
        correctiveAction: correctiveAction || 'ดำเนินการตามมาตรการป้องกัน CAPA',
        responsiblePerson: responsiblePerson || `เจ้าหน้าที่ความปลอดภัย ฟลีท${fleet}`,
        status,
        reportFileName: reportFileName || undefined,
        reportFileData: reportFileData || undefined,
      };
      onUpdateAccident(updatedRecord);
    } else {
      const today = new Date();
      const dateStr = today.toISOString().split('T')[0];
      const monthStr = dateStr.slice(0, 7);

      const newRecord: AccidentRecord = {
        id: `ACC-${today.getFullYear()}-${String(accidents.length + 1).padStart(3, '0')}`,
        date: dateStr,
        month: monthStr,
        fleet,
        department: `ฟลีท${fleet}`,
        contactGroup,
        driverName,
        vehiclePlate,
        location,
        province,
        timeOfDay,
        hotSpot,
        incidentType,
        severity,
        lostDays: severity === 'LTI' ? (lostDays || 1) : 0,
        damageCost: Number(damageCost) || 0,
        fuelLeakLiters: Number(fuelLeakLiters) || 0,
        faultStatus,
        transportStatus,
        description,
        cause: cause || mainCause,
        mainCause,
        correctiveAction: correctiveAction || 'ดำเนินการตามมาตรการป้องกัน CAPA',
        responsiblePerson: responsiblePerson || `เจ้าหน้าที่ความปลอดภัย ฟลีท${fleet}`,
        status,
        reportFileName: reportFileName || undefined,
        reportFileData: reportFileData || undefined,
      };

      onAddAccident(newRecord);
    }

    setIsModalOpen(false);
  };

  const handleExportExcel = () => {
    const headers = [
      'รหัส',
      'วันที่เกิดเหตุ',
      'ฟลีท (Fleet)',
      'พนักงานขับรถ',
      'ทะเบียนรถ',
      'สถานที่เกิดเหตุ',
      'จังหวัด',
      'เวลาที่เกิดเหตุ',
      'ประเภทอุบัติเหตุ',
      'ผลตัดสินความรับผิด',
      'ระดับความรุนแรง',
      'มูลค่าเสียหาย (บาท)',
      'น้ำมันรั่ว (ลิตร)',
      'รายละเอียดเหตุการณ์',
      'สาเหตุหลัก',
      'มาตรการแก้ไขและป้องกัน',
      'ผู้รับผิดชอบ',
      'สถานะ',
    ];

    const rows = filteredAccidents.map((a) => {
      let badgeStyle: 'danger' | 'warning' | 'success' = 'warning';
      if (a.severity === 'LTI') badgeStyle = 'danger';
      else if (a.severity === 'NLTI') badgeStyle = 'warning';

      return [
        { text: a.id, align: 'center' as const, isBold: true },
        { text: a.date, align: 'center' as const },
        a.fleet || a.department,
        a.driverName || '-',
        a.vehiclePlate || '-',
        a.location,
        a.province || '-',
        a.timeOfDay || '-',
        a.incidentType,
        a.faultStatus || '-',
        { text: a.severity, badgeStyle, align: 'center' as const },
        { text: (a.damageCost || 0).toLocaleString(), align: 'right' as const },
        { text: (a.fuelLeakLiters || 0).toLocaleString(), align: 'right' as const },
        a.description,
        a.cause || a.mainCause || '-',
        a.correctiveAction,
        a.responsiblePerson,
        { text: a.status, align: 'center' as const },
      ];
    });

    const totalLTI = accidents.filter(a => a.severity === 'LTI').length;
    const totalNLTI = accidents.filter(a => a.severity === 'NLTI').length;

    exportToStyledExcel(
      `Fleet_Accident_Report_${new Date().toISOString().split('T')[0]}`,
      'รายงานการเกิดอุบัติเหตุฟลีทขนส่ง (Fleet Transport Accident & Incident Report)',
      [
        {
          title: 'รายการบันทึกอุบัติเหตุการขนส่งแยกรวมตามฟลีท',
          headers,
          rows,
        },
      ],
      [
        { label: 'อุบัติเหตุรวมทั้งหมด', value: accidents.length },
        { label: 'ถึงขั้นหยุดงาน (LTI)', value: totalLTI },
        { label: 'ไม่หยุดงาน (NLTI)', value: totalNLTI },
        { label: 'น้ำมันรั่วไหลรวม', value: `${totalFuelLeak.toLocaleString()} ลิตร` },
        { label: 'มูลค่าเสียหายรวม', value: `${totalDamageCost.toLocaleString()} บาท` },
      ]
    );
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center">
            <Activity className="w-5 h-5 text-rose-600 mr-2" />
            3. Fleet Accident & Incident (ทะเบียนบันทึกอุบัติเหตุขนส่งแยกตามฟลีท)
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            บันทึกอุบัติเหตุขนส่งสินค้าวัตถุอันตราย แยกรายฟลีท (สระบุรี, สุราษฎร์ธานี, สงขลา) พนักงานขับรถ ทะเบียนรถ ผลการตัดสินความรับผิด และปริมาณน้ำมันรั่วไหล
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {totalFuelLeak > 0 && (
            <div className="bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5">
              <Droplets className="w-3.5 h-3.5 text-amber-600" />
              <span className="text-slate-700">น้ำมันรั่วไหลรวม: </span>
              <span className="font-bold text-amber-700">{totalFuelLeak.toLocaleString()} ลิตร</span>
            </div>
          )}

          <div className="bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-lg text-xs">
            <span className="text-slate-600">เสียหายรวม: </span>
            <span className="font-bold text-rose-600 ml-1">{totalDamageCost.toLocaleString()} บาท</span>
          </div>

          <button
            onClick={handleExportExcel}
            className="inline-flex items-center space-x-1.5 bg-slate-100 hover:bg-slate-200 text-emerald-800 border border-emerald-300 text-xs font-semibold px-3 py-2 rounded-lg transition-colors cursor-pointer"
            title="ส่งออกรายงานอุบัติเหตุเป็นไฟล์ Excel"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>ส่งออก Excel</span>
          </button>

          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center space-x-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>บันทึกอุบัติเหตุใหม่</span>
          </button>
        </div>
      </div>

      {/* Fleet Filter Tabs */}
      <div className="flex items-center justify-between gap-3 overflow-x-auto pb-1 border-b border-slate-200">
        <div className="flex items-center space-x-2">
          <Truck className="w-4 h-4 text-sky-600 shrink-0 ml-1" />
          <span className="text-xs font-semibold text-slate-700 mr-2 shrink-0">เลือกฟลีท:</span>
          <div className="flex space-x-1">
            {fleetList.map((f) => {
              const count = f === 'ทั้งหมด' 
                ? accidents.length 
                : accidents.filter(a => (a.fleet || a.department).includes(f)).length;
              return (
                <button
                  key={f}
                  onClick={() => setSelectedFleet(f)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer flex items-center space-x-1.5 ${
                    selectedFleet === f
                      ? 'bg-sky-600 text-white font-bold shadow-md'
                      : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  <span>{f === 'ทั้งหมด' ? 'ทุกฟลีท' : `ฟลีท${f}`}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                    selectedFleet === f ? 'bg-white/20 text-white' : 'bg-slate-100 text-sky-700'
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative w-64 shrink-0">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="ค้นหา พขร., ทะเบียน, จังหวัด..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-sky-500"
          />
        </div>
      </div>

      {/* Accident Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="p-3 border-b border-slate-200 flex justify-between items-center text-xs text-slate-500">
          <span>แสดงรายการอุบัติเหตุ ({filteredAccidents.length} รายการ)</span>
          <span className="text-[11px] text-slate-500">ข้อมูลเชื่อมโยง Google Sheets และ Excel</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left text-slate-700">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3 px-3">วันที่ / รหัส</th>
                <th className="py-3 px-3">ฟลีท / พขร. / ทะเบียน</th>
                <th className="py-3 px-3">สถานที่ / จังหวัด</th>
                <th className="py-3 px-3 text-center">ความรับผิด</th>
                <th className="py-3 px-3 text-center">ระดับความรุนแรง</th>
                <th className="py-3 px-3 text-right">เสียหาย / น้ำมันรั่ว</th>
                <th className="py-3 px-4">รายละเอียด & สาเหตุ (Root Cause)</th>
                <th className="py-3 px-4">มาตรการแก้ไขป้องกัน (CAPA)</th>
                <th className="py-3 px-3 text-center">รายงานสอบสวน</th>
                <th className="py-3 px-3 text-center">สถานะ</th>
                <th className="py-3 px-3 text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredAccidents.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-3 font-mono font-medium text-slate-900 whitespace-nowrap">
                    <div className="text-slate-800">{item.date}</div>
                    <div className="text-[10px] text-slate-500">{item.id}</div>
                    {item.timeOfDay && (
                      <div className="text-[10px] text-sky-700 font-mono">⏰ {item.timeOfDay} น.</div>
                    )}
                  </td>

                  <td className="py-3 px-3 text-slate-800">
                    <div className="font-bold text-sky-800 flex items-center gap-1">
                      <Truck className="w-3 h-3 text-sky-600 shrink-0" />
                      <span>ฟลีท{item.fleet || item.department.replace('ฟลีท', '')}</span>
                    </div>
                    {item.driverName && (
                      <div className="text-[11px] text-slate-700 font-medium mt-0.5 flex items-center gap-1">
                        <User className="w-3 h-3 text-slate-500 shrink-0" />
                        <span>{item.driverName}</span>
                      </div>
                    )}
                    {item.vehiclePlate && (
                      <div className="text-[10px] font-mono text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 inline-block mt-1">
                        {item.vehiclePlate}
                      </div>
                    )}
                  </td>

                  <td className="py-3 px-3 text-slate-700 max-w-[150px]">
                    <div className="font-medium text-slate-900 flex items-start gap-1">
                      <MapPin className="w-3 h-3 text-rose-500 shrink-0 mt-0.5" />
                      <span>{item.location}</span>
                    </div>
                    {item.province && (
                      <div className="text-[10px] text-slate-500 ml-4 font-semibold">
                        จ.{item.province}
                      </div>
                    )}
                  </td>

                  <td className="py-3 px-3 text-center whitespace-nowrap">
                    {item.faultStatus === 'ฝ่ายถูก' ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                        ฝ่ายถูก (คู่กรณีผิด)
                      </span>
                    ) : item.faultStatus === 'ฝ่ายผิด' ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-300">
                        ฝ่ายผิด
                      </span>
                    ) : item.faultStatus === 'ประมาทร่วม' ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                        ประมาทร่วม
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-400">-</span>
                    )}
                  </td>

                  <td className="py-3 px-3 text-center whitespace-nowrap">
                    {item.severity === 'LTI' ? (
                      <div>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-300">
                          LTI (หยุดงาน)
                        </span>
                        <div className="text-[10px] text-rose-700 font-bold mt-1">
                          หยุด {item.lostDays} วัน
                        </div>
                      </div>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                        NLTI (ไม่หยุดงาน)
                      </span>
                    )}
                  </td>

                  <td className="py-3 px-3 text-right whitespace-nowrap">
                    <div className="font-bold text-amber-800">
                      {item.damageCost && item.damageCost > 0 ? `${item.damageCost.toLocaleString()} ฿` : '-'}
                    </div>
                    {item.fuelLeakLiters && item.fuelLeakLiters > 0 ? (
                      <div className="text-[10px] text-rose-700 font-bold mt-0.5 flex items-center justify-end gap-1">
                        <Droplets className="w-3 h-3 text-rose-600" />
                        <span>รั่ว {item.fuelLeakLiters.toLocaleString()} ลิตร</span>
                      </div>
                    ) : null}
                  </td>

                  <td className="py-3 px-4 text-slate-700 max-w-xs">
                    <p className="font-medium text-slate-900">{item.description}</p>
                    <p className="text-[11px] text-slate-500 mt-1 italic">
                      สาเหตุ: {item.cause || item.mainCause}
                    </p>
                  </td>

                  <td className="py-3 px-4 text-slate-700 max-w-xs">
                    <p>{item.correctiveAction}</p>
                    <span className="text-[10px] text-slate-500 block mt-1">
                      ผู้รับผิดชอบ: {item.responsiblePerson}
                    </span>
                  </td>

                  <td className="py-3 px-3 text-center whitespace-nowrap">
                    {item.reportFileName ? (
                      <div className="flex items-center justify-center space-x-1">
                        <a
                          href={item.reportFileData || '#'}
                          download={item.reportFileName}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center space-x-1 bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-300 px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors"
                          title={`ดาวน์โหลด/ดูไฟล์ ${item.reportFileName}`}
                        >
                          <FileText className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                          <span className="truncate max-w-[100px]">{item.reportFileName}</span>
                          <Download className="w-3 h-3 text-sky-600 ml-0.5 shrink-0" />
                        </a>
                        <button
                          onClick={() => {
                            onUpdateAccident({ ...item, reportFileName: undefined, reportFileData: undefined });
                          }}
                          title="ยกเลิกไฟล์แนบ"
                          className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => triggerQuickAttach(item)}
                        className="inline-flex items-center space-x-1 text-slate-700 hover:text-sky-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer"
                        title="แนบไฟล์รายงานสอบสวนสำหรับรายการนี้"
                      >
                        <Paperclip className="w-3.5 h-3.5 text-sky-600" />
                        <span>แนบไฟล์รายงาน</span>
                      </button>
                    )}
                  </td>

                  <td className="py-3 px-3 text-center whitespace-nowrap">
                    {item.status === 'ดำเนินการเสร็จสิ้น' ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-100 text-emerald-800 border border-emerald-300">
                        <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-600" />
                        เสร็จสิ้น
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-100 text-amber-800 border border-amber-300">
                        <Clock className="w-3 h-3 mr-1 text-amber-600" />
                        กำลังดำเนินการ
                      </span>
                    )}
                  </td>

                  <td className="py-3 px-3 text-center whitespace-nowrap">
                    <div className="flex items-center justify-center space-x-1">
                      <button
                        onClick={() => handleOpenEdit(item)}
                        title="แก้ไขรายการ"
                        className="p-1.5 bg-slate-100 hover:bg-slate-200 text-amber-700 hover:text-amber-800 rounded-lg transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        title="ลบรายการ"
                        className="p-1.5 bg-slate-100 hover:bg-slate-200 text-rose-600 hover:text-rose-700 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Hidden input for quick table attachment */}
      <input
        type="file"
        ref={quickFileInputRef}
        onChange={handleQuickFileChange}
        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
        className="hidden"
      />

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full p-6 shadow-2xl text-slate-800 my-8">
            <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
              <Activity className="w-5 h-5 text-rose-600 mr-2" />
              {editingItem ? 'แก้ไขบันทึกอุบัติเหตุขนส่ง' : 'บันทึกอุบัติเหตุขนส่งใหม่'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              
              {/* Fleet & Driver info */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">ฟลีท (Fleet) *</label>
                  <select
                    value={fleet}
                    onChange={(e) => setFleet(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 font-semibold"
                  >
                    <option value="สุราษฎร์ธานี">ฟลีทสุราษฎร์ธานี</option>
                    <option value="สระบุรี">ฟลีทสระบุรี</option>
                    <option value="สงขลา">ฟลีทสงขลา</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">ชื่อพนักงานขับรถ (พขร.)</label>
                  <input
                    type="text"
                    placeholder="เช่น นายอถัพล โพธิ์สุวรรณ"
                    value={driverName}
                    onChange={(e) => setDriverName(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">ทะเบียนรถ (หัว/หาง)</label>
                  <input
                    type="text"
                    placeholder="เช่น นศ.70-5406/นศ.70-3762"
                    value={vehiclePlate}
                    onChange={(e) => setVehiclePlate(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 font-mono"
                  />
                </div>
              </div>

              {/* Location & Province & Time */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">สถานที่เกิดเหตุ *</label>
                  <input
                    type="text"
                    required
                    placeholder="เช่น เคียนซา / เคียนซา"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">จังหวัด *</label>
                  <input
                    type="text"
                    required
                    placeholder="เช่น สุราษฎร์ธานี"
                    value={province}
                    onChange={(e) => setProvince(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">เวลาที่เกิดเหตุ</label>
                  <input
                    type="text"
                    placeholder="เช่น 07:39"
                    value={timeOfDay}
                    onChange={(e) => setTimeOfDay(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500 font-mono"
                  />
                </div>
              </div>

              {/* Incident type, Fault status & Severity */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">ประเภทอุบัติเหตุ</label>
                  <input
                    type="text"
                    placeholder="เช่น ความผิดคู่กรณี / เฉี่ยวชน / พลิกคว่ำ"
                    value={incidentType}
                    onChange={(e) => setIncidentType(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">ผลตัดสินความรับผิด</label>
                  <select
                    value={faultStatus}
                    onChange={(e) => setFaultStatus(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500"
                  >
                    <option value="ฝ่ายถูก">ฝ่ายถูก (คู่กรณีเป็นฝ่ายผิด)</option>
                    <option value="ฝ่ายผิด">ฝ่ายผิด (พขร. ศิรินคร เป็นฝ่ายผิด)</option>
                    <option value="ประมาทร่วม">ประมาทร่วม</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">ระดับความรุนแรง</label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value as InjurySeverity)}
                    className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500"
                  >
                    <option value="NLTI">ไม่หยุดงาน (NLTI)</option>
                    <option value="LTI">ถึงขั้นหยุดงาน (LTI)</option>
                  </select>
                </div>
              </div>

              {/* Losses */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {severity === 'LTI' && (
                  <div>
                    <label className="block text-rose-700 font-medium mb-1">วันหยุดงาน (Days)</label>
                    <input
                      type="number"
                      min={1}
                      value={lostDays}
                      onChange={(e) => setLostDays(Number(e.target.value))}
                      className="w-full bg-white border border-rose-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-rose-500"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-amber-700 font-medium mb-1">มูลค่าเสียหาย (บาท)</label>
                  <input
                    type="number"
                    min={0}
                    value={damageCost}
                    onChange={(e) => setDamageCost(Number(e.target.value))}
                    className="w-full bg-white border border-amber-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-amber-700 font-medium mb-1">น้ำมันรั่วไหล (ลิตร)</label>
                  <input
                    type="number"
                    min={0}
                    value={fuelLeakLiters}
                    onChange={(e) => setFuelLeakLiters(Number(e.target.value))}
                    className="w-full bg-white border border-amber-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">รายละเอียดอุบัติเหตุ *</label>
                <textarea
                  required
                  rows={2}
                  placeholder="รายละเอียดเหตุการณ์ที่เกิดขึ้น..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">สาเหตุหลัก (Root Cause)</label>
                <input
                  type="text"
                  placeholder="เช่น ขับรถไม่มีสมาธิ / ประเมินระยะเบรกผิดพลาด / คู่กรณีเลี้ยวตัดหน้า"
                  value={cause}
                  onChange={(e) => setCause(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">มาตรการแก้ไขและป้องกัน (CAPA)</label>
                <textarea
                  rows={2}
                  placeholder="มาตรการแก้ไขเฉพาะหน้าและการป้องกันไม่ให้เกิดซ้ำ..."
                  value={correctiveAction}
                  onChange={(e) => setCorrectiveAction(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">ผู้รับผิดชอบ</label>
                  <input
                    type="text"
                    placeholder="เจ้าหน้าที่ความปลอดภัย ฟลีท..."
                    value={responsiblePerson}
                    onChange={(e) => setResponsiblePerson(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">สถานะ</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as StatusType)}
                    className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-sky-500"
                  >
                    <option value="ดำเนินการเสร็จสิ้น">ดำเนินการเสร็จสิ้น</option>
                    <option value="กำลังดำเนินการ">กำลังดำเนินการ</option>
                  </select>
                </div>
              </div>

              {/* Investigation Report Upload Section */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2 mt-2">
                <div className="flex items-center justify-between">
                  <label className="block text-slate-900 font-bold flex items-center gap-1.5 text-xs">
                    <Paperclip className="w-4 h-4 text-sky-600" />
                    <span>แนบไฟล์รายงานการสอบสวนอุบัติเหตุ (Investigation Report)</span>
                  </label>
                  {reportFileName && (
                    <span className="text-[10px] text-emerald-800 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded font-mono font-semibold">
                      ✓ แนบไฟล์เรียบร้อย
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-600">
                  แนบไฟล์เอกสารรายงานผลสอบสวนหาสาเหตุอุบัติเหตุ (รองรับ PDF, Word, รูปภาพ)
                </p>

                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  className="hidden"
                />

                {reportFileName ? (
                  <div className="flex items-center justify-between bg-white border border-sky-300 rounded-xl p-2.5 text-xs">
                    <div className="flex items-center space-x-2 truncate mr-2">
                      <FileText className="w-4 h-4 text-sky-600 shrink-0" />
                      <span className="text-slate-900 font-medium truncate">{reportFileName}</span>
                    </div>
                    <div className="flex items-center space-x-2 shrink-0">
                      {reportFileData && (
                        <a
                          href={reportFileData}
                          download={reportFileName}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center space-x-1 px-2.5 py-1 bg-sky-100 hover:bg-sky-200 text-sky-900 border border-sky-300 rounded-lg text-xs font-semibold transition-colors"
                        >
                          <Download className="w-3.5 h-3.5 text-sky-700" />
                          <span>เปิดดู/ดาวน์โหลด</span>
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setReportFileName('');
                          setReportFileData('');
                          if (fileInputRef.current) fileInputRef.current.value = '';
                        }}
                        className="p-1.5 bg-slate-100 hover:bg-rose-100 text-rose-600 rounded-lg transition-colors cursor-pointer"
                        title="ลบไฟล์แนบ"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full border-2 border-dashed border-slate-300 hover:border-sky-500 bg-white hover:bg-slate-50 rounded-xl p-3 text-slate-700 text-xs font-medium transition-all flex items-center justify-center space-x-2 cursor-pointer"
                  >
                    <Upload className="w-4 h-4 text-sky-600" />
                    <span>คลิกเลือกไฟล์รายงานสอบสวนอุบัติเหตุ (PDF / Word / Image)</span>
                  </button>
                )}
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl transition-colors cursor-pointer font-semibold shadow-md"
                >
                  {editingItem ? 'บันทึกการแก้ไข' : 'บันทึกอุบัติเหตุ'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingAccidentId && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-sm w-full p-5 shadow-2xl space-y-4 text-slate-800">
            <div className="flex items-center space-x-3 text-rose-600">
              <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-lg">
                <AlertTriangle className="w-6 h-6 text-rose-600" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">ยืนยันการลบข้อมูล</h3>
                <p className="text-xs text-slate-500 mt-0.5">ต้องการลบบันทึกอุบัติเหตุนี้ใช่หรือไม่?</p>
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletingAccidentId(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold cursor-pointer transition-colors"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={confirmDeleteAccident}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-semibold cursor-pointer transition-colors shadow-md flex items-center space-x-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>ลบข้อมูล</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
