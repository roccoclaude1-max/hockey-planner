import re,json,sys
c=open('originales/citaciones-original.html',encoding='utf-8').read()
p=open('originales/pizarra-original.html',encoding='utf-8').read()
p,k1=re.subn(r'<script src="\./[^"]*ffmpeg\.min\.js"[^>]*></script>','',p)
p,k2=re.subn(r'Media cancha: ON</button>','Media cancha: OFF</button>',p,count=1)
bridge=open('bridge.js',encoding='utf-8').read()
tail='renderConcepts();\n})();'
idx=p.rfind(tail); assert idx>0
p=p[:idx]+'renderConcepts();\n'+bridge+'\n})();'+p[idx+len(tail):]
print('ffmpeg tag removed:',k1,'| half label fixed:',k2)
open('js/embedded-citaciones.js','w',encoding='utf-8').write('window.HTML_CITACIONES='+json.dumps(c,ensure_ascii=False)+';\n')
open('js/embedded-pizarra.js','w',encoding='utf-8').write('window.HTML_PIZARRA='+json.dumps(p,ensure_ascii=False)+';\n')
