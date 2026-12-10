T=open('/tmp/su/tools/howitwasbuilt/stil-v2/film.js').read().split('\n')
L=lambda a,b: '\n'.join(T[a-1:b])
head=L(1,248)
head=head.replace('// THE FILM — Ep 06 "How Machu Picchu was built".','// THE FILM — Ep 09 "How Notre-Dame was built".')
head=head.replace("out: 'inca'","out: 'med'")
mid=L(272,272)+'\n'+L(291,291)+'\n'+L(304,312)+'\n'+L(398,405)+'\n'+L(517,527)
tail=L(1082,1103)
parts=open('parts.js').read(); scenes=open('scenes.js').read()
ang='''
  // camera angles per shot: [from time, zoom, focus x, focus y] (world coords; z 1 at 540,1000 = the wide shot)
  const W1 = (t) => [t, 1, 540, 1000];
  const onHit = (hits, t) => hits.reduce((b, h) => (Math.abs(h - t) < Math.abs(b - t) ? h : b), hits[0]);
  const ANG = {
    hook: [[S.stamp182, 1.3, 440, 1350]],
    stone: [[S.downT - 0.15, 1.5, 460, 1400], W1(S.xEng - 0.45)],
    quarry: [[S.sawHits[1], 1.4, 250, 1250], [S.boatT, 1.3, 880, 1330]],
    crane: [[S.liftT + 0.2, 1.25, 330, 1180], [S.landT - 0.9, 1.3, 840, 800]],
    template: [[S.tplHits[0], 1.25, 520, 1300], W1(S.fitT - 0.7), [S.fitT - 0.1, 1.4, 960, 1350]],
    thrust: [[S.pushT + 0.2, 1.3, 540, 900]],
    buttress: [[S.backT - 0.1, 1.3, 700, 950]],
    frame: [[S.keyT - 0.1, 1.35, 540, 1000]],
    glass: [[S.h33T - 0.1, 1.25, 820, 1050]],
    forest: [[S.forestT, 1.35, 420, 1300]],
    gargoyle: [[S.spoutT - 0.2, 1.3, 600, 900]],
    fire: [[S.survT, 1.3, 540, 1150]],
    outro: [[S.neverT + 0.2, 1.4, 560, 1500], W1(S.endCard - 0.3)],
  };
'''
film=open('/tmp/su/tools/howitwasbuilt/stil-v2/film.js').read().split('\n')
import re
n=[i for i,l in enumerate(T) if "Studio.film({" in l][0]+1
studio=L(n,len(T))
open('film.js','w').write('\n'.join([head,mid,parts,scenes,tail,ang,studio])+'\n')
