import json,re,math,collections
F=json.load(open('rasgos.json'))
# grupo, nombre del juego, título, dónde suena, patrón, (dur min,max), brillo ideal, dur ideal, ataque máx, nº
S='''Golpes|jab|Puñetazo rápido|Naruto, Itadori, Jotaro, Luffy…|nu_ljud|5Hit.*/hit|QubodupImpactMeat|qubodupImpactMeat|sfx100v2_hit|CC0-SFX_0/hit|bfh1_hit|.05,.5|900|.18|.05
Golpes|maza|Golpe pesado|Hulk, Reinhardt, Godzilla, Gólem|nu_ljud|qubodupImpact|bfh1_hit|impact\\.|slam|wood_slam|stomp|cannon_hit_wall|.15,1.1|420|.45|.09
Golpes|kick|Patada|Bola de Hammond, patadas y rebotes|nu_ljud|5Hit.*/hit|bfh1_hit|sfx100v2_hit|.08,.6|600|.25|.06
Golpes|hit|Impacto en un enemigo|Lo que más suena: cada vez que das a alguien|nu_ljud|bfh1_hit|5Hit.*/hit|QubodupImpactMeat|qubodupImpactMeat|CC0-SFX_0/hit|sfx100v2_hit|.03,.22|1500|.09|.03
Golpes|kill|Enemigo derrotado|Cada enemigo que cae|slime|splash|creature_die|/die|bfh1_breaking|mnstr|plop|5Hit.*/die|.1,.7|1300|.3|.15
Golpes|hurt|Te hacen daño|Tu personaje recibe un golpe|nu_ljud|bfh1_hit|5Hit|qubodupImpact|impact\\.|creature_hurt|.1,.7|700|.3|.08
Golpes|slam|Golpe contra el suelo|Aterrizajes, pisotones, martillazos|slam|bfh1_rock|qubodupImpactStone|cannon_hit_wall|dull|impact|.3,1.6|350|.8|.15
Filos y armas|sword|Espadazo|Link, Kratos, Joker…|/sword\\.|drawKnife|blade|swish|.12,.8|4500|.35|.25
Filos y armas|clang|Choque de metal|Escudos, espadas que chocan, Capitán América|sword_clash|ImpactMetal|impactMetal|metal_hit|metal-ringing|metalPot|clash|.2,1.6|4000|.7|.08
Filos y armas|saber|Sable láser|Darth Vader|sabre|laserLarge|swish|forceField|.2,2|900|.6|.6
Filos y armas|swing|Arma que corta el aire|Mazas, martillos y bates|swish|swing|.1,.6|1500|.3|.3
Filos y armas|knife|Cuchillada|Cuchillos, shurikens y cartas|knifeSlice|drawKnife|blade|swish|sword\\.|.05,.4|6000|.18|.2
Filos y armas|claw|Zarpazo|Lobezno, Black Panther, Alien|scratch|knifeSlice|blade|swish|cloth|.08,.5|3500|.25|.2
Filos y armas|bite|Mordisco|Pac-Man y las bestias|bite|/eat_|chop|breaking_|wood_breaking|.08,.7|1700|.3|.2
Filos y armas|chain|Cadena|Scorpion, garfios y mangual|chain|keys|armor|metal_falling|.2,1.4|5000|.6|.6
Filos y armas|rifle|Disparo de rifle|Jonesy, Jefe Maestro|gunshot|bang|shot|22_|laser-fire|.12,1.2|1500|.5|.06
Filos y armas|smg|Ráfaga de metralleta|Tracer, D.Va, armas rápidas|shot|bang|22_|tir|burst|.06,.6|2200|.25|.06
Filos y armas|shotgun|Escopetazo|Escopetera, Doom Slayer, Reaper|shotgun.*(trigger|left|right|dual)|shot|bang|cannon|gunshot|Black_Powder|.25,1.8|1100|.8|.08
Filos y armas|reload|Recarga|Al recargar cualquier arma|reload|cocked|equip|metalLatch|metalClick|lock|switch|.12,1.6|3500|.5|.9
Filos y armas|plasma|Disparo láser|Samus, Mega Man, Iron Man|laserSmall|laserRetro|/laser|synth_laser|space_laser|shoot|laserbeam|.1,.8|1800|.35|.1
Filos y armas|dart|Dardo o flecha|Mono dardero, arcos|Bow|swish|pluck|spring|.06,.6|2500|.2|.2
Filos y armas|throw|Lanzar algo|Bombas, escudos, objetos|swish|swing|cloth|air|.1,.6|1800|.25|.25
Explosiones|boom|Explosión|La explosión de fuego normal|explosion|Chunky|bang|cannon|.6,3|450|1.4|.3
Explosiones|nuke|Explosión gigante|Ultis de las gordas|explosion|Distant|cannon_fire|ship_destroyed|deathboom|thunder|2,9|250|3.5|1.5
Explosiones|x_metralla|Explosión de metralla|Granadas y misiles|explosionCrunch|explosion|bang|fw|.4,2|1200|1|.15
Explosiones|meteor|Algo que cae del cielo|Meteoritos y bombardeos|fw|rocket|falling|thrusterFire|ignition|swish|whoosh|loop_noise|.6,3|900|1.3|2
Explosiones|wall|Muro o roca que se rompe|Paredes, rocas y gólems|rock_breaking|rock_falling|stones|item_stone|qubodupImpactStone|Earth|.25,1.8|1500|.7|.5
Explosiones|glass|Cristal roto|Botellas, espejos, cristales|glass_breaking|glass|dishes|.2,1.8|6000|.8|.3
Poderes|magic|Hechizo|Mago, Doctor Strange y otros|magic|spell_|/spell|fantasy_magic|magical|.25,1.8|2200|.7|.8
Poderes|ki|Bola de energía|Goku, Vegeta, Piccolo|forceField|laserLarge|electricspell|phaser|/spell|shoot|laserbeam|60-sci.*/sfx_\\d|.2,1.2|900|.5|.4
Poderes|zap|Descarga eléctrica|Jay, Pikachu, Raiden|electric|/zap|buzz|snaploop|crackle|60-sci.*/sfx_\\d|glitch|.1,1.4|3000|.5|.6
Poderes|thunder|Trueno|Thor, Zeus, Tormenta|thunder|cannon_fire|cannon_hit|Distant|explosion_somewhere|dull|1,14|400|3|2.5
Poderes|flame|Llamarada|Kai, Demonio, Ace|spell_fire|flame|fire_sound|ignition|staff|.3,2.5|1500|.8|1.2
Poderes|frost|Hielo|Sub-Zero, Rey Hielo, Zane|coldsnap|ice\\b|freeze|glass_0|glass|spell_|.25,2|5000|.8|.8
Poderes|agua|Agua|Tanjiro, Aquaman|splash|toilet|footstep_wet|.2,1.6|1600|.6|.4
Poderes|sombraS|Sombras|Batman, Darth Vader, Raven|shade|dark|ghost|weird|breath|lowDown|gravity|.3,2|700|.8|1.2
Poderes|warp|Teletransporte|Portales, parpadeos, Rick|teleport|porta|warp|phaseJump|gravity|60-sci.*/sfx_\\d|.25,2.2|1800|.8|1.2
Poderes|shield|Escudo que se activa|Barreras y burbujas|forceField|shieldhit|recharge|powerup|impact\\.|.2,1.6|1200|.7|.7
Poderes|dash|Impulso|Al esquivar o embestir|swish|air|thruster|swing|.15,.8|1200|.35|.35
Poderes|jump|Salto|Mario, Madeline, saltos largos|phaseJump|spring|swish|jump|cloth|.1,.6|900|.3|.3
Bichos|roar|Rugido|Godzilla, jefes, bestias|roar|monster|giant|ogre|troll|.6,3.5|700|1.5|1.5
Bichos|howl|Aullido|Bestias y noche|howl|wolfman|barking|.4,4|700|1.7|2.5
Bichos|splat|Salpicadura|Inkling, tinta, slimes|slime|splash|plop|.12,.9|1500|.35|.2
Bichos|bubble|Burbuja|Bob Esponja, Steven|bubble|plop|burble|.05,.9|900|.25|.4
Bichos|bossShot|Disparo de un jefe|Aviso de peligro: tiene que notarse|laserLarge|lowFreq|laserRetro|shoot|cannon|shot|electricspell|.15,1|700|.45|.1
Menús|uiabre|Abrir un menú||open|maximize|bookOpen|confirmation|toggle|.05,.6|2000|.25|.3
Menús|uicierra|Cerrar un menú||close|minimize|bookClose|back|.05,.6|1600|.2|.3
Menús|boton|Pulsar un botón||click|rollover|switch|select|tick|pluck|.01,.25|3000|.06|.08
Menús|uielige|Elegir una mejora||confirmation|select|interface|completetask|magical|powerUp|maximize|.15,1.4|2000|.5|.8
Menús|gem|Recoger experiencia|Suena muchísimo: mejor corto y suave|pluck|drop|glass_0|item_gem|tick|coin|bong|select|.03,.35|2500|.14|.06
Menús|coin|Moneda||coin|handleCoins|.08,1|5000|.4|.25
Menús|pickup|Recoger un objeto|Vida, cofres, objetos|item_misc|item_gem|powerUp|power_up|Cure|handle|confirmation|Lvl|level|.1,1.2|2500|.5|.5
Menús|level|Subir de nivel||jingles|level|completetask|power_up|powerUp|gmae|.6,3.2|2000|1.5|2
Menús|ready|Técnica lista|Cuando la ulti está cargada|confirmation|bell|bong|magical|chargestart|recharge|jingles|.3,1.8|2500|.8|.8
Menús|jackpot|Premio gordo|Gachapón, Hakari|jingles|coins|power_up|gmae|level|1,4|2500|2|3
Menús|alarma|Alarma|Aviso de jefe o de bomba|alarm|error|siren|threeTone|beep|.4,4|1200|1.5|2'''
sal=[];uso=collections.Counter()
for l in S.split('\n'):
    P=l.split('|');g,n,t,d=P[:4];q,cb,db,at=P[-4:];pats=[p.replace('\\\\','\\') for p in P[4:-4]];d0,d1=map(float,q.split(','));cb,db,at=float(cb),float(db),float(at)
    C=[]
    for i,p in enumerate(pats):
        # los paréntesis partidos por | se vuelven a unir
        pass
    try:rx=re.compile('|'.join(pats))
    except re.error as e:print(n,e);continue
    for f in F:
        if '__MACOSX' in f['p'] or not rx.search(f['p']) or not d0<=f['d']<=d1:continue
        if n not in('zap','meteor','alarma','jackpot','level') and re.search(r'loop',f['p']):continue
        if f['pk']>=1.6 or f['med']<.02:continue
        s=abs(math.log(f['cen']/cb))+.8*abs(math.log(f['d']/db))+(1.2 if f['at']>at else 0)+.45*uso[f['p']]+(.5 if n not in('smg','coin','jackpot','level','reload','chain') and f['tr']>3 else 0)
        C.append((s,f))
    C.sort(key=lambda x:x[0]);el=[]
    fam=lambda f:re.sub(r'\d+[a-d]?(?=\D*$)','',f['p'])
    for s,f in C:
        if len(el)>=6:break
        if sum(fam(e)==fam(f) for e in el)>=2:continue
        if any(abs(math.log(e['cen']/f['cen']))+abs(math.log(e['d']/f['d']))<.12 for e in el):continue
        el.append(f)
    for e in el:uso[e['p']]+=1
    sal.append(dict(g=g,n=n,t=t,d=d,c=el))
    print(f'{n:9}{len(C):4} |',' · '.join(f"{e['p'].split('/')[1][:8]}/{e['p'].split('/')[-1][:24]} {e['d']:.2f}s {e['cen']}" for e in el))
json.dump(sal,open('sel.json','w'),ensure_ascii=False)
