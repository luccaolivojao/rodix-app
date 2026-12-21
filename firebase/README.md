# Central da Comunidade — Firebase (projeto rodix-football-5790f)
- Authentication: E-mail/senha e Anônimo (o anônimo só conta downloads).
- Realtime Database: regras em `database.rules.json` (gerado por `gen_rules.py`). Teste: `npm i --no-save targaryen && node firebase/test_rules.js`.
- Moderação: filtro no app + regras (3 denúncias ocultam o arquivo; 1 publicação nova a cada 10 minutos). Não há painel de administração; para remover algo na mão, apague no console os nós `dp/pub/ID`, `dp/file/ID` e `dp/cover/ID`.
- Plano gratuito (Spark): o banco tem limites de armazenamento e de tráfego mensal; cada pacote tem no máximo 1 MB.
