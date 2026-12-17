-- Database schema for SUMINO AAPICO QMS Document Action Request (DAR)
-- Supported with full relation bindings, audit trails, and pre-loaded employees.

CREATE TABLE IF NOT EXISTS employees (
    id VARCHAR(50) PRIMARY KEY,
    emp_no VARCHAR(20) NOT NULL UNIQUE,
    name_eng VARCHAR(100) NOT NULL,
    name_th VARCHAR(100) NOT NULL,
    department VARCHAR(100) NOT NULL,
    division VARCHAR(100) NOT NULL,
    position VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'User', -- 'User' | 'Approver' | 'DCC' | 'QMR' | 'Admin'
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    is_first_login BOOLEAN NOT NULL DEFAULT TRUE,
    status VARCHAR(20) NOT NULL DEFAULT 'Active', -- 'Active' | 'Inactive'
    signature_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Documents action request table 
CREATE TABLE IF NOT EXISTS dar_requests (
    id VARCHAR(50) PRIMARY KEY,
    dar_no VARCHAR(30) UNIQUE,
    doc_no VARCHAR(50),
    doc_name VARCHAR(150) NOT NULL,
    revision INT NOT NULL DEFAULT 0,
    status VARCHAR(30) NOT NULL DEFAULT 'draft', -- 'draft', 'pending_approval', 'pending_dcc', 'pending_qmr', 'approved', 'rejected', 'not_approved'
    request_date DATE NOT NULL DEFAULT CURRENT_DATE,
    
    -- Objectives flags
    objective_new_register BOOLEAN NOT NULL DEFAULT FALSE,
    objective_revised BOOLEAN NOT NULL DEFAULT FALSE,
    objective_cancelled BOOLEAN NOT NULL DEFAULT FALSE,
    objective_copy BOOLEAN NOT NULL DEFAULT FALSE,
    objective_uncontrolled BOOLEAN NOT NULL DEFAULT FALSE,
    objective_shredding BOOLEAN NOT NULL DEFAULT FALSE,
    objective_other BOOLEAN NOT NULL DEFAULT FALSE,
    objective_other_details TEXT,
    
    -- Document Types flags
    type_manual BOOLEAN NOT NULL DEFAULT FALSE,
    type_procedure BOOLEAN NOT NULL DEFAULT FALSE,
    type_work_instruction BOOLEAN NOT NULL DEFAULT FALSE,
    type_support_doc BOOLEAN NOT NULL DEFAULT FALSE,
    type_format BOOLEAN NOT NULL DEFAULT FALSE,
    type_external_doc BOOLEAN NOT NULL DEFAULT FALSE,
    type_pfmea BOOLEAN NOT NULL DEFAULT FALSE,
    type_control_plan BOOLEAN NOT NULL DEFAULT FALSE,
    type_other BOOLEAN NOT NULL DEFAULT FALSE,
    type_other_details TEXT,
    
    -- Details of change
    details_of_change TEXT NOT NULL,
    remarks TEXT,
    
    -- Attached Files Information
    has_hard_copy BOOLEAN NOT NULL DEFAULT FALSE,
    hard_copy_qty INT DEFAULT 0,
    has_soft_file BOOLEAN NOT NULL DEFAULT FALSE,
    soft_file_location TEXT,
    related_docs TEXT,
    related_docs_remarks TEXT,
    
    -- Submitter info
    requester_user_id VARCHAR(50) REFERENCES employees(id) ON DELETE SET NULL,
    requester_name VARCHAR(100) NOT NULL,
    requester_sign_url TEXT,
    requester_date DATE,
    
    -- Approver department sign off info
    checked_by_user_id VARCHAR(50) REFERENCES employees(id) ON DELETE SET NULL,
    checked_by_name VARCHAR(100),
    checked_by_sign_url TEXT,
    checked_by_date DATE,
    checked_by_comment TEXT,
    
    -- DCC checklist & sign off 
    dcc_checked BOOLEAN NOT NULL DEFAULT FALSE,
    dcc_has_approved_doc VARCHAR(10) DEFAULT 'N/A',
    dcc_is_no_correct VARCHAR(10) DEFAULT 'N/A',
    dcc_is_revision_correct VARCHAR(10) DEFAULT 'N/A',
    dcc_receive_date DATE,
    dcc_effective_date DATE,
    dcc_remark TEXT,
    dcc_user_id VARCHAR(50) REFERENCES employees(id) ON DELETE SET NULL,
    
    -- QMR final sign off 
    qmr_user_id VARCHAR(50) REFERENCES employees(id) ON DELETE SET NULL,
    qmr_approval_status VARCHAR(20), -- 'Approved' | 'Not_Approved'
    qmr_comment TEXT,
    qmr_sign_url TEXT,
    qmr_date DATE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Distribution registry matrix
CREATE TABLE IF NOT EXISTS distributions (
    id SERIAL PRIMARY KEY,
    dar_id VARCHAR(50) NOT NULL REFERENCES dar_requests(id) ON DELETE CASCADE,
    dept_name VARCHAR(50) NOT NULL,
    a4_qty INT NOT NULL DEFAULT 0,
    a3_qty INT NOT NULL DEFAULT 0,
    status VARCHAR(20) NOT NULL DEFAULT 'idle', -- 'idle', 'pending', 'distributed', 'recalled'
    received_by VARCHAR(100),
    received_date DATE,
    recalled_by VARCHAR(100),
    recalled_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Audit log history logger
CREATE TABLE IF NOT EXISTS audit_logs (
    id VARCHAR(50) PRIMARY KEY,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    user_id VARCHAR(50) REFERENCES employees(id) ON DELETE SET NULL,
    username VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL,
    action VARCHAR(100) NOT NULL,
    details TEXT NOT NULL,
    ip_address VARCHAR(45) NOT NULL DEFAULT '127.0.0.1'
);

-- Uncontrolled copies logging registers
CREATE TABLE IF NOT EXISTS print_logs (
    id VARCHAR(50) PRIMARY KEY,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    dar_id VARCHAR(50) REFERENCES dar_requests(id) ON DELETE SET NULL,
    doc_no VARCHAR(50) NOT NULL,
    doc_name VARCHAR(150) NOT NULL,
    printed_by VARCHAR(100) NOT NULL,
    department VARCHAR(100) NOT NULL,
    watermark_text VARCHAR(100) NOT NULL,
    purpose TEXT
);
