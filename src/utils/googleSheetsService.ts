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
  webAppUrl: string;
  syncMethod: 'oauth' | 'gas';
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
      webAppUrl: '',
      syncMethod: 'gas',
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

  async syncAllData(spreadsheetIdOrUrl?: string): Promise<{ success: boolean; lastSyncedAt: string }> {
    const config = this.getConfig();
    const webAppUrl = config.webAppUrl || (spreadsheetIdOrUrl && spreadsheetIdOrUrl.startsWith('http') ? spreadsheetIdOrUrl : '');
    const targetId = config.spreadsheetId || (spreadsheetIdOrUrl && !spreadsheetIdOrUrl.startsWith('http') ? spreadsheetIdOrUrl : '');

    const dataPayload = {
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
    };

    // If Google Apps Script Web App URL is provided
    if (webAppUrl) {
      const response = await fetch(webAppUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'sync', data: dataPayload }),
      });
      const result = await response.json();
      if (!result || result.status !== 'success') {
        throw new Error(result.message || 'ไม่สามารถซิงค์ไปยัง Google Apps Script Web App ได้');
      }
    } else {
      if (!targetId) {
        throw new Error('ไม่พบ Spreadsheet ID หรือ Web App URL กรุณาตั้งค่าการเชื่อมต่อ');
      }

      const response = await fetch('/api/sheets/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          spreadsheetId: targetId,
          data: dataPayload,
        }),
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to sync data to Google Sheets');
      }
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
      lastSyncedAt: nowStr,
    });

    return { success: true, lastSyncedAt: nowStr };
  },

  async readAllData(): Promise<{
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
    const config = this.getConfig();
    let data: any = null;

    if (config.webAppUrl) {
      const response = await fetch(`${config.webAppUrl}?action=read`);
      const result = await response.json();
      if (!result || result.status !== 'success') {
        throw new Error(result.message || 'ไม่สามารถอ่านข้อมูลจาก Google Apps Script Web App ได้');
      }
      data = result.data;
    } else {
      const targetId = config.spreadsheetId;
      if (!targetId) {
        throw new Error('ไม่พบ Spreadsheet ID หรือ Web App URL');
      }

      const response = await fetch(`/api/sheets/read?spreadsheetId=${encodeURIComponent(targetId)}`);
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to read data from Google Sheets');
      }
      data = result.data;
    }

    // Apply downloaded data to SHEStorage local state
    if (data && typeof data === 'object') {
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
      lastSyncedAt: nowStr,
    });

    return data || {};
  },

  /**
   * Helper to automatically trigger sync if autoSync is enabled
   */
  async triggerAutoSync(): Promise<void> {
    const config = this.getConfig();
    if (config.autoSync && (config.webAppUrl || config.spreadsheetId)) {
      try {
        await this.syncAllData();
      } catch (err) {
        console.warn('Auto-sync to Google Sheets notice:', err);
      }
    }
  },
};
