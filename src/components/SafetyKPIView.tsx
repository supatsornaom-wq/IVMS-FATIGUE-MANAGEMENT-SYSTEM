import React, { useState } from 'react';
import { 
  TrendingUp, 
  Award, 
  Plus, 
  Users, 
  CheckCircle2, 
  Clock, 
  BookOpen, 
  Target,
  BarChart2,
  Pencil,
  Trash2,
  FileSpreadsheet
} from 'lucide-react';
import { SafetyKPI } from '../types';
import { exportToStyledExcel } from '../utils/excelExporter';

interface SafetyKPIViewProps {
  kpis: SafetyKPI[];
  onAddKPI: (newKPI: SafetyKPI) => void;
  onUpdateKPI: (updatedKPI: SafetyKPI) => void;
  onDeleteKPI: (month: string) => void;
}

export const SafetyKPIView: React.FC<SafetyKPIViewProps> = ({
  kpis,
  onAddKPI,
  onUpdateKPI,
  onDeleteKPI,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SafetyKPI | null>(null);

  // Form State
  const [monthName, setMonthName] = useState('ส.ค. 2026');
  const [safeManHours, setSafeManHours] = useState(130000);
  const [actualLTI, setActualLTI] = useState(0);
  const [actualNLTI, setActualNLTI] = useState(0);
  const [nearMissReported, setNearMissReported] = useState(15);
  const [inspectionScoreAvg, setInspectionScoreAvg] = useState(95);
  const [trainingHoursActual, setTrainingHoursActual] = useState(45);

  // Calculate Cumulative Metrics
  const totalSafeHours = kpis.reduce((sum, k) => sum + k.safeManHours, 0);
  const totalLTI = kpis.reduce((sum, k) => sum + k.actualLTI, 0);
  const totalNLTI = kpis.reduce((sum, k) => sum + k.actualNLTI, 0);
  const totalTrainingActual = kpis.reduce((sum, k) => sum + k.trainingHoursActual, 0);
  const totalTrainingTarget = kpis.reduce((sum, k) => sum + k.trainingHoursTarget, 0);

  // IFR & ISR Formula Calculations (Per 1,000,000 man hours)
  const ifrRate = totalSafeHours > 0 ? ((totalLTI / totalSafeHours) * 1000000).toFixed(2) : '0.00';

  const handleOpenAdd = () => {
    setEditingItem(null);
    setMonthName('ส.ค. 2026');
    setSafeManHours(130000);
    setActualLTI(0);
    setActualNLTI(0);
    setNearMissReported(15);
    setInspectionScoreAvg(95);
    setTrainingHoursActual(45);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: SafetyKPI) => {
    setEditingItem(item);
    setMonthName(item.monthName);
    setSafeManHours(item.safeManHours);
    setActualLTI(item.actualLTI);
    setActualNLTI(item.actualNLTI);
    setNearMissReported(item.nearMissReported);
    setInspectionScoreAvg(item.inspectionScoreAvg);
    setTrainingHoursActual(item.trainingHoursActual);
    setIsModalOpen(true);
  };

  const handleDelete = (monthKey: string) => {
    onDeleteKPI(monthKey);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingItem) {
      const updatedRecord: SafetyKPI = {
        ...editingItem,
        monthName,
        safeManHours,
        actualLTI,
        actualNLTI,
        nearMissReported,
        inspectionScoreAvg,
        trainingHoursActual,
      };
      onUpdateKPI(updatedRecord);
    } else {
      const today = new Date();
      const dateStr = today.toISOString().split('T')[0];

      const newRecord: SafetyKPI = {
        month: dateStr.slice(0, 7),
        monthName,
        safeManHours,
        targetLTI: 0,
        actualLTI,
        targetNLTI: 0,
        actualNLTI,
        nearMissReported,
        inspectionScoreAvg,
        trainingHoursActual,
        trainingHoursTarget: 40,
        legalCompliancePercent: 100,
      };

      onAddKPI(newRecord);
    }

    setIsModalOpen(false);
  };

  const handleExportExcel = () => {
    const headers = [
      'เดือน',
      'ชั่วโมงทำงานปลอดภัย (Safe Hours)',
      'อุบัติเหตุหยุดงาน (LTI)',
      'อุบัติเหตุไม่หยุดงาน (NLTI)',
      'Near-Miss ที่ได้รับรายงาน',
      'คะแนนตรวจความปลอดภัยเฉลี่ย (%)',
      'ชั่วโมงอบรมเป้าหมาย (ชม.)',
      'ชั่วโมงอบรมจริง (ชม.)',
    ];

    const rows = kpis.map((k) => [
      { text: k.monthName, align: 'center' as const, isBold: true },
      { text: k.safeManHours.toLocaleString(), align: 'right' as const },
      { text: k.actualLTI, badgeStyle: k.actualLTI > 0 ? ('danger' as const) : ('success' as const), align: 'center' as const },
      { text: k.actualNLTI, badgeStyle: k.actualNLTI > 0 ? ('warning' as const) : ('success' as const), align: 'center' as const },
      { text: k.nearMissReported, align: 'center' as const },
      { text: `${k.inspectionScoreAvg}%`, align: 'center' as const },
      { text: k.trainingHoursTarget, align: 'center' as const },
      { text: k.trainingHoursActual, align: 'center' as const },
    ]);

    exportToStyledExcel(
      `SHE_KPI_Report_${new Date().toISOString().split('T')[0]}`,
      'รายงานสถิติและดัชนีชี้วัดผลงานความปลอดภัย (Safety KPI & Statistics)',
      [
        {
          title: 'ตารางบันทึกสถิติผลงานความปลอดภัยประจำเดือน',
          headers,
          rows,
        },
      ],
      [
        { label: 'ชั่วโมงทำงานปลอดภัยรวม', value: `${totalSafeHours.toLocaleString()} ชม.` },
        { label: 'IFR Rate', value: `${ifrRate} /ล้าน ชม.` },
        { label: 'LTI รวม', value: totalLTI },
        { label: 'ชั่วโมงอบรมจริงรวม', value: `${totalTrainingActual} ชม.` },
      ]
    );
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center">
            <TrendingUp className="w-5 h-5 text-emerald-600 mr-2" />
            5. Safety KPI & Statistics (ดัชนีวัดผลงานความปลอดภัยและสถิติ)
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            สรุปดัชนีชี้วัดความปลอดภัย อัตราความถี่การเกิดอุบัติเหตุ (IFR) และชั่วโมงการฝึกอบรม
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
          <button
            onClick={handleExportExcel}
            className="inline-flex items-center space-x-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold px-3 py-2 rounded-lg transition-colors cursor-pointer shadow-sm"
            title="ส่งออกรายงาน Safety KPI เป็นไฟล์ Excel"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>ส่งออก Excel</span>
          </button>

          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>บันทึก KPI ประจำเดือน</span>
          </button>
        </div>
      </div>

      {/* KPI Highlight Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 font-medium">ชั่วโมงทำงานปลอดภัยรวม</span>
            <Award className="w-5 h-5 text-emerald-600" />
          </div>
          <h3 className="text-2xl font-black text-emerald-700 mt-2">
            {totalSafeHours.toLocaleString()} <span className="text-xs font-normal text-slate-500">ชม.</span>
          </h3>
          <p className="text-[11px] text-slate-500 mt-1">เป้าหมายปี 2026: 1,000,000 ชม.</p>
        </div>

        <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 font-medium">อัตราความถี่อุบัติเหตุ (IFR)</span>
            <BarChart2 className="w-5 h-5 text-amber-600" />
          </div>
          <h3 className="text-2xl font-black text-amber-700 mt-2">
            {ifrRate} <span className="text-xs font-normal text-slate-500">/ล้าน ชม.</span>
          </h3>
          <p className="text-[11px] text-slate-500 mt-1">Injury Frequency Rate</p>
        </div>

        <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 font-medium">ชั่วโมงการฝึกอบรมความปลอดภัย</span>
            <BookOpen className="w-5 h-5 text-sky-600" />
          </div>
          <h3 className="text-2xl font-black text-sky-700 mt-2">
            {totalTrainingActual} <span className="text-xs font-normal text-slate-500">ชม.</span>
          </h3>
          <p className="text-[11px] text-emerald-700 font-medium mt-1">
            เป้าหมาย {totalTrainingTarget} ชม. ({Math.round((totalTrainingActual/totalTrainingTarget)*100)}% สำเร็จ)
          </p>
        </div>

        <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 font-medium">จำนวน LTI ทั้งปี</span>
            <Target className="w-5 h-5 text-rose-600" />
          </div>
          <h3 className="text-2xl font-black text-rose-700 mt-2">
            {totalLTI} <span className="text-xs font-normal text-slate-500">ครั้ง</span>
          </h3>
          <p className="text-[11px] text-slate-500 mt-1">เป้าหมาย Zero LTI</p>
        </div>

      </div>

      {/* Monthly Breakdown Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="p-4 border-b border-slate-200 font-bold text-slate-900 text-sm bg-slate-50">
          ตารางบันทึกผลงาน Safety KPI รายเดือน (Year 2026)
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left text-slate-700">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] tracking-wider border-b border-slate-200 font-semibold">
              <tr>
                <th className="py-3 px-4">เดือน</th>
                <th className="py-3 px-3 text-right">ชั่วโมงปลอดภัย</th>
                <th className="py-3 px-3 text-center">LTI (จริง/เป้า)</th>
                <th className="py-3 px-3 text-center">NLTI (จริง/เป้า)</th>
                <th className="py-3 px-3 text-center">รายงาน Near Miss</th>
                <th className="py-3 px-3 text-center">คะแนน Safety Audit (%)</th>
                <th className="py-3 px-3 text-center">ชั่วโมงอบรม (ชม.)</th>
                <th className="py-3 px-3 text-center">สถานะ KPI</th>
                <th className="py-3 px-3 text-center">การจัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {kpis.map((kpi) => (
                <tr key={kpi.month} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 font-bold text-slate-900">
                    {kpi.monthName}
                  </td>

                  <td className="py-3 px-3 text-right font-mono text-emerald-700 font-bold">
                    {kpi.safeManHours.toLocaleString()}
                  </td>

                  <td className="py-3 px-3 text-center">
                    <span className={`font-bold ${kpi.actualLTI === 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {kpi.actualLTI}
                    </span> / {kpi.targetLTI}
                  </td>

                  <td className="py-3 px-3 text-center">
                    <span className="font-bold text-amber-700">{kpi.actualNLTI}</span> / {kpi.targetNLTI}
                  </td>

                  <td className="py-3 px-3 text-center font-bold text-amber-800">
                    {kpi.nearMissReported} เรื่อง
                  </td>

                  <td className="py-3 px-3 text-center font-bold text-sky-800">
                    {kpi.inspectionScoreAvg}%
                  </td>

                  <td className="py-3 px-3 text-center text-slate-700">
                    <span className="font-bold text-emerald-700">{kpi.trainingHoursActual}</span> / {kpi.trainingHoursTarget}
                  </td>

                  <td className="py-3 px-3 text-center">
                    {kpi.actualLTI === 0 ? (
                      <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded text-[10px] font-bold">
                        ผ่านเกณฑ์
                      </span>
                    ) : (
                      <span className="bg-rose-50 text-rose-800 border border-rose-200 px-2 py-0.5 rounded text-[10px] font-bold">
                        ไม่ผ่าน LTI
                      </span>
                    )}
                  </td>

                  <td className="py-3 px-3 text-center">
                    <div className="flex items-center justify-center space-x-1.5">
                      <button
                        onClick={() => handleOpenEdit(kpi)}
                        title="แก้ไขรายการ"
                        className="p-1.5 bg-slate-100 hover:bg-slate-200 text-amber-700 rounded-lg transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(kpi.month)}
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
              <TrendingUp className="w-5 h-5 text-emerald-600 mr-2" />
              {editingItem ? 'แก้ไขบันทึก Safety KPI' : 'ลงบันทึก Safety KPI ประจำเดือน'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">ชื่อเดือน</label>
                  <input
                    type="text"
                    required
                    placeholder="เช่น ส.ค. 2026"
                    value={monthName}
                    onChange={(e) => setMonthName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">ชั่วโมงทำงานปลอดภัยประจำเดือน</label>
                  <input
                    type="number"
                    value={safeManHours}
                    onChange={(e) => setSafeManHours(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">อุบัติเหตุ LTI (หยุดงาน)</label>
                  <input
                    type="number"
                    value={actualLTI}
                    onChange={(e) => setActualLTI(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">อุบัติเหตุ NLTI (ไม่หยุดงาน)</label>
                  <input
                    type="number"
                    value={actualNLTI}
                    onChange={(e) => setActualNLTI(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">จำนวนรายงาน Near Miss</label>
                  <input
                    type="number"
                    value={nearMissReported}
                    onChange={(e) => setNearMissReported(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">คะแนน Safety Inspection (%)</label>
                  <input
                    type="number"
                    value={inspectionScoreAvg}
                    onChange={(e) => setInspectionScoreAvg(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">ชั่วโมงอบรมความปลอดภัยสะสมประจำเดือน</label>
                <input
                  type="number"
                  value={trainingHoursActual}
                  onChange={(e) => setTrainingHoursActual(Number(e.target.value))}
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
                  {editingItem ? 'บันทึกการแก้ไข' : 'บันทึก KPI'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
