import assert from 'node:assert/strict';
import { execFile, execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { createServer } from 'node:tls';
import { promisify } from 'node:util';
import electron from 'electron';

const dir = mkdtempSync(join(tmpdir(), 'subsync-tls-'));
after(() => rmSync(dir, { recursive: true, force: true }));
const key = join(dir, 'key.pem');
const cert = join(dir, 'cert.pem');
execFileSync('openssl', [
  'req', '-x509', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:P-256',
  '-nodes', '-days', '1', '-subj', '/CN=localhost', '-addext', 'subjectAltName=DNS:localhost',
  '-keyout', key, '-out', cert,
]);

// Run the same mail client options under both TLS implementations. Restrict
// only the server so a successful handshake proves which group was used.
const client = `
  const { mailTlsOptions } = require('./apps/api/src/common/mail-tls.ts');
  const options = mailTlsOptions('localhost', Number(process.argv[1]));
  const socket = require('node:tls').connect({
    ...options, host: '127.0.0.1', ca: require('node:fs').readFileSync(process.argv[2]),
  }, () => {
    console.log(socket.authorized && socket.getProtocol());
    socket.end();
  });
`;

for (const [name, runtime] of [['Node', process.execPath], ['Electron', electron]]) {
  for (const group of ['X25519MLKEM768', 'X25519', 'P-256', 'P-384']) {
    test(`${name} mail TLS negotiates ${group}`, async (t) => {
      const server = createServer({
        cert: readFileSync(cert),
        key: readFileSync(key),
        minVersion: 'TLSv1.3',
        ecdhCurve: group,
      }, (socket) => socket.end());
      t.after(() => server.close());
      server.listen(0, '127.0.0.1');
      await once(server, 'listening');
      const { stdout } = await promisify(execFile)(
        runtime, ['-e', client, String(server.address().port), cert],
        { env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' }, timeout: 10000 },
      );
      assert.equal(stdout.trim(), 'TLSv1.3');
    });
  }
}
