export type LogTabKey =
  | 'Duty_CheckIn'
  | 'Ocean_Watch'
  | 'Incident_Reports'
  | 'Hotel_Duties'
  | 'Shift_Handover'
  | 'License_Renewals';

export interface SheetTabMeta {
  sheetId: number;
  title: string;
}

export interface LogbookSpreadsheet {
  spreadsheetId: string;
  spreadsheetUrl: string;
  title: string;
  tabs: SheetTabMeta[];
}

export const LOGBOOK_FILE_NAME = 'SiagaLaut Lifeguard Logbook';

export const TAB_SCHEMAS: Record<LogTabKey, string[]> = {
  Duty_CheckIn: [
    'Timestamp',
    'Google_Email',
    'Lifeguard_Name',
    'Staff_ID',
    'License_Type',
    'License_No',
    'License_Expiry',
    'Shift',
    'Station',
    'Radio_Channel',
    'Checklist_Completed',
    'Checklist_Total',
    'Missing_Or_Issue_Items',
    'Remarks',
  ],
  Ocean_Watch: [
    'Timestamp',
    'Lifeguard_Name',
    'Zone_Sector',
    'Flag_Status',
    'Tide_State',
    'Wave_Height',
    'Current_Condition',
    'Visibility',
    'Buoy_Line_Status',
    'Marine_Hazards',
    'Swimmers_In_Zone',
    'Swimmers_Outside_Zone',
    'Watercraft_Clearance',
    'Notes',
  ],
  Incident_Reports: [
    'Timestamp',
    'Report_ID',
    'Lifeguard_Name',
    'Incident_Date_Time',
    'Zone_Location',
    'Category',
    'Severity',
    'Victim_Name_Age',
    'Guest_Room_Or_Phone',
    'Incident_Summary',
    'Action_And_First_Aid',
    'EMS_Or_Doctor_Called',
    'Witness_Details',
    'Follow_Up_Required',
  ],
  Hotel_Duties: [
    'Timestamp',
    'Lifeguard_Name',
    'Duty_Category',
    'Activity_Type',
    'Start_Time',
    'End_Time',
    'Participants_Count',
    'Equipment_Issued_Or_Checked',
    'Safety_Briefing_Done',
    'Waiver_Verified',
    'Equipment_Condition',
    'Remarks',
  ],
  Shift_Handover: [
    'Timestamp',
    'Outgoing_Lifeguard',
    'Shift_Completed',
    'Station',
    'Incoming_InCharge',
    'Gear_Checklist_Completed',
    'Gear_Checklist_Total',
    'Equipment_Issues',
    'Pending_Tasks',
    'Sea_Weather_Outlook',
    'Handover_Notes',
    'Handover_Time',
  ],
  License_Renewals: [
    'Timestamp',
    'Full_Name',
    'Phone_WhatsApp',
    'Email',
    'Hotel_Or_Company',
    'Target_License',
    'Current_Expiry',
    'Package_Interest',
    'Notes',
  ],
};

export const ALL_TAB_KEYS: LogTabKey[] = [
  'Duty_CheckIn',
  'Ocean_Watch',
  'Incident_Reports',
  'Hotel_Duties',
  'Shift_Handover',
  'License_Renewals',
];

export class GoogleApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function googleFetch(url: string, accessToken: string, init?: RequestInit) {
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...(init?.headers ?? {}),
    },
  });

  if (!res.ok) {
    let detail = `Google API error (${res.status})`;
    try {
      const json = await res.json();
      if (json?.error?.message) {
        detail = json.error.message;
      }
    } catch {
      // ignore json parse error
    }
    throw new GoogleApiError(res.status, detail);
  }

  return res.json();
}

export async function getSpreadsheetMetadata(
  accessToken: string,
  spreadsheetId: string
): Promise<LogbookSpreadsheet> {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
    spreadsheetId
  )}?fields=spreadsheetId,spreadsheetUrl,properties.title,sheets.properties(sheetId,title)`;

  const data = await googleFetch(url, accessToken);
  const tabs: SheetTabMeta[] = (data.sheets ?? []).map(
    (s: { properties: { sheetId: number; title: string } }) => ({
      sheetId: s.properties.sheetId,
      title: s.properties.title,
    })
  );

  return {
    spreadsheetId: data.spreadsheetId,
    spreadsheetUrl:
      data.spreadsheetUrl ||
      `https://docs.google.com/spreadsheets/d/${data.spreadsheetId}/edit`,
    title: data.properties?.title || LOGBOOK_FILE_NAME,
    tabs,
  };
}

export async function ensureLogbookTabsAndHeaders(
  accessToken: string,
  spreadsheet: LogbookSpreadsheet
): Promise<LogbookSpreadsheet> {
  const existingTitles = new Set(spreadsheet.tabs.map((t) => t.title));
  const missingTabs = ALL_TAB_KEYS.filter((k) => !existingTitles.has(k));

  let updatedSheet = spreadsheet;

  if (missingTabs.length > 0) {
    const requests = missingTabs.map((title) => ({
      addSheet: {
        properties: {
          title,
          gridProperties: {
            frozenRowCount: 1,
          },
        },
      },
    }));

    await googleFetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
        spreadsheet.spreadsheetId
      )}:batchUpdate`,
      accessToken,
      {
        method: 'POST',
        body: JSON.stringify({ requests }),
      }
    );

    updatedSheet = await getSpreadsheetMetadata(
      accessToken,
      spreadsheet.spreadsheetId
    );
  }

  // Write headers only to empty first rows (safe & idempotent)
  const valueData: Array<{ range: string; values: string[][] }> = [];
  for (const key of ALL_TAB_KEYS) {
    try {
      const check = await googleFetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
          updatedSheet.spreadsheetId
        )}/values/${encodeURIComponent(`'${key}'!A1:N1`)}`,
        accessToken
      );
      if (!check.values || check.values.length === 0 || check.values[0].length === 0) {
        valueData.push({
          range: `'${key}'!A1`,
          values: [TAB_SCHEMAS[key]],
        });
      }
    } catch (err) {
      if (err instanceof GoogleApiError && err.status === 401) throw err;
      valueData.push({
        range: `'${key}'!A1`,
        values: [TAB_SCHEMAS[key]],
      });
    }
  }

  if (valueData.length > 0) {
    await googleFetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
        updatedSheet.spreadsheetId
      )}/values:batchUpdate`,
      accessToken,
      {
        method: 'POST',
        body: JSON.stringify({
          valueInputOption: 'RAW',
          data: valueData,
        }),
      }
    );
  }

  return updatedSheet;
}

export async function createLogbookSpreadsheet(
  accessToken: string,
  customTitle?: string
): Promise<LogbookSpreadsheet> {
  const title = customTitle?.trim() || LOGBOOK_FILE_NAME;
  const body = {
    properties: { title },
    sheets: ALL_TAB_KEYS.map((key) => ({
      properties: {
        title: key,
        gridProperties: {
          frozenRowCount: 1,
        },
      },
    })),
  };

  const created = await googleFetch(
    'https://sheets.googleapis.com/v4/spreadsheets',
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify(body),
    }
  );

  const meta: LogbookSpreadsheet = {
    spreadsheetId: created.spreadsheetId,
    spreadsheetUrl:
      created.spreadsheetUrl ||
      `https://docs.google.com/spreadsheets/d/${created.spreadsheetId}/edit`,
    title: created.properties?.title || title,
    tabs: (created.sheets ?? []).map(
      (s: { properties: { sheetId: number; title: string } }) => ({
        sheetId: s.properties.sheetId,
        title: s.properties.title,
      })
    ),
  };

  // Populate headers and styled header row format in parallel/sequence
  await googleFetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      meta.spreadsheetId
    )}/values:batchUpdate`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({
        valueInputOption: 'RAW',
        data: ALL_TAB_KEYS.map((key) => ({
          range: `'${key}'!A1`,
          values: [TAB_SCHEMAS[key]],
        })),
      }),
    }
  );

  // Style header rows with Ocean Blue (#0B3A63) & crisp white bold text
  try {
    const formatRequests = meta.tabs.map((tab) => ({
      repeatCell: {
        range: {
          sheetId: tab.sheetId,
          startRowIndex: 0,
          endRowIndex: 1,
        },
        cell: {
          userEnteredFormat: {
            backgroundColor: { red: 0.043, green: 0.227, blue: 0.388 },
            textFormat: {
              foregroundColor: { red: 1, green: 1, blue: 1 },
              bold: true,
              fontSize: 10,
            },
          },
        },
        fields: 'userEnteredFormat(backgroundColor,textFormat)',
      },
    }));

    await googleFetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
        meta.spreadsheetId
      )}:batchUpdate`,
      accessToken,
      {
        method: 'POST',
        body: JSON.stringify({ requests: formatRequests }),
      }
    );
  } catch {
    // Non-fatal cosmetic formatting error
  }

  return meta;
}

export async function findOrCreateLogbookSpreadsheet(
  accessToken: string,
  preferredSpreadsheetId?: string | null
): Promise<LogbookSpreadsheet> {
  if (preferredSpreadsheetId) {
    try {
      const existing = await getSpreadsheetMetadata(
        accessToken,
        preferredSpreadsheetId
      );
      return await ensureLogbookTabsAndHeaders(accessToken, existing);
    } catch (err) {
      if (err instanceof GoogleApiError && err.status === 401) throw err;
      // fall through to Drive search
    }
  }

  // Search Drive files accessible to this app (drive.file scope)
  const q = encodeURIComponent(
    `mimeType='application/vnd.google-apps.spreadsheet' and name='${LOGBOOK_FILE_NAME}' and trashed=false`
  );
  const search = await googleFetch(
    `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name,modifiedTime)&orderBy=modifiedTime%20desc&pageSize=5`,
    accessToken
  );

  if (search.files && search.files.length > 0) {
    const fileId = search.files[0].id as string;
    const meta = await getSpreadsheetMetadata(accessToken, fileId);
    return await ensureLogbookTabsAndHeaders(accessToken, meta);
  }

  return await createLogbookSpreadsheet(accessToken, LOGBOOK_FILE_NAME);
}

export async function appendLogRow(
  accessToken: string,
  spreadsheetId: string,
  tabName: LogTabKey,
  values: (string | number)[]
): Promise<void> {
  const range = encodeURIComponent(`'${tabName}'!A:Z`);
  await googleFetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values/${range}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({
        values: [values.map((v) => String(v ?? ''))],
      }),
    }
  );
}

export async function fetchTabRows(
  accessToken: string,
  spreadsheetId: string,
  tabName: string
): Promise<{ headers: string[]; rows: string[][] }> {
  const range = encodeURIComponent(`'${tabName}'!A1:Z500`);
  const data = await googleFetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values/${range}`,
    accessToken
  );
  const allRows: string[][] = data.values ?? [];
  if (allRows.length === 0) {
    return { headers: [], rows: [] };
  }
  return {
    headers: allRows[0] ?? [],
    rows: allRows.slice(1),
  };
}

export async function deleteSheetRow(
  accessToken: string,
  spreadsheetId: string,
  sheetId: number,
  rowIndexOneBased: number
): Promise<void> {
  // rowIndexOneBased >= 2 (never delete header row 1)
  if (rowIndexOneBased < 2) {
    throw new Error('Cannot delete header row');
  }
  await googleFetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}:batchUpdate`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({
        requests: [
          {
            deleteDimension: {
              range: {
                sheetId,
                dimension: 'ROWS',
                startIndex: rowIndexOneBased - 1,
                endIndex: rowIndexOneBased,
              },
            },
          },
        ],
      }),
    }
  );
}

export function extractSpreadsheetIdFromInput(input: string): string {
  const trimmed = input.trim();
  const match = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (match?.[1]) return match[1];
  return trimmed;
}
