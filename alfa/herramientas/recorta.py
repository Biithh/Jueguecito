import sys
from PIL import Image
o,x0,y0,x1,y1,k=sys.argv[1],*map(int,sys.argv[2:7]); T=[]
for a in sys.argv[7:]:
    f,c=a.split(':'); im=Image.open(f)
    for i in c.split(','): i=int(i); T.append(im.crop((460*i+x0,y0,460*i+x1,y1)).resize(((x1-x0)*k,(y1-y0)*k),3))
n=min(4,len(T)); w,h=T[0].size; r=(len(T)+n-1)//n; q=Image.new('RGB',(w*n,h*r))
for i,t in enumerate(T): q.paste(t,(i%n*w,i//n*h))
q.save(o)
