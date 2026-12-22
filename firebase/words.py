"""Filtro de palavras e contatos: uma lista só, usada pelo jogo (src-dp/build.py) e pelas regras (gen_rules.py)."""
import re
WORDS = ['porra','caralho','buceta','boceta','xoxota','piroca','punheta','arrombad[oa]','fdp','puta','putaria','viado','traveco',
 'nazista','nazismo','hitler','estupro','estuprador','pedofil[oa]','pedofilia','porn','porno','pornografia','xvideos',
 'fuck','fucking','shit','bitch','cunt','nigger','nigga','faggot','whore','rape','pedophile','nazi',
 'mierda','pendejo','maricon','puto','chinga','salope','encule','hurensohn','fotze','orospu','amk',
 'bangsat','kontol','memek','ngentot']
EXTRA = ['macac[oa]s? imund[oa]']
SEP = '[ ._*-]?'  # p.o.r.r.a, p o r r a
def frag(w): return SEP.join(t + '+' for t in re.findall(r'\[[^\]]*\]|.', w))  # porrraaa também conta
# aplicado ao texto entre espaços: sem âncoras, que as regras do Firebase limitam
BAD = '[^a-z](' + '|'.join([frag(w) for w in WORDS] + EXTRA) + ')s*[^a-z]'
CONTACT = r'(https?:|www\.|\.com[^a-z0-9]|\.net[^a-z0-9]|\.br[^a-z0-9]|@[a-z0-9]|[^a-z0-9]pix[^a-z0-9]|[0-9]([ ().-]*[0-9]){8})'
ACCENTS = {'a':'áàâãä','e':'éèêë','i':'íìîï','o':'óòôõö','u':'úùûü','c':'ç','n':'ñ'}
LEET = [('0','o'),('1','i'),('3','e'),('4','a'),('5','s'),('7','t'),('@','a'),('$','s')]
