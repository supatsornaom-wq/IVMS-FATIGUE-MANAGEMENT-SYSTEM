import React, { useState } from 'react';
import {
  GraduationCap,
  Plus,
  Search,
  Users,
  Clock,
  Award,
  Calendar,
  Pencil,
  Trash2,
  X,
  FileSpreadsheet,
  Printer,
  UserPlus,
  UserCheck,
  Check,
  AlertCircle,
  FileText,
  Building,
  Upload,
  Download
} from 'lucide-react';
import { SafetyTrainingRecord, TrainingCategory, Trainee } from '../types';
import { exportToStyledExcel } from '../utils/excelExporter';

interface SafetyTrainingViewProps {
  trainings: SafetyTrainingRecord[];
  onAddTraining: (training: SafetyTrainingRecord) => void;
  onUpdateTraining: (training: SafetyTrainingRecord) => void;
  onDeleteTraining: (id: string) => void;
}

export const SafetyTrainingView: React.FC<SafetyTrainingViewProps> = ({
  trainings,
  onAddTraining,
  onUpdateTraining,
  onDeleteTraining,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SafetyTrainingRecord | null>(null);

  // Trainees Management Modal
  const [traineeModalItem, setTraineeModalItem] = useState<SafetyTrainingRecord | null>(null);
  const [editingTrainee, setEditingTrainee] = useState<Trainee | null>(null);
  
  // Trainee Form inside Modal
  const [newEmpId, setNewEmpId] = useState('');
  const [newName, setNewName] = useState('');
  const [newDept, setNewDept] = useState('');
  const [newPosition, setNewPosition] = useState('');
  const [newPassed, setNewPassed] = useState(true);
  const [newScore, setNewScore] = useState(90);

  // Batch paste mode
  const [showBatchAdd, setShowBatchAdd] = useState(false);
  const [batchNamesText, setBatchNamesText] = useState('');

  // Main Form state
  const [courseName, setCourseName] = useState('');
  const [category, setCategory] = useState<TrainingCategory>('กฎหมายบังคับ');
  const [trainingDate, setTrainingDate] = useState(new Date().toISOString().split('T')[0]);
  const [durationHours, setDurationHours] = useState(6);
  const [trainer, setTrainer] = useState('');
  const [location, setLocation] = useState('');
  const [department, setDepartment] = useState('');
  const [targetParticipants, setTargetParticipants] = useState(20);
  const [actualParticipants, setActualParticipants] = useState(20);
  const [passPercentage, setPassPercentage] = useState(100);
  const [status, setStatus] = useState<'เสร็จสิ้น' | 'กำลังดำเนินการ' | 'ตามแผน (Upcoming)' | 'ยกเลิก'>('เสร็จสิ้น');
  const [notes, setNotes] = useState('');
  const [currentTrainees, setCurrentTrainees] = useState<Trainee[]>([]);

  // Filtered trainings
  const filteredTrainings = trainings.filter(t => {
    const matchesSearch =
      t.courseName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.trainer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (t.trainees && t.trainees.some(tr => tr.name.toLowerCase().includes(searchTerm.toLowerCase()) || tr.employeeId.toLowerCase().includes(searchTerm.toLowerCase())));

    const matchesCategory = selectedCategory === 'ALL' || t.category === selectedCategory;
    const matchesStatus = selectedStatus === 'ALL' || t.status === selectedStatus;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  // Metrics
  const totalCourses = trainings.length;
  const totalHours = trainings
    .filter(t => t.status === 'เสร็จสิ้น')
    .reduce((sum, t) => sum + (t.durationHours * t.actualParticipants), 0);
  const totalTrainedPeople = trainings
    .filter(t => t.status === 'เสร็จสิ้น')
    .reduce((sum, t) => sum + t.actualParticipants, 0);
  
  const completedTrainings = trainings.filter(t => t.status === 'เสร็จสิ้น');
  const avgPassRate = completedTrainings.length > 0
    ? Math.round(completedTrainings.reduce((sum, t) => sum + t.passPercentage, 0) / completedTrainings.length)
    : 100;

  // Handlers for Add/Edit Training Record
  const handleOpenAdd = () => {
    setEditingItem(null);
    setCourseName('');
    setCategory('กฎหมายบังคับ');
    setTrainingDate(new Date().toISOString().split('T')[0]);
    setDurationHours(6);
    setTrainer('');
    setLocation('ห้องอบรม SHE Center');
    setDepartment('ฝ่ายผลิต');
    setTargetParticipants(20);
    setActualParticipants(0);
    setPassPercentage(100);
    setStatus('เสร็จสิ้น');
    setNotes('');
    setCurrentTrainees([]);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: SafetyTrainingRecord) => {
    setEditingItem(item);
    setCourseName(item.courseName);
    setCategory(item.category);
    setTrainingDate(item.trainingDate);
    setDurationHours(item.durationHours);
    setTrainer(item.trainer);
    setLocation(item.location);
    setDepartment(item.department);
    setTargetParticipants(item.targetParticipants);
    setActualParticipants(item.actualParticipants);
    setPassPercentage(item.passPercentage);
    setStatus(item.status);
    setNotes(item.notes || '');
    setCurrentTrainees(item.trainees || []);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseName || !trainer) return;

    const actualCount = currentTrainees.length > 0 ? currentTrainees.length : Number(actualParticipants);
    const passedCount = currentTrainees.length > 0 ? currentTrainees.filter(t => t.passed).length : 0;
    const computedPassRate = currentTrainees.length > 0 ? Math.round((passedCount / currentTrainees.length) * 100) : Number(passPercentage);

    if (editingItem) {
      const updated: SafetyTrainingRecord = {
        ...editingItem,
        courseName,
        category,
        trainingDate,
        durationHours: Number(durationHours) || 1,
        trainer,
        location,
        department,
        targetParticipants: Number(targetParticipants) || 0,
        actualParticipants: actualCount,
        passPercentage: computedPassRate,
        status,
        notes,
        trainees: currentTrainees,
      };
      onUpdateTraining(updated);
    } else {
      const newRecord: SafetyTrainingRecord = {
        id: `TRN-${new Date().getFullYear()}-${String(trainings.length + 1).padStart(3, '0')}`,
        courseName,
        category,
        trainingDate,
        durationHours: Number(durationHours) || 1,
        trainer,
        location,
        department,
        targetParticipants: Number(targetParticipants) || 0,
        actualParticipants: actualCount,
        passPercentage: computedPassRate,
        status,
        notes,
        trainees: currentTrainees,
      };
      onAddTraining(newRecord);
    }

    setIsModalOpen(false);
  };

  // Trainees Management inside Modal or Drawer
  const handleOpenTraineesModal = (item: SafetyTrainingRecord) => {
    setTraineeModalItem(item);
    setNewDept(item.department || 'ฝ่ายผลิต');
    setNewEmpId(`EMP-${String(Math.floor(Math.random() * 800) + 100)}`);
    setNewName('');
    setNewPosition('พนักงานปฏิบัติการ');
    setNewPassed(true);
    setNewScore(90);
    setShowBatchAdd(false);
  };

  const handleAddSingleTrainee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!traineeModalItem || !newName.trim()) return;

    const newTrainee: Trainee = {
      id: `TR-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      employeeId: newEmpId.trim() || `EMP-${Math.floor(Math.random() * 900 + 100)}`,
      name: newName.trim(),
      department: newDept.trim() || traineeModalItem.department,
      position: newPosition.trim() || 'พนักงาน',
      passed: newPassed,
      score: Number(newScore) || 0,
    };

    const updatedTrainees = [...(traineeModalItem.trainees || []), newTrainee];
    const passedCount = updatedTrainees.filter(t => t.passed).length;
    const computedPassRate = Math.round((passedCount / updatedTrainees.length) * 100);

    const updatedRecord: SafetyTrainingRecord = {
      ...traineeModalItem,
      trainees: updatedTrainees,
      actualParticipants: updatedTrainees.length,
      passPercentage: computedPassRate,
    };

    onUpdateTraining(updatedRecord);
    setTraineeModalItem(updatedRecord);

    // Reset inputs
    setNewName('');
    setNewEmpId(`EMP-${String(Math.floor(Math.random() * 800) + 100)}`);
  };

  const handleBatchAddTrainees = () => {
    if (!traineeModalItem || !batchNamesText.trim()) return;

    const lines = batchNamesText.split('\n').filter(l => l.trim().length > 0);
    const newTrainees: Trainee[] = lines.map((line, idx) => {
      // Allow comma separated format: EMP-001, นายสมชาย, ฝ่ายผลิต
      const parts = line.split(/[,;\t]/).map(p => p.trim());
      let empId = `EMP-${Math.floor(Math.random() * 900 + 100)}`;
      let name = line.trim();
      let dept = traineeModalItem.department;
      let pos = 'พนักงานปฏิบัติการ';

      if (parts.length >= 2) {
        empId = parts[0];
        name = parts[1];
        if (parts[2]) dept = parts[2];
        if (parts[3]) pos = parts[3];
      }

      return {
        id: `TR-${Date.now()}-${idx}`,
        employeeId: empId,
        name: name,
        department: dept,
        position: pos,
        passed: true,
        score: 90,
      };
    });

    const updatedTrainees = [...(traineeModalItem.trainees || []), ...newTrainees];
    const passedCount = updatedTrainees.filter(t => t.passed).length;
    const computedPassRate = Math.round((passedCount / updatedTrainees.length) * 100);

    const updatedRecord: SafetyTrainingRecord = {
      ...traineeModalItem,
      trainees: updatedTrainees,
      actualParticipants: updatedTrainees.length,
      passPercentage: computedPassRate,
    };

    onUpdateTraining(updatedRecord);
    setTraineeModalItem(updatedRecord);
    setBatchNamesText('');
    setShowBatchAdd(false);
  };

  const handleDeleteTrainee = (traineeId: string) => {
    if (!traineeModalItem) return;

    const updatedTrainees = (traineeModalItem.trainees || []).filter(t => t.id !== traineeId);
    const passedCount = updatedTrainees.filter(t => t.passed).length;
    const computedPassRate = updatedTrainees.length > 0 ? Math.round((passedCount / updatedTrainees.length) * 100) : 100;

    const updatedRecord: SafetyTrainingRecord = {
      ...traineeModalItem,
      trainees: updatedTrainees,
      actualParticipants: updatedTrainees.length,
      passPercentage: computedPassRate,
    };

    onUpdateTraining(updatedRecord);
    setTraineeModalItem(updatedRecord);
  };

  const handleTogglePassed = (traineeId: string) => {
    if (!traineeModalItem) return;

    const updatedTrainees = (traineeModalItem.trainees || []).map(t => {
      if (t.id === traineeId) {
        return { ...t, passed: !t.passed };
      }
      return t;
    });

    const passedCount = updatedTrainees.filter(t => t.passed).length;
    const computedPassRate = Math.round((passedCount / updatedTrainees.length) * 100);

    const updatedRecord: SafetyTrainingRecord = {
      ...traineeModalItem,
      trainees: updatedTrainees,
      passPercentage: computedPassRate,
    };

    onUpdateTraining(updatedRecord);
    setTraineeModalItem(updatedRecord);
  };

  const handleSaveEditedTrainee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!traineeModalItem || !editingTrainee) return;

    const updatedTrainees = (traineeModalItem.trainees || []).map(t => {
      if (t.id === editingTrainee.id) {
        return editingTrainee;
      }
      return t;
    });

    const passedCount = updatedTrainees.filter(t => t.passed).length;
    const computedPassRate = updatedTrainees.length > 0 ? Math.round((passedCount / updatedTrainees.length) * 100) : 100;

    const updatedRecord: SafetyTrainingRecord = {
      ...traineeModalItem,
      trainees: updatedTrainees,
      passPercentage: computedPassRate,
    };

    onUpdateTraining(updatedRecord);
    setTraineeModalItem(updatedRecord);
    setEditingTrainee(null);
  };

  // Export Course to Styled Excel Spreadsheet
  const exportCourseToExcel = (item: SafetyTrainingRecord) => {
    const courseInfoHeaders = [
      'รหัสหลักสูตร',
      'ชื่อหลักสูตรอบรม',
      'หมวดหมู่',
      'วันที่อบรม',
      'ระยะเวลา (ชม.)',
      'วิทยากร / สถาบัน',
      'สถานที่',
      'แผนกเป้าหมาย',
      'เป้าหมาย / จริง (คน)',
      'อัตราผ่านประเมิน',
      'สถานะ',
    ];

    const courseInfoRows = [
      [
        { text: item.id, align: 'center' as const, isBold: true },
        { text: item.courseName, isBold: true },
        item.category,
        { text: item.trainingDate, align: 'center' as const },
        { text: item.durationHours, align: 'center' as const },
        item.trainer,
        item.location,
        item.department,
        { text: `${item.targetParticipants} / ${item.actualParticipants} คน`, align: 'center' as const },
        { text: `${item.passPercentage}%`, align: 'center' as const },
        { text: item.status, badgeStyle: item.status === 'เสร็จสิ้น' ? 'success' as const : 'warning' as const, align: 'center' as const },
      ],
    ];

    const attendeeHeaders = [
      'ลำดับ',
      'รหัสพนักงาน',
      'ชื่อ-นามสกุล',
      'แผนก',
      'ตำแหน่ง',
      'คะแนนทดสอบ (%)',
      'ผลการประเมิน',
    ];

    const attendeeRows = (item.trainees || []).map((tr, index) => [
      { text: index + 1, align: 'center' as const },
      { text: tr.employeeId, align: 'center' as const, isBold: true },
      { text: tr.name, isBold: true },
      tr.department,
      tr.position || 'พนักงาน',
      { text: `${tr.score ?? 0}%`, align: 'center' as const },
      {
        text: tr.passed ? 'ผ่าน (PASS)' : 'ไม่ผ่าน (FAIL)',
        badgeStyle: tr.passed ? ('success' as const) : ('danger' as const),
        align: 'center' as const,
      },
    ]);

    exportToStyledExcel(
      `${item.id}_${item.courseName.replace(/[^a-zA-Z0-9ก-ฮ]/g, '_')}_Attendees`,
      `รายงานและรายชื่อผู้เข้าอบรมหลักสูตร: ${item.courseName}`,
      [
        {
          title: 'ข้อมูลสรุปหลักสูตรการฝึกอบรม (Course Details)',
          headers: courseInfoHeaders,
          rows: courseInfoRows,
        },
        {
          title: `รายชื่อพนักงานที่เข้าร่วมการอบรม (${(item.trainees || []).length} คน)`,
          headers: attendeeHeaders,
          rows: attendeeRows.length > 0 ? attendeeRows : [[{ text: 'ไม่มีข้อมูลรายชื่อพนักงานแนบในหลักสูตรนี้', align: 'center' as const }]],
        },
      ]
    );
  };

  // Export All Trainings Summary to Styled Excel Spreadsheet
  const exportAllTrainingsToExcel = () => {
    const headers = [
      'รหัส',
      'ชื่อหลักสูตรอบรม',
      'หมวดหมู่',
      'วันที่อบรม',
      'ชั่วโมงอบรม',
      'วิทยากร/สถาบัน',
      'สถานที่',
      'แผนกเป้าหมาย',
      'เป้าหมาย (คน)',
      'เข้าจริง (คน)',
      'ผ่านทดสอบ (%)',
      'สถานะ',
      'จำนวนรายชื่อแนบ',
      'หมายเหตุ',
    ];

    const rows = trainings.map((item) => {
      const traineeCount = item.trainees ? item.trainees.length : 0;
      let badgeStyle: 'success' | 'warning' | 'info' | 'neutral' = 'success';
      if (item.status === 'กำลังดำเนินการ') badgeStyle = 'warning';
      else if (item.status === 'ตามแผน (Upcoming)') badgeStyle = 'info';
      else if (item.status === 'ยกเลิก') badgeStyle = 'neutral';

      return [
        { text: item.id, align: 'center' as const, isBold: true },
        { text: item.courseName, isBold: true },
        item.category,
        { text: item.trainingDate, align: 'center' as const },
        { text: item.durationHours, align: 'center' as const },
        item.trainer,
        item.location,
        item.department,
        { text: item.targetParticipants, align: 'center' as const },
        { text: item.actualParticipants, align: 'center' as const },
        { text: `${item.passPercentage}%`, align: 'center' as const },
        { text: item.status, badgeStyle, align: 'center' as const },
        { text: `${traineeCount} คน`, align: 'center' as const },
        item.notes || '-',
      ];
    });

    const completedCount = trainings.filter(t => t.status === 'เสร็จสิ้น').length;

    exportToStyledExcel(
      `Safety_Training_Records_All_${new Date().toISOString().split('T')[0]}`,
      'รายงานสรุปการฝึกอบรมความปลอดภัยทั้งหมด (Safety Training Summary)',
      [
        {
          title: 'ทะเบียนประวัติการฝึกอบรมความปลอดภัย อาชีวอนามัย และสิ่งแวดล้อม',
          headers,
          rows,
        },
      ],
      [
        { label: 'หลักสูตรทั้งหมด', value: trainings.length },
        { label: 'เสร็จสิ้นแล้ว', value: completedCount },
        { label: 'ชั่วโมงอบรมรวม', value: `${totalHours.toLocaleString()} คน-ชม.` },
        { label: 'จำนวนผู้ผ่านการอบรมรวม', value: `${totalTrainedPeople.toLocaleString()} คน` },
      ]
    );
  };

  // Print Official PDF Document for a Training Topic
  const printCoursePDF = (item: SafetyTrainingRecord) => {
    const printWindow = window.open('', '_blank', 'width=900,height=1000');
    if (!printWindow) return;

    const traineesList = item.trainees || [];

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="th">
      <head>
        <meta charset="UTF-8">
        <title>รายงานและใบลงชื่อการฝึกอบรม - ${item.id}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;500;600;700&display=swap');
          body {
            font-family: 'Sarabun', 'TH Sarabun PSK', sans-serif;
            color: #1e293b;
            padding: 30px;
            margin: 0;
            background: #fff;
            font-size: 14px;
            line-height: 1.5;
          }
          .header {
            text-align: center;
            border-bottom: 2px solid #0f172a;
            padding-bottom: 15px;
            margin-bottom: 20px;
          }
          .header h1 {
            margin: 0;
            font-size: 20px;
            font-weight: 700;
            color: #0f172a;
          }
          .header h2 {
            margin: 5px 0 0 0;
            font-size: 16px;
            font-weight: 600;
            color: #475569;
          }
          .info-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 12px 20px;
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            padding: 15px;
            border-radius: 8px;
            margin-bottom: 20px;
          }
          .info-item {
            display: flex;
          }
          .info-label {
            font-weight: 600;
            width: 140px;
            color: #334155;
            flex-shrink: 0;
          }
          .info-value {
            color: #0f172a;
            font-weight: 500;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 15px;
            margin-bottom: 30px;
          }
          th, td {
            border: 1px solid #cbd5e1;
            padding: 8px 10px;
            text-align: left;
            font-size: 13px;
          }
          th {
            background-color: #f1f5f9;
            color: #0f172a;
            font-weight: 700;
            text-align: center;
          }
          .text-center { text-align: center; }
          .text-right { text-align: right; }
          .badge-pass {
            color: #166534;
            font-weight: bold;
          }
          .badge-fail {
            color: #991b1b;
            font-weight: bold;
          }
          .signatures {
            margin-top: 40px;
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 20px;
            text-align: center;
          }
          .sig-box {
            border-top: 1px dashed #94a3b8;
            padding-top: 10px;
          }
          .sig-title {
            font-size: 12px;
            color: #475569;
            font-weight: 600;
          }
          @media print {
            body { padding: 15px; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="no-print" style="margin-bottom: 20px; text-align: right;">
          <button onclick="window.print()" style="background:#059669; color:#fff; border:none; padding:10px 20px; border-radius:6px; font-weight:bold; cursor:pointer; font-family:inherit;">
            🖨️ พิมพ์เอกสาร / บันทึกเป็น PDF
          </button>
        </div>

        <div class="header">
          <h1>เอกสารบันทึกประวัติและการลงชื่อเข้าร่วมการฝึกอบรมความปลอดภัย</h1>
          <h2>Safety, Health and Environment (SHE) Training Attendance Record</h2>
        </div>

        <div class="info-grid">
          <div class="info-item"><span class="info-label">รหัสเอกสาร/หลักสูตร:</span><span class="info-value">${item.id}</span></div>
          <div class="info-item"><span class="info-label">หมวดหมู่การอบรม:</span><span class="info-value">${item.category}</span></div>
          <div class="info-item" style="grid-column: span 2;"><span class="info-label">ชื่อหลักสูตร:</span><span class="info-value" style="font-size:15px; font-weight:bold; color:#047857;">${item.courseName}</span></div>
          <div class="info-item"><span class="info-label">วันที่จัดอบรม:</span><span class="info-value">${item.trainingDate}</span></div>
          <div class="info-item"><span class="info-label">ระยะเวลา:</span><span class="info-value">${item.durationHours} ชั่วโมง</span></div>
          <div class="info-item"><span class="info-label">วิทยากร/สถาบัน:</span><span class="info-value">${item.trainer}</span></div>
          <div class="info-item"><span class="info-label">สถานที่จัดอบรม:</span><span class="info-value">${item.location}</span></div>
          <div class="info-item"><span class="info-label">แผนกเป้าหมาย:</span><span class="info-value">${item.department}</span></div>
          <div class="info-item"><span class="info-label">จำนวนผู้เข้าร่วม:</span><span class="info-value">${item.actualParticipants} / ${item.targetParticipants} คน (ผ่านทดสอบ ${item.passPercentage}%)</span></div>
        </div>

        <h3 style="margin-bottom:8px; font-size:15px; color:#0f172a; border-left:4px solid #059669; padding-left:8px;">
          รายชื่อผู้เข้าร่วมการฝึกอบรม (Trainees Attendance & Assessment List)
        </h3>

        <table>
          <thead>
            <tr>
              <th style="width: 40px;">ลำดับ</th>
              <th style="width: 100px;">รหัสพนักงาน</th>
              <th>ชื่อ - นามสกุล</th>
              <th style="width: 130px;">แผนก / ฝ่าย</th>
              <th style="width: 120px;">ตำแหน่ง</th>
              <th style="width: 80px;">คะแนน (%)</th>
              <th style="width: 80px;">ผลประเมิน</th>
              <th style="width: 120px;">ลายมือชื่อ</th>
            </tr>
          </thead>
          <tbody>
            ${traineesList.length === 0 ? `
              <tr>
                <td colspan="8" class="text-center" style="padding: 20px; color: #64748b;">
                  * ยังไม่มีการลงทะเบียนรายชื่อพนักงานรายบุคคลในระบบ *
                </td>
              </tr>
            ` : traineesList.map((tr, index) => `
              <tr>
                <td class="text-center">${index + 1}</td>
                <td class="text-center font-mono">${tr.employeeId}</td>
                <td><strong>${tr.name}</strong></td>
                <td>${tr.department}</td>
                <td>${tr.position || '-'}</td>
                <td class="text-center">${tr.score ?? '-'}</td>
                <td class="text-center">${tr.passed ? '<span class="badge-pass">ผ่าน</span>' : '<span class="badge-fail">ไม่ผ่าน</span>'}</td>
                <td class="text-center" style="font-size:10px; color:#94a3b8;">........................</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        ${item.notes ? `<p style="font-size:12px; color:#475569; background:#f1f5f9; padding:8px 12px; border-radius:6px;"><strong>หมายเหตุเพิ่มเติม:</strong> ${item.notes}</p>` : ''}

        <div class="signatures">
          <div class="sig-box">
            <p style="margin-bottom:35px;"></p>
            <p style="margin:0; font-weight:bold;">( ........................................................... )</p>
            <p class="sig-title">วิทยากรผู้จัดอบรม / Trainer</p>
            <p style="font-size:11px; color:#64748b; margin-top:2px;">วันที่ ........ / ........ / .............</p>
          </div>

          <div class="sig-box">
            <p style="margin-bottom:35px;"></p>
            <p style="margin:0; font-weight:bold;">( ........................................................... )</p>
            <p class="sig-title">เจ้าหน้าที่ความปลอดภัย (จป.วิชาชีพ)</p>
            <p style="font-size:11px; color:#64748b; margin-top:2px;">วันที่ ........ / ........ / .............</p>
          </div>

          <div class="sig-box">
            <p style="margin-bottom:35px;"></p>
            <p style="margin:0; font-weight:bold;">( ........................................................... )</p>
            <p class="sig-title">ผู้จัดการฝ่าย / ผู้มีอำนาจอนุมัติ</p>
            <p style="font-size:11px; color:#64748b; margin-top:2px;">วันที่ ........ / ........ / .............</p>
          </div>
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() { window.print(); }, 500);
          }
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center">
            <GraduationCap className="w-5 h-5 text-emerald-400 mr-2" />
            6. Safety Training Records (บันทึกการฝึกอบรมความปลอดภัย)
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            บันทึกประวัติ รายชื่อพนักงานเข้าอบรมในแต่ละหัวข้อ และพิมพ์รายงาน / ส่งออก Excel & PDF
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Global Export Excel */}
          <button
            onClick={exportAllTrainingsToExcel}
            className="inline-flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-emerald-500/30 text-xs font-semibold px-3 py-2.5 rounded-lg transition-all shadow-sm cursor-pointer"
            title="ส่งออกรายงานการฝึกอบรมทั้งหมดเป็น Excel"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span className="hidden sm:inline">Excel รวมทุกหลักสูตร</span>
          </button>

          {/* Add New Training */}
          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-4 py-2.5 rounded-lg transition-all shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>บันทึกการฝึกอบรมใหม่</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs font-medium text-slate-400">หลักสูตรจัดอบรมรวม</p>
            <h3 className="text-2xl font-black text-white mt-1">{totalCourses} <span className="text-xs font-normal text-slate-400">หลักสูตร</span></h3>
            <p className="text-[11px] text-emerald-400 mt-1">เสร็จสิ้น {completedTrainings.length} หลักสูตร</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400">
            <GraduationCap className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs font-medium text-slate-400">ชั่วโมงอบรมสะสมรวม</p>
            <h3 className="text-2xl font-black text-emerald-400 mt-1">{totalHours.toLocaleString()} <span className="text-xs font-normal text-slate-400">คน-ชม.</span></h3>
            <p className="text-[11px] text-slate-400 mt-1">Man-Hours Trained</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs font-medium text-slate-400">ผู้ผ่านการอบรมรวม</p>
            <h3 className="text-2xl font-black text-purple-400 mt-1">{totalTrainedPeople.toLocaleString()} <span className="text-xs font-normal text-slate-400">คน</span></h3>
            <p className="text-[11px] text-purple-400/80 mt-1">ได้รับการพัฒนาทักษะ</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs font-medium text-slate-400">อัตราผ่านประสิทธิผลเฉลี่ย</p>
            <h3 className="text-2xl font-black text-amber-400 mt-1">{avgPassRate}%</h3>
            <p className="text-[11px] text-amber-400/80 mt-1">ประเมินหลังการอบรม</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <Award className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shadow-sm">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="ค้นหาหลักสูตร, วิทยากร, แผนก, หรือชื่อพนักงานเข้าอบรม..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 text-white text-xs rounded-lg pl-9 pr-3 py-2 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-xs text-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-emerald-500 cursor-pointer"
          >
            <option value="ALL">ทุกหมวดหมู่การอบรม</option>
            <option value="กฎหมายบังคับ">กฎหมายบังคับ</option>
            <option value="ทักษะความปลอดภัย">ทักษะความปลอดภัย</option>
            <option value="ปฐมนิเทศพนักงานใหม่">ปฐมนิเทศพนักงานใหม่</option>
            <option value="อบรมผู้รับเหมา">อบรมผู้รับเหมา</option>
            <option value="เฉพาะทาง/เครื่องจักร">เฉพาะทาง/เครื่องจักร</option>
          </select>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-xs text-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-emerald-500 cursor-pointer"
          >
            <option value="ALL">ทุกสถานะ</option>
            <option value="เสร็จสิ้น">เสร็จสิ้น</option>
            <option value="กำลังดำเนินการ">กำลังดำเนินการ</option>
            <option value="ตามแผน (Upcoming)">ตามแผน (Upcoming)</option>
            <option value="ยกเลิก">ยกเลิก</option>
          </select>
        </div>
      </div>

      {/* Training Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800 uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3.5 px-4">รหัส / ชื่อหลักสูตรฝึกอบรม</th>
                <th className="py-3.5 px-3">หมวดหมู่</th>
                <th className="py-3.5 px-3">วันที่ / เวลา</th>
                <th className="py-3.5 px-3">วิทยากร & สถานที่</th>
                <th className="py-3.5 px-3 text-center">พนักงานเข้าอบรม</th>
                <th className="py-3.5 px-3 text-center">ผ่านทดสอบ %</th>
                <th className="py-3.5 px-3 text-center">สถานะ</th>
                <th className="py-3.5 px-4 text-center">ส่งออก / ปริ้น</th>
                <th className="py-3.5 px-4 text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredTrainings.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-500 italic">
                    ไม่พบข้อมูลการฝึกอบรมความปลอดภัย
                  </td>
                </tr>
              ) : (
                filteredTrainings.map((item) => {
                  let statusBadge = 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
                  if (item.status === 'กำลังดำเนินการ') {
                    statusBadge = 'bg-amber-500/20 text-amber-300 border-amber-500/30';
                  } else if (item.status === 'ตามแผน (Upcoming)') {
                    statusBadge = 'bg-sky-500/20 text-sky-300 border-sky-500/30';
                  } else if (item.status === 'ยกเลิก') {
                    statusBadge = 'bg-slate-700 text-slate-400 border-slate-600';
                  }

                  let catBadge = 'bg-purple-500/20 text-purple-300 border-purple-500/30';
                  if (item.category === 'กฎหมายบังคับ') {
                    catBadge = 'bg-rose-500/20 text-rose-300 border-rose-500/30';
                  } else if (item.category === 'ทักษะความปลอดภัย') {
                    catBadge = 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
                  } else if (item.category === 'ปฐมนิเทศพนักงานใหม่') {
                    catBadge = 'bg-amber-500/20 text-amber-300 border-amber-500/30';
                  }

                  const traineeCount = item.trainees ? item.trainees.length : 0;

                  return (
                    <tr key={item.id} className="hover:bg-slate-800/50 transition-colors">
                      <td className="py-3 px-4">
                        <span className="text-[10px] font-mono text-slate-500 block">{item.id}</span>
                        <span className="font-semibold text-white block text-xs">{item.courseName}</span>
                        {item.notes && (
                          <span className="text-[11px] text-slate-400 block mt-0.5 truncate max-w-xs">{item.notes}</span>
                        )}
                      </td>

                      <td className="py-3 px-3">
                        <span className={`inline-block px-2 py-0.5 text-[10px] font-medium rounded border ${catBadge}`}>
                          {item.category}
                        </span>
                      </td>

                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="flex items-center text-slate-200">
                          <Calendar className="w-3.5 h-3.5 text-emerald-400 mr-1" />
                          <span>{item.trainingDate}</span>
                        </div>
                        <span className="text-[11px] text-slate-400 block mt-0.5">{item.durationHours} ชม.</span>
                      </td>

                      <td className="py-3 px-3">
                        <span className="text-slate-200 font-medium block">{item.trainer}</span>
                        <span className="text-[11px] text-slate-400 block">{item.location}</span>
                      </td>

                      {/* Manage Trainees Column Button */}
                      <td className="py-3 px-3 text-center">
                        <button
                          onClick={() => handleOpenTraineesModal(item)}
                          className="inline-flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-purple-300 border border-purple-500/30 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer"
                        >
                          <Users className="w-3.5 h-3.5 text-purple-400" />
                          <span>{traineeCount > 0 ? `${traineeCount} คน` : `เพิ่มชื่อ`}</span>
                        </button>
                        <span className="text-[10px] text-slate-500 block mt-0.5">
                          (เป้า {item.targetParticipants} คน)
                        </span>
                      </td>

                      <td className="py-3 px-3 text-center">
                        <span className={`font-bold ${item.passPercentage >= 90 ? 'text-emerald-400' : 'text-amber-400'}`}>
                          {item.passPercentage}%
                        </span>
                      </td>

                      <td className="py-3 px-3 text-center">
                        <span className={`inline-block px-2 py-0.5 text-[10px] font-medium rounded-full border ${statusBadge}`}>
                          {item.status}
                        </span>
                      </td>

                      {/* Export / Print Action Buttons */}
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center space-x-1.5">
                          <button
                            onClick={() => printCoursePDF(item)}
                            className="inline-flex items-center space-x-1 bg-slate-800 hover:bg-slate-700 text-sky-300 border border-sky-500/30 px-2 py-1 rounded text-[11px] transition-colors cursor-pointer"
                            title="พิมพ์ใบลงชื่อ / บันทึกเป็น PDF"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>PDF</span>
                          </button>

                          <button
                            onClick={() => exportCourseToExcel(item)}
                            className="inline-flex items-center space-x-1 bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-500/30 px-2 py-1 rounded text-[11px] transition-colors cursor-pointer"
                            title="ส่งออกรายชื่อเข้า Excel"
                          >
                            <FileSpreadsheet className="w-3.5 h-3.5" />
                            <span>Excel</span>
                          </button>
                        </div>
                      </td>

                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center space-x-1.5">
                          <button
                            onClick={() => handleOpenEdit(item)}
                            className="p-1.5 hover:bg-slate-700 text-slate-400 hover:text-white rounded transition-colors"
                            title="แก้ไขรายละเอียด"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onDeleteTraining(item.id)}
                            className="p-1.5 hover:bg-rose-950/80 text-slate-400 hover:text-rose-400 rounded transition-colors"
                            title="ลบหลักสูตร"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL 1: Trainees Management (เพิ่ม/จัดการ รายชื่อพนักงานเข้าอบรม) */}
      {traineeModalItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-3xl w-full p-6 shadow-2xl relative my-6">
            <button
              onClick={() => setTraineeModalItem(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-start justify-between border-b border-slate-800 pb-4 mb-4 pr-8">
              <div>
                <span className="text-xs font-mono text-emerald-400">{traineeModalItem.id}</span>
                <h3 className="text-base font-bold text-white mt-0.5">{traineeModalItem.courseName}</h3>
                <p className="text-xs text-slate-400 mt-1">
                  วิทยากร: <span className="text-slate-200">{traineeModalItem.trainer}</span> | วันที่: <span className="text-slate-200">{traineeModalItem.trainingDate}</span>
                </p>
              </div>

              <div className="flex items-center space-x-2 shrink-0">
                <button
                  onClick={() => printCoursePDF(traineeModalItem)}
                  className="inline-flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-sky-300 border border-sky-500/30 text-xs px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>ปริ้น / PDF</span>
                </button>
                <button
                  onClick={() => exportCourseToExcel(traineeModalItem)}
                  className="inline-flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-500/30 text-xs px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Excel</span>
                </button>
              </div>
            </div>

            {/* Add Employee Form / Batch toggle */}
            <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 mb-5">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-xs font-bold text-emerald-400 flex items-center">
                  <UserPlus className="w-4 h-4 mr-1.5" />
                  เพิ่มรายชื่อพนักงานเข้าร่วมการอบรม
                </h4>
                <button
                  onClick={() => setShowBatchAdd(!showBatchAdd)}
                  className="text-[11px] text-purple-400 hover:underline cursor-pointer"
                >
                  {showBatchAdd ? '← สลับเป็นฟอร์มเดี่ยว' : '+ วางแบบหลายคนพร้อมกัน (Batch Add)'}
                </button>
              </div>

              {showBatchAdd ? (
                <div className="space-y-3">
                  <p className="text-[11px] text-slate-400">
                    วางรายชื่อพนักงาน (บรรทัดละ 1 คน หรือคั่นด้วยเครื่องหมายจุลภาค เช่น <span className="text-emerald-300 font-mono">EMP-001, นายสมชาย ใจดี, ฝ่ายผลิต</span>)
                  </p>
                  <textarea
                    rows={4}
                    placeholder={`EMP-001, นายสมชาย ใจดี, ฝ่ายผลิต\nEMP-002, นางสาวใจดี รักษ์ไทย, ฝ่ายคุณภาพ\nนายวิชัย มั่นคง`}
                    value={batchNamesText}
                    onChange={(e) => setBatchNamesText(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleBatchAddTrainees}
                      className="bg-purple-600 hover:bg-purple-500 text-white text-xs px-4 py-2 rounded-lg font-semibold cursor-pointer"
                    >
                      เพิ่มรายชื่อทั้งหมด
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleAddSingleTrainee} className="grid grid-cols-1 sm:grid-cols-6 gap-2 text-xs">
                  <div className="sm:col-span-1">
                    <label className="block text-[11px] text-slate-400 mb-1">รหัสพนักงาน</label>
                    <input
                      type="text"
                      placeholder="EMP-001"
                      value={newEmpId}
                      onChange={(e) => setNewEmpId(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] text-slate-400 mb-1">ชื่อ - นามสกุล *</label>
                    <input
                      type="text"
                      required
                      placeholder="นายสมชาย ใจดี"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="sm:col-span-1">
                    <label className="block text-[11px] text-slate-400 mb-1">แผนก</label>
                    <input
                      type="text"
                      placeholder="ฝ่ายผลิต"
                      value={newDept}
                      onChange={(e) => setNewDept(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="sm:col-span-1">
                    <label className="block text-[11px] text-slate-400 mb-1">คะแนน (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={newScore}
                      onChange={(e) => setNewScore(Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="sm:col-span-1 flex items-end">
                    <button
                      type="submit"
                      className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2 rounded-lg transition-colors cursor-pointer"
                    >
                      + เพิ่ม
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* List of Registered Trainees */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-300 font-semibold mb-2">
                <span>รายชื่อพนักงานที่ลงทะเบียนแล้ว ({traineeModalItem.trainees?.length || 0} คน)</span>
                <span className="text-[11px] text-emerald-400">
                  ผ่านการประเมิน {traineeModalItem.trainees?.filter(t => t.passed).length || 0} คน ({traineeModalItem.passPercentage}%)
                </span>
              </div>

              <div className="max-h-64 overflow-y-auto border border-slate-800 rounded-xl divide-y divide-slate-800/80 bg-slate-950/40">
                {(!traineeModalItem.trainees || traineeModalItem.trainees.length === 0) ? (
                  <div className="py-8 text-center text-slate-500 text-xs italic">
                    ยังไม่มีรายชื่อพนักงานในหลักสูตรนี้ กรุณาเพิ่มรายชื่อพนักงานด้านบน
                  </div>
                ) : (
                  traineeModalItem.trainees.map((t, index) => (
                    <div key={t.id} className="p-3 flex items-center justify-between hover:bg-slate-800/40 transition-colors text-xs">
                      <div className="flex items-center space-x-3">
                        <span className="text-[10px] font-mono text-slate-500 w-5 text-right">{index + 1}.</span>
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-semibold text-white">{t.name}</span>
                            <span className="text-[10px] font-mono bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded">{t.employeeId}</span>
                          </div>
                          <span className="text-[11px] text-slate-400">{t.department} • {t.position || 'พนักงาน'}</span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3">
                        <span className="text-xs font-semibold text-slate-300">{t.score ?? '-'}%</span>
                        
                        <button
                          onClick={() => handleTogglePassed(t.id)}
                          className={`px-2 py-0.5 rounded text-[11px] font-semibold cursor-pointer transition-colors ${
                            t.passed ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          }`}
                        >
                          {t.passed ? 'ผ่าน' : 'ไม่ผ่าน'}
                        </button>

                        <button
                          onClick={() => setEditingTrainee({ ...t })}
                          className="text-slate-500 hover:text-amber-400 p-1 rounded hover:bg-amber-950/50 transition-colors cursor-pointer"
                          title="แก้ไขข้อมูลพนักงาน"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => handleDeleteTrainee(t.id)}
                          className="text-slate-500 hover:text-rose-400 p-1 rounded hover:bg-rose-950/50 transition-colors cursor-pointer"
                          title="ลบ"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Edit Trainee Sub-Modal */}
            {editingTrainee && (
              <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-slate-900 border border-slate-700 rounded-xl p-5 max-w-md w-full shadow-2xl text-slate-200">
                  <div className="flex justify-between items-center mb-3 pb-2 border-b border-slate-800">
                    <h4 className="text-sm font-bold text-white flex items-center">
                      <Pencil className="w-4 h-4 text-amber-400 mr-2" />
                      แก้ไขข้อมูลพนักงาน
                    </h4>
                    <button
                      onClick={() => setEditingTrainee(null)}
                      className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <form onSubmit={handleSaveEditedTrainee} className="space-y-3 text-xs">
                    <div>
                      <label className="block text-slate-400 font-medium mb-1">รหัสพนักงาน</label>
                      <input
                        type="text"
                        value={editingTrainee.employeeId}
                        onChange={(e) => setEditingTrainee({ ...editingTrainee, employeeId: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white focus:outline-none focus:border-indigo-500"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 font-medium mb-1">ชื่อ-นามสกุล</label>
                      <input
                        type="text"
                        value={editingTrainee.name}
                        onChange={(e) => setEditingTrainee({ ...editingTrainee, name: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white focus:outline-none focus:border-indigo-500"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-slate-400 font-medium mb-1">แผนก</label>
                        <input
                          type="text"
                          value={editingTrainee.department}
                          onChange={(e) => setEditingTrainee({ ...editingTrainee, department: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white focus:outline-none focus:border-indigo-500"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-slate-400 font-medium mb-1">ตำแหน่ง</label>
                        <input
                          type="text"
                          value={editingTrainee.position || ''}
                          onChange={(e) => setEditingTrainee({ ...editingTrainee, position: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-slate-400 font-medium mb-1">คะแนน (%)</label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={editingTrainee.score ?? 0}
                          onChange={(e) => setEditingTrainee({ ...editingTrainee, score: Number(e.target.value) })}
                          className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-400 font-medium mb-1">ผลประเมิน</label>
                        <select
                          value={editingTrainee.passed ? 'passed' : 'failed'}
                          onChange={(e) => setEditingTrainee({ ...editingTrainee, passed: e.target.value === 'passed' })}
                          className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white focus:outline-none focus:border-indigo-500"
                        >
                          <option value="passed">ผ่าน</option>
                          <option value="failed">ไม่ผ่าน</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex justify-end space-x-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setEditingTrainee(null)}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors cursor-pointer"
                      >
                        ยกเลิก
                      </button>
                      <button
                        type="submit"
                        className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg transition-colors cursor-pointer"
                      >
                        บันทึกการแก้ไข
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between">
              <span className="text-[11px] text-slate-400">
                ระบบจะอัปเดตจำนวนผู้เข้าอบรมและอัตราการผ่านให้อัตโนมัติ
              </span>
              <button
                onClick={() => setTraineeModalItem(null)}
                className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer"
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Add / Edit Course Record */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full p-6 shadow-2xl relative my-8">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-white flex items-center mb-4 pb-3 border-b border-slate-800">
              <GraduationCap className="w-5 h-5 text-emerald-400 mr-2" />
              {editingItem ? 'แก้ไขบันทึกการฝึกอบรมความปลอดภัย' : 'เพิ่มบันทึกการฝึกอบรมความปลอดภัยใหม่'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">ชื่อหลักสูตรอบรม *</label>
                <input
                  type="text"
                  required
                  placeholder="เช่น การปฐมพยาบาลเบื้องต้นและ CPR, การดับเพลิงขั้นต้น"
                  value={courseName}
                  onChange={(e) => setCourseName(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">หมวดหมู่การอบรม *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as TrainingCategory)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="กฎหมายบังคับ">กฎหมายบังคับ</option>
                    <option value="ทักษะความปลอดภัย">ทักษะความปลอดภัย</option>
                    <option value="ปฐมนิเทศพนักงานใหม่">ปฐมนิเทศพนักงานใหม่</option>
                    <option value="อบรมผู้รับเหมา">อบรมผู้รับเหมา</option>
                    <option value="เฉพาะทาง/เครื่องจักร">เฉพาะทาง/เครื่องจักร</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">วันที่จัดฝึกอบรม *</label>
                  <input
                    type="date"
                    required
                    value={trainingDate}
                    onChange={(e) => setTrainingDate(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">ระยะเวลาอบรม (ชั่วโมง/หลักสูตร) *</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={durationHours}
                    onChange={(e) => setDurationHours(Number(e.target.value))}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">สถานะการจัดอบรม *</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="เสร็จสิ้น">เสร็จสิ้น</option>
                    <option value="กำลังดำเนินการ">กำลังดำเนินการ</option>
                    <option value="ตามแผน (Upcoming)">ตามแผน (Upcoming)</option>
                    <option value="ยกเลิก">ยกเลิก</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">วิทยากร / สถาบันฝึกอบรม *</label>
                  <input
                    type="text"
                    required
                    placeholder="เช่น เจ้าหน้าที่ จป.วิชาชีพ, สถานีดับเพลิง"
                    value={trainer}
                    onChange={(e) => setTrainer(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">สถานที่จัดอบรม *</label>
                  <input
                    type="text"
                    required
                    placeholder="เช่น ห้องประชุมใหญ่ ชั้น 3, ลานอเนกประสงค์"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">แผนก / กลุ่มเป้าหมายผู้เข้าร่วม *</label>
                <input
                  type="text"
                  required
                  placeholder="เช่น ฝ่ายผลิต, ฝ่ายซ่อมบำรุง, พนักงานใหม่ทุกคน"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-3 bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                <div>
                  <label className="block text-slate-400 font-medium mb-1">เป้าหมาย (คน)</label>
                  <input
                    type="number"
                    min={0}
                    value={targetParticipants}
                    onChange={(e) => setTargetParticipants(Number(e.target.value))}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-medium mb-1">เข้าจริง (คน)</label>
                  <input
                    type="number"
                    min={0}
                    value={currentTrainees.length > 0 ? currentTrainees.length : actualParticipants}
                    onChange={(e) => setActualParticipants(Number(e.target.value))}
                    disabled={currentTrainees.length > 0}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-white focus:outline-none focus:border-emerald-500 disabled:opacity-70"
                  />
                  {currentTrainees.length > 0 && (
                    <span className="text-[10px] text-purple-400 block mt-0.5">* คำนวณจากรายชื่อที่แนบ</span>
                  )}
                </div>

                <div>
                  <label className="block text-slate-400 font-medium mb-1">ผ่านทดสอบ (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={passPercentage}
                    onChange={(e) => setPassPercentage(Number(e.target.value))}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-emerald-400 font-bold focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">หมายเหตุ / รายละเอียดเพิ่มเติม</label>
                <textarea
                  rows={2}
                  placeholder="รายละเอียดเพิ่มเติม ผลประเมิน หรือรหัสวุฒิบัตร..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg transition-colors shadow-sm cursor-pointer"
                >
                  {editingItem ? 'บันทึกการแก้ไข' : 'บันทึกหลักสูตร'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
