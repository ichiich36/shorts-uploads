# Vorlage IT-Kanal: "What happens when you type a URL?"

Alis festgelegter Stil (14.12.2026). Jedes neue IT-Video ist eine Kopie dieses Ordners; Regeln in `channels/litwithin.md`.

```
node song.js                                   # Musik + Klicks + Stimme (vo/l1..l6.wav) -> out/music.wav
node engine/render.js sheet 0 40 24 6 --format 9:16
node engine/render.js video --format 9:16      # ~2,5 min
node engine/render.js mux --format 9:16        # -> out/browser_explainer-9x16.mp4
node engine/render.js verify
```
Ohne `--format` entsteht die 16:9-Fassung. `engine/` ist das animation-studio-Toolkit (nicht pro Video ändern).
