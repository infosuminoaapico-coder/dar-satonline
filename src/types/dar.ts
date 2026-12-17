/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'User' | 'Approver' | 'DCC' | 'QMR' | 'Admin';

export interface User {
  id: string;
  username: string; // matches empNo
  name: string;     // general name
  nameJp?: string;
  nameEng?: string; // English Name
  nameTh?: string;  // Thai Name
  division?: string;
  position?: string;
  email: string;
  role: UserRole;
  department: string;
  signatureUrl?: string; // Data URL of the signature
  isFirstLogin?: boolean;
  password?: string;
}

export type DARObjective = 
  | 'new_register' // ขอจัดทำเอกสารใหม่/ขึ้นทะเบียน
  | 'revised'      // ขอแก้ไขเอกสาร
  | 'cancelled'    // ขอยกเลิกใช้เอกสาร
  | 'copy'         // ขอสำเนาเพิ่มเติม
  | 'uncontrolled' // ขอสำเนาไม่ควบคุม
  | 'shredding'    // ขออนุมัติทำลาย
  | 'other';       // อื่นๆ

export type DocumentType = 
  | 'manual'
  | 'procedure'
  | 'work_instruction'
  | 'support_document'
  | 'format'
  | 'external_document'
  | 'pfmea'
  | 'control_plan'
  | 'other';

export interface DocumentRow {
  id: string;
  no: number;
  documentNo: string;
  documentName: string;
  revision: string;
  details: string; // รายละเอียดการแก้ไข/ยกเลิก/ทำลาย
  remark: string;
}

export interface RelatedDocumentCheck {
  qm: boolean;
  qp: boolean;
  wi: boolean;
  sd: boolean;
  format: boolean;
  controlPlan: boolean;
  pfmea: boolean;
  other: boolean;
}

export interface DistributionRow {
  deptCode: string; // QMS, EMS, HR, GA, etc.
  a4Qty: number;
  a3Qty: number;
  receivedSign?: string; // signature data URL or name
  receivedDate?: string;
  returnSign?: string;
  returnDate?: string;
  status: 'pending' | 'distributed' | 'recalled' | 'none';
}

export type DARStatus = 
  | 'draft' 
  | 'pending_approval'   // รออนุมัติจากแผนก/ผู้ตรวจ (Checked by)
  | 'pending_dcc'        // DCC กำลังตรวจสอบ Checklist
  | 'pending_qmr'        // รอ QMR อนุมัติขั้นสุดท้าย
  | 'approved'           // อนุมัติเรียบร้อย 
  | 'not_approved'       // ไม่ได้รับการอนุมัติ (QMR Reject)
  | 'rejected';          // ถูกปฏิเสธ (Dept Head Reject)

export interface DARForm {
  id: string;
  darNo: string; // format: DAR-YYYY-XXXX
  createdDate: string;
  department: string;
  section: string;
  draft: boolean;
  status: DARStatus;
  
  // Objective & Type
  objective: DARObjective;
  objectiveOtherDetails?: string;
  documentTypes: DocumentType[];
  documentTypeOtherDetails?: string;
  
  // Document Grid
  documents: DocumentRow[];
  
  // Attachment info
  hasHardCopy: boolean;
  hardCopyQty: number;
  hasSoftFile: boolean;
  softFileLocation: string; // default e.g. \\SAT-100\Sumino-aapico\QMS\01. DCC\00. Doc Requested\...
  
  // Related Docs
  relatedDocs: RelatedDocumentCheck;
  relatedDocsRemarks?: string;
  
  // Distribution Grid
  distributions: DistributionRow[];
  
  // Steps signatures & dates
  requestedBy: {
    userId: string;
    name: string;
    nameEng?: string;
    signUrl?: string;
    date?: string;
  };
  checkedBy: {
    userId?: string;
    name?: string;
    signUrl?: string;
    date?: string;
    comment?: string;
  };
  dccChecklist: {
    userId?: string;
    checked: boolean;
    hasApprovedDoc: 'OK' | 'NG' | '';
    isNoCorrect: 'OK' | 'NG' | '';
    isRevisionCorrect: 'OK' | 'NG' | '';
    receiveDate?: string;
    effectiveDate?: string;
    distributedDate?: string;
    masterListDate?: string;
    dccRemark?: string;
  };
  qmrApproval: {
    userId?: string;
    status: 'Approved' | 'Not_Approved' | '';
    comment?: string;
    signUrl?: string;
    date?: string;
  };
  
  // Notification recipients (stakeholder IDs)
  notifyUserIds?: string[];
  lastEmailSentAt?: string;

  // Tracking & log
  printCount: number;
  version: number;
}

export interface PrintLog {
  id: string;
  darId: string;
  darNo: string;
  printedBy: string;
  printedByRole: string;
  timestamp: string;
  reason: string;
}

export interface AuditTrail {
  id: string;
  timestamp: string;
  userId: string;
  username: string;
  role: UserRole;
  action: string;
  details: string;
  ipAddress: string;
}
