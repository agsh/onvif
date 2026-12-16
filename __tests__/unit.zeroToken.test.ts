/**
 * Regression tests for numeric zero configuration tokens.
 * @jest-environment node
 */

import Media from '../src/services/media';
import PTZ from '../src/services/ptz';

describe('zero configuration tokens', () => {
  it.each([0, '0'])('passes Media configuration token %p to the request', async (token) => {
    const onvif = { activeMediaProfile: undefined };
    const media = new Media(onvif as any);
    const request = jest.spyOn(media as any, 'request').mockResolvedValue({
      getVideoEncoderConfigurationResponse: { configuration: { token } },
    });

    await media.getVideoEncoderConfiguration({ configurationToken: token as any });

    expect(request.mock.calls[0]?.[0]).toEqual({
      GetVideoEncoderConfiguration: { ConfigurationToken: token },
    });
  });

  it.each([0, '0'])('passes PTZ configuration token %p to the request', async (token) => {
    const onvif = { activeMediaProfile: undefined };
    const ptz = new PTZ(onvif as any);
    const request = jest.spyOn(ptz as any, 'request').mockResolvedValue({
      getConfigurationResponse: { PTZConfiguration: { token } },
    });

    await ptz.getConfiguration({ PTZConfigurationToken: token as any });

    expect(request.mock.calls[0]?.[0]).toEqual({
      GetConfiguration: { PTZConfigurationToken: token },
    });
  });

  it('still rejects missing Media and PTZ tokens', async () => {
    const onvif = { activeMediaProfile: undefined };
    const media = new Media(onvif as any);
    const ptz = new PTZ(onvif as any);
    const mediaRequest = jest.spyOn(media as any, 'request');
    const ptzRequest = jest.spyOn(ptz as any, 'request');

    await expect(media.getVideoEncoderConfiguration()).rejects.toThrow('configurationToken is required');
    await expect(ptz.getConfiguration()).rejects.toThrow('PTZConfigurationToken is required');
    expect(mediaRequest).not.toHaveBeenCalled();
    expect(ptzRequest).not.toHaveBeenCalled();
  });
});
