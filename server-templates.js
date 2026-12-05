import fs from 'fs';
import path from 'path';
import PizZip from 'pizzip';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const TEMPLATE_DIR = path.join(__dirname, 'template file', 'defult template');
const CLASSIC_TEMPLATE_DIR = path.join(__dirname, 'template file', 'classic template');

const TEMPLATE_FILES = {
  arrest_record: 'บันทึกการจับกุม_Template.docx',
  sec22: 'ม.22 วรรคสอง_Template.docx',
  sec23: 'ม.23_Template.docx',
  consent: 'บันทึกยืนยันความเป็นเจ้าของและยินยอม_Template.docx',
  ppt: 'รายงานการจับกุม_Template.pptx',
};

const THAI_MONTHS_FULL = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
];

const THAI_MONTHS_SHORT = [
  'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
  'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
];

function formatThaiDate(dateStr, short = false) {
  if (!dateStr) return '';
  const s = String(dateStr).trim();
  const slashMatch = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  let d;
  if (slashMatch) {
    const rawYear = Number(slashMatch[3]);
    const ceYear = rawYear >= 2400 ? rawYear - 543 : rawYear;
    d = new Date(ceYear, Number(slashMatch[2]) - 1, Number(slashMatch[1]));
  } else {
    const isoMatch = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (isoMatch) {
      const rawYear = Number(isoMatch[1]);
      const ceYear = rawYear >= 2400 ? rawYear - 543 : rawYear;
      d = new Date(ceYear, Number(isoMatch[2]) - 1, Number(isoMatch[3]));
    } else {
      d = new Date(s);
    }
  }
  if (!d || isNaN(d.getTime())) return dateStr;
  const day = d.getDate();
  const month = short ? THAI_MONTHS_SHORT[d.getMonth()] : THAI_MONTHS_FULL[d.getMonth()];
  const year = d.getFullYear() >= 2400 ? d.getFullYear() : d.getFullYear() + 543;
  return `${day} ${month} ${year}`;
}

function escapeXml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function formatThaiArea(sub, dist, prov, includeSubdistrictPrefix = true) {
  const cleanSub = String(sub || '').replace(/^(ต\.\/แขวง|ตำบล|ต\.|แขวง)\s*/g, '').trim();
  const cleanDist = String(dist || '').replace(/^(อ\.\/เขต|อำเภอ|อ\.|เขต)\s*/g, '').trim();
  const cleanProv = String(prov || '').replace(/^(จ\.|จังหวัด)\s*/g, '').trim();
  const isBkk = /กรุงเทพ|กทม/i.test(cleanProv);
  const parts = [];
  if (cleanSub) {
    parts.push(includeSubdistrictPrefix ? `${isBkk ? 'แขวง' : 'ต.'}${cleanSub}` : cleanSub);
  }
  if (cleanDist) {
    parts.push(includeSubdistrictPrefix ? `${isBkk ? 'เขต' : 'อ.'}${cleanDist}` : cleanDist);
  }
  if (cleanProv) {
    parts.push(isBkk ? 'กรุงเทพมหานคร' : `จ.${cleanProv}`);
  }
  return parts.join(' ').trim();
}

function buildAddress(w, includeSubdistrictPrefix = true) {
  const parts = [];
  if (w.houseNo) parts.push(w.houseNo);
  if (w.moo) parts.push(`หมู่ ${w.moo}`);
  if (w.road) parts.push(`ถ.${w.road}`);
  const area = formatThaiArea(w.subdistrict, w.district, w.province, includeSubdistrictPrefix);
  if (area) parts.push(area);
  return parts.join(' ').trim();
}

function buildLocationWithArea(loc, sub, dist, prov) {
  const parts = [loc];
  const area = formatThaiArea(sub, dist, prov, true);
  if (area) parts.push(area);
  return parts.filter(Boolean).join(' ').trim();
}

export function findGroupArrestees(warrant, allWarrants = []) {
  if (!warrant) return [];
  if (!Array.isArray(allWarrants) || allWarrants.length === 0) return [warrant];
  const targetDate = String(warrant.arrestDate || '').trim();
  const targetLoc = String(warrant.arrestLocation || '').trim();
  const targetTime = String(warrant.arrestTime || '').trim();
  if (!targetDate || !targetLoc) return [warrant];

  const matched = allWarrants.filter((w) => {
    if (!w || w.id === warrant.id) return false;
    if (w.status !== 'จับกุมแล้ว') return false;
    if (String(w.arrestDate || '').trim() !== targetDate) return false;
    if (String(w.arrestLocation || '').trim() !== targetLoc) return false;
    if (targetTime && String(w.arrestTime || '').trim() && String(w.arrestTime || '').trim() !== targetTime) {
      return false;
    }
    return true;
  });
  return [warrant, ...matched];
}

/**
 * Build placeholder key-value map matching all {{...}} tokens in the 4 Office templates.
 */
export function buildPlaceholderMap(warrant, personnel = [], allWarrants = []) {
  const group = findGroupArrestees(warrant, allWarrants);
  const isMulti = group.length > 1;
  const findPerson = (id) => personnel.find((p) => p.id === id) || null;
  const prefix = warrant.prefix || '';
  const firstName = warrant.firstName || '';
  const lastName = warrant.lastName || '';
  const fullName = `${prefix}${firstName} ${lastName}`.trim();
  const shortName = `${prefix}${firstName}ฯ`.trim();
  const shortNamesAll = group
    .map((g) => `${g.prefix || ''}${g.firstName || ''}ฯ`.trim())
    .filter(Boolean)
    .join(' ');

  const notifier = findPerson(warrant.notifierId) || {};
  const recorder = findPerson(warrant.recorderId) || {};
  const controller = findPerson(warrant.controllerId || warrant.notifierId) || notifier;

  const arrestLocFull = buildLocationWithArea(
    warrant.arrestLocation,
    warrant.arrestSubdistrict,
    warrant.arrestDistrict,
    warrant.arrestProvince
  );
  const recordLocFull = buildLocationWithArea(
    warrant.recordLocation,
    warrant.recordSubdistrict,
    warrant.recordDistrict,
    warrant.recordProvince
  );

  const relativeFull = `${warrant.relativePrefix || ''}${warrant.relativeFirstName || ''} ${warrant.relativeLastName || ''}`.trim();

  // Arresting officers 1..10
  const officerIds = Array.isArray(warrant.arrestingOfficers) ? warrant.arrestingOfficers : [];
  const officerObjects = officerIds.map((id) => findPerson(id)).filter(Boolean);
  const officerFullListStr = officerObjects
    .map((p) => `${p.prefix || p.rank || ''}${p.firstName || ''} ${p.lastName || ''} ${p.positionDetail || p.position || ''}`.trim())
    .filter(Boolean)
    .join(', ');

  const searchLocFull = (warrant.searchLocation || '').trim() || arrestLocFull;

  const multiArrestBlock = isMulti
    ? '\n' +
      group
        .map((g, idx) => {
          const gFull = `${g.prefix || ''}${g.firstName || ''} ${g.lastName || ''}`.trim();
          return `${idx + 1}. ${gFull}  อายุ ${g.age || '-'} ปี เลขประจำตัวประชาชน ${g.nationalId || '-'} ที่อยู่ ${buildAddress(g) || '-'} ผู้ต้องหาตามหมายจับของ ${g.court || '-'} ที่ ${g.warrantNumber || '-'} ลงวันที่ ${formatThaiDate(g.issueDate, true)}`;
        })
        .join('\n')
    : `${fullName}  อายุ ${warrant.age ? String(warrant.age) : ''} ปี เลขประจำตัวประชาชน ${warrant.nationalId || ''} ที่อยู่ ${buildAddress(warrant)}`;

  const multiWarrantLine = isMulti
    ? ''
    : `ผู้ต้องหาตามหมายจับของ  ${warrant.court || ''} ที่ ${warrant.warrantNumber || ''} ลงวันที่ ${formatThaiDate(warrant.issueDate, true)}`;

  const multiSuspectReportBlock = isMulti
    ? group
        .map((g, idx) => {
          const gFull = `${g.prefix || ''}${g.firstName || ''} ${g.lastName || ''}`.trim();
          return `${idx + 1}. ${gFull} อายุ ${g.age || '-'} ปี เลขประจำตัวประชาชน ${g.nationalId || '-'} ตามหมายจับ${g.court || '-'} ที่ ${g.warrantNumber || '-'} ลงวันที่ ${formatThaiDate(g.issueDate, false)}`;
        })
        .join('\n')
    : `${fullName} อายุ ${warrant.age ? String(warrant.age) : ''} ปี เลขประจำตัวประชาชน ${warrant.nationalId || ''} ตามหมายจับ${warrant.court || ''} ที่ ${warrant.warrantNumber || ''} ลงวันที่ ${formatThaiDate(warrant.issueDate, false)}`;

  const map = {
    'เพศ': warrant.gender || '',
    'คำนำหน้าชื่อผู้ต้องหา': prefix,
    'ชื่อผู้ต้องหา': firstName,
    'นามสกุลผู้ต้องหา': lastName,
    'ชื่อเต็มผู้ต้องหา': fullName,
    'ชื่อย่อผู้ต้องหา': shortName,
    'รายชื่อผู้ต้องหาแบบย่อทั้งหมด': shortNamesAll || shortName,
    'รายชื่อผู้ต้องหาพบตัว': isMulti ? shortNamesAll : fullName,
    'รายละเอียดผู้ถูกจับกุมทั้งหมด': multiArrestBlock,
    'รายละเอียดหมายจับผู้ถูกจับกุม': multiWarrantLine,
    'ผู้ต้องหาในรายงาน': multiSuspectReportBlock,
    'อายุ': warrant.age ? String(warrant.age) : '',
    'เลขประจำตัวประชาชน': warrant.nationalId || '',
    'ที่อยู่ผู้ต้องหา': buildAddress(warrant),

    'ศาล': warrant.court || '',
    'เลขหมายจับ': warrant.warrantNumber || '',
    'วันที่ออกหมายจับ': formatThaiDate(warrant.issueDate, true),
    'วันที่ออกหมายจับแบบเต็ม': formatThaiDate(warrant.issueDate, false),
    'ข้อหา': warrant.charge || '',

    'วันที่จับกุม': formatThaiDate(warrant.arrestDate, false),
    'วันที่จับกุมแบบย่อ': formatThaiDate(warrant.arrestDate, true),
    'เวลาที่จับกุม': warrant.arrestTime || '',
    'สถานที่จับกุม': arrestLocFull,

    'วันที่บันทึก': formatThaiDate(warrant.recordDate || warrant.arrestDate, false),
    'วันที่บันทึกย่อ': formatThaiDate(warrant.recordDate || warrant.arrestDate, true),
    'เวลาที่บันทึก': warrant.recordTime || '',
    'เวลาบันทึก': warrant.recordTime || '',
    'สถานที่ทำการบันทึก': recordLocFull,
    'สถานที่บันทึก': (warrant.recordLocation || '').trim() || 'กก.2 บก.ปอท.',
    'สถานที่จัดทำบันทึกย่อ': (warrant.recordLocation || '').trim() || 'กก.2 บก.ปอท.',
    'จำนวนอุปกรณ์อิเล็กทรอนิกส์': String(parseElectronicDevices(warrant.electronicDevices).length || '-'),
    'เหตุสุดวิสัย': warrant.forceMajeure || '-',

    'ชื่อเต็มญาติ': relativeFull || '-',
    'เบอร์โทรศัพท์': warrant.relativePhone || '-',
    'ความเกี่ยวข้อง': warrant.relativeRelation || '-',

    'ผู้ที่นำตัวไปส่ง': warrant.handoverOfficer || '',
    'สถานที่นำไปส่ง': warrant.handoverLocation || 'กก.2 บก.ปอท.',
    'ที่อยู่สถานที่นำตัวไปส่ง': warrant.handoverAddress || '',

    // Search Warrant & Seizure fields (ข้อมูลเกี่ยวกับหมายค้นและการตรวจยึด)
    'ศาลหมายค้น': (warrant.searchWarrantCourt || '').trim() || '........................',
    'เลขหมายค้น': (warrant.searchWarrantNumber || '').trim() || '...............',
    'วันที่ออกหมายค้น': warrant.searchWarrantDate ? formatThaiDate(warrant.searchWarrantDate, false) : '........................',
    'วันที่ออกหมายค้นแบบย่อ': warrant.searchWarrantDate ? formatThaiDate(warrant.searchWarrantDate, true) : '........................',
    'สถานที่ตรวจค้น': searchLocFull,
    'จำนวนของกลาง': warrant.seizedEvidenceCount !== undefined && String(warrant.seizedEvidenceCount).trim() !== '' ? String(warrant.seizedEvidenceCount).trim() : '-',
    'จำนวนสิ่งของตรวจยึด': warrant.seizedInspectCount !== undefined && String(warrant.seizedInspectCount).trim() !== '' ? String(warrant.seizedInspectCount).trim() : '-',
    'จำนวนสิ่งของพิสูจน์ที่มา': warrant.seizedAmloCount !== undefined && String(warrant.seizedAmloCount).trim() !== '' ? String(warrant.seizedAmloCount).trim() : '-',
    'รวมสิ่งของตรวจยึดทั้งหมด': (() => {
      const nums = [warrant.seizedEvidenceCount, warrant.seizedInspectCount, warrant.seizedAmloCount]
        .map((v) => parseInt(String(v ?? '').trim(), 10))
        .filter((n) => !Number.isNaN(n) && n > 0);
      return nums.length > 0 ? String(nums.reduce((a, b) => a + b, 0)) : '-';
    })(),
    'เวลาเสร็จสิ้นการตรวจค้น': (warrant.searchEndTime || '').trim() || '............',
    'สิ่งของตรวจยึด': (warrant.seizedItemsSummary || '').trim() || '-',
    'คำให้การ': (warrant.pleaType || '').trim() || 'ปฏิเสธ',
    'รายชื่อชุดจับกุม': officerFullListStr || '-',
    'ชุดจับกุมหน่วยร่วม': (warrant.jointArrestUnit || '').trim(),

    // ผู้ควบคุมตัว (ใช้ในบันทึก ม.23 และ ม.22)
    'ยศผู้ควบคุม': controller.prefix || controller.rank || '',
    'ชื่อผู้ควบคุม': controller.firstName || '',
    'นามสกุลผู้ควบคุม': controller.lastName || '',
    'ตำแหน่งผู้ควบคุม': controller.positionDetail || controller.position || '',
    'เบอร์โทรศัพท์ผู้ควบคุม': controller.phone || '',

    // ผู้แจ้งการควบคุมตัว (ม.22)
    'ยศผู้แจ้ง': notifier.prefix || notifier.rank || '',
    'ชื่อผู้แจ้ง': notifier.firstName || '',
    'นามสกุลผู้แจ้ง': notifier.lastName || '',
    'ตำแหน่งผู้แจ้ง': notifier.positionDetail || notifier.position || '',
    'เบอร์โทรศัพท์ผู้แจ้ง': notifier.phone || '',

    // ผู้บันทึกการจับกุม
    'ยศผู้บันทึก': recorder.prefix || recorder.rank || '',
    'ชื่อผู้บันทึก': recorder.firstName || '',
    'นามสกุลผู้บันทึก': recorder.lastName || '',
    'ตำแหน่งผู้บันทึก': recorder.positionDetail || recorder.position || '',
    'เบอร์โทรศัพท์ผู้บันทึก': recorder.phone || '',

    // Image placeholders: replaced with markers first, then swapped for <w:drawing> / <p:pic>
    'ภาพถ่ายขณะจับกุม': warrant.photoArrest ? '__IMG_SLOT_photoArrest__' : '',
    'ภาพด้านหน้า': warrant.photoFront ? '__IMG_SLOT_photoFront__' : '',
    'ภาพด้านหลัง': warrant.photoBack ? '__IMG_SLOT_photoBack__' : '',
    'ภาพด้านซ้าย': warrant.photoLeft ? '__IMG_SLOT_photoLeft__' : '',
    'ภาพด้านขวา': warrant.photoRight ? '__IMG_SLOT_photoRight__' : '',
    'ภาพรายงาน_1': warrant.photoReport1 ? '__IMG_SLOT_photoReport1__' : '',
    'ภาพรายงาน_2': warrant.photoReport2 ? '__IMG_SLOT_photoReport2__' : '',
    'ภาพรายงาน_3': warrant.photoReport3 ? '__IMG_SLOT_photoReport3__' : '',
  };

  for (let i = 1; i <= 10; i++) {
    const p = findPerson(officerIds[i - 1]) || {};
    map[`ยศคนที่ ${i}`] = p.prefix || p.rank || '';
    map[`ชื่อคนที่ ${i}`] = p.firstName || '';
    map[`นามสกุลคนที่ ${i}`] = p.lastName || '';
    map[`ตำแหน่งคนที่ ${i}`] = p.positionDetail || p.position || '';
  }

  return map;
}

/**
 * Coalesce split {{...}} placeholders across <w:t> / <a:t> runs inside a single paragraph,
 * then replace all {{key}} tokens safely.
 */
function replacePlaceholdersInXml(xml, map, tagChar) {
  const pRegex = new RegExp(`<${tagChar}:p\\b[\\s\\S]*?<\\/${tagChar}:p>`, 'g');
  const tRegex = new RegExp(`(<${tagChar}:t(?:\\s[^>]*)?>)([\\s\\S]*?)(<\\/${tagChar}:t>)`, 'g');

  return xml.replace(pRegex, (paragraphXml) => {
    const matches = [...paragraphXml.matchAll(tRegex)];
    if (matches.length === 0) return paragraphXml;

    const combined = matches.map((m) => m[2]).join('');
    if (!combined.includes('{{')) return paragraphXml;

    // Coalesce split tokens by accumulating text across <t> nodes
    const texts = matches.map((m) => m[2]);
    for (let i = 0; i < texts.length; i++) {
      let openIdx = texts[i].lastIndexOf('{{');
      let closeIdx = openIdx !== -1 ? texts[i].indexOf('}}', openIdx) : -1;
      // Also handle single '{' split across boundary
      if (openIdx === -1 && texts[i].endsWith('{') && i + 1 < texts.length && texts[i + 1].startsWith('{')) {
        texts[i] += texts[i + 1][0];
        texts[i + 1] = texts[i + 1].slice(1);
        openIdx = texts[i].lastIndexOf('{{');
        closeIdx = -1;
      }
      if (openIdx !== -1 && closeIdx === -1) {
        let j = i + 1;
        while (j < texts.length) {
          const endPos = texts[j].indexOf('}}');
          if (endPos !== -1) {
            texts[i] += texts[j].slice(0, endPos + 2);
            texts[j] = texts[j].slice(endPos + 2);
            break;
          } else {
            texts[i] += texts[j];
            texts[j] = '';
            j++;
          }
        }
      }
    }

    // Replace {{key}} in each text node (converting \n into <w:br/> or <a:br/>)
    const replacedTexts = texts.map((txt) =>
      txt.replace(/\{\{([^}]*)\}\}/g, (_, rawKey) => {
        const key = rawKey.trim();
        if (!(key in map)) return '';
        const escaped = escapeXml(map[key]);
        if (!escaped.includes('\n')) return escaped;
        const brTag = tagChar === 'a' ? '<a:br/>' : '<w:br/>';
        return escaped.split('\n').join(`</${tagChar}:t>${brTag}<${tagChar}:t xml:space="preserve">`);
      })
    );

    // Rebuild paragraph XML
    let idx = 0;
    return paragraphXml.replace(tRegex, (_, openTag, _oldText, closeTag) => {
      const nextText = replacedTexts[idx++];
      return `${openTag}${nextText}${closeTag}`;
    });
  });
}

function parseElectronicDevices(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw.map((s) => String(s || '').trim()).filter(Boolean);
  }
  return String(raw)
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*\d+\s*[.)]\s*/, '').trim())
    .filter(Boolean);
}

/**
 * Expand the {{DEVICE_NO}}) / {{DEVICE_DESC}} row in บันทึกยืนยันความเป็นเจ้าของและยินยอม_Template.docx
 */
function expandConsentDeviceRows(xml, warrant) {
  const devices = parseElectronicDevices(warrant.electronicDevices);
  const rowsToRender = devices.length > 0 ? devices : ['-'];
  return xml.replace(/<w:tr\b[\s\S]*?<\/w:tr>/g, (trXml) => {
    const plain = trXml.replace(/<[^>]+>/g, '');
    if (!plain.includes('{{DEVICE_DESC}}') && !plain.includes('{{DEVICE_NO}}')) {
      return trXml;
    }
    return rowsToRender
      .map((desc, idx) =>
        trXml
          .replace(/\{\{DEVICE_NO\}\}/g, escapeXml(String(idx + 1)))
          .replace(/\{\{DEVICE_DESC\}\}/g, escapeXml(desc))
      )
      .join('');
  });
}

/**
 * Pure-JS image pixel dimension reader (PNG, JPEG, WebP) so we can lock height while keeping exact aspect ratio.
 */
function getImageDimensions(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 24) return null;
  try {
    // PNG: 89 50 4E 47 0D 0A 1A 0A
    if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
      const width = buf.readUInt32BE(16);
      const height = buf.readUInt32BE(20);
      if (width > 0 && height > 0) return { width, height };
    }
    // JPEG: FF D8
    if (buf[0] === 0xff && buf[1] === 0xd8) {
      let offset = 2;
      while (offset + 9 < buf.length) {
        if (buf[offset] !== 0xff) {
          offset++;
          continue;
        }
        const marker = buf[offset + 1];
        if (marker === 0xd9 || marker === 0xda) break;
        const len = buf.readUInt16BE(offset + 2);
        if (
          (marker >= 0xc0 && marker <= 0xc3) ||
          (marker >= 0xc5 && marker <= 0xc7) ||
          (marker >= 0xc9 && marker <= 0xcb) ||
          (marker >= 0xcd && marker <= 0xcf)
        ) {
          const height = buf.readUInt16BE(offset + 5);
          const width = buf.readUInt16BE(offset + 7);
          if (width > 0 && height > 0) return { width, height };
        }
        if (len < 2) break;
        offset += 2 + len;
      }
    }
    // WebP: RIFF....WEBP
    if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
      const chunk = buf.toString('ascii', 12, 16);
      if (chunk === 'VP8X' && buf.length >= 30) {
        const width = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
        const height = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
        if (width > 0 && height > 0) return { width, height };
      } else if (chunk === 'VP8 ' && buf.length >= 30) {
        const width = buf.readUInt16LE(26) & 0x3fff;
        const height = buf.readUInt16LE(28) & 0x3fff;
        if (width > 0 && height > 0) return { width, height };
      } else if (chunk === 'VP8L' && buf.length >= 25) {
        const bits = buf.readUInt32LE(21);
        const width = (bits & 0x3fff) + 1;
        const height = ((bits >> 14) & 0x3fff) + 1;
        if (width > 0 && height > 0) return { width, height };
      }
    }
  } catch {
    // fallback to default slot size
  }
  return null;
}

/**
 * Lock image height to exact template height (cy) while preserving original aspect ratio and capping width to maxCx.
 */
function computeLockedHeightSize(slot, docType, buffer) {
  let targetCy = slot.cy;
  let maxCx = slot.maxCx || slot.cx;
  if (docType === 'sec22') {
    if (slot.field === 'photoArrest') {
      targetCy = 4114800; // 11.43 cm (exact height from reference ม.22)
      maxCx = 5847347;    // 16.24 cm
    } else {
      targetCy = 3200400; // 8.89 cm (exact height from reference ม.22 4-grid)
      maxCx = 2700000;    // 7.50 cm
    }
  } else if (docType === 'arrest_record') {
    if (slot.field === 'photoArrest') {
      targetCy = 3420000; // 9.50 cm (exact height from reference บันทึกการจับกุม)
      maxCx = 5760000;    // 16.00 cm
    }
  } else if (docType === 'sec23') {
    targetCy = 2880000; // 8.00 cm
    maxCx = 4860000;    // 13.50 cm
  }

  const dims = getImageDimensions(buffer);
  if (!dims || !dims.width || !dims.height) {
    return { cx: slot.cx, cy: targetCy };
  }

  let cy = targetCy;
  let cx = Math.round(cy * (dims.width / dims.height));
  if (cx > maxCx) {
    cx = maxCx;
    cy = Math.round(cx * (dims.height / dims.width));
  }
  return { cx, cy };
}

const IMAGE_SLOTS = [
  { field: 'photoArrest', label: 'ภาพถ่ายขณะจับกุม', cx: 4860000, cy: 3420000, maxCx: 5760000 },
  { field: 'photoFront', label: 'ภาพผู้ต้องหา ด้านหน้า', cx: 2560320, cy: 3200400, maxCx: 2700000 },
  { field: 'photoLeft', label: 'ภาพผู้ต้องหา ด้านซ้าย', cx: 2560320, cy: 3200400, maxCx: 2700000 },
  { field: 'photoRight', label: 'ภาพผู้ต้องหา ด้านขวา', cx: 2560320, cy: 3200400, maxCx: 2700000 },
  { field: 'photoBack', label: 'ภาพผู้ต้องหา ด้านหลัง', cx: 2560320, cy: 3200400, maxCx: 2700000 },
];

async function resolveImageData(val) {
  if (typeof val !== 'string' || !val.trim()) return null;
  const m = val.match(/^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/i);
  if (m) {
    const ext = m[1].toLowerCase() === 'jpeg' ? 'jpg' : m[1].toLowerCase();
    return { ext, buffer: Buffer.from(m[2], 'base64') };
  }
  if (/^https?:\/\//i.test(val)) {
    let fetchUrl = val.trim();
    const driveMatch =
      fetchUrl.match(/drive\.google\.com\/(?:file\/d\/|uc\?(?:.*&)?id=)([a-zA-Z0-9_-]+)/i) ||
      fetchUrl.match(/drive\.google\.com\/open\?(?:.*&)?id=([a-zA-Z0-9_-]+)/i) ||
      fetchUrl.match(/lh3\.googleusercontent\.com\/d\/([a-zA-Z0-9_-]+)/i);

    const candidateUrls = [];
    if (driveMatch) {
      candidateUrls.push(`https://lh3.googleusercontent.com/d/${driveMatch[1]}`);
      candidateUrls.push(`https://drive.google.com/thumbnail?id=${driveMatch[1]}&sz=w1600`);
    } else {
      candidateUrls.push(fetchUrl);
    }

    for (const url of candidateUrls) {
      try {
        const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
        if (!res.ok) continue;
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        if (!ct.includes('image')) continue;
        const ext = ct.includes('png') ? 'png' : ct.includes('webp') ? 'webp' : 'jpg';
        const arr = await res.arrayBuffer();
        return { ext, buffer: Buffer.from(arr) };
      } catch {
        // try next candidate
      }
    }
  }
  return null;
}

function buildDrawingXml(rId, docPrId, name, cx, cy) {
  return `<w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><wp:extent cx="${cx}" cy="${cy}"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:docPr id="${docPrId}" name="${escapeXml(name)}"/><wp:cNvGraphicFramePr><a:graphicFrameLocks xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" noChangeAspect="1"/></wp:cNvGraphicFramePr><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${docPrId}" name="${escapeXml(name)}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${rId}" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing>`;
}

const PPT_IMAGE_SLOTS = [
  { field: 'photoReport1', label: 'ภาพรายงาน 1' },
  { field: 'photoReport2', label: 'ภาพรายงาน 2' },
  { field: 'photoReport3', label: 'ภาพรายงาน 3' },
];

function ensureContentTypeExtensions(zip, addedExts) {
  let typesXml = zip.file('[Content_Types].xml')?.asText() || '';
  if (!typesXml || addedExts.size === 0) return;
  const mimeMap = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
  for (const ext of addedExts) {
    if (!typesXml.includes(`Extension="${ext}"`)) {
      typesXml = typesXml.replace(
        '</Types>',
        `<Default Extension="${ext}" ContentType="${mimeMap[ext] || 'image/jpeg'}"/></Types>`
      );
    }
  }
  zip.file('[Content_Types].xml', typesXml);
}

async function injectDocxImages(zip, warrant, docType, isNormalMode = false) {
  const docEntry = zip.file('word/document.xml');
  const relsEntry = zip.file('word/_rels/document.xml.rels');
  if (!docEntry || !relsEntry) return;

  let docXml = docEntry.asText();
  let relsXml = relsEntry.asText();

  const addedExts = new Set();
  const unplacedSlots = [];
  let docPrId = 900;

  for (const slot of IMAGE_SLOTS) {
    const parsed = await resolveImageData(warrant[slot.field]);
    if (!parsed) continue;

    const rId = `rIdUpload_${slot.field}`;
    const mediaPath = `word/media/upload_${slot.field}.${parsed.ext}`;
    zip.file(mediaPath, parsed.buffer);
    addedExts.add(parsed.ext);

    if (!relsXml.includes(`Id="${rId}"`)) {
      relsXml = relsXml.replace(
        '</Relationships>',
        `<Relationship Id="${rId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/upload_${slot.field}.${parsed.ext}"/></Relationships>`
      );
    }

    const marker = `__IMG_SLOT_${slot.field}__`;
    const { cx, cy } = computeLockedHeightSize(slot, docType, parsed.buffer);
    const drawingXml = buildDrawingXml(rId, ++docPrId, slot.label, cx, cy);
    if (docXml.includes(marker)) {
      const exactTagRegex = new RegExp(`<w:t(?:\\s[^>]*)?>${marker}<\\/w:t>`, 'g');
      docXml = docXml.replace(exactTagRegex, drawingXml);
      // Fallback if marker was inside a larger <w:t> text node
      if (docXml.includes(marker)) {
        docXml = docXml.replaceAll(marker, `</w:t></w:r><w:r>${drawingXml}</w:r><w:r><w:t>`);
      }
    } else {
      unplacedSlots.push({ ...slot, drawingXml });
    }
  }

  // Append unplaced photos for sec23 (or classic arrest_record) if template didn't have inline slots
  if ((docType === 'sec23' || (isNormalMode && docType === 'arrest_record')) && unplacedSlots.length > 0) {
    const title =
      docType === 'sec23'
        ? 'ภาพถ่ายประกอบบันทึกการควบคุมตัว (ม.23)'
        : 'ภาพถ่ายผู้ต้องหาประกอบบันทึกการจับกุม';
    const appendixParagraphs = [
      `<w:p><w:r><w:br w:type="page"/></w:r></w:p>`,
      `<w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:b/></w:rPr><w:t>${title}</w:t></w:r></w:p>`,
      ...unplacedSlots.map(
        (s) =>
          `<w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:t>${escapeXml(s.label)}</w:t></w:r></w:p>` +
          `<w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r>${s.drawingXml}</w:r></w:p>`
      ),
    ].join('');

    if (docXml.includes('<w:sectPr')) {
      const lastSectIdx = docXml.lastIndexOf('<w:sectPr');
      docXml = docXml.slice(0, lastSectIdx) + appendixParagraphs + docXml.slice(lastSectIdx);
    } else {
      docXml = docXml.replace('</w:body>', `${appendixParagraphs}</w:body>`);
    }
  }

  zip.file('word/document.xml', docXml);
  zip.file('word/_rels/document.xml.rels', relsXml);
  ensureContentTypeExtensions(zip, addedExts);
}

/**
 * Clean up empty optional joint-unit paragraph and unused officer signature rows in บันทึกการจับกุม
 */
function cleanupArrestRecordDynamicBlocks(xml, map) {
  return xml.replace(/<w:p\b[\s\S]*?<\/w:p>/g, (pXml) => {
    const tMatches = [...pXml.matchAll(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>/g)];
    if (tMatches.length === 0) return pXml;
    const text = tMatches.map((m) => m[1]).join('');

    // Remove empty {{ชุดจับกุมหน่วยร่วม}} or {{รายละเอียดหมายจับผู้ถูกจับกุม}} paragraph if empty
    if (text.trim() === '{{ชุดจับกุมหน่วยร่วม}}' && !map['ชุดจับกุมหน่วยร่วม']) {
      return '';
    }
    if (text.trim() === '{{รายละเอียดหมายจับผู้ถูกจับกุม}}' && !map['รายละเอียดหมายจับผู้ถูกจับกุม']) {
      return '';
    }

    // Check officer signature rows (pairs: 1&2, 3&4, 5&6, 7&8, 9&10)
    for (let odd = 1; odd <= 9; odd += 2) {
      const even = odd + 1;
      const hasOddToken =
        text.includes(`{{ยศคนที่ ${odd}}}`) || text.includes(`{{ชื่อคนที่ ${odd}}}`);
      const hasEvenToken =
        text.includes(`{{ยศคนที่ ${even}}}`) || text.includes(`{{ชื่อคนที่ ${even}}}`);
      if (!hasOddToken && !hasEvenToken) continue;

      const oddFilled = Boolean(map[`ชื่อคนที่ ${odd}`]);
      const evenFilled = Boolean(map[`ชื่อคนที่ ${even}`]);

      if (!oddFilled && !evenFilled) {
        // Keep the first officer signature slot as a blank line if no officers were selected at all
        if (odd === 1) {
          return pXml
            .replace(new RegExp(`\\(ลงชื่อ\\)\\s*\\{\\{ยศคนที่ 2\\}\\}[.…]+ผู้จับกุม\\s*`, 'g'), '')
            .replace(new RegExp(`\\(\\s*\\{\\{ชื่อคนที่ 2\\}\\}\\s*\\{\\{นามสกุลคนที่ 2\\}\\}\\s*\\)\\s*`, 'g'), '');
        }
        return '';
      }
      if (oddFilled && !evenFilled) {
        // Strip the right-hand signature column when only the left officer is filled
        return pXml
          .replace(new RegExp(`\\(ลงชื่อ\\)\\s*\\{\\{ยศคนที่ ${even}\\}\\}[.…]+ผู้จับกุม\\s*`, 'g'), '')
          .replace(new RegExp(`\\(\\s*\\{\\{ชื่อคนที่ ${even}\\}\\}\\s*\\{\\{นามสกุลคนที่ ${even}\\}\\}\\s*\\)\\s*`, 'g'), '');
      }
    }

    return pXml;
  });
}

async function injectPptxImages(zip, warrant) {
  const addedExts = new Set();
  const parsedImages = {};
  for (const slot of PPT_IMAGE_SLOTS) {
    const parsed = await resolveImageData(warrant[slot.field]);
    if (parsed) {
      parsedImages[slot.field] = parsed;
      zip.file(`ppt/media/upload_${slot.field}.${parsed.ext}`, parsed.buffer);
      addedExts.add(parsed.ext);
    }
  }

  if (Object.keys(parsedImages).length === 0) return;

  let picIdCounter = 950;
  Object.keys(zip.files).forEach((entryName) => {
    const slideMatch = entryName.match(/^ppt\/slides\/(slide\d+\.xml)$/);
    if (!slideMatch) return;

    let slideXml = zip.files[entryName].asText();
    const relsPath = `ppt/slides/_rels/${slideMatch[1]}.rels`;
    let relsXml = zip.file(relsPath)?.asText() || '';
    let modified = false;

    for (const slot of PPT_IMAGE_SLOTS) {
      const parsed = parsedImages[slot.field];
      if (!parsed) continue;
      const marker = `__IMG_SLOT_${slot.field}__`;
      if (!slideXml.includes(marker)) continue;

      const rId = `rIdUpload_${slot.field}`;
      if (relsXml && !relsXml.includes(`Id="${rId}"`)) {
        relsXml = relsXml.replace(
          '</Relationships>',
          `<Relationship Id="${rId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/upload_${slot.field}.${parsed.ext}"/></Relationships>`
        );
      }

      slideXml = slideXml.replace(/<p:sp\b[\s\S]*?<\/p:sp>/g, (spXml) => {
        if (!spXml.includes(marker)) return spXml;
        modified = true;
        const spPrMatch = spXml.match(/<p:spPr>[\s\S]*?<\/p:spPr>/);
        let spPrXml = spPrMatch
          ? spPrMatch[0]
          : '<p:spPr><a:xfrm><a:off x="98125" y="1061750"/><a:ext cx="1903500" cy="1218900"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>';

        // Lock height to exact PPT frame height while preserving original aspect ratio and centering inside frame
        const xfrmMatch = spPrXml.match(/<a:off x="(\d+)" y="(\d+)"\/>\s*<a:ext cx="(\d+)" cy="(\d+)"\/>/);
        const dims = getImageDimensions(parsed.buffer);
        if (xfrmMatch && dims && dims.width > 0 && dims.height > 0) {
          const boxX = Number(xfrmMatch[1]);
          const boxY = Number(xfrmMatch[2]);
          const boxCx = Number(xfrmMatch[3]);
          const boxCy = Number(xfrmMatch[4]);
          let newCy = boxCy;
          let newCx = Math.round(newCy * (dims.width / dims.height));
          if (newCx > boxCx) {
            newCx = boxCx;
            newCy = Math.round(newCx * (dims.height / dims.width));
          }
          const newX = boxX + Math.round((boxCx - newCx) / 2);
          const newY = boxY + Math.round((boxCy - newCy) / 2);
          spPrXml = spPrXml.replace(
            xfrmMatch[0],
            `<a:off x="${newX}" y="${newY}"/><a:ext cx="${newCx}" cy="${newCy}"/>`
          );
        }

        const picId = ++picIdCounter;
        return `<p:pic><p:nvPicPr><p:cNvPr id="${picId}" name="${escapeXml(slot.label)}"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="${rId}"/><a:stretch><a:fillRect/></a:stretch></p:blipFill>${spPrXml}</p:pic>`;
      });
    }

    if (modified) {
      zip.file(entryName, slideXml);
      if (relsXml) zip.file(relsPath, relsXml);
    }
  });

  ensureContentTypeExtensions(zip, addedExts);
}

/**
 * Generate a filled .docx or .pptx Buffer from the default template.
 */
export async function generateDocumentBuffer(type, warrant, personnel = [], allWarrants = []) {
  const fileName = TEMPLATE_FILES[type];
  if (!fileName) {
    throw new Error(`Unknown template type: ${type}`);
  }

  const isNormalMode = warrant.arrestMode === 'normal';
  const activeDir = isNormalMode ? CLASSIC_TEMPLATE_DIR : TEMPLATE_DIR;
  const filePath = path.join(activeDir, fileName);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Template file not found: ${filePath}`);
  }

  const content = fs.readFileSync(filePath);
  const zip = new PizZip(content);
  const map = buildPlaceholderMap(warrant, personnel, allWarrants);
  const isPpt = type === 'ppt';
  const tagChar = isPpt ? 'a' : 'w';

  const xmlPattern = isPpt
    ? /^ppt\/slides\/slide\d+\.xml$/
    : /^word\/(document|header\d+|footer\d+)\.xml$/;

  Object.keys(zip.files).forEach((entryName) => {
    if (xmlPattern.test(entryName)) {
      let xml = zip.files[entryName].asText();
      if (!isNormalMode && type === 'arrest_record' && entryName === 'word/document.xml') {
        xml = cleanupArrestRecordDynamicBlocks(xml, map);
      }
      if (type === 'consent' && entryName === 'word/document.xml') {
        xml = expandConsentDeviceRows(xml, warrant);
      }
      const updated = replacePlaceholdersInXml(xml, map, tagChar);
      zip.file(entryName, updated);
    }
  });

  if (!isPpt) {
    await injectDocxImages(zip, warrant, type, isNormalMode);
  } else {
    await injectPptxImages(zip, warrant);
  }

  const buffer = zip.generate({
    type: 'nodebuffer',
    compression: 'DEFLATE',
  });

  const downloadFileName =
    type === 'arrest_record' && !isNormalMode
      ? 'บันทึกการจับกุม-ค้น-ยึด_Template.docx'
      : fileName;

  return {
    buffer,
    fileName: downloadFileName,
    mimeType: isPpt
      ? 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
      : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  };
}
