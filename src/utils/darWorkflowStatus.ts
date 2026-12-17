import { DARForm, DARStatus } from '../types/dar';

export interface WorkflowStepInfo {
  stepNumber: 1 | 2 | 3 | 4;
  key: 'requester' | 'approver' | 'dcc' | 'qmr';
  labelTh: string;
  labelJp: string;
  labelEn: string;
  state: 'completed' | 'current' | 'rejected' | 'pending';
  actorName?: string;
  date?: string;
  note?: string;
}

export interface DarWorkflowSummary {
  currentStepNumber: 1 | 2 | 3 | 4;
  totalSteps: 4;
  progressPercent: number;
  headlineTh: string;
  headlineJp: string;
  headlineEn: string;
  nextActorTh: string;
  nextActorJp: string;
  nextActorEn: string;
  badgeTone: 'slate' | 'sky' | 'indigo' | 'amber' | 'emerald' | 'rose';
  steps: WorkflowStepInfo[];
}

export function getDarWorkflowSummary(dar: DARForm): DarWorkflowSummary {
  const status: DARStatus = dar.status || 'draft';

  const reqDone = status !== 'draft';
  const checkerDone =
    Boolean(dar.checkedBy?.userId || dar.checkedBy?.signUrl) ||
    ['pending_dcc', 'pending_qmr', 'approved'].includes(status);
  const dccDone =
    Boolean(dar.dccChecklist?.checked) ||
    ['pending_qmr', 'approved'].includes(status);
  const qmrDone = status === 'approved' || dar.qmrApproval?.status === 'Approved';

  const isRejected = status === 'rejected';
  const isNotApproved = status === 'not_approved';

  let currentStepNumber: 1 | 2 | 3 | 4 = 1;
  let progressPercent = 15;
  let headlineTh = 'ขั้นตอนที่ 1/4: ฉบับร่าง (รอผู้ขอยื่นส่ง)';
  let headlineJp = 'ステップ 1/4: 下書き (申請提出待ち)';
  let headlineEn = 'Step 1/4: Draft (Awaiting Submission)';
  let nextActorTh = 'ผู้ยื่นคำร้อง (กดส่งขออนุมัติ)';
  let nextActorJp = '申請者 (提出待ち)';
  let nextActorEn = 'Requester';
  let badgeTone: DarWorkflowSummary['badgeTone'] = 'slate';

  switch (status) {
    case 'draft':
      currentStepNumber = 1;
      progressPercent = 20;
      headlineTh = 'ขั้นตอนที่ 1/4: ฉบับร่าง (ยังไม่ส่งอนุมัติ)';
      headlineJp = 'ステップ 1/4: 下書き (未提出)';
      headlineEn = 'Step 1/4: Draft';
      nextActorTh = dar.requestedBy?.name || 'ผู้จัดทำคำร้อง';
      nextActorJp = dar.requestedBy?.name || '起案者';
      nextActorEn = dar.requestedBy?.name || 'Requester';
      badgeTone = 'slate';
      break;

    case 'pending_approval':
      currentStepNumber = 2;
      progressPercent = 45;
      headlineTh = 'ขั้นตอนที่ 2/4: รอหัวหน้าแผนกตรวจสอบ / อนุมัติ';
      headlineJp = 'ステップ 2/4: 部署長確認・承認待ち';
      headlineEn = 'Step 2/4: Pending Dept. Approver';
      nextActorTh = 'หัวหน้าแผนก (Approver)';
      nextActorJp = '部署長 (Approver)';
      nextActorEn = 'Dept. Approver';
      badgeTone = 'sky';
      break;

    case 'pending_dcc':
      currentStepNumber = 3;
      progressPercent = 70;
      headlineTh = 'ขั้นตอนที่ 3/4: รอ DCC ตรวจสอบ Checklist & ขึ้นทะเบียน';
      headlineJp = 'ステップ 3/4: DCCチェックリスト確認待ち';
      headlineEn = 'Step 3/4: Pending DCC Verification';
      nextActorTh = 'เจ้าหน้าที่ควบคุมเอกสาร (DCC)';
      nextActorJp = '文書管理担当者 (DCC)';
      nextActorEn = 'Document Control Center (DCC)';
      badgeTone = 'indigo';
      break;

    case 'pending_qmr':
      currentStepNumber = 4;
      progressPercent = 88;
      headlineTh = 'ขั้นตอนที่ 4/4: รอ QMR ลงนามอนุมัติขั้นสุดท้าย';
      headlineJp = 'ステップ 4/4: QMR最終承認待ち';
      headlineEn = 'Step 4/4: Pending QMR Final Approval';
      nextActorTh = 'ตัวแทนฝ่ายบริหาร (QMR)';
      nextActorJp = '品質管理責任者 (QMR)';
      nextActorEn = 'QMR';
      badgeTone = 'amber';
      break;

    case 'approved':
      currentStepNumber = 4;
      progressPercent = 100;
      headlineTh = 'เสร็จสิ้น (4/4): QMR อนุมัติประกาศใช้แล้ว';
      headlineJp = '完了 (4/4): QMR承認済・発効完了';
      headlineEn = 'Completed (4/4): Approved & Effective';
      nextActorTh = 'ประกาศใช้ & แจกจ่ายเรียบร้อย';
      nextActorJp = '配布・発効済み';
      nextActorEn = 'Effective & Ready for Distribution';
      badgeTone = 'emerald';
      break;

    case 'rejected':
      currentStepNumber = dar.dccChecklist?.checked ? 3 : 2;
      progressPercent = 35;
      headlineTh = 'ส่งคืนแก้ไข: ผู้ตรวจสอบส่งกลับให้เจ้าของเรื่องปรับปรุง';
      headlineJp = '差戻し: 修正のため申請者へ返却';
      headlineEn = 'Returned for Revision (Rejected)';
      nextActorTh = `${dar.requestedBy?.name || 'ผู้ยื่นคำร้อง'} (แก้ไขและส่งใหม่)`;
      nextActorJp = `${dar.requestedBy?.name || '申請者'} (再提出待ち)`;
      nextActorEn = `${dar.requestedBy?.name || 'Requester'} (Resubmit)`;
      badgeTone = 'rose';
      break;

    case 'not_approved':
      currentStepNumber = 4;
      progressPercent = 100;
      headlineTh = 'สิ้นสุด (ไม่อนุมัติ): QMR ไม่อนุมัติการขึ้นทะเบียน';
      headlineJp = '不承認 (終了): QMRにより却下';
      headlineEn = 'Closed: Not Approved by QMR';
      nextActorTh = 'ยุติคำร้อง (ไม่อนุมัติ)';
      nextActorJp = '却下完了';
      nextActorEn = 'Closed (Not Approved)';
      badgeTone = 'rose';
      break;
  }

  const steps: WorkflowStepInfo[] = [
    {
      stepNumber: 1,
      key: 'requester',
      labelTh: '1. ผู้ยื่นคำร้อง',
      labelJp: '1. 申請者',
      labelEn: '1. Requester',
      state: status === 'draft' ? 'current' : 'completed',
      actorName: dar.requestedBy?.name || dar.requestedBy?.nameEng,
      date: dar.requestedBy?.date || dar.createdDate,
    },
    {
      stepNumber: 2,
      key: 'approver',
      labelTh: '2. หัวหน้าแผนก',
      labelJp: '2. 部署長確認',
      labelEn: '2. Approver',
      state:
        isRejected && !dccDone
          ? 'rejected'
          : checkerDone
          ? 'completed'
          : status === 'pending_approval'
          ? 'current'
          : 'pending',
      actorName: dar.checkedBy?.name,
      date: dar.checkedBy?.date,
      note: dar.checkedBy?.comment,
    },
    {
      stepNumber: 3,
      key: 'dcc',
      labelTh: '3. DCC ตรวจสอบ',
      labelJp: '3. DCC検証',
      labelEn: '3. DCC Check',
      state:
        isRejected && dccDone
          ? 'rejected'
          : dccDone
          ? 'completed'
          : status === 'pending_dcc'
          ? 'current'
          : 'pending',
      actorName: dar.dccChecklist?.checked ? 'DCC Center' : undefined,
      date: dar.dccChecklist?.receiveDate || dar.dccChecklist?.effectiveDate,
      note: dar.dccChecklist?.dccRemark,
    },
    {
      stepNumber: 4,
      key: 'qmr',
      labelTh: '4. QMR อนุมัติ',
      labelJp: '4. QMR承認',
      labelEn: '4. QMR Final',
      state: isNotApproved
        ? 'rejected'
        : qmrDone
        ? 'completed'
        : status === 'pending_qmr'
        ? 'current'
        : 'pending',
      actorName: qmrDone || isNotApproved ? 'QMR' : undefined,
      date: dar.qmrApproval?.date,
      note: dar.qmrApproval?.comment,
    },
  ];

  // Suppress unused variable warning for reqDone if kept for clarity
  void reqDone;

  return {
    currentStepNumber,
    totalSteps: 4,
    progressPercent,
    headlineTh,
    headlineJp,
    headlineEn,
    nextActorTh,
    nextActorJp,
    nextActorEn,
    badgeTone,
    steps,
  };
}
