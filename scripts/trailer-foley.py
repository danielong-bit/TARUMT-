"""Deterministic non-musical stereo ambience matching the game's recorded cuts."""
import math, random, sys, wave
import numpy as np
L=20
R=48000
n=R*L
rng=np.random.default_rng(58373)
t=np.arange(n)/R
# soft room tone + tropical air; after rain, mid-frequency drops and soft reflections
a=np.zeros((n,2),dtype=np.float64)
for k in range(2):
 z=rng.normal(0,1,n); slow=np.convolve(z,np.exp(-np.arange(230)/72)/24,'same')
 li=np.clip((t-5.0)/1.4,0,1)
 wind=(.0095+.006*np.sin(2*np.pi*(.128*t+k*.2))+.0033*np.sin(2*np.pi*.34*t))*slow
 fine=.0034*li*np.convolve(z,np.exp(-np.arange(24)/9)/4.8,'same')
 hum=.0019*np.sin(2*np.pi*(59.8*t+k*.07))*(1-li)
 a[:,k]+=wind+fine+hum
std=random.Random(646)
for k,s in enumerate(np.arange(.31,19.8,.458)):
 end=min(int((s+.342)*R),n); start=int(s*R);x=np.arange(end-start)/R
 rain=s>5.7;inside=s>=10
 band=np.exp(-x*(20+5*rain))
 z=rng.normal(0,1,len(x)); gravel=np.convolve(z,np.array([.87,-.42,.28,.11]),'same')
 strike=.080*np.sin(2*np.pi*(71*x+12.1*x*x))*np.exp(-x*37)
 spill=(.014 if inside else .021)*gravel*band
 wet=.012*rain*np.sin(2*np.pi*(713*x+480*x*x))*np.exp(-x*28)*(1-np.exp(-x*160))
 y=(strike+spill+wet)*np.minimum(1.,x*130)
 for ch in range(2):
  pan=1.0+(1 if (k%2)==ch else -1)*.16
  a[start:end,ch]+=y*pan
  if inside:
   for dt,g in [(.037,.23),(.071,.17),(.119,.085)]:
    ix=start+int(dt*R)+(6 if ch else 0)
    yy=min(len(y),n-ix)
    a[ix:ix+yy,ch]+=y[:yy]*g
for k in range(16):
 s=std.uniform(7.1,19.8);N=int(R*.103);p=int(s*R)
 x=np.arange(N)/R
 d=.012*np.sin(2*np.pi*((829+k*17)*x+(840+k*24)*x*x))*np.exp(-x*44)*(1-np.exp(-x*480))
 a[p:p+N,k%2]+=d
for s in [1.18,2.9,4.2]:
 p=int(s*R);N=int(.21*R);x=np.arange(N)/R
 d=.006*np.sin(2*np.pi*(2200*x+140*x*x))*np.sin(np.pi*x/.21)**2
 a[p:p+N,0]+=d*.82;a[p:p+N,1]+=d
fade=np.minimum(t*2,1)*np.minimum((L-t)*1.94,1)
a*=fade[:,None]
s=np.tanh(a*.93)
with wave.open(sys.argv[1],'wb') as w:
 w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((s*32767).astype('<i2').tobytes())
