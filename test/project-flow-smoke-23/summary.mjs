// Synthetic fixture for the personal GitHub Project workflow exercise.
export function summarize(checks) {
  if (checks.length === 0) return '尚未驗收';
  const passed = checks.filter(check => check === 'pass').length;
  return `通過 ${passed}/${checks.length}`;
}
