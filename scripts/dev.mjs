import { spawn } from 'node:child_process';

const isWin = process.platform === 'win32';
const npmBin = isWin ? 'npm.cmd' : 'npm';

function launch(name: string, script: string) {
  const child = spawn(npmBin, ['run', script], {
    stdio: 'inherit',
    shell: isWin,
  });

  child.on('exit', (code) => {
    console.log(`[${name}] to'xtadi (kod: ${code ?? 0})`);
  });

  return child;
}

const api = launch('API+BOT', 'dev:server');
const web = launch('VITE', 'dev');

function shutdown() {
  api.kill();
  web.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
