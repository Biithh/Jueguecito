"""Corta la foto de la base en 5 × 4 baldosas y saca la miniatura:  python trocea.py foto.png"""
import os, sys
from PIL import Image
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img', 'arte'); f = Image.open(sys.argv[1]).convert('RGBA')
if f.size != (6400, 4600): f = f.resize((6400, 4600), Image.LANCZOS)
for x in range(5):
    for y in range(4): f.crop((x*1280, y*1150, x*1280+1280, y*1150+1150)).save(os.path.join(A, 'ciudadela', f'{x}{y}.webp'), quality=82, method=6)
f.resize((640, 460), Image.LANCZOS).save(os.path.join(A, 'ciudadela-s.webp'), quality=80, method=6)
