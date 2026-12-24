"""Renders the cutaway home for the home page. Needs Python 3.11 and `pip install bpy`.
Run: python home3d.py WIDTH SAMPLES OUT.png EXPOSURE (the site uses 3600 40 full.png .12)"""
import bpy, math, sys, random
from mathutils import Vector
a=sys.argv; W=int(a[1]); SPP=int(a[2]); OUT=a[3]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; random.seed(4)
def rgb(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)+(1,)
def mat(n,h,rough=.6,metal=0,**k):
    m=bpy.data.materials.new(n); m.use_nodes=True; p=m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value=rgb(h); p.inputs['Roughness'].default_value=rough; p.inputs['Metallic'].default_value=metal
    if 'trans' in k: p.inputs['Transmission Weight'].default_value=k['trans']
    if 'alpha' in k: p.inputs['Alpha'].default_value=k['alpha']
    if 'emit' in k: p.inputs['Emission Color'].default_value=rgb(h); p.inputs['Emission Strength'].default_value=k['emit']
    return m
def tiles(n,h,g,sx,sz,mortar=.006,rough=.35,axis='xz',off=0):
    m=mat(n,h,rough); t=m.node_tree; N=t.nodes; L=t.links; p=N['Principled BSDF']
    b=N.new('ShaderNodeTexBrick'); b.offset=off; b.squash=1
    c=rgb(h); b.inputs['Color1'].default_value=c; b.inputs['Color2'].default_value=tuple(x*.95 for x in c[:3])+(1,); b.inputs['Mortar'].default_value=rgb(g)
    b.inputs['Scale'].default_value=1; b.inputs['Brick Width'].default_value=sx; b.inputs['Row Height'].default_value=sz; b.inputs['Mortar Size'].default_value=mortar; b.inputs['Mortar Smooth'].default_value=.1
    ge=N.new('ShaderNodeNewGeometry'); s=N.new('ShaderNodeSeparateXYZ'); co=N.new('ShaderNodeCombineXYZ')
    L.new(ge.outputs['Position'],s.inputs[0]); L.new(s.outputs[axis[0].upper()],co.inputs[0]); L.new(s.outputs[axis[1].upper()],co.inputs[1]); L.new(co.outputs[0],b.inputs['Vector']); L.new(b.outputs['Color'],p.inputs['Base Color'])
    return m
def wood(n,h1,h2,rot=0):
    m=mat(n,h1,.5); t=m.node_tree; N=t.nodes; L=t.links
    no=N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=3; no.inputs['Detail'].default_value=8
    mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1.2,1.2,14) if rot else (1.2,14,14); tc=N.new('ShaderNodeTexCoord'); r=N.new('ShaderNodeValToRGB')
    r.color_ramp.elements[0].position=.35; r.color_ramp.elements[0].color=rgb(h2); r.color_ramp.elements[1].position=.65; r.color_ramp.elements[1].color=rgb(h1)
    L.new(tc.outputs['Object'],mp.inputs[0]); L.new(mp.outputs[0],no.inputs['Vector']); L.new(no.outputs[0],r.inputs[0]); L.new(r.outputs[0],N['Principled BSDF'].inputs['Base Color']); return m
def blotch(n,col,scale,ring,seed):
    m=mat(n,col,.9); t=m.node_tree; N=t.nodes; L=t.links; p=N['Principled BSDF']
    tc=N.new('ShaderNodeTexCoord'); no=N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=scale; no.inputs['Detail'].default_value=9; no.inputs['Roughness'].default_value=.65
    mp=N.new('ShaderNodeMapping'); mp.inputs['Location'].default_value=(-.5+0,-.5,0); ln=N.new('ShaderNodeVectorMath'); ln.operation='LENGTH'
    of=N.new('ShaderNodeMapping'); of.inputs['Location'].default_value=(seed,seed,0)
    L.new(tc.outputs['UV'],mp.inputs[0]); L.new(mp.outputs[0],ln.inputs[0]); L.new(tc.outputs['UV'],of.inputs[0]); L.new(of.outputs[0],no.inputs['Vector'])
    ad=N.new('ShaderNodeMath'); ad.operation='MULTIPLY_ADD'; ad.inputs[1].default_value=.55; L.new(no.outputs[0],ad.inputs[0]); L.new(ln.outputs['Value'],ad.inputs[2])
    r=N.new('ShaderNodeValToRGB'); e=r.color_ramp.elements
    if ring:
        e[0].position=.40; e[0].color=(.35,.35,.35,1); e[1].position=.70; e[1].color=(0,0,0,1); x=e.new(.60); x.color=(.95,.95,.95,1); x=e.new(.55); x.color=(.45,.45,.45,1); x=e.new(.625); x.color=(.1,.1,.1,1)
    else:
        e[0].position=.36; e[0].color=(1,1,1,1); e[1].position=.60; e[1].color=(0,0,0,1)
    L.new(ad.outputs[0],r.inputs[0]); L.new(r.outputs[0],p.inputs['Alpha']); return m
WALL=mat('wall','#F6F4EF',.85); CUT=mat('cut','#222428',.8); YEL=mat('yel','#FFC21A',.38); WHT=mat('wht','#FFFFFF',.3); CHAR=mat('char','#2C2F34',.45)
GREY=mat('grey','#B9BABA',.5); LG=mat('lg','#DEDDD8',.7); STEEL=mat('steel','#C9CCCF',.22,1); OAK=wood('oak','#D9B98C','#C49E6C'); OAKV=wood('oakv','#D9B98C','#C49E6C',1)
FAB=mat('fab','#8E9A94',.95); FAB2=mat('fab2','#ECE7DD',.95); LEAF=mat('leaf','#4F7355',.6); GLASS=mat('glass','#EAF4F4',.05,0,alpha=.18); SCREEN=mat('scr','#101215',.35); SKY=mat('sky','#DDEBF3',.9,0,emit=.9); WAT=mat('wat','#5FA8CF',.08); LAMP=mat('lamp','#FFE9C4',.6,0,emit=2.2)
BST=tiles('bst','#FFFFFF','#CFCDC7',.2,.1,.004,.2,'xz',.5); BWT=tiles('bwt','#D7E1DE','#F6F6F2',.3,.3,.005,.25); BFT=tiles('bft','#A9B4B2','#D9DEDB',.3,.3,.006,.4,'xy'); LFT=tiles('lft','#E9E3D8','#B9B2A5',.6,.6,.006,.25,'xy'); WFL=tiles('wfl','#D3B081','#B08B5C',1.2,.14,.002,.45,'xy',.5)
def fin(o,m,bev=0,seg=3):
    o.data.materials.append(m)
    if bev:
        b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=seg; b.limit_method='ANGLE'
        for p in o.data.polygons: p.use_smooth=True
        o.modifiers.new('w','WEIGHTED_NORMAL')
    return o
def box(x0,x1,y0,y1,z0,z1,m,bev=.008,rot=None,seg=3):
    bpy.ops.mesh.primitive_cube_add(size=1,location=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2)); o=bpy.context.object; o.scale=(x1-x0,y1-y0,z1-z0)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if rot: o.rotation_euler=[math.radians(r) for r in rot]
    return fin(o,m,bev,seg)
def cyl(x,y,z,r,h,m,rot=(0,0,0),r2=None,bev=0,v=48):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=(x,y,z),vertices=v)
    else: bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=r2,depth=h,location=(x,y,z),vertices=v)
    o=bpy.context.object; o.rotation_euler=[math.radians(q) for q in rot]; fin(o,m,bev)
    for p in o.data.polygons: p.use_smooth=len(p.vertices)==4
    return o
def ball(x,y,z,r,m,s=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=(x,y,z),segments=40,ring_count=24); o=bpy.context.object; o.scale=s; o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
def tube(pts,r,m):
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=6; c.use_fill_caps=True; s=c.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1)
    for b,p in zip(s.bezier_points,pts): b.co=p; b.handle_left_type=b.handle_right_type='AUTO'
    o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); c.materials.append(m); return o
def drop(x,y,z,r): cyl(x,y,z+r*1.25,r*.86,r*1.9,WAT,r2=0.0); ball(x,y,z,r,WAT)
def plane(x,y,z,sx,sy,m,rot=(0,0,0)):
    bpy.ops.mesh.primitive_plane_add(size=1,location=(x,y,z)); o=bpy.context.object; o.scale=(sx,sy,1); o.rotation_euler=[math.radians(q) for q in rot]; o.data.materials.append(m); o.visible_shadow=False; return o
D=3.0; XL,XA,XB,XR=-3.8,-.3,-.16,3.8; U=2.82
# shell: back walls, side walls, slabs
box(XL,XA,D,D+.12,0,2.6,BWT,0); box(XB,XR,D,D+.12,0,2.6,WALL,0); box(XL,XR,D,D+.12,U,U+2.6,WALL,0)
for x0,x1 in((-3.96,XL),(XA,XB),(XR,3.96)):
    box(x0,x1,0,D+.12,0,2.6,WALL,0); box(x0,x1,0,D+.12,U,U+2.6,WALL,0)
box(-3.96,3.96,0,D+.12,2.6,U,WALL,0); box(-3.96,3.96,0,D+.12,U+2.6,U+2.8,WALL,0); box(-3.96,3.96,0,D+.12,-.2,-.001,WALL,0)
box(XL,XA,0,D,-.001,.004,BFT,0); box(XB,XR,0,D,-.001,.004,LFT,0); box(XL,XR,0,D,U-.001,U+.004,WFL,0)
# section cut faces
T=U+2.8
for q in((-3.98,XL,-.22,T+.02),(XR,3.98,-.22,T+.02),(XA,XB,0,2.6),(XA,XB,U,T-.2)): box(q[0],q[1],-.03,0,q[2],q[3],CUT,0)
for z0,z1 in((-.22,0),(2.6,U),(T-.2,T+.02)): box(XL,XR,-.03,0,z0,z1,CUT,0)
# ---- Kitchen (upper left)
z=U; box(-2.95,XA-.02,2.42,D,z+.08,z+.86,WHT,0)
for i in range(5):
    x=-2.95+i*.524; box(x+.008,x+.516,2.395,2.42,z+.1,z+.84,LG if i!=2 else LG,.004); box(x+.16,x+.36,2.375,2.395,z+.77,z+.785,CHAR,.002)
box(-2.97,XA,2.36,D,z+.86,z+.9,WHT,.006); box(-2.95,XA,2.985,D,z+.9,z+1.45,BST,0)
box(-3.72,-3.02,2.34,2.98,z+.02,z+1.82,GREY,.02); box(-3.73,-3.01,2.33,2.345,z+1.12,z+1.13,CHAR,0); box(-3.12,-3.09,2.28,2.33,z+1.2,z+1.6,STEEL,.008); box(-3.12,-3.09,2.28,2.33,z+.6,z+1.05,STEEL,.008)
for i in range(3):
    x=-2.95+i*.56; box(x+.006,x+.554,2.62,D,z+1.45,z+2.15,OAKV,.004)
box(-1.22,-.36,2.55,D,z+1.42,z+1.52,STEEL,.01); box(-.95,-.62,2.7,D,z+1.52,z+2.45,STEEL,.008)
box(-1.16,-.44,2.45,2.92,z+.9,z+.915,SCREEN,.004); cyl(-.62,2.68,z+1.0,.13,.17,CHAR,bev=.01); cyl(-.62,2.68,z+1.095,.135,.02,STEEL); ball(-.62,2.68,z+1.12,.02,CHAR)
box(-2.3,-1.55,2.46,2.86,z+.895,z+.906,STEEL,.01); box(-2.26,-1.59,2.5,2.82,z+.9,z+.908,CHAR,.01)
cyl(-1.92,2.9,z+.94,.034,.08,YEL,bev=.006); tube([(-1.92,2.9,z+.95),(-1.92,2.9,z+1.25),(-1.92,2.79,z+1.36),(-1.92,2.66,z+1.27),(-1.92,2.65,z+1.18)],.019,YEL); tube([(-1.9,2.9,z+.99),(-1.8,2.88,z+1.05)],.012,YEL); drop(-1.92,2.65,z+1.08,.02)
cyl(-2.62,2.7,z+1.0,.07,.2,FAB2,bev=.02); 
for i in range(6): tube([(-2.62,2.7,z+1.08),(-2.62+math.cos(i)*.05,2.7+math.sin(i)*.04,z+1.2),(-2.62+math.cos(i)*.14,2.7+math.sin(i)*.1,z+1.27+.03*(i%3))],.006,LEAF); ball(-2.62+math.cos(i)*.14,2.7+math.sin(i)*.1,z+1.28+.03*(i%3),.045,LEAF,(1,.4,.6))
box(-1.45,-1.25,2.5,2.8,z+.9,z+.93,OAK,.006); ball(-1.35,2.62,z+.965,.04,YEL); 
# table + stools
box(-2.5,-1.1,.85,1.5,z+.71,z+.75,OAK,.01)
for x in(-2.42,-1.18):
    for y in(.93,1.42): cyl(x,y,z+.36,.022,.71,CHAR)
for x in(-2.75,-.86): cyl(x,1.15,z+.44,.17,.04,OAK,bev=.01); [tube([(x+.1*math.cos(t),1.15+.1*math.sin(t),z+.43),(x+.15*math.cos(t),1.15+.15*math.sin(t),z+.01)],.012,CHAR) for t in(.8,2.3,3.9,5.5)]
o=plane(-2.0,1.1,U+2.598,1.7,1.35,blotch('stain','#B07A35',2.6,True,3.1),(180,0,0))
for k,zz in enumerate((2.38,2.0,1.45)): drop(-1.95,.98,z+zz,.026)
cyl(-1.95,1.0,z+.86,.12,.22,YEL,r2=.15); cyl(-1.95,1.0,z+.972,.142,.004,WAT)
# ---- Bedroom (upper right)
box(-.12,.72,2.35,D,z,z+2.3,OAKV,.006); box(.296,.304,2.34,2.36,z+.05,z+2.25,CHAR,0); [box(x,x+.015,2.32,2.35,z+.95,z+1.25,CHAR,.003) for x in(.24,.345)]
box(1.15,2.95,2.9,D,z+.1,z+1.05,FAB,.04); box(1.2,2.9,.95,2.9,z+.0,z+.32,OAK,.015); box(1.23,2.87,.98,2.88,z+.32,z+.54,WHT,.06,seg=5)
box(1.19,2.91,.92,2.2,z+.33,z+.6,FAB2,.07,seg=5); box(1.19,2.91,1.95,2.3,z+.5,z+.63,FAB,.05,seg=5)
for x in(1.63,2.47): ball(x,2.62,z+.66,.33,WHT,(1,.55,.36))
box(3.15,3.6,2.5,2.95,z+.06,z+.5,OAK,.01); cyl(3.37,2.72,z+.6,.05,.2,CHAR,bev=.01); cyl(3.37,2.72,z+.79,.15,.2,LAMP,r2=.1)
box(1.42,2.72,2.985,D+.02,z+1.25,z+2.05,SKY,0)
for x in(1.4,2.05,2.70): box(x,x+.04,2.95,D,z+1.22,z+2.08,WHT,.004)
for zz in(1.21,2.05): box(1.4,2.74,2.945,D-.002,z+zz,z+zz+.04,WHT,.004)
for i in range(1,8): box(1.4+i*.163,1.408+i*.163,2.93,2.94,z+1.25,z+2.05,WHT,0)
for x in(1.24,2.8): 
    for i in range(5): cyl(x+(i-2)*.045,2.9,z+1.45,.03,1.5,FAB2)
box(1.05,3.05,2.86,2.88,z+2.18,z+2.2,CHAR,0)
# aircon on right part of back wall
box(2.98,3.72,2.78,D,z+1.72,z+2.0,WHT,.03,seg=5); box(3.02,3.68,2.765,2.8,z+1.725,z+1.765,YEL,.006,(24,0,0)); box(3.55,3.62,2.775,2.782,z+1.9,z+1.912,YEL,0)
for zz in(1.6,1.36): drop(3.2,2.72,z+zz,.022)
MO=blotch('mould','#23291f',9,False,1.7); plane(1.0,.0,0,.01,.01,MO)
plane(.35,1.35,U+2.597,1.25,1.2,MO,(180,0,0)); plane(XB+.004,1.35,U+2.25,.85,1.1,MO,(0,90,0))
# ---- Bathroom (lower left)
box(-3.55,-2.85,2.72,D,.75,.83,OAK,.008); box(-3.45,-2.95,2.6,2.98,.83,.97,WHT,.04,seg=5); tube([(-3.2,2.94,.97),(-3.2,2.94,1.12),(-3.2,2.84,1.15),(-3.2,2.78,1.1)],.013,STEEL)
cyl(-3.2,2.985,1.62,.33,.02,OAK,(90,0,0)); cyl(-3.2,2.97,1.62,.31,.01,mat('mir','#E8EEF0',.03,1),(90,0,0))
box(-3.5,-2.9,2.75,2.98,.35,.38,OAK,.004); box(-3.4,-3.1,2.78,2.95,.38,.5,FAB2,.03)
# toilet, faces the viewer; open cistern lid leaning
tx=-2.15; box(tx-.23,tx+.23,2.74,2.97,.42,.82,WHT,.035,seg=5); box(tx-.25,tx+.25,2.72,2.98,.835,.87,WHT,.015,(0,-7,0)); cyl(tx,2.85,.93,.03,.03,YEL,bev=.004); cyl(tx,2.85,.9,.012,.06,YEL)
ball(tx,2.42,.30,.24,WHT,(.86,1.25,.62)); box(tx-.13,tx+.13,2.25,2.8,0,.3,WHT,.06,seg=5); cyl(tx,2.42,.43,.2,.03,YEL,bev=.012).scale=(1,1.25,1); cyl(tx,2.42,.448,.135,.01,WAT).scale=(1,1.25,1)
cyl(tx+.42,2.93,.72,.055,.11,WHT,(0,90,0)); 
# shower
box(-1.42,-1.405,1.35,D,.05,2.0,GLASS,0); box(-1.43,-1.395,1.33,1.36,.02,2.02,CHAR,.003); box(-1.43,-1.395,1.33,D,2.0,2.03,CHAR,.003)
cyl(-.72,2.9,1.58,.013,1.14,CHAR); cyl(-.72,2.77,2.14,.013,.27,CHAR,(90,0,0)); cyl(-.72,2.65,2.12,.13,.02,CHAR); box(-.85,-.6,2.9,2.98,.98,1.05,CHAR,.01)
box(-1.25,-.95,2.76,D,1.5,1.98,WHT,.04,seg=5); cyl(-1.1,2.75,1.6,.03,.02,CHAR,(90,0,0))
box(-.62,-.4,2.88,D,.55,.57,CHAR,.003); cyl(-.55,2.93,.66,.03,.17,YEL,bev=.008); cyl(-.46,2.93,.64,.028,.13,FAB,bev=.008)
# floor trap + puddle
cyl(-1.55,.62,.012,.62,.004,mat('pud','#8FC2DA',.03,0,alpha=.55)).scale=(1.15,.62,1)
cyl(-1.55,.62,.017,.2,.012,YEL); cyl(-1.55,.62,.02,.165,.014,STEEL)
for r,n in((.05,6),(.115,12)):
    for i in range(n): t=i*2*math.pi/n; cyl(-1.55+r*math.cos(t),.62+r*math.sin(t),.028,.014,.004,CHAR,v=16)
box(-3.0,-2.0,1.0,1.55,.006,.03,FAB2,.012)
# ---- Living (lower right)
box(1.0,2.9,2.55,D-.02,.12,.42,OAK,.01); [box(x,x+.006,2.54,2.56,.13,.41,CHAR,0) for x in(1.63,2.26)]
# crooked TV on yellow bracket
box(1.5,1.66,2.9,D,.95,1.78,YEL,.01); box(2.1,2.26,2.9,D,.95,1.78,YEL,.01); box(1.25,2.56,2.84,2.89,.84,1.6,SCREEN,.012,(0,6,0))
box(1.1,1.4,2.7,2.85,.42,.52,FAB2,.01); cyl(2.65,2.75,.53,.06,.2,FAB,bev=.02)
# sofa against partition, facing right
box(-.12,.78,.75,2.35,.1,.4,FAB,.05,seg=5); box(-.12,.14,.75,2.35,.3,.86,FAB,.07,seg=5); box(-.1,.8,.72,.92,.2,.6,FAB,.06,seg=5); box(-.1,.8,2.2,2.4,.2,.6,FAB,.06,seg=5); box(.12,.82,.94,1.55,.38,.53,FAB,.05,seg=5); box(.12,.82,1.57,2.18,.38,.53,FAB,.05,seg=5)
box(.16,.3,1.0,1.4,.52,.9,YEL,.06,(0,-14,0),5); box(.16,.3,1.7,2.08,.52,.86,FAB2,.06,(0,-14,0),5)
box(.9,2.5,.95,2.25,.004,.018,FAB2,.006); cyl(1.6,1.6,.36,.38,.03,OAK,bev=.008); [cyl(1.6+.25*math.cos(t),1.6+.25*math.sin(t),.18,.015,.35,CHAR) for t in(.5,2.6,4.7)]; cyl(1.5,1.55,.42,.05,.09,WHT,bev=.01); box(1.62,1.85,1.5,1.68,.375,.4,CHAR,.004)
tube([(1.6,1.5,2.6),(1.6,1.5,2.1)],.006,CHAR); cyl(1.6,1.5,2.0,.22,.2,WHT,r2=.06); ball(1.6,1.5,1.92,.06,LAMP)
# door in back wall: frame, dark opening, sagging leaf ajar
box(2.98,3.72,2.985,D+.005,0,2.12,CHAR,0)
for x in(2.94,3.72): box(x,min(x+.05,3.79),2.94,D,0,2.16,WHT,.004)
box(2.935,3.775,2.93,D-.002,2.11,2.17,WHT,.004)
d=box(2.99,3.70,2.9,2.94,.03,2.08,YEL,.006); 
piv=Vector((3.70,2.92,1.05)); d.location=piv+Vector((-.33,-.13,-.02)); d.rotation_euler=(0,math.radians(2.6),math.radians(21))
h=cyl(3.1,2.6,1.0,.014,.13,CHAR,(0,90,21)); h.location=(3.13,2.655,1.0); ball(3.08,2.68,1.0,.022,CHAR)
# distribution board above TV-side
box(2.36,2.80,2.93,D,1.82,2.12,WHT,.012); box(2.39,2.77,2.915,2.935,1.87,2.03,CHAR,.004)
for i in range(6): box(2.41+i*.058,2.455+i*.058,2.9,2.92,1.89,2.01,WHT,.003); box(2.42+i*.058,2.445+i*.058,2.885,2.905,(1.95 if i!=3 else 1.9),(1.985 if i!=3 else 1.935),CHAR if i!=3 else YEL,.002)
# tented tiles
box(2.42,3.58,.36,.94,.0045,.007,mat('bed','#8C8375',.95),0)
box(2.42,2.985,.36,.94,.0,.014,LFT,.003,(0,-13,0)).location=(2.70,.65,.075); box(3.015,3.58,.36,.94,0,.014,LFT,.003,(0,13,0)).location=(3.29,.65,.075)
box(2.42,2.985,.365,.935,0,.006,YEL,.0,(0,-13,0)).location=(2.702,.65,.066); box(3.015,3.58,.365,.935,0,.006,YEL,.0,(0,13,0)).location=(3.288,.65,.066)
# plant
cyl(.98,2.72,.17,.13,.32,WHT,r2=.17)
for i in range(11):
    t=i*2.4; L=.22+.03*(i%4); zt=.75+.09*(i%5); tube([(.98,2.72,.32),(.98+L*.4*math.cos(t),2.72+L*.3*math.sin(t),zt-.1),(.98+L*math.cos(t),2.68+L*.6*math.sin(t),zt)],.006,LEAF); ball(.98+L*math.cos(t),2.68+L*.6*math.sin(t),zt,.085,LEAF,(1,.35,.62)).rotation_euler=(0,random.uniform(-.8,.8),t)
# lights
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,.985,.96,1); w.node_tree.nodes['Background'].inputs[1].default_value=.8
def area(loc,tgt,size,e,col=(1,1,1)):
    l=bpy.data.lights.new('a','AREA'); l.energy=e; l.size=size; l.color=col; o=bpy.data.objects.new('a',l); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o)
area((-6,-7,8),(0,1.5,2.5),2.2,900,(1,.98,.95)); area((5,-9,2),(0,2,2.6),6,220,(.93,.97,1))
# camera
cx,cz=0,2.7; cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co; co.location=(cx,-10.5,cz); co.rotation_euler=(math.pi/2,0,0)
fw=8.14; cam.sensor_width=36; cam.lens=36*10.47/fw; H=round(W*5.96/8.14)
r=sc.render; r.engine='CYCLES'; r.resolution_x=W; r.resolution_y=H; r.film_transparent=True; sc.cycles.samples=SPP; sc.cycles.use_denoising=True; sc.cycles.denoiser='OPENIMAGEDENOISE'; sc.cycles.max_bounces=6; sc.cycles.adaptive_threshold=.02
sc.view_settings.view_transform='Standard'; sc.view_settings.look='None'; sc.view_settings.exposure=float(a[4]) if len(a)>4 else 0
r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; r.filepath=OUT; bpy.ops.render.render(write_still=True)
