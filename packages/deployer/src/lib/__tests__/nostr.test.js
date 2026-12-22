import { describe, it, expect } from 'vitest';
import { relayUrlForHost } from '../nostr.js';

describe('relayUrlForHost', () => {
  it('uses the apex relay on nsite.run', () => {
    expect(relayUrlForHost('nsite.run', 'wss')).toBe('wss://nsite.run');
  });

  it.each(['next.nsite.run', 'www.nsite.run', 'npub1abc.nsite.run'])(
    'uses the apex relay on %s',
    (host) => {
      expect(relayUrlForHost(host, 'wss')).toBe('wss://nsite.run');
    },
  );

  it('keeps the page host for dev and self-hosted deployments', () => {
    expect(relayUrlForHost('localhost:3100', 'ws')).toBe('ws://localhost:3100');
    expect(relayUrlForHost('example.com', 'wss')).toBe('wss://example.com');
    expect(relayUrlForHost('notnsite.run', 'wss')).toBe('wss://notnsite.run');
  });
});
