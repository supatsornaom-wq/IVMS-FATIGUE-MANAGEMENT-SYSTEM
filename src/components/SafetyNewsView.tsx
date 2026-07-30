import React, { useState } from 'react';
import {
  Newspaper,
  Plus,
  Search,
  Pin,
  AlertOctagon,
  Bell,
  Info,
  Calendar,
  User,
  Eye,
  Pencil,
  Trash2,
  Printer,
  FileSpreadsheet,
  CheckCircle2,
  Share2,
  X,
  FileText,
  Flame,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { SafetyNewsArticle, NewsCategory, NewsPriority } from '../types';
import { exportToStyledExcel } from '../utils/excelExporter';

interface SafetyNewsViewProps {
  newsList: SafetyNewsArticle[];
  onAddNews: (newArticle: SafetyNewsArticle) => void;
  onUpdateNews: (updatedArticle: SafetyNewsArticle) => void;
  onDeleteNews: (id: string) => void;
}

export const SafetyNewsView: React.FC<SafetyNewsViewProps> = ({
  newsList,
  onAddNews,
  onUpdateNews,
  onDeleteNews,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedPriority, setSelectedPriority] = useState<string>('ALL');

  // Modals
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState<SafetyNewsArticle | null>(null);
  const [viewingArticle, setViewingArticle] = useState<SafetyNewsArticle | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<NewsCategory>('แจ้งเตือนความปลอดภัย (Safety Alert)');
  const [priority, setPriority] = useState<NewsPriority>('สำคัญ (Important)');
  const [author, setAuthor] = useState('เจ้าหน้าที่ความปลอดภัย (จป.วิชาชีพ)');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isPinned, setIsPinned] = useState(false);

  // Filter Logic
  const filteredNews = newsList.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.summary.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.content.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory = selectedCategory === 'ALL' || item.category === selectedCategory;
    const matchesPriority = selectedPriority === 'ALL' || item.priority === selectedPriority;

    return matchesSearch && matchesCategory && matchesPriority;
  });

  // Sort pinned items first, then by date descending
  const sortedNews = [...filteredNews].sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return new Date(b.publishDate).getTime() - new Date(a.publishDate).getTime();
  });

  const handleOpenAdd = () => {
    setEditingArticle(null);
    setTitle('');
    setCategory('แจ้งเตือนความปลอดภัย (Safety Alert)');
    setPriority('สำคัญ (Important)');
    setAuthor('เจ้าหน้าที่ความปลอดภัย (จป.วิชาชีพ)');
    setSummary('');
    setContent('');
    setImageUrl('');
    setIsPinned(false);
    setIsFormModalOpen(true);
  };

  const handleOpenEdit = (article: SafetyNewsArticle) => {
    setEditingArticle(article);
    setTitle(article.title);
    setCategory(article.category);
    setPriority(article.priority);
    setAuthor(article.author);
    setSummary(article.summary);
    setContent(article.content);
    setImageUrl(article.imageUrl || '');
    setIsPinned(article.isPinned || false);
    setIsFormModalOpen(true);
  };

  const handleOpenDetail = (article: SafetyNewsArticle) => {
    // Increment view count artificially for preview
    const updated = { ...article, views: (article.views || 0) + 1 };
    onUpdateNews(updated);
    setViewingArticle(updated);
    setIsDetailModalOpen(true);
  };

  const handleDelete = (id: string) => {
    onDeleteNews(id);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !summary || !content) {
      alert('กรุณากรอกหัวข้อ สรุปย่อ และเนื้อหาข่าวสารให้ครบถ้วน');
      return;
    }

    if (editingArticle) {
      const updatedRecord: SafetyNewsArticle = {
        ...editingArticle,
        title,
        category,
        priority,
        author,
        summary,
        content,
        imageUrl: imageUrl || undefined,
        isPinned,
      };
      onUpdateNews(updatedRecord);
    } else {
      const today = new Date().toISOString().split('T')[0];
      const newRecord: SafetyNewsArticle = {
        id: `NEWS-${new Date().getFullYear()}-${String(newsList.length + 1).padStart(3, '0')}`,
        publishDate: today,
        title,
        category,
        priority,
        author,
        summary,
        content,
        imageUrl: imageUrl || undefined,
        views: 1,
        isPinned,
      };
      onAddNews(newRecord);
    }

    setIsFormModalOpen(false);
  };

  // Export to Styled Excel Spreadsheet
  const handleExportExcel = () => {
    const headers = [
      'รหัสข่าว',
      'วันที่ประกาศ',
      'หัวข้อข่าว',
      'หมวดหมู่',
      'ระดับความสำคัญ',
      'ผู้ประกาศ/ผู้เขียน',
      'สรุปย่อ',
      'เนื้อหาข่าวรายละเอียด',
      'การปักหมุด',
      'จำนวนผู้เข้าชม',
    ];

    const rows = sortedNews.map((item) => {
      let badgeStyle: 'danger' | 'warning' | 'info' = 'info';
      if (item.priority.includes('ด่วนมาก')) badgeStyle = 'danger';
      else if (item.priority.includes('สำคัญ')) badgeStyle = 'warning';

      return [
        { text: item.id, align: 'center' as const, isBold: true },
        { text: item.publishDate, align: 'center' as const },
        { text: item.title, isBold: true },
        item.category,
        { text: item.priority, badgeStyle, align: 'center' as const },
        item.author,
        item.summary,
        item.content,
        { text: item.isPinned ? '📌 ปักหมุด' : 'ปกติ', align: 'center' as const },
        { text: item.views || 0, align: 'right' as const },
      ];
    });

    const urgentCount = sortedNews.filter(n => n.priority.includes('ด่วนมาก')).length;

    exportToStyledExcel(
      `Safety_News_Export_${new Date().toISOString().split('T')[0]}`,
      'ข่าวสารและประกาศด้านความปลอดภัย (Safety News & Alerts)',
      [
        {
          title: 'รายการประกาศข่าวสารความปลอดภัย กฎหมายใหม่ และสาระน่ารู้ SHE',
          headers,
          rows,
        },
      ],
      [
        { label: 'จำนวนข่าวทั้งหมด', value: sortedNews.length },
        { label: 'แจ้งเตือนด่วนมาก', value: urgentCount },
        { label: 'ข่าวปักหมุด', value: sortedNews.filter(n => n.isPinned).length },
      ]
    );
  };

  // Print Summary PDF Report
  const handlePrintSummaryReport = () => {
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
        <title>รายงานสรุปข่าวสารและประกาศด้านความปลอดภัย (Safety News Summary)</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;600;700&display=swap');
          body { font-family: 'Sarabun', sans-serif; color: #0f172a; margin: 25px; font-size: 13px; line-height: 1.5; }
          .header { text-align: center; border-bottom: 2px solid #0f172a; padding-bottom: 12px; margin-bottom: 20px; }
          .header h1 { margin: 0; font-size: 20px; color: #0f172a; }
          .header p { margin: 4px 0 0 0; font-size: 12px; color: #475569; }
          table { width: 100%; border-collapse: collapse; margin-top: 15px; }
          th, td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: left; vertical-align: top; }
          th { background-color: #0f172a; color: #ffffff; font-size: 11px; font-weight: 600; }
          .priority-urgent { color: #dc2626; font-weight: bold; }
          .priority-important { color: #d97706; font-weight: bold; }
          .priority-normal { color: #2563eb; font-weight: bold; }
          .signatures { display: flex; justify-content: space-between; margin-top: 40px; page-break-inside: avoid; }
          .sig-box { width: 30%; text-align: center; }
          .sig-line { border-bottom: 1px dotted #475569; margin-bottom: 8px; height: 45px; }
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
          <h1>สรุปสาระสำคัญ ข่าวสารและประกาศด้านความปลอดภัย (Safety News & Alerts)</h1>
          <p>หน่วยงานความปลอดภัย อาชีวอนามัย และสภาพแวดล้อมในการทำงาน (SHE Department) | วันที่ออกรายงาน: ${new Date().toLocaleDateString('th-TH')}</p>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width: 12%;">วันที่ / รหัส</th>
              <th style="width: 15%;">หมวดหมู่</th>
              <th style="width: 12%;">ระดับความสำคัญ</th>
              <th style="width: 33%;">หัวข้อข่าวและสาระย่อ</th>
              <th style="width: 18%;">ผู้ประกาศ</th>
              <th style="width: 10%; text-align: center;">ยอดอ่าน</th>
            </tr>
          </thead>
          <tbody>
            ${sortedNews
              .map(
                (item) => `
              <tr>
                <td><b>${item.publishDate}</b><br><span style="font-size:10px; color:#64748b;">${item.id}</span></td>
                <td>${item.category}</td>
                <td class="${
                  item.priority.includes('ด่วนมาก')
                    ? 'priority-urgent'
                    : item.priority.includes('สำคัญ')
                    ? 'priority-important'
                    : 'priority-normal'
                }">
                  ${item.priority}
                </td>
                <td>
                  <strong>${item.title}</strong><br>
                  <span style="font-size:11px; color:#475569;">${item.summary}</span>
                </td>
                <td>${item.author}</td>
                <td style="text-align: center;">${item.views || 0} ครั้ง</td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>

        <div class="signatures">
          <div class="sig-box">
            <div class="sig-line"></div>
            <p><b>( ........................................................... )</b></p>
            <p>ผู้เรียบเรียงข่าวสาร / เจ้าหน้าที่ SHE</p>
          </div>
          <div class="sig-box">
            <div class="sig-line"></div>
            <p><b>( ........................................................... )</b></p>
            <p>เจ้าหน้าที่ความปลอดภัย (จป.วิชาชีพ)</p>
          </div>
          <div class="sig-box">
            <div class="sig-line"></div>
            <p><b>( ........................................................... )</b></p>
            <p>ผู้จัดการฝ่ายความปลอดภัยและสิ่งแวดล้อม</p>
          </div>
        </div>
      </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  // Print Single Safety Bulletin Alert (PDF)
  const handlePrintBulletin = (article: SafetyNewsArticle) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('เบราว์เซอร์บล็อกหน้าต่างใหม่ กรุณายกเลิกบล็อกป๊อปอัป');
      return;
    }

    const isUrgent = article.priority.includes('ด่วนมาก');

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="th">
      <head>
        <meta charset="UTF-8">
        <title>ใบประกาศความปลอดภัย (Safety Bulletin) - ${article.title}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;600;700&display=swap');
          body { font-family: 'Sarabun', sans-serif; color: #0f172a; margin: 20px; font-size: 14px; line-height: 1.6; }
          .bulletin-card {
            border: 3px solid ${isUrgent ? '#dc2626' : '#0284c7'};
            border-radius: 8px;
            padding: 20px;
            background: #fff;
          }
          .bulletin-header {
            text-align: center;
            background: ${isUrgent ? '#fef2f2' : '#f0f9ff'};
            border-bottom: 2px solid ${isUrgent ? '#fca5a5' : '#bae6fd'};
            padding: 15px;
            margin: -20px -20px 20px -20px;
            border-top-left-radius: 5px;
            border-top-right-radius: 5px;
          }
          .bulletin-tag {
            display: inline-block;
            background: ${isUrgent ? '#dc2626' : '#0284c7'};
            color: #fff;
            padding: 4px 12px;
            font-size: 12px;
            font-weight: bold;
            border-radius: 20px;
            text-transform: uppercase;
            margin-bottom: 8px;
          }
          .bulletin-title {
            font-size: 20px;
            font-weight: bold;
            color: ${isUrgent ? '#991b1b' : '#0369a1'};
            margin: 0;
          }
          .meta-info {
            display: flex;
            justify-content: space-between;
            font-size: 12px;
            color: #64748b;
            border-bottom: 1px solid #e2e8f0;
            padding-bottom: 10px;
            margin-bottom: 16px;
          }
          .summary-box {
            background: #f8fafc;
            border-left: 4px solid ${isUrgent ? '#dc2626' : '#0284c7'};
            padding: 12px 16px;
            font-weight: 600;
            margin-bottom: 20px;
            font-size: 14px;
          }
          .content-body {
            white-space: pre-line;
            font-size: 13.5px;
            color: #1e293b;
            line-height: 1.7;
          }
          .signatures {
            display: flex;
            justify-content: space-between;
            margin-top: 40px;
            page-break-inside: avoid;
          }
          .sig-box { width: 45%; text-align: center; }
          .sig-line { border-bottom: 1px dotted #475569; margin-bottom: 8px; height: 45px; }
          @media print { .no-print { display: none; } body { margin: 8mm; } }
        </style>
      </head>
      <body>
        <div class="no-print" style="margin-bottom: 15px; text-align: right;">
          <button onclick="window.print()" style="background:#059669; color:white; border:none; padding:8px 16px; border-radius:4px; font-weight:bold; cursor:pointer;">
            🖨️ พิมพ์ใบประกาศ / บันทึกเป็น PDF
          </button>
        </div>

        <div class="bulletin-card">
          <div class="bulletin-header">
            <span class="bulletin-tag">${article.priority} • ${article.category}</span>
            <h1 class="bulletin-title">${article.title}</h1>
          </div>

          <div class="meta-info">
            <div><strong>วันที่ประกาศ:</strong> ${article.publishDate} (รหัส: ${article.id})</div>
            <div><strong>ผู้รับผิดชอบ/ผู้เขียน:</strong> ${article.author}</div>
          </div>

          <div class="summary-box">
            📌 สาระสำคัญโดยสรุป: ${article.summary}
          </div>

          <div class="content-body">
            ${article.content}
          </div>

          <div class="signatures">
            <div class="sig-box">
              <div class="sig-line"></div>
              <p><b>( ........................................................... )</b></p>
              <p>ผู้จัดทำประกาศ / เจ้าหน้าที่ SHE</p>
            </div>
            <div class="sig-box">
              <div class="sig-line"></div>
              <p><b>( ........................................................... )</b></p>
              <p>เจ้าหน้าที่ความปลอดภัย (จป.วิชาชีพ)</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  const getPriorityBadge = (priority: string) => {
    if (priority.includes('ด่วนมาก')) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
          <Flame className="w-3 h-3 mr-1 text-rose-600" />
          {priority}
        </span>
      );
    }
    if (priority.includes('สำคัญ')) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
          <Bell className="w-3 h-3 mr-1 text-amber-600" />
          {priority}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-sky-50 text-sky-800 border border-sky-200">
        <Info className="w-3 h-3 mr-1 text-sky-600" />
        {priority}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center">
            <Newspaper className="w-5 h-5 text-emerald-600 mr-2" />
            7. Safety News (ข่าวสารและประกาศด้านความปลอดภัย)
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            ศูนย์รวมข่าวสาร แจ้งเตือนภัยความปลอดภัย (Safety Alert), กฎหมายใหม่, สาระน่ารู้ SHE และประกาศนโยบายองค์กร
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Export Excel */}
          <button
            onClick={handleExportExcel}
            className="inline-flex items-center space-x-1.5 bg-slate-100 hover:bg-slate-200 text-emerald-800 border border-emerald-300 text-xs font-semibold px-3 py-2 rounded-lg transition-colors cursor-pointer"
            title="ส่งออกข่าวสารความปลอดภัยเป็นไฟล์ Excel CSV"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>ส่งออก Excel</span>
          </button>

          {/* Print Report PDF */}
          <button
            onClick={handlePrintSummaryReport}
            className="inline-flex items-center space-x-1.5 bg-slate-100 hover:bg-slate-200 text-amber-800 border border-amber-300 text-xs font-semibold px-3 py-2 rounded-lg transition-colors cursor-pointer"
            title="พิมพ์สรุปข่าวสารและประกาศเป็น PDF"
          >
            <Printer className="w-4 h-4 text-amber-600" />
            <span>พิมพ์รายงาน PDF</span>
          </button>

          {/* Create News Article */}
          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3.5 py-2 rounded-lg transition-colors shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>สร้างข่าวสารใหม่</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="ค้นหาหัวข้อข่าว, สาระ หรือผู้ประกาศ..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-emerald-500 cursor-pointer"
          >
            <option value="ALL">หมวดหมู่ทั้งหมด</option>
            <option value="แจ้งเตือนความปลอดภัย (Safety Alert)">แจ้งเตือนความปลอดภัย (Safety Alert)</option>
            <option value="กฎหมาย/ระเบียบใหม่ (SHE Laws)">กฎหมาย/ระเบียบใหม่ (SHE Laws)</option>
            <option value="สาระน่ารู้ SHE (Safety Tips)">สาระน่ารู้ SHE (Safety Tips)</option>
            <option value="ข่าวสารและกิจกรรม (SHE News & Event)">ข่าวสารและกิจกรรม (SHE News & Event)</option>
            <option value="ประกาศนโยบาย (SHE Policy)">ประกาศนโยบาย (SHE Policy)</option>
          </select>

          {/* Priority Filter */}
          <select
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-emerald-500 cursor-pointer"
          >
            <option value="ALL">ความสำคัญทั้งหมด</option>
            <option value="ด่วนมาก (Urgent)">ด่วนมาก (Urgent)</option>
            <option value="สำคัญ (Important)">สำคัญ (Important)</option>
            <option value="ทั่วไป (Normal)">ทั่วไป (Normal)</option>
          </select>
        </div>
      </div>

      {/* News Grid Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sortedNews.map((article) => {
          return (
            <div
              key={article.id}
              className={`bg-white border rounded-xl p-5 shadow-sm hover:border-slate-300 transition-all flex flex-col justify-between relative ${
                article.isPinned
                  ? 'border-emerald-300 bg-emerald-50/20'
                  : 'border-slate-200'
              }`}
            >
              {/* Pinned Tag */}
              {article.isPinned && (
                <div className="absolute top-3 right-3 flex items-center text-[10px] font-bold text-emerald-800 bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded-full">
                  <Pin className="w-3 h-3 mr-1 fill-emerald-600 text-emerald-600" />
                  ข่าวปักหมุด
                </div>
              )}

              <div>
                {/* Meta Header */}
                <div className="flex flex-wrap items-center gap-2 mb-2 pr-20">
                  {getPriorityBadge(article.priority)}
                  <span className="text-[11px] font-medium text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                    {article.category}
                  </span>
                </div>

                {/* Title */}
                <h3
                  onClick={() => handleOpenDetail(article)}
                  className="text-sm font-bold text-slate-900 hover:text-emerald-700 transition-colors cursor-pointer line-clamp-2 mb-2"
                >
                  {article.title}
                </h3>

                {/* Summary */}
                <p className="text-xs text-slate-600 line-clamp-3 mb-4 leading-relaxed">
                  {article.summary}
                </p>
              </div>

              {/* Card Footer */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <div className="flex items-center space-x-3">
                  <span className="flex items-center">
                    <Calendar className="w-3.5 h-3.5 mr-1 text-slate-400" />
                    {article.publishDate}
                  </span>
                  <span className="flex items-center">
                    <User className="w-3.5 h-3.5 mr-1 text-slate-400" />
                    {article.author}
                  </span>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center space-x-1.5">
                  <button
                    onClick={() => handleOpenDetail(article)}
                    title="อ่านรายละเอียดข่าว"
                    className="p-1.5 bg-slate-100 hover:bg-slate-200 text-emerald-700 rounded-lg transition-colors cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => handlePrintBulletin(article)}
                    title="พิมพ์ใบประกาศ PDF"
                    className="p-1.5 bg-slate-100 hover:bg-slate-200 text-sky-700 rounded-lg transition-colors cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => handleOpenEdit(article)}
                    title="แก้ไขข่าว"
                    className="p-1.5 bg-slate-100 hover:bg-slate-200 text-amber-700 rounded-lg transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => handleDelete(article.id)}
                    title="ลบข่าว"
                    className="p-1.5 bg-slate-100 hover:bg-slate-200 text-rose-700 rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {sortedNews.length === 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-slate-500 shadow-sm">
          <Newspaper className="w-12 h-12 mx-auto text-slate-300 mb-3" />
          <p className="text-sm font-semibold text-slate-700">ไม่พบข้อมูลข่าวสารด้านความปลอดภัย</p>
          <p className="text-xs text-slate-400 mt-1">ลองเปลี่ยนคำค้นหา หรือสร้างข่าวสารใหม่</p>
        </div>
      )}

      {/* Modal: Read Full Article */}
      {isDetailModalOpen && viewingArticle && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-xl text-slate-900">
            {/* Modal Header */}
            <div className="flex justify-between items-start border-b border-slate-200 pb-4 mb-4">
              <div>
                <div className="flex items-center space-x-2 mb-2">
                  {getPriorityBadge(viewingArticle.priority)}
                  <span className="text-xs text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                    {viewingArticle.category}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-slate-900 leading-snug">{viewingArticle.title}</h2>
              </div>
              <button
                onClick={() => setIsDetailModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Meta Row */}
            <div className="flex flex-wrap items-center justify-between text-xs text-slate-600 bg-slate-50 p-3 rounded-lg mb-4 border border-slate-200">
              <div className="flex items-center space-x-4">
                <span>📅 วันที่ประกาศ: <strong className="text-slate-800">{viewingArticle.publishDate}</strong></span>
                <span>✍️ ผู้ประกาศ: <strong className="text-slate-800">{viewingArticle.author}</strong></span>
              </div>
              <div>รหัสข่าว: <span className="font-mono text-slate-700">{viewingArticle.id}</span></div>
            </div>

            {/* Summary Box */}
            <div className="bg-emerald-50 border-l-4 border-emerald-600 p-3.5 rounded-r-lg mb-5 text-xs text-emerald-900">
              <span className="font-bold">สาระสำคัญโดยสรุป:</span> {viewingArticle.summary}
            </div>

            {/* Content Body */}
            <div className="text-xs text-slate-800 whitespace-pre-line leading-relaxed space-y-3 bg-slate-50 p-4 rounded-lg border border-slate-200">
              {viewingArticle.content}
            </div>

            {/* Footer Buttons */}
            <div className="mt-6 flex justify-between items-center border-t border-slate-200 pt-4">
              <button
                onClick={() => handlePrintBulletin(viewingArticle)}
                className="inline-flex items-center space-x-1.5 bg-slate-100 hover:bg-slate-200 text-sky-800 border border-sky-300 text-xs font-semibold px-4 py-2 rounded-lg transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4 text-sky-600" />
                <span>พิมพ์ใบประกาศ PDF</span>
              </button>

              <button
                onClick={() => setIsDetailModalOpen(false)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs px-4 py-2 rounded-lg transition-colors cursor-pointer border border-slate-200 font-semibold"
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Add / Edit Safety News Form */}
      {isFormModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-xl text-slate-900">
            <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
              <Newspaper className="w-5 h-5 text-emerald-600 mr-2" />
              {editingArticle ? 'แก้ไขข่าวสารความปลอดภัย' : 'สร้างข่าวสาร / ประกาศความปลอดภัยใหม่'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {/* Title */}
              <div>
                <label className="block text-slate-700 font-medium mb-1">หัวข้อข่าวสาร / หัวข้อประกาศ *</label>
                <input
                  type="text"
                  required
                  placeholder="เช่น Safety Alert: คำเตือนความปลอดภัยในการทำงานกับสารเคมี"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Category & Priority */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">หมวดหมู่</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as NewsCategory)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:border-emerald-500 cursor-pointer"
                  >
                    <option value="แจ้งเตือนความปลอดภัย (Safety Alert)">แจ้งเตือนความปลอดภัย (Safety Alert)</option>
                    <option value="กฎหมาย/ระเบียบใหม่ (SHE Laws)">กฎหมาย/ระเบียบใหม่ (SHE Laws)</option>
                    <option value="สาระน่ารู้ SHE (Safety Tips)">สาระน่ารู้ SHE (Safety Tips)</option>
                    <option value="ข่าวสารและกิจกรรม (SHE News & Event)">ข่าวสารและกิจกรรม (SHE News & Event)</option>
                    <option value="ประกาศนโยบาย (SHE Policy)">ประกาศนโยบาย (SHE Policy)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">ระดับความสำคัญ</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as NewsPriority)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:border-emerald-500 cursor-pointer"
                  >
                    <option value="ด่วนมาก (Urgent)">ด่วนมาก (Urgent)</option>
                    <option value="สำคัญ (Important)">สำคัญ (Important)</option>
                    <option value="ทั่วไป (Normal)">ทั่วไป (Normal)</option>
                  </select>
                </div>
              </div>

              {/* Author */}
              <div>
                <label className="block text-slate-700 font-medium mb-1">ผู้ประกาศ / ผู้รับผิดชอบ</label>
                <input
                  type="text"
                  placeholder="เช่น เจ้าหน้าที่ความปลอดภัย (จป.วิชาชีพ), คณะกรรมการ คปอ."
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Summary */}
              <div>
                <label className="block text-slate-700 font-medium mb-1">สรุปย่อ (Summary) *</label>
                <textarea
                  required
                  rows={2}
                  placeholder="สรุปสั้นๆ 1-2 ประโยคสำหรับแสดงบนการ์ดข่าว..."
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Detailed Content */}
              <div>
                <label className="block text-slate-700 font-medium mb-1">เนื้อหาข่าวสารฉบับเต็ม *</label>
                <textarea
                  required
                  rows={6}
                  placeholder="รายละเอียด ข้อปฏิบัติ ข้อควรระวัง ขั้นตอน และคำแนะนำด้านความปลอดภัย..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Pinned Checkbox */}
              <div className="flex items-center space-x-2 pt-1">
                <input
                  type="checkbox"
                  id="isPinned"
                  checked={isPinned}
                  onChange={(e) => setIsPinned(e.target.checked)}
                  className="w-4 h-4 rounded bg-slate-50 border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                />
                <label htmlFor="isPinned" className="text-slate-700 font-medium cursor-pointer">
                  📌 ปักหมุดข่าวนี้ไว้ด้านบนสุด (Pinned Announcement)
                </label>
              </div>

              {/* Form Buttons */}
              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsFormModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors cursor-pointer border border-slate-200 font-medium"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg transition-colors cursor-pointer shadow-sm"
                >
                  {editingArticle ? 'บันทึกการแก้ไข' : 'ลงประกาศข่าวสาร'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
