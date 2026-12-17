import { User, DARForm, AuditTrail, PrintLog } from '../types/dar';

export const MOCK_USERS: User[] = [
  {
    id: 'adminsuminoaapico',
    username: 'adminsuminoaapico',
    name: 'ผู้ดูแลระบบ DCC',
    nameEng: 'DCC Administrator',
    nameTh: 'ผู้ดูแลระบบ DCC',
    email: 'admin@sumino-aapico.com',
    role: 'Admin',
    department: 'Quality Management (QMS)',
    division: 'QMS',
    position: 'Administrator',
    signatureUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="40"><text x="10" y="25" font-family="Georgia" font-size="16" font-style="italic" fill="darkblue">DCC_Admin</text></svg>'
  },
  {
    id: 'sat0396',
    username: 'SAT0396',
    name: 'นางสาววิระยา ทรัพย์วิลัย',
    nameEng: 'Miss Wiraya Sabwilai',
    nameTh: 'นางสาววิระยา ทรัพย์วิลัย',
    email: 'wiraya.s@sumino-aapico.com',
    role: 'DCC',
    department: 'QA/QC',
    division: 'QMS',
    position: 'Senior Officer',
    signatureUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="40"><text x="10" y="25" font-family="Georgia" font-size="16" font-style="italic" fill="purple">Wiraya.S</text></svg>'
  },
  {
    id: 'sat0325',
    username: 'SAT0325',
    name: 'นางสาวเย็นฤดี บัวพร',
    nameEng: 'Miss Yenrudee Buaphorn',
    nameTh: 'นางสาวเย็นฤดี บัวพร',
    email: 'yenrudee.b@sumino-aapico.com',
    role: 'DCC',
    department: 'QA/QC',
    division: 'QMS',
    position: 'Officer (DCC)',
    signatureUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="40"><text x="10" y="25" font-family="Georgia" font-size="16" font-style="italic" fill="violet">Yenrudee.B</text></svg>'
  },
  {
    id: 'sat0615',
    username: 'SAT0615',
    name: 'นายโยชิยูคิ โคนิชิ',
    nameEng: 'Mr.Yoshiyuki Konishi',
    nameTh: 'นายโยชิยูคิ โคนิชิ',
    email: 'konishi.y@sumino-aapico.com',
    role: 'QMR',
    department: 'Management',
    division: 'QMR',
    position: 'Plant Manager',
    signatureUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="40"><text x="10" y="25" font-family="Georgia" font-size="16" font-style="italic" fill="red">Y.Konishi</text></svg>'
  },
  {
    id: 'sat0009',
    username: 'SAT0009',
    name: 'นางสาวดวงรัตน์ ธนชัยวงศ์นาถ',
    nameEng: 'Miss Duangrat Thanachaiwongnart',
    nameTh: 'นางสาวดวงรัตน์ ธนชัยวงศ์นาถ',
    email: 'duangrat.t@sumino-aapico.com',
    role: 'User',
    department: 'Administration',
    division: 'HR/GA',
    position: 'Senior Officer'
  },
  {
    id: 'sat0011',
    username: 'SAT0011',
    name: 'นางสาวฐิตาภรณ์ เจริญวงศ์',
    nameEng: 'Miss Thitaporn Jareonwong',
    nameTh: 'นางสาวฐิตาภรณ์ เจริญวงศ์',
    email: 'thitaporn.j@sumino-aapico.com',
    role: 'Approver',
    department: 'PC&L',
    division: 'PC&L',
    position: 'Assistant Manager'
  },
  {
    id: 'sat0012',
    username: 'SAT0012',
    name: 'นายอัฐพล สดกลาง',
    nameEng: 'Mr.Attapol Sodklang',
    nameTh: 'นายอัฐพล สดกลาง',
    email: 'attapol.s@sumino-aapico.com',
    role: 'Approver',
    department: 'Production',
    division: 'Press',
    position: 'Leader Kaizen'
  },
  {
    id: 'sat0015',
    username: 'SAT0015',
    name: 'นางสาวมณทา ยาวิชัย',
    nameEng: 'Miss Montha Yawichai',
    nameTh: 'นางสาวมณทา ยาวิชัย',
    email: 'montha.y@sumino-aapico.com',
    role: 'User',
    department: 'Production',
    division: 'Production Office',
    position: 'Staff'
  },
  {
    id: 'sat0016',
    username: 'SAT0016',
    name: 'นายเอกรินทร์ สุธรรมรักษ์',
    nameEng: 'Mr.Akekarin Suthammaruk',
    nameTh: 'นายเอกรินทร์ สุธรรมรักษ์',
    email: 'akekarin.s@sumino-aapico.com',
    role: 'Approver',
    department: 'QA/QC',
    division: 'QA',
    position: 'Supervisor'
  },
  {
    id: 'sat0020',
    username: 'SAT0020',
    name: 'นายสมาน บูชาธรรม',
    nameEng: 'Mr.Samarn Buchatham',
    nameTh: 'นายสมาน บูชาธรรม',
    email: 'samarn.b@sumino-aapico.com',
    role: 'Approver',
    department: 'Production',
    division: 'Die Maintenance',
    position: 'Leader'
  },
  {
    id: 'sat0047',
    username: 'SAT0047',
    name: 'นางสาวนัฐวรรณ ศรีทองอนันต์',
    nameEng: 'Miss Nattawan Srithonganan',
    nameTh: 'นางสาวนัฐวรรณ ศรีทองอนันต์',
    email: 'nattawan.s@sumino-aapico.com',
    role: 'Approver',
    department: 'Production',
    division: 'Assembly',
    position: 'Leader'
  },
  {
    id: 'sat0053',
    username: 'SAT0053',
    name: 'นางสาวกชพร บุญทับ',
    nameEng: 'Miss Kotchaphon Buntab',
    nameTh: 'นางสาวกชพร บุญทับ',
    email: 'kotchaphon.b@sumino-aapico.com',
    role: 'User',
    department: 'Production',
    division: 'Spring',
    position: 'Sub Leader'
  },
  {
    id: 'sat0054',
    username: 'SAT0054',
    name: 'นางสาวน้ำตาล กุลไธสง',
    nameEng: 'Miss Namtal Konthaisong',
    nameTh: 'นางสาวน้ำตาล กุลไธสง',
    email: 'namtal.k@sumino-aapico.com',
    role: 'Approver',
    department: 'Production',
    division: 'Spring',
    position: 'Leader'
  },
  {
    id: 'sat0060',
    username: 'SAT0060',
    name: 'นายจำเนียร วงษ์ชัยเพ็ง',
    nameEng: 'Mr.Chamnian Wongchaipheng',
    nameTh: 'นายจำเนียร วงษ์ชัยเพ็ง',
    email: 'chamnian.w@sumino-aapico.com',
    role: 'User',
    department: 'Production',
    division: 'Press',
    position: 'Sub Leader'
  },
  {
    id: 'sat0085',
    username: 'SAT0085',
    name: 'นายเอกภพ เพ็ชรสุริยา',
    nameEng: 'Mr.Ekkaphop Phetsuriya',
    nameTh: 'นายเอกภพ เพ็ชรสุริยา',
    email: 'ekkaphop.p@sumino-aapico.com',
    role: 'Approver',
    department: 'Production',
    division: 'Production Office',
    position: 'Assistant Manager'
  },
  {
    id: 'sat0087',
    username: 'SAT0087',
    name: 'นายพัฒนา มองเพ็ชร',
    nameEng: 'Mr.Pattana Mongphet',
    nameTh: 'นายพัฒนา มองเพ็ชร',
    email: 'pattana.m@sumino-aapico.com',
    role: 'Approver',
    department: 'Production',
    division: 'Press',
    position: 'Leader'
  },
  {
    id: 'sat0106',
    username: 'SAT0106',
    name: 'นายศุภชัย คำงาม',
    nameEng: 'Mr.Supachai Kumngam',
    nameTh: 'นายศุภชัย คำงาม',
    email: 'supachai.k@sumino-aapico.com',
    role: 'Approver',
    department: 'Production',
    division: 'Factory Maintenance',
    position: 'Leader'
  },
  {
    id: 'sat0107',
    username: 'SAT0107',
    name: 'นางสาวจิราวรรณ อินทอง',
    nameEng: 'Miss Jirawan Inthong',
    nameTh: 'นางสาวจิราวรรณ อินทอง',
    email: 'jirawan.i@sumino-aapico.com',
    role: 'Approver',
    department: 'QA/QC',
    division: 'QC',
    position: 'Supervisor'
  },
  {
    id: 'sat0114',
    username: 'SAT0114',
    name: 'นางสาวศิรินภา จันทเกตุ',
    nameEng: 'Miss Sirinapa Jantakate',
    nameTh: 'นางสาวศิรินภา จันทเกตุ',
    email: 'sirinapa.j@sumino-aapico.com',
    role: 'User',
    department: 'Production',
    division: 'Assembly',
    position: 'Sub Leader'
  },
  {
    id: 'sat0137',
    username: 'SAT0137',
    name: 'นายชนานันท์ สืบชาติ',
    nameEng: 'Mr.Chananan Suebchat',
    nameTh: 'นายชนานันท์ สืบชาติ',
    email: 'chananan.s@sumino-aapico.com',
    role: 'User',
    department: 'QA/QC',
    division: 'QC',
    position: 'Sub Leader'
  },
  {
    id: 'sat0145',
    username: 'SAT0145',
    name: 'นายเกียรติศักดิ์ สุวรรณมงคล',
    nameEng: 'Mr.Kiadtisak Suwanmongkhon',
    nameTh: 'นายเกียรติศักดิ์ สุวรรณมงคล',
    email: 'kiadtisak.s@sumino-aapico.com',
    role: 'User',
    department: 'Production',
    division: 'Factory Maintenance',
    position: 'Staff'
  },
  {
    id: 'sat0153',
    username: 'SAT0153',
    name: 'นายประวิทย์ สาธรรมชัย',
    nameEng: 'Mr.Prawit Satamchai',
    nameTh: 'นายประวิทย์ สาธรรมชัย',
    email: 'prawit.s@sumino-aapico.com',
    role: 'User',
    department: 'Production',
    division: 'Spring',
    position: 'Technician'
  },
  {
    id: 'sat0163',
    username: 'SAT0163',
    name: 'นางสาวนฤมล อุทัยวัฒน์',
    nameEng: 'Miss Naruemon Uthaiwat',
    nameTh: 'นางสาวนฤมล อุทัยวัฒน์',
    email: 'naruemon.u@sumino-aapico.com',
    role: 'User',
    department: 'Production',
    division: 'Production Office',
    position: 'Staff'
  },
  {
    id: 'sat0164',
    username: 'SAT0164',
    name: 'นางสาววาสนา ฝีมือสาร',
    nameEng: 'Miss Wassana Feemusarm',
    nameTh: 'นางสาววาสนา ฝีมือสาร',
    email: 'wassana.f@sumino-aapico.com',
    role: 'Approver',
    department: 'Production',
    division: 'Production Office',
    position: 'Supervisor'
  },
  {
    id: 'sat0204',
    username: 'SAT0204',
    name: 'นายสำรวย อินทร์กลาง',
    nameEng: 'Mr.Samruay Inklang',
    nameTh: 'นายสำรวย อินทร์กลาง',
    email: 'samruay.i@sumino-aapico.com',
    role: 'User',
    department: 'Production',
    division: 'Press',
    position: 'Sub Leader'
  },
  {
    id: 'sat0214',
    username: 'SAT0214',
    name: 'นางสาวเบ็ญจวรรณ ทิดชาติ',
    nameEng: 'Miss Benjawan Tidchat',
    nameTh: 'นางสาวเบ็ญจวรรณ ทิดชาติ',
    email: 'benjawan.t@sumino-aapico.com',
    role: 'Approver',
    department: 'Administration',
    division: 'HR/GA',
    position: 'Assistant Manager'
  },
  {
    id: 'sat0247',
    username: 'SAT0247',
    name: 'นายธนวุฒิ พัวทวีพงศ์',
    nameEng: 'Mr.Thanawuth Phuathaveephong',
    nameTh: 'นายธนวุฒิ พัวทวีพงศ์',
    email: 'thanawuth.p@sumino-aapico.com',
    role: 'Approver',
    department: 'Sales / Purchasing / PE',
    division: 'Sales / Purchasing / PE',
    position: 'Assistant Manager'
  },
  {
    id: 'sat0257',
    username: 'SAT0257',
    name: 'นางสาวรุ่งทิวา รสโสดา',
    nameEng: 'Miss Rungtiwa Rossoda',
    nameTh: 'นางสาวรุ่งทิวา รสโสดา',
    email: 'rungtiwa.r@sumino-aapico.com',
    role: 'User',
    department: 'QA/QC',
    division: 'QA',
    position: 'Staff'
  },
  {
    id: 'sat0260',
    username: 'SAT0260',
    name: 'นางสาวช่อลัดดา มงคลเกตุ',
    nameEng: 'Miss Chualadda Mongkholgeat',
    nameTh: 'นางสาวช่อลัดดา มงคลเกตุ',
    email: 'chualadda.m@sumino-aapico.com',
    role: 'User',
    department: 'Production',
    division: 'Production Office',
    position: 'Staff'
  },
  {
    id: 'sat0270',
    username: 'SAT0270',
    name: 'นายปิยะพงษ์ บุดดาซุย',
    nameEng: 'Mr.Piyaphong Butdasui',
    nameTh: 'นายปิยะพงษ์ บุดดาซุย',
    email: 'piyaphong.b@sumino-aapico.com',
    role: 'User',
    department: 'Production',
    division: 'Die Maintenance',
    position: 'Sub Leader'
  },
  {
    id: 'sat0284',
    username: 'SAT0284',
    name: 'นายอิสระพงศ์ วังสันต์',
    nameEng: 'Mr.Isarapong Wangsan',
    nameTh: 'นายอิสระพงศ์ วังสันต์',
    email: 'isarapong.w@sumino-aapico.com',
    role: 'User',
    department: 'PC&L',
    division: 'PC&L',
    position: 'Sub Leader'
  },
  {
    id: 'sat0288',
    username: 'SAT0288',
    name: 'นางสาววรินทร์ลดา สืบสอน',
    nameEng: 'Miss Warinlada Suebsorn',
    nameTh: 'นางสาววรินทร์ลดา สืบสอน',
    email: 'warinlada.s@sumino-aapico.com',
    role: 'User',
    department: 'PC&L',
    division: 'PC&L',
    position: 'Sub Leader'
  },
  {
    id: 'sat0290',
    username: 'SAT0290',
    name: 'นายจรัญ ทิดชาติ',
    nameEng: 'Mr.Charan Thitchat',
    nameTh: 'นายจรัญ ทิดชาติ',
    email: 'charan.t@sumino-aapico.com',
    role: 'User',
    department: 'Production',
    division: 'Die Maintenance',
    position: 'Sub Leader'
  },
  {
    id: 'sat0312',
    username: 'SAT0312',
    name: 'นางสาวกฤษณา โอรักษ์',
    nameEng: 'Miss Kitsana Aorak',
    nameTh: 'นางสาวกฤษณา โอรักษ์',
    email: 'kitsana.a@sumino-aapico.com',
    role: 'Approver',
    department: 'Accounting',
    division: 'Accounting/Finance',
    position: 'Supervisor'
  },
  {
    id: 'sat0324',
    username: 'SAT0324',
    name: 'นางสาวกรรณภรรท สิงห์คำ',
    nameEng: 'Miss Kannaphat Singkham',
    nameTh: 'นางสาวกรรณภรรท สิงห์คำ',
    email: 'kannaphat.s@sumino-aapico.com',
    role: 'User',
    department: 'QA/QC',
    division: 'QA',
    position: 'Staff'
  },
  {
    id: 'sat0337',
    username: 'SAT0337',
    name: 'นายประสิทธิ์ งามตรง',
    nameEng: 'Mr.Prasit Ngamtrong',
    nameTh: 'นายประสิทธิ์ งามตรง',
    email: 'prasit.n@sumino-aapico.com',
    role: 'User',
    department: 'Production',
    division: 'Precision Processing',
    position: 'Sub Leader'
  },
  {
    id: 'sat0390',
    username: 'SAT0390',
    name: 'นายสันติภาพ โคตรแสง',
    nameEng: 'Mr.Santipap Kotsang',
    nameTh: 'นายสันติภาพ โคตรแสง',
    email: 'santipap.k@sumino-aapico.com',
    role: 'User',
    department: 'Production',
    division: 'Factory Maintenance',
    position: 'Staff'
  },
  {
    id: 'sat0394',
    username: 'SAT0394',
    name: 'นายโสภา อาริจิตร์',
    nameEng: 'Mr.Sopa Arijit',
    nameTh: 'นายโสภา อาริจิตร์',
    email: 'sopa.a@sumino-aapico.com',
    role: 'User',
    department: 'PC&L',
    division: 'PC&L',
    position: 'Senior Satff'
  },
  {
    id: 'sat0403',
    username: 'SAT0403',
    name: 'นางสาวศศิวิมล ชูเชิดดอก',
    nameEng: 'Miss Sasiwimol Chuchoeddok',
    nameTh: 'นางสาวศศิวิมล ชูเชิดดอก',
    email: 'sasiwimol.c@sumino-aapico.com',
    role: 'User',
    department: 'Accounting',
    division: 'Accounting/Finance',
    position: 'Senior Officer'
  },
  {
    id: 'sat0413',
    username: 'SAT0413',
    name: 'นางสาวพรพิมล ถมปัทม์',
    nameEng: 'Miss Pornpimol Thompat',
    nameTh: 'นางสาวพรพิมล ถมปัทม์',
    email: 'pornpimol.t@sumino-aapico.com',
    role: 'User',
    department: 'Production',
    division: 'Production Office',
    position: 'Staff'
  },
  {
    id: 'sat0416',
    username: 'SAT0416',
    name: 'นางสาวพรพรรณ ชอบชื่น',
    nameEng: 'Miss Pornpun Chopchoen',
    nameTh: 'นางสาวพรพรรณ ชอบชื่น',
    email: 'pornpun.c@sumino-aapico.com',
    role: 'User',
    department: 'Sales / Purchasing',
    division: 'Sales / Purchasing',
    position: 'Officer'
  },
  {
    id: 'sat0417',
    username: 'SAT0417',
    name: 'นายกิตติ์ธนา คำมูล',
    nameEng: 'Mr.Kitthana Khoommoll',
    nameTh: 'นายกิตติ์ธนา คำมูล',
    email: 'kitthana.k@sumino-aapico.com',
    role: 'User',
    department: 'Administration',
    division: 'HR/GA',
    position: 'IT Officer'
  },
  {
    id: 'sat0418',
    username: 'SAT0418',
    name: 'นายสุทิวัส ทองแม้น',
    nameEng: 'Mr.Suthiwat Thongmaen',
    nameTh: 'นายสุทิวัส ทองแม้น',
    email: 'suthiwat.t@sumino-aapico.com',
    role: 'User',
    department: 'QA/QC',
    division: 'QA',
    position: 'Staff (CMM,Calibration)'
  },
  {
    id: 'sat0433',
    username: 'SAT0433',
    name: 'นางสาวธนัญญา สินดี',
    nameEng: 'Miss Thananya Sindee',
    nameTh: 'นางสาวธนัญญา สินดี',
    email: 'thananya.s@sumino-aapico.com',
    role: 'User',
    department: 'Sales / Purchasing',
    division: 'Sales / Purchasing',
    position: 'Officer'
  },
  {
    id: 'sat0435',
    username: 'SAT0435',
    name: 'นางสาวขนิษฐา ฮวบลิ้ม',
    nameEng: 'Miss Kanittha Huablim',
    nameTh: 'นางสาวขนิษฐา ฮวบลิ้ม',
    email: 'kanittha.h@sumino-aapico.com',
    role: 'User',
    department: 'QA/QC',
    division: 'QC',
    position: 'Staff'
  },
  {
    id: 'sat0448',
    username: 'SAT0448',
    name: 'นางสาวปาริฉัตร สร้อยกุดเรือ',
    nameEng: 'Miss Parichud Soikudrua',
    nameTh: 'นางสาวปาริฉัตร สร้อยกุดเรือ',
    email: 'parichud.s@sumino-aapico.com',
    role: 'User',
    department: 'PC&L',
    division: 'PC&L',
    position: 'Senior Satff'
  },
  {
    id: 'sat0458',
    username: 'SAT0458',
    name: 'นางสาวธนาภรณ์ แก้วหาญ',
    nameEng: 'Miss Thanaporn Kaewhan',
    nameTh: 'นางสาวธนาภรณ์ แก้วหาญ',
    email: 'thanaporn.k@sumino-aapico.com',
    role: 'User',
    department: 'Administration',
    division: 'HR/GA',
    position: 'Safety Officer'
  },
  {
    id: 'sat0490',
    username: 'SAT0490',
    name: 'นายรณกร จันทรเนตรสกุล',
    nameEng: 'Mr.Ronnakorn Chantaranetsakul',
    nameTh: 'นายรณกร จันทรเนตรสกุล',
    email: 'ronnakorn.c@sumino-aapico.com',
    role: 'User',
    department: 'Production Engineering',
    division: 'Production Engineering',
    position: 'Engineer'
  },
  {
    id: 'sat0505',
    username: 'SAT0505',
    name: 'นางสาวลลนา กุลวงศ์',
    nameEng: 'Miss Lalana Kulawong',
    nameTh: 'นางสาวลลนา กุลวงศ์',
    email: 'lalana.k@sumino-aapico.com',
    role: 'User',
    department: 'Accounting',
    division: 'Accounting/Finance',
    position: 'Officer'
  },
  {
    id: 'sat0513',
    username: 'SAT0513',
    name: 'นางสาวพรกมล กลางสุวรรณ',
    nameEng: 'Miss Phornkamol Kangsuwan',
    nameTh: 'นางสาวพรกมล กลางสุวรรณ',
    email: 'phornkamol.k@sumino-aapico.com',
    role: 'User',
    department: 'Production',
    division: 'Production Office',
    position: 'Staff'
  },
  {
    id: 'sat0562',
    username: 'SAT0562',
    name: 'นายศิรวัชน์ ไกรเพชร',
    nameEng: 'Mr.Sirawach kraipetch',
    nameTh: 'นายศิรวัชน์ ไกรเพชร',
    email: 'sirawach.k@sumino-aapico.com',
    role: 'User',
    department: 'Production',
    division: 'Die Maintenance',
    position: 'Staff'
  },
  {
    id: 'sat0566',
    username: 'SAT0566',
    name: 'นายประยูร สุทธเขต',
    nameEng: 'Mr.Paryoon Suttakhet',
    nameTh: 'นายประยูร สุทธเขต',
    email: 'paryoon.s@sumino-aapico.com',
    role: 'User',
    department: 'PC&L',
    division: 'PC&L',
    position: 'Staff'
  },
  {
    id: 'sat0595',
    username: 'SAT0595',
    name: 'นางสาวธีราพร เกิดโท้',
    nameEng: 'Miss Theeraphorn Kertoe',
    nameTh: 'นางสาวธีราพร เกิดโท้',
    email: 'theeraphorn.k@sumino-aapico.com',
    role: 'User',
    department: 'PC&L',
    division: 'PC&L',
    position: 'Staff'
  },
  {
    id: 'sat0608',
    username: 'SAT0608',
    name: 'นายลิว ดอง',
    nameEng: 'Mr.Liu Dong',
    nameTh: 'นายลิว ดอง',
    email: 'liu.d@sumino-aapico.com',
    role: 'Approver',
    department: 'Management',
    division: 'Management',
    position: 'Managing Director'
  },
  {
    id: 'sat0618',
    username: 'SAT0618',
    name: 'นายจีรพงษ์ ชัยเต็ม',
    nameEng: 'Mr.Jeerapong Chaitem',
    nameTh: 'นายจีรพงษ์ ชัยเต็ม',
    email: 'jeerapong.c@sumino-aapico.com',
    role: 'User',
    department: 'Production',
    division: 'Production Office',
    position: 'Engineer Assembly'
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
