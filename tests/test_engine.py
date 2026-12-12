import os
import unittest
import json
import subprocess
import sys
import math
from app.engine import calculate

class Engine(unittest.TestCase):
    def exact(self,s,expected,deg=False):
        self.assertEqual(calculate(s,deg)['text'],expected,s)

    def approx(self,s,expected,deg=False):
        v=calculate(s,deg)['text'].removeprefix('≈ ')
        self.assertAlmostEqual(float(v),expected,places=8,msg=s)

    def test_priority(self):
        for s,want in [('2+3*4','14'),('(2+3)×4','20'),('-2^2','-4'),('2^3^2','512'),('2^-3','1/8'),('1/3+1÷6','1/2'),('0.1+0.2','3/10'),('1.2e-6','3/2500000'),('1E3','1000')]:
            self.exact(s,want)

    def test_factorial(self):
        self.exact('4!+(2+1)!','30')
        self.exact('0!','1')
        self.exact('sqrt(16)!','24')

    def test_angles(self):
        for s,v in [('sin(π/2)',1),('cos(pi)',-1),('tan(pi/4)',1),('asin(1)',math.pi/2),('acos(0)',math.pi/2),('atan(1)',math.pi/4)]:
            self.approx(s,v)
        for s,v in [('sin(30)',.5),('cos(180)',-1),('tan(45)',1),('asin(1)',90),('acos(1)',0),('atan(1)',45)]:
            self.approx(s,v,True)
        with self.assertRaises(ValueError):
            calculate('tan(90)',True)

    def test_logs_roots(self):
        for s,v in [('ln(e)',1),('φ',1.618033988749895),('log(9,3)',2),('log(1000)',3),('root(-27,3)',-3),('sqrt(9/4)',1.5)]:
            if s=='sqrt(9/4)':
                self.exact(s,'3/2')
            else:
                self.approx(s,v)

    def test_complex(self):
        self.exact('sqrt(-1)','≈ 1i')
        self.exact('(2+3*i)^2','≈ -5 + 12i')
        self.approx('abs(3+4*i)',5)

    def test_calculus(self):
        for s,v in [('diff(x^3,2)',12),('diff(50*x^2,0)',0),('diff(sin(x),0)',1),('integral(sin(x),0,pi)',2),('integral(x^2,1,0)',-1/3)]:
            self.approx(s,v)
        self.approx('diff(sin(x),0)',math.pi/180,True)

    def test_matrices(self):
        self.exact('det([[1,2],[3,4]])','-2')
        self.exact('inv([[1,2],[3,4]])','[[-2, 1], [3/2, -1/2]]')
        self.exact('transpose([[1,2]])','[[1], [2]]')
        self.exact('[[1,2],[3,4]]*[[5],[6]]','[[17], [39]]')
        self.exact('2*[[1,2]]+[[3,4]]','[[5, 8]]')

    def test_solve(self):
        self.exact('2*x+3=5','x = 1')
        self.exact('solve(x^2-5*x+6)','x = 2, 3')
        self.exact('x^2+1=0','x = ± 1i')
        self.exact('x=x','Alla x')
        self.exact('x=x+1','Ingen lösning')
        self.assertTrue(calculate('x^3=1')['text'].startswith('x ≈'))

    def test_graph(self):
        points=calculate('plot(1/x)')['points']
        self.assertEqual(len(points),801)
        self.assertIsNone(points[400])
        self.assertEqual(points[440],1)

    def test_reject(self):
        for s in ['__import__("os")','open(1)','x.__class__','(1).real','True','1//2','lambda x:x','[1,2]','[[1],[2,3]]','1/0','0^0','log(5,1)','sqrt()','2^10000000','fact(1001)','9'*513,'diff(abs(x),0)','inv([[1,1],[1,1]])','x^9=0','solve(1/x)','1e-50000','10!^10000','tan(π/2)','1.2!','sin(x)=0']:
            with self.subTest(s=s),self.assertRaises((ValueError,SyntaxError,ArithmeticError,TypeError)):
                calculate(s)

    def test_worker(self):
        for s in ('1+1','x^4=1','1/0','system(1)'):
            p=subprocess.run([sys.executable,'-I','app/engine.py'],input=json.dumps([s,False]),text=True,capture_output=True,timeout=7,env=dict(os.environ,OPENBLAS_NUM_THREADS='1'))
            self.assertIn('text' if s in ('1+1','x^4=1') else 'error',json.loads(p.stdout))
