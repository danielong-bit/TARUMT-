"""Assemble 12 native game captures as a 20 s match-cut location film.
No simulated camera motion, generated backgrounds or interpolated views.
For the continuous moving version use capture-trailer.cjs or Play 20s film.
"""
import pathlib,subprocess,sys,tempfile,json
P = pathlib.Path
# Durations expressed at the output frame rate. This is a separate shot list.
edit = [
 ('gate-1','Gate 1',46), ('arena-sign','The Arena',36),
 ('rimba','The Rimba',32), ('library','Library',32),
 ('bayu','Bayu Walk',35), ('track-bend','Sky Field',59),
 ('track-bend.1','Sky Field',55), ('t-16.6','Bayu Walk',42),
 ('library.1','Library',33), ('rimba.1','The Rimba',36),
 ('arena-sign.1','The Arena',32), ('gate-1.1','Gate 1',42)
]
assert sum(t for _,_,t in edit)==480
if __name__=='__main__':
 dest=P(sys.argv[1]).resolve()
 sources=[P(p).resolve() for p in sys.argv[2:]]
 with tempfile.TemporaryDirectory() as work:
  path=P(work)
  wav=path/'room.wav'
  subprocess.run([sys.executable,str(P(__file__).with_name('trailer-foley.py')),str(wav)],check=True)
  files=['ffconcat version 1.0']
  for i,(key,label,n) in enumerate(edit):
   name=next(p/(key+'.jpg') for p in sources if (p/(key+'.jpg')).is_file())
   width,height=map(int,subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=width,height','-of','csv=p=0',str(name)]).decode().strip().split(','))
   if (width,height)!=(3840,2160): raise ValueError('4K frames required')
   inset=155
   line1=('2026' if i<6 else '2126')+'    /    TAR UMT     +     SETAPAK'
   font1="font='DejaVu Sans'"
   font2="font='Liberation Serif'"
   ink='fontcolor=0xfff7e6:shadowcolor=black@0.88:shadowx=2:shadowy=3'
   # Each input image is typeset once in 4:4:4 before the release encode.
   filters=f"drawtext={font1}:text='{line1}':fontsize=36:{ink}:x={inset+4}:y=h-295,drawtext={font2}:text='{label}':fontsize=91:{ink}:x={inset}:y=h-225"
   still=path/f's{i}.png'
   subprocess.run(['ffmpeg','-nostdin','-loglevel','error','-filter_threads','2','-i',str(name),'-vf',filters,'-frames:v','1','-pix_fmt','rgb24','-compression_level','1','-threads','1',str(still)],check=True)
   files += [f"file '{still.name}'",'option framerate 24',f'duration {n/24:.8f}']
  files += [f"file '{still.name}'",'option framerate 24']
  (path/'frames').write_text('\n'.join(files)+'\n')
  subprocess.run(['ffmpeg','-nostdin','-hide_banner','-loglevel','error','-y','-f','concat','-safe','0','-i',str(path/'frames'),'-i',str(wav),'-filter_threads','3','-vf','fps=24,format=yuv420p,fade=t=in:d=0.35,fade=t=out:st=19.35:d=.625'.replace('=.625','=0.625'),'-c:v','libx264','-threads','4','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-t','20','-movflags','+faststart',str(dest)],check=True)
