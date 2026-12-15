# Browser Quest – 16-bit RPG short (30 s, 9:16)

How a browser loads a page, told as an RPG quest. Native 360×640 indexed framebuffer, ×3 nearest-neighbour to 1080×1920, 24 fps, sprites at 8 fps, all light/fog via 4×4 Bayer dithering. Fonts: Press Start 2P 24px, Silkscreen 16px (OFL, in fonts/).

- `px.py` framebuffer, palette, Bayer dither, pixel text, RPG windows
- `sprites.py` hero/elder/familiars/icons, `scenes.py` the six beats + transitions
- `python3 render.py` -> video_noaudio.mp4 + events.json (SFX cues)
- `python3 audio.py` -> mix.wav (chiptune bed + SFX + VO atempo 1.1, loudnorm -14)
- VO: Gemini TTS Charon (`python3 tts.py vo.txt vo.wav gemini-3.8-flash-tts Charon`, key GEMINI_KEY_ATUO_DMAX)
- mux: `ffmpeg -i video_noaudio.mp4 -i mix.wav -c:v copy -c:a aac -b:a 192k -shortest out.mp4`
- `python3 stills.py 5.0 12.2` -> /tmp/st.png contact sheet
