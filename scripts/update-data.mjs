import { readFile, writeFile } from 'node:fs/promises';
import vm from 'node:vm';

const path = new URL('../index.html', import.meta.url);
const original = await readFile(path, 'utf8');
const pattern = /const teachers=(\[[\s\S]*?\]);/;
const match = original.match(pattern);
if (!match) throw new Error('Teacher data block missing');
const previous = JSON.parse(match[1]);
async function getJson(url) {
  let lastError;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) { lastError = error; }
  }
  throw lastError;
}
const roster = (await getJson('https://giee.ntu.edu.tw/enrolldata.php')).eda;
if (!Array.isArray(roster) || !roster.length) throw new Error('Empty EDA roster');
const names = new Set();
const teachers = [];
for (const row of roster) {
  if (typeof row.name !== 'string' || !row.name || names.has(row.name)) throw new Error('Invalid or duplicate teacher');
  names.add(row.name);
  const detail = await getJson(`https://giee.ntu.edu.tw/enroll_getfdata.php?pname=${encodeURIComponent(row.name)}&pgroup=EDA`);
  if (detail.t_name !== row.name) throw new Error(`Teacher mismatch: ${row.name}`);
  // Use detail fields; roster quota may differ from the teacher's current quota.
  const quota = detail.quo1;
  const received = detail.recieved1;
  if (![quota, received].every(n => Number.isInteger(n) && n >= 0)) throw new Error(`Invalid quota: ${row.name}`);
  teachers.push({ name: row.name, received, quota, focus: previous.find(t => t.name === row.name)?.focus ?? '電子設計自動化' });
}
const checked = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).format(new Date());
if (!/資料查核時間：[^<]+/.test(original)) throw new Error('Timestamp block missing');
const encoded = JSON.stringify(teachers, null, 2).replaceAll('<', '\\u003c');
const updated = original.replace(pattern, () => `const teachers=${encoded};`).replace(/資料查核時間：[^<]+/, () => `資料查核時間：${checked}（台灣時間）`);
new vm.Script(updated.match(/<script>([\s\S]*?)<\/script>/)[1]);
// Write only after every teacher has been fetched and validated.
await writeFile(path, updated);
const quota = teachers.reduce((sum, t) => sum + t.quota, 0);
const received = teachers.reduce((sum, t) => sum + t.received, 0);
console.log(JSON.stringify({ checked, teachers: teachers.length, quota, received, remaining: quota - received }));
