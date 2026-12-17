import { User, DARForm, AuditTrail, PrintLog } from '../types/dar';

export const MOCK_USERS: User[] = [
  {
    id: 'adminsuminoaapico',
    username: 'adminsuminoaapico',
    name: 'ผู้ดูแลระบบ DCC',
    nameEng: 'DCC Administrator',
    nameTh: 'ผู้ดูแลระบบ DCC',
    email: 'admin@suminoaapico.com',
    role: 'Admin',
    department: 'QMS',
    division: 'QMS',
    position: 'Administrator',
    isFirstLogin: false,
    signatureUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="40"><text x="10" y="25" font-family="Georgia" font-size="16" font-style="italic" fill="darkblue">DCC_Admin</text></svg>'
  },
  {
    id: 'sat0608',
    username: 'SAT0608',
    name: 'Mr.Liu Dong',
    nameEng: 'Mr.Liu Dong',
    nameTh: 'นายลิว ดอง',
    email: 'liutom66@suminoaapico.com',
    role: 'QMR',
    department: 'Management',
    division: 'Management',
    position: 'Managing Director',
    isFirstLogin: true
  },
  {
    id: 'sat0492',
    username: 'SAT0492',
    name: 'Mr.Takanori Nakazawa',
    nameEng: 'Mr.Takanori Nakazawa',
    nameTh: 'นายทากะโนริ นากาซาวะ',
    nameJp: '中澤 孝典',
    email: 'nakazawa.t@suminoaapico.com',
    role: 'QMR',
    department: 'Management',
    division: 'Management',
    position: 'Plant Manager',
    isFirstLogin: true
  },
  {
    id: 'sat0615',
    username: 'SAT0492',
    name: 'Mr.Yoshiyuki konishi',
    nameEng: 'Mr.Yoshiyuki konishi',
    nameTh: 'นายโยชิยูคิ โคนิชิ',
    nameJp: '小西 義幸',
    email: 'konishi.y@suminoaapico.com',
    role: 'QMR',
    department: 'Management',
    division: 'QMR',
    position: 'Plant Manager',
    isFirstLogin: false,
    signatureUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="40"><text x="10" y="25" font-family="Georgia" font-size="16" font-style="italic" fill="red">Y.Konishi</text></svg>'
  },
  {
    id: 'sat0214',
    username: 'SAT0214',
    name: 'Miss Benjawan Tidchat',
    nameEng: 'Miss Benjawan Tidchat',
    nameTh: 'นางสาวเบ็ญจวรรณ ทิดชาติ',
    email: 'benjawan.t@suminoaapico.com',
    role: 'Approver',
    department: 'HR',
    division: 'HR',
    position: 'Assistant Manager',
    isFirstLogin: true
  },
  {
    id: 'sat0011',
    username: 'SAT0011',
    name: 'Miss Thitaporn Jareonwonsg',
    nameEng: 'Miss Thitaporn Jareonwonsg',
    nameTh: 'นางสาวฐิตาภรณ์ เจริญวงศ์',
    email: 'thitaporn.j@suminoaapico.com',
    role: 'Approver',
    department: 'PC&L',
    division: 'PC&L',
    position: 'Assistant Manager',
    isFirstLogin: true
  },
  {
    id: 'sat0247',
    username: 'SAT0247',
    name: 'Mr.Thanawuth Phuathaveephong',
    nameEng: 'Mr.Thanawuth Phuathaveephong',
    nameTh: 'นายธนวุฒิ พัวทวีพงศ์',
    email: 'thanawuth.p@suminoaapico.com',
    role: 'Approver',
    department: 'Sales / Purchasing',
    division: 'Sales / Purchasing',
    position: 'Assistant Manager',
    isFirstLogin: true
  },
  {
    id: 'sat0085',
    username: 'SAT0085',
    name: 'Mr.Ekkaphop Phetsuriya',
    nameEng: 'Mr.Ekkaphop Phetsuriya',
    nameTh: 'นายเอกภพ เพ็ชรสุริยา',
    email: 'ekkaphop.p@suminoaapico.com',
    role: 'Approver',
    department: 'Production',
    division: 'Production',
    position: 'Assistant Manager',
    isFirstLogin: true
  },
  {
    id: 'sat0312',
    username: 'SAT0312',
    name: 'Miss Kitsana Aorak',
    nameEng: 'Miss Kitsana Aorak',
    nameTh: 'นางสาวกฤษณา โอรักษ์',
    email: 'kitsana.a@suminoaapico.com',
    role: 'Approver',
    department: 'Accounting/Finance',
    division: 'Accounting/Finance',
    position: 'Senior Officer',
    isFirstLogin: true
  },
  {
    id: 'sat0403',
    username: 'SAT0403',
    name: 'Miss Sasiwimol Chuchoeddok',
    nameEng: 'Miss Sasiwimol Chuchoeddok',
    nameTh: 'นางสาวศศิวิมล ชูเชิดดอก',
    email: 'sasiwimol.c@suminoaapico.com',
    role: 'User',
    department: 'Accounting/Finance',
    division: 'Accounting/Finance',
    position: 'Officer',
    isFirstLogin: true
  },
  {
    id: 'sat0505',
    username: 'SAT0505',
    name: 'Miss Lalana Kulawong',
    nameEng: 'Miss Lalana Kulawong',
    nameTh: 'นางสาวลลนา กุลวงศ์',
    email: 'lalana.k@suminoaapico.com',
    role: 'User',
    department: 'Accounting/Finance',
    division: 'Accounting/Finance',
    position: 'Officer',
    isFirstLogin: true
  },
  {
    id: 'sat0009',
    username: 'SAT0009',
    name: 'Miss Duangrat Thanachaiwongnart',
    nameEng: 'Miss Duangrat Thanachaiwongnart',
    nameTh: 'นางสาวดวงรัตน์ ธนชัยวงศ์นาถ',
    email: 'duangrat.t@suminoaapico.com',
    role: 'User',
    department: 'HR',
    division: 'HR',
    position: 'Senior Officer',
    isFirstLogin: true
  },
  {
    id: 'sat0406',
    username: 'SAT0406',
    name: 'Miss Jariya Phiwphan',
    nameEng: 'Miss Jariya Phiwphan',
    nameTh: 'นางสาวจริยา ผิวพรรณ',
    email: 'jariya.p@suminoaapico.com',
    role: 'User',
    department: 'HR',
    division: 'HR',
    position: 'Officer (General Affairs/HR)',
    isFirstLogin: true
  },
  {
    id: 'sat0417',
    username: 'SAT0417',
    name: 'Mr.Kitthana Khoommoll',
    nameEng: 'Mr.Kitthana Khoommoll',
    nameTh: 'นายกิตติ์ธนา คำมูล',
    email: 'admin.it@suminoaapico.com',
    role: 'Admin',
    department: 'HR',
    division: 'HR/GA',
    position: 'IT Officer/HR/GA',
    isFirstLogin: false
  },
  {
    id: 'sat0451',
    username: 'SAT0451',
    name: 'Mr.Watcharapon Seesun',
    nameEng: 'Mr.Watcharapon Seesun',
    nameTh: 'นายวัชรพล สีสัน',
    email: 'sat_interpreter@suminoaapico.com',
    role: 'User',
    department: 'HR',
    division: 'HR',
    position: 'Interpreter Officer',
    isFirstLogin: true
  },
  {
    id: 'sat0458',
    username: 'SAT0458',
    name: 'Miss Thanaporn Kaewhan',
    nameEng: 'Miss Thanaporn Kaewhan',
    nameTh: 'นางสาวธนาภรณ์ แก้วหาญ',
    email: 'thanaporn.k@suminoaapico.com',
    role: 'User',
    department: 'HR',
    division: 'HR',
    position: 'Safety Officer',
    isFirstLogin: true
  },
  {
    id: 'sat0079',
    username: 'SAT0079',
    name: 'PC&L Staff (SAT0079)',
    nameEng: 'PC&L Staff (SAT0079)',
    nameTh: 'เจ้าหน้าที่ PC&L (SAT0079)',
    email: 'pclcenter@hotmail.com',
    role: 'User',
    department: 'PC&L',
    division: 'PC&L',
    position: 'Staff',
    isFirstLogin: true
  },
  {
    id: 'sat0288',
    username: 'SAT0288',
    name: 'Miss Piyarat Banloosook',
    nameEng: 'Miss Piyarat Banloosook',
    nameTh: 'นางสาวปิยะรัตน์ บรรลุสุข',
    email: 'pcl3.sat@suminoaapico.com',
    role: 'User',
    department: 'PC&L',
    division: 'PC&L',
    position: 'Sub Leader',
    isFirstLogin: true
  },
  {
    id: 'sat0502',
    username: 'SAT0502',
    name: 'Miss Theeraphorn Kertoe',
    nameEng: 'Miss Theeraphorn Kertoe',
    nameTh: 'นางสาวธีราพร เกิดโท้',
    email: 'satpcl@suminoaapico.com',
    role: 'User',
    department: 'PC&L',
    division: 'PC&L',
    position: 'Senior Officer',
    isFirstLogin: true
  },
  {
    id: 'sat0394',
    username: 'SAT0394',
    name: 'Mr.Sopa Arijit',
    nameEng: 'Mr.Sopa Arijit',
    nameTh: 'นายโสภา อาริจิตร์',
    email: 'satpcl@suminoaapico.com',
    role: 'Approver',
    department: 'PC&L',
    division: 'PC&L',
    position: 'Assistant Manager',
    isFirstLogin: true
  },
  {
    id: 'sat0448',
    username: 'SAT0448',
    name: 'Miss Parichud Soikudrua',
    nameEng: 'Miss Parichud Soikudrua',
    nameTh: 'นางสาวปาริฉัตร สร้อยกุดเรือ',
    email: 'pcl2.sat@suminoaapico.com',
    role: 'User',
    department: 'PC&L',
    division: 'PC&L',
    position: 'Staff',
    isFirstLogin: true
  },
  {
    id: 'sat0015',
    username: 'SAT0015',
    name: 'Miss Montha Yawichai',
    nameEng: 'Miss Montha Yawichai',
    nameTh: 'นางสาวมณทา ยาวิชัย',
    email: 'sat_production@suminoaapico.com',
    role: 'User',
    department: 'Production',
    division: 'Production',
    position: 'Staff',
    isFirstLogin: true
  },
  {
    id: 'sat0047',
    username: 'SAT0047',
    name: 'Miss Nattawan Srithonganan',
    nameEng: 'Miss Nattawan Srithonganan',
    nameTh: 'นางสาวนัฐวรรณ ศรีทองอนันต์',
    email: 'nattawan.suminoaapico@gmail.com',
    role: 'Approver',
    department: 'Production',
    division: 'Production',
    position: 'Leader',
    isFirstLogin: true
  },
  {
    id: 'sat0106',
    username: 'SAT0106',
    name: 'Mr.Supachai Kumngam',
    nameEng: 'Mr.Supachai Kumngam',
    nameTh: 'นายศุภชัย คำงาม',
    email: 'supachai.suminoaapico@gmail.com',
    role: 'Approver',
    department: 'Production',
    division: 'Factory Maintenance',
    position: 'Leader (Factory Maintenance)',
    isFirstLogin: true
  },
  {
    id: 'sat0163',
    username: 'SAT0163',
    name: 'Miss Naruemon Uthaiwat',
    nameEng: 'Miss Naruemon Uthaiwat',
    nameTh: 'นางสาวนฤมล อุทัยวัฒน์',
    email: 'spring.suminoaapico@hotmail.com',
    role: 'User',
    department: 'Production',
    division: 'Production',
    position: 'Staff',
    isFirstLogin: true
  },
  {
    id: 'sat0164',
    username: 'SAT0164',
    name: 'Miss Wassana Feemusarm',
    nameEng: 'Miss Wassana Feemusarm',
    nameTh: 'นางสาววาสนา ฝีมือสาร',
    email: 'wassana.f@suminoaapico.com',
    role: 'Approver',
    department: 'Production',
    division: 'Production',
    position: 'Senior Officer',
    isFirstLogin: true
  },
  {
    id: 'sat0513',
    username: 'SAT0513',
    name: 'Miss.Phornkamol Chumchan',
    nameEng: 'Miss.Phornkamol Chumchan',
    nameTh: 'นางสาวพรกมล ชุมจันทร์',
    email: 'sat_production@suminoaapico.com',
    role: 'User',
    department: 'Production',
    division: 'Production',
    position: 'Staff',
    isFirstLogin: true
  },
  {
    id: 'sat0260',
    username: 'SAT0260',
    name: 'Miss Chualadda Mongkholgeat',
    nameEng: 'Miss Chualadda Mongkholgeat',
    nameTh: 'นางสาวช่อลัดดา มงคลเกตุ',
    email: 'chualadda_M@hotmail.com',
    role: 'User',
    department: 'Production',
    division: 'Production',
    position: 'Staff',
    isFirstLogin: true
  },
  {
    id: 'sat0413',
    username: 'SAT0413',
    name: 'Miss Pornpimol Thompat',
    nameEng: 'Miss Pornpimol Thompat',
    nameTh: 'นางสาวพรพิมล ถมปัทม์',
    email: 'sat_production@suminoaapico.com',
    role: 'User',
    department: 'Production',
    division: 'Production',
    position: 'Staff',
    isFirstLogin: true
  },
  {
    id: 'sat0016',
    username: 'SAT0016',
    name: 'Mr.Akekarin Suthammaruk',
    nameEng: 'Mr.Akekarin Suthammaruk',
    nameTh: 'นายเอกรินทร์ สุธรรมรักษ์',
    email: 'akkerin.s@suminoaapico.com',
    role: 'Approver',
    department: 'QA/QC',
    division: 'QA/QC',
    position: 'Supervisor',
    isFirstLogin: true
  },
  {
    id: 'sat0107',
    username: 'SAT0107',
    name: 'Miss Jirawan Inthong',
    nameEng: 'Miss Jirawan Inthong',
    nameTh: 'นางสาวจิราวรรณ อินทอง',
    email: 'jirawan.i@suminoaapico.com',
    role: 'Approver',
    department: 'QA/QC',
    division: 'QA/QC',
    position: 'Leader',
    isFirstLogin: true
  },
  {
    id: 'sat0217',
    username: 'SAT0217',
    name: 'QC center',
    nameEng: 'QC center',
    nameTh: 'ศูนย์ควบคุมคุณภาพ (QC center)',
    email: 'sat_qaqc@suminoaapico.com',
    role: 'User',
    department: 'QA/QC',
    division: 'QA/QC',
    position: 'Sub Leader',
    isFirstLogin: true
  },
  {
    id: 'sat0257',
    username: 'SAT0257',
    name: 'Miss Rungtiwa Rossoda',
    nameEng: 'Miss Rungtiwa Rossoda',
    nameTh: 'นางสาวรุ่งทิวา รสโสดา',
    email: 'qaqc-sat@outlook.com',
    role: 'User',
    department: 'QA/QC',
    division: 'QA/QC',
    position: 'Staff',
    isFirstLogin: true
  },
  {
    id: 'sat0418',
    username: 'SAT0418',
    name: 'Mr.Suthiwat Thongmaen',
    nameEng: 'Mr.Suthiwat Thongmaen',
    nameTh: 'นายสุทิวัส ทองแม้น',
    email: 'calibation@suminoaapico.com',
    role: 'User',
    department: 'QA/QC',
    division: 'QA/QC',
    position: 'Staff',
    isFirstLogin: true
  },
  {
    id: 'sat0325',
    username: 'SAT0325',
    name: 'Miss Yenrudee Buaphorn',
    nameEng: 'Miss Yenrudee Buaphorn',
    nameTh: 'นางสาวเย็นฤดี บัวพร',
    email: 'yenrude.b@suminoaapico.com',
    role: 'DCC',
    department: 'QMS',
    division: 'QMS',
    position: 'Officer (DCC)',
    isFirstLogin: false,
    signatureUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="40"><text x="10" y="25" font-family="Georgia" font-size="16" font-style="italic" fill="violet">Yenrudee.B</text></svg>'
  },
  {
    id: 'sat0416',
    username: 'SAT0416',
    name: 'Miss Pornpun Chopchoen',
    nameEng: 'Miss Pornpun Chopchoen',
    nameTh: 'นางสาวพรพรรณ ชอบชื่น',
    email: 'satsales@suminoaapico.com',
    role: 'User',
    department: 'Sales / Purchasing',
    division: 'Sales / Purchasing',
    position: 'Officer',
    isFirstLogin: true
  },
  {
    id: 'sat0433',
    username: 'SAT0433',
    name: 'Miss Thananya Sindee',
    nameEng: 'Miss Thananya Sindee',
    nameTh: 'นางสาวธนัญญา สินดี',
    email: 'satpur@suminoaapico.com',
    role: 'User',
    department: 'Sales / Purchasing',
    division: 'Sales / Purchasing',
    position: 'Officer',
    isFirstLogin: true
  },
  {
    id: 'sat0490',
    username: 'SAT0490',
    name: 'Mr.Ronnakorn Chantaranetsakul',
    nameEng: 'Mr.Ronnakorn Chantaranetsakul',
    nameTh: 'นายรณกร จันทรเนตรสกุล',
    email: 'pe@suminoaapico.com',
    role: 'User',
    department: 'Sales / Purchasing',
    division: 'PE',
    position: 'Engineer',
    isFirstLogin: true
  },
  {
    id: 'sat0618',
    username: 'SAT0618',
    name: 'Jeerapong Chaitem',
    nameEng: 'Jeerapong Chaitem',
    nameTh: 'จีรพงษ์ ชัยเต็ม',
    email: 'sat_production2@suminoaapico.com',
    role: 'User',
    department: 'Production',
    division: 'Production',
    position: 'Engineer',
    isFirstLogin: true
  }
];

export const INITIAL_DARS: DARForm[] = [
  {
    id: 'dar_001',
    darNo: 'DAR-2026-0001',
    createdDate: '2026-05-10',
    department: 'Production (PD)',
    section: 'PD2',
    draft: false,
    status: 'approved',
    objective: 'new_register',
    documentTypes: ['procedure', 'work_instruction'],
    documents: [
      {
        id: 'doc_row_1',
        no: 1,
        documentNo: 'WI-PD2-099',
        documentName: 'ขั้นตอนการเซ็ตอัพเครื่องปั๊มขึ้นรูปโครงประตูรถยนต์',
        revision: '00',
        details: 'จัดทำขึ้นใหม่เนื่องจากมีการรับเครื่องจักรประเภทที่ 3 เข้ามาใช้งานหน้าไลน์ประกอบ',
        remark: 'ผ่านการรับรองระบบทดลองงาน'
      }
    ],
    hasHardCopy: true,
    hardCopyQty: 1,
    hasSoftFile: true,
    softFileLocation: '\\\\SAT-100\\Sumino-aapico\\QMS\\01. DCC\\00. Doc Requested\\PD\\WI-PD2-099',
    relatedDocs: {
      qm: false,
      qp: true,
      wi: true,
      sd: false,
      format: false,
      controlPlan: true,
      pfmea: true,
      other: false
    },
    distributions: [
      { deptCode: 'QMS', a4Qty: 1, a3Qty: 0, status: 'distributed', receivedSign: 'Sumalee DCC', receivedDate: '2026-05-18' },
      { deptCode: 'PD1', a4Qty: 2, a3Qty: 0, status: 'distributed', receivedSign: 'Sakda P.', receivedDate: '2026-05-18' },
      { deptCode: 'PD2', a4Qty: 4, a3Qty: 2, status: 'distributed', receivedSign: 'Anan K.', receivedDate: '2026-05-18' },
      { deptCode: 'QA', a4Qty: 1, a3Qty: 0, status: 'distributed', receivedSign: 'Apirak S.', receivedDate: '2026-05-19' }
    ],
    requestedBy: {
      userId: 'user_1',
      name: 'สมชาย สมดี',
      signUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="40"><text x="10" y="25" font-family="Georgia" font-size="18" font-style="italic" fill="blue">Somchai.S</text></svg>',
      date: '2026-05-10'
    },
    checkedBy: {
      userId: 'user_2',
      name: 'เจน สวัสดิ์ดี',
      signUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="40"><text x="10" y="25" font-family="Georgia" font-size="18" font-style="italic" fill="darkblue">Jane.Sawat</text></svg>',
      date: '2026-05-11',
      comment: 'ข้อมูลถูกต้องครบถ้วน สมควรดำเนินการขึ้นทะเบียน'
    },
    dccChecklist: {
      userId: 'user_3',
      checked: true,
      hasApprovedDoc: 'OK',
      isNoCorrect: 'OK',
      isRevisionCorrect: 'OK',
      receiveDate: '2026-05-12',
      effectiveDate: '2026-05-18', // 2026-05-11 + 7 days
      distributedDate: '2026-05-18',
      masterListDate: '2026-05-18',
      dccRemark: 'จัดทำ Master List เรียบร้อย บัญชีแจกจ่ายเรียบร้อย'
    },
    qmrApproval: {
      userId: 'user_4',
      status: 'Approved',
      signUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="40"><text x="10" y="25" font-family="Georgia" font-size="20" font-style="italic" fill="red">K.Sato</text></svg>',
      date: '2026-05-15',
      comment: 'อนุมัติสำหรับการนำไปประยุกต์ใช้งานอย่างเป็นทางการ'
    },
    printCount: 2,
    version: 1
  },
  {
    id: 'dar_002',
    darNo: 'DAR-2026-0002',
    createdDate: '2026-05-20',
    department: 'Production (PD)',
    section: 'PD1',
    draft: false,
    status: 'pending_approval',
    objective: 'revised',
    documentTypes: ['work_instruction'],
    documents: [
      {
        id: 'doc_row_2',
        no: 1,
        documentNo: 'WI-PD1-003',
        documentName: 'ขั้นตอนการเชื่อมแชสซีหน้างานประกอบชิ้นส่วนย่อย',
        revision: '04',
        details: 'ปรับลดความร้อนหัวเชื่อมและเพิ่มรายละเอียดจุดเช็คอุณหภูมิความปลอดภัย เพื่อป้องกันชิ้นส่วนปริและหลวม',
        remark: 'แก้ไขเพื่อปรับตามข้อสังเกตการณ์ของลูกค้า'
      }
    ],
    hasHardCopy: false,
    hardCopyQty: 0,
    hasSoftFile: true,
    softFileLocation: '\\\\SAT-100\\Sumino-aapico\\QMS\\01. DCC\\00. Doc Requested\\PD\\WI-PD1-003',
    relatedDocs: {
      qm: false,
      qp: false,
      wi: true,
      sd: false,
      format: false,
      controlPlan: false,
      pfmea: true,
      other: false
    },
    distributions: [],
    requestedBy: {
      userId: 'user_1',
      name: 'สมชาย สมดี',
      signUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="40"><text x="10" y="25" font-family="Georgia" font-size="18" font-style="italic" fill="blue">Somchai.S</text></svg>',
      date: '2026-05-20'
    },
    checkedBy: {
      comment: ''
    },
    dccChecklist: {
      checked: false,
      hasApprovedDoc: '',
      isNoCorrect: '',
      isRevisionCorrect: ''
    },
    qmrApproval: {
      status: ''
    },
    printCount: 0,
    version: 5
  },
  {
    id: 'dar_003',
    darNo: 'DAR-2026-0003',
    createdDate: '2026-05-24',
    department: 'Quality Management (QMS)',
    section: 'QA',
    draft: false,
    status: 'pending_dcc',
    objective: 'cancelled',
    documentTypes: ['format'],
    documents: [
      {
        id: 'doc_row_3',
        no: 1,
        documentNo: 'FM-QA-012',
        documentName: 'ใบรายงานตรวจสอบสัดส่วนชิ้นงานพ่นอบสีประจำสัปดาห์',
        revision: '02',
        details: 'ยกเลิกการใช้งานเนื่องจากยุวบรวมรวมขั้นตอนไปไว้ในเอกสารตรวจสอบความเบี่ยงเบนรายเดือน และลงบันทึกในแท็บเล็ตแทน',
        remark: 'เพื่อลดปริมาณการบันทึกกระดาษและลดความซ้ำซ้อนตามระเบียบ QMS อัพเดทใหม่'
      }
    ],
    hasHardCopy: true,
    hardCopyQty: 1,
    hasSoftFile: false,
    softFileLocation: '',
    relatedDocs: {
      qm: false,
      qp: true,
      wi: false,
      sd: false,
      format: true,
      controlPlan: false,
      pfmea: false,
      other: false
    },
    distributions: [],
    requestedBy: {
      userId: 'user_4',
      name: 'นรินทร์ พรักพร้อม',
      signUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="150" height="40"><text x="10" y="25" font-family="Georgia" font-size="18" font-style="italic" fill="blue">Narin.P</text></svg>',
      date: '2026-05-24'
    },
    checkedBy: {
      userId: 'user_4',
      name: 'เคนจิ ซาโต้ (QMR)',
      signUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="40"><text x="10" y="25" font-family="Georgia" font-size="20" font-style="italic" fill="red">K.Sato</text></svg>',
      date: '2026-05-24',
      comment: 'อนุมัติให้ส่งเรื่องดำเนินการยกเลิก เพื่อผลทางการปรับปรุงระบบลดกระดาษ'
    },
    dccChecklist: {
      checked: false,
      hasApprovedDoc: '',
      isNoCorrect: '',
      isRevisionCorrect: ''
    },
    qmrApproval: {
      status: ''
    },
    printCount: 0,
    version: 3
  }
];

export const INITIAL_AUDITS: AuditTrail[] = [
  {
    id: 'audit_001',
    timestamp: '2026-05-10T08:30:00Z',
    userId: 'user_1',
    username: 'somchai.s',
    role: 'User',
    action: 'Create DAR Draft',
    details: 'สร้างคำขอจัดทำเอกสารใหม่สำหรับเครื่องอบปั๊ม รหัส WI-PD2-099',
    ipAddress: '192.168.12.35'
  },
  {
    id: 'audit_002',
    timestamp: '2026-05-10T10:15:00Z',
    userId: 'user_1',
    username: 'somchai.s',
    role: 'User',
    action: 'Submit DAR Approval',
    details: 'ส่งเอกสาร DAR-2026-0001 เข้าระบบเพื่อให้แผนกตรวจสอบเเละอนุมัติ',
    ipAddress: '192.168.12.35'
  },
  {
    id: 'audit_003',
    timestamp: '2026-05-11T14:22:00Z',
    userId: 'user_2',
    username: 'jane.s',
    role: 'Approver',
    action: 'Approve Department Step',
    details: 'หัวหน้าแผนกตรวจสอบและอนุมัติความถูกต้องของ รหัส WI-PD2-099 ผ่านเข้าระบบ DCC',
    ipAddress: '192.168.12.18'
  },
  {
    id: 'audit_004',
    timestamp: '2026-05-12T09:05:00Z',
    userId: 'user_3',
    username: 'sumalee.dcc',
    role: 'DCC',
    action: 'Verify DCC Checklist',
    details: 'DCC ดึงข้อมูลตรวจสอบเอกสารแนบ หมายเลข และฉบับปรับปรุง พบว่าผ่านเกณฑ์',
    ipAddress: '192.168.10.42'
  },
  {
    id: 'audit_005',
    timestamp: '2026-05-15T11:40:00Z',
    userId: 'user_4',
    username: 'sato.qmr',
    role: 'QMR',
    action: 'Final Approval QMR',
    details: 'จัดการอนุมัติเอกสารและลงลายมือซื้ออิเล็กทรอนิกส์ใน DAR-2026-0001 มีผลบังคับใช้แล้ว',
    ipAddress: '192.168.10.3'
  }
];

export const INITIAL_PRINTS: PrintLog[] = [
  {
    id: 'print_001',
    darId: 'dar_001',
    darNo: 'DAR-2026-0001',
    printedBy: 'สุมาลี ดีซีซี (DCC)',
    printedByRole: 'DCC',
    timestamp: '2026-05-18T03:30:12Z',
    reason: 'แจกจ่ายเอกสารฉบับควบคุมสำหรับตู้ทำงานหน้าไลน์ PD2'
  },
  {
    id: 'print_002',
    darId: 'dar_001',
    darNo: 'DAR-2026-0001',
    printedBy: 'สุมาลี ดีซีซี (DCC)',
    printedByRole: 'DCC',
    timestamp: '2026-05-18T03:32:04Z',
    reason: 'แจกจ่ายให้กับฝ่ายวิศวกรโรงงานและคลังแม่พิมพ์คู่มือทดสอบ'
  }
];
