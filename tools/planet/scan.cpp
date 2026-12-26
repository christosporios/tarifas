// Reads boxes out of the OpenStreetMap planet file on S3 (sorted: nodes, ways, relations) without keeping it.
//   g++ -O3 -std=c++17 scan.cpp -lz -lpthread -o /tmp/scan && /tmp/scan <url of planet-latest.osm.pbf on S3> <its size in bytes> /tmp/greece.jsonl <west> <south> <east> <north> [another box ...]
// Then: raw.mjs.
#include <zlib.h>
#include <cstdio>
#include <cstdint>
#include <cstring>
#include <string>
#include <vector>
#include <thread>
#include <mutex>
#include <atomic>
#include <algorithm>
#include <stdexcept>
#include <unistd.h>
using namespace std; typedef uint8_t u8; typedef uint64_t u64; typedef int64_t i64;
static string URL; static u64 SIZE; static const int THREADS=40;
struct Box{double w,s,e,n;}; static vector<Box> boxes;
static vector<u64> nodeBits, wayBits; static mutex outM; static FILE*out; static atomic<u64> nN,nW,nR,done_;
struct P{const u8*p,*e; bool more(){return p<e;} u64 v(){u64 r=0;int s=0;while(p<e){u8 b=*p++;r|=(u64)(b&127)<<s;if(!(b&128))return r;s+=7;}throw runtime_error("eof");}
 i64 z(){u64 u=v();return (i64)(u>>1)^-(i64)(u&1);} P sub(){u64 n=v(); if(n>(u64)(e-p))throw runtime_error("sub");P q{p,p+n};p+=n;return q;} void skip(int w){if(w==0)v();else if(w==2)sub();else if(w==1)p+=8;else if(w==5)p+=4;else throw runtime_error("wire");}};
static bool fetch(u64 a,u64 b,vector<u8>&buf){ b=min(b,SIZE); for(int t=0;t<8;t++){ buf.resize(b-a); char c[600]; snprintf(c,600,"curl -s -m 300 -r %llu-%llu '%s'",(unsigned long long)a,(unsigned long long)b-1,URL.c_str()); FILE*f=popen(c,"r"); size_t n=fread(buf.data(),1,b-a,f); pclose(f); if(n==b-a)return true; sleep(1+t);} fprintf(stderr,"lost %llu\n",(unsigned long long)a);return false;}
static const u8 MARK[]="\x0a\x07OSMData\x18";
static bool blobAt(const vector<u8>&b,size_t i,size_t&data,size_t&len){ if(i+4+11>b.size())return false; uint32_t h=b[i]<<24|b[i+1]<<16|b[i+2]<<8|b[i+3]; if(h>64||h<11||memcmp(&b[i+4],MARK,10))return false; P p{&b[i+14],&b[i+4]+h}; len=p.v(); data=i+4+h; return true;}
static size_t sync(const vector<u8>&b){ for(size_t i=0;i+20<b.size();i++){ const u8*q=(const u8*)memmem(&b[i],b.size()-i,MARK,10); if(!q)return SIZE_MAX; size_t k=q-&b[0]; if(k>=4){size_t d,l; if(blobAt(b,k-4,d,l)&&l<34000000)return k-4;} i=k;} return SIZE_MAX;}
static bool inflateBlob(const u8*p,size_t n,vector<u8>&o){ P q{p,p+n}; u64 raw=0; P z{0,0}; while(q.more()){u64 t=q.v(); if(t>>3==2)raw=q.v(); else if(t>>3==3)z=q.sub(); else if(t>>3==1){P s=q.sub();o.assign(s.p,s.e);return true;} else q.skip(t&7);} if(!z.p)throw runtime_error("not zlib"); o.resize(raw); uLongf L=raw; if(uncompress(o.data(),&L,z.p,z.e-z.p)!=Z_OK)throw runtime_error("zlib"); return true;}
static void js(string&s,P t){ s+='"'; for(;t.p<t.e;t.p++){u8 c=*t.p; if(c=='"'||c=='\\'){s+='\\';s+=c;} else if(c<32){char h[8];snprintf(h,8,"\\u%04x",c);s+=h;} else s+=c;} s+='"';}
static bool has(const vector<u64>&b,i64 id){u64 k=id>>6; return id>0&&k<b.size()&&(b[k]>>(id&63)&1);}
static void put(vector<u64>&b,i64 id){ __atomic_fetch_or(&b[id>>6],1ull<<(id&63),__ATOMIC_RELAXED);}
// first kind of element in a block: 1 node 2 way 3 relation
static int kindOf(const vector<u8>&o){ P q{o.data(),o.data()+o.size()}; while(q.more()){u64 t=q.v(); if(t>>3==2){P g=q.sub(); while(g.more()){u64 u=g.v(); int f=u>>3; if(f==1||f==2)return 1; if(f==3)return 2; if(f==4)return 3; g.skip(u&7);} } else q.skip(t&7);} return 0;}
static void block(const vector<u8>&o,string&s){
  vector<P> st; vector<P> groups; i64 gran=100,la0=0,lo0=0; P q{o.data(),o.data()+o.size()};
  while(q.more()){u64 t=q.v(); int f=t>>3; if(f==1){P x=q.sub(); while(x.more()){u64 u=x.v(); if(u>>3==1)st.push_back(x.sub()); else x.skip(u&7);}} else if(f==2)groups.push_back(q.sub()); else if(f==17)gran=q.v(); else if(f==19)la0=(i64)q.v(); else if(f==20)lo0=(i64)q.v(); else q.skip(t&7);}
  char c[96];
  for(P g:groups) while(g.more()){ u64 t=g.v(); int f=t>>3;
    if(f==2){ P d=g.sub(),ids{0,0},la{0,0},lo{0,0},kv{0,0}; while(d.more()){u64 u=d.v(); int k=u>>3; if(k==1)ids=d.sub(); else if(k==8)la=d.sub(); else if(k==9)lo=d.sub(); else if(k==10)kv=d.sub(); else d.skip(u&7);}
      i64 id=0,a=0,b=0; while(ids.more()){ id+=ids.z(); a+=la.z(); b+=lo.z(); double A=1e-9*(la0+gran*a),B=1e-9*(lo0+gran*b); bool in=false; for(auto&x:boxes) if(B>=x.w&&B<=x.e&&A>=x.s&&A<=x.n){in=true;break;}
        if(in){ put(nodeBits,id); nN++; snprintf(c,96,"{\"n\":%lld,\"at\":[%.7f,%.7f]",(long long)id,A,B); s+=c; }
        bool any=false; if(kv.p) while(kv.more()){u64 k=kv.v(); if(!k)break; u64 v=kv.v(); if(in){ s+=any?",":",\"t\":{"; any=true; js(s,st[k]); s+=':'; js(s,st[v]);}}
        if(in){ if(any)s+='}'; s+="}\n"; } } }
    else if(f==1){ throw runtime_error("plain node"); }
    else if(f==3){ P d=g.sub(),ks{0,0},vs{0,0},rf{0,0}; i64 id=0; while(d.more()){u64 u=d.v(); int k=u>>3; if(k==1)id=d.v(); else if(k==2)ks=d.sub(); else if(k==3)vs=d.sub(); else if(k==8)rf=d.sub(); else d.skip(u&7);}
      if(!rf.p)continue; bool in=false; i64 r=0; {P x=rf; while(x.more()){r+=x.z(); if(has(nodeBits,r)){in=true;break;}}} if(!in)continue; put(wayBits,id); nW++;
      snprintf(c,96,"{\"w\":%lld,\"r\":[",(long long)id); s+=c; r=0; bool any=false; while(rf.more()){r+=rf.z(); if(any)s+=','; any=true; s+=to_string(r);} s+="],\"t\":{"; any=false; if(ks.p)while(ks.more()){ if(any)s+=','; any=true; js(s,st[ks.v()]); s+=':'; js(s,st[vs.v()]); } s+="}}\n"; }
    else if(f==4){ P d=g.sub(),ks{0,0},vs{0,0},ro{0,0},me{0,0},ty{0,0}; i64 id=0; while(d.more()){u64 u=d.v(); int k=u>>3; if(k==1)id=d.v(); else if(k==2)ks=d.sub(); else if(k==3)vs=d.sub(); else if(k==8)ro=d.sub(); else if(k==9)me=d.sub(); else if(k==10)ty=d.sub(); else d.skip(u&7);}
      if(!me.p)continue; bool in=false; i64 r=0; {P x=me,y=ty; while(x.more()){r+=x.z(); u64 k=y.v(); if((k==0&&has(nodeBits,r))||(k==1&&has(wayBits,r))){in=true;break;}}} if(!in)continue; nR++;
      snprintf(c,96,"{\"rel\":%lld,\"m\":[",(long long)id); s+=c; r=0; bool any=false; while(me.more()){r+=me.z(); if(any)s+=','; any=true; s+="[\""; s+="nwr"[ty.v()]; s+="\","; s+=to_string(r); s+=','; js(s,st[ro.v()]); s+=']';} s+="],\"t\":{"; any=false; if(ks.p)while(ks.more()){ if(any)s+=','; any=true; js(s,st[ks.v()]); s+=':'; js(s,st[vs.v()]); } s+="}}\n"; }
    else g.skip(t&7); } }
static void range(u64 a,u64 b){ vector<u8> buf,o; if(!fetch(a,b+(2<<20),buf))exit(3); size_t i=sync(buf); string s; while(i!=SIZE_MAX&&a+i<b){ size_t d,l; if(!blobAt(buf,i,d,l)){fprintf(stderr,"chain broken %llu\n",(unsigned long long)(a+i));exit(4);} if(d+l>buf.size()){ vector<u8> x; if(!fetch(a+i,a+d+l,x))exit(3); inflateBlob(&x[d-i],l,o);} else inflateBlob(&buf[d],l,o); block(o,s); i=d+l; if(a+i>=SIZE)break; if(i+64>buf.size()&&a+i<b){fprintf(stderr,"short\n");exit(5);} }
  if(s.size()){lock_guard<mutex> L(outM); fwrite(s.data(),1,s.size(),out);} done_+=b-a; }
static void all(u64 a,u64 b){ const u64 J=48ull<<20; atomic<u64> next{a}; vector<thread> T; for(int k=0;k<THREADS;k++)T.emplace_back([&]{ for(;;){u64 x=next.fetch_add(J); if(x>=b)return; range(x,min(b,x+J)); if(((x-a)/J)%50==0){fprintf(stderr,"%.1f GB n%llu w%llu r%llu\n",done_/1e9,(unsigned long long)nN,(unsigned long long)nW,(unsigned long long)nR);} }}); for(auto&t:T)t.join(); }
static int kindAt(u64 at,u64*pos=0){ vector<u8> b,o; fetch(at,at+(3<<20),b); size_t i=sync(b),d,l; if(i==SIZE_MAX)return 9; blobAt(b,i,d,l); if(pos)*pos=at+i; if(d+l>b.size())return 9; inflateBlob(&b[d],l,o); return kindOf(o);}
static u64 border(int k){ u64 lo=0,hi=SIZE; while(hi-lo>(1<<20)){u64 m=(lo+hi)/2; int q=kindAt(m); if(q>=k)hi=m; else lo=m;} return lo; }
int main(int c,char**v){ URL=v[1]; SIZE=strtoull(v[2],0,10); out=fopen(v[3],"w"); for(int i=4;i+3<c;i+=4)boxes.push_back({atof(v[i]),atof(v[i+1]),atof(v[i+2]),atof(v[i+3])});
  nodeBits.assign(16000000000ull/64,0); wayBits.assign(2000000000ull/64,0);
  u64 W=border(2),R=border(3); fprintf(stderr,"ways from %.2f GB, relations from %.2f GB of %.2f\n",W/1e9,R/1e9,SIZE/1e9);
  // the borders overlap by a piece, so that nothing is missed: blocks hold one kind only, and doubles are dropped by whoever reads this
  all(0,W+(2<<20)); fprintf(stderr,"nodes done %llu\n",(unsigned long long)nN); all(W,R+(2<<20)); fprintf(stderr,"ways done %llu\n",(unsigned long long)nW); all(R,SIZE); fprintf(stderr,"all done %llu %llu %llu\n",(unsigned long long)nN,(unsigned long long)nW,(unsigned long long)nR); fclose(out); }
