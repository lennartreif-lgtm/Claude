"""Mundöffnung je Frame aus der Sprachspur: python tools/mund.py public/ep-x/stimme.mp3 public/ep-x/mund.json"""
import json, subprocess, sys, numpy as np
sr = 16000; a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
n = int(len(a) / sr * 30); e = np.array([np.sqrt(np.mean(a[int(i * sr / 30):int((i + 1) * sr / 30)] ** 2)) for i in range(n)])
e = np.clip(e / np.percentile(e, 92), 0, 1) ** .8; e = np.where(e < .12, 0, e); e = np.convolve(e, [.2, .6, .2], 'same')
json.dump([round(float(x), 2) for x in e], open(sys.argv[2], 'w'))
print(n, 'Frames')
