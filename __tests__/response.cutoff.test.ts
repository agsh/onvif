/**
 * A response that breaks off settles the call.
 * Criterion: once the headers have arrived, a closed connection, a timeout and an abort all reject.
 *
 * @jest-environment node
 */

import http from 'http';
import { AddressInfo } from 'net';
import { Onvif } from '../src';

describe('a response that ends before it is complete', () => {
  let server: http.Server;
  let onvif: Onvif;
  /** What the device does after the headers and the first bytes of the body. */
  let afterFirstBytes: (response: http.ServerResponse) => void;

  beforeEach(async () => {
    server = http.createServer((request, response) => {
      request.resume();
      response.writeHead(200, { 'Content-Type': 'application/soap+xml', 'Content-Length': '5000' });
      response.write('<s:Envelope>');
      afterFirstBytes(response);
    });
    await new Promise<void>((resolve) => {
      server.listen(0, '127.0.0.1', resolve);
    });
    onvif = new Onvif({
      hostname: '127.0.0.1',
      port: (server.address() as AddressInfo).port,
      autoConnect: false,
      timeout: 5000,
    });
  });

  afterEach(async () => {
    server.closeAllConnections();
    await new Promise((resolve) => {
      server.close(resolve);
    });
  });

  it('rejects when the device closes the connection', async () => {
    afterFirstBytes = (response) => setTimeout(() => response.destroy(), 20);
    await expect(onvif.device.getSystemDateAndTime()).rejects.toMatchObject({
      name: 'OnvifTransportError',
      code: 'ECONNRESET',
      statusCode: 200,
    });
  });

  it('rejects with a timeout when the rest never comes', async () => {
    afterFirstBytes = () => {};
    onvif.timeout = 100;
    await expect(onvif.device.getSystemDateAndTime()).rejects.toMatchObject({
      name: 'OnvifTimeoutError',
      code: 'ETIMEDOUT',
    });
  });

  it('rejects with a native AbortError when the caller aborts', async () => {
    const controller = new AbortController();
    afterFirstBytes = () => setTimeout(() => controller.abort(), 20);
    const pending = onvif.request({
      body: { GetSystemDateAndTime: { $: { xmlns: 'http://www.onvif.org/ver10/device/wsdl' } } },
      signal: controller.signal,
    });
    await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
  });
});
