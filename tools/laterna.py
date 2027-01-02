# The tune of the organ grinder as a loop for the game: python3 tools/laterna.py recording.m4a public/voices/street/laterna.mp3
# The recording: «Πολίτικο Χασάπικο», played by Πάνος Ιωαννίδης on a laterna he has built, sound by Δημήτρης Κεραμυδάς, https://www.youtube.com/watch?v=ngx_omawPnI
# The barrel comes round after 41 seconds. FROM and TO are the same moment of it, just before the first note of a phrase, so the last note rings into the one that really follows it.
import numpy as np, subprocess, sys
R=44100; FROM=64.636; TO=105.526; EDGE=0.2; JOIN=0.012; LOUD=0.1 # seconds, and how loud it is on average, like the other street sounds
a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-af','highpass=f=70','-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
i,j,m,e=(round(t*R) for t in (FROM,TO,JOIN,EDGE))
y=a[i:j].copy(); k=np.linspace(0,1,m); y[-m:]=y[-m:]*(1-k)+a[i-m:i]*k
y*=LOUD/np.sqrt((y**2).mean()); top=np.abs(y).max()
if top>0.9: y=np.where(np.abs(y)>0.6,np.sign(y)*(0.6+0.3*np.tanh((np.abs(y)-0.6)/0.3)),y)
z=np.concatenate([y[-e:],y,y[:e]]) # an mp3 begins and ends with a bit of nothing
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(R),'-ac','1','-i','-','-map_metadata','-1','-c:a','libmp3lame','-b:a','64k',sys.argv[2]],input=z.astype(np.float32).tobytes(),check=True)
print('seconds',len(y)/R,'peak',round(float(top),2),'join',float(abs(y[0]-y[-1])))
