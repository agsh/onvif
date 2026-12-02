/**
 * Helper functions for representing commonly used ONVIF types in XML format
 * @author Andrew D.Laptev <a.d.laptev@gmail.com>
 */

import { Config, ItemList, MulticastConfiguration, StreamSetup } from '../interfaces/onvif';
import { PTZVector } from '../interfaces/common';
import { TT_NS } from './xml';

export type XSAny = Record<string, any> | undefined;

export const xsany = Symbol('any');

export function itemList(itemList: ItemList) {
  return {
    ...(itemList.simpleItem && {
      SimpleItem: itemList.simpleItem.map((item) => ({
        $: { Name: item.name, Value: item.value },
      })),
    }),
    ...(itemList.elementItem && {
      ElementItem: itemList.elementItem.map((elementItem) => {
        const anyXml = (elementItem[xsany] ?? {}) as XSAny;
        return {
          ...anyXml,
          $: { ...anyXml?.$, Name: elementItem.name },
        };
      }),
    }),
    ...(itemList.extension && { Extension: itemList.extension }),
  };
}

export function config(config: Config) {
  return {
    $: {
      Name: config.name,
      Type: config.type,
    },
    Parameters: itemList(config.parameters),
  };
}

export function multicastConfiguration(multicast: MulticastConfiguration) {
  return {
    $: { xmlns: TT_NS },
    Address: {
      Type: multicast.address.type,
      ...(multicast.address.IPv4Address && { IPv4Address: multicast.address.IPv4Address }),
      ...(multicast.address.IPv6Address && { IPv6Address: multicast.address.IPv6Address }),
    },
    Port: multicast.port,
    TTL: multicast.TTL,
    AutoStart: multicast.autoStart,
  };
}

export function streamSetupToBuild({ stream, transport }: StreamSetup) {
  return {
    Stream: {
      $: { xmlns: TT_NS },
      _: stream,
    },
    Transport: {
      $: { xmlns: TT_NS },
      Protocol: transport.protocol,
      ...(transport.tunnel && {
        Tunnel: {
          Protocol: transport.tunnel.protocol,
        },
      }),
    },
  };
}

/**
 * Vector2D / Vector1D (PanTilt / Zoom) are schema elements under PTZSpeed/PTZVector.
 * They must not inherit the PTZ/Media/Search WSDL default xmlns (#555).
 */
export function ptzVectorToBuild(vector: PTZVector) {
  return {
    ...(vector.panTilt && {
      PanTilt: {
        $: {
          xmlns: TT_NS,
          x: vector.panTilt.x,
          y: vector.panTilt.y,
          ...(vector.panTilt.space && { space: vector.panTilt.space }),
        },
      },
    }),
    ...(vector.zoom && {
      Zoom: {
        $: {
          xmlns: TT_NS,
          x: vector.zoom.x,
          ...(vector.zoom.space && { space: vector.zoom.space }),
        },
      },
    }),
  };
}

/**
 * ONVIF StringList / StringAttrList values are encoded as space-separated strings in XML attributes.
 */
export function stringListToBuild(list?: string[]) {
  if (!list?.length) {
    return undefined;
  }
  return list.join(' ');
}
