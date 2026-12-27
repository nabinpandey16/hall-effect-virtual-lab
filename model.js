/* Hall bar model. SI calculations; UI uses cm^-3, cm²/Vs, mm, mA, T, mV. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.Hall=api;})(typeof globalThis==='object'?globalThis:this,()=>{
'use strict';
const e=1.602176634e-19;
const defaults={sample:'n',logN:16,muN:1350,logP:16,muP:450,t:0.5,w:4,L:8,I:5,B:0.3,misalign:0.75,offset:0.35,noise:0.025,seed:2026};
const presets={
 n:{name:'n-type semiconductor',sample:'n',logN:16,muN:1350,logP:16,muP:450},
 p:{name:'p-type semiconductor',sample:'p',logN:16,muN:1350,logP:16,muP:450},
 metal:{name:'Metal-like sample',sample:'n',logN:22,muN:50,logP:16,muP:450},
 mixed:{name:'Compensated semiconductor',sample:'mixed',logN:15.5,logP:16,muN:8000,muP:1000},
 mystery:{name:'Unknown sample',sample:'p',logN:15.8,muN:1350,logP:15.8,muP:550}
};
function carriers(p){return {n:p.sample==='p'?0:10**p.logN*1e6,p:p.sample==='n'?0:10**p.logP*1e6,un:p.muN*1e-4,up:p.muP*1e-4};}
function tensor(p,B=p.B){
 const {n,p:h,un,up}=carriers(p);
 const sn=e*n*un/(1+(un*B)**2),sp=e*h*up/(1+(up*B)**2);
 const sxx=sn+sp,sxy=B*(sp*up-sn*un),d=sxx*sxx+sxy*sxy;
 const rhoXX=sxx/d,rhoYX=sxy/d,rho0=1/(e*(n*un+h*up));
 const RH=(h*up*up-n*un*un)/(e*(n*un+h*up)**2);
 return {rhoXX,rhoYX,rho0,RH,n,p:h,un,up,sxx,sxy,MR:(rhoXX/rho0-1)*100};
}
function ideal(p,I=p.I,B=p.B){
 const r=tensor(p,B),A=p.w*p.t*1e-6,J=I*1e-3/A;
 return {...r,J,VH:r.rhoYX*J*p.w*1e-3*1000,VXX:r.rhoXX*J*p.L*1e-3*1000,EH:r.rhoYX*J,RHfield:B?r.rhoYX/B:r.RH};
}
// Deterministic PRNG: independent draws within a repeatable stream.
function random(seed){let x=seed>>>0;return ()=>{x=(x+0x6D2B79F5)|0;let t=Math.imul(x^(x>>>15),1|x);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296;};}
function gaussian(rng){return Math.sqrt(-2*Math.log(Math.max(1e-15,rng())))*Math.cos(2*Math.PI*rng());}
function meter(p,I,B,rng=()=>0.5){let v=ideal(p,I,B);const round=x=>Math.round(x*1000)/1000;return {I,B,trueHall:v.VH,raw:round(v.VH+p.misalign/100*v.VXX+p.offset+p.noise*gaussian(rng)),longitudinal:round(v.VXX+p.noise*gaussian(rng))};}
function reversal(p,I=Math.abs(p.I),B=Math.abs(p.B),rng=random(p.seed)){
 I=Math.abs(I);B=Math.abs(B);
 const pp=meter(p,I,B,rng),pm=meter(p,I,-B,rng),mp=meter(p,-I,B,rng),mm=meter(p,-I,-B,rng);
 const VH=(pp.raw-pm.raw-mp.raw+mm.raw)/4,VB=(pp.raw-pm.raw)/2;
 const zeroP=meter(p,I,0,rng),zeroM=meter(p,-I,0,rng);
 const rho=I?(zeroP.longitudinal-zeroM.longitudinal)/2/(I)*p.w*p.t/p.L*1e-3:NaN;
 return {I,B,pp:pp.raw,pm:pm.raw,mp:mp.raw,mm:mm.raw,VH,VB,ideal:pp.trueHall,rho,zeroP:zeroP.longitudinal,zeroM:zeroM.longitudinal};
}
function fit(rows,key='VH'){const N=rows.length;if(N<3)return null;
 const xs=rows.map(r=>r.B),ys=rows.map(r=>r[key]),mx=xs.reduce((a,b)=>a+b,0)/N,my=ys.reduce((a,b)=>a+b,0)/N;
 const Sxx=xs.reduce((a,x)=>a+(x-mx)**2,0);if(!Sxx)return null;
 const slope=xs.reduce((a,x,i)=>a+(x-mx)*(ys[i]-my),0)/Sxx,intercept=my-slope*mx;
 const residuals=xs.map((x,i)=>ys[i]-intercept-slope*x),SSE=residuals.reduce((a,v)=>a+v*v,0),SST=ys.reduce((a,v)=>a+(v-my)**2,0);
 const se=Math.sqrt(SSE/(N-2)/Sxx),dof=N-2;
 // 95% two-sided Student t critical values, exact rounded lookup through df=30.
 const t95=[0,12.706,4.303,3.182,2.776,2.571,2.447,2.365,2.306,2.262,2.228,2.201,2.179,2.160,2.145,2.131,2.120,2.110,2.101,2.093,2.086,2.080,2.074,2.069,2.064,2.060,2.056,2.052,2.048,2.045,2.042];
 const crit=dof<=30?t95[dof]:1.96+2.4/dof;
 return {N,slope,intercept,se,ci:crit*se,r2:SST?1-SSE/SST:NaN,residuals};
}
function infer(p,rows,key='VH'){
 const f=fit(rows,key);if(!f||!rows[0].I)return null;
 const scale=p.t*1e-3/rows[0].I,RH=f.slope*scale,ci=f.ci*scale;
 const rho=rows.reduce((a,r)=>a+r.rho,0)/rows.length;
 const resolved=Number.isFinite(RH)&&Math.abs(RH)>ci&&Math.abs(RH)>1e-15;
 const density=resolved?1/(e*Math.abs(RH))/1e6:null,mu=resolved&&rho>0?Math.abs(RH)/rho*1e4:null;
 return {...f,RH,RHci:ci,rho,resolved,density,mu,type:resolved?(RH<0?'n-type / electron-like':'p-type / hole-like'):'Unresolved sign',densityLo:resolved?1/(e*(Math.abs(RH)+ci))/1e6:null,densityHi:resolved?1/(e*(Math.abs(RH)-ci))/1e6:null};
}
function fingerprint(p){let x={...p};delete x.B;x.I=Math.abs(x.I);return JSON.stringify(x);}
return {e,defaults,presets,carriers,tensor,ideal,random,meter,reversal,fit,infer,fingerprint};
});
