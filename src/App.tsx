import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Navigation, TabType } from './components/Navigation';
import { DashboardView } from './components/DashboardView';
import { IvmsAlarmView } from './components/IvmsAlarmView';
import { VehicleFleetView } from './components/VehicleFleetView';
import { TruckAlarmStatsView } from './components/TruckAlarmStatsView';
import { InvestigationReportView } from './components/InvestigationReportView';
import { TruckShipmentView } from './components/TruckShipmentView';
import { RiskAssessmentView } from './components/RiskAssessmentView';
import { LegalComplianceView } from './components/LegalComplianceView';
import { SafetyInspectionView } from './components/SafetyInspectionView';
import { NearMissView } from './components/NearMissView';
import { AccidentIncidentView } from './components/AccidentIncidentView';
import { WorkPermitView } from './components/WorkPermitView';
import { SafetyKPIView } from './components/SafetyKPIView';
import { SafetyTrainingView } from './components/SafetyTrainingView';
import { SafetyNewsView } from './components/SafetyNewsView';
import { SafetyPlanView } from './components/SafetyPlanView';
import { ExportDataModal } from './components/ExportDataModal';
import { GoogleSheetsSyncModal } from './components/GoogleSheetsSyncModal';
import { GoogleSheetsService } from './utils/googleSheetsService';
import { SHEStorage } from './utils/storage';
import { normalizePlateValue, normalizeContractGroup, formatThaiDateTime } from './utils/alarmUtils';
import {
  AccidentRecord,
  NearMissRecord,
  RiskAssessment,
  LegalCompliance,
  SafetyInspection,
  WorkPermit,
  SafetyKPI,
  SafetyTrainingRecord,
  SafetyNewsArticle,
  SafetyPlanItem,
  IvmsAlarmRecord,
  VehicleFleetItem,
  TruckAlarmRecord,
} from './types';

import { TruckShipmentRecord } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [selectedMonth, setSelectedMonth] = useState<string>('ALL');
  const [isExportModalOpen, setIsExportModalOpen] = useState<boolean>(false);
  const [isGoogleSheetsModalOpen, setIsGoogleSheetsModalOpen] = useState<boolean>(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);

  // State
  const [accidents, setAccidents] = useState<AccidentRecord[]>([]);
  const [nearMisses, setNearMisses] = useState<NearMissRecord[]>([]);
  const [risks, setRisks] = useState<RiskAssessment[]>([]);
  const [legals, setLegals] = useState<LegalCompliance[]>([]);
  const [inspections, setInspections] = useState<SafetyInspection[]>([]);
  const [workPermits, setWorkPermits] = useState<WorkPermit[]>([]);
  const [kpis, setKPIs] = useState<SafetyKPI[]>([]);
  const [trainings, setTrainings] = useState<SafetyTrainingRecord[]>([]);
  const [newsList, setNewsList] = useState<SafetyNewsArticle[]>([]);
  const [safetyPlans, setSafetyPlans] = useState<SafetyPlanItem[]>([]);
  const [ivmsAlarms, setIvmsAlarms] = useState<IvmsAlarmRecord[]>([]);
  const [vehicles, setVehicles] = useState<VehicleFleetItem[]>([]);
  const [truckAlarms, setTruckAlarms] = useState<TruckAlarmRecord[]>([]);
  const [truckAlarmsLastUpdated, setTruckAlarmsLastUpdated] = useState<string>('ยังไม่มีการนำเข้าข้อมูล');
  const [truckShipments, setTruckShipments] = useState<TruckShipmentRecord[]>([]);

  const [fatigueAlarms, setFatigueAlarms] = useState<IvmsAlarmRecord[]>([]);
  const [fatigueVehicles, setFatigueVehicles] = useState<VehicleFleetItem[]>([]);
  const [fatigueTruckAlarms, setFatigueTruckAlarms] = useState<TruckAlarmRecord[]>([]);
  const [fatigueTruckAlarmsLastUpdated, setFatigueTruckAlarmsLastUpdated] = useState<string>('ยังไม่มีการนำเข้าข้อมูล');

  // Load from Storage & Sync
  useEffect(() => {
    // Initial Sync Reads
    const loadInitialState = () => {
      setAccidents(SHEStorage.getAccidents());
      setNearMisses(SHEStorage.getNearMisses());
      setRisks(SHEStorage.getRisks());
      setLegals(SHEStorage.getLegals());
      setInspections(SHEStorage.getInspections());
      setWorkPermits(SHEStorage.getWorkPermits());
      setKPIs(SHEStorage.getKPIs());
      setTrainings(SHEStorage.getTrainings());
      setNewsList(SHEStorage.getNews());
      setSafetyPlans(SHEStorage.getSafetyPlans());
      setIvmsAlarms(SHEStorage.getIvmsAlarms());
      setVehicles(SHEStorage.getVehicleFleet());
      setTruckAlarms(SHEStorage.getTruckAlarms());
      setTruckAlarmsLastUpdated(SHEStorage.getTruckAlarmsLastUpdated());
      setTruckShipments(SHEStorage.getTruckShipments());

      setFatigueAlarms(SHEStorage.getFatigueAlarms());
      setFatigueVehicles(SHEStorage.getFatigueVehicleFleet());
      setFatigueTruckAlarms(SHEStorage.getFatigueTruckAlarms());
      setFatigueTruckAlarmsLastUpdated(SHEStorage.getFatigueTruckAlarmsLastUpdated());
    };

    loadInitialState();

    // Handler for real-time storage sync across views & components
    const handleStorageUpdate = (e: any) => {
      const { key, value } = e.detail || {};
      if (!key) return;

      if (key === 'IVMS_ALARMS') setIvmsAlarms(value);
      else if (key === 'FATIGUE_ALARMS') setFatigueAlarms(value);
      else if (key === 'TRUCK_ALARMS') setTruckAlarms(value);
      else if (key === 'FATIGUE_TRUCK_ALARMS') setFatigueTruckAlarms(value);
      else if (key === 'TRUCK_SHIPMENTS') setTruckShipments(value);
      else if (key === 'VEHICLE_FLEET') setVehicles(value);
      else if (key === 'FATIGUE_VEHICLE_FLEET') setFatigueVehicles(value);
      else if (key === 'ACCIDENTS') setAccidents(value);
      else if (key === 'NEARMISSES') setNearMisses(value);
      else if (key === 'RISKS') setRisks(value);
      else if (key === 'LEGALS') setLegals(value);
      else if (key === 'INSPECTIONS') setInspections(value);
      else if (key === 'WORKPERMITS') setWorkPermits(value);
      else if (key === 'KPIS') setKPIs(value);
      else if (key === 'TRAININGS') setTrainings(value);
      else if (key === 'NEWS') setNewsList(value);
      else if (key === 'SAFETY_PLANS') setSafetyPlans(value);
      else if (key === 'TRUCK_ALARMS_LAST_UPDATED') setTruckAlarmsLastUpdated(value);
      else if (key === 'FATIGUE_TRUCK_ALARMS_LAST_UPDATED') setFatigueTruckAlarmsLastUpdated(value);

      // Trigger auto-sync to Google Sheets if configured
      GoogleSheetsService.triggerAutoSync();
    };

    window.addEventListener('she_storage_updated', handleStorageUpdate);

    // Hydrate asynchronously from IndexedDB on app startup
    SHEStorage.initStorageHydration((key, value) => {
      if (key === 'IVMS_ALARMS') setIvmsAlarms(value);
      else if (key === 'FATIGUE_ALARMS') setFatigueAlarms(value);
      else if (key === 'TRUCK_ALARMS') setTruckAlarms(value);
      else if (key === 'FATIGUE_TRUCK_ALARMS') setFatigueTruckAlarms(value);
      else if (key === 'TRUCK_SHIPMENTS') setTruckShipments(value);
      else if (key === 'VEHICLE_FLEET') setVehicles(value);
      else if (key === 'FATIGUE_VEHICLE_FLEET') setFatigueVehicles(value);
      else if (key === 'ACCIDENTS') setAccidents(value);
      else if (key === 'NEARMISSES') setNearMisses(value);
      else if (key === 'RISKS') setRisks(value);
      else if (key === 'LEGALS') setLegals(value);
      else if (key === 'INSPECTIONS') setInspections(value);
      else if (key === 'WORKPERMITS') setWorkPermits(value);
      else if (key === 'KPIS') setKPIs(value);
      else if (key === 'TRAININGS') setTrainings(value);
      else if (key === 'NEWS') setNewsList(value);
      else if (key === 'SAFETY_PLANS') setSafetyPlans(value);
      else if (key === 'TRUCK_ALARMS_LAST_UPDATED') setTruckAlarmsLastUpdated(value);
      else if (key === 'FATIGUE_TRUCK_ALARMS_LAST_UPDATED') setFatigueTruckAlarmsLastUpdated(value);
    });

    return () => {
      window.removeEventListener('she_storage_updated', handleStorageUpdate);
    };
  }, []);

  const syncIvmsToFleet = (updatedList: IvmsAlarmRecord[], system: 'IVMS' | 'FATIGUE') => {
    // Build / Update Vehicle Fleet items only (Do NOT overwrite Topic 3 TruckAlarms)
    const currentFleet = system === 'FATIGUE'
      ? (fatigueVehicles.length > 0 ? fatigueVehicles : SHEStorage.getFatigueVehicleFleet())
      : (vehicles.length > 0 ? vehicles : SHEStorage.getVehicleFleet());

    const fleetMap = new Map<string, VehicleFleetItem>();
    (currentFleet || []).forEach((v) => {
      const normP = normalizePlateValue(v.plate);
      if (normP) {
        fleetMap.set(normP, { ...v, totalAlarms: 0 });
      }
    });

    const plateAlarmsSumMap: { [plate: string]: { total: number; maxMileage: number; driverName?: string; contractGroup?: string } } = {};

    updatedList.forEach((r) => {
      if (r.plate) {
        const normP = normalizePlateValue(r.plate);
        if (normP && normP !== 'ALL') {
          if (!plateAlarmsSumMap[normP]) {
            plateAlarmsSumMap[normP] = { total: 0, maxMileage: 0, driverName: r.driverName, contractGroup: r.contractGroup };
          }
          plateAlarmsSumMap[normP].total += Number(r.totalAlarm) || 0;
          const rMileage = Number(r.totalMileageKm) || 0;
          if (rMileage > 0) {
            plateAlarmsSumMap[normP].maxMileage = Math.max(plateAlarmsSumMap[normP].maxMileage, rMileage);
          }
          if (!plateAlarmsSumMap[normP].driverName && r.driverName) {
            plateAlarmsSumMap[normP].driverName = r.driverName;
          }
        }
      }
    });

    Object.entries(plateAlarmsSumMap).forEach(([normP, info]) => {
      if (fleetMap.has(normP)) {
        const existing = fleetMap.get(normP)!;
        fleetMap.set(normP, {
          ...existing,
          totalAlarms: info.total,
          totalMileageKm: info.maxMileage > 0 ? info.maxMileage : (existing.totalMileageKm || 0),
          driverName: existing.driverName || info.driverName || 'พนักงานขับรถ',
          contractGroup: existing.contractGroup || normalizeContractGroup(info.contractGroup || '', normP),
        });
      } else {
        fleetMap.set(normP, {
          plate: normP,
          type: 'รถหัวลากเทรลเลอร์',
          contractGroup: normalizeContractGroup(info.contractGroup || 'COD-CLEAN/FUEL-SOUTH', normP),
          driverName: info.driverName || 'พนักงานขับรถ',
          totalMileageKm: info.maxMileage || 0,
          totalAlarms: info.total,
          lastInspectionDate: new Date().toISOString().split('T')[0],
          status: 'พร้อมใช้งาน',
        });
      }
    });

    const updatedFleet = Array.from(fleetMap.values());

    if (system === 'FATIGUE') {
      setFatigueVehicles(updatedFleet);
      SHEStorage.setFatigueVehicleFleet(updatedFleet);
    } else {
      setVehicles(updatedFleet);
      SHEStorage.setVehicleFleet(updatedFleet);
    }
  };

  const handleUpdateIvmsAlarms = (updatedList: IvmsAlarmRecord[]) => {
    setIvmsAlarms(updatedList);
    SHEStorage.setIvmsAlarms(updatedList);
    syncIvmsToFleet(updatedList, 'IVMS');
  };

  const handleUpdateFatigueAlarms = (updatedList: IvmsAlarmRecord[]) => {
    setFatigueAlarms(updatedList);
    SHEStorage.setFatigueAlarms(updatedList);
    syncIvmsToFleet(updatedList, 'FATIGUE');
  };

  const handleUpdateVehicles = (updatedList: VehicleFleetItem[]) => {
    setVehicles(updatedList);
    SHEStorage.setVehicleFleet(updatedList);
  };

  const handleUpdateFatigueVehicles = (updatedList: VehicleFleetItem[]) => {
    setFatigueVehicles(updatedList);
    SHEStorage.setFatigueVehicleFleet(updatedList);
  };

  const handleUpdateTruckAlarms = (updatedList: TruckAlarmRecord[]) => {
    setTruckAlarms(updatedList);
    SHEStorage.setTruckAlarms(updatedList);
  };

  const handleUpdateTruckAlarmsLastUpdated = (dateTimeStr: string) => {
    setTruckAlarmsLastUpdated(dateTimeStr);
    SHEStorage.setTruckAlarmsLastUpdated(dateTimeStr);
  };

  const handleUpdateTruckShipments = (updatedList: TruckShipmentRecord[]) => {
    setTruckShipments(updatedList);
    SHEStorage.setTruckShipments(updatedList);
  };

  const handleUpdateFatigueTruckAlarms = (updatedList: TruckAlarmRecord[]) => {
    setFatigueTruckAlarms(updatedList);
    SHEStorage.setFatigueTruckAlarms(updatedList);
  };

  const handleUpdateFatigueTruckAlarmsLastUpdated = (dateTimeStr: string) => {
    setFatigueTruckAlarmsLastUpdated(dateTimeStr);
    SHEStorage.setFatigueTruckAlarmsLastUpdated(dateTimeStr);
  };


  // Handlers
  const handleAddAccident = (newAccident: AccidentRecord) => {
    const updated = [newAccident, ...accidents];
    setAccidents(updated);
    SHEStorage.setAccidents(updated);
  };

  const handleUpdateAccident = (updatedAccident: AccidentRecord) => {
    const updated = accidents.map(a => a.id === updatedAccident.id ? updatedAccident : a);
    setAccidents(updated);
    SHEStorage.setAccidents(updated);
  };

  const handleDeleteAccident = (id: string) => {
    const updated = accidents.filter(a => a.id !== id);
    setAccidents(updated);
    SHEStorage.setAccidents(updated);
  };

  const handleAddNearMiss = (newNM: NearMissRecord) => {
    const updated = [newNM, ...nearMisses];
    setNearMisses(updated);
    SHEStorage.setNearMisses(updated);
  };

  const handleUpdateNearMiss = (updatedNM: NearMissRecord) => {
    const updated = nearMisses.map(n => n.id === updatedNM.id ? updatedNM : n);
    setNearMisses(updated);
    SHEStorage.setNearMisses(updated);
  };

  const handleDeleteNearMiss = (id: string) => {
    const updated = nearMisses.filter(n => n.id !== id);
    setNearMisses(updated);
    SHEStorage.setNearMisses(updated);
  };

  const handleAddRisk = (newRisk: RiskAssessment) => {
    const updated = [newRisk, ...risks];
    setRisks(updated);
    SHEStorage.setRisks(updated);
  };

  const handleUpdateRisk = (updatedRisk: RiskAssessment) => {
    const updated = risks.map(r => r.id === updatedRisk.id ? updatedRisk : r);
    setRisks(updated);
    SHEStorage.setRisks(updated);
  };

  const handleDeleteRisk = (id: string) => {
    const updated = risks.filter(r => r.id !== id);
    setRisks(updated);
    SHEStorage.setRisks(updated);
  };

  const handleAddLegal = (newLegal: LegalCompliance) => {
    const updated = [newLegal, ...legals];
    setLegals(updated);
    SHEStorage.setLegals(updated);
  };

  const handleUpdateLegal = (updatedLegal: LegalCompliance) => {
    const updated = legals.map(l => l.id === updatedLegal.id ? updatedLegal : l);
    setLegals(updated);
    SHEStorage.setLegals(updated);
  };

  const handleDeleteLegal = (id: string) => {
    const updated = legals.filter(l => l.id !== id);
    setLegals(updated);
    SHEStorage.setLegals(updated);
  };

  const handleAddInspection = (newInsp: SafetyInspection) => {
    const updated = [newInsp, ...inspections];
    setInspections(updated);
    SHEStorage.setInspections(updated);
  };

  const handleUpdateInspection = (updatedInsp: SafetyInspection) => {
    const updated = inspections.map(i => i.id === updatedInsp.id ? updatedInsp : i);
    setInspections(updated);
    SHEStorage.setInspections(updated);
  };

  const handleDeleteInspection = (id: string) => {
    const updated = inspections.filter(i => i.id !== id);
    setInspections(updated);
    SHEStorage.setInspections(updated);
  };

  const handleAddWorkPermit = (newPermit: WorkPermit) => {
    const updated = [newPermit, ...workPermits];
    setWorkPermits(updated);
    SHEStorage.setWorkPermits(updated);
  };

  const handleUpdateWorkPermit = (updatedPermit: WorkPermit) => {
    const updated = workPermits.map(w => w.id === updatedPermit.id ? updatedPermit : w);
    setWorkPermits(updated);
    SHEStorage.setWorkPermits(updated);
  };

  const handleDeleteWorkPermit = (id: string) => {
    const updated = workPermits.filter(w => w.id !== id);
    setWorkPermits(updated);
    SHEStorage.setWorkPermits(updated);
  };

  const handleUpdateWorkPermitStatus = (id: string, status: any) => {
    const updated = workPermits.map(p => p.id === id ? { ...p, status } : p);
    setWorkPermits(updated);
    SHEStorage.setWorkPermits(updated);
  };

  const handleAddKPI = (newKPI: SafetyKPI) => {
    const updated = [...kpis, newKPI];
    setKPIs(updated);
    SHEStorage.setKPIs(updated);
  };

  const handleUpdateKPI = (updatedKPI: SafetyKPI) => {
    const updated = kpis.map(k => k.month === updatedKPI.month ? updatedKPI : k);
    setKPIs(updated);
    SHEStorage.setKPIs(updated);
  };

  const handleDeleteKPI = (month: string) => {
    const updated = kpis.filter(k => k.month !== month);
    setKPIs(updated);
    SHEStorage.setKPIs(updated);
  };

  const handleAddTraining = (newTraining: SafetyTrainingRecord) => {
    const updated = [newTraining, ...trainings];
    setTrainings(updated);
    SHEStorage.setTrainings(updated);
  };

  const handleUpdateTraining = (updatedTraining: SafetyTrainingRecord) => {
    const updated = trainings.map(t => t.id === updatedTraining.id ? updatedTraining : t);
    setTrainings(updated);
    SHEStorage.setTrainings(updated);
  };

  const handleDeleteTraining = (id: string) => {
    const updated = trainings.filter(t => t.id !== id);
    setTrainings(updated);
    SHEStorage.setTrainings(updated);
  };

  const handleAddNews = (newArticle: SafetyNewsArticle) => {
    const updated = [newArticle, ...newsList];
    setNewsList(updated);
    SHEStorage.setNews(updated);
  };

  const handleUpdateNews = (updatedArticle: SafetyNewsArticle) => {
    const updated = newsList.map(n => n.id === updatedArticle.id ? updatedArticle : n);
    setNewsList(updated);
    SHEStorage.setNews(updated);
  };

  const handleDeleteNews = (id: string) => {
    const updated = newsList.filter(n => n.id !== id);
    setNewsList(updated);
    SHEStorage.setNews(updated);
  };

  // KPI Calculations
  const totalLTI = accidents.filter(a => a.severity === 'LTI').length;
  const totalNLTI = accidents.filter(a => a.severity === 'NLTI').length;
  const totalSafeHours = kpis.reduce((sum, k) => sum + k.safeManHours, 0);

  const badgeCounts = {
    nearMissCount: nearMisses.filter(n => n.status === 'กำลังดำเนินการ').length,
    accidentCount: accidents.filter(a => a.status === 'กำลังดำเนินการ').length,
    openLegalCount: legals.filter(l => l.status === 'อยู่ระหว่างปรับปรุง').length,
    activePermits: workPermits.filter(w => w.status === 'อนุมัติ/กำลังทำงาน').length,
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans antialiased selection:bg-emerald-500 selection:text-white flex flex-col md:flex-row">
      
      {/* Navigation Left Sidebar */}
      <Navigation
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
      />

      {/* Main App Content Area */}
      <div className="flex-1 flex flex-col min-w-0 w-full overflow-x-hidden">
        {/* Header Bar */}
        <Header
          selectedMonth={selectedMonth}
          setSelectedMonth={setSelectedMonth}
          onOpenExportModal={() => setIsExportModalOpen(true)}
          onOpenGoogleSheetsModal={() => setIsGoogleSheetsModalOpen(true)}
          totalLTI={totalLTI}
          totalNLTI={totalNLTI}
          accidents={accidents}
        />

        {/* Main View Area */}
        <main className="flex-1 w-full max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {activeTab === 'dashboard' && (
            <DashboardView
              selectedMonth={selectedMonth}
              accidents={accidents}
              nearMisses={nearMisses}
              inspections={inspections}
              kpis={kpis}
              workPermits={workPermits}
              legals={legals}
              trainings={trainings}
              customIvmsData={ivmsAlarms}
              vehicles={vehicles}
              truckAlarms={truckAlarms}
              truckShipments={truckShipments}
              onNavigateToTruckStats={() => setActiveTab('truck_stats')}
            />
          )}

          {activeTab === 'ivms_records' && (
            <IvmsAlarmView
              ivmsData={ivmsAlarms}
              onUpdateIvmsData={handleUpdateIvmsAlarms}
              systemName="IVMS"
            />
          )}

          {activeTab === 'vehicle_fleet' && (
            <VehicleFleetView
              vehicles={vehicles}
              onUpdateVehicles={handleUpdateVehicles}
              ivmsData={ivmsAlarms}
              truckAlarms={truckAlarms}
              truckShipments={truckShipments}
            />
          )}

          {activeTab === 'truck_stats' && (
            <TruckAlarmStatsView
              truckAlarms={truckAlarms}
              onUpdateTruckAlarms={handleUpdateTruckAlarms}
              lastUpdated={truckAlarmsLastUpdated}
              onUpdateLastUpdated={handleUpdateTruckAlarmsLastUpdated}
              systemName="IVMS"
            />
          )}

          {activeTab === 'investigation_report' && (
            <InvestigationReportView
              truckAlarms={truckAlarms}
              ivmsData={ivmsAlarms}
            />
          )}

          {activeTab === 'truck_shipment' && (
            <TruckShipmentView
              shipments={truckShipments}
              onUpdateShipments={handleUpdateTruckShipments}
            />
          )}

          {/* FATIGUE SYSTEM VIEWS */}
          {activeTab === 'fatigue_dashboard' && (
            <DashboardView
              selectedMonth={selectedMonth}
              accidents={accidents}
              nearMisses={nearMisses}
              inspections={inspections}
              kpis={kpis}
              workPermits={workPermits}
              legals={legals}
              trainings={trainings}
              customIvmsData={fatigueAlarms}
              vehicles={fatigueVehicles}
              truckAlarms={fatigueTruckAlarms}
              truckShipments={truckShipments}
              systemName="FATIGUE"
              onNavigateToTruckStats={() => setActiveTab('fatigue_truck_stats')}
            />
          )}

          {activeTab === 'fatigue_records' && (
            <IvmsAlarmView
              ivmsData={fatigueAlarms}
              onUpdateIvmsData={handleUpdateFatigueAlarms}
              systemName="FATIGUE"
            />
          )}

          {activeTab === 'fatigue_truck_stats' && (
            <TruckAlarmStatsView
              truckAlarms={fatigueTruckAlarms}
              onUpdateTruckAlarms={handleUpdateFatigueTruckAlarms}
              lastUpdated={fatigueTruckAlarmsLastUpdated}
              onUpdateLastUpdated={handleUpdateFatigueTruckAlarmsLastUpdated}
              systemName="FATIGUE"
            />
          )}

          {activeTab === 'fatigue_investigation_report' && (
            <InvestigationReportView
              truckAlarms={fatigueTruckAlarms}
              ivmsData={fatigueAlarms}
              systemName="FATIGUE"
            />
          )}

        </main>

        {/* Export & Sheets Modal */}
        <ExportDataModal
          isOpen={isExportModalOpen}
          onClose={() => setIsExportModalOpen(false)}
        />

        <GoogleSheetsSyncModal
          isOpen={isGoogleSheetsModalOpen}
          onClose={() => setIsGoogleSheetsModalOpen(false)}
        />

        {/* Footer */}
        <footer className="bg-white border-t border-slate-200 text-slate-600 text-xs py-4 text-center mt-auto shadow-sm">
          <p className="font-medium">
            SHE Compliance & Safety Management System © 2026 • ออกแบบตามมาตรฐาน กฎหมายความปลอดภัย และ ISO 45001
          </p>
        </footer>
      </div>

    </div>
  );
}
