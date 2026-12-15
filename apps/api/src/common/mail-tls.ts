import type { ConnectionOptions } from 'node:tls';

export function mailTlsOptions(host: string, port: number): ConnectionOptions {
  const options: ConnectionOptions = { host, port, servername: host };
  // Node 24's OpenSSL defaults offer hybrid TLS. Electron 42's BoringSSL
  // needs an explicit opt-in, retaining its three classical fallback groups.
  if (process.versions.electron) {
    options.ecdhCurve = 'X25519MLKEM768:X25519:P-256:P-384';
  }
  return options;
}
