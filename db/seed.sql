-- Seed script to load all employees of SUMINO AAPICO (Thailand) Co., Ltd.
-- Includes default password policy (temp passwords matching emp_no for first-login setup)
-- Updated to match the 38-employee corporate directory and corporate emails.

-- Clear old seed inputs to prevent conflicts
TRUNCATE TABLE employees CASCADE;

INSERT INTO employees (id, emp_no, name_eng, name_th, department, division, position, role, email, password, is_first_login, status) VALUES
('adminsuminoaapico', 'adminsuminoaapico', 'DCC Administrator', 'ผู้ดูแลระบบ DCC', 'QMS', 'QMS', 'Administrator', 'Admin', 'admin@suminoaapico.com', 'adminP@59w0rd', FALSE, 'Active'),
('sat0608', 'SAT0608', 'Mr.Liu Dong', 'นายลิว ดอง', 'Management', 'Management', 'Managing Director', 'QMR', 'liutom66@suminoaapico.com', 'SAT0608', TRUE, 'Active'),
('sat0492', 'SAT0492', 'Mr.Takanori Nakazawa', 'นายทากะโนริ นากาซาวะ', 'Management', 'Management', 'Plant Manager', 'QMR', 'nakazawa.t@suminoaapico.com', 'SAT0492', TRUE, 'Active'),
('sat0615', 'SAT0492', 'Mr.Yoshiyuki konishi', 'นายโยชิยูคิ โคนิชิ', 'Management', 'QMR', 'Plant Manager', 'QMR', 'konishi.y@suminoaapico.com', 'SAT0492', FALSE, 'Active'),
('sat0214', 'SAT0214', 'Miss Benjawan Tidchat', 'นางสาวเบ็ญจวรรณ ทิดชาติ', 'HR', 'HR', 'Assistant Manager', 'Approver', 'benjawan.t@suminoaapico.com', 'SAT0214', TRUE, 'Active'),
('sat0011', 'SAT0011', 'Miss Thitaporn Jareonwonsg', 'นางสาวฐิตาภรณ์ เจริญวงศ์', 'PC&L', 'PC&L', 'Assistant Manager', 'Approver', 'thitaporn.j@suminoaapico.com', 'SAT0011', TRUE, 'Active'),
('sat0247', 'SAT0247', 'Mr.Thanawuth Phuathaveephong', 'นายธนวุฒิ พัวทวีพงศ์', 'Sales / Purchasing', 'Sales / Purchasing', 'Assistant Manager', 'Approver', 'thanawuth.p@suminoaapico.com', 'SAT0247', TRUE, 'Active'),
('sat0085', 'SAT0085', 'Mr.Ekkaphop Phetsuriya', 'นายเอกภพ เพ็ชรสุริยา', 'Production', 'Production', 'Assistant Manager', 'Approver', 'ekkaphop.p@suminoaapico.com', 'SAT0085', TRUE, 'Active'),
('sat0312', 'SAT0312', 'Miss Kitsana Aorak', 'นางสาวกฤษณา โอรักษ์', 'Accounting/Finance', 'Accounting/Finance', 'Senior Officer', 'Approver', 'kitsana.a@suminoaapico.com', 'SAT0312', TRUE, 'Active'),
('sat0403', 'SAT0403', 'Miss Sasiwimol Chuchoeddok', 'นางสาวศศิวิมล ชูเชิดดอก', 'Accounting/Finance', 'Accounting/Finance', 'Officer', 'User', 'sasiwimol.c@suminoaapico.com', 'SAT0403', TRUE, 'Active'),
('sat0505', 'SAT0505', 'Miss Lalana Kulawong', 'นางสาวลลนา กุลวงศ์', 'Accounting/Finance', 'Accounting/Finance', 'Officer', 'User', 'lalana.k@suminoaapico.com', 'SAT0505', TRUE, 'Active'),
('sat0009', 'SAT0009', 'Miss Duangrat Thanachaiwongnart', 'นางสาวดวงรัตน์ ธนชัยวงศ์นาถ', 'HR', 'HR', 'Senior Officer', 'User', 'duangrat.t@suminoaapico.com', 'SAT0009', TRUE, 'Active'),
('sat0406', 'SAT0406', 'Miss Jariya Phiwphan', 'นางสาวจริยา ผิวพรรณ', 'HR', 'HR', 'Officer (General Affairs/HR)', 'User', 'jariya.p@suminoaapico.com', 'SAT0406', TRUE, 'Active'),
('sat0417', 'SAT0417', 'Mr.Kitthana Khoommoll', 'นายกิตติ์ธนา คำมูล', 'HR', 'HR/GA', 'IT Officer/HR/GA', 'Admin', 'admin.it@suminoaapico.com', 'SAT0417', FALSE, 'Active'),
('sat0451', 'SAT0451', 'Mr.Watcharapon Seesun', 'นายวัชรพล สีสัน', 'HR', 'HR', 'Interpreter Officer', 'User', 'sat_interpreter@suminoaapico.com', 'SAT0451', TRUE, 'Active'),
('sat0458', 'SAT0458', 'Miss Thanaporn Kaewhan', 'นางสาวธนาภรณ์ แก้วหาญ', 'HR', 'HR', 'Safety Officer', 'User', 'thanaporn.k@suminoaapico.com', 'SAT0458', TRUE, 'Active'),
('sat0079', 'SAT0079', 'PC&L Staff (SAT0079)', 'เจ้าหน้าที่ PC&L (SAT0079)', 'PC&L', 'PC&L', 'Staff', 'User', 'pclcenter@hotmail.com', 'SAT0079', TRUE, 'Active'),
('sat0288', 'SAT0288', 'Miss Piyarat Banloosook', 'นางสาวปิยะรัตน์ บรรลุสุข', 'PC&L', 'PC&L', 'Sub Leader', 'User', 'pcl3.sat@suminoaapico.com', 'SAT0288', TRUE, 'Active'),
('sat0502', 'SAT0502', 'Miss Theeraphorn Kertoe', 'นางสาวธีราพร เกิดโท้', 'PC&L', 'PC&L', 'Senior Officer', 'User', 'satpcl@suminoaapico.com', 'SAT0502', TRUE, 'Active'),
('sat0394', 'SAT0394', 'Mr.Sopa Arijit', 'นายโสภา อาริจิตร์', 'PC&L', 'PC&L', 'Assistant Manager', 'Approver', 'satpcl@suminoaapico.com', 'SAT0394', TRUE, 'Active'),
('sat0448', 'SAT0448', 'Miss Parichud Soikudrua', 'นางสาวปาริฉัตร สร้อยกุดเรือ', 'PC&L', 'PC&L', 'Staff', 'User', 'pcl2.sat@suminoaapico.com', 'SAT0448', TRUE, 'Active'),
('sat0015', 'SAT0015', 'Miss Montha Yawichai', 'นางสาวมณทา ยาวิชัย', 'Production', 'Production', 'Staff', 'User', 'sat_production@suminoaapico.com', 'SAT0015', TRUE, 'Active'),
('sat0047', 'SAT0047', 'Miss Nattawan Srithonganan', 'นางสาวนัฐวรรณ ศรีทองอนันต์', 'Production', 'Production', 'Leader', 'Approver', 'nattawan.suminoaapico@gmail.com', 'SAT0047', TRUE, 'Active'),
('sat0106', 'SAT0106', 'Mr.Supachai Kumngam', 'นายศุภชัย คำงาม', 'Production', 'Factory Maintenance', 'Leader (Factory Maintenance)', 'Approver', 'supachai.suminoaapico@gmail.com', 'SAT0106', TRUE, 'Active'),
('sat0163', 'SAT0163', 'Miss Naruemon Uthaiwat', 'นางสาวนฤมล อุทัยวัฒน์', 'Production', 'Production', 'Staff', 'User', 'spring.suminoaapico@hotmail.com', 'SAT0163', TRUE, 'Active'),
('sat0164', 'SAT0164', 'Miss Wassana Feemusarm', 'นางสาววาสนา ฝีมือสาร', 'Production', 'Production', 'Senior Officer', 'Approver', 'wassana.f@suminoaapico.com', 'SAT0164', TRUE, 'Active'),
('sat0513', 'SAT0513', 'Miss.Phornkamol Chumchan', 'นางสาวพรกมล ชุมจันทร์', 'Production', 'Production', 'Staff', 'User', 'sat_production@suminoaapico.com', 'SAT0513', TRUE, 'Active'),
('sat0260', 'SAT0260', 'Miss Chualadda Mongkholgeat', 'นางสาวช่อลัดดา มงคลเกตุ', 'Production', 'Production', 'Staff', 'User', 'chualadda_M@hotmail.com', 'SAT0260', TRUE, 'Active'),
('sat0413', 'SAT0413', 'Miss Pornpimol Thompat', 'นางสาวพรพิมล ถมปัทม์', 'Production', 'Production', 'Staff', 'User', 'sat_production@suminoaapico.com', 'SAT0413', TRUE, 'Active'),
('sat0016', 'SAT0016', 'Mr.Akekarin Suthammaruk', 'นายเอกรินทร์ สุธรรมรักษ์', 'QA/QC', 'QA/QC', 'Supervisor', 'Approver', 'akkerin.s@suminoaapico.com', 'SAT0016', TRUE, 'Active'),
('sat0107', 'SAT0107', 'Miss Jirawan Inthong', 'นางสาวจิราวรรณ อินทอง', 'QA/QC', 'QA/QC', 'Leader', 'Approver', 'jirawan.i@suminoaapico.com', 'SAT0107', TRUE, 'Active'),
('sat0217', 'SAT0217', 'QC center', 'ศูนย์ควบคุมคุณภาพ (QC center)', 'QA/QC', 'QA/QC', 'Sub Leader', 'User', 'sat_qaqc@suminoaapico.com', 'SAT0217', TRUE, 'Active'),
('sat0257', 'SAT0257', 'Miss Rungtiwa Rossoda', 'นางสาวรุ่งทิวา รสโสดา', 'QA/QC', 'QA/QC', 'Staff', 'User', 'qaqc-sat@outlook.com', 'SAT0257', TRUE, 'Active'),
('sat0418', 'SAT0418', 'Mr.Suthiwat Thongmaen', 'นายสุทิวัส ทองแม้น', 'QA/QC', 'QA/QC', 'Staff', 'User', 'calibation@suminoaapico.com', 'SAT0418', TRUE, 'Active'),
('sat0325', 'SAT0325', 'Miss Yenrudee Buaphorn', 'นางสาวเย็นฤดี บัวพร', 'QMS', 'QMS', 'Officer (DCC)', 'DCC', 'yenrude.b@suminoaapico.com', 'SAT0325', FALSE, 'Active'),
('sat0416', 'SAT0416', 'Miss Pornpun Chopchoen', 'นางสาวพรพรรณ ชอบชื่น', 'Sales / Purchasing', 'Sales / Purchasing', 'Officer', 'User', 'satsales@suminoaapico.com', 'SAT0416', TRUE, 'Active'),
('sat0433', 'SAT0433', 'Miss Thananya Sindee', 'นางสาวธนัญญา สินดี', 'Sales / Purchasing', 'Sales / Purchasing', 'Officer', 'User', 'satpur@suminoaapico.com', 'SAT0433', TRUE, 'Active'),
('sat0490', 'SAT0490', 'Mr.Ronnakorn Chantaranetsakul', 'นายรณกร จันทรเนตรสกุล', 'Sales / Purchasing', 'PE', 'Engineer', 'User', 'pe@suminoaapico.com', 'SAT0490', TRUE, 'Active'),
('sat0618', 'SAT0618', 'Jeerapong Chaitem', 'จีรพงษ์ ชัยเต็ม', 'Production', 'Production', 'Engineer', 'User', 'sat_production2@suminoaapico.com', 'SAT0618', TRUE, 'Active');
