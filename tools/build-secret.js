// 비밀의 방 글을 잠가 data/secret.js 로 쓴다.
// 사용법: node tools/build-secret.js <비밀번호> <편지.html> <방명록.html>
// 원문은 저장소에 두지 않는다 (스포일러 방지).
const fs = require('fs');
const path = require('path');
const LOCK = require('../assets/lock.js');
const [pw, letterPath, gbPath] = process.argv.slice(2);
if (!pw || !letterPath || !gbPath) { console.error('사용법: node tools/build-secret.js <비밀번호> <편지.html> <방명록.html>'); process.exit(1); }
const salt = 'pisces-981017';
const out = {
  salt,
  check: LOCK.seal('수족관열림', pw, salt),
  letter: LOCK.seal(fs.readFileSync(letterPath, 'utf8'), pw, salt + ':letter'),
  gb: LOCK.seal(fs.readFileSync(gbPath, 'utf8'), pw, salt + ':gb')
};
const file = path.join(__dirname, '..', 'data', 'secret.js');
fs.writeFileSync(file, '/* 비밀의 방 (잠김) */\nwindow.SECRET = ' + JSON.stringify(out, null, 1) + ';\n');
// 확인
const back = LOCK.open(out.letter, pw, salt + ':letter');
console.log('ok', back && back.length, LOCK.open(out.check, 'wrong', salt));
