/**
 * Google Sheets Client Service for Syncing Data with Google Sheets API
 */
import { SHEStorage } from './storage';
import {
  IvmsAlarmRecord,
  TruckAlarmRecord,
  VehicleFleetItem,
  AccidentRecord,
  NearMissRecord,
  SafetyPlanItem,
  ImportLogEntry,
} from '../types';

export interface GoogleSheetsConfig {
  spreadsheetId: string;
  spreadsheetUrl: string;
  autoSync: boolean;
  lastSyncedAt: string | null;
}

const STORAGE_KEY_SHEETS_CONFIG = 'SHE_GOOGLE_SHEETS_CONFIG_V1';

export const GoogleSheetsService = {
  getConfig(): GoogleSheetsConfig {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SHEETS_CONFIG);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Failed to parse Google Sheets config:', e);
    }
    return {
      spreadsheetId: '',
      spreadsheetUrl: '',
      autoSync: true,
      lastSyncedAt: null,
    };
  },

  saveConfig(config: Partial<GoogleSheetsConfig>): GoogleSheetsConfig {
    const current = this.getConfig();
    const updated = { ...current, ...config };
    localStorage.setItem(STORAGE_KEY_SHEETS_CONFIG, JSON.stringify(updated));
    return updated;
  },

  async createSpreadsheet(): Promise<{ spreadsheetId: string; spreadsheetUrl: string }> {
    const response = await fetch('/api/sheets/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'SHE Safety & Fleet Data Management System',
      }),
    });

    const result = await response.json();
    if (!response.ok || !result.success) {
      throw new Error(result.error || 'Failed to create Google Spreadsheet');
    }

    this.saveConfig({
      spreadsheetId: result.spreadsheetId,
      spreadsheetUrl: result.spreadsheetUrl,
    });

    return result;
  },

  async syncAllData(spreadsheetId?: string): Promise<{ success: boolean; lastSyncedAt: string }> {
    const targetId = spreadsheetId || this.getConfig().spreadsheetId;
    if (!targetId) {
      throw new Error('ไม่พบ Spreadsheet ID กรุณาเชื่อมต่อหรือสร้าง Google Sheet ใหม่');
    }

    // Collect all data from SHEStorage
    const payload = {
      spreadsheetId: targetId,
      data: {
        ivmsAlarms: SHEStorage.getIvmsAlarms(),
        fatigueAlarms: SHEStorage.getFatigueAlarms(),
        truckAlarms: SHEStorage.getTruckAlarms(),
        fatigueTruckAlarms: SHEStorage.getFatigueTruckAlarms(),
        vehicleFleet: SHEStorage.getVehicleFleet(),
        fatigueVehicleFleet: SHEStorage.getFatigueVehicleFleet(),
        accidents: SHEStorage.getAccidents(),
        nearMisses: SHEStorage.getNearMisses(),
        safetyPlans: SHEStorage.getSafetyPlans(),
        importLogs: SHEStorage.getImportLogs(),
      },
    };

    const response = await fetch('/api/sheets/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const result = await response.json();
    if (!response.ok || !result.success) {
      throw new Error(result.error || 'Failed to sync data to Google Sheets');
    }

    const nowStr = new Date().toLocaleString('th-TH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    this.saveConfig({
      spreadsheetId: targetId,
      spreadsheetUrl: result.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${targetId}/edit`,
      lastSyncedAt: nowStr,
    });

    return { success: true, lastSyncedAt: nowStr };
  },

  async readAllData(spreadsheetId?: string): Promise<{
    ivmsAlarms: IvmsAlarmRecord[];
    fatigueAlarms: IvmsAlarmRecord[];
    truckAlarms: TruckAlarmRecord[];
    fatigueTruckAlarms: TruckAlarmRecord[];
    vehicleFleet: VehicleFleetItem[];
    fatigueVehicleFleet: VehicleFleetItem[];
    accidents: AccidentRecord[];
    nearMisses: NearMissRecord[];
    safetyPlans: SafetyPlanItem[];
    importLogs: ImportLogEntry[];
  }> {
    const targetId = spreadsheetId || this.getConfig().spreadsheetId;
    if (!targetId) {
      throw new Error('ไม่พบ Spreadsheet ID');
    }

    const response = await fetch(`/api/sheets/read?spreadsheetId=${encodeURIComponent(targetId)}`);
    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.error || 'Failed to read data from Google Sheets');
    }

    const data = result.data;

    // Apply downloaded data to SHEStorage local state
    if (Array.isArray(data.ivmsAlarms)) SHEStorage.setIvmsAlarms(data.ivmsAlarms);
    if (Array.isArray(data.fatigueAlarms)) SHEStorage.setFatigueAlarms(data.fatigueAlarms);
    if (Array.isArray(data.truckAlarms)) SHEStorage.setTruckAlarms(data.truckAlarms);
    if (Array.isArray(data.fatigueTruckAlarms)) SHEStorage.setFatigueTruckAlarms(data.fatigueTruckAlarms);
    if (Array.isArray(data.vehicleFleet)) SHEStorage.setVehicleFleet(data.vehicleFleet);
    if (Array.isArray(data.fatigueVehicleFleet)) SHEStorage.setFatigueVehicleFleet(data.fatigueVehicleFleet);
    if (Array.isArray(data.accidents)) SHEStorage.setAccidents(data.accidents);
    if (Array.isArray(data.nearMisses)) SHEStorage.setNearMisses(data.nearMisses);
    if (Array.isArray(data.safetyPlans)) SHEStorage.setSafetyPlans(data.safetyPlans);
    if (Array.isArray(data.importLogs)) SHEStorage.setImportLogs(data.importLogs);

    const nowStr = new Date().toLocaleString('th-TH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    this.saveConfig({
      spreadsheetId: targetId,
      spreadsheetUrl: result.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${targetId}/edit`,
      lastSyncedAt: nowStr,
    });

    return data;
  },

  /**
   * Helper to automatically trigger sync if autoSync is enabled
   */
  async triggerAutoSync(): Promise<void> {
    const config = this.getConfig();
    if (config.autoSync && config.spreadsheetId) {
      try {
        await this.syncAllData(config.spreadsheetId);
      } catch (err) {
        console.warn('Auto-sync to Google Sheets notice:', err);
      }
    }
  },
};
