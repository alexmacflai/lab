import re,sys,os,base64
src,dst=sys.argv[1],sys.argv[2]
s=open(src+'/espeak-ng.js',encoding='utf8').read()
d=open(src+'/espeak-ng.data','rb').read()
m=re.search(r'files:\[(\{filename:"[^\]]+)\]',s)
fs=re.findall(r'\{filename:"([^"]+)",start:(\d+),end:(\d+)\}',m.group(1))
def keep(f):
    b=f.split('espeak-ng-data/')[1]
    return b in('en_dict','intonations','phondata','phonindex','phontab') or b.startswith('lang/gmw/en') or b.startswith('voices/!v/')
out=bytearray(); man=[]
for f,b,e in fs:
    if not keep(f): continue
    st=len(out); out+=d[int(b):int(e)]; man.append('{filename:"%s",start:%d,end:%d}'%(f,st,len(out)))
s2=s[:m.start(1)]+','.join(man)+s[m.end(1):]
n=s2.count('remote_package_size:%d'%len(d)); 
s2=s2.replace('remote_package_size:%d'%len(d),'remote_package_size:%d'%len(out))
print('kept',len(man),'bytes',len(out),'size refs',n, [x for x in re.findall(r'\b%d\b'%len(d),s2)])
os.makedirs(dst,exist_ok=True)
open(dst+'/espeak-ng.js','w',encoding='utf8').write(s2)
# the data travels as text, so that any static host serves it
open(dst+'/espeak-ng-data.js','w').write('export default "'+base64.b64encode(bytes(out)).decode()+'";\n')
