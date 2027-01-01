from PIL import Image, ImageDraw, ImageFont
im=Image.open('s.png'); S=152; 
F=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',s)
coins="Faísca,Reinício,Módulo Extra,Upgrade,Sobrecarga,Formatação,Desfazer,Curto-Circuito,Vírus,Núcleo Puro,Apagador,Calibrador,Reboot,Backup,Continue".split(',')
books="Respingo,Ricochete,Miragem,Pacto de Sangue,Fantasma,Legião em Chamas".split(',')
cols=5; W=cols*S+40
rows=[('CURRENCY',[(n,i//8,i%8) for i,n in [(k if k<8 else k,c) for k,c in enumerate(coins)]])]
cells=[('CURRENCY',[(n,(k//8),(k%8)) for k,n in enumerate(coins)]),('PEDRAS, DO TIER 1 AO 20',[(f'T{k+1}',2+k//10,k%10) for k in range(20)]),('SUPORTES (6 DE EXEMPLO)',[(n,4,k) for k,n in enumerate(books)])]
H=30
for t,c in cells: H+=56+((len(c)+cols-1)//cols)*(S+28)
o=Image.new('RGB',(W,H),(20,19,34)); d=ImageDraw.Draw(o); y=24
for t,c in cells:
    d.text((20,y),t,font=F(26),fill=(33,230,255)); y+=48
    for k,(n,r,q) in enumerate(c):
        x=20+(k%cols)*S; yy=y+(k//cols)*(S+28)
        o.paste(im.crop((12+q*S,12+r*S,12+q*S+S,12+r*S+S)),(x,yy))
        w=d.textlength(n,font=F(15)); d.text((x+(S-8)/2-w/2+2,yy+S-2),n,font=F(15),fill=(220,220,240))
    y+=((len(c)+cols-1)//cols)*(S+28)+8
o.save('amostra-imagens.png'); print(o.size)
