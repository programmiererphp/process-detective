/**
 * Process Detective - Robust CSV Parser & Validator
 * Supports: Comma/Semicolon delimiter auto-detection, UTF-8 BOM, quoted cells with newlines/quotes,
 * strict ISO-8601 date parsing, column alias detection, and CSV formula injection neutralization.
 * Author: Oleg Khutoryansky (Göttingen)
 */

import { ColumnMapping, ParseError, ParsedEvent, RawCsvRow } from '../types';

export const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024; // 2MB
export const MAX_ROW_COUNT = 10000;

export interface RawParsedCsv {
  headers: string[];
  rows: RawCsvRow[];
  delimiter: string;
  totalRawRows: number;
  invalidRows: ParseError[];
}

/**
 * Sniffs delimiter based on header line outside of quotes
 */
export function detectDelimiter(text: string): string {
  // Strip BOM if present
  const clean = text.startsWith('\uFEFF') ? text.slice(1) : text;
  
  // Find first line
  let inQuotes = false;
  let firstLine = '';
  for (let i = 0; i < clean.length; i++) {
    const char = clean[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (!inQuotes && (char === '\n' || char === '\r')) {
      firstLine = clean.slice(0, i);
      break;
    }
  }
  if (!firstLine) firstLine = clean;

  // Count commas vs semicolons outside quotes in firstLine
  let commaCount = 0;
  let semiCount = 0;
  let quoteState = false;
  for (let i = 0; i < firstLine.length; i++) {
    const char = firstLine[i];
    if (char === '"') {
      quoteState = !quoteState;
    } else if (!quoteState) {
      if (char === ',') commaCount++;
      if (char === ';') semiCount++;
    }
  }

  return semiCount > commaCount ? ';' : ',';
}

/**
 * Robust RFC 4180 CSV parser supporting multiline cells and escaped quotes
 */
export function parseRawCsv(content: string, forcedDelimiter?: string): RawParsedCsv {
  // Check file size
  const byteLength = new TextEncoder().encode(content).length;
  if (byteLength > MAX_FILE_SIZE_BYTES) {
    throw new Error(`FILE_TOO_LARGE: File size (${(byteLength / (1024 * 1024)).toFixed(2)} MB) exceeds 2 MB limit.`);
  }

  // Remove BOM
  const text = content.startsWith('\uFEFF') ? content.slice(1) : content;
  const delimiter = forcedDelimiter || detectDelimiter(text);

  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = '';
  let inQuotes = false;
  let i = 0;
  const len = text.length;

  while (i < len) {
    const char = text[i];
    const nextChar = i + 1 < len ? text[i + 1] : '';

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        // Escaped quote: "" -> "
        currentCell += '"';
        i += 2;
        continue;
      } else {
        inQuotes = !inQuotes;
        i++;
        continue;
      }
    }

    if (!inQuotes) {
      if (char === delimiter) {
        currentRow.push(currentCell.trim());
        currentCell = '';
        i++;
        continue;
      }

      if (char === '\r' || char === '\n') {
        // Line ending
        if (char === '\r' && nextChar === '\n') {
          i++; // Skip \r in \r\n
        }
        currentRow.push(currentCell.trim());
        currentCell = '';

        // Only add non-empty rows
        const hasContent = currentRow.some((cell) => cell.length > 0);
        if (hasContent) {
          rows.push(currentRow);
          if (rows.length > MAX_ROW_COUNT + 1) { // +1 for headers
            throw new Error(`TOO_MANY_ROWS: File exceeds maximum allowed limit of ${MAX_ROW_COUNT} rows.`);
          }
        }
        currentRow = [];
        i++;
        continue;
      }
    }

    // Standard character or character within quotes
    currentCell += char;
    i++;
  }

  // Handle final lingering cell and row
  if (currentCell.length > 0 || currentRow.length > 0) {
    currentRow.push(currentCell.trim());
    const hasContent = currentRow.some((cell) => cell.length > 0);
    if (hasContent) {
      rows.push(currentRow);
    }
  }

  if (rows.length === 0) {
    return {
      headers: [],
      rows: [],
      delimiter,
      totalRawRows: 0,
      invalidRows: [{ rowNumber: 0, reason: 'Empty CSV file or no readable data rows found.' }],
    };
  }

  const rawHeaders = rows[0].map((h) => h.trim());
  const headers = rawHeaders.map((h, idx) => (h.length > 0 ? h : `Column_${idx + 1}`));
  
  const mappedRows: RawCsvRow[] = [];
  const invalidRows: ParseError[] = [];

  for (let r = 1; r < rows.length; r++) {
    const rowData = rows[r];
    const rowObj: RawCsvRow = {};
    for (let c = 0; c < headers.length; c++) {
      rowObj[headers[c]] = rowData[c] !== undefined ? rowData[c] : '';
    }
    mappedRows.push(rowObj);
  }

  return {
    headers,
    rows: mappedRows,
    delimiter,
    totalRawRows: mappedRows.length,
    invalidRows,
  };
}

/**
 * Auto-detects column mapping by inspecting column names against known domain aliases
 */
export function autoDetectColumnMapping(headers: string[]): ColumnMapping {
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

  const caseAliases = [
    'caseid', 'case_id', 'case', 'vorgang', 'vorgangsnummer', 'fallid', 'fall_id', 'fall', 
    'orderid', 'order_id', 'auftragsnummer', 'processid', 'process_id', 'id', 'ticketid', 'ticket_id'
  ];
  const activityAliases = [
    'activity', 'aktivität', 'aktivitaet', 'schritt', 'event', 'status', 'action', 'task', 
    'operation', 'phase', 'step', 'ereignis', 'handlung'
  ];
  const timestampAliases = [
    'timestamp', 'zeitstempel', 'zeit', 'time', 'date', 'datum', 'datetime', 'createdat', 
    'created_at', 'starttime', 'start_time', 'time_stamp'
  ];
  const departmentAliases = [
    'department', 'abteilung', 'bereich', 'team', 'orgunit', 'org_unit', 'resource', 'rolle', 
    'user', 'benutzer', 'group', 'gruppe'
  ];

  let caseIdCol = '';
  let activityCol = '';
  let timestampCol = '';
  let departmentCol: string | undefined = undefined;

  for (const h of headers) {
    const n = norm(h);
    if (!caseIdCol && caseAliases.includes(n)) {
      caseIdCol = h;
    } else if (!activityCol && activityAliases.includes(n)) {
      activityCol = h;
    } else if (!timestampCol && timestampAliases.includes(n)) {
      timestampCol = h;
    } else if (!departmentCol && departmentAliases.includes(n)) {
      departmentCol = h;
    }
  }

  // Fallbacks by partial contains if exact match not found
  if (!caseIdCol) {
    const found = headers.find((h) => norm(h).includes('case') || norm(h).includes('fall') || norm(h).includes('order'));
    if (found) caseIdCol = found;
  }
  if (!activityCol) {
    const found = headers.find((h) => norm(h).includes('act') || norm(h).includes('step') || norm(h).includes('schritt') || norm(h).includes('event'));
    if (found) activityCol = found;
  }
  if (!timestampCol) {
    const found = headers.find((h) => norm(h).includes('time') || norm(h).includes('date') || norm(h).includes('zeit'));
    if (found) timestampCol = found;
  }
  if (!departmentCol) {
    const found = headers.find((h) => norm(h).includes('dept') || norm(h).includes('abteilung') || norm(h).includes('team') || norm(h).includes('res'));
    if (found) departmentCol = found;
  }

  return {
    caseIdCol: caseIdCol || (headers[0] || ''),
    activityCol: activityCol || (headers[1] || ''),
    timestampCol: timestampCol || (headers[2] || ''),
    departmentCol,
  };
}

/**
 * Strict date parsing function.
 * Explicitly rejects ambiguous date formats such as MM/DD/YYYY vs DD/MM/YYYY (e.g. "01/02/03", "11/04/2026").
 * Accepts unambiguous ISO-8601 / RFC-3339 formats:
 * - YYYY-MM-DDTHH:mm:ss... (with optional Z or offset)
 * - YYYY-MM-DD HH:mm:ss...
 * - YYYY-MM-DD
 */
export function parseStrictIsoDate(val: string): { date: Date | null; error?: string } {
  if (!val || typeof val !== 'string') {
    return { date: null, error: 'Empty or missing timestamp value.' };
  }

  const trimmed = val.trim();

  // Check for ambiguous slash or dot formats: e.g., 01/02/2026, 01.02.2026, 01-02-26
  // These are ambiguous between month-first and day-first
  if (/^\d{1,2}[\/\.]\d{1,2}[\/\.]\d{2,4}/.test(trimmed)) {
    return {
      date: null,
      error: `Ambiguous date format "${trimmed}". Process Detective strictly requires unambiguous ISO 8601 (YYYY-MM-DDTHH:mm:ssZ or YYYY-MM-DD HH:mm:ss).`,
    };
  }

  // Regex for ISO 8601 format:
  // Must start with 4-digit year, followed by -MM-DD
  const isoPattern = /^(\d{4})-(\d{2})-(\d{2})(?:[T\s](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d+))?)?(Z|[+-]\d{2}:?\d{2})?)?$/;
  const match = trimmed.match(isoPattern);

  if (!match) {
    return {
      date: null,
      error: `Invalid ISO 8601 timestamp "${trimmed}". Expected YYYY-MM-DDTHH:mm:ssZ (e.g. 2026-01-01T08:00:00Z).`,
    };
  }

  const year = parseInt(match[1], 10);
  const month = parseInt(match[2], 10);
  const day = parseInt(match[3], 10);

  // Validate month and day bounds
  if (month < 1 || month > 12) {
    return { date: null, error: `Invalid month ${month} in timestamp "${trimmed}".` };
  }
  if (day < 1 || day > 31) {
    return { date: null, error: `Invalid day ${day} in timestamp "${trimmed}".` };
  }

  // Parse using Date
  const parsed = new Date(trimmed);
  if (isNaN(parsed.getTime())) {
    return { date: null, error: `Unparseable date "${trimmed}".` };
  }

  return { date: parsed };
}

export interface ExtractionResult {
  validEvents: ParsedEvent[];
  invalidRows: ParseError[];
  totalRowsProcessed: number;
}

/**
 * Validates each row against the column mapping and extracts valid events
 */
export function extractAndValidateEvents(
  rows: RawCsvRow[],
  mapping: ColumnMapping
): ExtractionResult {
  const validEvents: ParsedEvent[] = [];
  const invalidRows: ParseError[] = [];

  for (let idx = 0; idx < rows.length; idx++) {
    const row = rows[idx];
    const rowNumber = idx + 2; // +1 for 0-index, +1 for header line

    const caseIdRaw = row[mapping.caseIdCol];
    const activityRaw = row[mapping.activityCol];
    const timestampRaw = row[mapping.timestampCol];
    const deptRaw = mapping.departmentCol ? row[mapping.departmentCol] : undefined;

    const caseId = (caseIdRaw || '').trim();
    const activity = (activityRaw || '').trim();
    const timestampStr = (timestampRaw || '').trim();

    if (!caseId) {
      invalidRows.push({
        rowNumber,
        rawLine: `Column [${mapping.caseIdCol}] is empty`,
        reason: 'Missing Case ID in row.',
      });
      continue;
    }

    if (!activity) {
      invalidRows.push({
        rowNumber,
        rawLine: `Case: "${caseId}", Column [${mapping.activityCol}] is empty`,
        reason: 'Missing Activity in row.',
      });
      continue;
    }

    const { date, error } = parseStrictIsoDate(timestampStr);
    if (!date || error) {
      invalidRows.push({
        rowNumber,
        rawLine: `Case: "${caseId}", Activity: "${activity}", Timestamp: "${timestampStr}"`,
        reason: error || 'Invalid timestamp',
      });
      continue;
    }

    validEvents.push({
      rowId: idx,
      caseId,
      activity,
      timestamp: date,
      timestampMs: date.getTime(),
      department: deptRaw ? deptRaw.trim() : undefined,
    });
  }

  return {
    validEvents,
    invalidRows,
    totalRowsProcessed: rows.length,
  };
}

/**
 * Neutralizes CSV formula injection attempts (e.g. `=cmd|`, `+cmd`, `-cmd`, `@cmd`)
 * by prefixing risky leading characters with a single quote.
 */
export function neutralizeCsvFormula(val: string): string {
  if (!val || typeof val !== 'string') return val;
  const firstChar = val.charAt(0);
  const riskyChars = ['=', '+', '-', '@', '\t', '\r'];
  if (riskyChars.includes(firstChar)) {
    return `'${val}`;
  }
  const trimmedFirstChar = val.trim().charAt(0);
  if (riskyChars.includes(trimmedFirstChar)) {
    return `'${val.trim()}`;
  }
  return val;
}

/**
 * Escapes strings for safe inclusion in HTML reports
 */
export function escapeHtml(str: string): string {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
