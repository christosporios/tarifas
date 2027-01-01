# What a tram sounds like, as it rolls and as it stands: python3 -I tools/tram-sound.py RECORDING src/actors/rolling.mp3
# The recording: https://commons.wikimedia.org/wiki/File:Tram_sound_in_Lyon,_France.ogg, one tram that pulls in, waits and leaves.
# It prints where each piece is, for PIECES in src/actors/rolling.js. Needs numpy, scipy and ffmpeg.
import subprocess, sys
import numpy as np
from scipy.signal import butter, filtfilt, iirnotch, sosfiltfilt
R = 44100; MARGIN = .3; LOUD = .12
ROLL = [(10.4, 14.2), (52.8, 56.4)]  # it pulls in, and it leaves: nowhere else is it close and moving
HUM = [(36.0, 44.0)]                 # before that people talk beside it
BRAKES = [(5050, 6), (7550, 8), (1900, 10)]  # their whine and the beep of the doors would come round every few seconds
WHINE = [(3840, 25), (1950, 15)]
src, out = sys.argv[1:3]
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ac', '1', '-ar', str(R), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, '<f4').astype(float)
def piece(a, b, notches, w):
    y = x[int((a - w) * R):int((b + w) * R)]
    y = sosfiltfilt(butter(2, 45, 'hp', fs=R, output='sos'), y)
    for f, q in notches: y = filtfilt(*iirnotch(f, q, fs=R), y)
    h = np.hanning(int(w * R)); y = y / np.maximum(np.sqrt(np.convolve(y * y, h / h.sum(), 'same')), 1e-6)  # how near it was is for the game to say
    return y[int(w * R):-int(w * R)] * LOUD
def round_and_round(parts, over):
    n = int(over * R); t = np.linspace(0, np.pi / 2, n); y = parts[0]
    for p in parts[1:]: y = np.concatenate([y[:-n], y[-n:] * np.cos(t) + p[:n] * np.sin(t), p[n:]])
    return np.concatenate([y[-n:] * np.cos(t) + y[:n] * np.sin(t), y[n:-n]])
m = int(MARGIN * R); f = []; at = 0
for name, y in (('roll', round_and_round([piece(*s, BRAKES, .6) for s in ROLL], .5)), ('hum', round_and_round([piece(*s, WHINE, 1.) for s in HUM], 1.))):
    print(name, [round(at + MARGIN, 3), round(at + MARGIN + len(y) / R, 3)])
    f += [y[-m:], y, y[:m]]; at += 2 * MARGIN + len(y) / R
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '80k', out], input=np.concatenate(f).astype('<f4').tobytes(), check=True)
