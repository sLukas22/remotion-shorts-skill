import sys,glob
from PIL import Image
f=sorted(glob.glob(sys.argv[1]+'/*.jpg'));n=int(sys.argv[3]) if len(sys.argv)>3 else 6;w=330;h=587
s=Image.new('RGB',(n*w,-(-len(f)//n)*h))
for i,x in enumerate(f): s.paste(Image.open(x).resize((w-4,h-4)),(i%n*w,i//n*h))
s.save(sys.argv[2],quality=88)
