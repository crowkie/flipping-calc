"""Small closed expression language. No Python execution or object access."""
import ast
import cmath as cm
import math
import re
from fractions import Fraction as Q
from operator import add, sub, mul, truediv

class Invalid(ValueError):
    pass

def require(ok, message="Ogiltigt uttryck eller argument"):
    if not ok:
        raise Invalid(message)

def real(x):
    require(not isinstance(x, list) and x.imag == 0, "Ett reellt tal krävs")
    return x.real

def integer(x, low, high):
    x = real(x)
    require(low <= x <= high and int(x) == x, f"Heltal mellan {low} och {high} krävs")
    return int(x)

def check(x):
    if isinstance(x, list):
        for v in x:
            check(v)
    elif isinstance(x, (int, Q)):
        require(max(x.numerator.bit_length(), x.denominator.bit_length()) < 12000, "För stort exakt tal")
    else:
        require(cm.isfinite(x), "Resultatet är inte ändligt")
    return x

def power(a,b):
    if not a:
        require(b != 0, "0^0 är odefinierat")
    if isinstance(a,(int,Q)) and not b.imag and b.real == int(b.real):
        n = integer(b,-10000,10000)
        require(max(a.numerator.bit_length(),a.denominator.bit_length())*abs(n)<24000,"För stor potens")
        return Q(a)**n
    return complex(a)**complex(b)

def eliminate(a, inverse=False):
    n=len(a)
    require(n == len(a[0]), "Matrisen måste vara kvadratisk")
    rows=[row+[Q(i==j) for j in range(n)] for i,row in enumerate(a)]
    det=Q(1)
    for i in range(n):
        k=max(range(i,n),key=lambda j:abs(rows[j][i]))
        if i!=k:
            rows[i],rows[k]=rows[k],rows[i]
            det=-det
        p=rows[i][i]
        if not p:
            require(not inverse,"Singulär matris")
            return Q(0)
        det=check(det*p)
        rows[i]=check([v/p for v in rows[i]])
        for j in range(n):
            if j!=i:
                rows[j]=check([x-rows[j][i]*y for x,y in zip(rows[j],rows[i])])
    return [r[n:] for r in rows] if inverse else det

OPS={ast.Add:add,ast.Sub:sub,ast.Mult:mul,ast.Div:truediv,ast.Pow:power}
def binary(op,a,b):
    ma,mb=isinstance(a,list),isinstance(b,list)
    if not (ma or mb):
        return check(op(a,b))
    if ma and mb:
        if op==mul:
            require(len(a[0])==len(b),"Fel dimensioner för matrisprodukt")
            return check([[sum(x*y for x,y in zip(r,c)) for c in zip(*b)] for r in a])
        require(op in (add,sub) and len(a)==len(b) and len(a[0])==len(b[0]),"Oförenliga matriser")
        return check([[op(x,y) for x,y in zip(r,s)] for r,s in zip(a,b)])
    if mb:
        require(op==mul)
        a,b=b,a
    require(op in (mul,truediv))
    return check([[op(x,b) for x in r] for r in a])

def parse(source):
    require(isinstance(source,str) and 0<len(source)<=512,"Skriv 1–512 tecken")
    s=source.strip().translate(str.maketrans({'π':'pi','φ':'phi','×':'*','÷':'/','−':'-','^':'**'}))
    # Turn a postfix factorial into an explicit call, including f(...)!
    while '!' in s:
        i=s.index('!')
        t=s[:i].rstrip()
        m=re.search(r'(?:[0-9]+(?:\.[0-9]*)?|[a-zA-Z]+)$',t)
        if t.endswith(')'):
            depth=1
            j=len(t)-1
            while j and depth:
                j-=1
                depth+=(t[j]==')')-(t[j]=='(')
            require(not depth)
            while j and t[j-1].isalpha():
                j-=1
        else:
            require(m and (m.start()==0 or t[m.start()-1] in ' +-*/(,['),"Använd fact(...) här")
            j=m.start()
        s=t[:j]+'fact('+t[j:]+')'+s[i+1:]
    require(re.fullmatch(r'[A-Za-z0-9 .+*/(),\[\]=\-]+',s),"Otillåtet tecken")
    if '=' in s:
        require(s.count('=')==1)
        if s.startswith('solve(') and s.endswith(')'):
            s=s[6:-1]
        l,r=s.split('=')
        s=f'solve(({l})-({r}))'
    root=ast.parse(s,mode='eval').body
    require(sum(1 for _ in ast.walk(root))<=180,"Uttrycket är för långt")
    return root,s

def integrate(f,a,b):
    # Adaptive Simpson, seeded with multiple intervals to limit aliasing.
    def step(l,r,u,v,w,area,eps,d):
        m=(l+r)/2
        y,z=f((l+m)/2),f((m+r)/2)
        left=(m-l)*(u+4*y+v)/6
        right=(r-m)*(v+4*z+w)/6
        err=left+right-area
        if abs(err)<=15*eps:
            return left+right+err/15
        require(d>0,"Integralen konvergerar inte")
        return step(l,m,u,y,v,left,eps/2,d-1)+step(m,r,v,z,w,right,eps/2,d-1)
    total=0.
    for i in range(17):
        l,r=a+(b-a)*i/17,a+(b-a)*(i+1)/17
        u,v,w=f(l),f((l+r)/2),f(r)
        area=(r-l)*(u+4*v+w)/6
        total+=step(l,r,u,v,w,area,1e-11*(1+abs(area)),16)
    return total

def fmt(v):
    if isinstance(v,list):
        return '['+', '.join(map(fmt,v))+']'
    if isinstance(v,(Q,int)):
        return str(v)
    if not v.imag:
        return format(v.real,'.13g')
    return (format(v.real,'.13g') if v.real else '')+(' + ' if v.real and v.imag>0 else ' − ' if v.real else '')+format(abs(v.imag) if v.real else v.imag,'.13g')+'i'

def calculate(source,deg=False):
    tree,s=parse(source)
    scale=math.pi/180 if deg else 1.
    names={'pi':math.pi,'phi':(1+math.sqrt(5))/2,'e':math.e,'i':1j}
    def ev(t,x=None):
        def run(node):
            return ev(node,x)
        if isinstance(t,ast.Constant) and type(t.value) in (float,int):
            token=ast.get_source_segment(s,t)
            require(re.fullmatch(r'(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?',token))
            require(not re.search('[eE]',token) or abs(int(re.split('[eE]',token)[1]))<=1000)
            return check(Q(token))
        if isinstance(t,ast.Name):
            if t.id=='x' and x is not None:
                return x
            require(t.id in names,"Okänd variabel. Använd * för multiplikation.")
            return names[t.id]
        if isinstance(t,ast.List):
            require(0<len(t.elts)<=10 and all(isinstance(r,ast.List) and 0<len(r.elts)==len(t.elts[0].elts)<=10 for r in t.elts),"Använd [[1,2],[3,4]]")
            a=[[run(v) for v in r.elts] for r in t.elts]
            require(all(not isinstance(v,list) for r in a for v in r))
            return a
        if isinstance(t,ast.UnaryOp) and type(t.op) in (ast.USub,ast.UAdd):
            return binary(mul,Q(-1 if isinstance(t.op,ast.USub) else 1),run(t.operand))
        if isinstance(t,ast.BinOp) and type(t.op) in OPS:
            return binary(OPS[type(t.op)],run(t.left),run(t.right))
        require(isinstance(t,ast.Call) and isinstance(t.func,ast.Name) and not t.keywords and t.args)
        name=t.func.id
        if name in ('diff','integral'):
            require(x is None)
            f=lambda p:ev(t.args[0],p)
            args=[float(real(run(v))) for v in t.args[1:]]
            if name=='integral':
                require(len(args)==2)
                a,b=args
                if a==b:
                    return 0.
                whole=integrate(f,a,b)
                m=a+(b-a)*.417
                parts=integrate(f,a,m)+integrate(f,m,b)
                require(abs(whole-parts)<=1e-8*max(1,abs(parts)), "Osäker integral")
                return check(parts)
            require(len(args)==1)
            p=args[0]
            h=1e-3*max(1,abs(p))
            mid=f(p)
            previous=None
            for _ in range(10):
                a,b,c,d=f(p-h),f(p-h/2),f(p+h/2),f(p+h)
                left=(3*mid-4*b+a)/h
                right=(4*c-3*mid-d)/h
                slope=(8*(c-b)-(d-a))/(6*h)
                tol=1e-7*max(1,abs(slope))
                if previous is not None and abs(previous-slope)<tol and abs(left-right)<tol:
                    return check(slope)
                previous=slope
                h/=2
            raise Invalid("Osäker derivata vid punkten")
        args=list(map(run,t.args))
        a=args[0]
        if name in ('det','inv','transpose'):
            require(len(args)==1 and isinstance(a,list))
            return list(map(list,zip(*a))) if name=='transpose' else eliminate(a,name=='inv')
        require(not any(isinstance(v,list) for v in args))
        if name=='log' and len(args)==2:
            b=real(args[1])
            require(b>0 and b!=1,"Ogiltig bas")
            return check(cm.log(a)/math.log(b))
        if name=='root' and len(args)==2:
            n=integer(args[1],1,1000)
            if not a.imag and a.real<0 and n%2:
                return -float(-a.real)**(1/n)
            return check(complex(a)**(1/n))
        require(len(args)==1)
        if name in ('sin','cos','tan'):
            if not a.imag and ((deg and a.real%90==0) or (not deg and abs(a.real)<=1000 and a.real%(math.pi/2)==0)):
                k=int((a.real%360)/90) if deg else int(a.real/(math.pi/2))%4
                require(name!='tan' or k%2==0,"Tangens är odefinierad")
                return Q({'sin':[0,1,0,-1],'cos':[1,0,-1,0],'tan':[0]*4}[name][k])
            z=a*scale
            require(name!='tan' or z.imag or abs(cm.cos(z))>1e-15,"Tangens är odefinierad")
            return check(getattr(cm,name)(z))
        if name in ('asin','acos','atan'):
            return check(getattr(cm,name)(a)/scale)
        if name=='sqrt' and isinstance(a,Q) and a>=0:
            q=Q(math.isqrt(a.numerator),math.isqrt(a.denominator))
            if q*q==a:
                return q
        funcs={'ln':cm.log,'log':cm.log10,'sqrt':cm.sqrt,'exp':cm.exp,'abs':abs,
               'fact':lambda v:Q(math.factorial(integer(v,0,1000)))}
        require(name in funcs,"Okänd funktion")
        return check(funcs[name](a))

    if isinstance(tree,ast.Call) and isinstance(tree.func,ast.Name) and tree.func.id in ('plot','solve'):
        require(len(tree.args)==1 and not tree.keywords)
        expr=tree.args[0]
        if tree.func.id=='plot':
            data=[]
            errors=0
            for k in range(-400,401):
                try:
                    value=float(real(ev(expr,k/40)))
                    data.append(value if math.isfinite(value) else None)
                except (ArithmeticError,ValueError,TypeError):
                    errors+=1
                    data.append(None)
            require(errors<801,"Inga reella punkter i intervallet")
            return dict(text="Graf  •  x ∈ [−10, 10]",points=data)
        def poly(t):
            if not any(isinstance(n,ast.Name) and n.id=='x' for n in ast.walk(t)):
                v=ev(t)
                require(not isinstance(v,list))
                return [v]
            if isinstance(t,ast.Name):
                return [Q(0),Q(1)]
            if isinstance(t,ast.UnaryOp) and type(t.op) in (ast.USub,ast.UAdd):
                return [(-v if isinstance(t.op,ast.USub) else v) for v in poly(t.operand)]
            require(isinstance(t,ast.BinOp) and type(t.op) in OPS,"Använd polynom i x")
            a,b=poly(t.left),poly(t.right)
            op=OPS[type(t.op)]
            if op in (add,sub):
                n=max(len(a),len(b))
                return check([op(u,v) for u,v in zip(a+[Q(0)]*(n-len(a)),b+[Q(0)]*(n-len(b)))])
            if op==truediv:
                require(len(b)==1)
                return check([v/b[0] for v in a])
            def product(p,q):
                require(len(p)+len(q)<=10,"Högst grad 8")
                r=[Q(0)]*(len(p)+len(q)-1)
                for i,u in enumerate(p):
                    for j,v in enumerate(q):
                        r[i+j]+=u*v
                return check(r)
            if op==mul:
                return product(a,b)
            require(len(b)==1)
            r=[Q(1)]
            for _ in range(integer(b[0],0,8)):
                r=product(r,a)
            return r
        p=poly(expr)
        while len(p)>1 and not p[-1]:
            p.pop()
        if len(p)==1:
            return dict(text="Ingen lösning" if p[0] else "Alla x")
        if len(p)==2:
            v=-p[0]/p[1]
            return dict(text=('x = ' if isinstance(v,Q) else 'x ≈ ')+fmt(check(v)))
        if len(p)==3 and all(isinstance(c,Q) for c in p):
            c,b,a=p
            disc=b*b-4*a*c
            q=Q(math.isqrt(abs(disc.numerator)),math.isqrt(disc.denominator))
            if q*q==abs(disc):
                if disc>=0:
                    return dict(text="x = "+", ".join(fmt(v) for v in sorted({(-b+q)/(2*a),(-b-q)/(2*a)})))
                re_part=-b/(2*a)
                im_part=abs(q/(2*a))
                return dict(text="x = "+(fmt(re_part)+" " if re_part else "")+"± "+fmt(im_part)+"i")
        import numpy as np
        roots=np.roots([complex(v) for v in reversed(p)])
        require(len(roots)==len(p)-1)
        for z in roots:
            require(abs(sum(complex(c)*complex(z)**i for i,c in enumerate(p)))<1e-7*max(1,sum(abs(complex(c))*abs(complex(z))**i for i,c in enumerate(p))),"Osäkra rötter")
        return dict(text='x ≈ '+', '.join(fmt(check(complex(z))) for z in roots))
    v=ev(tree)
    def exact(a):
        return all(map(exact,a)) if isinstance(a,list) else isinstance(a,(int,Q))
    return dict(text=('' if exact(v) else '≈ ')+fmt(v))

if __name__=='__main__':
    import json,sys
    if sys.platform!="win32":
        import resource
        resource.setrlimit(resource.RLIMIT_CPU,(4,5))
        resource.setrlimit(resource.RLIMIT_AS,(768*1024**2,)*2)
    try:
        out=calculate(*json.load(sys.stdin))
        require(len(out['text'])<16000,"För långt svar")
    except Invalid as exc:
        out=dict(error=str(exc))
    except ZeroDivisionError:
        out=dict(error="Division med noll. Snyggt försök.")
    except Exception:
        out=dict(error="Kontrollera syntax, talområde och argument.")
    print(json.dumps(out,allow_nan=False))
