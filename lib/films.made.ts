// Films as src/clip/film.js writes them, for the tests: the same muxer, but what is in them is no picture.
import { BufferTarget, EncodedAudioPacketSource, EncodedPacket, EncodedVideoPacketSource, Mp4OutputFormat, Output } from 'mediabunny';
import sharp from 'sharp';

export async function film({ secs = 12, width = 720, height = 1280, video = 'avc', audio = 'aac', heavy = 40 }: { secs?: number; width?: number; height?: number; video?: 'avc' | 'vp9' | 'hevc'; audio?: 'aac' | 'mp3' | null; heavy?: number } = {}) {
  const out = new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target: new BufferTarget() }), v = new EncodedVideoPacketSource(video), a = audio && new EncodedAudioPacketSource(audio);
  out.addVideoTrack(v, { frameRate: 10 });
  if (a) out.addAudioTrack(a);
  await out.start();
  const codec = { avc: 'avc1.64001f', vp9: 'vp09.00.31.08', hevc: 'hvc1.1.6.L93.B0' }[video], description = { avc: Uint8Array.of(1, 100, 0, 31, 255, 225, 0, 4, 103, 100, 0, 31, 1, 0, 2, 104, 238), vp9: undefined, hevc: new Uint8Array(23) }[video];
  for (let i = 0; i < secs * 10; i++) {
    await v.add(new EncodedPacket(new Uint8Array(heavy * 100).fill(i), i % 20 ? 'delta' : 'key', i / 10, 0.1), { decoderConfig: { codec, codedWidth: width, codedHeight: height, description } });
    if (a) await a.add(new EncodedPacket(new Uint8Array(400).fill(7), 'key', i / 10, 0.1), { decoderConfig: { codec: audio === 'aac' ? 'mp4a.40.2' : 'mp3', sampleRate: 48000, numberOfChannels: 2, description: audio === 'aac' ? Uint8Array.of(0x11, 0x90) : undefined } });
  }
  await out.finalize();
  return Buffer.from((out.target as BufferTarget).buffer!);
}
export const still = await sharp({ create: { width: 900, height: 1600, channels: 3, background: '#f2b008' } }).jpeg().withExif({ IFD0: { Copyright: 'secret' } }).toBuffer();
