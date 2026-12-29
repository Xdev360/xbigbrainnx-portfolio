import subprocess,numpy as np,librosa,soundfile as sf,json,os
F="/mnt/user-data/uploads/Downloads/Azulon Editing Pack/Sound Effects/Freelancers Pack/Music/Daruma Audio - "
out={}
for nm,nb,frm in(('Upbeat',32,24),('Fun',64,30)):
    y,sr=librosa.load(F+nm+'.wav',sr=32000,mono=True); t,b=librosa.beat.beat_track(y=y,sr=sr,units='time'); bt=float(np.median(np.diff(b))); m=librosa.feature.mfcc(y=y,sr=sr,hop_length=512); best=None
    for i in range(len(b)-nb-1):
        if b[i]<frm: continue
        a,c=int(b[i]*sr/512),int(b[i+nb]*sr/512); w=60; 
        if c+w>=m.shape[1]: break
        s=np.linalg.norm(m[1:,a-w//2:a+w]-m[1:,c-w//2:c+w]); best=min(best or (1e9,0),(s,i))
    i=best[1]; a,c=int(b[i]*sr),int(b[i+nb]*sr); x=y[a:c].copy(); n=int(.05*sr); f=np.linspace(0,1,n); x[-n:]=x[-n:]*np.sqrt(1-f)+y[a-n:a]*np.sqrt(f); h=int(.12*sr); z=np.concatenate([x[-h:],x,x[:h]]); z*=.8/np.abs(z).max(); k=nm.lower(); sf.write('/tmp/m.wav',z,sr); subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/m.wav','-b:a','64k',f'snd/m_{k}.mp3']); out[k]=dict(len=len(x)/sr,beat=len(x)/sr/nb); print(nm,'start',round(b[i],2),out[k],os.path.getsize(f'snd/m_{k}.mp3')//1024,'KB')
json.dump(out,open('music.json','w'))
