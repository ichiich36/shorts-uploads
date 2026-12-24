"""Bau-Stimme (Gemini Sadachbia, reiner Text) in 4 kurzen Stuecken: python3 vo.py -> roh.N.wav, voice0.wav. Fertige Stuecke werden nicht neu geholt."""
import sys,os,json,base64,wave,urllib.request,urllib.error,numpy as np
sys.path.insert(0,'/home/user/shorts-uploads/tools/cars_compare');from stimme_gemini import lies,putzen
L=json.load(open('script.json'))['lines'];B=[L[0:4],L[4:7],L[7:10],L[10:14]];Y=[]
for i,b in enumerate(B):
    p=f'roh.{i}.wav'
    if not os.path.exists(p):
        q={"contents":[{"parts":[{"text":"\n".join(b)}]}],"generationConfig":{"responseModalities":["AUDIO"],"speechConfig":{"voiceConfig":{"prebuiltVoiceConfig":{"voiceName":"Sadachbia"}}}}}
        r=urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent",data=json.dumps(q).encode(),headers={"Content-Type":"application/json","x-goog-api-key":os.environ["Bau_Gemini_API_Key"]})
        try:d=json.load(urllib.request.urlopen(r,timeout=150))
        except urllib.error.HTTPError as x:sys.exit(f'{p} {x.code} {x.read()[:400]}')
        a=d["candidates"][0]["content"]["parts"][0]["inlineData"];raw=base64.b64decode(a["data"])
        if "wav" in a["mimeType"]:open(p,'wb').write(raw)
        else:
            w=wave.open(p,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(24000);w.writeframes(raw);w.close()
    y=putzen(lies(p));print(p,'%.1f s'%(len(y)/24000));Y+=[y,np.zeros(int(.42*24000))]
y=np.concatenate(Y[:-1]);w=wave.open('voice0.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(24000);w.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes());w.close();print('gesamt %.1f s'%(len(y)/24000))
