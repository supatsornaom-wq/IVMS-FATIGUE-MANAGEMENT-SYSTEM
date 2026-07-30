import React, { useState } from 'react';
import { 
  SearchCheck, 
  Plus, 
  Search, 
  CheckCircle2, 
  Clock, 
  Building, 
  Pencil, 
  Trash2,
  FileSpreadsheet,
  Printer,
  FileText,
  CheckSquare,
  X,
  Eye,
  Download,
  ShieldCheck,
  Sparkles,
  RotateCcw
} from 'lucide-react';
import { SafetyInspection, InspectionChecklistCategory } from '../types';
import { exportToStyledExcel } from '../utils/excelExporter';
import { SHEStorage, INITIAL_CHECKLIST_ITEMS } from '../utils/storage';

interface SafetyInspectionViewProps {
  inspections: SafetyInspection[];
  onAddInspection: (newInspection: SafetyInspection) => void;
  onUpdateInspection: (updatedInspection: SafetyInspection) => void;
  onDeleteInspection: (id: string) => void;
}

// Standard Checklist Items for Blank Form
const BLANK_CHECKLIST_ITEMS = [
  {
    category: '1. หมวดความปลอดภัยด้านอาคาร ทางเดิน และสภาพแวดล้อม (Building & Environment)',
    items: [
      '1.1 ทางเดิน สัญจรปราศจากสิ่งกีดขวาง ไม่มีคราบน้ำมัน/น้ำหยดลื่นบนพื้น',
      '1.2 พื้นผิวทำความสะอาดเรียบร้อย ไม่ชำรุด หรือเป็นแอ่งเสี่ยงสะดุดล้ม',
      '1.3 แสงสว่างเพียงพอต่อการทำงาน และป้ายเตือนความปลอดภัยชัดเจน',
      '1.4 การจัดเก็บสิ่งของเป็นระเบียบตามหลัก 5ส (สะสาง สะดวก สะอาด สุขลักษณะ สร้างนิสัย)'
    ]
  },
  {
    category: '2. หมวดความปลอดภัยเครื่องจักรและอุปกรณ์ไฟฟ้า (Machinery & Electrical Safety)',
    items: [
      '2.1 เครื่องจักรมีการ์ดป้องกันส่วนหมุน/ส่วนเคลื่อนไหว (Machine Guarding) สมบูรณ์',
      '2.2 ตู้ควบคุมไฟฟ้าปิดฝามิดชิด มีป้ายเตือนอันตรายไฟฟ้าแรงสูง และไม่มีสิ่งกีดขวางหน้าตู้',
      '2.3 สายไฟ สวิตช์ ปลั๊กไฟอยู่ในสภาพสมบูรณ์ ไม่แตกหัก ชำรุด หรือเปลือย',
      '2.4 มีการติดตั้งระบบสายดิน (Grounding) และอุปกรณ์ป้องกันไฟรั่ว (ELCB) ทำงานปกติ'
    ]
  },
  {
    category: '3. หมวดวัตถุอันตราย สารเคมี และถังบรรจุก๊าซ (Chemicals & Compressed Gas)',
    items: [
      '3.1 สารเคมีมีป้ายระบุชื่อ ชนิด และสัญลักษณ์เตือนอันตราย GHS ชัดเจน',
      '3.2 มีถาดรองรับสารเคมีหกพั่วซึม (Secondary Containment) สภาพดี',
      '3.3 มีเอกสารข้อมูลความปลอดภัยสารเคมี (SDS) ติดตั้งบริเวณใช้งานอ่านง่าย',
      '3.4 ท่อและถังก๊าซยึดตรึงมั่นคงด้วยโซ่/สายรัด ไม่เสี่ยงต่อการล้มลุก'
    ]
  },
  {
    category: '4. หมวดอุปกรณ์ป้องกันอันตรายส่วนบุคคล (PPE)',
    items: [
      '4.1 พนักงานสวมใส่ PPE ถูกต้องตามมาตรฐานความเสี่ยง (หมวก, แว่น, รองเท้าเซฟตี้ ฯลฯ)',
      '4.2 อุปกรณ์ PPE อยู่ในสภาพดี พร้อมใช้งาน และจัดเก็บสะอาดเป็นระเบียบ'
    ]
  },
  {
    category: '5. หมวดระบบอัคคีภัยและการรับมือเหตุฉุกเฉิน (Fire & Emergency Systems)',
    items: [
      '5.1 ถังดับเพลิงมีเกจวัดแรงดันอยู่ในแถบสีเขียว มีสลักล็อก และตรวจเช็คการ์ดประจำเดือน',
      '5.2 ทางออกฉุกเฉิน บันไดหนีไฟ และตู้สัญญาณแจ้งเหตุเพลิงไหม้ไม่มีสิ่งกีดขวาง',
      '5.3 ป้ายบอกทางหนีไฟและไฟส่องสว่างฉุกเฉิน (Emergency Light) สว่างปกติ',
      '5.4 กล่องปฐมพยาบาลมีเวชภัณฑ์ครบถ้วน ไม่หมดอายุ และหยิบใช้ได้สะดวก'
    ]
  },
  {
    category: '6. หมวดการควบคุมผู้รับเหมาและการทำงานเสี่ยงสูง (Contractor & High Risk Work)',
    items: [
      '6.1 งานเสี่ยงสูง (ความร้อน, ที่สูง, อับอากาศ) มีใบอนุญาตทำงาน (Work Permit) ครบถ้วน',
      '6.2 มีการกั้นเขตพื้นที่ทำงานเสี่ยงและติดป้ายเตือนอันตรายชัดเจน'
    ]
  },
  {
    category: '7. หมวดข่าวสารและการสื่อสารด้านความปลอดภัย (Safety News & Communication)',
    items: [
      '7.1 มีการจัดทำบอร์ดประชาสัมพันธ์/ติดประกาศข่าวสารความปลอดภัย (Safety News) ล่าสุด',
      '7.2 พนักงานได้รับการสื่อสารข้อมูลแจ้งเตือนอันตราย (Safety Alert) และระเบียบปฏิบัติใหม่',
      '7.3 มีการพูดคุยความปลอดภัยก่อนเริ่มงาน (Safety Talk / Talk Meeting / KYT) เป็นประจำ'
    ]
  }
];

export const SafetyInspectionView: React.FC<SafetyInspectionViewProps> = ({
  inspections,
  onAddInspection,
  onUpdateInspection,
  onDeleteInspection,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isBlankModalOpen, setIsBlankModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SafetyInspection | null>(null);

  // Checklist Categories & Items CRUD State
  const [checklistCategories, setChecklistCategories] = useState<InspectionChecklistCategory[]>(() => SHEStorage.getChecklist());
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editingCatName, setEditingCatName] = useState('');
  
  const [addingItemCatId, setAddingItemCatId] = useState<string | null>(null);
  const [newItemText, setNewItemText] = useState('');
  const [editingItemLocation, setEditingItemLocation] = useState<{ catId: string; itemIndex: number } | null>(null);
  const [editingItemText, setEditingItemText] = useState('');

  // Checklist CRUD Handlers
  const handleSaveNewCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    const newCat: InspectionChecklistCategory = {
      id: `chk-cat-${Date.now()}`,
      category: newCategoryName.trim(),
      items: [],
    };
    const updated = [...checklistCategories, newCat];
    setChecklistCategories(updated);
    SHEStorage.setChecklist(updated);
    setNewCategoryName('');
    setIsAddCategoryOpen(false);
  };

  const handleSaveEditCategory = (catId: string) => {
    if (!editingCatName.trim()) return;
    const updated = checklistCategories.map(c => c.id === catId ? { ...c, category: editingCatName.trim() } : c);
    setChecklistCategories(updated);
    SHEStorage.setChecklist(updated);
    setEditingCatId(null);
    setEditingCatName('');
  };

  const handleDeleteCategory = (catId: string) => {
    const updated = checklistCategories.filter(c => c.id !== catId);
    setChecklistCategories(updated);
    SHEStorage.setChecklist(updated);
  };

  const handleSaveNewItem = (catId: string) => {
    if (!newItemText.trim()) return;
    const updated = checklistCategories.map(c => {
      if (c.id === catId) {
        return { ...c, items: [...c.items, newItemText.trim()] };
      }
      return c;
    });
    setChecklistCategories(updated);
    SHEStorage.setChecklist(updated);
    setAddingItemCatId(null);
    setNewItemText('');
  };

  const handleSaveEditItem = (catId: string, itemIndex: number) => {
    if (!editingItemText.trim()) return;
    const updated = checklistCategories.map(c => {
      if (c.id === catId) {
        const newItems = [...c.items];
        newItems[itemIndex] = editingItemText.trim();
        return { ...c, items: newItems };
      }
      return c;
    });
    setChecklistCategories(updated);
    SHEStorage.setChecklist(updated);
    setEditingItemLocation(null);
    setEditingItemText('');
  };

  const handleDeleteItem = (catId: string, itemIndex: number) => {
    const updated = checklistCategories.map(c => {
      if (c.id === catId) {
        const newItems = c.items.filter((_, idx) => idx !== itemIndex);
        return { ...c, items: newItems };
      }
      return c;
    });
    setChecklistCategories(updated);
    SHEStorage.setChecklist(updated);
  };

  const handleResetChecklist = () => {
    setChecklistCategories(INITIAL_CHECKLIST_ITEMS);
    SHEStorage.setChecklist(INITIAL_CHECKLIST_ITEMS);
  };

  // Form State
  const [area, setArea] = useState('');
  const [inspector, setInspector] = useState('คณะกรรมการ คปอ.');
  const [category, setCategory] = useState('การตรวจความปลอดภัยประจำเดือน (Monthly Safety Audit)');
  const [totalCheck, setTotalCheck] = useState(40);
  const [passCheck, setPassCheck] = useState(38);
  const [findingDetails, setFindingDetails] = useState('');
  const [status, setStatus] = useState<'ดำเนินการเสร็จสิ้น' | 'กำลังดำเนินการ'>('ดำเนินการเสร็จสิ้น');

  const filteredInspections = inspections.filter(i => 
    i.area.toLowerCase().includes(searchTerm.toLowerCase()) ||
    i.inspector.toLowerCase().includes(searchTerm.toLowerCase()) ||
    i.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenAdd = () => {
    setEditingItem(null);
    setArea('');
    setInspector('คณะกรรมการ คปอ.');
    setCategory('การตรวจความปลอดภัยประจำเดือน (Monthly Safety Audit)');
    setTotalCheck(40);
    setPassCheck(38);
    setFindingDetails('');
    setStatus('ดำเนินการเสร็จสิ้น');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: SafetyInspection) => {
    setEditingItem(item);
    setArea(item.area);
    setInspector(item.inspector);
    setCategory(item.category);
    setTotalCheck(item.totalCheck);
    setPassCheck(item.passCheck);
    setFindingDetails(item.findingDetails);
    setStatus(item.status);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    onDeleteInspection(id);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!area || !findingDetails) {
      alert('กรุณากรอกพื้นที่ที่ตรวจและรายละเอียดข้อพบเห็น');
      return;
    }

    const scorePercentage = totalCheck > 0 ? Math.round((passCheck / totalCheck) * 100) : 100;

    if (editingItem) {
      const updatedRecord: SafetyInspection = {
        ...editingItem,
        area,
        inspector,
        category,
        totalCheck,
        passCheck,
        scorePercentage,
        findingDetails,
        status,
      };
      onUpdateInspection(updatedRecord);
    } else {
      const today = new Date();
      const dateStr = today.toISOString().split('T')[0];
      const monthStr = dateStr.slice(0, 7);

      const newRecord: SafetyInspection = {
        id: `INS-${today.getFullYear()}-${String(inspections.length + 1).padStart(2, '0')}`,
        date: dateStr,
        month: monthStr,
        area,
        inspector,
        category,
        totalCheck,
        passCheck,
        scorePercentage,
        findingDetails,
        status,
      };

      onAddInspection(newRecord);
    }

    setIsModalOpen(false);
  };

  // Export to Styled Excel Spreadsheet
  const handleExportExcel = () => {
    const totalRecords = filteredInspections.length;
    const avgScore = totalRecords > 0 
      ? Math.round(filteredInspections.reduce((acc, curr) => acc + curr.scorePercentage, 0) / totalRecords)
      : 0;
    const completedCount = filteredInspections.filter(i => i.status === 'ดำเนินการเสร็จสิ้น').length;

    const headers = [
      'รหัสการตรวจ',
      'วันที่ตรวจ',
      'พื้นที่เข้าตรวจ (Area)',
      'ทีมผู้ตรวจ',
      'หมวดหมู่การตรวจ',
      'ผลการตรวจ (ผ่าน/ทั้งหมด)',
      'คะแนนประเมิน (%)',
      'รายละเอียดข้อพบเห็นและการแก้ไข',
      'สถานะการดำเนินการ',
    ];

    const rows = filteredInspections.map((item) => {
      let badgeStyle: 'success' | 'warning' | 'danger' = 'success';
      if (item.scorePercentage < 80) badgeStyle = 'danger';
      else if (item.scorePercentage < 90) badgeStyle = 'warning';

      return [
        { text: item.id, align: 'center' as const, isBold: true },
        { text: item.date, align: 'center' as const },
        { text: item.area, isBold: true },
        item.inspector,
        item.category,
        { text: `${item.passCheck} / ${item.totalCheck} ข้อ`, align: 'center' as const },
        { text: `${item.scorePercentage}%`, badgeStyle, align: 'center' as const },
        item.findingDetails,
        { text: item.status, badgeStyle: item.status === 'ดำเนินการเสร็จสิ้น' ? 'success' as const : 'warning' as const, align: 'center' as const },
      ];
    });

    exportToStyledExcel(
      `Safety_Inspection_Report_${new Date().toISOString().split('T')[0]}`,
      'รายงานผลการตรวจประเมินความปลอดภัย สภาพแวดล้อม และ 5ส (Safety Inspection Report)',
      [
        {
          title: 'รายการบันทึกการตรวจประเมินความปลอดภัยประจำพื้นที่',
          headers,
          rows,
        },
      ],
      [
        { label: 'จำนวนครั้งที่ตรวจ', value: totalRecords },
        { label: 'คะแนนเฉลี่ยรวม', value: `${avgScore}%` },
        { label: 'แก้ไขเสร็จสิ้นแล้ว', value: completedCount },
      ]
    );
  };

  // Print Safety Inspection Summary Report (PDF)
  const handlePrintReport = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('เบราว์เซอร์บล็อกหน้าต่างใหม่ กรุณายกเลิกบล็อกป๊อปอัป');
      return;
    }

    const totalRecords = filteredInspections.length;
    const avgScore = totalRecords > 0 
      ? Math.round(filteredInspections.reduce((acc, curr) => acc + curr.scorePercentage, 0) / totalRecords)
      : 0;
    const completedCount = filteredInspections.filter(i => i.status === 'ดำเนินการเสร็จสิ้น').length;

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="th">
      <head>
        <meta charset="UTF-8">
        <title>รายงานผลการตรวจประเมินความปลอดภัย สภาพแวดล้อม และ 5ส</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;600;700&display=swap');
          body {
            font-family: 'Sarabun', sans-serif;
            color: #1e293b;
            margin: 20px;
            padding: 0;
            font-size: 13px;
            line-height: 1.5;
          }
          .header {
            text-align: center;
            border-bottom: 2px solid #0f172a;
            padding-bottom: 12px;
            margin-bottom: 20px;
          }
          .header h1 {
            margin: 0;
            font-size: 20px;
            color: #0f172a;
          }
          .header p {
            margin: 4px 0 0 0;
            font-size: 12px;
            color: #475569;
          }
          .summary-cards {
            display: flex;
            gap: 15px;
            margin-bottom: 20px;
          }
          .card {
            flex: 1;
            border: 1px solid #cbd5e1;
            border-radius: 6px;
            padding: 10px 14px;
            background-color: #f8fafc;
          }
          .card-title {
            font-size: 11px;
            color: #64748b;
            text-transform: uppercase;
            font-weight: 600;
          }
          .card-value {
            font-size: 20px;
            font-weight: 700;
            color: #0f172a;
            margin-top: 4px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
          }
          th, td {
            border: 1px solid #cbd5e1;
            padding: 8px 10px;
            text-align: left;
          }
          th {
            background-color: #0f172a;
            color: #ffffff;
            font-size: 11px;
            font-weight: 600;
            text-transform: uppercase;
          }
          tr:nth-child(even) {
            background-color: #f8fafc;
          }
          .badge-pass {
            color: #15803d;
            font-weight: 700;
          }
          .badge-warn {
            color: #b45309;
            font-weight: 700;
          }
          .signatures {
            display: flex;
            justify-content: space-between;
            margin-top: 40px;
            page-break-inside: avoid;
          }
          .sig-box {
            width: 30%;
            text-align: center;
          }
          .sig-line {
            border-bottom: 1px dotted #475569;
            margin-bottom: 8px;
            height: 45px;
          }
          @media print {
            body { margin: 10mm; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="no-print" style="margin-bottom: 15px; text-align: right;">
          <button onclick="window.print()" style="background:#059669; color:white; border:none; padding:8px 16px; border-radius:4px; font-weight:bold; cursor:pointer;">
            🖨️ พิมพ์เอกสาร / บันทึกเป็น PDF
          </button>
        </div>

        <div class="header">
          <h1>รายงานสรุปผลการตรวจประเมินความปลอดภัย สภาพแวดล้อม และ 5ส (Safety Inspection)</h1>
          <p>หน่วยงานความปลอดภัย อาชีวอนามัย และสภาพแวดล้อมในการทำงาน (SHE Department) | ออกรายงานวันที่: ${new Date().toLocaleDateString('th-TH')}</p>
        </div>

        <div class="summary-cards">
          <div class="card">
            <div class="card-title">รอบการตรวจทั้งหมด</div>
            <div class="card-value">${totalRecords} รายการ</div>
          </div>
          <div class="card">
            <div class="card-title">คะแนนความปลอดภัยเฉลี่ย</div>
            <div class="card-value">${avgScore}%</div>
          </div>
          <div class="card">
            <div class="card-title">แก้ไขเสร็จสิ้นแล้ว</div>
            <div class="card-value" style="color:#15803d;">${completedCount} / ${totalRecords} รายการ</div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width: 10%;">วันที่ / รหัส</th>
              <th style="width: 18%;">พื้นที่เข้าตรวจ (Area)</th>
              <th style="width: 18%;">ประเภทการตรวจ</th>
              <th style="width: 12%; text-align: center;">คะแนน (%)</th>
              <th style="width: 30%;">ข้อพบเห็นและการแก้ไข</th>
              <th style="width: 12%; text-align: center;">สถานะ</th>
            </tr>
          </thead>
          <tbody>
            ${filteredInspections.map(item => `
              <tr>
                <td><b>${item.date}</b><br><span style="font-size:10px; color:#64748b;">${item.id}</span></td>
                <td><b>${item.area}</b><br><span style="font-size:10px; color:#64748b;">ผู้ตรวจ: ${item.inspector}</span></td>
                <td>${item.category}</td>
                <td style="text-align: center;" class="${item.scorePercentage >= 85 ? 'badge-pass' : 'badge-warn'}">
                  ${item.scorePercentage}%<br>
                  <span style="font-size:10px; color:#64748b;">(${item.passCheck}/${item.totalCheck} ข้อ)</span>
                </td>
                <td>${item.findingDetails}</td>
                <td style="text-align: center;">
                  ${item.status === 'ดำเนินการเสร็จสิ้น' 
                    ? '<span style="color:#15803d; font-weight:bold;">เสร็จสิ้น</span>' 
                    : '<span style="color:#b45309; font-weight:bold;">กำลังดำเนินการ</span>'}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="signatures">
          <div class="sig-box">
            <div class="sig-line"></div>
            <p><b>( ........................................................... )</b></p>
            <p style="margin:2px 0;">ผู้จัดทำรายงาน / ทีมผู้ตรวจประเมิน</p>
            <p style="font-size:11px; color:#64748b;">วันที่ ........ / ........ / .............</p>
          </div>
          <div class="sig-box">
            <div class="sig-line"></div>
            <p><b>( ........................................................... )</b></p>
            <p style="margin:2px 0;">เจ้าหน้าที่ความปลอดภัย (จป.วิชาชีพ)</p>
            <p style="font-size:11px; color:#64748b;">วันที่ ........ / ........ / .............</p>
          </div>
          <div class="sig-box">
            <div class="sig-line"></div>
            <p><b>( ........................................................... )</b></p>
            <p style="margin:2px 0;">ประธาน คปอ. / ผู้ช่วยผู้จัดการโรงงาน</p>
            <p style="font-size:11px; color:#64748b;">วันที่ ........ / ........ / .............</p>
          </div>
        </div>
      </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  // Print Single Inspection Record
  const handlePrintSingleRecord = (item: SafetyInspection) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('เบราว์เซอร์บล็อกหน้าต่างใหม่ กรุณายกเลิกบล็อกป๊อปอัป');
      return;
    }

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="th">
      <head>
        <meta charset="UTF-8">
        <title>ใบบันทึกผลการตรวจประเมินความปลอดภัย - ${item.id}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;600;700&display=swap');
          body { font-family: 'Sarabun', sans-serif; color: #0f172a; margin: 25px; font-size: 13px; line-height: 1.6; }
          .header { text-align: center; border-bottom: 2px solid #0f172a; padding-bottom: 10px; margin-bottom: 20px; }
          .header h2 { margin: 0; font-size: 18px; color: #0f172a; }
          .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 20px; background: #f8fafc; border: 1px solid #e2e8f0; padding: 12px; border-radius: 8px; }
          .meta-item strong { color: #475569; }
          .box { border: 1px solid #cbd5e1; border-radius: 6px; padding: 12px; margin-bottom: 16px; background: #fff; }
          .box-title { font-weight: bold; color: #0f172a; font-size: 14px; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px; margin-bottom: 8px; }
          .score-box { font-size: 24px; font-weight: bold; color: ${item.scorePercentage >= 85 ? '#15803d' : '#b45309'}; text-align: center; padding: 12px; background: #f0fdf4; border-radius: 8px; border: 1px solid #bbf7d0; }
          .signatures { display: flex; justify-content: space-between; margin-top: 40px; }
          .sig-box { width: 45%; text-align: center; }
          .sig-line { border-bottom: 1px dotted #475569; margin-bottom: 8px; height: 50px; }
          @media print { .no-print { display: none; } body { margin: 10mm; } }
        </style>
      </head>
      <body>
        <div class="no-print" style="margin-bottom: 15px; text-align: right;">
          <button onclick="window.print()" style="background:#059669; color:white; border:none; padding:8px 16px; border-radius:4px; font-weight:bold; cursor:pointer;">
            🖨️ พิมพ์เอกสาร / บันทึกเป็น PDF
          </button>
        </div>

        <div class="header">
          <h2>ใบบันทึกผลการตรวจประเมินความปลอดภัย อาชีวอนามัย และ 5ส</h2>
          <p style="margin:2px 0; font-size:12px; color:#64748b;">รหัสอ้างอิง: ${item.id} | SHE Inspection Record</p>
        </div>

        <div class="meta-grid">
          <div class="meta-item"><strong>วันที่ตรวจ:</strong> ${item.date}</div>
          <div class="meta-item"><strong>พื้นที่เข้าตรวจ:</strong> ${item.area}</div>
          <div class="meta-item"><strong>หมวดหมู่การตรวจ:</strong> ${item.category}</div>
          <div class="meta-item"><strong>คณะผู้ตรวจประเมิน:</strong> ${item.inspector}</div>
        </div>

        <div class="score-box">
          คะแนนที่ได้: ${item.scorePercentage}% 
          <span style="font-size:14px; font-weight:normal; color:#475569;">(${item.passCheck} จากทั้งหมด ${item.totalCheck} หัวข้อ)</span>
        </div>

        <div class="box" style="margin-top:16px;">
          <div class="box-title">รายละเอียดข้อพบเห็นและมาตรการแก้ไข (Findings & Actions)</div>
          <p style="white-space: pre-line; margin:0;">${item.findingDetails}</p>
        </div>

        <div class="box">
          <div class="box-title">สถานะการดำเนินงาน (Status)</div>
          <p style="margin:0;">
            <strong>สถานะปัจจุบัน:</strong> 
            <span style="color: ${item.status === 'ดำเนินการเสร็จสิ้น' ? '#15803d' : '#b45309'}; font-weight:bold;">
              ${item.status}
            </span>
          </p>
        </div>

        <div class="signatures">
          <div class="sig-box">
            <div class="sig-line"></div>
            <p><b>( ........................................................... )</b></p>
            <p>ผู้ตรวจประเมินความปลอดภัย</p>
          </div>
          <div class="sig-box">
            <div class="sig-line"></div>
            <p><b>( ........................................................... )</b></p>
            <p>เจ้าหน้าที่ความปลอดภัย (จป.วิชาชีพ)</p>
          </div>
        </div>
      </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  // Print Blank Safety Inspection Checklist Form (แบบฟอร์มตรวจเปล่าสำหรับติ๊กตรวจด้วยมือ)
  const handlePrintBlankChecklist = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('เบราว์เซอร์บล็อกหน้าต่างใหม่ กรุณายกเลิกบล็อกป๊อปอัป');
      return;
    }

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="th">
      <head>
        <meta charset="UTF-8">
        <title>แบบฟอร์มตรวจประเมินความปลอดภัย สภาพแวดล้อม และ 5ส (Blank Inspection Checklist)</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;600;700&display=swap');
          body {
            font-family: 'Sarabun', sans-serif;
            color: #0f172a;
            margin: 15px;
            padding: 0;
            font-size: 12px;
            line-height: 1.4;
          }
          .header-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 12px;
          }
          .header-table td {
            border: 1px solid #0f172a;
            padding: 6px 10px;
          }
          .doc-title {
            text-align: center;
            font-size: 15px;
            font-weight: bold;
          }
          .doc-no {
            font-size: 10px;
            text-align: right;
            color: #475569;
          }
          .info-box {
            border: 1px solid #0f172a;
            padding: 8px 12px;
            margin-bottom: 12px;
            background: #fafafa;
          }
          .info-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 6px;
          }
          .info-row:last-child {
            margin-bottom: 0;
          }
          .dotted-line {
            border-bottom: 1px dotted #0f172a;
            display: inline-block;
            min-width: 150px;
          }
          table.checklist {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 15px;
          }
          table.checklist th, table.checklist td {
            border: 1px solid #0f172a;
            padding: 6px 8px;
            vertical-align: middle;
          }
          table.checklist th {
            background-color: #f1f5f9;
            font-size: 11px;
            font-weight: bold;
            text-align: center;
          }
          .cat-header {
            background-color: #e2e8f0;
            font-weight: bold;
            font-size: 11px;
          }
          .checkbox-cell {
            text-align: center;
            width: 45px;
          }
          .box-square {
            display: inline-block;
            width: 13px;
            height: 13px;
            border: 1px solid #0f172a;
            border-radius: 2px;
          }
          .summary-box {
            border: 1px solid #0f172a;
            padding: 8px 12px;
            margin-top: 10px;
            background-color: #fafafa;
            page-break-inside: avoid;
          }
          .signatures {
            display: flex;
            justify-content: space-between;
            margin-top: 25px;
            page-break-inside: avoid;
          }
          .sig-box {
            width: 31%;
            text-align: center;
          }
          .sig-line {
            border-bottom: 1px dotted #0f172a;
            margin-bottom: 6px;
            height: 40px;
          }
          @media print {
            .no-print { display: none; }
            body { margin: 8mm; }
          }
        </style>
      </head>
      <body>

        <div class="no-print" style="margin-bottom: 12px; text-align: right;">
          <button onclick="window.print()" style="background:#059669; color:white; border:none; padding:8px 18px; border-radius:4px; font-weight:bold; cursor:pointer; font-size:13px;">
            🖨️ พิมพ์แบบฟอร์ม / บันทึกเป็น PDF
          </button>
        </div>

        <table class="header-table">
          <tr>
            <td style="width:20%; text-align:center; font-weight:bold;">
              SHE CENTER
            </td>
            <td class="doc-title" style="width:60%;">
              แบบฟอร์มตรวจประเมินความปลอดภัย สภาพแวดล้อม และ 5ส<br>
              <span style="font-size:11px; font-weight:normal;">(Safety, Health, Environment & 5S Field Checklist)</span>
            </td>
            <td class="doc-no" style="width:20%;">
              <b>รหัสเอกสาร:</b> SHE-FM-INS-001<br>
              <b>แก้ไขครั้งที่:</b> 02<br>
              <b>วันที่บังคับใช้:</b> 01/01/2026
            </td>
          </tr>
        </table>

        <div class="info-box">
          <div class="info-row">
            <div><strong>วันที่เข้าตรวจ:</strong> ....................................................</div>
            <div><strong>เวลาที่ตรวจ:</strong> ......... : ......... น.</div>
            <div><strong>แผนกผู้รับผิดชอบพื้นที่:</strong> ....................................................</div>
          </div>
          <div class="info-row" style="margin-top:6px;">
            <div style="flex:1;"><strong>พื้นที่/อาคารที่ตรวจ:</strong> ........................................................................................................................................................</div>
          </div>
          <div class="info-row" style="margin-top:6px;">
            <div style="flex:1;"><strong>รายชื่อผู้ตรวจประเมิน:</strong> 1) ......................................................... 2) ......................................................... 3) .........................................................</div>
          </div>
        </div>

        <table class="checklist">
          <thead>
            <tr>
              <th style="width: 50%;">หัวข้อการตรวจประเมินความปลอดภัยและ 5ส</th>
              <th style="width: 7%;">ผ่าน</th>
              <th style="width: 7%;">ไม่ผ่าน</th>
              <th style="width: 7%;">N/A</th>
              <th style="width: 29%;">รายละเอียดข้อพบเห็น / สิ่งที่ต้องแก้ไข</th>
            </tr>
          </thead>
          <tbody>
            ${checklistCategories.map(cat => `
              <tr class="cat-header">
                <td colspan="5">${cat.category}</td>
              </tr>
              ${cat.items.map(item => `
                <tr>
                  <td>${item}</td>
                  <td class="checkbox-cell"><span class="box-square"></span></td>
                  <td class="checkbox-cell"><span class="box-square"></span></td>
                  <td class="checkbox-cell"><span class="box-square"></span></td>
                  <td></td>
                </tr>
              `).join('')}
            `).join('')}
          </tbody>
        </table>

        <div class="summary-box">
          <table style="width:100%; border-collapse:collapse; font-size:11px;">
            <tr>
              <td style="width:25%;"><strong>จำนวนข้อที่ตรวจทั้งหมด:</strong> .......... ข้อ</td>
              <td style="width:25%;"><strong>จำนวนข้อที่ผ่านเกณฑ์:</strong> .......... ข้อ</td>
              <td style="width:25%;"><strong>คะแนนรวมเปอร์เซ็นต์:</strong> .......... %</td>
              <td style="width:25%;">
                <strong>ผลสรุปการประเมิน:</strong><br>
                <span class="box-square" style="vertical-align:middle;"></span> ผ่านเกณฑ์ (≥85%) &nbsp;&nbsp;
                <span class="box-square" style="vertical-align:middle;"></span> ไม่ผ่านเกณฑ์
              </td>
            </tr>
          </table>
        </div>

        <div class="signatures">
          <div class="sig-box">
            <div class="sig-line"></div>
            <p><b>( ........................................................... )</b></p>
            <p style="margin:2px 0;">ผู้ตรวจประเมินความปลอดภัย</p>
            <p style="font-size:10px; color:#475569;">วันที่ ........ / ........ / .............</p>
          </div>
          <div class="sig-box">
            <div class="sig-line"></div>
            <p><b>( ........................................................... )</b></p>
            <p style="margin:2px 0;">หัวหน้าแผนกผู้รับการตรวจ</p>
            <p style="font-size:10px; color:#475569;">วันที่ ........ / ........ / .............</p>
          </div>
          <div class="sig-box">
            <div class="sig-line"></div>
            <p><b>( ........................................................... )</b></p>
            <p style="margin:2px 0;">เจ้าหน้าที่ความปลอดภัย (จป.วิชาชีพ)</p>
            <p style="font-size:10px; color:#475569;">วันที่ ........ / ........ / .............</p>
          </div>
        </div>

      </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center">
            <SearchCheck className="w-5 h-5 text-emerald-600 mr-2" />
            1. Safety Inspection (การตรวจประเมินความปลอดภัยและ 5ส)
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            การตรวจตราความปลอดภัยประจำเดือน (Safety Audit) บันทึกคะแนน ข้อพบเห็น และส่งออกพิมพ์แบบฟอร์มตรวจความปลอดภัย
          </p>
        </div>

        {/* Top Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Print Blank Form Button */}
          <button
            onClick={() => setIsBlankModalOpen(true)}
            className="inline-flex items-center space-x-1.5 bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 text-xs font-semibold px-3 py-2 rounded-lg transition-colors cursor-pointer shadow-sm"
            title="พิมพ์แบบฟอร์มตรวจเปล่าสำหรับนำไปติ๊กตรวจด้วยมือ"
          >
            <CheckSquare className="w-4 h-4 text-sky-600" />
            <span>แบบฟอร์มเปล่า (ติ๊กตรวจ)</span>
          </button>

          {/* Export Excel Button */}
          <button
            onClick={handleExportExcel}
            className="inline-flex items-center space-x-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold px-3 py-2 rounded-lg transition-colors cursor-pointer shadow-sm"
            title="ส่งออกรายการตรวจความปลอดภัยเป็น Excel CSV"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>ส่งออก Excel</span>
          </button>

          {/* Print Summary PDF Report */}
          <button
            onClick={handlePrintReport}
            className="inline-flex items-center space-x-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-semibold px-3 py-2 rounded-lg transition-colors cursor-pointer shadow-sm"
            title="พิมพ์รายงานสรุปเป็น PDF"
          >
            <Printer className="w-4 h-4 text-amber-600" />
            <span>พิมพ์รายงาน PDF</span>
          </button>

          {/* Add Record Button */}
          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3.5 py-2 rounded-lg transition-colors shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>บันทึกผลการตรวจ</span>
          </button>
        </div>
      </div>

      {/* List & Search */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="ค้นหาพื้นที่ตรวจ, ผู้ตรวจ หรือหมวดหมู่..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
            />
          </div>
          <span className="text-xs text-slate-500 font-medium">ทั้งหมด {filteredInspections.length} รอบการตรวจ</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left text-slate-700">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] tracking-wider border-b border-slate-200 font-semibold">
              <tr>
                <th className="py-3 px-4">วันที่ / รหัส</th>
                <th className="py-3 px-3">พื้นที่ที่เข้าตรวจ (Area)</th>
                <th className="py-3 px-4">ประเภทการตรวจ</th>
                <th className="py-3 px-3 text-center">คะแนนความปลอดภัย (%)</th>
                <th className="py-3 px-4">ข้อพบเห็นและการแก้ไข (Findings & Actions)</th>
                <th className="py-3 px-3 text-center">สถานะ</th>
                <th className="py-3 px-3 text-center">การจัดการ / พิมพ์</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredInspections.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 font-mono font-medium text-slate-900">
                    <div>{item.date}</div>
                    <span className="text-[10px] text-slate-500 font-bold">{item.id}</span>
                  </td>

                  <td className="py-3 px-3 font-semibold text-slate-900">
                    <div className="flex items-center">
                      <Building className="w-3.5 h-3.5 mr-1 text-slate-500" />
                      {item.area}
                    </div>
                    <div className="text-[10px] text-slate-500 font-normal mt-0.5">ผู้ตรวจ: {item.inspector}</div>
                  </td>

                  <td className="py-3 px-4 text-slate-700">
                    {item.category}
                  </td>

                  <td className="py-3 px-3 text-center">
                    <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-black border ${
                      item.scorePercentage >= 95
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : item.scorePercentage >= 85
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-rose-50 text-rose-800 border-rose-200'
                    }`}>
                      {item.scorePercentage}%
                    </span>
                    <div className="text-[10px] text-slate-500 mt-0.5">
                      {item.passCheck}/{item.totalCheck} ข้อ
                    </div>
                  </td>

                  <td className="py-3 px-4 text-slate-700 max-w-sm">
                    {item.findingDetails}
                  </td>

                  <td className="py-3 px-3 text-center">
                    {item.status === 'ดำเนินการเสร็จสิ้น' ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-600" />
                        เสร็จสิ้น
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                        <Clock className="w-3 h-3 mr-1 text-amber-600" />
                        กำลังดำเนินการ
                      </span>
                    )}
                  </td>

                  <td className="py-3 px-3 text-center">
                    <div className="flex items-center justify-center space-x-1.5">
                      <button
                        onClick={() => handlePrintSingleRecord(item)}
                        title="พิมพ์ใบบันทึกผลตรวจเฉพาะรายการนี้"
                        className="p-1.5 bg-slate-100 hover:bg-slate-200 text-sky-700 rounded-lg transition-colors cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                      </button>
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

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 shadow-xl text-slate-900">
            <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
              <SearchCheck className="w-5 h-5 text-emerald-600 mr-2" />
              {editingItem ? 'แก้ไขผลการตรวจประเมินความปลอดภัย' : 'บันทึกผลการตรวจประเมินความปลอดภัย'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 font-medium mb-1">พื้นที่เข้าตรวจ (Area) *</label>
                <input
                  type="text"
                  required
                  placeholder="เช่น อาคารโรงงาน 1 / คลังสินค้า"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">ทีมผู้ตรวจประเมิน</label>
                  <input
                    type="text"
                    value={inspector}
                    onChange={(e) => setInspector(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">ประเภทการตรวจ</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500 cursor-pointer"
                  >
                    <option value="การตรวจความปลอดภัยประจำเดือน (Monthly Safety Audit)">การตรวจความปลอดภัยประจำเดือน</option>
                    <option value="การตรวจ 5ส และความปลอดภัย">การตรวจ 5ส และความปลอดภัย</option>
                    <option value="การตรวจความปลอดภัยระบบอัคคีภัย">การตรวจความปลอดภัยระบบอัคคีภัย</option>
                    <option value="การตรวจไซต์งานผู้รับเหมา">การตรวจไซต์งานผู้รับเหมา</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">จำนวนข้อที่ตรวจทั้งหมด</label>
                  <input
                    type="number"
                    value={totalCheck}
                    onChange={(e) => setTotalCheck(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">จำนวนข้อที่ผ่านเกณฑ์</label>
                  <input
                    type="number"
                    value={passCheck}
                    onChange={(e) => setPassCheck(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">รายละเอียดข้อพบเห็นและการแก้ไข (Findings) *</label>
                <textarea
                  required
                  rows={3}
                  placeholder="เช่น พบสายไฟชำรุด 1 จุด ได้แก้ไขเปลี่ยนใหม่เรียบร้อย"
                  value={findingDetails}
                  onChange={(e) => setFindingDetails(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">สถานะ</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as 'ดำเนินการเสร็จสิ้น' | 'กำลังดำเนินการ')}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-900 focus:outline-none focus:border-emerald-500 cursor-pointer"
                >
                  <option value="ดำเนินการเสร็จสิ้น">ดำเนินการเสร็จสิ้น</option>
                  <option value="กำลังดำเนินการ">กำลังดำเนินการ</option>
                </select>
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
                  {editingItem ? 'บันทึกการแก้ไข' : 'บันทึกผลการตรวจ'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Preview Blank Form Modal */}
      {isBlankModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-3xl w-full p-6 shadow-2xl text-slate-900 my-6">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-200">
              <div className="flex items-center space-x-2">
                <CheckSquare className="w-6 h-6 text-sky-600" />
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    ตัวอย่างแบบฟอร์มตรวจประเมินความปลอดภัยเปล่า (Blank Inspection Checklist)
                  </h3>
                  <p className="text-xs text-slate-500">
                    พิมพ์เอกสารลงกระดาษเพื่อให้นำไปติ๊กตรวจความปลอดภัยและ 5ส ในพื้นที่จริง
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsBlankModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Checklist Overview Preview & Interactive Editor */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs space-y-4 max-h-[60vh] overflow-y-auto">
              <div className="bg-white border border-slate-200 rounded-lg p-3 text-slate-800 flex flex-wrap items-center justify-between gap-2 shadow-sm">
                <div>
                  <div className="font-bold text-sky-700 text-sm">จัดการหัวข้อและรายการตรวจความปลอดภัย SHE & 5S</div>
                  <p className="text-slate-500 text-[11px]">
                    คุณสามารถแก้ไข ลบ หรือเพิ่มหัวข้อหลักและข้อตรวจย่อยเพิ่มเติมได้ตลอดเวลา (ระบบบันทึกอัตโนมัติ)
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setIsAddCategoryOpen(true)}
                    className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center space-x-1 cursor-pointer transition-colors shadow-sm"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>เพิ่มหมวดหมู่ใหม่</span>
                  </button>
                  <button
                    onClick={handleResetChecklist}
                    className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-lg text-xs flex items-center space-x-1 cursor-pointer transition-colors font-medium"
                    title="คืนค่าหมวดหมู่มาตรฐานเริ่มต้น"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>รีเซ็ตมาตรฐาน</span>
                  </button>
                </div>
              </div>

              {/* Add Category Form */}
              {isAddCategoryOpen && (
                <form onSubmit={handleSaveNewCategory} className="bg-indigo-50 border border-indigo-200 rounded-lg p-3 space-y-2">
                  <div className="font-semibold text-indigo-900 text-xs">เพิ่มหมวดหมู่ความปลอดภัยใหม่ (หัวข้อหลัก)</div>
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      placeholder="เช่น 8. หมวดการจัดการขยะและสิ่งแวดล้อม..."
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      className="flex-1 bg-white border border-indigo-300 rounded-lg px-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"
                      required
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg cursor-pointer"
                    >
                      บันทึก
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsAddCategoryOpen(false)}
                      className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg cursor-pointer"
                    >
                      ยกเลิก
                    </button>
                  </div>
                </form>
              )}

              {checklistCategories.map((cat) => (
                <div key={cat.id} className="bg-white border border-slate-200 rounded-lg p-3 space-y-2 shadow-sm">
                  {/* Category Header */}
                  <div className="flex items-center justify-between">
                    {editingCatId === cat.id ? (
                      <div className="flex items-center space-x-2 flex-1 mr-2">
                        <input
                          type="text"
                          value={editingCatName}
                          onChange={(e) => setEditingCatName(e.target.value)}
                          className="flex-1 bg-slate-50 border border-slate-300 rounded p-1 text-xs text-slate-900"
                        />
                        <button
                          onClick={() => handleSaveEditCategory(cat.id)}
                          className="px-2 py-1 bg-emerald-600 text-white text-[11px] rounded font-semibold cursor-pointer"
                        >
                          บันทึก
                        </button>
                        <button
                          onClick={() => setEditingCatId(null)}
                          className="px-2 py-1 bg-slate-200 text-slate-700 text-[11px] rounded cursor-pointer"
                        >
                          ยกเลิก
                        </button>
                      </div>
                    ) : (
                      <h4 className="font-semibold text-xs text-emerald-700 flex items-center">
                        <span>{cat.category}</span>
                      </h4>
                    )}

                    <div className="flex items-center space-x-1 shrink-0">
                      {editingCatId !== cat.id && (
                        <>
                          <button
                            onClick={() => {
                              setEditingCatId(cat.id);
                              setEditingCatName(cat.category);
                            }}
                            className="p-1 hover:bg-slate-100 text-slate-400 hover:text-amber-600 rounded transition-colors cursor-pointer"
                            title="แก้ไขชื่อหมวดหมู่"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteCategory(cat.id)}
                            className="p-1 hover:bg-slate-100 text-slate-400 hover:text-rose-600 rounded transition-colors cursor-pointer"
                            title="ลบหมวดหมู่นี้"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Checklist Items */}
                  <ul className="space-y-1.5 pl-2">
                    {cat.items.map((itemText, iIdx) => {
                      const isEditingThisItem = editingItemLocation?.catId === cat.id && editingItemLocation?.itemIndex === iIdx;

                      return (
                        <li key={iIdx} className="text-slate-700 flex items-start justify-between group space-x-2 bg-slate-50 p-1.5 rounded border border-slate-200/80">
                          {isEditingThisItem ? (
                            <div className="flex items-center space-x-2 w-full">
                              <input
                                type="text"
                                value={editingItemText}
                                onChange={(e) => setEditingItemText(e.target.value)}
                                className="flex-1 bg-white border border-slate-300 rounded p-1 text-xs text-slate-900"
                              />
                              <button
                                onClick={() => handleSaveEditItem(cat.id, iIdx)}
                                className="px-2 py-0.5 bg-emerald-600 text-white text-[10px] rounded cursor-pointer"
                              >
                                บันทึก
                              </button>
                              <button
                                onClick={() => setEditingItemLocation(null)}
                                className="px-2 py-0.5 bg-slate-200 text-slate-700 text-[10px] rounded cursor-pointer"
                              >
                                ยกเลิก
                              </button>
                            </div>
                          ) : (
                            <>
                              <div className="flex items-start space-x-2">
                                <span className="w-3.5 h-3.5 rounded border border-slate-300 bg-white shrink-0 mt-0.5"></span>
                                <span className="text-[11px] leading-snug">{itemText}</span>
                              </div>
                              <div className="flex items-center space-x-1 shrink-0 opacity-80 group-hover:opacity-100">
                                <button
                                  onClick={() => {
                                    setEditingItemLocation({ catId: cat.id, itemIndex: iIdx });
                                    setEditingItemText(itemText);
                                  }}
                                  className="p-1 hover:bg-slate-200 text-slate-400 hover:text-amber-700 rounded cursor-pointer"
                                  title="แก้ไขข้อความ"
                                >
                                  <Pencil className="w-3 h-3" />
                                </button>
                                <button
                                  onClick={() => handleDeleteItem(cat.id, iIdx)}
                                  className="p-1 hover:bg-slate-200 text-slate-400 hover:text-rose-700 rounded cursor-pointer"
                                  title="ลบข้อตรวจนี้"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </>
                          )}
                        </li>
                      );
                    })}
                  </ul>

                  {/* Add Item Button & Form */}
                  {addingItemCatId === cat.id ? (
                    <div className="pt-2 flex items-center space-x-2">
                      <input
                        type="text"
                        placeholder="พิมพ์รายละเอียดข้อตรวจย่อยเพิ่มเติม..."
                        value={newItemText}
                        onChange={(e) => setNewItemText(e.target.value)}
                        className="flex-1 bg-white border border-slate-300 rounded p-1.5 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"
                      />
                      <button
                        onClick={() => handleSaveNewItem(cat.id)}
                        className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs font-semibold cursor-pointer"
                      >
                        เพิ่ม
                      </button>
                      <button
                        onClick={() => {
                          setAddingItemCatId(null);
                          setNewItemText('');
                        }}
                        className="px-2.5 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded text-xs cursor-pointer"
                      >
                        ยกเลิก
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        setAddingItemCatId(cat.id);
                        setNewItemText('');
                      }}
                      className="text-[11px] text-indigo-600 hover:text-indigo-800 flex items-center space-x-1 pt-1 font-medium cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>+ เพิ่มข้อตรวจย่อยในหมวดนี้</span>
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Modal Actions */}
            <div className="flex justify-between items-center pt-4 border-t border-slate-200 mt-4">
              <div className="text-xs text-slate-500 flex items-center">
                <ShieldCheck className="w-4 h-4 text-emerald-600 mr-1.5" />
                <span>พร้อมพิมพ์ช่องลงนามผู้ตรวจ, ผู้รับการตรวจ และ จป.วิชาชีพ</span>
              </div>

              <div className="flex space-x-2">
                <button
                  onClick={() => setIsBlankModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-lg transition-colors cursor-pointer text-xs font-medium"
                >
                  ปิดหน้าต่าง
                </button>
                <button
                  onClick={() => {
                    setIsBlankModalOpen(false);
                    handlePrintBlankChecklist();
                  }}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg transition-colors cursor-pointer text-xs flex items-center space-x-1.5 shadow-sm"
                >
                  <Printer className="w-4 h-4" />
                  <span>พิมพ์แบบฟอร์มเปล่า (PDF / Paper)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
