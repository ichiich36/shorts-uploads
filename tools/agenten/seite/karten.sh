#!/bin/bash
# Schneidet die festen Karteikarten-Bilder (720x480, ohne Titel und Untertitel) aus den schönsten Szenen.
# Aufruf im Repo-Ordner. Neues Bild: Video, Sekunde und Ausschnitt (Breite, x, y als Anteil) ändern.
set -e
b() { ffmpeg -v error -y -ss "$3" -i "videos/$2" -frames:v 1 -vf "crop=iw*$4:iw*$4*2/3:iw*$5:ih*$6,scale=720:480:flags=lanczos" -q:v 3 "tools/agenten/seite/karten/$1.jpg"; }
b bau HowItWasBuilt_24_Neuschwanstein.mp4 64 1 0 0.212
b autos HowCarsWork_Part25_TireLight.mp4 61.5 0.92 0 0.299
b flugzeug HowPlanesWork_Part15_FuelDump_Day.mp4 58.2 1 0 0.29
b tech Vergleich_01_Land_Cruiser_1960_vs_Today.mp4 0.1 1 0 0.36
b body HowBodyWorks_Part17_Goosebumps.mp4 61.2 1 0 0.285
b it IT_10_When_Your_RAM_Is_Full_RPG.mp4 1 1 0 0.49
