"""Generate self-contained passage schemas from the existing frozen v1 pack/dialogue shapes."""
import copy,json,sys
from pathlib import Path
root=Path(__file__).resolve().parents[1]
def read(n):return json.loads((root/'schemas'/n).read_text())
def record(p):return {'type':'object','additionalProperties':False,'required':list(p),'properties':p}
def integer(m,n=0):return {'type':'integer','minimum':n,'maximum':m}
def array(items,m,n=0):return {'type':'array','minItems':n,'maxItems':m,'items':items}
def string(pattern,m,n=1):return {'type':'string','pattern':pattern,'minLength':n,'maxLength':m}
def schema(title,body):return {'$schema':'https://json-schema.org/draft/2020-12/schema','title':title,**body}
version={'const':'1.0.0'}
sid=string(r'^studio\.[0-9a-f]{48}$',55,55)
lineid=string(r'^[a-z][a-z0-9._-]{0,63}$(?![\s\S])',64)
speaker=string(r'^[A-Za-z0-9_-]{1,24}$(?![\s\S])',24)
text={'type':'string','minLength':1,'maxLength':512}
source=record({'schemaVersion':version,'passageId':sid,'turns':array(record({'id':lineid,'speaker':speaker,'text':text}),8,1)})
source['properties']['turns']['uniqueItems']=True
old=read('editorial-confirmation-v1.schema.json')
confirm=copy.deepcopy(old)
confirm['title']='KotobaBridge passage confirmation v1'
sel=confirm['properties']['selections']['items'];sel['properties']['lineId']=lineid;sel['required'].append('lineId')
pack=read('game-pack-v1.schema.json')
for k in ['$schema','title']:pack.pop(k,None)
pack['properties']['packId']=sid
pack['properties']['lines']['maxItems']=8
pack['properties']['lines']['items']['properties']['id']=lineid
pack['properties']['stats']['properties']['lines']['maximum']=8
pack['properties']['stats']['properties']['sourceUtf16']['maximum']=3072
pack['properties']['stats']['properties']['hints']['maximum']=2048
pack['properties']['stats']['properties']['candidates']['maximum']=4096
pack['properties']['lines']['uniqueItems']=True
dialogue=read('dialogue-analysis-v1.schema.json')
defs=dialogue.pop('$defs')
for k in ['$schema','title']:dialogue.pop(k,None)
dialogue['properties']['turns']['maxItems']=8
dialogue['properties']['exchanges']['maxItems']=7
review=record({'lineId':lineid,'linkedHints':integer(256),'ambiguousHints':integer(256),'overlappingHints':integer(256),'unmatchedSentences':integer(512)})
packet=record({'schemaVersion':version,'kind':{'const':'editorial-passage-packet'},'packetDigest':old['properties']['packetDigest'],'pack':pack,'dialogue':dialogue,'review':array(review,8,1)})
packet['$defs']=defs
packet['properties']['review']['uniqueItems']=True
# The count must agree across the three parallel arrays. The runtime still
# authoritatively checks IDs, exact source, spans, digest and total UTF-16.
def size(n):return {'minItems':n,'maxItems':n}
packet['allOf']=[]
for n in range(1,9):
 packet['allOf'].append({'if':{'properties':{'pack':{'properties':{'stats':{'properties':{'lines':{'const':n}}}}}}},'then':{'properties':{
  'pack':{'properties':{'lines':size(n),'stats':{'properties':{'sourceUtf16':{'minimum':n,'maximum':min(3072,512*n)},'hints':{'maximum':256*n},'candidates':{'maximum':512*n}}}}},
  'dialogue':{'properties':{'turns':size(n),'exchanges':{'maxItems':n-1}}},'review':size(n)}}})

for name,value in [('passage-source-v1.schema.json',schema('KotobaBridge passage source v1',source)),('passage-confirmation-v1.schema.json',confirm),('passage-packet-v1.schema.json',schema('KotobaBridge passage packet v1',packet))]:
 out=root/'schemas'/name;encoded=json.dumps(value,ensure_ascii=False,indent=2)+'\n'
 if '--check' in sys.argv:
  assert out.read_text()==encoded,name
 else:out.write_text(encoded)
print('Passage schemas generated/verified')
