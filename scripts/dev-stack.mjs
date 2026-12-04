import { spawn } from 'node:child_process';

const isWindows = process.platform === 'win32';
const npm = 'npm';
const services = [
  { name: 'frontend', args: ['--prefix', 'frontend', 'run', 'dev:frontend'] },
  { name: 'admin-api', args: ['--prefix', 'backend', 'run', 'dev'] },
  { name: 'catalog-api', args: ['--prefix', 'frontend', 'run', 'api:catalog'] },
];
const children = new Set();
let stopping = false;

function stop(exitCode = 0) {
  if (stopping) return;
  stopping = true;
  for (const child of children) child.kill('SIGTERM');
  setTimeout(() => process.exit(exitCode), 500).unref();
}

for (const service of services) {
  // En Windows npm es un archivo .cmd. Usamos cmd.exe explícitamente para
  // evitar EINVAL; los argumentos son internos y fijos, no entradas de usuario.
  const child = isWindows
    ? spawn(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', [npm, ...service.args].join(' ')], { stdio: ['inherit', 'pipe', 'pipe'] })
    : spawn(npm, service.args, { stdio: ['inherit', 'pipe', 'pipe'] });
  children.add(child);
  const relay = stream => stream.on('data', chunk => process.stdout.write(`[${service.name}] ${chunk}`));
  relay(child.stdout);
  relay(child.stderr);
  child.on('exit', code => {
    children.delete(child);
    if (!stopping) {
      console.error(`[${service.name}] se detuvo inesperadamente (código ${code ?? 'desconocido'}).`);
      stop(code || 1);
    }
  });
}

process.once('SIGINT', () => stop(0));
process.once('SIGTERM', () => stop(0));
