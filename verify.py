"""Independent analytical SI benchmark and closed-form two-carrier check, stdlib only."""
import json, math, subprocess
e = 1.602176634e-19
def close(a,b):
    assert math.isclose(a,b,rel_tol=1e-10,abs_tol=1e-13),(a,b)
data = json.loads(subprocess.check_output(["node","-e",
    """const H=require('./model.js');const q={...H.defaults,...H.presets.mixed};
console.log(JSON.stringify({single:H.ideal(H.defaults),mixed:[0,.1,1,5].map(B=>({B,...H.tensor(q,B)}))}));"""],text=True))
N=1e22; mu=.135; I=.005; B=.3; t=.0005; w=.004; L=.008
RH=-1/(e*N); rho=1/(e*N*mu)
close(data['single']['VH'], RH*I*B/t*1e3)
close(data['single']['VXX'],rho*I*L/(w*t)*1e3)
n=10**15.5*1e6;p=1e22;un=.8;up=.1
for row in data['mixed']:
    B=row['B']
    # Closed-form rational expressions, independent of conductivity inversion used in JS.
    den=e*((n*un+p*up)**2+(p-n)**2*(un*up*B)**2)
    rho_yx=B*(p*up**2-n*un**2+(p-n)*(un*up*B)**2)/den
    rho_xx=(n*un+p*up+(n*up+p*un)*un*up*B**2)/den
    close(row['rhoYX'],rho_yx);close(row['rhoXX'],rho_xx)
print(f"Independent SI benchmark: V_H={RH*I*.3/t*1e3:.9f} mV, rho={rho:.10g} ohm m")
print("Independent closed-form two-carrier comparison passed at B=0, 0.1, 1, 5 T.")
