import React, { useState } from 'react';
import { 
  CalendarRange, 
  Plus, 
  Search, 
  Filter, 
  FileSpreadsheet, 
  Printer, 
  Edit3, 
  Trash2, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  BarChart3, 
  DollarSign, 
  Target, 
  UserCheck, 
  GraduationCap, 
  SearchCheck, 
  Scale, 
  FileCheck2, 
  Newspaper,
  Calendar,
  X,
  ChevronRight,
  TrendingUp,
  Briefcase
} from 'lucide-react';
import { SafetyPlanItem, SafetyPlanCategory, SafetyPlanStatus } from '../types';
import { SHEStorage } from '../utils/storage';
import { exportToStyledExcel } from '../utils/excelExporter';

interface SafetyPlanViewProps {
  plans: SafetyPlanItem[];
  onUpdatePlans: (updated: SafetyPlanItem[]) => void;
}

const MONTH_NAMES = [
  'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
  'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
];

const CATEGORIES: SafetyPlanCategory[] = [
  'การฝึกอบรม (Training Plan)',
  'การตรวจประเมิน (Inspection Audit Plan)',
  'การปฏิบัติตามกฎหมาย (Legal Compliance Plan)',
  'การประเมินและควบคุมความเสี่ยง (Risk Control Plan)',
  'การควบคุมงานเสี่ยงสูง (Work Permit Plan)',
  'การรณรงค์และกิจกรรม SHE (Campaign & Activity)'
];

const STATUS_LIST: SafetyPlanStatus[] = [
  'เสร็จสิ้น',
  'กำลังดำเนินการ',
  'ตามแผน',
  'ล่าช้า',
  'ยกเลิก'
];

export const SafetyPlanView: React.FC<SafetyPlanViewProps> = ({
  plans,
  onUpdatePlans,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ทั้งหมด');
  const [selectedModule, setSelectedModule] = useState<string>('ทั้งหมด');
  const [selectedStatus, setSelectedStatus] = useState<string>('ทั้งหมด');
  const [viewMode, setViewMode] = useState<'gantt' | 'list'>('gantt');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<SafetyPlanItem | null>(null);

  // Form State
  const [formData, setFormData] = useState<Partial<SafetyPlanItem>>({
    title: '',
    category: 'การฝึกอบรม (Training Plan)',
    relatedModule: 'Safety Training',
    targetMonths: [new Date().getMonth() + 1],
    plannedStartDate: new Date().toISOString().split('T')[0],
    plannedEndDate: new Date().toISOString().split('T')[0],
    responsiblePerson: '',
    department: '',
    budgetPlanned: 0,
    budgetActual: 0,
    progressPercent: 0,
    status: 'ตามแผน',
    kpiTargetMetric: '',
    notes: '',
  });

  // Filtered Plans
  const filteredPlans = plans.filter((plan) => {
    const matchesSearch = 
      plan.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      plan.responsiblePerson.toLowerCase().includes(searchTerm.toLowerCase()) ||
      plan.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (plan.kpiTargetMetric && plan.kpiTargetMetric.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory = selectedCategory === 'ทั้งหมด' || plan.category === selectedCategory;
    const matchesModule = selectedModule === 'ทั้งหมด' || plan.relatedModule === selectedModule;
    const matchesStatus = selectedStatus === 'ทั้งหมด' || plan.status === selectedStatus;

    return matchesSearch && matchesCategory && matchesModule && matchesStatus;
  });

  // Stats
  const totalPlans = plans.length;
  const completedCount = plans.filter(p => p.status === 'เสร็จสิ้น').length;
  const inProgressCount = plans.filter(p => p.status === 'กำลังดำเนินการ').length;
  const upcomingCount = plans.filter(p => p.status === 'ตามแผน').length;
  const delayedCount = plans.filter(p => p.status === 'ล่าช้า').length;

  const totalPlannedBudget = plans.reduce((sum, p) => sum + (p.budgetPlanned || 0), 0);
  const totalActualBudget = plans.reduce((sum, p) => sum + (p.budgetActual || 0), 0);
  const overallProgressAvg = totalPlans > 0 
    ? Math.round(plans.reduce((sum, p) => sum + (p.progressPercent || 0), 0) / totalPlans) 
    : 0;

  // Handlers
  const handleOpenAddModal = () => {
    setEditingPlan(null);
    setFormData({
      title: '',
      category: 'การฝึกอบรม (Training Plan)',
      relatedModule: 'Safety Training',
      targetMonths: [7], // Default July
      plannedStartDate: '2026-07-01',
      plannedEndDate: '2026-07-31',
      responsiblePerson: 'จป.วิชาชีพ',
      department: 'ฝ่ายความปลอดภัย (SHE)',
      budgetPlanned: 20000,
      budgetActual: 0,
      progressPercent: 0,
      status: 'ตามแผน',
      kpiTargetMetric: '',
      notes: '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (plan: SafetyPlanItem) => {
    setEditingPlan(plan);
    setFormData({ ...plan });
    setIsModalOpen(true);
  };

  const handleDeletePlan = (id: string) => {
    const updated = plans.filter(p => p.id !== id);
    onUpdatePlans(updated);
    SHEStorage.setSafetyPlans(updated);
  };

  const handleToggleMonth = (monthNum: number) => {
    const currentMonths = formData.targetMonths || [];
    if (currentMonths.includes(monthNum)) {
      if (currentMonths.length > 1) {
        setFormData({
          ...formData,
          targetMonths: currentMonths.filter(m => m !== monthNum),
        });
      }
    } else {
      setFormData({
        ...formData,
        targetMonths: [...currentMonths, monthNum].sort((a, b) => a - b),
      });
    }
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.responsiblePerson || !formData.department) {
      alert('กรุณากรอกข้อมูลสำคัญ (ชื่อแผนงาน, ผู้รับผิดชอบ, แผนก) ให้ครบถ้วน');
      return;
    }

    let updatedList: SafetyPlanItem[] = [];
    if (editingPlan) {
      updatedList = plans.map(p => 
        p.id === editingPlan.id ? ({ ...p, ...formData } as SafetyPlanItem) : p
      );
    } else {
      const newPlan: SafetyPlanItem = {
        id: `PLAN-2026-${String(plans.length + 1).padStart(3, '0')}`,
        title: formData.title || '',
        category: formData.category as SafetyPlanCategory,
        relatedModule: formData.relatedModule || 'General',
        targetMonths: formData.targetMonths || [1],
        plannedStartDate: formData.plannedStartDate || '2026-01-01',
        plannedEndDate: formData.plannedEndDate || '2026-12-31',
        responsiblePerson: formData.responsiblePerson || '',
        department: formData.department || '',
        budgetPlanned: Number(formData.budgetPlanned) || 0,
        budgetActual: Number(formData.budgetActual) || 0,
        progressPercent: Number(formData.progressPercent) || 0,
        status: formData.status as SafetyPlanStatus,
        kpiTargetMetric: formData.kpiTargetMetric || '',
        notes: formData.notes || '',
      };
      updatedList = [newPlan, ...plans];
    }

    onUpdatePlans(updatedList);
    SHEStorage.setSafetyPlans(updatedList);
    setIsModalOpen(false);
  };

  const handleExportExcel = () => {
    exportToStyledExcel(
      `Safety_Master_Plan_2026_${new Date().toISOString().slice(0, 10)}.xls`,
      'แผนงานความปลอดภัย อาชีวอนามัย และสิ่งแวดล้อม ประจำปี 2026 (Safety Master Plan)',
      [
        {
          title: 'รายการแผนงานความปลอดภัย (Safety Master Action Plan Details)',
          headers: ['รหัส', 'ชื่อแผนงาน', 'หมวดหมู่', 'หัวข้อที่เกี่ยวข้อง', 'เดือนเป้าหมาย', 'ผู้รับผิดชอบ', 'งบประมาณตั้ง (บาท)', 'งบใช้จริง (บาท)', 'ความคืบหน้า (%)', 'สถานะ'],
          rows: filteredPlans.map(p => [
            { text: p.id, align: 'center' as const, isBold: true },
            { text: p.title, isBold: true },
            p.category,
            p.relatedModule,
            { text: p.targetMonths.map(m => MONTH_NAMES[m - 1]).join(', '), align: 'center' as const },
            p.responsiblePerson,
            { text: (p.budgetPlanned || 0).toLocaleString(), align: 'right' as const },
            { text: (p.budgetActual || 0).toLocaleString(), align: 'right' as const },
            { text: `${p.progressPercent}%`, align: 'center' as const, isBold: true },
            { 
              text: p.status, 
              badgeStyle: p.status === 'เสร็จสิ้น' ? 'success' as const : p.status === 'กำลังดำเนินการ' ? 'info' as const : p.status === 'ล่าช้า' ? 'danger' as const : 'warning' as const, 
              align: 'center' as const 
            },
          ]),
        }
      ],
      [
        { label: 'จำนวนแผนงานรวม', value: totalPlans },
        { label: 'เสร็จสิ้นแล้ว', value: completedCount },
        { label: 'กำลังดำเนินการ', value: inProgressCount },
        { label: 'งบประมาณวางแผนรวม', value: `${totalPlannedBudget.toLocaleString()} บาท` },
        { label: 'ความคืบหน้าภาพรวม', value: `${overallProgressAvg}%` },
      ]
    );
  };

  const getModuleBadge = (modName: string) => {
    switch (modName) {
      case 'Safety Training':
        return { label: 'การฝึกอบรม', bg: 'bg-indigo-950/80 text-indigo-300 border-indigo-800', icon: GraduationCap };
      case 'Safety Inspection':
        return { label: 'การตรวจประเมิน', bg: 'bg-emerald-950/80 text-emerald-300 border-emerald-800', icon: SearchCheck };
      case 'Legal Compliance':
        return { label: 'กฎหมาย SHE', bg: 'bg-amber-950/80 text-amber-300 border-amber-800', icon: Scale };
      case 'Risk Assessment':
        return { label: 'ประเมินความเสี่ยง', bg: 'bg-rose-950/80 text-rose-300 border-rose-800', icon: AlertTriangle };
      case 'Work Permit':
        return { label: 'งานเสี่ยงสูง (PTW)', bg: 'bg-cyan-950/80 text-cyan-300 border-cyan-800', icon: FileCheck2 };
      default:
        return { label: 'กิจกรรม/ข่าวสาร', bg: 'bg-purple-950/80 text-purple-300 border-purple-800', icon: Newspaper };
    }
  };

  const getStatusBadgeClass = (status: SafetyPlanStatus) => {
    switch (status) {
      case 'เสร็จสิ้น':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
      case 'กำลังดำเนินการ':
        return 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40';
      case 'ตามแผน':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
      case 'ล่าช้า':
        return 'bg-rose-500/20 text-rose-300 border-rose-500/40';
      default:
        return 'bg-slate-500/20 text-slate-400 border-slate-500/40';
    }
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Top Banner & KPI Summary Cards */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2.5 py-0.5 rounded text-xs font-semibold">
                หัวข้อหลักที่ 4
              </span>
              <h1 className="text-xl font-bold text-white flex items-center">
                <CalendarRange className="w-6 h-6 text-emerald-400 mr-2" />
                แผนงานความปลอดภัย อาชีวอนามัย และสิ่งแวดล้อม (Safety Master Action Plan)
              </h1>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              ตารางบริหารและติดตามแผนงานความปลอดภัยประจำปี 2026 สอดคล้องเชื่อมโยงกับการอบรม, การตรวจประเมิน, กฎหมาย, และการจัดการความเสี่ยง
            </p>
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            <button
              onClick={handleExportExcel}
              className="inline-flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-3 py-2 rounded-lg transition-colors shadow-sm cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>ส่งออก Excel</span>
            </button>

            <button
              onClick={() => window.print()}
              className="inline-flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold px-3 py-2 rounded-lg transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>พิมพ์รายงาน</span>
            </button>

            <button
              onClick={handleOpenAddModal}
              className="inline-flex items-center space-x-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-3.5 py-2 rounded-lg transition-colors shadow-md shadow-indigo-950 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>+ เพิ่มแผนงานใหม่</span>
            </button>
          </div>
        </div>

        {/* 5 Stat KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          
          <div className="bg-slate-950/70 border border-slate-800 p-3 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-[11px] font-medium text-slate-400 block">แผนงานทั้งหมด</span>
              <span className="text-xl font-black text-white">{totalPlans} <span className="text-xs text-slate-400 font-normal">โครงการ</span></span>
            </div>
            <div className="w-9 h-9 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <CalendarRange className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-slate-950/70 border border-slate-800 p-3 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-[11px] font-medium text-slate-400 block">เสร็จสิ้นแล้ว</span>
              <span className="text-xl font-black text-emerald-400">{completedCount} <span className="text-xs text-slate-400 font-normal">โครงการ</span></span>
            </div>
            <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-slate-950/70 border border-slate-800 p-3 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-[11px] font-medium text-slate-400 block">กำลังดำเนินการ</span>
              <span className="text-xl font-black text-indigo-400">{inProgressCount} <span className="text-xs text-slate-400 font-normal">โครงการ</span></span>
            </div>
            <div className="w-9 h-9 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <Clock className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-slate-950/70 border border-slate-800 p-3 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-[11px] font-medium text-slate-400 block">งบประมาณตั้ง/ใช้จริง</span>
              <span className="text-sm font-bold text-amber-300 block">{(totalPlannedBudget / 1000).toFixed(0)}k / {(totalActualBudget / 1000).toFixed(0)}k <span className="text-[10px] text-slate-400 font-normal">บาท</span></span>
            </div>
            <div className="w-9 h-9 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-slate-950/70 border border-slate-800 p-3 rounded-xl flex items-center justify-between col-span-2 sm:col-span-1">
            <div className="w-full">
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-medium text-slate-400">ความคืบหน้าภาพรวม</span>
                <span className="text-sm font-black text-emerald-400">{overallProgressAvg}%</span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-2 mt-2">
                <div 
                  className="bg-emerald-500 h-2 rounded-full transition-all duration-500" 
                  style={{ width: `${Math.min(100, overallProgressAvg)}%` }}
                ></div>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Related Modules Nav & Filter Shortcuts */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center">
            <Briefcase className="w-3.5 h-3.5 text-indigo-400 mr-1.5" />
            กรองตามหัวข้อที่สอดคล้อง (Module Alignment):
          </span>
          <div className="flex items-center space-x-1">
            <button
              onClick={() => setViewMode('gantt')}
              className={`px-2.5 py-1 text-xs rounded-md font-medium transition-colors cursor-pointer ${
                viewMode === 'gantt' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              ตารางแผนงาน 12 เดือน (Gantt)
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-2.5 py-1 text-xs rounded-md font-medium transition-colors cursor-pointer ${
                viewMode === 'list' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              รายการแบบละเอียด (List)
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'ทั้งหมด', label: 'ทั้งหมดทุกหัวข้อ', icon: CalendarRange },
            { id: 'Safety Training', label: '🎓 อบรมความปลอดภัย (Safety Training)', icon: GraduationCap },
            { id: 'Safety Inspection', label: '🔍 ตรวจประเมิน (Safety Inspection)', icon: SearchCheck },
            { id: 'Legal Compliance', label: '⚖️ กฎหมาย (Legal Compliance)', icon: Scale },
            { id: 'Risk Assessment', label: '⚠️ จัดการความเสี่ยง (Risk Assessment)', icon: AlertTriangle },
            { id: 'Work Permit', label: '📋 ใบอนุญาตทำงาน (Work Permit)', icon: FileCheck2 },
            { id: 'Safety News', label: '📣 กิจกรรม/ประชาสัมพันธ์ (Campaign)', icon: Newspaper },
          ].map(mod => {
            const isSelected = selectedModule === mod.id;
            return (
              <button
                key={mod.id}
                onClick={() => setSelectedModule(mod.id)}
                className={`text-xs px-3 py-1.5 rounded-lg border font-medium transition-all cursor-pointer flex items-center space-x-1.5 ${
                  isSelected
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-sm'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                <span>{mod.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="relative md:col-span-2">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="ค้นหาชื่อแผนงาน, ผู้รับผิดชอบ, แผนก, ตัวชี้วัด..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
          >
            <option value="ทั้งหมด">ทุกหมวดหมู่แผนงาน</option>
            {CATEGORIES.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
          >
            <option value="ทั้งหมด">ทุกสถานะการดำเนินงาน</option>
            {STATUS_LIST.map(st => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>
        </div>
      </div>

      {/* MAIN CONTENT: 12-Month Gantt Master Action Plan Schedule Table */}
      {viewMode === 'gantt' ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
          <div className="p-4 bg-slate-950/80 border-b border-slate-800 flex justify-between items-center">
            <h2 className="text-sm font-bold text-white flex items-center">
              <Calendar className="w-4 h-4 text-emerald-400 mr-2" />
              แผนงานแม่บทความปลอดภัยประจำปี 2026 (12-Month Safety Master Action Plan)
            </h2>
            <span className="text-[11px] text-slate-400">
              แสดง {filteredPlans.length} จาก {plans.length} แผนงาน
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left text-slate-300 min-w-[900px]">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3 px-3 w-64">ชื่อโครงการ / แผนงานความปลอดภัย</th>
                  <th className="py-3 px-2 text-center w-28">หัวข้อที่เกี่ยวข้อง</th>
                  <th className="py-3 px-2 text-center w-28">ผู้รับผิดชอบ</th>
                  <th className="py-3 px-2 text-center w-20">สถานะ</th>
                  <th className="py-3 px-2 text-center w-16">ความคืบหน้า</th>
                  {/* 12 Months Columns */}
                  {MONTH_NAMES.map((mName, idx) => (
                    <th 
                      key={mName} 
                      className={`py-3 px-1 text-center font-bold ${
                        idx === 6 ? 'bg-indigo-950/80 text-indigo-300 border-x border-indigo-800/60' : ''
                      }`}
                    >
                      {mName}
                    </th>
                  ))}
                  <th className="py-3 px-2 text-center w-16">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filteredPlans.map((plan) => {
                  const modBadge = getModuleBadge(plan.relatedModule);
                  const ModIcon = modBadge.icon;

                  return (
                    <tr key={plan.id} className="hover:bg-slate-800/40 transition-colors">
                      {/* Title & Category */}
                      <td className="py-3 px-3 font-medium text-white">
                        <div className="font-semibold text-slate-100 flex items-center space-x-1.5">
                          <span>{plan.title}</span>
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5 flex items-center space-x-2">
                          <span className="text-slate-500">[{plan.id}]</span>
                          <span>• {plan.department}</span>
                          {plan.budgetPlanned > 0 && (
                            <span className="text-amber-400">
                              • งบ {plan.budgetPlanned.toLocaleString()} บ.
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Related Module Badge */}
                      <td className="py-3 px-2 text-center">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded border text-[10px] font-medium ${modBadge.bg}`}>
                          <ModIcon className="w-3 h-3 mr-1" />
                          {modBadge.label}
                        </span>
                      </td>

                      {/* Responsible Person */}
                      <td className="py-3 px-2 text-center text-slate-300 text-[11px]">
                        {plan.responsiblePerson}
                      </td>

                      {/* Status */}
                      <td className="py-3 px-2 text-center">
                        <span className={`px-2 py-0.5 rounded border text-[10px] font-semibold ${getStatusBadgeClass(plan.status)}`}>
                          {plan.status}
                        </span>
                      </td>

                      {/* Progress */}
                      <td className="py-3 px-2 text-center font-bold text-emerald-400 text-[11px]">
                        {plan.progressPercent}%
                      </td>

                      {/* 12 Months Cells with Active Pills */}
                      {MONTH_NAMES.map((_, idx) => {
                        const monthNum = idx + 1;
                        const isActive = plan.targetMonths.includes(monthNum);
                        const isCurrentMonth = monthNum === 7; // July 2026

                        let pillBg = 'bg-indigo-500 border-indigo-400 text-white';
                        if (plan.status === 'เสร็จสิ้น') pillBg = 'bg-emerald-500 border-emerald-400 text-white';
                        if (plan.status === 'ล่าช้า') pillBg = 'bg-rose-500 border-rose-400 text-white';

                        return (
                          <td 
                            key={monthNum} 
                            className={`py-3 px-1 text-center align-middle ${
                              isCurrentMonth ? 'bg-indigo-950/20 border-x border-indigo-900/40' : ''
                            }`}
                          >
                            {isActive ? (
                              <div 
                                className={`w-full py-1.5 rounded text-[9px] font-extrabold shadow-sm flex items-center justify-center ${pillBg}`}
                                title={`${plan.title} - กำหนดดำเนินการเดือน ${MONTH_NAMES[idx]}`}
                              >
                                ✓
                              </div>
                            ) : (
                              <span className="text-slate-700 text-[10px]">•</span>
                            )}
                          </td>
                        );
                      })}

                      {/* Action Menu */}
                      <td className="py-3 px-2 text-center">
                        <div className="flex items-center justify-center space-x-1">
                          <button
                            onClick={() => handleOpenEditModal(plan)}
                            className="p-1 hover:bg-slate-700 text-slate-400 hover:text-indigo-300 rounded cursor-pointer"
                            title="แก้ไขแผนงาน"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeletePlan(plan.id)}
                            className="p-1 hover:bg-slate-700 text-slate-400 hover:text-rose-400 rounded cursor-pointer"
                            title="ลบแผนงาน"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {filteredPlans.length === 0 && (
                  <tr>
                    <td colSpan={18} className="py-8 text-center text-slate-500">
                      ไม่พบแผนงานความปลอดภัยที่ตรงกับเงื่อนไขการค้นหา
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Detailed List Cards View */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredPlans.map((plan) => {
            const modBadge = getModuleBadge(plan.relatedModule);
            const ModIcon = modBadge.icon;

            return (
              <div key={plan.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3 relative hover:border-slate-700 transition-all shadow-sm">
                <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-2.5">
                  <div>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded border text-[10px] font-medium mb-1 ${modBadge.bg}`}>
                      <ModIcon className="w-3 h-3 mr-1" />
                      {modBadge.label}
                    </span>
                    <h3 className="text-sm font-bold text-white line-clamp-2">{plan.title}</h3>
                    <span className="text-[10px] text-slate-400 block mt-0.5">หมวดหมู่: {plan.category}</span>
                  </div>

                  <span className={`px-2 py-0.5 rounded border text-[10px] font-semibold shrink-0 ${getStatusBadgeClass(plan.status)}`}>
                    {plan.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-slate-300 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/80">
                  <div>
                    <span className="text-[10px] text-slate-400 block">ผู้รับผิดชอบ:</span>
                    <span className="font-semibold text-slate-200">{plan.responsiblePerson}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">แผนก/หน่วยงาน:</span>
                    <span className="font-semibold text-slate-200">{plan.department}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">งบประมาณตั้ง/จริง:</span>
                    <span className="font-semibold text-amber-300">{(plan.budgetPlanned || 0).toLocaleString()} / {(plan.budgetActual || 0).toLocaleString()} บ.</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">เดือนที่วางแผน:</span>
                    <span className="font-semibold text-indigo-300">
                      {plan.targetMonths.map(m => MONTH_NAMES[m - 1]).join(', ')}
                    </span>
                  </div>
                </div>

                {plan.kpiTargetMetric && (
                  <div className="text-xs bg-indigo-950/40 border border-indigo-900/50 p-2 rounded text-indigo-200">
                    <strong className="text-indigo-400">ตัวชี้วัด/เป้าหมาย:</strong> {plan.kpiTargetMetric}
                  </div>
                )}

                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>ความคืบหน้า</span>
                    <span className="font-bold text-emerald-400">{plan.progressPercent}%</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-1.5">
                    <div 
                      className="bg-emerald-500 h-1.5 rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(100, plan.progressPercent)}%` }}
                    ></div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-xs">
                  <span className="text-[10px] text-slate-500">รหัส: {plan.id}</span>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleOpenEditModal(plan)}
                      className="text-indigo-400 hover:text-indigo-300 font-medium flex items-center space-x-1 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>แก้ไข</span>
                    </button>
                    <button
                      onClick={() => handleDeletePlan(plan.id)}
                      className="text-rose-400 hover:text-rose-300 font-medium flex items-center space-x-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>ลบ</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl space-y-4 p-5">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h2 className="text-base font-bold text-white flex items-center">
                <CalendarRange className="w-5 h-5 text-indigo-400 mr-2" />
                {editingPlan ? 'แก้ไขแผนงานความปลอดภัย' : 'สร้างแผนงานความปลอดภัยใหม่'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="space-y-4 text-xs">
              
              <div>
                <label className="block text-slate-300 font-medium mb-1">ชื่อโครงการ / แผนงานความปลอดภัย <span className="text-rose-400">*</span></label>
                <input
                  type="text"
                  required
                  placeholder="เช่น แผนซ้อมอพยพหนีไฟประจำปี, แผนติดตั้ง Safety Guard เครื่องจักร"
                  value={formData.title || ''}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">หมวดหมู่แผนงาน</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as SafetyPlanCategory })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                  >
                    {CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">สอดคล้องกับหัวข้อ (Module)</label>
                  <select
                    value={formData.relatedModule}
                    onChange={(e) => setFormData({ ...formData, relatedModule: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Safety Training">🎓 Safety Training (การฝึกอบรม)</option>
                    <option value="Safety Inspection">🔍 Safety Inspection (การตรวจประเมิน)</option>
                    <option value="Legal Compliance">⚖️ Legal Compliance (กฎหมาย SHE)</option>
                    <option value="Risk Assessment">⚠️ Risk Assessment (การจัดการความเสี่ยง)</option>
                    <option value="Work Permit">📋 Work Permit (งานเสี่ยงสูง)</option>
                    <option value="Safety News">📣 Safety News & Campaign (รณรงค์/กิจกรรม)</option>
                  </select>
                </div>
              </div>

              {/* Month Selection Buttons */}
              <div>
                <label className="block text-slate-300 font-medium mb-1">เดือนที่กำหนดดำเนินการ (คลิกเลือกได้หลายเดือน)</label>
                <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
                  {MONTH_NAMES.map((mName, idx) => {
                    const monthNum = idx + 1;
                    const isSelected = (formData.targetMonths || []).includes(monthNum);
                    return (
                      <button
                        type="button"
                        key={monthNum}
                        onClick={() => handleToggleMonth(monthNum)}
                        className={`py-1.5 text-[11px] rounded font-bold cursor-pointer transition-all ${
                          isSelected
                            ? 'bg-indigo-600 text-white ring-1 ring-indigo-400'
                            : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {mName}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">ผู้รับผิดชอบหลัก <span className="text-rose-400">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="เช่น จป.วิชาชีพ สุภาพร, ทีมซ่อมบำรุง"
                    value={formData.responsiblePerson || ''}
                    onChange={(e) => setFormData({ ...formData, responsiblePerson: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">แผนก / หน่วยงาน <span className="text-rose-400">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="เช่น ฝ่ายซ่อมบำรุง, คลังสินค้า"
                    value={formData.department || ''}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">งบประมาณที่วางไว้ (บาท)</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.budgetPlanned || 0}
                    onChange={(e) => setFormData({ ...formData, budgetPlanned: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">งบประมาณที่ใช้จริง (บาท)</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.budgetActual || 0}
                    onChange={(e) => setFormData({ ...formData, budgetActual: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">ความคืบหน้า (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={formData.progressPercent || 0}
                    onChange={(e) => setFormData({ ...formData, progressPercent: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">สถานะการดำเนินงาน</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as SafetyPlanStatus })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                  >
                    {STATUS_LIST.map(st => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">เป้าหมาย / ตัวชี้วัด (KPI Target)</label>
                  <input
                    type="text"
                    placeholder="เช่น ผ่านการตรวจ 100%, ผู้เข้าร่วมไม่น้อยกว่า 90%"
                    value={formData.kpiTargetMetric || ''}
                    onChange={(e) => setFormData({ ...formData, kpiTargetMetric: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">หมายเหตุเพิ่มเติม</label>
                <textarea
                  rows={2}
                  placeholder="รายละเอียดขั้นตอนเพิ่มเติม หรือผลการดำเนินงาน..."
                  value={formData.notes || ''}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold cursor-pointer shadow-md shadow-indigo-950"
                >
                  บันทึกข้อมูลแผนงาน
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
