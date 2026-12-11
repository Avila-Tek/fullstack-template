// Writes a Markdown table of the last `turbo run --summarize` to stdout.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const runsDir = '.turbo/runs';

function latestRunFile() {
  let files;
  try {
    files = readdirSync(runsDir).filter((name) => name.endsWith('.json'));
  } catch {
    return null;
  }
  if (files.length === 0) return null;
  const paths = files.map((name) => join(runsDir, name));
  paths.sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs);
  return paths[0];
}

function statusOf(task) {
  const exitCode = task.execution?.exitCode;
  if (exitCode === undefined || exitCode === null) return 'not run';
  return exitCode === 0 ? 'passed' : `FAILED (exit ${exitCode})`;
}

function seconds(task) {
  const { startTime, endTime } = task.execution ?? {};
  if (!startTime || !endTime) return '';
  return `${((endTime - startTime) / 1000).toFixed(1)} s`;
}

const file = latestRunFile();
if (!file) {
  console.log('No Turbo run summary was found.');
  process.exit(0);
}

const summary = JSON.parse(readFileSync(file, 'utf8'));
const tasks = [...summary.tasks].sort((a, b) =>
  a.taskId.localeCompare(b.taskId)
);
const failed = tasks.filter((task) => statusOf(task).startsWith('FAILED'));
const notRun = tasks.filter((task) => statusOf(task) === 'not run');

console.log('## Turbo tasks');
console.log('');
console.log(
  `${tasks.length} tasks: ${failed.length} failed, ${notRun.length} not run.`
);
console.log('');
console.log('| Task | Result | Time |');
console.log('| --- | --- | --- |');
for (const task of tasks) {
  console.log(`| \`${task.taskId}\` | ${statusOf(task)} | ${seconds(task)} |`);
}
