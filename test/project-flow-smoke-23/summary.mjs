// Synthetic fixture for the personal GitHub Project workflow exercise.
export function summarize(checks) {
  const passed = checks.filter(check => check === 'pass').length;
  return `通過 ${passed}/${checks.length}`;
}
