import React, { useState } from 'react';
import { 
  FileCheck2, 
  Plus, 
  Search, 
  CheckCircle2, 
  Clock, 
  ShieldAlert,
  Flame,
  Building,
  Calendar,
  UserCheck,
  Pencil,
  Trash2,
  FileSpreadsheet
} from 'lucide-react';
import { WorkPermit, WorkPermitType } from '../types';
import { exportToStyledExcel } from '../utils/excelExporter';

interface WorkPermitViewProps {
  workPermits: WorkPermit[];
  onAddPermit: (newPermit: WorkPermit) => void;
  onUpdatePermit?: (updatedPermit: WorkPermit) => void;
  onDeletePermit?: (id: string) => void;
  onUpdateStatus: (id: string, status: any) => void;
}

export const WorkPermitView: React.FC<WorkPermitViewProps> = ({
  workPermits,
  onAddPermit,
  onUpdatePermit,
  onDeletePermit,
  onUpdateStatus,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<WorkPermit | null>(null);

  // Form State
  const [permitType, setPermitType] = useState<WorkPermitType>('งานที่เกิดความร้อนหรือประกายไฟ (Hot Work)');
  const [location, setLocation] = useState('');
  const [department, setDepartment] = useState('ผู้รับเหมาภายนอก');
  const [applicant, setApplicant] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [approver, setApprover] = useState('จป.วิชาชีพ');
  const [status, setStatus] = useState<'อนุมัติ/กำลังทำงาน' | 'รออนุมัติ' | 'ปิดใบงานสำเร็จ'>('อนุมัติ/กำลังทำงาน');

  const filteredPermits = workPermits.filter(p =>
    p.permitNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.permitType.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.contractorOrApplicant.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenAdd = () => {
    setEditingItem(null);
    setPermitType('งานที่เกิดความร้อนหรือประกายไฟ (Hot Work)');
    setLocation('');
    setDepartment('ผู้รับเหมาภายนอก');
    setApplicant('');
    setStartDate('');
    setEndDate('');
    setApprover('จป.วิชาชีพ');
    setStatus('อนุมัติ/กำลังทำงาน');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: WorkPermit) => {
    setEditingItem(item);
    setPermitType(item.permitType);
    setLocation(item.location);
    setDepartment(item.department);
    setApplicant(item.contractorOrApplicant);
    setStartDate(item.startDate);
    setEndDate(item.endDate);
    setApprover(item.approver);
    setStatus(item.status);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (onDeletePermit) {
      onDeletePermit(id);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!location || !applicant) {
      alert('กรุณากรอกสถานที่ทำงาน และชื่อผู้ขออนุญาต/ปฏิบัติงาน');
      return;
    }

    if (editingItem && onUpdatePermit) {
      const updatedRecord: WorkPermit = {
        ...editingItem,
        permitType,
        location,
        department,
        contractorOrApplicant: applicant,
        startDate: startDate || editingItem.startDate,
        endDate: endDate || editingItem.endDate,
        status,
        approver,
      };
      onUpdatePermit(updatedRecord);
    } else {
      const today = new Date();
      const dateStr = today.toISOString().split('T')[0];

      const newPermitRecord: WorkPermit = {
        id: `WP-${today.getFullYear()}-${String(workPermits.length + 1).padStart(3, '0')}`,
        permitNo: `PTW-${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}-${String(workPermits.length + 1).padStart(3, '0')}`,
        permitType,
        location,
        department,
        contractorOrApplicant: applicant,
        startDate: startDate || `${dateStr} 08:30`,
        endDate: endDate || `${dateStr} 17:00`,
        status: 'อนุมัติ/กำลังทำงาน',
        approver,
      };

      onAddPermit(newPermitRecord);
    }

    setIsModalOpen(false);
  };

  const handleExportExcel = () => {
    const headers = [
      'เลขที่ใบอนุญาต',
      'ประเภทงานเสี่ยง',
      'สถานที่ปฏิบัติงาน',
      'หน่วยงาน/สังกัด',
      'ผู้ขออนุญาต/บริษัท',
      'วันที่เริ่มงาน',
      'วันที่สิ้นสุด',
      'สถานะใบอนุญาต',
      'ผู้อนุมัติ',
    ];

    const rows = filteredPermits.map((p) => {
      let badgeStyle: 'success' | 'warning' | 'neutral' = 'success';
      if (p.status === 'รออนุมัติ') badgeStyle = 'warning';
      else if (p.status === 'ปิดใบงานสำเร็จ') badgeStyle = 'neutral';

      return [
        { text: p.permitNo, align: 'center' as const, isBold: true },
        { text: p.permitType, isBold: true },
        p.location,
        p.department,
        p.contractorOrApplicant,
        { text: p.startDate, align: 'center' as const },
        { text: p.endDate, align: 'center' as const },
        { text: p.status, badgeStyle, align: 'center' as const },
        p.approver,
      ];
    });

    const activeCount = workPermits.filter(p => p.status === 'อนุมัติ/กำลังทำงาน').length;
    const pendingCount = workPermits.filter(p => p.status === 'รออนุมัติ').length;

    exportToStyledExcel(
      `SHE_Work_Permit_Report_${new Date().toISOString().split('T')[0]}`,
      'รายงานใบอนุญาตทำงานเสี่ยงภัย (E-Work Permit Report)',
      [
        {
          title: 'รายการใบอนุญาตทำงานเสี่ยงสูง (High Hazard Work Permits)',
          headers,
          rows,
        },
      ],
      [
        { label: 'ใบอนุญาตทั้งหมด', value: workPermits.length },
        { label: 'กำลังทำงาน (Active)', value: activeCount },
        { label: 'รออนุมัติ (Pending)', value: pendingCount },
      ]
    );
  };

  const getStatusBadge = (st: string) => {
    switch (st) {
      case 'อนุมัติ/กำลังทำงาน':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            อนุมัติ/กำลังทำงาน
          </span>
        );
      case 'รออนุมัติ':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
            <Clock className="w-3 h-3 mr-1" />
            รออนุมัติ
          </span>
        );
      case 'ปิดใบงานสำเร็จ':
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
            ปิดใบงานแล้ว
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center">
            <FileCheck2 className="w-5 h-5 text-emerald-400 mr-2" />
            4. Work Permit System (ระบบขออนุญาตทำงานเสี่ยงภัย E-Permit)
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            อนุมัติและควบคุมงานเสี่ยงสูง (Hot Work, Height, Confined Space, Electrical, Chemical)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
          <button
            onClick={handleExportExcel}
            className="inline-flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-500/30 text-xs font-semibold px-3 py-2 rounded-lg transition-colors cursor-pointer"
            title="ส่งออกรายงานใบอนุญาตทำงานเสี่ยงภัยเป็นไฟล์ Excel"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <span>ส่งออก Excel</span>
          </button>

          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>ออกใบ Work Permit ใหม่</span>
          </button>
        </div>
      </div>

      {/* Permits Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
        <div className="p-4 border-b border-slate-800 flex justify-between items-center">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="ค้นหาเลขที่ใบงาน, ประเภทงาน หรือผู้ปฏิบัติ..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-9 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
          <span className="text-xs text-slate-400">ทั้งหมด {filteredPermits.length} ใบงาน</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left text-slate-300">
            <thead className="bg-slate-800/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-700">
              <tr>
                <th className="py-3 px-4">เลขที่ใบงาน / ประเภท</th>
                <th className="py-3 px-3">สถานที่ปฏิบัติงาน</th>
                <th className="py-3 px-3">แผนก / ผู้รับเหมา</th>
                <th className="py-3 px-3">ผู้ขออนุญาต / ปฏิบัติงาน</th>
                <th className="py-3 px-3">เวลาเริ่มต้น - สิ้นสุด</th>
                <th className="py-3 px-3 text-center">สถานะ</th>
                <th className="py-3 px-3 text-center">การจัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredPermits.map((item) => (
                <tr key={item.id} className="hover:bg-slate-800/50 transition-colors">
                  <td className="py-3 px-4 font-mono font-medium text-white">
                    <span className="text-emerald-400 font-bold block">{item.permitNo}</span>
                    <span className="text-[10px] text-slate-300 font-sans font-medium">{item.permitType}</span>
                  </td>

                  <td className="py-3 px-3 text-slate-200 font-medium">
                    {item.location}
                  </td>

                  <td className="py-3 px-3 text-slate-300">
                    {item.department}
                  </td>

                  <td className="py-3 px-3 text-slate-200">
                    <div className="font-medium">{item.contractorOrApplicant}</div>
                    <div className="text-[10px] text-slate-400">ผู้อนุมัติ: {item.approver}</div>
                  </td>

                  <td className="py-3 px-3 text-slate-300 font-mono text-[11px]">
                    <div>เริ่ม: {item.startDate}</div>
                    <div className="text-slate-400">จบ: {item.endDate}</div>
                  </td>

                  <td className="py-3 px-3 text-center">
                    {getStatusBadge(item.status)}
                  </td>

                  <td className="py-3 px-3 text-center">
                    <div className="flex items-center justify-center space-x-1.5">
                      {item.status === 'อนุมัติ/กำลังทำงาน' && (
                        <button
                          onClick={() => onUpdateStatus(item.id, 'ปิดใบงานสำเร็จ')}
                          className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] rounded border border-slate-700 cursor-pointer"
                        >
                          ปิดใบงาน
                        </button>
                      )}
                      {item.status === 'รออนุมัติ' && (
                        <button
                          onClick={() => onUpdateStatus(item.id, 'อนุมัติ/กำลังทำงาน')}
                          className="px-2 py-1 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] rounded cursor-pointer font-bold"
                        >
                          อนุมัติ
                        </button>
                      )}
                      <button
                        onClick={() => handleOpenEdit(item)}
                        title="แก้ไขใบอนุญาต"
                        className="p-1.5 bg-slate-800 hover:bg-slate-700 text-amber-400 hover:text-amber-300 rounded-lg transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        title="ลบใบอนุญาต"
                        className="p-1.5 bg-slate-800 hover:bg-slate-700 text-rose-400 hover:text-rose-300 rounded-lg transition-colors cursor-pointer"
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

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-xl max-w-lg w-full p-6 shadow-xl text-slate-200">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center">
              <FileCheck2 className="w-5 h-5 text-emerald-400 mr-2" />
              {editingItem ? 'แก้ไขใบอนุญาตทำงานเสี่ยงภัย' : 'ออกใบอนุญาตทำงานเสี่ยงภัย (E-Work Permit)'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">ประเภทงานความเสี่ยงสูง *</label>
                <select
                  value={permitType}
                  onChange={(e) => setPermitType(e.target.value as WorkPermitType)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="งานที่เกิดความร้อนหรือประกายไฟ (Hot Work)">งานที่เกิดความร้อนหรือประกายไฟ (Hot Work)</option>
                  <option value="งานในที่อับอากาศ (Confined Space)">งานในที่อับอากาศ (Confined Space)</option>
                  <option value="งานบนที่สูง (Working at Height)">งานบนที่สูง (Working at Height)</option>
                  <option value="งานเกี่ยวกับไฟฟ้าแรงสูง (Electrical Work)">งานเกี่ยวกับไฟฟ้าแรงสูง (Electrical Work)</option>
                  <option value="งานเกี่ยวกับสารเคมีอันตราย (Chemical Work)">งานเกี่ยวกับสารเคมีอันตราย (Chemical Work)</option>
                  <option value="งานขุดเจาะหรือรื้อถอน (Excavation/Demolition)">งานขุดเจาะหรือรื้อถอน (Excavation/Demolition)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">สถานที่ปฏิบัติงานละเอียด *</label>
                <input
                  type="text"
                  required
                  placeholder="เช่น ถังเก็บ T-101 อาคาร B"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">สังกัด / ชื่อผู้รับเหมา</label>
                  <input
                    type="text"
                    placeholder="เช่น บจก. ปลอดภัยการช่าง"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">ชื่อผู้ขออนุญาต / หัวหน้างาน *</label>
                  <input
                    type="text"
                    required
                    placeholder="เช่น นายวิสิทธิ์ ช่างเชื่อม"
                    value={applicant}
                    onChange={(e) => setApplicant(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">วัน-เวลาเริ่มงาน</label>
                  <input
                    type="text"
                    placeholder="2026-07-22 08:30"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">วัน-เวลาสิ้นสุดงาน</label>
                  <input
                    type="text"
                    placeholder="2026-07-22 17:00"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">ผู้อนุมัติอนุญาต (Safety Approver)</label>
                  <input
                    type="text"
                    value={approver}
                    onChange={(e) => setApprover(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">สถานะใบอนุญาต</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="อนุมัติ/กำลังทำงาน">อนุมัติ/กำลังทำงาน</option>
                    <option value="รออนุมัติ">รออนุมัติ</option>
                    <option value="ปิดใบงานสำเร็จ">ปิดใบงานสำเร็จ</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors cursor-pointer font-semibold"
                >
                  {editingItem ? 'บันทึกการแก้ไข' : 'ออกใบ Work Permit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
