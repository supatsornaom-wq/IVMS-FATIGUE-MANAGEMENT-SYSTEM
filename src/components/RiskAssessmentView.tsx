import React, { useState } from 'react';
import { 
  AlertTriangle, 
  Plus, 
  Search, 
  CheckCircle2, 
  Clock, 
  ShieldAlert,
  ArrowRight,
  User,
  Building,
  Pencil,
  Trash2
} from 'lucide-react';
import { RiskAssessment, RiskLevel, StatusType } from '../types';

interface RiskAssessmentViewProps {
  risks: RiskAssessment[];
  onAddRisk: (newRisk: RiskAssessment) => void;
  onUpdateRisk: (updatedRisk: RiskAssessment) => void;
  onDeleteRisk: (id: string) => void;
}

export const RiskAssessmentView: React.FC<RiskAssessmentViewProps> = ({
  risks,
  onAddRisk,
  onUpdateRisk,
  onDeleteRisk,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<RiskAssessment | null>(null);

  // New Risk Form State
  const [activity, setActivity] = useState('');
  const [department, setDepartment] = useState('ฝ่ายผลิต');
  const [hazard, setHazard] = useState('');
  const [riskBefore, setRiskBefore] = useState<RiskLevel>('สูง');
  const [controlMeasure, setControlMeasure] = useState('');
  const [riskAfter, setRiskAfter] = useState<RiskLevel>('ต่ำ');
  const [assessor, setAssessor] = useState('');

  const filteredRisks = risks.filter(r => 
    r.activity.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.hazard.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenAdd = () => {
    setEditingItem(null);
    setActivity('');
    setDepartment('ฝ่ายผลิต');
    setHazard('');
    setRiskBefore('สูง');
    setControlMeasure('');
    setRiskAfter('ต่ำ');
    setAssessor('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: RiskAssessment) => {
    setEditingItem(item);
    setActivity(item.activity);
    setDepartment(item.department);
    setHazard(item.hazard);
    setRiskBefore(item.riskBefore);
    setControlMeasure(item.controlMeasure);
    setRiskAfter(item.riskAfter);
    setAssessor(item.assessor);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    onDeleteRisk(id);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activity || !hazard || !controlMeasure) {
      alert('กรุณากรอกข้อมูลสำคัญให้ครบถ้วน');
      return;
    }

    if (editingItem) {
      const updatedRecord: RiskAssessment = {
        ...editingItem,
        activity,
        department,
        hazard,
        riskBefore,
        controlMeasure,
        riskAfter,
        assessor: assessor || 'จป.วิชาชีพ',
      };
      onUpdateRisk(updatedRecord);
    } else {
      const newRiskRecord: RiskAssessment = {
        id: `RA-${String(risks.length + 1).padStart(3, '0')}`,
        activity,
        department,
        hazard,
        riskBefore,
        controlMeasure,
        riskAfter,
        assessor: assessor || 'จป.วิชาชีพ',
        reviewDate: new Date().toISOString().split('T')[0],
        status: 'ดำเนินการเสร็จสิ้น',
      };

      onAddRisk(newRiskRecord);
    }

    setIsModalOpen(false);
  };

  const getRiskColor = (level: RiskLevel) => {
    switch (level) {
      case 'สูงมาก':
        return 'bg-rose-50 text-rose-800 border-rose-200';
      case 'สูง':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'ปานกลาง':
        return 'bg-sky-50 text-sky-800 border-sky-200';
      case 'ต่ำ':
      default:
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center">
            <AlertTriangle className="w-5 h-5 text-amber-500 mr-2" />
            2. Risk Assessment (ทะเบียนประเมินความเสี่ยงและมาตรการควบคุม)
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            ระบุอันตราย ประเมินระดับความเสี่ยงก่อนและหลังควบคุม (Risk Matrix) ตามมาตรฐาน ISO 45001
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors shadow-sm cursor-pointer self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>เพิ่มรายการประเมินความเสี่ยง</span>
        </button>
      </div>

      {/* Risk Matrix Legend Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white border border-slate-200 p-3 rounded-lg flex items-center space-x-3 shadow-sm">
          <div className="w-8 h-8 rounded bg-rose-50 border border-rose-200 flex items-center justify-center font-bold text-xs text-rose-700">
            VH
          </div>
          <div>
            <span className="text-xs font-bold text-rose-800 block">สูงมาก (Very High)</span>
            <span className="text-[10px] text-slate-500">หยุดงานปรับปรุงทันที</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-3 rounded-lg flex items-center space-x-3 shadow-sm">
          <div className="w-8 h-8 rounded bg-amber-50 border border-amber-200 flex items-center justify-center font-bold text-xs text-amber-700">
            H
          </div>
          <div>
            <span className="text-xs font-bold text-amber-800 block">สูง (High Risk)</span>
            <span className="text-[10px] text-slate-500">มีมาตรการเร่งด่วน</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-3 rounded-lg flex items-center space-x-3 shadow-sm">
          <div className="w-8 h-8 rounded bg-sky-50 border border-sky-200 flex items-center justify-center font-bold text-xs text-sky-700">
            M
          </div>
          <div>
            <span className="text-xs font-bold text-sky-800 block">ปานกลาง (Medium)</span>
            <span className="text-[10px] text-slate-500">เฝ้าระวังและควบคุม</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-3 rounded-lg flex items-center space-x-3 shadow-sm">
          <div className="w-8 h-8 rounded bg-emerald-50 border border-emerald-200 flex items-center justify-center font-bold text-xs text-emerald-700">
            L
          </div>
          <div>
            <span className="text-xs font-bold text-emerald-800 block">ต่ำ (Low Risk)</span>
            <span className="text-[10px] text-slate-500">ยอมรับได้/ปฏิบัติตาม SOP</span>
          </div>
        </div>
      </div>

      {/* Table & Search */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        
        <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="ค้นหากิจกรรม, แผนก หรืออันตราย..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
            />
          </div>
          <span className="text-xs text-slate-500 font-medium">พบ {filteredRisks.length} รายการ</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left text-slate-700">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] tracking-wider border-b border-slate-200 font-semibold">
              <tr>
                <th className="py-3 px-4">รหัส / กิจกรรมงาน</th>
                <th className="py-3 px-3">แผนก</th>
                <th className="py-3 px-4">อันตรายที่อาจเกิดขึ้น (Hazard)</th>
                <th className="py-3 px-3 text-center">ความเสี่ยงเดิม</th>
                <th className="py-3 px-4">มาตรการควบคุมความปลอดภัย</th>
                <th className="py-3 px-3 text-center">ความเสี่ยงหลังควบคุม</th>
                <th className="py-3 px-3 text-center">สถานะ</th>
                <th className="py-3 px-3 text-center">การจัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRisks.map((risk) => (
                <tr key={risk.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 font-medium text-slate-900">
                    <span className="font-mono text-[10px] text-slate-500 block font-bold">{risk.id}</span>
                    {risk.activity}
                  </td>

                  <td className="py-3 px-3 text-slate-700">
                    {risk.department}
                  </td>

                  <td className="py-3 px-4 text-slate-700">
                    {risk.hazard}
                  </td>

                  <td className="py-3 px-3 text-center">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getRiskColor(risk.riskBefore)}`}>
                      {risk.riskBefore}
                    </span>
                  </td>

                  <td className="py-3 px-4 text-slate-700 max-w-xs">
                    {risk.controlMeasure}
                  </td>

                  <td className="py-3 px-3 text-center">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getRiskColor(risk.riskAfter)}`}>
                      {risk.riskAfter}
                    </span>
                  </td>

                  <td className="py-3 px-3 text-center">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-600" />
                      ควบคุมแล้ว
                    </span>
                  </td>

                  <td className="py-3 px-3 text-center">
                    <div className="flex items-center justify-center space-x-1.5">
                      <button
                        onClick={() => handleOpenEdit(risk)}
                        title="แก้ไขรายการ"
                        className="p-1.5 bg-slate-100 hover:bg-slate-200 text-amber-700 rounded-lg transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(risk.id)}
                        title="ลบรายการ"
                        className="p-1.5 bg-slate-100 hover:bg-slate-200 text-rose-700 rounded-lg transition-colors cursor-pointer"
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
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 shadow-xl text-slate-900">
            <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
              <AlertTriangle className="w-5 h-5 text-amber-500 mr-2" />
              {editingItem ? 'แก้ไขการประเมินความเสี่ยง' : 'ประเมินความเสี่ยงใหม่ (New Risk Assessment)'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 font-medium mb-1">กิจกรรม / ลักษณะงานที่ประเมิน *</label>
                <input
                  type="text"
                  required
                  placeholder="เช่น การยกร้ายสินค้าด้วยเครน 5 ตัน"
                  value={activity}
                  onChange={(e) => setActivity(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">แผนกที่รับผิดชอบ</label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500 cursor-pointer"
                  >
                    <option value="ฝ่ายผลิต">ฝ่ายผลิต</option>
                    <option value="คลังสินค้า">คลังสินค้า</option>
                    <option value="ฝ่ายซ่อมบำรุง">ฝ่ายซ่อมบำรุง</option>
                    <option value="วิศวกรรม">วิศวกรรม</option>
                    <option value="สำนักงาน">สำนักงาน</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">ผู้ประเมินความเสี่ยง</label>
                  <input
                    type="text"
                    placeholder="เช่น จป.วิชาชีพ"
                    value={assessor}
                    onChange={(e) => setAssessor(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">อันตรายที่อาจเกิดขึ้น (Hazard Description) *</label>
                <textarea
                  required
                  rows={2}
                  placeholder="เช่น สิ่งของหล่นใส่ร่าง สารเคมีกระเด็นเข้าตา"
                  value={hazard}
                  onChange={(e) => setHazard(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">ระดับความเสี่ยงก่อนควบคุม</label>
                  <select
                    value={riskBefore}
                    onChange={(e) => setRiskBefore(e.target.value as RiskLevel)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500 cursor-pointer"
                  >
                    <option value="สูงมาก">สูงมาก (Very High)</option>
                    <option value="สูง">สูง (High)</option>
                    <option value="ปานกลาง">ปานกลาง (Medium)</option>
                    <option value="ต่ำ">ต่ำ (Low)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">ระดับความเสี่ยงหลังควบคุม</label>
                  <select
                    value={riskAfter}
                    onChange={(e) => setRiskAfter(e.target.value as RiskLevel)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500 cursor-pointer"
                  >
                    <option value="ต่ำ">ต่ำ (Low)</option>
                    <option value="ปานกลาง">ปานกลาง (Medium)</option>
                    <option value="สูง">สูง (High)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">มาตรการควบคุมความปลอดภัย (Control Measures) *</label>
                <textarea
                  required
                  rows={2}
                  placeholder="เช่น กำหนดสวม PPE สี่ชิ้น ตีเส้นกั้นเขต และทำ SOP"
                  value={controlMeasure}
                  onChange={(e) => setControlMeasure(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors cursor-pointer border border-slate-200 font-medium"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors cursor-pointer font-semibold shadow-sm"
                >
                  {editingItem ? 'บันทึกการแก้ไข' : 'บันทึกความเสี่ยง'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
