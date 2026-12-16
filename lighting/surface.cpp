// C++17 offline triangle-BVH diffuse surface integrator. Binary input after
// the ASCII header: little-endian floats [A.xyz,B.xyz,C.xyz,reflectance.rgb,floor].
#include <algorithm>
#include <array>
#include <atomic>
#include <cmath>
#include <cstdint>
#include <iomanip>
#include <iostream>
#include <limits>
#include <stdexcept>
#include <thread>
#include <vector>
#ifdef _WIN32
#include <fcntl.h>
#include <io.h>
#endif
using namespace std;
constexpr double PI=3.14159265358979323846, FAR=1.e30, EPS=.00001;
constexpr int BOUNCES=5;
struct V {
    double x=0,y=0,z=0;
    double operator[](int i) const {return i==0?x:i==1?y:z;}
    V operator+(V b) const{return {x+b.x,y+b.y,z+b.z};}
    V operator-(V b) const{return {x-b.x,y-b.y,z-b.z};}
    V operator*(V b) const{return {x*b.x,y*b.y,z*b.z};}
    V operator*(double f) const{return {x*f,y*f,z*f};}
};
istream& operator>>(istream& in,V& a){return in>>a.x>>a.y>>a.z;}
inline double dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
inline V cross(V a,V b){return {a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
inline V unit(V a){return a*(1/sqrt(dot(a,a)));}
inline V mn(V a,V b){return {min(a.x,b.x),min(a.y,b.y),min(a.z,b.z)};}
inline V mx(V a,V b){return {max(a.x,b.x),max(a.y,b.y),max(a.z,b.z)};}
inline double luma(V a){return dot(a,{.2126,.7152,.0722});}

struct RNG {
    uint32_t s;
    double next(){
        auto x=(s+=0x9e3779b9u);
        x=(x^(x>>16))*0x7feb352du;x=(x^(x>>15))*0x846ca68bu;x^=x>>16;
        return (double(x)+.5)/4294967296.;
    }
};
double radical(uint32_t n){
    n=(n<<16)|(n>>16);
    n=((n&0x55555555u)<<1)|((n&0xaaaaaaaau)>>1);
    n=((n&0x33333333u)<<2)|((n&0xccccccccu)>>2);
    n=((n&0x0f0f0f0fu)<<4)|((n&0xf0f0f0f0u)>>4);
    n=((n&0x00ff00ffu)<<8)|((n&0xff00ff00u)>>8);
    return double(n)/4294967296.;
}
V cosine(V n,double u,double v){
    const double r=sqrt(u),phi=2*PI*v;
    const V t=unit(cross(abs(n.y)<.99?V{0,1,0}:V{0,0,1},n));
    return t*(r*cos(phi))+cross(n,t)*(r*sin(phi))+n*sqrt(1-u);
}
struct Ray {
    V p,d,inv;
    Ray(V p,V d):p(p),d(d),inv{d.x?1/d.x:FAR,d.y?1/d.y:FAR,d.z?1/d.z:FAR}{}
};
struct Bounds {
    V lo{FAR,FAR,FAR},hi{-FAR,-FAR,-FAR};
    void extend(V v){lo=mn(lo,v);hi=mx(hi,v);}
    void add(const Bounds& b){lo=mn(lo,b.lo);hi=mx(hi,b.hi);}
    double area() const{V v=hi-lo;return v.x*v.y+v.y*v.z+v.x*v.z;}
    bool intersects(const Ray& r,double limit) const {
        const V a=(lo-r.p)*r.inv,b=(hi-r.p)*r.inv,near=mn(a,b),far=mx(a,b);
        return max(max(near.x,near.y),max(near.z,EPS))<=min(min(far.x,far.y),min(far.z,limit));
    }
};
struct Tri {
    V a,ab,ac,n,rho;bool floor;
    double distance(const Ray& ray) const {
        const V p=cross(ray.d,ac);
        const double det=dot(ab,p);
        if(abs(det)<1e-13)return FAR;
        const double inv=1/det;
        const V t=ray.p-a;
        const double u=dot(t,p)*inv;
        if(u<0||u>1)return FAR;
        const V q=cross(t,ab);const double v=dot(ray.d,q)*inv;
        if(v<0||u+v>1)return FAR;
        const double hit=dot(ac,q)*inv;
        return hit>EPS?hit:FAR;
    }
};
struct Item {Bounds bounds;V center;int id;};
struct Node { Bounds bounds; int first=0,end=0,axis=0,left=-1,right=-1; };
struct Hit {double t=FAR;const Tri* tri=nullptr;};
struct Lamp { V position,rgb;double radius,decay; };
struct Scene {
    vector<Tri> tris;vector<Node> nodes;
    V sun,sunRGB,sky;vector<Lamp> lamps;
    // Binned surface-area heuristic, not median splitting: a very broad ground
    // plane and tiny rods / pavers must not share every traversal branch.
    int build(vector<Item>& items,int first,int end,int depth=0){
        int id=(int)nodes.size();nodes.emplace_back();
        Node node;node.first=first;node.end=end;
        Bounds c;
        for(int i=first;i<end;i++){node.bounds.add(items[i].bounds);c.extend(items[i].center);}
        if(end-first>4&&depth<54){
            constexpr int N=12;
            double best=(end-first-1)*node.bounds.area();int split=-1;
            for(int axis=0;axis<3;axis++){
                const double extent=c.hi[axis]-c.lo[axis];if(extent<1e-8)continue;
                Bounds bins[N];int count[N]={};
                for(int i=first;i<end;i++){
                    const int b=min(N-1,int((items[i].center[axis]-c.lo[axis])*(N/extent)));
                    bins[b].add(items[i].bounds);++count[b];
                }
                Bounds acc;double left[N];int n=0;
                for(int b=0;b<N;b++){acc.add(bins[b]);n+=count[b];left[b]=n?acc.area()*n:0;}
                n=0;acc=Bounds{};
                for(int b=N-1;b>0;--b){
                    acc.add(bins[b]);n+=count[b];if(!n||n==end-first)continue;
                    double cost=left[b-1]+n*acc.area();
                    if(cost<best){best=cost;node.axis=axis;split=b;}
                }
            }
            if(split>=0){
                int a=node.axis;const double scale=N/(c.hi[a]-c.lo[a]);
                const auto mid=partition(items.begin()+first,items.begin()+end,[&](const Item& v){
                    return int((v.center[a]-c.lo[a])*scale)<split;
                });
                int k=(int)(mid-items.begin());
                if(k>first&&k<end){
                    node.left=build(items,first,k,depth+1);node.right=build(items,k,end,depth+1);
                }
            }
        }
        nodes[id]=node;return id;
    }
    void prepare(){
        vector<Item> items;items.reserve(tris.size());
        for(size_t i=0;i<tris.size();++i){
            auto& t=tris[i];Bounds b;b.extend(t.a);b.extend(t.a+t.ab);b.extend(t.a+t.ac);
            // Padding gives vertical projection rays a robust parallel-axis slab test.
            const V d{1e-8,1e-8,1e-8};b.lo=b.lo-d;b.hi=b.hi+d;
            items.push_back({b,(b.lo+b.hi)*.5,int(i)});
        }
        nodes.reserve(tris.size());build(items,0,int(items.size()));
        vector<Tri> ordered;ordered.reserve(tris.size());
        for(auto& item:items)ordered.push_back(tris[item.id]);
        tris.swap(ordered);
    }
    template<bool any=false,bool floor=false> Hit cast(const Ray& r,double limit=FAR) const{
        int stack[64],top=0;stack[top++]=0;Hit h;h.t=limit;
        while(top){
            const Node& nd=nodes[stack[--top]];
            if(!nd.bounds.intersects(r,h.t))continue;
            if(nd.left>=0){
                const bool neg=r.d[nd.axis]<0;
                stack[top++]=neg?nd.left:nd.right;
                stack[top++]=neg?nd.right:nd.left;
            }else for(int i=nd.first;i<nd.end;++i){
                const auto& tri=tris[i];
                if(floor&&!tri.floor)continue;
                double t=tri.distance(r);
                if(t<h.t){h={t,&tri};if(any)return h;}
            }
        }
        return h;
    }
};
struct Stats {
    array<uint64_t,BOUNCES+1> reached{};
    array<double,BOUNCES+1> energy{};
    uint64_t shadows=0,escape=0,localShadows=0;double lampEnergy=0;
    void add(const Stats& s){
        for(int i=0;i<=BOUNCES;i++){reached[i]+=s.reached[i];energy[i]+=s.energy[i];}
        shadows+=s.shadows;escape+=s.escape;localShadows+=s.localShadows;lampEnergy+=s.lampEnergy;
    }
};
V trace(const Scene& sc,V p,V d,RNG& rng,Stats& stats){
    V light{},weight{1,1,1};
    for(int k=0;k<=BOUNCES;++k){
        ++stats.reached[k];
        const auto h=sc.cast({p,d});
        if(!h.tri){
            const V v=weight*sc.sky;
            light=light+v;stats.energy[k]+=luma(v);
            if(k==0)++stats.escape;
            break;
        }
        if(k==BOUNCES)break;
        // Two-sided diffuse triangles. Orient geometric normal to the path.
        const V n=dot(h.tri->n,d)>0?h.tri->n*(-1):h.tri->n;
        p=p+d*h.t+n*(EPS*5);weight=weight*h.tri->rho;
        const double cosSun=dot(n,sc.sun);
        // Only secondary surfaces sample the sun: direct sun is live and shadow mapped.
        if(cosSun>0){
            ++stats.shadows;
            if(!sc.cast<true>({p,sc.sun}).tri){
                const V v=weight*sc.sunRGB*(cosSun/PI);
                light=light+v;stats.energy[k+1]+=luma(v);
            }
        }
        // The Bayu fixtures follow Three's range/decay law. Only add their
        // *indirect* contribution, shadow-tested no farther than the bulb.
        for(const auto& lamp:sc.lamps){
            V delta=lamp.position-p;
            const double d2=dot(delta,delta);
            if(d2>=lamp.radius*lamp.radius||d2<1e-10||dot(delta,n)<=0)continue;
            const double dist=sqrt(d2);V toLamp=delta*(1./dist);
            ++stats.localShadows;
            if(sc.cast<true>({p,toLamp},dist-EPS).tri)continue;
            const double q=d2/(lamp.radius*lamp.radius),falloff=1-q*q;
            const double gain=dot(n,toLamp)*falloff*falloff/(PI*max(.01,pow(dist,lamp.decay)));
            const V v=weight*lamp.rgb*gain;
            light=light+v;stats.energy[k+1]+=luma(v);stats.lampEnergy+=luma(v);
        }
        const double u=rng.next(),v=rng.next();d=cosine(n,u,v);
    }
    return light;
}
struct Cell { V pos,rgb,normal{0,1,0}; Stats stats; };
int run(){
    int count,spp,threads,ncharts,nprobes,nlamps;uint32_t seed;Scene sc;
    if(!(cin>>count>>spp>>threads>>seed>>sc.sun>>sc.sunRGB>>sc.sky>>ncharts>>nprobes>>nlamps)||
       !count||count<0||count>3000000||spp<1||spp>65536||threads<1||threads>32||ncharts<0||ncharts>12||
       nprobes<0||nprobes>100000||nlamps<0||nlamps>128||bool(ncharts)==bool(nprobes))return 2;
    for(int i=0;i<nlamps;++i){
        Lamp l;
        if(!(cin>>l.position>>l.rgb>>l.radius>>l.decay)||l.radius<=0||l.decay<=0)return 2;
        sc.lamps.push_back(l);
    }
    sc.sun=unit(sc.sun);
    vector<Cell> cells;
    for(int j=0;j<ncharts;j++){
        double x0,z0,x1,z1,floor;int w,h;
        if(!(cin>>x0>>z0>>x1>>z1>>w>>h>>floor)||!isfinite(floor)||x1<=x0||z1<=z0||w<2||h<2||w>1024||h>1024)return 2;
        for(int y=0;y<h;y++)for(int x=0;x<w;x++){
            Cell cell;cell.pos={x0+(x+.5)*(x1-x0)/w,floor+.36,z0+(y+.5)*(z1-z0)/h};cells.push_back(cell);
        }
    }
    // Order is shared by the JS packer and the GPU's signed-axis lookup.
    const array<V,6> axes={V{1,0,0},V{-1,0,0},V{0,1,0},V{0,-1,0},V{0,0,1},V{0,0,-1}};
    for(int i=0;i<nprobes;++i){
        V p;if(!(cin>>p))return 2;
        for(auto& n:axes){Cell cell;cell.pos=p;cell.normal=n;cells.push_back(cell);}
    }
    if(cin.get()!='\n')return 2;
    sc.tris.reserve(count);
    for(int i=0;i<count;i++){
        float v[13];if(!cin.read((char*)v,sizeof(v)))return 2;
        for(float f:v)if(!isfinite(f))return 2;
        const V a{v[0],v[1],v[2]},b{v[3],v[4],v[5]},c{v[6],v[7],v[8]};
        const V rho{v[9],v[10],v[11]},n=cross(b-a,c-a);
        if(dot(n,n)<1e-20)continue;
        if(min({rho.x,rho.y,rho.z})<0||max({rho.x,rho.y,rho.z})>1)return 2;
        sc.tris.push_back({a,b-a,c-a,unit(n),rho,v[12]>0});
    }
    sc.prepare();
    double floorMin=FAR,floorMax=-FAR;
    if(ncharts)for(auto& cell:cells){
        auto h=sc.cast<false,true>({cell.pos,{0,-1,0}});
        if(!h.tri||h.t>.43)throw runtime_error("Surface texel misses the walking surface");
        cell.pos.y-=h.t;floorMin=min(floorMin,cell.pos.y);floorMax=max(floorMax,cell.pos.y);
        cell.pos.y+=5*EPS;
    }
    atomic<int> next{0};
    auto job=[&]{
        for(;;){
            int i=next.fetch_add(1);if(i>=(int)cells.size())return;
            auto& cell=cells[i];
            RNG rng{seed^((i+1)*0xa511e9b3u)};
            const double rotation=rng.next();V total{};
            for(int k=0;k<spp;k++){
                double v=radical(k)+rotation;if(v>=1)v-=1;
                const V d=cosine(cell.normal,(k+.5)/spp,v);
                total=total+trace(sc,cell.pos,d,rng,cell.stats);
            }
            cell.rgb=total*(1./spp);
        }
    };
    vector<thread> pool;
    for(int i=1;i<threads;i++)pool.emplace_back(job);
    job();
    for(auto& t:pool)t.join();
    Stats sum;
    cout<<fixed<<setprecision(7)<<"{\"rgba\":[";
    for(size_t i=0;i<cells.size();i++){
        const auto& cell=cells[i];sum.add(cell.stats);if(i)cout<<',';
        cout<<cell.rgb.x<<','<<cell.rgb.y<<','<<cell.rgb.z<<','<<double(cell.stats.escape)/spp;
    }
    cout<<"],\"stats\":{\"triangles\":"<<sc.tris.size()<<",\"bvhNodes\":"<<sc.nodes.size()
        <<",\"floorY\":";
    if(ncharts)cout<<'['<<floorMin<<','<<floorMax<<']';else cout<<"null";
    cout<<",\"probes\":"<<nprobes<<",\"lamps\":"<<nlamps
        <<",\"lampShadowRays\":"<<sum.localShadows<<",\"meanIndirectLampLuminance\":"<<setprecision(10)<<sum.lampEnergy/sum.reached[0]
        <<",\"texels\":"<<cells.size()
        <<",\"paths\":"<<sum.reached[0]<<",\"shadowRays\":"<<sum.shadows<<",\"pathsByDepth\":[";
    for(int i=0;i<=BOUNCES;i++){if(i)cout<<',';cout<<sum.reached[i];}
    cout<<"],\"meanLuminanceByDepth\":["<<setprecision(10);
    for(int i=0;i<=BOUNCES;i++){if(i)cout<<',';cout<<sum.energy[i]/sum.reached[0];}
    cout<<"]}}\n";return 0;
}
int main(){
#ifdef _WIN32
    _setmode(_fileno(stdin),_O_BINARY);
#endif
    ios::sync_with_stdio(false);cin.tie(nullptr);
    try{return run();}catch(const exception& e){cerr<<e.what()<<'\n';return 1;}
}
