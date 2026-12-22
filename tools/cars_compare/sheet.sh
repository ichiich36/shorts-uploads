#!/bin/bash
# sheet.sh <ordner> <out.jpg> [breite] [spalten] : Kontaktbogen
montage $1/*.jpg -resize ${3:-420}x -tile ${4:-5}x -geometry +6+6 $2
