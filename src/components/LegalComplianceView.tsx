import React, { useState } from 'react';
import { 
  Scale, 
  Plus, 
  Search, 
  CheckCircle2, 
  Clock, 
  AlertOctagon,
  FileText,
  Calendar,
  UserCheck,
  Pencil,
  Trash2,
  Printer,
  FileSpreadsheet
} from 'lucide-react';
import { LegalCompliance, LegalCategory, ComplianceStatus } from '../types';
import { exportToStyledExcel } from '../utils/excelExporter';

interface LegalComplianceViewProps {
  legals: LegalCompliance[];
  onAddLegal: (newLegal: LegalCompliance) => void;
  onUpdateLegal: (updatedLegal: LegalCompliance) => void;
  onDeleteLegal: (id: string) => void;
}

export const LegalComplianceView: React.FC<LegalComplianceViewProps> = ({
  legals,
  onAddLegal,
  onUpdateLegal,
  onDeleteLegal,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<LegalCompliance | null>(null);

  // New Law Entry Form State
  const [category, setCategory] = useState<LegalCategory>('กระทรวงแรงงาน');
  const [lawTitle, setLawTitle] = useState('');
  const [requirement, setRequirement] = useState('');
  const [status, setStatus] = useState<ComplianceStatus>('สอดคล้อง');
  const [actionPlan, setActionPlan] = useState('');
  const [responsible, setResponsible] = useState('');
  const [dueDate, setDueDate] = useState('');

  const filteredLegals = legals.filter(l => {
    const matchesSearch = 
      l.lawTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.requirement.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.responsible.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCat = filterCategory === 'ALL' || l.category === filterCategory;

    return matchesSearch && matchesCat;
  });

  const handleOpenAdd = () => {
    setEditingItem(null);
    setCategory('กระทรวงแรงงาน');
    setLawTitle('');
    setRequirement('');
    setStatus('สอดคล้อง');
    setActionPlan('');
    setResponsible('');
    setDueDate('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: LegalCompliance) => {
    setEditingItem(item);
    setCategory(item.category);
    setLawTitle(item.lawTitle);
    setRequirement(item.requirement);
    setStatus(item.status);
    setActionPlan(item.actionPlan);
    setResponsible(item.responsible);
    setDueDate(item.dueDate);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    onDeleteLegal(id);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lawTitle || !requirement) {
      alert('กรุณากรอกชื่อกฎหมายและข้อกำหนดสำคัญ');
      return;
    }

    if (editingItem) {
      const updatedRecord: LegalCompliance = {
        ...editingItem,
        category,
        lawTitle,
        requirement,
        status,
        actionPlan: actionPlan || 'ปฏิบัติตามมาตรฐานต่อเนื่อง',
        responsible: responsible || 'จป.วิชาชีพ',
        dueDate: dueDate || new Date().toISOString().split('T')[0],
      };
      onUpdateLegal(updatedRecord);
    } else {
      const newRecord: LegalCompliance = {
        id: `LEG-${String(legals.length + 1).padStart(3, '0')}`,
        category,
        lawTitle,
        requirement,
        status,
        actionPlan: actionPlan || 'ปฏิบัติตามมาตรฐานต่อเนื่อง',
        responsible: responsible || 'จป.วิชาชีพ',
        dueDate: dueDate || new Date().toISOString().split('T')[0],
      };

      onAddLegal(newRecord);
    }

    setIsModalOpen(false);
  };

  // Export Legal Register to Styled Excel Spreadsheet
  const handleExportExcel = () => {
    const totalCount = filteredLegals.length;
    const compliantCount = filteredLegals.filter(l => l.status === 'สอดคล้อง').length;
    const pendingCount = filteredLegals.filter(l => l.status === 'อยู่ระหว่างปรับปรุง').length;
    const nonCompliantCount = filteredLegals.filter(l => l.status === 'ไม่สอดคล้อง').length;
    const compliantRate = totalCount > 0 ? ((compliantCount / totalCount) * 100).toFixed(1) : '0';

    const headers = [
      'รหัส',
      'หมวดหมู่กฎหมาย',
      'ชื่อกฎหมาย/ประกาศ',
      'สาระสำคัญ/ข้อกำหนดตามกฎหมาย',
      'สถานะการประเมิน',
      'ข้อสังเกต/ช่องว่าง',
      'แผนงานปรับปรุง (Action Plan)',
      'ผู้รับผิดชอบ',
      'กำหนดเสร็จ',
    ];

    const rows = filteredLegals.map((item) => {
      let badgeStyle: 'success' | 'warning' | 'danger' = 'success';
      if (item.status === 'อยู่ระหว่างปรับปรุง') badgeStyle = 'warning';
      if (item.status === 'ไม่สอดคล้อง') badgeStyle = 'danger';

      return [
        { text: item.id, align: 'center' as const, isBold: true },
        item.category,
        { text: item.lawTitle, isBold: true },
        item.requirement,
        { text: item.status, badgeStyle, align: 'center' as const },
        item.gapDetails || '-',
        item.actionPlan || '-',
        item.responsible,
        { text: item.dueDate, align: 'center' as const },
      ];
    });

    exportToStyledExcel(
      `SHE_Legal_Register_${new Date().toISOString().split('T')[0]}`,
      'ทะเบียนกฎหมายความปลอดภัย อาชีวอนามัย และสิ่งแวดล้อม (SHE Legal Register)',
      [
        {
          title: 'รายการประเมินความสอดคล้องตามกฎหมายความปลอดภัย (SHE Compliance Evaluation)',
          headers,
          rows,
        },
      ],
      [
        { label: 'กฎหมายทั้งหมด', value: totalCount },
        { label: 'สอดคล้อง', value: compliantCount },
        { label: 'อยู่ระหว่างปรับปรุง', value: pendingCount },
        { label: 'ไม่สอดคล้อง', value: nonCompliantCount },
        { label: 'อัตราความสอดคล้องรวม', value: `${compliantRate}%` },
      ]
    );
  };

  // Print Full Legal Register PDF Report
  const handlePrintLegalRegister = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('เบราว์เซอร์บล็อกหน้าต่างใหม่ กรุณายกเลิกบล็อกป๊อปอัป');
      return;
    }

    const totalCount = filteredLegals.length;
    const compliantCount = filteredLegals.filter(l => l.status === 'สอดคล้อง').length;
    const pendingCount = filteredLegals.filter(l => l.status === 'อยู่ระหว่างปรับปรุง').length;
    const nonCompliantCount = filteredLegals.filter(l => l.status === 'ไม่สอดคล้อง').length;
    const compliantRate = totalCount > 0 ? ((compliantCount / totalCount) * 100).toFixed(1) : '0';

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="th">
      <head>
        <meta charset="UTF-8">
        <title>ทะเบียนกฎหมายความปลอดภัย อาชีวอนามัย และสิ่งแวดล้อม (Legal Register)</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;600;700&display=swap');
          body { font-family: 'Sarabun', sans-serif; color: #0f172a; margin: 20px; font-size: 12px; line-height: 1.5; }
          .header { text-align: center; border-bottom: 2px solid #0f172a; padding-bottom: 12px; margin-bottom: 16px; }
          .header h1 { margin: 0; font-size: 18px; color: #0f172a; font-weight: 700; }
          .header p { margin: 4px 0 0 0; font-size: 11px; color: #475569; }
          
          .summary-cards { display: flex; justify-content: space-between; gap: 10px; margin-bottom: 16px; background: #f8fafc; padding: 12px; border: 1px solid #e2e8f0; border-radius: 6px; }
          .stat-item { text-align: center; flex: 1; }
          .stat-item .val { font-size: 16px; font-weight: bold; color: #0f172a; }
          .stat-item .lbl { font-size: 10px; color: #64748b; }

          table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 11px; }
          th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; vertical-align: top; }
          th { background-color: #0f172a; color: #ffffff; font-size: 10px; font-weight: 600; text-transform: uppercase; }
          tr:nth-child(even) { background-color: #f8fafc; }
          
          .status-compliant { color: #166534; font-weight: bold; background-color: #dcfce7; padding: 2px 6px; border-radius: 4px; display: inline-block; font-size: 10px; }
          .status-pending { color: #9a3412; font-weight: bold; background-color: #ffedd5; padding: 2px 6px; border-radius: 4px; display: inline-block; font-size: 10px; }
          .status-noncompliant { color: #991b1b; font-weight: bold; background-color: #fee2e2; padding: 2px 6px; border-radius: 4px; display: inline-block; font-size: 10px; }

          .signatures { display: flex; justify-content: space-between; margin-top: 35px; page-break-inside: avoid; }
          .sig-box { width: 30%; text-align: center; font-size: 11px; }
          .sig-line { border-bottom: 1px dotted #475569; margin-bottom: 8px; height: 40px; }
          @media print { .no-print { display: none; } body { margin: 8mm; } }
        </style>
      </head>
      <body>
        <div class="no-print" style="margin-bottom: 15px; text-align: right;">
          <button onclick="window.print()" style="background:#059669; color:white; border:none; padding:8px 16px; border-radius:4px; font-weight:bold; cursor:pointer;">
            🖨️ พิมพ์ทะเบียนกฎหมาย / บันทึกเป็น PDF
          </button>
        </div>

        <div class="header">
          <h1>ทะเบียนกฎหมายความปลอดภัย อาชีวอนามัย และสิ่งแวดล้อม (SHE Legal Register)</h1>
          <p>สรุปการประเมินความสอดคล้องตามกฎหมาย และแผนปรับปรุงการดำเนินงาน (SHE Law Compliance Evaluation)</p>
          <p style="font-size: 10px; color: #64748b; margin-top: 2px;">วันที่พิมพ์รายงาน: ${new Date().toLocaleDateString('th-TH')} | จำนวนกฎหมายประเมินทั้งสิ้น: ${totalCount} รายการ</p>
        </div>

        <div class="summary-cards">
          <div class="stat-item">
            <div class="val" style="color: #2563eb;">${totalCount}</div>
            <div class="lbl">กฎหมายทั้งหมดในทะเบียน</div>
          </div>
          <div class="stat-item">
            <div class="val" style="color: #16a34a;">${compliantCount}</div>
            <div class="lbl">สอดคล้อง (Conform)</div>
          </div>
          <div class="stat-item">
            <div class="val" style="color: #ea580c;">${pendingCount}</div>
            <div class="lbl">อยู่ระหว่างปรับปรุง</div>
          </div>
          <div class="stat-item">
            <div class="val" style="color: #dc2626;">${nonCompliantCount}</div>
            <div class="lbl">ไม่สอดคล้อง</div>
          </div>
          <div class="stat-item">
            <div class="val" style="color: #059669;">${compliantRate}%</div>
            <div class="lbl">อัตราความสอดคล้องรวม</div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width: 5%; text-align: center;">ลำดับ</th>
              <th style="width: 20%;">หมวดหมู่ / ชื่อกฎหมาย</th>
              <th style="width: 28%;">สาระสำคัญ / ข้อกำหนดตามกฎหมาย</th>
              <th style="width: 12%; text-align: center;">สถานะการประเมิน</th>
              <th style="width: 20%;">แผนปรับปรุง (Action Plan)</th>
              <th style="width: 15%;">ผู้รับผิดชอบ / กำหนดเสร็จ</th>
            </tr>
          </thead>
          <tbody>
            ${filteredLegals.map((item, idx) => `
              <tr>
                <td style="text-align: center;">${idx + 1}</td>
                <td>
                  <strong style="color: #0284c7;">${item.category}</strong><br>
                  <b>${item.lawTitle}</b><br>
                  <span style="font-size: 9px; color: #64748b;">[${item.id}]</span>
                </td>
                <td>
                  ${item.requirement}
                  ${item.gapDetails ? `<br><span style="font-size:10px; color:#d97706;">* ข้อสังเกต: ${item.gapDetails}</span>` : ''}
                </td>
                <td style="text-align: center;">
                  <span class="${
                    item.status === 'สอดคล้อง' ? 'status-compliant' :
                    item.status === 'อยู่ระหว่างปรับปรุง' ? 'status-pending' : 'status-noncompliant'
                  }">
                    ${item.status}
                  </span>
                </td>
                <td>${item.actionPlan || '-'}</td>
                <td>
                  <b>${item.responsible}</b><br>
                  <span style="font-size: 10px; color: #64748b;">กำหนด: ${item.dueDate}</span>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="signatures">
          <div class="sig-box">
            <div class="sig-line"></div>
            <p><b>( ........................................................... )</b></p>
            <p>ผู้ประเมินความสอดคล้องกฎหมาย</p>
          </div>
          <div class="sig-box">
            <div class="sig-line"></div>
            <p><b>( ........................................................... )</b></p>
            <p>เจ้าหน้าที่ความปลอดภัย (จป.วิชาชีพ)</p>
          </div>
          <div class="sig-box">
            <div class="sig-line"></div>
            <p><b>( ........................................................... )</b></p>
            <p>ประธาน คปอ. / ผู้บริหารระดับสูง</p>
          </div>
        </div>
      </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  const getStatusBadge = (st: ComplianceStatus) => {
    switch (st) {
      case 'สอดคล้อง':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-600" />
            สอดคล้อง (Conform)
          </span>
        );
      case 'อยู่ระหว่างปรับปรุง':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
            <Clock className="w-3 h-3 mr-1 text-amber-600" />
            อยู่ระหว่างปรับปรุง
          </span>
        );
      case 'ไม่สอดคล้อง':
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-800 border border-rose-200">
            <AlertOctagon className="w-3 h-3 mr-1 text-rose-600" />
            ไม่สอดคล้อง
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center">
            <Scale className="w-5 h-5 text-sky-600 mr-2" />
            3. Legal Compliance (ทะเบียนกฎหมาย SHE และการประเมินความสอดคล้อง)
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            ทะเบียนกฎหมายความปลอดภัย อาชีวอนามัย สิ่งแวดล้อม พร้อมติดตาม Action Plan รายข้อกำหนด
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Export Excel */}
          <button
            onClick={handleExportExcel}
            className="inline-flex items-center space-x-1.5 bg-slate-100 hover:bg-slate-200 text-emerald-800 border border-emerald-300 text-xs font-semibold px-3 py-2 rounded-lg transition-colors cursor-pointer"
            title="ส่งออกทะเบียนกฎหมายเป็นไฟล์ Excel CSV"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>ส่งออก Excel</span>
          </button>

          {/* Print Legal Register PDF */}
          <button
            onClick={handlePrintLegalRegister}
            className="inline-flex items-center space-x-1.5 bg-slate-100 hover:bg-slate-200 text-sky-800 border border-sky-300 text-xs font-semibold px-3 py-2 rounded-lg transition-colors cursor-pointer"
            title="พิมพ์ทะเบียนกฎหมายฉบับเต็มเป็นเอกสาร PDF"
          >
            <Printer className="w-4 h-4 text-sky-600" />
            <span>พิมพ์ทะเบียนกฎหมาย (PDF)</span>
          </button>

          {/* Add Legal Evaluation */}
          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3.5 py-2 rounded-lg transition-colors shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>ประเมินกฎหมายเพิ่ม</span>
          </button>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="ค้นหากฎหมาย ข้อกำหนด หรือผู้รับผิดชอบ..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-xs text-slate-500 font-medium">หมวดหมู่:</span>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-emerald-500 cursor-pointer"
          >
            <option value="ALL">ทุกหมวดหมู่กฎหมาย</option>
            <option value="กระทรวงคมนาคม">กระทรวงคมนาคม</option>
            <option value="กระทรวงแรงงาน">กระทรวงแรงงาน</option>
            <option value="กระทรวงอุตสาหกรรม">กระทรวงอุตสาหกรรม</option>
            <option value="กระทรวงพลังงาน">กระทรวงพลังงาน</option>
            <option value="กระทรวงสาธารณสุข">กระทรวงสาธารณสุข</option>
            <option value="กระทรวงทรัพยากรธรรมชาติและสิ่งแวดล้อม">กระทรวงทรัพยากรธรรมชาติและสิ่งแวดล้อม</option>
            <option value="กระทรวงมหาดไทย">กระทรวงมหาดไทย</option>
          </select>
        </div>
      </div>

      {/* Legal List Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left text-slate-700">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] tracking-wider border-b border-slate-200 font-semibold">
              <tr>
                <th className="py-3 px-4">หมวดหมู่ / ชื่อกฎหมาย</th>
                <th className="py-3 px-4">สาระสำคัญ / ข้อกำหนดตามกฎหมาย</th>
                <th className="py-3 px-3 text-center">สถานะสอดคล้อง</th>
                <th className="py-3 px-4">แผนงานปรับปรุง (Action Plan)</th>
                <th className="py-3 px-3">ผู้รับผิดชอบ / กำหนดเสร็จ</th>
                <th className="py-3 px-3 text-center">การจัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLegals.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 font-medium text-slate-900 max-w-xs">
                    <span className="text-[10px] text-sky-700 font-mono block font-bold">{item.id} • {item.category}</span>
                    <p className="font-semibold text-slate-900">{item.lawTitle}</p>
                  </td>

                  <td className="py-3 px-4 text-slate-700 max-w-sm">
                    <p>{item.requirement}</p>
                    {item.gapDetails && (
                      <p className="text-[11px] text-amber-700 mt-1 italic">ข้อสังเกต: {item.gapDetails}</p>
                    )}
                  </td>

                  <td className="py-3 px-3 text-center">
                    {getStatusBadge(item.status)}
                  </td>

                  <td className="py-3 px-4 text-slate-700 max-w-xs">
                    {item.actionPlan}
                  </td>

                  <td className="py-3 px-3 text-slate-700">
                    <div className="font-medium text-slate-900">{item.responsible}</div>
                    <div className="text-[10px] text-slate-500 flex items-center mt-0.5">
                      <Calendar className="w-3 h-3 mr-1 text-slate-400" />
                      {item.dueDate}
                    </div>
                  </td>

                  <td className="py-3 px-3 text-center">
                    <div className="flex items-center justify-center space-x-1.5">
                      <button
                        onClick={() => handleOpenEdit(item)}
                        title="แก้ไขรายการ"
                        className="p-1.5 bg-slate-100 hover:bg-slate-200 text-amber-700 rounded-lg transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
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

      {/* Add / Edit Legal Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 shadow-xl text-slate-900">
            <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
              <Scale className="w-5 h-5 text-sky-600 mr-2" />
              {editingItem ? 'แก้ไขรายการประเมินกฎหมาย SHE' : 'เพิ่มรายการประเมินกฎหมาย SHE'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">หมวดหมู่อย่างเป็นทางการ</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500 cursor-pointer"
                  >
                    <option value="กระทรวงคมนาคม">กระทรวงคมนาคม</option>
                    <option value="กระทรวงแรงงาน">กระทรวงแรงงาน</option>
                    <option value="กระทรวงอุตสาหกรรม">กระทรวงอุตสาหกรรม</option>
                    <option value="กระทรวงพลังงาน">กระทรวงพลังงาน</option>
                    <option value="กระทรวงสาธารณสุข">กระทรวงสาธารณสุข</option>
                    <option value="กระทรวงทรัพยากรธรรมชาติและสิ่งแวดล้อม">กระทรวงทรัพยากรธรรมชาติและสิ่งแวดล้อม</option>
                    <option value="กระทรวงมหาดไทย">กระทรวงมหาดไทย</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">ผลการประเมินสอดคล้อง</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ComplianceStatus)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500 cursor-pointer"
                  >
                    <option value="สอดคล้อง">สอดคล้อง (Conform)</option>
                    <option value="อยู่ระหว่างปรับปรุง">อยู่ระหว่างปรับปรุง</option>
                    <option value="ไม่สอดคล้อง">ไม่สอดคล้อง</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">ชื่อกฎหมาย / พระราชบัญญัติ / กฎกระทรวง *</label>
                <input
                  type="text"
                  required
                  placeholder="เช่น กฎกระทรวง กำหนดมาตรฐานเกี่ยวกับสารเคมี 2556"
                  value={lawTitle}
                  onChange={(e) => setLawTitle(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">สาระสำคัญ / ข้อกำหนดตามกฎหมาย *</label>
                <textarea
                  required
                  rows={2}
                  placeholder="เช่น จัดให้มี SDS ภาษาไทย และการสวมใส่ PPE"
                  value={requirement}
                  onChange={(e) => setRequirement(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">แผนงานปรับปรุง (Action Plan)</label>
                <textarea
                  rows={2}
                  placeholder="รายละเอียดแผนการดำเนินงานเพื่อให้สอดคล้อง 100%"
                  value={actionPlan}
                  onChange={(e) => setActionPlan(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">ผู้รับผิดชอบ</label>
                  <input
                    type="text"
                    placeholder="เช่น จป.วิชาชีพ"
                    value={responsible}
                    onChange={(e) => setResponsible(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">กำหนดเสร็จ (Due Date)</label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500"
                  />
                </div>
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
                  {editingItem ? 'บันทึกการแก้ไข' : 'บันทึกรายการกฎหมาย'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
