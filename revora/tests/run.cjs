const { spawnSync } = require('node:child_process');
const path = require('node:path');
for (const file of [
  'cau-hinh',
  'quan-tri',
  'work20',
  'dispatch21',
  'flow22',
  'ai23',
  'pm23',
  'planner24',
  'delivery24',
  'gmail25',
  'v26',
  'v16',
  'v17',
  'v18',
  'desk16',
  'kinh-doanh',
  'lien-phong',
  'nhan-vien',
  'quy-trinh',
  'dieu-khien',
  'san-xuat',
  'lai-thu',
  'drive',
  'motor181',
  'custom183',
  'race19',
]) {
  const result = spawnSync(process.execPath, [path.join(__dirname, file + '.cjs')], {
    stdio: 'inherit',
    cwd: path.dirname(__dirname),
  });
  if (result.status !== 0) process.exit(1);
}
console.log('REVORA · Đã hoàn tất kiểm thử.');
