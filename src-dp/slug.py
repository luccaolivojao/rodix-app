import re, unicodedata
def slug(s): return re.sub(r'[^a-z0-9]+','-',''.join(c for c in unicodedata.normalize('NFD',s) if not unicodedata.combining(c)).lower().replace('ı','i').replace('ø','o')).strip('-')
