# What the dog of a passenger sounds like: python3 -I tools/dog-sound.py FOLDER src/game/dog.mp3
# In FOLDER, from freesound.org: 105088.mp3 (barks, by Benboncan, CC BY 4.0), 181767.mp3 (panting, keweldog, CC0), 118970.mp3 (whining, esperri, CC0) and 505822.mp3 (shakes itself, collar and all, jedg, CC0).
# Four animals, chosen so that they pass for one: the barks are at 450 to 500 Hz, and the whine comes down to there. It prints where each piece is, for PIECES in src/game/dog.js. Needs numpy, scipy and ffmpeg.
import subprocess, sys
import numpy as np
from scipy.signal import butter, sosfiltfilt
R = 44100; GAP = .25
# file, from, to, rumble below, hiss above, loudest 20 ms in dB
CUT = {
    'bark': [(105088, 30.82, 31.34, 140, 9000, -12), (105088, 15.83, 16.36, 140, 9000, -12)],
    'barks': [(105088, 26.06, 27.1, 140, 9000, -12), (105088, 39.01, 40.06, 140, 9000, -12)],
    'pants': [(181767, 2.96, 6.9, 160, 7000, -27), (181767, 9.0, 12.6, 160, 7000, -27)],
    'whine': [(118970, .25, .94, 260, 9000, -21), (118970, 1.72, 2.2, 260, 9000, -22)],
    'shake': [(505822, .76, 1.86, 180, 11000, -22)],
}
def read(i): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{sys.argv[1]}/{i}.mp3', '-ac', '1', '-ar', str(R), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, '<f4').astype(float)
def level(y, n=int(.02 * R)): return np.sqrt(np.convolve(y * y, np.ones(n) / n, 'same'))
def piece(i, a, b, low, high, loud):
    w = .2; x = read(i); x = np.concatenate([np.zeros(R), x, np.zeros(R)])
    y = sosfiltfilt(butter(2, low, 'hp', fs=R, output='sos'), x[int((a - w + 1) * R):int((b + w + 1) * R)])
    y = sosfiltfilt(butter(2, high, 'lp', fs=R, output='sos'), y)[int(w * R):-int(w * R)]
    e = level(y); y *= 10 ** (loud / 20) / e.max(); e *= 10 ** (loud / 20) / e.max()
    if i == 105088: # a cab has no echo, and the room where it barked has one
        k = np.minimum(1, (e / (e.max() * .1)) ** .9); n = int(.03 * R); y *= np.convolve(np.pad(k, n, 'edge'), np.hanning(2 * n + 1) / n, 'valid')
    f = int((.25 if i == 181767 else .008) * R); g = int((.4 if i == 181767 else .05) * R)
    y[:f] *= np.sin(np.linspace(0, np.pi / 2, f)) ** 2; y[-g:] *= np.cos(np.linspace(0, np.pi / 2, g)) ** 2
    return np.tanh(y / .95) * .95
out = [np.zeros(int(GAP * R))]; at = GAP
for name, all in CUT.items():
    got = []
    for c in all:
        y = piece(*c); got.append([round(at, 3), round(len(y) / R, 3)]); out += [y, np.zeros(int(GAP * R))]; at += len(y) / R + GAP
        print(f'  {c[0]} {len(y) / R:.2f} s  peak {20 * np.log10(np.abs(y).max()):.1f} dB  loudest 20 ms {20 * np.log10(level(y).max()):.1f}  first and last {abs(y[0]):.4f} {abs(y[-1]):.4f}', file=sys.stderr)
    print(f'  {name}: {got},')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '64k', '-map_metadata', '-1', sys.argv[2]], input=np.concatenate(out).astype('<f4').tobytes(), check=True)
