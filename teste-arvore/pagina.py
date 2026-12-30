"""Monta index.html (página de teste) a partir de modelo.html + arvore.json."""
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
dados = open('arvore.json').read()
open('index.html', 'w').write(open('modelo.html').read().replace('/*DADOS*/null', dados))
