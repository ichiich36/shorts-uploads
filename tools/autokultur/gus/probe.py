import os,sys,json,base64,wave,urllib.request,urllib.error
voice,name,stil,text=sys.argv[1:5]
K=[k for k in ("GEMINI_KEY_ATUO_DMAX","Fly_Gemini_API_Key","Bau_Gemini_API_Key","DEFAULT_GEMINI_API_KEY","GEMINI_KEY_BODY_ICHI") if k in os.environ]
b={"contents":[{"parts":[{"text":(stil+" " if stil else "")+text}]}],"generationConfig":{"responseModalities":["AUDIO"],"speechConfig":{"voiceConfig":{"prebuiltVoiceConfig":{"voiceName":voice}}}}}
for m in ("gemini-3.8-flash-tts","gemini-3.1-flash-tts-preview"):
  for k in K:
    try: d=json.load(urllib.request.urlopen(urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent",data=json.dumps(b).encode(),headers={"Content-Type":"application/json","x-goog-api-key":os.environ[k]}),timeout=100))
    except urllib.error.HTTPError as x: print(name,m,x.code); continue
    except Exception as x: print(name,m,type(x).__name__); continue
    c=d["candidates"][0]
    if "content" not in c: print(name,c.get("finishReason")); continue
    w=wave.open(name+".wav","wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(base64.b64decode(c["content"]["parts"][0]["inlineData"]["data"])); w.close(); print(name,m,"ok"); sys.exit()
