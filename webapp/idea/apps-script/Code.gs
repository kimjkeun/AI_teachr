/**
 * 내 웹 페이지 프로젝트 정하기 · 구글 시트 저장용 Apps Script
 *
 * Next.js 서버(app/api/picks)만 이 스크립트를 부릅니다. 브라우저는 직접 부르지 않습니다.
 * (선택) 스크립트 속성에 SECRET 을 넣으면, Next.js 의 APPS_SCRIPT_SECRET 과 같은 요청만 받습니다.
 *        SECRET 을 넣지 않으면 확인 없이 받습니다.
 *
 * 시트 '응답' 열: 시간 | 이름 | 참고한 예시 | 웹 페이지 이름 | 한 문장
 * 같은 이름으로 다시 제출하면 그 줄을 고칩니다.
 */
const SHEET_NAME = '응답';
const HEADER = ['시간', '이름', '참고한 예시', '웹 페이지 이름', '한 문장'];
const CHOICES = ['quiz', 'test', 'admin', 'archive', 'free'];

function doGet() {
  return out_({ ok: true, msg: 'running' });
}

function doPost(e) {
  let body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return out_({ ok: false, error: 'bad_json' });
  }
  const secret = PropertiesService.getScriptProperties().getProperty('SECRET');
  if (secret && body.secret !== secret) return out_({ ok: false, error: 'forbidden' });

  if (body.action === 'list') return out_({ ok: true, rows: list_() });
  if (body.action === 'submit') return submit_(body);
  return out_({ ok: false, error: 'unknown_action' });
}

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(HEADER);
    sh.setFrozenRows(1);
  }
  return sh;
}

function list_() {
  const values = sheet_().getDataRange().getValues().slice(1);
  return values
    .filter(function (r) { return r[1]; })
    .map(function (r) {
      return {
        time: r[0] instanceof Date ? r[0].toISOString() : String(r[0]),
        name: String(r[1]),
        choice: String(r[2]),
        appName: String(r[3]),
        sentence: String(r[4]),
      };
    });
}

function clean_(v, max) {
  return String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, max);
}

function submit_(body) {
  const name = clean_(body.name, 20);
  const choice = clean_(body.choice, 10);
  const appName = clean_(body.appName, 40);
  const sentence = clean_(body.sentence, 200);
  if (!name || !appName || CHOICES.indexOf(choice) < 0 || !sentence) return out_({ ok: false, error: 'bad_input' });

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return out_({ ok: false, error: 'busy' });
  try {
    const sh = sheet_();
    // 수식처럼 보이는 글자(= + - @ 로 시작)는 글자로 저장되게 앞에 ' 를 붙입니다.
    const safe = function (s) { return /^[=+\-@]/.test(s) ? "'" + s : s; };
    const row = [new Date(), safe(name), choice, safe(appName), safe(sentence)];
    const names = sh.getLastRow() > 1 ? sh.getRange(2, 2, sh.getLastRow() - 1, 1).getValues() : [];
    const i = names.findIndex(function (r) { return String(r[0]) === name || String(r[0]) === "'" + name; });
    if (i >= 0) sh.getRange(i + 2, 1, 1, HEADER.length).setValues([row]);
    else sh.appendRow(row);
  } finally {
    lock.releaseLock();
  }
  return out_({ ok: true });
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
