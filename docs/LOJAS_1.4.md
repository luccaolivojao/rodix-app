# Envio da 1.4: o que falta

## Estado
- Android: versionCode 146 (versão 1.4, build 323) em **rascunho** na trilha de produção. A 145 (1.3) continua publicada.
- iOS: versão 1.4.0 criada com o build 118, liberação automática após aprovação, notas e notas para revisão preenchidas. **Não enviada.**

## Antes de enviar (precisa do navegador logado)
1. Firebase: publicar `firebase/database.rules.json` no Realtime Database. Sem isso, publicar e denunciar falham no build 323.
2. Site: substituir `rodix.com.br/legal-rodix-k7q2/privacidade.html` por `docs/site/privacidade.html`.
3. App Store Connect > Privacidade do app: trocar "Dados não coletados" por ID do usuário, ID do dispositivo, Fotos ou vídeos e Outro conteúdo do usuário. Finalidade: funcionalidade do app; vinculados à identidade; sem rastreamento. Publicar.
4. Play Console > Segurança dos dados: coleta sim, compartilhamento não, criptografado em trânsito; IDs de usuário, IDs do dispositivo, Fotos, Outro conteúdo gerado pelo usuário (funcionalidade do app e prevenção de fraude; opcionais). Exclusão de conta: URL da política + `#excluir-conta`.
5. Play Console > Classificação de conteúdo: refazer, marcando que usuários compartilham conteúdo, com denúncia.

## Enviar
- Android: Play Console > Produção > rascunho 146 > Revisar e lançar (publicação gerenciada desligada).
- iOS: workflow `asc-v11.yml`, ref `v1.4-datapacks`, `mode=go`, `minb=118`.
