'use strict';
const assert=require('node:assert/strict'),H=require('./model.js');
let pass=0;
function test(name,f){f();console.log('PASS '+name);pass++;}
function near(a,b,rtol=1e-9,atol=1e-12){assert.ok(Math.abs(a-b)<=atol+rtol*Math.abs(b),a+' != '+b);}
const p={...H.defaults,noise:0,misalign:0,offset:0};
test('Elementary charge and independent SI benchmark',()=>{assert.equal(H.e,1.602176634e-19);near(H.ideal(p).VH,-1.872452722338229,1e-12);near(H.tensor(p,0).rho0,0.00462334005515612,1e-9);});
test('Electron/hole signs',()=>{assert.ok(H.ideal(p).VH<0);assert.ok(H.ideal({...p,sample:'p'}).VH>0);});
test('Hall voltage odd in current and field',()=>{const v=H.ideal(p).VH;near(H.ideal(p,-p.I,p.B).VH,-v);near(H.ideal(p,p.I,-p.B).VH,-v);near(H.ideal(p,-p.I,-p.B).VH,v);});
test('Zero current or field gives zero Hall voltage',()=>{near(H.ideal(p,0,p.B).VH,0);near(H.ideal(p,p.I,0).VH,0);});
test('Inverse thickness, density; linear current and field',()=>{const v=H.ideal(p).VH;near(H.ideal({...p,t:p.t*2}).VH,v/2);near(H.ideal({...p,logN:p.logN+1}).VH,v/10);near(H.ideal(p,2*p.I,2*p.B).VH,4*v);});
test('One carrier rhoXX independent of B',()=>{near(H.tensor(p,5).rhoXX,H.tensor(p,0).rhoXX);});
test('Two carrier tensor inversion reproduces direct matrix relation',()=>{let m={...p,...H.presets.mixed};const B=3.2,r=H.tensor(m,B);near(r.sxx*r.rhoXX+r.sxy*r.rhoYX,1);near(-r.sxx*r.rhoYX+r.sxy*r.rhoXX,0);assert.ok(r.MR>0);});
test('Two-carrier weak field and high-field limits',()=>{const m={...p,...H.presets.mixed},r=H.tensor(m,1e-7);near(r.rhoYX/1e-7,r.RH,1e-9);const hi=H.tensor(m,1e7);near(hi.rhoYX/1e7,1/(H.e*(hi.p-hi.n)),1e-8);assert.ok(r.RH<0);assert.ok(r.p>r.n);});
test('Perfect compensation has zero Hall response when mobilities equal',()=>{const r=H.tensor({...p,sample:'mixed',logN:16,logP:16,muN:1000,muP:1000},3);near(r.rhoYX,0);near(r.RH,0);});
test('Four-polarity estimator rejects DC offset and longitudinal pickup within meter quantization',()=>{const q={...p,misalign:5,offset:3};const r=H.reversal(q,5,.3,H.random(5));near(r.VH,H.ideal(q,5,.3).VH,0,.0005);near(r.VB,r.VH,0,.001);assert.ok(Math.abs(r.pp-r.VH)>1);});
test('Zero-field resistivity via longitudinal reversal',()=>{const r=H.reversal(p,5,1,H.random(1));near(r.rho,H.tensor(p,0).rho0,1e-5);});
test('Noiseless sweep recovers n-type density and mobility',()=>{const a=Array.from({length:11},(_,i)=>H.reversal(p,5,i/10,H.random(i)));const f=H.infer(p,a);assert.equal(f.resolved,true);near(f.density,1e16,2e-4);near(f.mu,1350,2e-4);assert.ok(f.r2>.999999);});
test('Noiseless sweep recovers p-type density and mobility',()=>{const q={...p,sample:'p'},a=Array.from({length:11},(_,i)=>H.reversal(q,5,i/10,H.random(i)));const f=H.infer(q,a);near(f.density,1e16,2e-4);near(f.mu,450,2e-4);assert.ok(f.RH>0);});
test('Regression known linear dataset',()=>{const a=[0,.2,.4,.6,1].map(B=>({B,VH:2*B+3})),f=H.fit(a);near(f.slope,2);near(f.intercept,3);near(f.r2,1);});
test('Insufficient or constant fields reject regression',()=>{assert.equal(H.fit([{B:1,VH:1}]),null);assert.equal(H.fit([1,2,3].map(VH=>({B:1,VH}))),null);});
test('Zero slope gives unresolved carrier type',()=>{const a=[0,.5,1].map(B=>({B,VH:0,I:5,rho:1}));assert.equal(H.infer(p,a).resolved,false);});
test('Seeded noise reproducible and changes with seed',()=>{const q={...p,noise:.1};assert.deepEqual(H.reversal(q,5,1,H.random(77)),H.reversal(q,5,1,H.random(77)));assert.notDeepEqual(H.reversal(q,5,1,H.random(77)),H.reversal(q,5,1,H.random(78)));});
test('Dataset fingerprint permits I/B reversal but rejects geometry and seed changes',()=>{assert.equal(H.fingerprint(p),H.fingerprint({...p,I:-p.I,B:-p.B}));assert.notEqual(H.fingerprint(p),H.fingerprint({...p,t:1}));assert.notEqual(H.fingerprint(p),H.fingerprint({...p,seed:7}));});
console.log(pass+' physics/model tests passed.');
