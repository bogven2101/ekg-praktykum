"""Builds src/data/*.txt from the OOREP SQL dump (github.com/nondeterministic/oorep, GPL v3).
Usage: python3 make_data.py /path/to/oorep.sql.gz"""
import sys,gzip,base64,collections,json,os
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),"../src/data")
SRC=os.path.join(OUT,"..")
T={k:[] for k in("mmchapter","mmsection","remedy","rubric","rubricremedy")};cur=None
for l in gzip.open(sys.argv[1],"rt",encoding="utf-8"):
    if cur is not None:
        if l.startswith("\\."):cur=None;continue
        cur.append([None if x=="\\N" else x.replace("\\n","\n").replace("\\t"," ").replace("\\\\","\\") for x in l.rstrip("\n").split("\t")])
    elif l.startswith("COPY public."):cur=T.get(l[12:].split(" ")[0])
rub=[r for r in T["rubric"] if r[0]=="publicum"]
rr=collections.defaultdict(dict);freq=collections.Counter()
for a,i,m,w,_ in T["rubricremedy"]:
    if a=="publicum":
        rr[i][m]=max(int(w),rr[i].get(m,0));freq[m]+=1
info={r[0]:r for r in T["remedy"]}
order=[k for k,_ in sorted(freq.items(),key=lambda x:(-x[1],int(x[0])))]
boer={m[3]:m for m in T["mmchapter"]}
order+=sorted((k for k in boer if k and k not in freq),key=int)
idx={k:i for i,k in enumerate(order)}
ids={r[1] for r in rub};kids=collections.defaultdict(list)
for r in rub:kids[r[2] if r[2] in ids and r[2]!=r[1] else None].append(r)
lines=[];b=bytearray();path={}
def vi(n):
    while n>127:b.append(n&127|128);n>>=7
    b.append(n)
def walk(r,d,par):
    full=r[5];seg=(full[len(par)+2:] if par and full.startswith(par+", ") else r[6] or full).replace("\n"," ").strip()
    i=len(lines);n=len(rr[r[1]])
    if full not in path or n>path[full][1]:path[full]=(i,n)
    lines.append(chr(48+d)+seg)
    v=sorted((idx[m],w) for m,w in rr[r[1]].items());vi(len(v));p=0
    for m,w in v:vi((m-p)*3+w-1);p=m
    for k in kids[r[1]]:walk(k,d+1,full)
sys.setrecursionlimit(9999)
for r in sorted(kids[None],key=lambda r:r[5]):walk(r,0,"")
sec=collections.defaultdict(list)
for s in T["mmsection"]:sec[s[1]].append(s)
B=[]
for k in order:
    if k not in boer:continue
    c=boer[k];B.append([idx[k],c[2],[[s[5] or "",(s[6] or "").strip()] for s in sorted(sec[c[0]],key=lambda s:int(s[0]))]])
def put(n,x):
    z=base64.b64encode(gzip.compress(x,9,mtime=0)).decode();open(os.path.join(OUT,n),"w").write(z);print(n,len(x),len(z))
put("rub.txt","\n".join(lines).encode());put("rem.txt",bytes(b));put("boer.txt",json.dumps(B,ensure_ascii=False,separators=(",",":")).encode())
json.dump([[info[k][1],info[k][2]] for k in order],open(os.path.join(OUT,"rems.json"),"w"),ensure_ascii=False,separators=(",",":"))
C=[]
for l in open(os.path.join(SRC,"rubr.txt"),encoding="utf-8"):
    l=l.strip()
    if not l:continue
    if l[0]=="#":C.append(l[1:].split("|")+[[]])
    else:u,e,*o=l.split("|");C[-1][3].append([path[e][0],u,path[e][1]]+[path[x][0] for x in o])
json.dump(C,open(os.path.join(OUT,"cur.json"),"w"),ensure_ascii=False,separators=(",",":"))
print(len(lines),"rubrics",len(order),"remedies",len(B),"boericke",sum(len(c[3]) for c in C),"curated")
