# Ajustes pontuais no jogo (aplicados uma única vez).
p='../www/index.html'; s=open(p,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
rep('''      <button class="tile" data-act="quick-match">''','''      <button class="tile" data-dp="open"><i data-ico="folder"></i><span><b>DataPacks</b><small>Personalize o jogo</small></span></button>
      <button class="tile" id="dp-newsbtn" hidden><i data-ico="ball"></i><span><b>Novidades 1.4</b><small>Community Update</small></span></button>
      <button class="tile" data-act="quick-match">''')
rep("if (c.custom && (c.cshape || c.cpat || c.cstars)) return mcBadgeSvg(c, size);","if (c.custom && (c.cshape || c.cpat || c.cstars)) return mcBadgeSvg(c, size); if (c.rxc) return rxCrest(c, size);")
rep("custom: c.custom, cshape: c.cshape, cpat: c.cpat, cstars: c.cstars, xi, str: xiStr(xi) }; }","custom: c.custom, cshape: c.cshape, cpat: c.cpat, cstars: c.cstars, rxc: c.rxc, kitH: c.kitH, kitA: c.kitA, xi, str: xiStr(xi) }; }",2)
rep("const kits = teams.map(t => ({ c1: t.c1, c2: t.c2 }));\n  if (kitClash(kits[0].c1, kits[1].c1)) {","const kits = teams.map(t => Object.assign({ c1: t.c1, c2: t.c2 }, t.kitH));\n  if (kitClash(kits[0].c1, kits[1].c1) && teams[1].kitA && !kitClash(kits[0].c1, teams[1].kitA.c1)) kits[1] = Object.assign({}, teams[1].kitA);\n  else if (kitClash(kits[0].c1, kits[1].c1)) {")
rep("shirt: kit.c1, shorts: shade(kit.c2 === '#ffffff' ? kit.c1 : kit.c2, -0.15), ","shirt: kit.c1, shorts: kit.sh || shade(kit.c2 === '#ffffff' ? kit.c1 : kit.c2, -0.15), ")
rep("sock: kit.c1, trim: contrast","sock: kit.so || kit.c1, trim: contrast")
s=s.replace('Rodix Football · versão 1.3 (build 308)','Rodix Football · versão 1.4 (build 309)')
open(p,'w',encoding='utf-8').write(s)
