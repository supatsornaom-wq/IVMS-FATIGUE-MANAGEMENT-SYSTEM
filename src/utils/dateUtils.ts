import { AccidentRecord } from '../types';

export const DEFAULT_SAFE_DAYS_START_DATE = '2026-01-01';
const STORAGE_KEY_START_DATE = 'SHE_SAFE_DAYS_START_DATE';

/**
 * Gets saved start date for safe working days calculation (defaults to 2026-01-01 / 1 มกราคม 2569)
 */
export const getSavedSafeDaysStartDate = (): string => {
  return localStorage.getItem(STORAGE_KEY_START_DATE) || DEFAULT_SAFE_DAYS_START_DATE;
};

/**
 * Sets custom start date for safe working days calculation
 */
export const setSavedSafeDaysStartDate = (dateStr: string): void => {
  if (dateStr) {
    localStorage.setItem(STORAGE_KEY_START_DATE, dateStr);
  } else {
    localStorage.removeItem(STORAGE_KEY_START_DATE);
  }
};

/**
 * Formats YYYY-MM-DD to Thai Date String (e.g. "1 มกราคม 2569" or "1 ม.ค. 69")
 */
export const formatThaiDate = (dateString: string, isShort = false): string => {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;

  const thaiMonths = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
  ];

  const thaiShortMonths = [
    'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
    'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
  ];

  const day = date.getDate();
  const monthIdx = date.getMonth();
  const buddhistYear = date.getFullYear() + 543;

  if (isShort) {
    const shortYear = (buddhistYear % 100).toString().padStart(2, '0');
    return `${day} ${thaiShortMonths[monthIdx]} ${shortYear}`;
  }

  return `${day} ${thaiMonths[monthIdx]} ${buddhistYear}`;
};

export interface SafeWorkingDaysStats {
  startDateStr: string;
  startDateFormattedThai: string;
  startDateFormattedShort: string;
  daysSinceStart: number;
  currentSafeDays: number;
  maxSafeDays: number;
  hasLtiReset: boolean;
  latestLtiDateStr: string;
  latestLtiDateFormatted: string;
}

/**
 * Calculates safe working days statistics starting from 1 มกราคม 2569 (2026-01-01) or custom date
 */
export const calculateSafeWorkingDaysStats = (
  accidents: AccidentRecord[] = [],
  overrideStartDateStr?: string
): SafeWorkingDaysStats => {
  const startDateStr = overrideStartDateStr || getSavedSafeDaysStartDate();
  const startDateObj = new Date(startDateStr);
  const todayObj = new Date();

  // Days elapsed since start date (1 มกราคม 2569)
  const daysSinceStart = Math.max(
    0,
    Math.floor((todayObj.getTime() - startDateObj.getTime()) / (1000 * 60 * 60 * 24))
  );

  // Check for any LTI accidents occurring on or after start date
  const ltiAccidents = accidents.filter(
    (a) => a.severity === 'LTI' && a.date >= startDateStr
  );

  let currentSafeDays = daysSinceStart;
  let hasLtiReset = false;
  let latestLtiDateStr = '';
  let latestLtiDateFormatted = '';

  if (ltiAccidents.length > 0) {
    const sortedLti = [...ltiAccidents].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    latestLtiDateStr = sortedLti[0].date;
    const ltiDateObj = new Date(latestLtiDateStr);

    const daysSinceLti = Math.max(
      0,
      Math.floor((todayObj.getTime() - ltiDateObj.getTime()) / (1000 * 60 * 60 * 24))
    );

    currentSafeDays = daysSinceLti;
    hasLtiReset = true;
    latestLtiDateFormatted = formatThaiDate(latestLtiDateStr, true);
  }

  const maxSafeDays = Math.max(currentSafeDays, daysSinceStart, 365);

  return {
    startDateStr,
    startDateFormattedThai: formatThaiDate(startDateStr, false),
    startDateFormattedShort: formatThaiDate(startDateStr, true),
    daysSinceStart,
    currentSafeDays,
    maxSafeDays,
    hasLtiReset,
    latestLtiDateStr,
    latestLtiDateFormatted,
  };
};
