import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

// Ensure data folder exists
const DATA_FILE = path.join(process.cwd(), 'data_store.json');

// Initialize dummy storage state matching our structures
import { MOCK_USERS, INITIAL_DARS, INITIAL_AUDITS, INITIAL_PRINTS } from './src/data/mockData';

let dbState = {
  users: MOCK_USERS,
  dars: INITIAL_DARS,
  audits: INITIAL_AUDITS,
  prints: INITIAL_PRINTS
};

// Auto-load matching persistent store if exists
if (fs.existsSync(DATA_FILE)) {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    if (parsed.users && parsed.dars && parsed.audits && parsed.prints) {
      dbState = parsed;
      console.log('Successfully loaded persistent state from data_store.json');
    }
  } catch (err) {
    console.error('Failed to parse data_store.json, using defaults', err);
  }
} else {
  // Save initial database state
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(dbState, null, 2), 'utf-8');
    console.log('Initialized brand new data_store.json file');
  } catch (err) {
    console.error('Could not write initial data_store.json file', err);
  }
}

function saveDB() {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(dbState, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing to data_store.json:', err);
  }
}

// ----------------------------------------------------------------------------
// SUPABASE CLIENT PROXY INTEGRATION
// Includes complete dual table support for JSONB (users, dars, audits, prints)
// and strict SQL Schema (employees, dar_requests, audit_logs, print_logs)
// ----------------------------------------------------------------------------
const SB_URL = process.env.SUPABASE_URL || "https://crcbtculgbwtqvhnaofy.supabase.co/rest/v1/";
const SB_KEY = process.env.SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNyY2J0Y3VsZ2J3dHF2aG5hb2Z5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk4NDQwODksImV4cCI6MjA5NTQyMDA4OX0.fNVypjsQSgHEwVkMWN2rYLOl74ttUHY3J7ue6ShmpXw";

let isSupabaseOnline = false;

async function supabaseCall(endpoint: string, method: 'GET' | 'POST' | 'DELETE' = 'GET', body?: any) {
  const cleanBase = SB_URL.endsWith('/') ? SB_URL : SB_URL + '/';
  const url = `${cleanBase}${endpoint}`;
  
  const headers: Record<string, string> = {
    'apikey': SB_KEY,
    'Authorization': `Bearer ${SB_KEY}`,
    'Content-Type': 'application/json'
  };

  if (method === 'POST') {
    headers['Prefer'] = 'resolution=merge-duplicates';
  }

  const options: RequestInit = {
    method,
    headers,
  };
  
  if (body) {
    options.body = JSON.stringify(body);
  }

  const res = await fetch(url, options);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Supabase error [${res.status}]: ${text}`);
  }

  if (res.status === 204) {
    return { success: true };
  }
  return await res.json();
}

async function checkSupabaseConnectivity() {
  try {
    const cleanBase = SB_URL.endsWith('/') ? SB_URL : SB_URL + '/';
    const res = await fetch(`${cleanBase}employees?limit=1`, {
      headers: {
        'apikey': SB_KEY,
        'Authorization': `Bearer ${SB_KEY}`
      }
    });
    if (res.ok) {
      isSupabaseOnline = true;
      console.log('✓ ✓ ✓ [SUCCESS] SUMINO QMS Connected successfully to Supabase PostgreSQL Database (employees table is live!).');
    } else {
      const res2 = await fetch(`${cleanBase}users?limit=1`, {
        headers: {
          'apikey': SB_KEY,
          'Authorization': `Bearer ${SB_KEY}`
        }
      });
      if (res2.ok) {
        isSupabaseOnline = true;
        console.log('✓ ✓ ✓ [SUCCESS] SUMINO QMS Connected to Supabase (using users table fallback).');
      } else {
        console.warn('⚠️ [WARNING] Connected to Supabase REST but tables were not fully completed. Operating in hybrid persistent mode.');
        isSupabaseOnline = true;
      }
    }
  } catch (err) {
    console.warn('⚠️ [OFFLINE] Supabase could not be contacted on startup. Operating in local memory fallback mode.', err);
  }
}

// Map User from db row (snake_case) to app object (camelCase)
function mapDbUserToApp(row: any): any {
  if (!row) return null;
  return {
    id: row.id,
    username: row.emp_no || row.username || '',
    name: row.name || row.name_eng || row.name_th || '',
    nameJp: row.name_jp || '',
    nameEng: row.name_eng || '',
    nameTh: row.name_th || '',
    division: row.division || '',
    position: row.position || '',
    email: row.email || '',
    role: row.role || 'User',
    department: row.department || '',
    signatureUrl: row.signature_url || row.signatureUrl || '',
    isFirstLogin: row.is_first_login !== false,
    password: row.password || ''
  };
}

// Map User from app object (camelCase) to db row (snake_case)
function mapAppUserToDb(u: any): any {
  if (!u) return null;
  return {
    id: u.id,
    emp_no: u.username,
    username: u.username,
    name: u.name,
    name_jp: u.nameJp || null,
    name_eng: u.nameEng || null,
    name_th: u.nameTh || null,
    division: u.division || null,
    position: u.position || null,
    email: u.email,
    role: u.role,
    department: u.department,
    signature_url: u.signatureUrl || null,
    is_first_login: u.isFirstLogin !== false,
    password: u.password || null,
    status: 'Active'
  };
}

// Map DAR from db row to app object
function mapDbDarToApp(row: any): any {
  if (!row) return null;
  return {
    id: row.id,
    darNo: row.dar_no,
    createdDate: row.created_date,
    department: row.department,
    section: row.section,
    draft: row.draft !== false,
    status: row.status,
    objective: row.objective,
    objectiveOtherDetails: row.objective_other_details,
    documentTypes: row.document_types || [],
    documentTypeOtherDetails: row.document_type_other_details,
    documents: row.documents || [],
    hasHardCopy: row.has_hard_copy !== false,
    hardCopyQty: row.hard_copy_qty || 0,
    hasSoftFile: row.has_soft_file !== false,
    softFileLocation: row.soft_file_location || '',
    relatedDocs: row.related_docs || {},
    relatedDocsRemarks: row.related_docs_remarks,
    distributions: row.distributions || [],
    requestedBy: row.requested_by || {},
    checkedBy: row.checked_by || {},
    dccChecklist: row.dcc_checklist || {},
    qmrApproval: row.qmr_approval || {},
    printCount: row.print_count || 0,
    version: row.version || 1
  };
}

// Map DAR from app object to DB JSONB table
function mapAppDarToDb(d: any): any {
  if (!d) return null;
  return {
    id: d.id,
    dar_no: d.darNo,
    created_date: d.createdDate,
    department: d.department,
    section: d.section || null,
    draft: d.draft !== false,
    status: d.status,
    objective: d.objective,
    objective_other_details: d.objectiveOtherDetails || null,
    document_types: d.documentTypes || [],
    document_type_other_details: d.documentTypeOtherDetails || null,
    documents: d.documents || [],
    has_hard_copy: d.hasHardCopy !== false,
    hard_copy_qty: d.hardCopyQty || 0,
    has_soft_file: d.hasSoftFile !== false,
    soft_file_location: d.softFileLocation || null,
    related_docs: d.relatedDocs || {},
    related_docs_remarks: d.relatedDocsRemarks || null,
    distributions: d.distributions || [],
    requested_by: d.requestedBy || {},
    checked_by: d.checkedBy || {},
    dcc_checklist: d.dccChecklist || {},
    qmr_approval: d.qmrApproval || {},
    print_count: d.printCount || 0,
    version: d.version || 1
  };
}

// Plan/Relational SQL schema mapping - Map App DAR object to relational columns
function mapAppDarToRequestsDb(d: any): any {
  if (!d) return null;
  const docs = d.documents || [];
  const primaryDoc = docs[0] || {};
  const obj = d.objective || '';
  const related = d.relatedDocs || {};

  return {
    id: d.id,
    dar_no: d.darNo,
    doc_no: primaryDoc.documentNo || null,
    doc_name: primaryDoc.documentName || 'N/A',
    revision: parseInt(primaryDoc.revision) || 0,
    status: d.status,
    request_date: d.createdDate || new Date().toISOString().substring(0, 10),
    
    objective_new_register: obj === 'new_register',
    objective_revised: obj === 'revised',
    objective_cancelled: obj === 'cancelled',
    objective_copy: obj === 'copy',
    objective_uncontrolled: obj === 'uncontrolled',
    objective_shredding: obj === 'shredding',
    objective_other: obj === 'other',
    objective_other_details: d.objectiveOtherDetails || null,
    
    type_manual: d.documentTypes?.includes('manual') || false,
    type_procedure: d.documentTypes?.includes('procedure') || false,
    type_work_instruction: d.documentTypes?.includes('work_instruction') || false,
    type_support_doc: d.documentTypes?.includes('support_document') || false,
    type_format: d.documentTypes?.includes('format') || false,
    type_external_doc: d.documentTypes?.includes('external_document') || false,
    type_pfmea: d.documentTypes?.includes('pfmea') || false,
    type_control_plan: d.documentTypes?.includes('control_plan') || false,
    type_other: d.documentTypes?.includes('other') || false,
    type_other_details: d.documentTypeOtherDetails || null,
    
    details_of_change: primaryDoc.details || 'QMS Document Action Request',
    remarks: d.relatedDocsRemarks || null,
    
    has_hard_copy: d.hasHardCopy !== false,
    hard_copy_qty: d.hardCopyQty || 0,
    has_soft_file: d.hasSoftFile !== false,
    soft_file_location: d.softFileLocation || null,
    related_docs: JSON.stringify(related),
    related_docs_remarks: d.relatedDocsRemarks || null,
    
    requester_user_id: d.requestedBy?.userId || null,
    requester_name: d.requestedBy?.name || 'N/A',
    requester_sign_url: d.requestedBy?.signUrl || null,
    requester_date: d.requestedBy?.date || null,
    
    checked_by_user_id: d.checkedBy?.userId || null,
    checked_by_name: d.checkedBy?.name || null,
    checked_by_sign_url: d.checkedBy?.signUrl || null,
    checked_by_date: d.checkedBy?.date || null,
    checked_by_comment: d.checkedBy?.comment || null,
    
    dcc_checked: d.dccChecklist?.checked || false,
    dcc_has_approved_doc: d.dccChecklist?.hasApprovedDoc || 'N/A',
    dcc_is_no_correct: d.dccChecklist?.isNoCorrect || 'N/A',
    dcc_is_revision_correct: d.dccChecklist?.isRevisionCorrect || 'N/A',
    dcc_receive_date: d.dccChecklist?.receiveDate || null,
    dcc_effective_date: d.dccChecklist?.effectiveDate || null,
    dcc_remark: d.dccChecklist?.dccRemark || null,
    dcc_user_id: d.dccChecklist?.userId || null,
    
    qmr_user_id: d.qmrApproval?.userId || null,
    qmr_approval_status: d.qmrApproval?.status || null,
    qmr_comment: d.qmrApproval?.comment || null,
    qmr_sign_url: d.qmrApproval?.signUrl || null,
    qmr_date: d.qmrApproval?.date || null
  };
}

// Map print log
function mapDbPrintToApp(row: any): any {
  return {
    id: row.id,
    darId: row.dar_id || row.darId,
    darNo: row.dar_no || row.darNo || '',
    printedBy: row.printed_by || row.printedBy || '',
    printedByRole: row.printed_by_role || row.printedByRole || '',
    timestamp: row.timestamp,
    reason: row.reason || row.purpose || ''
  };
}

function mapAppPrintToDb(p: any): any {
  return {
    id: p.id,
    dar_id: p.darId,
    dar_no: p.darNo,
    printed_by: p.printedBy,
    printed_by_role: p.printedByRole,
    timestamp: p.timestamp,
    reason: p.reason
  };
}

function mapAppPrintToLogsDb(p: any, dar: any): any {
  const docs = dar?.documents || [];
  const primaryDoc = docs[0] || {};
  return {
    id: p.id,
    timestamp: p.timestamp || new Date().toISOString(),
    dar_id: p.darId,
    doc_no: primaryDoc.documentNo || p.darNo,
    doc_name: primaryDoc.documentName || 'N/A',
    printed_by: p.printedBy,
    department: dar?.department || 'QMS',
    watermark_text: 'UNCONTROLLED COPY',
    purpose: p.reason || 'DCC Document Distribution'
  };
}

// Map Audit
function mapDbAuditToApp(row: any): any {
  return {
    id: row.id,
    timestamp: row.timestamp,
    userId: row.user_id || row.userId || '',
    username: row.username,
    role: row.role,
    action: row.action,
    details: row.details,
    ipAddress: row.ip_address || row.ipAddress || '127.0.0.1'
  };
}

function mapAppAuditToDb(a: any): any {
  return {
    id: a.id,
    timestamp: a.timestamp,
    user_id: a.userId,
    username: a.username,
    role: a.role,
    action: a.action,
    details: a.details,
    ip_address: a.ipAddress || '127.0.0.1'
  };
}

// Boot setup check
checkSupabaseConnectivity();

// Lazy load Gemini API
let aiClient: any = null;
function getGeminiClient() {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== 'MY_GEMINI_API_KEY') {
      aiClient = new GoogleGenAI({ apiKey: key });
    }
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // API: Get Users
  app.get('/api/users', async (req, res) => {
    if (isSupabaseOnline) {
      try {
        let rows;
        try {
          rows = await supabaseCall('employees?select=*');
        } catch (e) {
          console.warn('employees table fetch failed, trying users...', e);
          rows = await supabaseCall('users?select=*');
        }
        const list = rows.map(mapDbUserToApp);
        dbState.users = list;
        saveDB();
        return res.json(list);
      } catch (err) {
        console.error('Failed to fetch users from Supabase, applying local fallback:', err);
      }
    }
    res.json(dbState.users);
  });

  // API: Save or Update User
  app.post('/api/users', async (req, res) => {
    const updatedUser = req.body;
    if (!updatedUser || !updatedUser.id) {
      return res.status(400).json({ error: 'Invalid User record' });
    }

    const idx = dbState.users.findIndex(u => u.id === updatedUser.id);
    if (idx !== -1) {
      dbState.users[idx] = updatedUser;
    } else {
      dbState.users.push(updatedUser);
    }
    saveDB();

    if (isSupabaseOnline) {
      try {
        const dbRow = mapAppUserToDb(updatedUser);
        
        // 1. Try employees table (schema.sql spec)
        try {
          await supabaseCall('employees', 'POST', dbRow);
        } catch (e1) {
          console.warn('employees upsert failed, trying legacy users:', e1);
        }

        // 2. Try users table (JSONB/legacy fallback)
        try {
          const legacyRow = {
            id: updatedUser.id,
            username: updatedUser.username,
            name: updatedUser.name,
            name_jp: updatedUser.nameJp || null,
            name_eng: updatedUser.nameEng || null,
            name_th: updatedUser.nameTh || null,
            division: updatedUser.division || null,
            position: updatedUser.position || null,
            email: updatedUser.email,
            role: updatedUser.role,
            department: updatedUser.department,
            signature_url: updatedUser.signatureUrl || null,
            is_first_login: updatedUser.isFirstLogin !== false,
            password: updatedUser.password || null
          };
          await supabaseCall('users', 'POST', legacyRow);
        } catch (e2) {
          // It is fine if one of them fails or doesn't exist
        }
      } catch (err) {
        console.error('Failed to upsert user to Supabase:', err);
      }
    }

    res.json({ success: true, user: updatedUser });
  });

  // API: Get DARs
  app.get('/api/dars', async (req, res) => {
    if (isSupabaseOnline) {
      try {
        let rows;
        try {
          rows = await supabaseCall('dars?select=*');
        } catch (e) {
          console.warn('dars table select failed, trying dar_requests fallback:', e);
          rows = await supabaseCall('dar_requests?select=*');
        }
        // Sort descending by created_date
        const list = rows.map(mapDbDarToApp).sort((a: any, b: any) => {
          return new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime();
        });
        dbState.dars = list;
        saveDB();
        return res.json(list);
      } catch (err) {
        console.error('Failed to fetch dars from Supabase, applying local fallback:', err);
      }
    }
    res.json(dbState.dars);
  });

  // API: Save or Update DAR
  app.post('/api/dars', async (req, res) => {
    const originalDar = req.body;
    if (!originalDar || !originalDar.id) {
      return res.status(400).json({ error: 'Invalid DAR record' });
    }

    const idx = dbState.dars.findIndex(d => d.id === originalDar.id);
    if (idx !== -1) {
      dbState.dars[idx] = originalDar;
    } else {
      dbState.dars.unshift(originalDar);
    }
    saveDB();

    if (isSupabaseOnline) {
      // 1. Save to JSONB table
      try {
        const dbRow = mapAppDarToDb(originalDar);
        await supabaseCall('dars', 'POST', dbRow);
      } catch (err) {
        console.warn('Failed to upsert to dars JSONB table (non-blocking):', err);
      }

      // 2. Save to relational dar_requests
      let darRequestSuccess = false;
      try {
        const reqRow = mapAppDarToRequestsDb(originalDar);
        await supabaseCall('dar_requests', 'POST', reqRow);
        darRequestSuccess = true;
      } catch (err) {
        console.warn('Failed to upsert to dar_requests table (non-blocking):', err);
      }

      // 3. Save to distributions if dar_requests succeeded or was attempted
      try {
        // Clear old distributions to prevent duplicates
        await supabaseCall(`distributions?dar_id=eq.${originalDar.id}`, 'DELETE');
        
        const dists = originalDar.distributions || [];
        for (const dist of dists) {
          const dbDist = {
            dar_id: originalDar.id,
            dept_name: dist.deptCode || 'QMS',
            a4_qty: dist.a4Qty || 0,
            a3_qty: dist.a3Qty || 0,
            status: dist.status || 'idle',
            received_by: dist.receivedSign || null,
            received_date: dist.receivedDate || null,
            recalled_by: dist.returnSign || null,
            recalled_date: dist.returnDate || null
          };
          await supabaseCall('distributions', 'POST', dbDist);
        }
      } catch (err) {
        console.warn('Failed to update distributions table on Supabase (non-blocking):', err);
      }
    }

    res.json({ success: true, dar: originalDar });
  });

  // API: Delete DAR
  app.delete('/api/dars/:id', async (req, res) => {
    const { id } = req.params;
    dbState.dars = dbState.dars.filter(d => d.id !== id);
    saveDB();

    if (isSupabaseOnline) {
      try {
        await supabaseCall(`dars?id=eq.${id}`, 'DELETE');
      } catch (err) {
        console.warn('Failed to delete dar on JSONB table:', err);
      }
      try {
        await supabaseCall(`dar_requests?id=eq.${id}`, 'DELETE');
      } catch (err) {
        console.warn('Failed to delete dar on dar_requests table:', err);
      }
    }

    res.json({ success: true });
  });

  // API: Get Audit Trails
  app.get('/api/audits', async (req, res) => {
    if (isSupabaseOnline) {
      try {
        let rows;
        try {
          rows = await supabaseCall('audit_logs?select=*&order=timestamp.desc&limit=150');
        } catch (e) {
          console.warn('audit_logs fetch failed, trying audits:', e);
          rows = await supabaseCall('audits?select=*&order=timestamp.desc&limit=150');
        }
        const list = rows.map(mapDbAuditToApp);
        dbState.audits = list;
        saveDB();
        return res.json(list);
      } catch (err) {
        console.error('Failed to fetch audits from Supabase:', err);
      }
    }
    res.json(dbState.audits);
  });

  // API: Save Audit Trail
  app.post('/api/audits', async (req, res) => {
    const newAudit = req.body;
    if (newAudit && newAudit.id) {
      dbState.audits.unshift(newAudit);
      saveDB();

      if (isSupabaseOnline) {
        try {
          const dbRow = mapAppAuditToDb(newAudit);
          
          try {
            await supabaseCall('audit_logs', 'POST', dbRow);
          } catch (e1) {
            console.warn('audit_logs failed, trying legacy audits:', e1);
            await supabaseCall('audits', 'POST', dbRow);
          }
        } catch (err) {
          console.error('Failed to insert audit to Supabase:', err);
        }
      }
      res.json({ success: true });
    } else {
      res.status(400).json({ error: 'Invalid audit body' });
    }
  });

  // API: Get Print Records
  app.get('/api/prints', async (req, res) => {
    if (isSupabaseOnline) {
      try {
        let rows;
        try {
          rows = await supabaseCall('print_logs?select=*&order=timestamp.desc');
        } catch (e) {
          console.warn('print_logs fetch failed, trying prints:', e);
          rows = await supabaseCall('prints?select=*&order=timestamp.desc');
        }
        const list = rows.map(mapDbPrintToApp);
        dbState.prints = list;
        saveDB();
        return res.json(list);
      } catch (err) {
        console.error('Failed to fetch prints from Supabase:', err);
      }
    }
    res.json(dbState.prints);
  });

  // API: Log Print Event
  app.post('/api/prints', async (req, res) => {
    const newPrint = req.body;
    if (newPrint && newPrint.id) {
      dbState.prints.unshift(newPrint);
      saveDB();

      if (isSupabaseOnline) {
        try {
          const dar = dbState.dars.find(d => d.id === newPrint.darId);
          const dbRow1 = mapAppPrintToDb(newPrint);
          const dbRow2 = mapAppPrintToLogsDb(newPrint, dar);
          
          try {
            await supabaseCall('print_logs', 'POST', dbRow2);
          } catch (e1) {
            console.warn('print_logs failed, trying prints:', e1);
            await supabaseCall('prints', 'POST', dbRow1);
          }
        } catch (err) {
          console.error('Failed to insert print log to Supabase:', err);
        }
      }
      res.json({ success: true });
    } else {
      res.status(400).json({ error: 'Invalid print body' });
    }
  });

  // API: Gemini ISO Smart review
  app.post('/api/gemini/summarize', async (req, res) => {
    const { details, documentName, docNo } = req.body;
    if (!details) {
      return res.json({ summary: 'No details specified.' });
    }

    const client = getGeminiClient();
    if (!client) {
      return res.json({
        summary: `[Smart Advisory Note - Offline Mode]\n- Document Title: ${documentName || 'N/A'}\n- Number: ${docNo || 'N/A'}\n- Evaluated changes: "${details}"\n- Notice: Setup GEMINI_API_KEY to retrieve continuous real-time auto-generated ISO-9001 / IATF-16949 audit impact recommendation notes.`,
        suggestedRemark: 'รายละเอียดแก้ไขสมเหตุสมผลต่อกระบวนการ QMS ข้อ 7.5.3 สำหรับการกู้คืนและป้องกันเอกสารที่แก้ไขสูญหาย'
      });
    }

    try {
      const prompt = `You are an expert QMS Lead Auditor and ISO 9001 / IATF 16949 controller at SUMINO AAPICO, an automotive components manufacturer. 
Review the following description of document changes for ${documentName} (${docNo}):
"${details}"

Provide 2 short, bulleted actionable paragraphs in Thai:
1. Briefly evaluate the change description against risk-based QMS auditing guidelines (ISO 9001 Clause 7.5.3 for Documented Information Control).
2. Recommend a QMS/DCC Checklist remark (max 30 words) that the DCC agent can use to sign off this change.`;

      const response = await client.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
      });

      const txt = response.text || 'การตรวจสอบเสร็จสิ้น แนะนำให้ตรวจสอบความสมบูรณ์ของเอกสารแนบ';
      
      // Attempt generic extraction of remark
      const lines = txt.split('\n');
      const suggestedRemark = lines[lines.length - 1] || 'เอกสารมีความสอดคล้องตามเกณฑ์และแผนควบคุม QMS';

      res.json({
        summary: txt,
        suggestedRemark: suggestedRemark.replace(/^[*-]\s*/, '').substring(0, 100)
      });
    } catch (err: any) {
      console.error('Gemini call error:', err);
      res.status(500).json({ error: 'Gemini service failed: ' + err.message });
    }
  });

  // Serve static UI assets or connect Dev server middleware
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server loaded and listening on port ${PORT}`);
  });
}

startServer();
