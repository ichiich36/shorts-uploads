# Build: python3 build.py <episode dir> <out.mp4>
# subs -> mix -> 4 parallel render parts -> concat -> mux with subtitles + loudnorm -14 LUFS; checks length > 62 s.
import sys, os, subprocess, json
HERE=os.path.dirname(os.path.abspath(__file__)); ep=os.path.abspath(sys.argv[1]); out=os.path.abspath(sys.argv[2])
def run(c): print('>',' '.join(c[:4])); subprocess.run(c,check=True)
run(['python3',os.path.join(HERE,'subs.py'),ep])
run(['python3',os.path.join(HERE,'audio.py'),ep])
sys.path.insert(0,HERE); sys.argv=['x','none']
TM=json.load(open(os.path.join(ep,'timing.json'))); DUR=TM['sents'][-1][1]+1.2; NF=int(DUR*30)
P=4; cuts=[NF*k//P for k in range(P+1)]
procs=[subprocess.Popen(['python3',os.path.join(ep,'film.py'),'part',str(cuts[k]),str(cuts[k+1])]) for k in range(P)]
for p in procs: p.wait(); assert p.returncode==0
lst=os.path.join(ep,'parts.txt'); open(lst,'w').write(''.join(f"file 'part_{cuts[k]}.mp4'\n" for k in range(P)))
run(['ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i',lst,'-c','copy',os.path.join(ep,'silent.mp4')])
run(['ffmpeg','-y','-loglevel','error','-i',os.path.join(ep,'silent.mp4'),'-i',os.path.join(ep,'mix.wav'),
     '-filter_complex',f"[0:v]ass={os.path.join(ep,'subs.ass')},format=yuv420p[v];[1:a]loudnorm=I=-14:TP=-1.5:LRA=11,volume=2.3dB,apad=whole_dur={DUR},aformat=sample_rates=48000[a]",
     '-map','[v]','-map','[a]','-t',str(DUR),'-c:v','libx264','-crf','19','-preset','medium','-c:a','aac','-b:a','192k','-movflags','+faststart',out])
d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',out],capture_output=True,text=True).stdout)
for k in range(P): os.remove(os.path.join(ep,f'part_{cuts[k]}.mp4'))
print('DONE',out,round(d,2),'s','OK' if d>62 else 'TOO SHORT (<62 s)')
