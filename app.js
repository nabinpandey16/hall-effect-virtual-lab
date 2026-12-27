'use strict';
const H=Hall,$=id=>document.getElementById(id);
let p={...H.defaults},rng=H.random(p.seed),rows=[],snapshot=null,last=null,reading=null,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,phase=0,currentTab='bench',revealed=false,blind=false;
const C={cyan:'#52d8db',gold:'#ffc36d',green:'#9ae9ae',muted:'#9bafbf',line:'#2a4153',bg:'#0a1623',white:'#e5eef5'};
const fmt=(v,d=3)=>Number.isFinite(v)?v.toFixed(d):'—';
const sci=(v,d=2)=>Number.isFinite(v)?v.toExponential(d):'—';
const sign=v=>v>0?'+':v<0?'−':'';
const signed=(v,d=3)=>Number.isFinite(v)?(v>=0?'+':'−')+Math.abs(v).toFixed(d):'—';
const cfg={
 material:[['logN','Electron density n','log₁₀(cm⁻³)',12,22,.1],['muN','Electron mobility','cm²/V·s',10,10000,10],['logP','Hole density p','log₁₀(cm⁻³)',12,22,.1],['muP','Hole mobility','cm²/V·s',10,10000,10]],
 geometry:[['t','Thickness','mm',.05,2,.05],['w','Width','mm',1,10,.25],['L','Contact spacing','mm',2,20,.5]],
 drive:[['I','Current I','mA',-20,20,.5],['B','Field B','T',-5,5,.05]],
 noise:[['misalign','Contact misalignment','%',0,5,.05],['offset','DC voltage offset','mV',-3,3,.05],['noise','Noise σ','mV',0,.5,.005]]
};
function renderControls(){for(const [group,items] of Object.entries(cfg)){const holder=$(group+'-controls');holder.innerHTML=items.map(([id,label,unit,min,max,step])=>'<div class="control-line" id="control-'+id+'"><label for="'+id+'">'+label+' <output id="out-'+id+'"></output></label><input type="range" id="'+id+'" aria-label="'+label+' ('+unit+')" min="'+min+'" max="'+max+'" step="'+step+'"><div class="limits"><span>'+min+' '+unit+'</span><span>'+max+'</span></div></div>').join('');for(const [id] of items)$(id).addEventListener('input',()=>{p[id]=+$(id).value;if(group==='material')$('preset').value='custom';update();});}syncControls();}
function syncControls(){for(const items of Object.values(cfg))for(const [id,label,unit] of items){$(id).value=p[id];$('out-'+id).textContent=(id.startsWith('log')?sci(10**p[id],1)+' cm⁻³':(Math.abs(p[id])<.1&&p[id]!==0?fmt(p[id],3):Number(p[id].toFixed(3)))+' '+unit);}
 for(const id of ['logN','muN'])$('control-'+id).classList.toggle('hidden',blind||p.sample==='p');
 for(const id of ['logP','muP'])$('control-'+id).classList.toggle('hidden',blind||p.sample==='n');
 $('seed').value=p.seed;$('pause').textContent=paused?'Resume motion':'Pause motion';
 $('response-tag').textContent=blind?'Blind sample':p.sample==='mixed'?'Two-carrier Drude':'Single carrier';
}
function status(msg){$('notice').textContent=msg;}
function sample(){reading=H.meter(p,p.I,p.B,rng);$('raw-meter').textContent=signed(reading.raw);$('xx-meter').textContent=signed(reading.longitudinal);$('true-meter').textContent=blind?'Hidden':signed(reading.trueHall);}
function update(){syncControls();sample();drawPreview();drawApp();if(snapshot&&H.fingerprint(p)!==H.fingerprint(snapshot))status('Settings changed. Start a new sweep or clear the previous dataset before recording.');else status('');}
function setTab(tab){currentTab=tab;document.querySelectorAll('.page').forEach(el=>el.classList.toggle('active',el.id===tab));document.querySelectorAll('.nav').forEach(el=>el.classList.toggle('active',el.dataset.tab===tab));if(tab==='data')renderData();if(tab==='bench'){drawPreview();drawApp();}window.scrollTo({top:0,behavior:'instant'});}
document.querySelectorAll('.nav').forEach(el=>el.onclick=()=>setTab(el.dataset.tab));document.querySelectorAll('[data-go]').forEach(el=>el.onclick=()=>setTab(el.dataset.go));
function canvas(id){const el=$(id),r=el.getBoundingClientRect();if(r.width<=0||r.height<=0)return null;const dpr=Math.min(2,window.devicePixelRatio||1),w=r.width,h=r.height;if(el.width!==Math.round(w*dpr)||el.height!==Math.round(h*dpr)){el.width=Math.round(w*dpr);el.height=Math.round(h*dpr);}const c=el.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);return {c,w,h};}
function line(c,x,y,X,Y,color,width=1,dash=[]){c.beginPath();c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);c.moveTo(x,y);c.lineTo(X,Y);c.stroke();c.setLineDash([]);}
function text(c,s,x,y,color=C.white,size=12,align='left',weight=500){c.font=weight+' '+size+'px system-ui,sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(s,x,y);}
function arrow(c,x,y,X,Y,color,width=2){line(c,x,y,X,Y,color,width);const a=Math.atan2(Y-y,X-x);c.beginPath();c.fillStyle=color;c.moveTo(X,Y);c.lineTo(X-10*Math.cos(a-.45),Y-10*Math.sin(a-.45));c.lineTo(X-10*Math.cos(a+.45),Y-10*Math.sin(a+.45));c.closePath();c.fill();}
function dot(c,x,y,r,color){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();}
function drawApp(){const z=canvas('apparatus');if(!z)return;const {c,w,h}=z;const small=w<570, a=w*.16,b=w*.84,top=h*.34,bot=h*.68,mid=(top+bot)/2,cx=w*.5,sw=b-a,sh=bot-top; c.clearRect(0,0,w,h);c.fillStyle=C.bg;c.fillRect(0,0,w,h);
 // Magnetic field grid, visible outside bar; symbol direction physically defined.
 for(let i=0;i<9;i++)for(let j=0;j<4;j++){let X=w*(.09+.102*i),Y=h*(.18+.22*j);if(p.B===0)continue;const opacity=.18+Math.min(.7,Math.abs(p.B)/5*.7);c.globalAlpha=opacity;c.beginPath();c.strokeStyle=C.cyan;c.arc(X,Y,7,0,2*Math.PI);c.stroke();if(p.B>0)dot(c,X,Y,2,C.cyan);else{line(c,X-3,Y-3,X+3,Y+3,C.cyan);line(c,X-3,Y+3,X+3,Y-3,C.cyan);}c.globalAlpha=1;}
 // current leads and sample
 c.fillStyle='#243f52';c.strokeStyle='#7193a4';c.lineWidth=1.4;c.beginPath();c.roundRect(a,top,sw,sh,9);c.fill();c.stroke();
 c.fillStyle='#b4a67e';c.fillRect(a-6,top+4,12,sh-8);c.fillRect(b-6,top+4,12,sh-8);
 line(c,12,mid,a-6,mid,C.green,2.5);line(c,b+6,mid,w-12,mid,C.green,2.5);
 if(p.I!==0){const dir=Math.sign(p.I);arrow(c,cx-dir*sw*.30,top-17,cx+dir*sw*.30,top-17,C.green,2);text(c,'I '+signed(p.I,1)+' mA',cx,top-31,C.green,small?11:13,'center',700);}
 const ideal=H.ideal(p);const hs=Math.sign(ideal.VH);
 c.save();c.beginPath();c.rect(a+9,top+5,sw-18,sh-10);c.clip();
 if(!blind){const car=H.carriers(p),types=p.sample==='mixed'?[['e',C.cyan,-1],['h',C.gold,1]]:p.sample==='n'?[['e',C.cyan,-1]]:[['h',C.gold,1]];
 types.forEach(([k,color,s],j)=>{for(let i=0;i<18;i++){const xx=((i*0.173+phase*s*Math.sign(p.I)*.11)%1+1)%1,yy=(Math.floor(i/6)+.5)/3;const X=a+15+xx*(sw-30),Y=top+yy*sh+(p.I&&p.B?Math.sign(p.I*p.B)*Math.min(sh*.08,Math.abs(p.B)*2):0)+(j?6:-2);dot(c,X,Y,small?3.5:4.5,color);if(!small)text(c,k==='e'?'−':'+',X,Y,'#11232e',8,'center',800);}}); 
 if(hs){for(let i=0;i<10;i++){const xx=a+20+i*(sw-40)/9;text(c,hs>0?'+':'−',xx,bot-8,hs>0?C.gold:C.cyan,12,'center',800);text(c,hs>0?'−':'+',xx,top+8,hs>0?C.cyan:C.gold,12,'center',800);}}
 }else{text(c,'UNKNOWN SPECIMEN',cx,mid,C.muted,small?12:16,'center',700);}
 c.restore();
 // Transverse contacts — top is +y and lower is -y.
 dot(c,cx,top,6,C.gold);dot(c,cx,bot,6,C.gold);line(c,cx,top,cx,top-52,C.gold,2);line(c,cx,bot,cx,bot+43,C.gold,2);
 text(c,'V(+y)',cx+10,top-49,C.gold,small?10:12);text(c,'V(−y)',cx+10,bot+43,C.gold,small?10:12);
 const lx=a+sw*.22,rx=b-sw*.22;dot(c,lx,bot,5,C.cyan);dot(c,rx,bot,5,C.cyan);line(c,lx,bot,lx,bot+20,C.cyan,1.7);line(c,rx,bot,rx,bot+20,C.cyan,1.7);
 text(c,'Vxx +',lx,bot+32,C.cyan,10,'center');text(c,'Vxx −',rx,bot+32,C.cyan,10,'center');
 line(c,cx+20,top+12,cx+20,bot-12,'#c8d8e0',1,[3,3]);text(c,'w',cx+28,mid,C.white,12);
 text(c,p.B===0?'B = 0':(p.B>0?'⊙  ':'⊗  ')+'B = '+signed(p.B,2)+' T',w-14,17,C.cyan,small?12:14,'right',700);
 text(c,'t = '+fmt(p.t,2)+' mm',14,17,C.muted,small?10:12);
 text(c,'Sample bar · x →   y ↑',14,h-14,C.muted,small?10:12);
 $('apparatus-note').textContent=blind?'Carrier identity and model reference concealed. Use the meter, record field reversals, then reveal in Data & analysis.':p.I===0||p.B===0?'The true transverse Hall signal vanishes when either current or field is zero.':p.sample==='mixed'?'Electrons and holes both carry current; Hall sign reflects mobility-weighted transport.':'Carriers drift '+(p.sample==='n'?'opposite to':'along')+' conventional current. Charge accumulation balances the magnetic force. Motion is schematic.';
}
function chart(id,series,{xlabel='Magnetic field B (T)',ylabel='Voltage (mV)',marker=null,zero=true,empty='No recorded measurements'}={}){
 const z=canvas(id);if(!z)return;const {c,w,h}=z; c.clearRect(0,0,w,h);c.fillStyle='#101d2b';c.fillRect(0,0,w,h);
 let pts=series.flatMap(s=>s.points).filter(v=>Number.isFinite(v.x)&&Number.isFinite(v.y));if(!pts.length){text(c,empty,w/2,h/2,C.muted,12,'center');return;}
 let x0=Math.min(...pts.map(v=>v.x)),x1=Math.max(...pts.map(v=>v.x)),y0=Math.min(...pts.map(v=>v.y)),y1=Math.max(...pts.map(v=>v.y));if(zero){y0=Math.min(y0,0);y1=Math.max(y1,0);}
 if(x0===x1){x0-=.25;x1+=.25;}if(y0===y1){y0-=.005;y1+=.005;}const dy=(y1-y0)*.12;y0-=dy;y1+=dy;
 const l=w<480?64:78,r=16,t=17,b=49,X=x=>l+(x-x0)/(x1-x0)*(w-l-r),Y=y=>t+(y1-y)/(y1-y0)*(h-t-b);
 const tick=(v,span)=>Math.abs(v)>=1e4||(Math.abs(v)>0&&Math.abs(span)<.003)?v.toExponential(1):v.toFixed(Math.abs(span)>10?1:Math.abs(span)>1?2:3);
 for(let i=0;i<=4;i++){const y=y0+(y1-y0)*i/4;line(c,l,Y(y),w-r,Y(y),C.line);text(c,tick(y,y1-y0),l-8,Y(y),C.muted,10,'right');}
 for(let i=0;i<=5;i++){const x=x0+(x1-x0)*i/5;line(c,X(x),t,X(x),h-b,C.line);text(c,fmt(x,2),X(x),h-b+13,C.muted,10,'center');}
 if(y0<0&&y1>0)line(c,l,Y(0),w-r,Y(0),'#607889',1,[4,4]);
 line(c,l,t,l,h-b,C.muted);line(c,l,h-b,w-r,h-b,C.muted);text(c,xlabel,(l+w-r)/2,h-10,C.muted,11,'center');c.save();c.translate(13,(t+h-b)/2);c.rotate(-Math.PI/2);text(c,ylabel,0,0,C.muted,11,'center');c.restore();
 for(const s of series){const q=s.points.filter(v=>Number.isFinite(v.x)&&Number.isFinite(v.y));if(s.line&&q.length>1){c.beginPath();c.strokeStyle=s.color;c.lineWidth=2;c.setLineDash(s.dash||[]);q.forEach((v,i)=>i?c.lineTo(X(v.x),Y(v.y)):c.moveTo(X(v.x),Y(v.y)));c.stroke();c.setLineDash([]);}if(s.dots)q.forEach(v=>dot(c,X(v.x),Y(v.y),3.3,s.color));}
 if(marker&&marker.x>=x0&&marker.x<=x1){line(c,X(marker.x),t,X(marker.x),h-b,C.muted,1,[5,4]);dot(c,X(marker.x),Y(marker.y),5,C.white);}
}
function drawPreview(){let range=Math.max(1,Math.abs(p.B)),a=[],b=[];for(let i=0;i<=100;i++){let B=-range+2*range*i/100,v=H.ideal(p,p.I,B);a.push({x:B,y:v.VH});b.push({x:B,y:v.VH+p.misalign/100*v.VXX+p.offset});}const v=H.ideal(p);chart('preview-chart',blind?[]:[{points:a,color:C.cyan,line:true},{points:b,color:C.gold,line:true}],{marker:{x:p.B,y:v.VH},empty:'Blind mode: model curve hidden. Acquire data to investigate.'});}
function record(){if(!p.I){status('Set a nonzero current before recording.');$('dataset-info').textContent='Set a nonzero current on the bench.';return false;}if(snapshot&&H.fingerprint(snapshot)!==H.fingerprint(p)){status('Dataset settings differ. Export and clear data or run a new sweep.');$('dataset-info').textContent='Settings differ. Export/clear or start a new sweep.';return false;}if(!snapshot){snapshot={...p};snapshot.I=Math.abs(p.I);} // fingerprint compares magnitude below
 last=H.reversal(p,p.I,p.B,rng);rows.push(last);revealed=false;status('Recorded ±I, ±B at |B| = '+fmt(Math.abs(p.B),2)+' T. Corrected Hall voltage: '+signed(last.VH)+' mV.');renderData();return true;}
function newSweep(){const max=+$('maxB').value,n=+$('points').value;if(!(max>=.05&&max<=5&&Number.isInteger(n)&&n>=3&&n<=31)){ $('dataset-info').textContent='Enter 0.05–5 T and 3–31 whole-number points.';return;}if(!p.I){$('dataset-info').textContent='Set a nonzero current on the bench.';return;}if(rows.length&&!confirm('Replace the existing dataset? Export it first if needed.'))return;snapshot={...p};snapshot.I=Math.abs(p.I);rows=[];revealed=false;for(let i=0;i<n;i++)rows.push(H.reversal(p,p.I,max*i/(n-1),rng));last=rows.at(-1);renderData();}
function cell(label,value,detail){return '<div><span>'+label+'</span><strong>'+value+'</strong><small>'+detail+'</small></div>';}
function renderData(){const matrix=$('matrix');matrix.innerHTML='<div class="axis">I / B</div><div class="axis">+B</div><div class="axis">−B</div><div class="axis">+I</div><div class="val">'+(last?signed(last.pp):'—')+'</div><div class="val">'+(last?signed(last.pm):'—')+'</div><div class="axis">−I</div><div class="val">'+(last?signed(last.mp):'—')+'</div><div class="val">'+(last?signed(last.mm):'—')+'</div>';
 $('reversal-summary').innerHTML=[['Raw (+I,+B)',last?.pp],['Field reversal',last?.VB],['Four-polarity',last?.VH]].map(([k,v])=>'<div><span>'+k+'</span><b>'+signed(v)+'</b><span>mV</span></div>').join('');
 $('nav-count').textContent=rows.length;
 $('dataset-info').textContent=snapshot?rows.length+' cycles · I = '+fmt(snapshot.I,1)+' mA · t = '+fmt(snapshot.t,2)+' mm · seed '+snapshot.seed:'No recorded data yet.';
 $('rows').innerHTML=rows.length?rows.map((r,i)=>'<tr><td>'+(i+1)+'</td><td>'+fmt(r.I,1)+'</td><td>'+fmt(r.B,3)+'</td>'+['pp','pm','mp','mm','VH'].map(k=>'<td>'+signed(r[k])+'</td>').join('')+'<td>'+sci(r.rho)+'</td></tr>').join(''):'<tr><td colspan="9" style="text-align:center;color:#9bafbf">Record a reversal cycle or run a field sweep.</td></tr>';
 const key=$('method').value,fit=snapshot?H.infer(snapshot,rows,key):null;
 let s=[{points:rows.map(r=>({x:r.B,y:r.pp})),color:C.gold,dots:true},{points:rows.map(r=>({x:r.B,y:r.VH})),color:C.cyan,dots:true}];
 if(key==='VB')s.push({points:rows.map(r=>({x:r.B,y:r.VB})),color:'#d0a4ff',dots:true});if(fit){let min=Math.min(...rows.map(r=>r.B)),max=Math.max(...rows.map(r=>r.B));s.push({points:[{x:min,y:fit.intercept+fit.slope*min},{x:max,y:fit.intercept+fit.slope*max}],color:C.green,line:true});}
 chart('fit-chart',s);chart('residual-chart',fit?[{points:rows.map((r,i)=>({x:r.B,y:fit.residuals[i]})),color:C.green,dots:true}]:[],{ylabel:'Residual (mV)',empty:'Fit residuals will appear after ≥3 readings with varied field.'});
 $('fit-label').textContent=fit?'R² = '+fmt(fit.r2,5):'No fit';
 $('result-caption').textContent=snapshot?.sample==='mixed'?'Mixed-carrier model: inferred density and mobility are apparent single-carrier quantities only. Check curvature and residuals.':'Single-carrier interpretation. 95% slope interval reflects fit scatter, not systematic errors.';
 $('results').innerHTML=fit?[cell('Hall coefficient',sci(fit.RH),'m³/C · 95% half-width '+sci(fit.RHci)),cell('Carrier signature',fit.type,'from sign of fitted coefficient'),cell('Carrier density',fit.density===null?'Unresolved':sci(fit.density),'cm⁻³'+(fit.density!==null?' · 95% range '+sci(fit.densityLo)+'–'+sci(fit.densityHi):'')),cell('Hall mobility',fit.mu===null?'Unresolved':fmt(fit.mu,1),'cm²/(V·s) · point estimate'),cell('Zero-field resistivity',sci(fit.rho),'Ω·m · average from zero-field measurements'),cell('Slope',signed(fit.slope),'mV/T ± '+sci(fit.se)+' (SE)'),cell('Intercept',signed(fit.intercept),'mV'),cell('Fit quality',fmt(fit.r2,5),'R² · '+fit.N+' points')].join(''):[cell('Hall coefficient','—','Record ≥3 readings with varied field'),cell('Carrier signature','—','Sign of Hall coefficient'),cell('Density','—','cm⁻³'),cell('Mobility','—','cm²/(V·s)')].join('');
 $('reference').classList.toggle('hidden',!revealed||!snapshot);$('reveal').textContent=revealed?'Hide model reference':'Reveal model reference';
 if(revealed&&snapshot){const v=H.tensor(snapshot,0);$('reference').textContent='Model reference (synthetic): n = '+sci(v.n/1e6)+' cm⁻³, p = '+sci(v.p/1e6)+' cm⁻³; electron mobility = '+fmt(v.un*1e4,0)+', hole mobility = '+fmt(v.up*1e4,0)+' cm²/(V·s); low-field R_H = '+sci(v.RH)+' m³/C, ρ₀ = '+sci(v.rho0)+' Ω·m.';}
 $('export-csv').disabled=!rows.length;$('export-report').disabled=!rows.length;
}
function download(file,content,type){const url=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a');a.href=url;a.download=file;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function csv(){if(!snapshot)return;const keys=['I','B','pp','pm','mp','mm','VH','VB','rho','zeroP','zeroM'];const data=rows.map((r,i)=>[i+1,...keys.map(k=>r[k]),snapshot.t,snapshot.w,snapshot.L,snapshot.misalign,snapshot.offset,snapshot.noise,snapshot.seed]);download('hall-measurements.csv',['cycle,I_mA,B_T,V_pp_mV,V_pm_mV,V_mp_mV,V_mm_mV,VH_corrected_mV,VH_field_reversal_mV,rho0_ohm_m,Vxx_zero_plus_mV,Vxx_zero_minus_mV,t_mm,w_mm,L_mm,misalignment_pct,offset_mV,noise_sigma_mV,seed',...data.map(r=>r.join(','))].join('\n'),'text/csv');}
function report(){if(!snapshot)return;const f=H.infer(snapshot,rows,$('method').value);const model=snapshot.sample==='mixed'?'Two-carrier Drude (apparent parameters)':'Single-carrier Drude';const lines=['# Hall Effect — virtual laboratory report','Synthetic specimen and measurements; not experimental observations.','Model: '+model,'I = '+snapshot.I+' mA; t = '+snapshot.t+' mm; w = '+snapshot.w+' mm; L = '+snapshot.L+' mm','Offset = '+snapshot.offset+' mV; mismatch = '+snapshot.misalign+'%; noise SD = '+snapshot.noise+' mV; seed = '+snapshot.seed,'Cycles: '+rows.length,'Regression: '+$('method').selectedOptions[0].textContent, f?'Slope = '+f.slope+' mV/T; slope SE = '+f.se+'; R² = '+f.r2:'No fit',f?'Hall coefficient = '+f.RH+' m³/C; 95% interval half-width = '+f.RHci+' m³/C; signature = '+f.type:'',f?'Density = '+(f.density??'unresolved')+' cm⁻³; mobility = '+(f.mu??'unresolved')+' cm²/(V·s); ρ₀ = '+f.rho+' Ω·m':'','95% interval reflects OLS fit scatter only. Mixed-carrier fit is not unique.','## Notes',$('notes').value,'## Readings','| I (mA) | B (T) | V++ | V+− | V−+ | V−− | VH (mV) |','|---:|---:|---:|---:|---:|---:|---:|',...rows.map(r=>'| '+[r.I,r.B,r.pp,r.pm,r.mp,r.mm,r.VH].join(' | ')+' |'),'','Nabin Pandey · AI-assisted virtual simulation'];download('hall-lab-report.md',lines.join('\n'),'text/markdown');}
$('preset').onchange=()=>{const val=$('preset').value;if(val==='custom')return;blind=val==='mystery';Object.assign(p,H.presets[val]);delete p.name;update();};
$('seed').onchange=()=>{const v=Number($('seed').value);if(!Number.isFinite(v)||v<0||v>4294967295)return;p.seed=Math.floor(v);rng=H.random(p.seed);update();};
$('reset').onclick=()=>{p={...H.defaults};blind=false;rng=H.random(p.seed);$('preset').value='n';update();};
$('reverse-i').onclick=()=>{p.I=-p.I;update();};$('reverse-b').onclick=()=>{p.B=-p.B;update();};
$('ideal-mode').onclick=()=>{p.misalign=p.offset=p.noise=0;update();};
$('read').onclick=()=>{sample();status('New simulated meter reading taken.');};
$('cycle').onclick=()=>record();$('data-cycle').onclick=()=>record();$('sweep').onclick=newSweep;$('method').onchange=renderData;
$('pause').onclick=()=>{paused=!paused;syncControls();};$('reveal').onclick=()=>{revealed=!revealed;renderData();};
$('clear').onclick=()=>{if(rows.length&&!confirm('Clear all measurement cycles?'))return;rows=[];snapshot=last=null;revealed=false;renderData();status('Dataset cleared.');};
$('export-csv').onclick=csv;$('export-report').onclick=report;
const quiz=[['If B is reversed while I stays fixed, what happens to the true Hall voltage?',['Same sign','Reverses sign','Always zero'],1,'Hall voltage is odd in B, while ideal longitudinal pickup is even.'],['If thickness doubles at fixed I, B and carrier density?',['Doubles','Halves','Unchanged'],1,'V_H is inversely proportional to thickness.'],['Can a compensated sample with more holes have negative Hall coefficient?',['Yes','No'],0,'In the weak-field limit, mobility squared weights the carrier contribution.'],['What does the regression interval include?',['All systematic errors','Only regression scatter','Real sample variations'],1,'Calibration, geometry, model errors and other systematics are not included.']];
$('quiz').innerHTML=quiz.map(([q,answers],i)=>'<div class="quiz-item"><strong>'+q+'</strong><div>'+answers.map((a,j)=>'<button class="secondary" data-quiz="'+i+'" data-answer="'+j+'">'+a+'</button>').join('')+'</div><p class="feedback" id="feedback-'+i+'"></p></div>').join('');
document.querySelectorAll('[data-quiz]').forEach(b=>b.onclick=()=>{const i=+b.dataset.quiz,j=+b.dataset.answer;$('feedback-'+i).textContent=(j===quiz[i][2]?'Correct! ':'Not quite. ')+quiz[i][3];});
let lastTime=0;function animate(now){if(!paused&&currentTab==='bench'){phase+=Math.min(100,now-lastTime)/1000;drawApp();}lastTime=now;requestAnimationFrame(animate);}
window.addEventListener('resize',()=>{if(currentTab==='bench'){drawApp();drawPreview();}if(currentTab==='data')renderData();});
renderControls();update();renderData();requestAnimationFrame(animate);
