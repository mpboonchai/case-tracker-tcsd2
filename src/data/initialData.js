export const INITIAL_USERS = [
  {
    id: 'usr-masteradmin',
    username: 'masteradmin',
    password: 'Tcsd@2026',
    name: 'ร.ต.อ.บุญชัย ถิรภัทรไพบูลย์',
    rank: 'รอง สว.กก.2 บก.ปอท.',
    role: 'leader',
    badge: 'TCSD2-MASTER',
    avatar: '👮‍♂️'
  },
  {
    id: 'usr-admin',
    username: 'admin',
    password: 'team@2026',
    name: 'ทีมงาน',
    rank: 'เจ้าหน้าที่สืบสวน กก.2 บก.ปอท.',
    role: 'investigator',
    badge: 'TCSD2-TEAM',
    avatar: '🕵️‍♂️'
  }
];

export const INITIAL_CASES = [
  {
    id: 'case-2026-001',
    title: 'สืบสวนเครือข่ายแก๊งคอลเซ็นเตอร์ อ้างเป็นเจ้าหน้าที่ตำรวจ CIB',
    details: 'ตรวจสอบเส้นทางการเงินบัญชีม้าแถว 1-3 ตรวจสอบเบอร์โทร VoIP และขอ Log IP Address จากผู้ให้บริการเครือข่าย',
    createdAt: '2026-11-10',
    docNumber: 'ตช 0026.3/1429',
    deadline: '2026-11-18',
    status: 'in_progress',
    targetAgency: 'ธนาคารกสิกรไทย, AIS, TrueMove H',
    assignedTo: 'usr-2',
    assignedToName: 'ร.ต.อ. สมชาย ไซเบอร์ปราบ',
    priority: 'urgent_most',
    check1_requested: true,
    check2_received: true,
    check3_verified: false,
    notes: 'ได้รับรายการเดินบัญชีแล้ว อยู่ระหว่างวิเคราะห์เส้นทางเงินต่อแถว 2',
    history: [
      {
        id: 'hist-1',
        timestamp: '2026-11-10 09:30',
        userId: 'usr-1',
        userName: 'พ.ต.อ. กิตติพงษ์',
        action: 'มอบหมายคดี',
        details: 'เปิดสำนวนและมอบหมายให้ ร.ต.อ. สมชาย ไซเบอร์ปราบ ดำเนินการสืบสวนเร่งด่วน'
      },
      {
        id: 'hist-2',
        timestamp: '2026-11-11 11:15',
        userId: 'usr-2',
        userName: 'ร.ต.อ. สมชาย',
        action: 'ติ๊กเครื่องหมาย: 1.ขอข้อมูลแล้ว',
        details: 'ส่งหนังสือเลขที่ ตช 0026.3/1429 ไปยังธนาคารกสิกรไทยและค่ายมือถือ'
      },
      {
        id: 'hist-3',
        timestamp: '2026-11-14 14:00',
        userId: 'usr-2',
        userName: 'ร.ต.อ. สมชาย',
        action: 'ติ๊กเครื่องหมาย: 2.ได้รับแล้ว',
        details: 'ได้รับเอกสารสเตตเมนต์จากธนาคารกสิกรไทยเรียบร้อยแล้ว'
      }
    ]
  },
  {
    id: 'case-2026-002',
    title: 'คดีหลอกลงทุนคริปโตเคอร์เรนซี แพลตฟอร์มปลอม (Pig Butchering Scam)',
    details: 'ขอข้อมูลรายการธุรกรรม Blockchain Transaction จากผู้ให้บริการศูนย์ซื้อขายสินทรัพย์ดิจิทัล (Exchange) และตรวจสอบกระเป๋าปลายทาง',
    createdAt: '2026-11-08',
    docNumber: 'ตช 0026.3/1398',
    deadline: '2026-11-16',
    status: 'waiting_agency',
    targetAgency: 'Bitkub, Binance, ปปง.',
    assignedTo: 'usr-3',
    assignedToName: 'ร.ต.ท. ธนกร ตรวจไอที',
    priority: 'urgent',
    check1_requested: true,
    check2_received: false,
    check3_verified: false,
    notes: 'ส่งหนังสือขอข้อมูลไปยัง Exchange แล้ว กำลังติดตามผลตอบกลับภายใน 7 วันทำการ',
    history: [
      {
        id: 'hist-4',
        timestamp: '2026-11-08 14:20',
        userId: 'usr-1',
        userName: 'พ.ต.อ. กิตติพงษ์',
        action: 'มอบหมายคดี',
        details: 'มอบหมายคดีให้ ร.ต.ท. ธนกร'
      },
      {
        id: 'hist-5',
        timestamp: '2026-11-09 10:00',
        userId: 'usr-3',
        userName: 'ร.ต.ท. ธนกร',
        action: 'ติ๊กเครื่องหมาย: 1.ขอข้อมูลแล้ว',
        details: 'ออกหนังสือ ตช 0026.3/1398 ส่ง Bitkub และ ปปง.'
      }
    ]
  },
  {
    id: 'case-2026-003',
    title: 'สืบสวนขบวนการแฮกเกอร์เจาะระบบเว็บไซต์หน่วยงานรัฐและนำข้อมูลไปขาย',
    details: 'ตรวจสอบบันทึก Server Access Log, Cloudflare Log และขอข้อมูล IP จากผู้ให้บริการคลาวด์ต่างประเทศ',
    createdAt: '2026-11-05',
    docNumber: 'ตช 0026.2/0984',
    deadline: '2026-11-14',
    status: 'overdue',
    targetAgency: 'Cloudflare Inc., DigitalOcean, สกมช.',
    assignedTo: 'usr-4',
    assignedToName: 'ร.ต.อ.หญิง อัญชลี รหัสลับ',
    priority: 'urgent_most',
    check1_requested: true,
    check2_received: false,
    check3_verified: false,
    notes: 'เลยกำหนดส่ง 1 วัน เนื่องจากรอผลตอบกลับหนังสือประสานงานต่างประเทศ MLAT',
    history: [
      {
        id: 'hist-6',
        timestamp: '2026-11-05 16:00',
        userId: 'usr-4',
        userName: 'ร.ต.อ.หญิง อัญชลี',
        action: 'ติ๊กเครื่องหมาย: 1.ขอข้อมูลแล้ว',
        details: 'ส่งหนังสือประสานงานขอความร่วมมือเร่งด่วน'
      }
    ]
  },
  {
    id: 'case-2026-004',
    title: 'คดีเว็บพนันออนไลน์รายใหญ่ ฟอกเงินผ่านร้านทองและบัญชีนิติบุคคล',
    details: 'ตรวจสอบเส้นทางการเงินกว่า 50 บัญชี และบัญชีม้านิติบุคคล ขอข้อมูลกรมพัฒนาธุรกิจการค้า และกล้องวงจรปิดหน้าร้านทอง',
    createdAt: '2026-10-28',
    docNumber: 'ตช 0026.3/1250',
    deadline: '2026-11-12',
    status: 'completed',
    targetAgency: 'ธนาคารไทยพาณิชย์, กรมพัฒนาธุรกิจการค้า (DBD), ปปง.',
    assignedTo: 'usr-2',
    assignedToName: 'ร.ต.อ. สมชาย ไซเบอร์ปราบ',
    priority: 'normal',
    check1_requested: true,
    check2_received: true,
    check3_verified: true,
    notes: 'ตรวจสอบข้อมูลครบถ้วน จัดทำผังเส้นทางการเงินและออกหมายจับผู้ต้องหา 7 รายเสร็จสิ้น',
    history: [
      {
        id: 'hist-7',
        timestamp: '2026-10-28 10:00',
        userId: 'usr-2',
        userName: 'ร.ต.อ. สมชาย',
        action: 'ติ๊กเครื่องหมาย: 1.ขอข้อมูลแล้ว',
        details: 'ออกหนังสือขอข้อมูล 5 ธนาคาร'
      },
      {
        id: 'hist-8',
        timestamp: '2026-11-07 15:30',
        userId: 'usr-2',
        userName: 'ร.ต.อ. สมชาย',
        action: 'ติ๊กเครื่องหมาย: 2.ได้รับแล้ว',
        details: 'ได้รับเอกสารการเงินและภาพวงจรปิดครบถ้วน'
      },
      {
        id: 'hist-9',
        timestamp: '2026-11-11 17:00',
        userId: 'usr-2',
        userName: 'ร.ต.อ. สมชาย',
        action: 'ติ๊กเครื่องหมาย: 3.ตรวจสอบข้อมูลแล้ว',
        details: 'วิเคราะห์โครงข่ายเสร็จสิ้น ส่งสำนวนขอหมายจับ'
      }
    ]
  },
  {
    id: 'case-2026-005',
    title: 'ตรวจพิสูจน์พยานหลักฐานดิจิทัล โทรศัพท์มือถือผู้ต้องหาคดี Romance Scam',
    details: 'สกัดข้อมูลดิจิทัล (Forensic Extraction) วิเคราะห์ประวัติการแชท แอปพลิเคชันส่งข้อความ และรูปถ่ายพิกัด GPS',
    createdAt: '2026-11-12',
    docNumber: 'ตช 0026.4/0551',
    deadline: '2026-11-25',
    status: 'in_progress',
    targetAgency: 'กลุ่มงานตรวจพิสูจน์พยานหลักฐานดิจิทัล บก.ปอท.',
    assignedTo: 'usr-3',
    assignedToName: 'ร.ต.ท. ธนกร ตรวจไอที',
    priority: 'normal',
    check1_requested: true,
    check2_received: false,
    check3_verified: false,
    notes: 'ส่งเครื่องตรวจพิสูจน์แล้ว รอผลรายงานนิติวิทยาศาสตร์ดิจิทัล',
    history: [
      {
        id: 'hist-10',
        timestamp: '2026-11-12 11:00',
        userId: 'usr-3',
        userName: 'ร.ต.ท. ธนกร',
        action: 'สร้างงานและติ๊ก 1.ขอข้อมูลแล้ว',
        details: 'ส่งบันทึกของกลางตรวจพิสูจน์หลักฐาน'
      }
    ]
  }
];

export const AGENCY_PRESETS = [
  'ธนาคารกสิกรไทย (KBANK)',
  'ธนาคารไทยพาณิชย์ (SCB)',
  'ธนาคารกรุงไทย (KTB)',
  'ธนาคารกรุงเทพ (BBL)',
  'ธนาคารกรุงศรีอยุธยา (BAY)',
  'ธนาคารทหารไทยธนชาต (TTB)',
  'AIS (บมจ.แอดวานซ์ อินโฟร์ เซอร์วิส)',
  'TrueMove H / DTAC',
  'NT (บมจ.โทรคมนาคมแห่งชาติ)',
  'Meta Platforms (Facebook / Instagram)',
  'TikTok / ByteDance',
  'LINE Company (Thailand)',
  'Telegram Messenger Inc.',
  'Bitkub Online Co., Ltd.',
  'Binance / ผู้ให้บริการสินทรัพย์ดิจิทัล',
  'สำนักงาน ปปง. (AMLO)',
  'กรมพัฒนาธุรกิจการค้า (DBD)',
  'สกมช. (NCSA)'
];

// Verbatim Dropdown Constants from TCSD2 Reference System
export const RANK_OPTIONS = [
  'พล.ต.ต.', 'พ.ต.อ.', 'พ.ต.ท.', 'พ.ต.ต.',
  'ร.ต.อ.', 'ร.ต.ท.', 'ร.ต.ต.',
  'ด.ต.', 'จ.ส.ต.', 'ส.ต.อ.', 'ส.ต.ท.', 'ส.ต.ต.',
  'ว่าที่ พ.ต.ต.', 'ว่าที่ ร.ต.อ.', 'ว่าที่ ร.ต.ท.', 'ว่าที่ ร.ต.ต.'
];

export const POSITION_OPTIONS = [
  'ผบก.', 'รอง ผบก.', 'ผกก.', 'รอง ผกก.', 'สว.', 'รอง สว.', 'ผบ.หมู่'
];

export const DIVISION_OPTIONS = ['ชป.1', 'ชป.2', 'ชป.3', 'ธุรการ'];

export const PERSONNEL_STATUS_OPTIONS = ['ปฏิบัติหน้าที่', 'ช่วยราชการ', 'ลาศึกษาต่อ'];

export const TASK_CATEGORIES = [
  'งานสืบสวน',
  'งานสอบสวน',
  'งานธุรการ',
  'งานป้องกันปราบปราม',
  'งานอื่นๆ'
];

export const WARRANT_OWNER_OPTIONS = ['หมายจับภายใน', 'หมายจับภายนอก'];

export const WARRANT_STATUS_OPTIONS = [
  'ผู้ต้องสงสัย (ยังไม่มีหมายจับ)',
  'หลบหนี',
  'อยู่ระหว่างสืบสวนถิ่นที่อยู่',
  'จับกุมแล้ว',
  'ถอนหมายจับ'
];

export const CASE_OPERATION_STATUSES = [
  'กำลังสืบสวน',
  'จับกุมแล้ว',
  'ขยายผลเพิ่ม',
  'เสร็จสิ้น'
];

export const INITIAL_OPERATIONS = [
  {
    id: 'op-hybrid-001',
    caseName: 'Hybrid',
    caseCode: 'TCSD2-69-001',
    status: 'ขยายผลเพิ่ม',
    details: 'สืบสวนจับกุมเครือข่ายหลอกลวงออนไลน์และบัญชีม้าในขบวนการ Hybrid Scam',
    additionalNotes: 'อยู่ระหว่างขยายผลเส้นทางการเงินและผู้สั่งการเพิ่มเติม',
    leadOfficerId: 'per-1560300297622',
    startDate: '2026-02-15',
    driveFolderUrl: '',
    relatedLinks: ''
  }
];

export const THAI_PROVINCES = [
  'กรุงเทพมหานคร', 'กระบี่', 'กาญจนบุรี', 'กาฬสินธุ์', 'กำแพงเพชร', 'ขอนแก่น',
  'จันทบุรี', 'ฉะเชิงเทรา', 'ชลบุรี', 'ชัยนาท', 'ชัยภูมิ', 'ชุมพร', 'เชียงราย',
  'เชียงใหม่', 'ตรัง', 'ตราด', 'ตาก', 'นครนายก', 'นครปฐม', 'นครพนม', 'นครราชสีมา',
  'นครศรีธรรมราช', 'นครสวรรค์', 'นนทบุรี', 'นราธิวาส', 'น่าน', 'บึงกาฬ', 'บุรีรัมย์',
  'ปทุมธานี', 'ประจวบคีรีขันธ์', 'ปราจีนบุรี', 'ปัตตานี', 'พระนครศรีอยุธยา', 'พะเยา',
  'พังงา', 'พัทลุง', 'พิจิตร', 'พิษณุโลก', 'เพชรบุรี', 'เพชรบูรณ์', 'แพร่', 'ภูเก็ต',
  'มหาสารคาม', 'มุกดาหาร', 'แม่ฮ่องสอน', 'ยโสธร', 'ยะลา', 'ร้อยเอ็ด', 'ระนอง',
  'ระยอง', 'ราชบุรี', 'ลพบุรี', 'ลำปาง', 'ลำพูน', 'เลย', 'ศรีสะเกษ', 'สกลนคร',
  'สงขลา', 'สตูล', 'สมุทรปราการ', 'สมุทรสงคราม', 'สมุทรสาคร', 'สระแก้ว', 'สระบุรี',
  'สิงห์บุรี', 'สุโขทัย', 'สุพรรณบุรี', 'สุราษฎร์ธานี', 'สุรินทร์', 'หนองคาย',
  'หนองบัวลำภู', 'อ่างทอง', 'อำนาจเจริญ', 'อุดรธานี', 'อุตรดิตถ์', 'อุทัยธานี', 'อุบลราชธานี'
];

export const DEFAULT_GOOGLE_CONFIG = {
  spreadsheetId: '12Pt5GGF-Fc2lbeIIvFgtXDNNIZPUn1ypSsAKm4pEpqs',
  driveFolderId: '1hR3GUnEhZa8PtxqofJkyDuIZb9FhylvC',
  gasWebhookUrl: 'https://script.google.com/macros/s/AKfycbzhxQA5FIRRbzsmjIcWH56qNEEOFHYAUwi5MqGG7yEZFm7z35uVAu4KCiYRuzeBWO9OrQ/exec',
  taskFilesFolderId: '',
  warrantFilesFolderId: ''
};

export const INITIAL_PERSONNEL = [
  {
    id: 'usr-1',
    prefix: 'พ.ต.อ.',
    firstName: 'กิตติพงษ์',
    lastName: 'สืบอินเตอร์',
    gender: 'ชาย',
    rankEn: 'Pol.Col.',
    firstNameEn: 'Kittipong',
    lastNameEn: 'Suebinter',
    position: 'ผกก.',
    positionDetail: 'ผกก.กลุ่มงานสืบสวนฯ บก.ปอท.',
    unit: 'บก.ปอท.',
    division: 'ชป.1',
    phone: '081-234-5601',
    dob: '1978-05-14',
    nationalId: '',
    shirtSize: 'L',
    bloodType: 'O',
    bank: 'ธนาคารกรุงไทย',
    bankAccount: '',
    qrCodeUrl: '',
    photoUrl: '',
    status: 'ปฏิบัติหน้าที่',
    badge: 'CIB-TCSD-01',
    avatar: '👮‍♂️'
  },
  {
    id: 'usr-2',
    prefix: 'ร.ต.อ.',
    firstName: 'สมชาย',
    lastName: 'ไซเบอร์ปราบ',
    gender: 'ชาย',
    rankEn: 'Pol.Capt.',
    firstNameEn: 'Somchai',
    lastNameEn: 'Cyberprab',
    position: 'รอง สว.',
    positionDetail: 'รอง สว.(สอบสวน) กก.1 บก.ปอท.',
    unit: 'กก.1 บก.ปอท.',
    division: 'ชป.1',
    phone: '089-876-5402',
    dob: '1990-08-22',
    nationalId: '',
    shirtSize: 'M',
    bloodType: 'A',
    bank: 'ธนาคารกสิกรไทย',
    bankAccount: '',
    qrCodeUrl: '',
    photoUrl: '',
    status: 'ปฏิบัติหน้าที่',
    badge: 'TCSD-102',
    avatar: '🕵️‍♂️'
  },
  {
    id: 'usr-3',
    prefix: 'ร.ต.ท.',
    firstName: 'ธนกร',
    lastName: 'ตรวจไอที',
    gender: 'ชาย',
    rankEn: 'Pol.Lt.',
    firstNameEn: 'Thanakorn',
    lastNameEn: 'TruadIT',
    position: 'รอง สว.',
    positionDetail: 'รอง สว.กก.2 บก.ปอท.',
    unit: 'กก.2 บก.ปอท.',
    division: 'ชป.2',
    phone: '086-555-1203',
    dob: '1993-02-11',
    nationalId: '',
    shirtSize: 'L',
    bloodType: 'B',
    bank: 'ธนาคารไทยพาณิชย์',
    bankAccount: '',
    qrCodeUrl: '',
    photoUrl: '',
    status: 'ปฏิบัติหน้าที่',
    badge: 'TCSD-105',
    avatar: '👨‍💻'
  },
  {
    id: 'usr-4',
    prefix: 'ร.ต.อ.',
    firstName: 'อัญชลี',
    lastName: 'รหัสลับ',
    gender: 'หญิง',
    rankEn: 'Pol.Capt.',
    firstNameEn: 'Anchalee',
    lastNameEn: 'Rahatlab',
    position: 'รอง สว.',
    positionDetail: 'รอง สว.กก.3 บก.ปอท.',
    unit: 'กก.3 บก.ปอท.',
    division: 'ชป.3',
    phone: '082-999-8804',
    dob: '1991-11-03',
    nationalId: '',
    shirtSize: 'S',
    bloodType: 'AB',
    bank: 'ธนาคารกรุงไทย',
    bankAccount: '',
    qrCodeUrl: '',
    photoUrl: '',
    status: 'ปฏิบัติหน้าที่',
    badge: 'TCSD-108',
    avatar: '👩‍💻'
  },
  {
    id: 'usr-5',
    prefix: 'ด.ต.',
    firstName: 'วีระพล',
    lastName: 'แกะรอย',
    gender: 'ชาย',
    rankEn: 'Pol.Snr.Sgt.Maj.',
    firstNameEn: 'Weeraphon',
    lastNameEn: 'Kaeroi',
    position: 'ผบ.หมู่',
    positionDetail: 'ผบ.หมู่ กก.2 บก.ปอท.',
    unit: 'กก.2 บก.ปอท.',
    division: 'ชป.2',
    phone: '084-112-3305',
    dob: '1986-04-19',
    nationalId: '',
    shirtSize: 'XL',
    bloodType: 'O',
    bank: 'ธนาคารกรุงไทย',
    bankAccount: '',
    qrCodeUrl: '',
    photoUrl: '',
    status: 'ปฏิบัติหน้าที่',
    badge: 'TCSD-211',
    avatar: '🚓'
  }
];

export const INITIAL_WARRANTS = [
  {
    id: 'war-2026-001',
    folderId: '',
    linkedCaseId: 'case-2026-001',
    court: 'ศาลอาญา',
    warrantNumber: '1493/2569',
    issueDate: '2026-09-15',
    charge: 'ร่วมกันฉ้อโกงประชาชน, ร่วมกันฉ้อโกงโดยแสดงตนเป็นคนอื่น, โดยทุจริตหรือโดยหลอกลวง นำเข้าสู่ระบบคอมพิวเตอร์ซึ่งข้อมูลคอมพิวเตอร์ที่บิดเบือนหรือปลอมฯ, สมคบฟอกเงิน และร่วมกันเป็นอั้งยี่',
    owner: 'หมายจับภายใน',
    gender: 'ชาย',
    prefix: 'นาย',
    firstName: 'สมหมาย',
    lastName: 'ตัวอย่างคดี',
    dob: '1988-03-12',
    age: 38,
    nationalId: '1100000000001',
    houseNo: '99/12',
    moo: '3',
    road: 'พหลโยธิน',
    subdistrict: 'จตุจักร',
    district: 'จตุจักร',
    province: 'กรุงเทพมหานคร',
    warrantFileUrl: '',
    personPhotoUrl: '',
    houseRegUrl: '',
    naraiRegUrl: '',
    relatedFiles: [],
    relatedLinks: [],
    status: 'หลบหนี',
    assignedTo: 'usr-2',
    arrestDate: '',
    arrestTime: '',
    arrestLocation: '',
    arrestSubdistrict: '',
    arrestDistrict: '',
    arrestProvince: '',
    recordDate: '',
    recordTime: '',
    recordLocation: '',
    recordSubdistrict: '',
    recordDistrict: '',
    recordProvince: '',
    forceMajeure: '',
    relativePrefix: '',
    relativeFirstName: '',
    relativeLastName: '',
    relativePhone: '',
    relativeRelation: '',
    handoverOfficer: '',
    handoverLocation: '',
    handoverAddress: '',
    notifierId: '',
    recorderId: '',
    arrestingOfficers: [],
    newsLink: ''
  },
  {
    id: 'war-2026-002',
    folderId: '',
    linkedCaseId: 'case-2026-002',
    court: 'ศาลอาญามีนบุรี',
    warrantNumber: '833/2569',
    issueDate: '2026-10-02',
    charge: 'ร่วมกันเข้าถึงโดยมิชอบซึ่งระบบคอมพิวเตอร์ที่มีมาตรการป้องกันการเข้าถึงโดยเฉพาะ, ร่วมกันลักทรัพย์ในเวลากลางคืน',
    owner: 'หมายจับภายนอก',
    gender: 'หญิง',
    prefix: 'นางสาว',
    firstName: 'วิไล',
    lastName: 'ทดสอบระบบ',
    dob: '1995-07-20',
    age: 31,
    nationalId: '1100000000002',
    houseNo: '45',
    moo: '7',
    road: 'รามอินทรา',
    subdistrict: 'ท่าแร้ง',
    district: 'บางเขน',
    province: 'กรุงเทพมหานคร',
    warrantFileUrl: '',
    personPhotoUrl: '',
    houseRegUrl: '',
    naraiRegUrl: '',
    relatedFiles: [],
    relatedLinks: [],
    status: 'หลบหนี',
    assignedTo: 'usr-3',
    arrestDate: '',
    arrestTime: '',
    arrestLocation: '',
    arrestSubdistrict: '',
    arrestDistrict: '',
    arrestProvince: '',
    recordDate: '',
    recordTime: '',
    recordLocation: '',
    recordSubdistrict: '',
    recordDistrict: '',
    recordProvince: '',
    forceMajeure: '',
    relativePrefix: '',
    relativeFirstName: '',
    relativeLastName: '',
    relativePhone: '',
    relativeRelation: '',
    handoverOfficer: '',
    handoverLocation: '',
    handoverAddress: '',
    notifierId: '',
    recorderId: '',
    arrestingOfficers: [],
    newsLink: ''
  },
  {
    id: 'war-2026-003',
    folderId: '',
    linkedCaseId: 'case-2026-004',
    court: 'ศาลอาญา',
    warrantNumber: '339/2569',
    issueDate: '2026-01-20',
    charge: 'ร่วมกันฉ้อโกงประชาชนโดยแสดงตนเป็นบุคคลอื่น, ร่วมกันเป็นอั้งยี่, นำเข้าสู่ระบบคอมพิวเตอร์ซึ่งข้อมูลคอมพิวเตอร์อันเป็นเท็จฯ และสมคบฟอกเงิน',
    owner: 'หมายจับภายใน',
    gender: 'ชาย',
    prefix: 'นาย',
    firstName: 'จรัญ',
    lastName: 'ตัวอย่างผลจับ',
    dob: '1988-06-15',
    age: 38,
    nationalId: '1410100000000',
    houseNo: '202/3',
    moo: '3',
    road: 'ซ.บ้านช้าง',
    subdistrict: 'หมากแข้ง',
    district: 'เมืองอุดรธานี',
    province: 'อุดรธานี',
    warrantFileUrl: '',
    personPhotoUrl: '',
    houseRegUrl: '',
    naraiRegUrl: '',
    relatedFiles: [],
    relatedLinks: [],
    status: 'จับกุมแล้ว',
    assignedTo: 'usr-2',
    arrestDate: '2026-11-11',
    arrestTime: '14:30',
    arrestLocation: 'จุดตรวจบุคคลและพาหนะสะพานมิตรภาพไทย-ลาว แห่งที่ 1',
    arrestSubdistrict: 'มีชัย',
    arrestDistrict: 'เมืองหนองคาย',
    arrestProvince: 'หนองคาย',
    recordDate: '2026-11-11',
    recordTime: '16:00',
    recordLocation: 'ที่ทำการ กก.2 บก.ปอท.',
    recordSubdistrict: 'ตลาดบางเขน',
    recordDistrict: 'หลักสี่',
    recordProvince: 'กรุงเทพมหานคร',
    forceMajeure: 'ไม่มี',
    relativePrefix: 'นาง',
    relativeFirstName: 'สมศรี',
    relativeLastName: 'ตัวอย่างผลจับ',
    relativePhone: '081-000-0000',
    relativeRelation: 'มารดา',
    handoverOfficer: 'ร.ต.อ. สมชาย ไซเบอร์ปราบ',
    handoverLocation: 'พนักงานสอบสวน กก.2 บก.ปอท.',
    handoverAddress: 'เลขที่ 1106 ถ.พหลโยธิน แขวงจอมพล เขตจตุจักร กรุงเทพมหานคร',
    notifierId: 'usr-2',
    recorderId: 'usr-5',
    arrestingOfficers: ['usr-2', 'usr-5'],
    newsLink: ''
  }
];
