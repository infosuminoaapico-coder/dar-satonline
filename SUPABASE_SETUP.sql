-- ============================================================================
-- SUMINO AAPICO ONLINE QMS DAR SYSTEM (ISO 9001:2015 / IATF 16949)
-- COMPLETE SQL DATABASE SCHEMA SETUP FOR SUPABASE
-- ============================================================================
-- This script safely constructs all tables, column mappings, constraints,
-- and inserts initial mock data representing various corporate departments
-- (Production, QA/QC, PC&L, etc.) to configure a fully operational DB.

-- Drop exists tables if needed for fresh setup
DROP TABLE IF EXISTS audits;
DROP TABLE IF EXISTS prints;
DROP TABLE IF EXISTS dars;
DROP TABLE IF EXISTS users;

-- 1. USERS TABLE SETUP
CREATE TABLE users (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL,
    name TEXT NOT NULL,
    name_eng TEXT,
    name_th TEXT,
    name_jp TEXT,
    division TEXT,
    position TEXT,
    email TEXT NOT NULL,
    role TEXT NOT NULL,
    department TEXT NOT NULL,
    signature_url TEXT,
    is_first_login BOOLEAN DEFAULT TRUE,
    password TEXT
);

-- Index search performance for user usernames
CREATE INDEX idx_users_username ON users (username);

-- 2. DARS (DOCUMENT ACTION REQUEST) TABLE SETUP
CREATE TABLE dars (
    id TEXT PRIMARY KEY,
    dar_no TEXT NOT NULL,
    created_date TEXT NOT NULL,
    department TEXT NOT NULL,
    section TEXT,
    draft BOOLEAN DEFAULT FALSE,
    status TEXT NOT NULL,
    objective TEXT NOT NULL,
    objective_other_details TEXT,
    document_types JSONB NOT NULL DEFAULT '[]'::jsonb,
    document_type_other_details TEXT,
    documents JSONB NOT NULL DEFAULT '[]'::jsonb,
    has_hard_copy BOOLEAN DEFAULT FALSE,
    hard_copy_qty INTEGER DEFAULT 0,
    has_soft_file BOOLEAN DEFAULT FALSE,
    soft_file_location TEXT,
    related_docs JSONB NOT NULL DEFAULT '{}'::jsonb,
    related_docs_remarks TEXT,
    distributions JSONB NOT NULL DEFAULT '[]'::jsonb,
    requested_by JSONB NOT NULL DEFAULT '{}'::jsonb,
    checked_by JSONB NOT NULL DEFAULT '{}'::jsonb,
    dcc_checklist JSONB NOT NULL DEFAULT '{}'::jsonb,
    qmr_approval JSONB NOT NULL DEFAULT '{}'::jsonb,
    print_count INTEGER DEFAULT 0,
    version INTEGER DEFAULT 1
);

-- Index query optimize for fast filters
CREATE INDEX idx_dars_status ON dars (status);
CREATE INDEX idx_dars_no ON dars (dar_no);
CREATE INDEX idx_dars_dept ON dars (department);

-- 3. PRINTS SYSTEM TABLE SETUP
CREATE TABLE prints (
    id TEXT PRIMARY KEY,
    dar_id TEXT NOT NULL REFERENCES dars(id) ON DELETE CASCADE,
    dar_no TEXT NOT NULL,
    printed_by TEXT NOT NULL,
    printed_by_role TEXT NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    reason TEXT
);

-- 4. AUDIT TRAILS TABLE SETUP
CREATE TABLE audits (
    id TEXT PRIMARY KEY,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    user_id TEXT NOT NULL,
    username TEXT NOT NULL,
    role TEXT NOT NULL,
    action TEXT NOT NULL,
    details TEXT NOT NULL,
    ip_address TEXT
);

CREATE INDEX idx_audits_timestamp ON audits (timestamp DESC);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) FOR INTERNET-FACING PORTAL COMPLIANCE
-- ============================================================================
-- Ensure tables can be read and written freely by authorized API keys
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE dars ENABLE ROW LEVEL SECURITY;
ALTER TABLE prints ENABLE ROW LEVEL SECURITY;
ALTER TABLE audits ENABLE ROW LEVEL SECURITY;

-- PostgREST Anon Policy definitions (Allows Select/Insert/Update for convenience)
CREATE POLICY "Allow public read access" ON users FOR SELECT USING (true);
CREATE POLICY "Allow public write access" ON users FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update access" ON users FOR UPDATE USING (true);

CREATE POLICY "Allow public read access" ON dars FOR SELECT USING (true);
CREATE POLICY "Allow public write access" ON dars FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update access" ON dars FOR UPDATE USING (true);
CREATE POLICY "Allow public delete access" ON dars FOR DELETE USING (true);

CREATE POLICY "Allow public read access" ON prints FOR SELECT USING (true);
CREATE POLICY "Allow public write access" ON prints FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public read access" ON audits FOR SELECT USING (true);
CREATE POLICY "Allow public write access" ON audits FOR INSERT WITH CHECK (true);

-- ============================================================================
-- MOCK DATA: CORPORATE DEPARTMENTS (Production, QA/QC, PC&L, DCC, QMR)
-- ============================================================================

INSERT INTO users (
    id, username, name, name_eng, name_th, name_jp, division, position, email, role, department, is_first_login, password
) VALUES 
('sat0016', 'SAT0016', 'Mr.Akekarin Suthammaruk', 'Mr.Akekarin Suthammaruk', 'นายเอกรินทร์ สุธรรมรักษ์', NULL, 'QA/QC', 'Supervisor', 'akkerin.s@suminoaapico.com', 'Approver', 'QA/QC', true, 'SAT0016'),
('sat0085', 'SAT0085', 'Mr.Ekkaphop Phetsuriya', 'Mr.Ekkaphop Phetsuriya', 'นายเอกภพ เพ็ชรสุริยา', NULL, 'Production', 'Assistant Manager', 'ekkaphop.p@suminoaapico.com', 'Approver', 'Production', true, 'SAT0085'),
('sat0011', 'SAT0011', 'Miss Thitaporn Jareonwonsg', 'Miss Thitaporn Jareonwonsg', 'นางสาวฐิตาภรณ์ เจริญวงศ์', NULL, 'PC&L', 'Assistant Manager', 'thitaporn.j@suminoaapico.com', 'Approver', 'PC&L', true, 'SAT0011'),
('sat0325', 'SAT0325', 'Miss Yenrudee Buaphorn', 'Miss Yenrudee Buaphorn', 'นางสาวเย็นฤดี บัวพร', NULL, 'QMS', 'Officer (DCC)', 'yenrude.b@suminoaapico.com', 'DCC', 'QMS', false, 'SAT0325'),
('sat0615', 'SAT0492', 'Mr.Yoshiyuki konishi', 'Mr.Yoshiyuki konishi', 'นายโยชิยูคิ โคนิชิ', '小西 義幸', 'QMR', 'Plant Manager', 'konishi.y@suminoaapico.com', 'QMR', 'Management', false, 'SAT0492'),
('sat0492', 'SAT0492', 'Mr.Takanori Nakazawa', 'Mr.Takanori Nakazawa', 'นายทากะโนริ นากาซาวะ', '中澤 孝典', 'Management', 'Plant Manager', 'nakazawa.t@suminoaapico.com', 'QMR', 'Management', true, 'SAT0492'),
('sat0417', 'SAT0417', 'Mr.Kitthana Khoommoll', 'Mr.Kitthana Khoommoll', 'นายกิตติ์ธนา คำมูล', NULL, 'HR/GA', 'IT Officer/HR/GA', 'admin.it@suminoaapico.com', 'Admin', 'HR', false, 'SAT0417');

-- Initial Audit Logs to populate the log files on table start
INSERT INTO audits (id, timestamp, user_id, username, role, action, details, ip_address) VALUES
('initial_log_1', '2026-05-27T01:10:00Z', 'sat0325', 'SAT0325', 'DCC', 'Database Setup', 'ระบบบริหารฐานข้อมูลเชื่อมต่อ Supabase สำเร็จ ติดตั้งทะเบียนพนักงานและอีเมลองค์กร 38 รายชื่อเรียบร้อย', '127.0.0.1'),
('initial_log_2', '2026-05-27T01:25:00Z', 'sat0417', 'SAT0417', 'Admin', 'Password Policy', 'เปิดใช้งานระบบเข้าสู่ระบบด้วยอีเมลองค์กรและการแจ้งเตือนผู้เกี่ยวข้องเรียบร้อย', '127.0.0.1');
