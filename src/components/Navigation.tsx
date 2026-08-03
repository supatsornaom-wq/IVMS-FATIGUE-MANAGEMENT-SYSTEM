import React, { useState } from 'react';
import {
  LayoutDashboard,
  Layers,
  FileCheck2,
  ClipboardCheck,
  Truck,
  Route,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Zap,
  Menu,
  X,
} from 'lucide-react';

export type TabType = 
  | 'dashboard'
  | 'ivms_records'
  | 'vehicle_fleet'
  | 'truck_stats'
  | 'investigation_report'
  | 'truck_shipment'
  | 'fatigue_dashboard'
  | 'fatigue_records'
  | 'fatigue_vehicle_fleet'
  | 'fatigue_truck_stats'
  | 'fatigue_investigation_report';

interface NavigationProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  isCollapsed?: boolean;
  setIsCollapsed?: (collapsed: boolean) => void;
  badgeCounts?: {
    nearMissCount?: number;
    accidentCount?: number;
    openLegalCount?: number;
    activePermits?: number;
  };
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  setActiveTab,
  isCollapsed = false,
  setIsCollapsed,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const ivmsNavItems = [
    {
      id: 'dashboard' as TabType,
      label: 'Dashboard สรุปผล IVMS',
      shortLabel: 'Dashboard IVMS',
      icon: LayoutDashboard,
    },
    {
      id: 'ivms_records' as TabType,
      label: '1. บันทึกสถิติ Alarm IVMS',
      shortLabel: '1. Alarm IVMS',
      icon: Layers,
    },
    {
      id: 'vehicle_fleet' as TabType,
      label: '2. ข้อมูลยานพาหนะ & ไมล์สะสม',
      shortLabel: '2. ข้อมูลยานพาหนะ',
      icon: Truck,
    },
    {
      id: 'truck_stats' as TabType,
      label: '3. สถิติรายทะเบียน (IVMS)',
      shortLabel: '3. สถิติรายทะเบียน',
      icon: FileCheck2,
    },
    {
      id: 'investigation_report' as TabType,
      label: '4. รายงานผลการสอบสวน',
      shortLabel: '4. รายงานการสอบสวน',
      icon: ClipboardCheck,
    },
    {
      id: 'truck_shipment' as TabType,
      label: '5. Truck Shipment',
      shortLabel: '5. Truck Shipment',
      icon: Route,
    },
  ];

  const fatigueNavItems = [
    {
      id: 'fatigue_dashboard' as TabType,
      label: 'Dashboard สรุปผล FATIGUE',
      shortLabel: 'Dashboard FATIGUE',
      icon: LayoutDashboard,
    },
    {
      id: 'fatigue_records' as TabType,
      label: '1. บันทึกสถิติ Alarm FATIGUE',
      shortLabel: '1. Alarm FATIGUE',
      icon: Layers,
    },
    {
      id: 'fatigue_truck_stats' as TabType,
      label: '2. สถิติรายทะเบียน (FATIGUE)',
      shortLabel: '2. สถิติรายทะเบียน',
      icon: FileCheck2,
    },
    {
      id: 'fatigue_investigation_report' as TabType,
      label: '3. รายงานผลการสอบสวน',
      shortLabel: '3. รายงานการสอบสวน',
      icon: ClipboardCheck,
    },
  ];

  const toggleCollapse = () => {
    if (setIsCollapsed) {
      setIsCollapsed(!isCollapsed);
    }
  };

  const handleTabClick = (tabId: TabType) => {
    setActiveTab(tabId);
    setMobileOpen(false);
  };

  return (
    <>
      {/* Mobile Top Bar Toggle Button (visible on mobile only) */}
      <div className="md:hidden bg-white border-b border-slate-200 px-4 py-2.5 flex items-center justify-between sticky top-0 z-40 shadow-sm">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-700">
            <Truck className="w-5 h-5" />
          </div>
          <span className="font-bold text-sm text-slate-900">เมนูเครื่องมือระบบ</span>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg cursor-pointer border border-slate-300"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Backdrop Overlay */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Vertical Sidebar */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-40 h-screen bg-white border-r border-slate-200 text-slate-800 flex flex-col transition-all duration-300 shadow-sm shrink-0 ${
          mobileOpen ? 'translate-x-0 w-72' : '-translate-x-full md:translate-x-0'
        } ${isCollapsed ? 'md:w-20' : 'md:w-72'}`}
      >
        {/* Sidebar Header */}
        <div className="p-4 border-b border-slate-200 flex items-center justify-between min-h-[65px] bg-slate-50">
          <div className="flex items-center space-x-3 overflow-hidden">
            <div className="w-9 h-9 rounded-xl bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-700 shrink-0 shadow-sm">
              <ShieldCheck className="w-5 h-5 text-amber-600" />
            </div>
            {!isCollapsed && (
              <div className="transition-opacity duration-200 whitespace-nowrap overflow-hidden">
                <h2 className="text-sm font-extrabold text-slate-900 tracking-wide">
                  IVMS & FATIGUE
                </h2>
                <p className="text-[10px] text-amber-700 font-bold tracking-tight">
                  SHE Safety Control Panel
                </p>
              </div>
            )}
          </div>

          {/* Desktop Collapse Button */}
          <button
            onClick={toggleCollapse}
            className="hidden md:flex p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 rounded-lg border border-slate-300 transition-all cursor-pointer shrink-0 ml-1"
            title={isCollapsed ? 'ขยายแถบเมนู (Expand)' : 'ย่อแถบเมนู (Collapse)'}
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Sidebar Nav Items List */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6 scrollbar-thin scrollbar-thumb-slate-700">
          
          {/* IVMS Group */}
          <div className="space-y-1.5">
            <div className={`px-2 mb-2 flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
              {!isCollapsed ? (
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></span>
                  <span className="text-[11px] font-extrabold text-emerald-800 uppercase tracking-wider">
                    ระบบ IVMS MANAGEMENT
                  </span>
                </div>
              ) : (
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse" title="ระบบ IVMS MANAGEMENT"></span>
              )}
            </div>

            {ivmsNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleTabClick(item.id)}
                  title={isCollapsed ? item.label : undefined}
                  className={`w-full flex items-center ${
                    isCollapsed ? 'justify-center px-2 py-3' : 'justify-between px-3 py-2.5'
                  } rounded-xl text-xs font-bold transition-all cursor-pointer group ${
                    isActive
                      ? 'bg-amber-500 text-slate-950 shadow-md font-black ring-2 ring-amber-400'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-800 hover:text-slate-900 border border-slate-200'
                  }`}
                >
                  <div className={`flex items-center ${isCollapsed ? '' : 'space-x-3'} min-w-0`}>
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-110 ${
                        isActive ? 'text-slate-950' : 'text-amber-600'
                      }`}
                    />
                    {!isCollapsed && (
                      <span className="truncate text-left tracking-tight">
                        {item.label}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="border-t border-slate-200 my-2" />

          {/* FATIGUE Group */}
          <div className="space-y-1.5">
            <div className={`px-2 mb-2 flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
              {!isCollapsed ? (
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-violet-600 animate-pulse"></span>
                  <span className="text-[11px] font-extrabold text-violet-800 uppercase tracking-wider">
                    ระบบ FATIGUE MANAGEMENT
                  </span>
                </div>
              ) : (
                <span className="w-2.5 h-2.5 rounded-full bg-violet-600 animate-pulse" title="ระบบ FATIGUE MANAGEMENT"></span>
              )}
            </div>

            {fatigueNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleTabClick(item.id)}
                  title={isCollapsed ? item.label : undefined}
                  className={`w-full flex items-center ${
                    isCollapsed ? 'justify-center px-2 py-3' : 'justify-between px-3 py-2.5'
                  } rounded-xl text-xs font-bold transition-all cursor-pointer group ${
                    isActive
                      ? 'bg-violet-600 text-white shadow-md font-black ring-2 ring-violet-400'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-800 hover:text-slate-900 border border-slate-200'
                  }`}
                >
                  <div className={`flex items-center ${isCollapsed ? '' : 'space-x-3'} min-w-0`}>
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-110 ${
                        isActive ? 'text-white' : 'text-violet-600'
                      }`}
                    />
                    {!isCollapsed && (
                      <span className="truncate text-left tracking-tight">
                        {item.label}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

        </div>

        {/* Sidebar Footer Info */}
        <div className="p-3 border-t border-slate-200 bg-slate-50 text-[11px] text-slate-600 font-medium flex items-center justify-between">
          {!isCollapsed ? (
            <div className="flex items-center space-x-2 w-full justify-between">
              <span className="text-[10px] text-slate-500 font-mono font-semibold">v2.5 • Full Screen Mode</span>
              <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-300 text-[10px] font-bold">
                Online
              </span>
            </div>
          ) : (
            <div className="w-full flex justify-center" title="ระบบพร้อมใช้งาน">
              <Zap className="w-4 h-4 text-emerald-600 animate-pulse" />
            </div>
          )}
        </div>
      </aside>
    </>
  );
};

