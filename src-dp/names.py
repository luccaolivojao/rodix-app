# Gera names.js: nomes fictícios com base geográfica para os clubes (camada visual; os nomes internos não mudam).
import json, re, unicodedata, sys
from playwright.sync_api import sync_playwright
def W(s): return [x.strip() for x in s.split(',')]
P = {
 'BRA': W('Sorocaba,Uberaba,Londrina,Caxias,Joinville,Anápolis,Petrolina,Mossoró,Imperatriz,Marabá,Dourados,Cascavel,Blumenau,Pelotas,Franca,Bauru,Taubaté,Araraquara,Niterói,Campos,Ilhéus,Juazeiro,Sobral,Caruaru,Arapiraca,Parnaíba,Santarém,Rondonópolis,Itajaí,Maringá,Uberlândia,Ipatinga,Barueri,Osasco,Jundiaí,Limeira,Macaé,Volta Redonda,Camaçari,Caucaia,Rio Branco,Boa Vista,Palmas,Macapá,Porto Velho,Aracaju'),
 'ENG': W('Kendal,Hexham,Penrith,Whitby,Ripon,Skipton,Malvern,Ludlow,Stroud,Frome,Wells,Hove,Lewes,Rye,Alnwick,Buxton,Matlock,Louth,Ely,Thetford,Sudbury,Diss,Marlow,Henley,Witney,Banbury,Devizes,Sherborne,Bodmin,Truro,Barnstaple,Tiverton,Keswick,Ulverston,Otley,Selby,Beverley,Stamford,Oakham,Evesham,Ledbury,Settle,Clitheroe,Kirkby,Morpeth,Amersham,Ashby,Uttoxeter'),
 'ESP': W('Teruel,Soria,Cuenca,Zamora,Ávila,Segovia,Lugo,Ourense,Huesca,Jaca,Ronda,Antequera,Lorca,Yecla,Gandía,Alcoy,Reus,Vic,Manresa,Tudela,Estella,Haro,Calahorra,Astorga,Benavente,Plasencia,Trujillo,Zafra,Utrera,Écija,Baza,Guadix,Úbeda,Baeza,Requena,Sagunto,Olot,Figueres,Laredo,Llanes,Tineo,Verín,Sigüenza,Molina'),
 'ITA': W('Lucca,Siena,Arezzo,Grosseto,Orvieto,Assisi,Spoleto,Gubbio,Urbino,Fano,Faenza,Imola,Carpi,Crema,Lodi,Vigevano,Asti,Alba,Cuneo,Saluzzo,Aosta,Trento,Rovereto,Belluno,Chioggia,Fermo,Teramo,Chieti,Matera,Gallipoli,Ostuni,Ragusa,Noto,Trani,Barletta,Amalfi,Gaeta,Formia,Velletri,Tivoli'),
 'GER': W('Lindau,Füssen,Passau,Bamberg,Coburg,Fulda,Marburg,Wetzlar,Goslar,Hameln,Celle,Stade,Husum,Schleswig,Wismar,Stralsund,Görlitz,Bautzen,Meißen,Weimar,Gotha,Suhl,Ansbach,Amberg,Landshut,Kempten,Biberach,Tübingen,Rottweil,Baden,Speyer,Worms,Andernach,Siegburg,Soest,Minden,Lemgo,Emden,Leer,Verden'),
 'FRA': W('Albi,Agen,Auch,Cahors,Rodez,Millau,Narbonne,Sète,Arles,Gap,Digne,Vienne,Mâcon,Beaune,Autun,Nevers,Vichy,Aurillac,Tulle,Brive,Cognac,Saintes,Niort,Cholet,Saumur,Vannes,Quimper,Morlaix,Dinan,Vitré,Lisieux,Bayeux,Évreux,Senlis,Provins,Sens,Langres,Épinal,Sélestat,Dole'),
 'POR': W('Viseu,Lamego,Guarda,Covilhã,Tomar,Abrantes,Elvas,Estremoz,Beja,Serpa,Tavira,Lagos,Silves,Sines,Óbidos,Peniche,Pombal,Águeda,Ovar,Espinho,Amarante,Mirandela,Valença,Fafe,Barcelos,Esposende,Cantanhede,Ourém,Almada,Palmela,Moura,Loulé'),
 'NED': W('Zutphen,Deventer,Kampen,Harlingen,Sneek,Franeker,Edam,Hoorn,Enkhuizen,Gouda,Delft,Schiedam,Veere,Goes,Hulst,Grave,Tiel,Culemborg,Elburg,Hattem,Oldenzaal,Coevorden,Meppel,Steenwijk,Bolsward,Dokkum,Naarden,Weesp,Heusden,Gorinchem'),
 'BEL': W('Damme,Veurne,Diksmuide,Ieper,Poperinge,Tielt,Deinze,Ronse,Geraardsbergen,Aalst,Lier,Herentals,Geel,Mol,Diest,Tienen,Halle,Nijvel,Waver,Dinant,Bouillon,Spa,Stavelot,Malmedy,Durbuy,Ath,Binche,Thuin'),
 'TUR': W('Amasya,Tokat,Sivas,Kars,Artvin,Sinop,Bartın,Bolu,Bursa,Edirne,Muğla,Isparta,Burdur,Niğde,Kırşehir,Yozgat,Mardin,Siirt,Ordu,Giresun,Çorum,Uşak,Kilis,Tunceli'),
 'SAU': W('Taif,Abha,Jizan,Najran,Tabuk,Hail,Yanbu,Jubail,Arar,Sakaka,Unaizah,Bisha,Khobar,Qatif,Hofuf,Rabigh,Duba,Wajh,Turaif,Zulfi,Shaqra,Sabya'),
 'ARG': W('Tandil,Azul,Olavarría,Junín,Pergamino,Rafaela,Reconquista,Venado Tuerto,Villa María,Río Cuarto,Gualeguaychú,Concordia,Goya,Oberá,Tartagal,Orán,San Rafael,Chilecito,Zapala,Trelew,Esquel,Necochea'),
 'USA': W('Asheville,Boise,Duluth,Fargo,Tacoma,Spokane,Eugene,Reno,Tucson,El Paso,Waco,Mobile,Savannah,Macon,Dayton,Toledo,Akron,Erie,Albany,Trenton,Dover,Salem,Provo,Billings,Topeka,Peoria'),
 'OUT': W('Split,Zadar,Brno,Plzeň,Tromsø,Bodø,Győr,Pécs,Aarhus,Odense,Lahti,Tampere'),
}
N = {
 'BRA':('{n} de {p}', W('Falcões,Canários,Jaguares,Pioneiros,Navegantes,Bandeirantes,Tropeiros,Garças,Onças,Faróis,Cometas,Guardiões')),
 'ENG':('{p} {n}', W('Herons,Badgers,Lanterns,Millers,Beacons,Foresters,Mariners,Falcons,Stags,Weavers,Otters,Kestrels')),
 'ESP':('{n} de {p}', W('Halcones,Linces,Cóndores,Molinos,Faroleros,Arqueros,Ciervos,Cometas,Vientos,Robles')),
 'ITA':('{n} {p}', W('Aquile,Lupi,Cervi,Falchi,Grifoni,Delfini,Comete,Querce,Torri,Volpi')),
 'GER':('{p} {n}', W('Adler,Falken,Luchse,Hirsche,Biber,Kometen,Eichen,Türme,Wölfe,Dachse')),
 'FRA':('{n} de {p}', W('Faucons,Lynx,Hérons,Renards,Comètes,Chênes,Phares,Cerfs,Loups,Ailes')),
 'POR':('{n} de {p}', W('Falcões,Linces,Faróis,Cometas,Carvalhos,Navegantes,Cegonhas,Moinhos,Guardiões,Veados')),
 'NED':('{p} {n}', W('Molens,Reigers,Valken,Vossen,Schippers,Kometen,Otters,Torens')),
 'BEL':('{p} {n}', W('Valken,Vossen,Reigers,Torens,Kometen,Herten,Eiken,Otters')),
 'TUR':('{p} {n}', W('Atmacaları,Kartalları,Fenerleri,Yıldızları,Geyikleri,Dağcıları')),
 'SAU':('{n} {p}', W('Suqour,Nujoum,Fursan,Shuhub,Ghizlan')),
 'ARG':('{n} de {p}', W('Halcones,Pumas,Cóndores,Faroleros,Cometas,Molinos')),
 'USA':('{p} {n}', W('Herons,Comets,Pioneers,Bison,Kestrels,Lanterns')),
 'OUT':('{p} {n}', W('Falcons,Comets,Beacons,Stags')),
}
def plain(s): return re.sub(r'[^A-Za-z]','',unicodedata.normalize('NFD',s.replace('ı','i').replace('ø','o')).encode('ascii','ignore').decode())
with sync_playwright() as pw:
    b=pw.chromium.launch(); pg=b.new_page(); pg.goto('file://'+sys.argv[1]); pg.wait_for_timeout(1500)
    rows=pg.evaluate("""()=>{const o=[];const all=new Set(LEAGUE_DEFS);for(const k in LDEF)all.add(LDEF[k]);
      for(const l of all)for(const c of l.clubs)o.push([c[0],l.co]);for(const u of UPD2027.add)o.push([u[1][0],LDEF[u[0]].co]);
      for(const g of GUEST_EU)o.push([g[0],g[5]]);for(const g of GUEST_SA)o.push([g[0],g[6]]);return o}""")
    b.close()
seen={}; 
for n,co in rows: seen.setdefault(n,co if co in P else ('SAU' if co=='KSA' else 'OUT'))
count={}; codes=set(); out={}
for name in sorted(seen):
    co=seen[name]; i=count.get(co,0); count[co]=i+1
    places=P[co]; fmt,nicks=N[co]
    place=places[i%len(places)]; nick=nicks[(i+i//len(places))%len(nicks)]
    new=fmt.format(n=nick,p=place)
    if co=='FRA' and plain(place)[0] in 'AEIOU': new=new.replace(' de '+place," d'"+place)
    base=plain(place).upper(); code=base[:3]; k=3
    while code in codes and k<len(base): code=base[:2]+base[k]; k+=1
    ni=plain(nick).upper()
    for alt in (base[0]+ni[:2], base[:2]+ni[0], base[0]+ni[0]+base[1], ni[:3]):
        if code not in codes: break
        code=alt
    j=2
    while code in codes: code=base[:2]+str(j); j+=1
    codes.add(code); out[name]=[new,code,place]
assert len({v[0] for v in out.values()})==len(out), 'nomes repetidos'
open('names.js','w',encoding='utf-8').write('/* gerado por names.py — nome interno: [nome exibido, sigla, cidade]. Não reordenar nem regerar: estes valores são permanentes. */\nconst DPN = '+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n')
print(len(out), count)
