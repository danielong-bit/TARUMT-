// Offline diffuse probe baker. The dependency-free Node frontend validates scene.json
// and streams a compact numerical input to this C++17 renderer. All radiance is linear.
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <iomanip>
#include <iostream>
#include <limits>
#include <stdexcept>
#include <vector>
using namespace std;

constexpr double PI = 3.14159265358979323846, EPS = 1e-5, FAR = 1e20;
struct V {
    double x=0, y=0, z=0;
    double operator[](int a) const { return a==0?x:a==1?y:z; }
    V operator+(V b) const { return {x+b.x, y+b.y, z+b.z}; }
    V operator-(V b) const { return {x-b.x, y-b.y, z-b.z}; }
    V operator*(V b) const { return {x*b.x, y*b.y, z*b.z}; }
    V operator*(double s) const { return {x*s, y*s, z*s}; }
};
istream& operator>>(istream& in, V& v) { return in >> v.x >> v.y >> v.z; }
static double dot(V a,V b) { return a.x*b.x+a.y*b.y+a.z*b.z; }
static V axis(int a) { return a==0?V{1,0,0}:a==1?V{0,1,0}:V{0,0,1}; }
static V low(V a,V b) { return {min(a.x,b.x), min(a.y,b.y), min(a.z,b.z)}; }
static V high(V a,V b) {return {max(a.x,b.x), max(a.y,b.y), max(a.z,b.z)}; }
static double luminance(V v) { return dot(v,{.2126,.7152,.0722}); }
struct Rng {
    uint32_t state;
    // Per-probe streams keep generation independent of loop order and thread count.
    double unit() {
        uint32_t x=(state+=0x9e3779b9u);
        x=(x^(x>>16))*0x7feb352du; x=(x^(x>>15))*0x846ca68bu; x^=x>>16;
        return (double(x)+.5)/4294967296.;
    }
};
static double radicalInverse(uint32_t n) {
    n=(n<<16)|(n>>16);
    n=((n&0x55555555u)<<1)|((n&0xaaaaaaaau)>>1);
    n=((n&0x33333333u)<<2)|((n&0xccccccccu)>>2);
    n=((n&0x0f0f0f0fu)<<4)|((n&0xf0f0f0f0u)>>4);
    n=((n&0x00ff00ffu)<<8)|((n&0xff00ff00u)>>8);
    return double(n)/4294967296.;
}
static V cosineRay(V n, double u, double v) {
    // Analytic orthonormal frame for an axis-aligned surface.
    const double r=sqrt(u), phi=2*PI*v;
    const double a=r*cos(phi), b=r*sin(phi), c=sqrt(1-u);
    if(n.y) return {a, c*n.y, b};
    if(n.x) return {c*n.x, a, b};
    return {a, b, c*n.z};
}
struct Ray {
    V p,d,inv;
    static double inverse(double d) {return d==0?0:1./d;}
    Ray(V p,V d):p(p),d(d),inv{inverse(d.x),inverse(d.y),inverse(d.z)}{}
};
struct Box {
    V lo{FAR,FAR,FAR}, hi{-FAR,-FAR,-FAR}, albedo;
    bool contains(V p) const {
        for(int a=0;a<3;++a) if(p[a]<lo[a]-EPS || p[a]>hi[a]+EPS) return false;
        return true;
    }
    // Return the entrance distance and outward normal. A BVH parent may
    // enclose the ray origin, so negative entrance distances are permitted.
    bool intersect(const Ray& ray,double limit,double& nearT,V& normal) const {
        nearT=-FAR; double farT=limit; int entryAxis=0;
        for(int a=0;a<3;++a) {
            if(ray.d[a]==0) {
                if(ray.p[a]<lo[a]||ray.p[a]>hi[a]) return false;
                continue;
            }
            double t0=(lo[a]-ray.p[a])*ray.inv[a], t1=(hi[a]-ray.p[a])*ray.inv[a];
            if(t0>t1) swap(t0,t1);
            if(t0>nearT) {nearT=t0;entryAxis=a;}
            farT=min(farT,t1);
            if(farT<nearT||farT<EPS) return false;
        }
        normal=axis(entryAxis)*(ray.d[entryAxis]>0?-1.:1.);
        return nearT<limit;
    }
};
struct Hit { double t=FAR; V normal,albedo; };
struct Node { Box box; int first=0,last=0,left=-1,right=-1; };
struct Scene {
    V sun,sunColor,sky,ground;
    vector<Box> boxes;
    vector<Node> nodes;
    int build(int begin,int end) {
        const int idx=int(nodes.size()); nodes.emplace_back();
        Node node; node.first=begin;node.last=end;
        Box centres;
        for(int i=begin;i<end;++i) {
            const auto& b=boxes[i];
            node.box.lo=low(node.box.lo,b.lo);node.box.hi=high(node.box.hi,b.hi);
            V c=(b.lo+b.hi)*.5;centres.lo=low(centres.lo,c);centres.hi=high(centres.hi,c);
        }
        if(end-begin>4) {
            V s=centres.hi-centres.lo; int a=(s.x>s.y?0:1); if(s.z>s[a]) a=2;
            const int mid=(begin+end)/2;
            stable_sort(boxes.begin()+begin,boxes.begin()+end,[a](auto& l,auto& r){
                return l.lo[a]+l.hi[a]<r.lo[a]+r.hi[a];
            });
            node.left=build(begin,mid);node.right=build(mid,end);
        }
        nodes[idx]=node;return idx;
    }
    bool traverse(int idx,const Ray& ray,Hit& hit,bool shadow) const {
        auto& nd=nodes[idx]; double t; V n;
        if(!nd.box.intersect(ray,hit.t,t,n)) return false;
        if(nd.left>=0) {
            const bool l=traverse(nd.left,ray,hit,shadow);
            if(l&&shadow) return true;
            return traverse(nd.right,ray,hit,shadow)||l;
        }
        bool found=false;
        for(int i=nd.first;i<nd.last;++i) {
            auto& b=boxes[i];
            if(!b.intersect(ray,hit.t,t,n)||t<EPS) continue;
            hit={t,n,b.albedo}; found=true;
            if(shadow) break;
        }
        return found;
    }
    bool cast(const Ray& r,Hit& h,bool shadow=false) const {
        if(r.d.y<0) {
            double groundT=-r.p.y/r.d.y;
            if(groundT>EPS) {
                h={groundT,{0,1,0},ground};
                if(shadow) return true;
            }
        }
        if(!nodes.empty()) traverse(0,r,h,shadow);
        return h.t<FAR;
    }
    // Samples inside a solid are moved to the nearest clear point along
    // +/-X or +/-Z (including overlaps). The output still uses nominal cells.
    V exterior(V p) const {
        double best=FAR; V result=p;
        for(V d:{V{1,0,0},V{-1,0,0},V{0,0,1},V{0,0,-1}}) {
            V q=p; const int a=d.x?0:2;
            for(size_t i=0;i<=boxes.size();++i) {
                bool moved=false;
                for(const auto& b:boxes) if(b.contains(q)) {
                    const double end=d[a]>0?b.hi[a]:b.lo[a];
                    q=q+d*(abs(end-q[a])+.08); moved=true;
                }
                if(!moved) break;
            }
            double dist=dot(q-p,q-p);
            if(dist==0) return p;
            if(dist<best) {best=dist;result=q;}
        }
        return result;
    }
};
struct Stats {
    uint64_t paths=0, segments=0, shadows=0, relocated=0;
    array<double,13> energy{};
    array<uint64_t,13> reached{};
};
static V integrate(const Scene& s, V p, V d, int maxBounce, Rng& rng,Stats& stats) {
    V L{}, weight{1,1,1};
    ++stats.paths;
    for(int depth=0;depth<=maxBounce;++depth) {
        ++stats.segments; ++stats.reached[depth];
        Hit hit;
        if(!s.cast({p,d},hit)) {
            V skyTerm=weight*s.sky;
            stats.energy[depth]+=luminance(skyTerm);
            L=L+skyTerm;
            break;
        }
        if(depth==maxBounce) break;
        p=p+d*hit.t+hit.normal*(4*EPS);
        // Lambert BRDF = albedo/pi. Cosine-weighted PDF = cos(theta)/pi;
        // those factors cancel for the path continuation, not the sun sample.
        weight=weight*hit.albedo;
        double cosine=dot(hit.normal,s.sun);
        if(cosine>0) {
            ++stats.shadows; Hit blocker;
            if(!s.cast({p,s.sun},blocker,true)) {
                V sunTerm=weight*s.sunColor*(cosine/PI);
                stats.energy[depth+1]+=luminance(sunTerm);
                L=L+sunTerm;
            }
        }
        if(weight.x==0 && weight.y==0 && weight.z==0) break;
        const double u=rng.unit(),v=rng.unit();
        d=cosineRay(hit.normal,u,v);
    }
    return L; // Estimated E/pi. No direct primary sun: the runtime supplies that.
}
int main() {
    ios::sync_with_stdio(false);
    int nx,nz,spp,bounces,nBoxes; uint32_t seed;
    double xmin,zmin,xmax,zmax,y; Scene scene;
    if(!(cin>>xmin>>zmin>>xmax>>zmax>>nx>>nz>>y>>spp>>bounces>>seed>>
        scene.sun>>scene.sunColor>>scene.sky>>scene.ground>>nBoxes)) return 2;
    if(nx<2||nx>512||nz<2||nz>512||spp<1||spp>65536||bounces<0||bounces>12||
       nBoxes<0||nBoxes>50000||scene.sun.y<=0||y<=0) return 2;
    scene.sun=scene.sun*(1/sqrt(dot(scene.sun,scene.sun)));
    for(int k=0;k<nBoxes;++k) {
        Box b;
        if(!(cin>>b.lo>>b.hi>>b.albedo)) return 2;
        scene.boxes.push_back(b);
    }
    if(nBoxes) scene.build(0,nBoxes);
    Stats stats;
    cout<<fixed<<setprecision(6)<<"{\"rgb\":[";
    for(int j=0;j<nz;++j) for(int i=0;i<nx;++i) {
        V requested{xmin+(xmax-xmin)*i/(nx-1),y,zmin+(zmax-zmin)*j/(nz-1)};
        V p=scene.exterior(requested);
        if(dot(p-requested,p-requested)>0) ++stats.relocated;
        uint32_t idx=j*nx+i;
        Rng rng{seed^((idx+1)*0xa511e9b3u)};
        double rotate=rng.unit(); V sum{};
        for(int k=0;k<spp;++k) {
            double v=radicalInverse(k)+rotate; if(v>=1) v-=1;
            V dir=cosineRay({0,1,0},(k+.5)/spp,v);
            sum=sum+integrate(scene,p,dir,bounces,rng,stats);
        }
        V rgb=sum*(1./spp);
        if(idx) cout<<',';
        cout<<rgb.x<<','<<rgb.y<<','<<rgb.z;
    }
    cout<<"],\"stats\":{\"paths\":"<<stats.paths<<",\"segments\":"<<stats.segments
        <<",\"shadowRays\":"<<stats.shadows<<",\"relocated\":"<<stats.relocated<<",\"boxes\":"<<nBoxes
        <<",\"pathsByDepth\":[";
    for(int k=0;k<=bounces;++k) {if(k) cout<<',';cout<<stats.reached[k];}
    cout<<"],\"meanLuminanceByDepth\":["<<setprecision(9);
    for(int k=0;k<=bounces;++k) {if(k) cout<<',';cout<<stats.energy[k]/stats.paths;}
    cout<<"]}}\n";
}
