# gera src-dp/tutorial.js (textos: pt, en, es, fr, de, tr; {Rótulo} vira o nome real do botão no idioma do jogo)
import json
C=[]
def cat(k,title,steps): C.append({'k':k,'title':title,'steps':[{'go':g,'el':e,'tx':t} for g,e,t in steps]})
hub='hub'
DP='[data-dp="%s"]'; DPC='[data-dpc="%s"]'
cat('start',['Comece aqui: seu primeiro DataPack','Start here: your first DataPack','Empieza aquí: tu primer DataPack','Commencez ici : votre premier DataPack','Start: dein erstes DataPack','Buradan başla: ilk DataPack’in'],[
 (hub,'.dpx-acts [data-dp="create"]',['Toque em {Criar DataPack}. Ele fica no início da tela DataPacks, abaixo do banner.','Tap {Criar DataPack}. It is on the DataPacks home screen, below the banner.','Toca {Criar DataPack}. Está en el inicio de DataPacks, debajo del banner.','Touchez {Criar DataPack}. Il est à l’accueil des DataPacks, sous la bannière.','Tippe auf {Criar DataPack}. Er steht auf der DataPacks-Startseite unter dem Banner.','{Criar DataPack} düğmesine dokun. DataPacks ana ekranında, afişin altında.']),
 ('ed:clubs','.grid2',['Escolha a {Liga} e o {Clube} que quer mudar. Exemplo: o time do seu bairro no lugar de um clube.','Pick the {Liga} and the {Clube} you want to change. Example: put your neighbourhood team in place of a club.','Elige la {Liga} y el {Clube} que quieres cambiar. Ejemplo: el equipo de tu barrio en lugar de un club.','Choisissez la {Liga} et le {Clube} à modifier. Exemple : l’équipe de votre quartier à la place d’un club.','Wähle {Liga} und {Clube}, die du ändern willst. Beispiel: dein Stadtteilteam statt eines Vereins.','Değiştirmek istediğin {Liga} ve {Clube} seç. Örnek: bir kulübün yerine mahalle takımın.']),
 ('ed:clubs','#ed-name',['Toque no nome e escreva o novo. Exemplo: «Unidos da Vila».','Tap the name and type the new one. Example: “Unidos da Vila”.','Toca el nombre y escribe el nuevo. Ejemplo: «Unidos da Vila».','Touchez le nom et écrivez le nouveau. Exemple : « Unidos da Vila ».','Tippe auf den Namen und schreib den neuen. Beispiel: „Unidos da Vila“.','Ada dokunup yenisini yaz. Örnek: “Unidos da Vila”.']),
 ('ed:clubs',DP%'ed-save',['No fim da página, toque em {Salvar}. O pacote é instalado e já fica ativo.','At the bottom of the page, tap {Salvar}. The pack is installed and turned on.','Al final de la página, toca {Salvar}. El paquete se instala y queda activo.','En bas de la page, touchez {Salvar}. Le pack est installé et activé.','Tippe unten auf {Salvar}. Das Paket wird installiert und aktiviert.','Sayfanın altında {Salvar} düğmesine dokun. Paket kurulur ve açılır.']),
 ('mine','.dpx-sw',['Pronto! Ele aparece em {Meus}. Esta chave liga e desliga o pacote: verde é ativo.','Done! It shows up under {Meus}. This switch turns the pack on and off: green means on.','¡Listo! Aparece en {Meus}. Este interruptor lo activa o desactiva: verde es activo.','C’est fait ! Il apparaît dans {Meus}. Cet interrupteur l’active ou le désactive : vert = actif.','Fertig! Es steht unter {Meus}. Der Schalter aktiviert das Paket: grün heißt aktiv.','Tamam! {Meus} altında görünür. Bu anahtar paketi açar kapatır: yeşil açık demek.']),
])
cat('account',['Criar conta e entrar','Account and sign-in','Cuenta e inicio de sesión','Compte et connexion','Konto und Anmeldung','Hesap ve giriş'],[
 (hub,DPC%'account',['Toque neste ícone, no canto de cima à direita, para abrir a conta. Só precisa dela para publicar, avaliar e denunciar.','Tap this icon in the top right corner to open your account. You only need one to publish, rate and report.','Toca este icono, arriba a la derecha, para abrir la cuenta. Solo la necesitas para publicar, puntuar y denunciar.','Touchez cette icône en haut à droite pour ouvrir le compte. Il ne sert que pour publier, noter et signaler.','Tippe oben rechts auf dieses Symbol. Ein Konto brauchst du nur zum Veröffentlichen, Bewerten und Melden.','Sağ üstteki bu simgeye dokun. Hesap yalnızca yayınlamak, puanlamak ve şikâyet için gerekir.']),
 ('signup','#dpa-nick',['Para criar: escolha um nome de usuário (3 a 20 letras, números ou _). Ele não muda depois.','To sign up: choose a username (3 to 20 letters, numbers or _). It cannot be changed later.','Para registrarte: elige un usuario (3 a 20 letras, números o _). No se cambia después.','Pour créer : choisissez un nom (3 à 20 lettres, chiffres ou _). Il ne change plus ensuite.','Zum Erstellen: wähle einen Namen (3–20 Buchstaben, Zahlen oder _). Er bleibt für immer.','Kayıt için: kullanıcı adı seç (3-20 harf, rakam veya _). Sonradan değişmez.']),
 ('signup','#dpa-pass',['Digite a senha (6 ou mais) e repita ao lado. Anote: sem e-mail, não dá para recuperar.','Type a password (6 or more) and repeat it next to it. Write it down: without e-mail it cannot be recovered.','Escribe la contraseña (6 o más) y repítela al lado. Anótala: sin correo no se recupera.','Tapez le mot de passe (6 ou plus) et répétez-le à côté. Notez-le : sans e-mail, pas de récupération.','Passwort eingeben (mind. 6) und daneben wiederholen. Notiere es: ohne E-Mail keine Wiederherstellung.','Şifre gir (en az 6) ve yanında tekrarla. Not al: e-posta olmadığı için kurtarılamaz.']),
 ('signup','#dp-root .dpa-go',['Avatar é opcional. Marque que aceita as regras e toque em {Criar conta}.','The avatar is optional. Tick that you accept the rules and tap {Criar conta}.','El avatar es opcional. Acepta las reglas y toca {Criar conta}.','L’avatar est facultatif. Acceptez les règles et touchez {Criar conta}.','Der Avatar ist optional. Regeln akzeptieren und auf {Criar conta} tippen.','Avatar isteğe bağlı. Kuralları kabul et ve {Criar conta} düğmesine dokun.']),
 ('login','#dp-root .dpa-go',['Já tem conta? Digite nome e senha e toque em {Entrar}. Com «Permanecer conectado», não precisa repetir.','Already have an account? Type name and password and tap {Entrar}. With “stay signed in” you will not need to repeat it.','¿Ya tienes cuenta? Escribe usuario y contraseña y toca {Entrar}. Con «mantener sesión» no repites.','Déjà un compte ? Nom, mot de passe puis {Entrar}. Avec « rester connecté », inutile de recommencer.','Schon ein Konto? Name und Passwort, dann {Entrar}. Mit „angemeldet bleiben“ nur einmal.','Hesabın var mı? Ad ve şifreyi yaz, {Entrar} düğmesine dokun. “Oturum açık kalsın” ile tekrar gerekmez.']),
])
cat('create',['Criar um DataPack do zero','Create a DataPack from scratch','Crear un DataPack desde cero','Créer un DataPack de zéro','Ein DataPack neu erstellen','Sıfırdan DataPack oluştur'],[
 (hub,'.dpx-nav [data-dp="create"]',['De qualquer tela dos DataPacks, a aba {Criar}, no alto, começa um pacote novo.','From any DataPacks screen, the {Criar} tab at the top starts a new pack.','Desde cualquier pantalla de DataPacks, la pestaña {Criar}, arriba, inicia un paquete.','Depuis tout écran DataPacks, l’onglet {Criar} en haut démarre un pack.','Auf jedem DataPacks-Bildschirm startet der Reiter {Criar} oben ein neues Paket.','Her DataPacks ekranında üstteki {Criar} sekmesi yeni paket başlatır.']),
 ('ed:info','#ed-pname',['Na aba {Nome do pacote}, dê um nome, autor e descrição. Exemplo: «Ligas do meu bairro».','On the {Nome do pacote} tab, set name, author and description. Example: “My neighbourhood leagues”.','En la pestaña {Nome do pacote}, pon nombre, autor y descripción. Ejemplo: «Ligas de mi barrio».','Dans l’onglet {Nome do pacote}, donnez un nom, un auteur et une description. Exemple : « Ligues de mon quartier ».','Im Reiter {Nome do pacote}: Name, Autor und Beschreibung. Beispiel: „Ligen meines Viertels“.','{Nome do pacote} sekmesinde ad, yazar ve açıklama gir. Örnek: “Mahalle liglerim”.']),
 ('ed:clubs','.seg',['Estas abas dividem o trabalho: {Clube}, {Jogadores}, {Campeonatos} e {Nome do pacote}. Mude só o que quiser.','These tabs split the work: {Clube}, {Jogadores}, {Campeonatos} and {Nome do pacote}. Change only what you want.','Estas pestañas dividen el trabajo: {Clube}, {Jogadores}, {Campeonatos} y {Nome do pacote}. Cambia solo lo que quieras.','Ces onglets organisent le travail : {Clube}, {Jogadores}, {Campeonatos} et {Nome do pacote}. Ne changez que ce que vous voulez.','Die Reiter: {Clube}, {Jogadores}, {Campeonatos}, {Nome do pacote}. Ändere nur, was du willst.','Sekmeler: {Clube}, {Jogadores}, {Campeonatos}, {Nome do pacote}. Sadece istediğini değiştir.']),
 ('ed:clubs',DP%'ed-undo',['Errou? {Desfazer} volta uma mudança por vez.','Made a mistake? {Desfazer} reverts one change at a time.','¿Te equivocaste? {Desfazer} revierte un cambio cada vez.','Une erreur ? {Desfazer} annule un changement à la fois.','Vertippt? {Desfazer} nimmt je eine Änderung zurück.','Hata mı yaptın? {Desfazer} değişiklikleri tek tek geri alır.']),
])
cat('edit',['Clubes, escudos, uniformes e jogadores','Clubs, badges, kits and players','Clubes, escudos, uniformes y jugadores','Clubs, écussons, maillots et joueurs','Vereine, Wappen, Trikots und Spieler','Kulüp, arma, forma ve oyuncular'],[
 ('ed:clubs','#ed-sh',['Ao lado do nome, mude a {Abreviação} (até 4 letras), o {Estádio} e as cores do clube.','Next to the name, change the {Abreviação} (up to 4 letters), the {Estádio} and the club colours.','Junto al nombre cambia la {Abreviação} (hasta 4 letras), el {Estádio} y los colores.','À côté du nom, changez {Abreviação} (4 lettres max), {Estádio} et les couleurs.','Neben dem Namen: {Abreviação} (bis 4 Zeichen), {Estádio} und Vereinsfarben.','Adın yanında {Abreviação} (en çok 4 harf), {Estádio} ve renkleri değiştir.']),
 ('ed:clubs',DP%'pick-badge',['Para o escudo, toque em {Escudo da galeria} e escolha uma imagem do seu celular. PNG com fundo transparente fica melhor.','For the badge, tap {Escudo da galeria} and pick a picture from your phone. A PNG with transparent background looks best.','Para el escudo, toca {Escudo da galeria} y elige una imagen del teléfono. Mejor un PNG sin fondo.','Pour l’écusson, touchez {Escudo da galeria} et choisissez une image du téléphone. Un PNG sans fond est idéal.','Fürs Wappen auf {Escudo da galeria} tippen und ein Bild wählen. Am besten PNG ohne Hintergrund.','Arma için {Escudo da galeria} düğmesine dokunup telefondan resim seç. Saydam PNG en iyisi.']),
 ('ed:clubs','#home-shirt',['Uniformes: toque em cada quadrado de cor (camisa, detalhe, calção, meias). Há o titular e o reserva.','Kits: tap each colour square (shirt, trim, shorts, socks). There is a home and an away kit.','Uniformes: toca cada cuadro de color (camiseta, detalle, pantalón, medias). Hay titular y suplente.','Maillots : touchez chaque carré de couleur (maillot, détail, short, chaussettes). Domicile et extérieur.','Trikots: auf jedes Farbfeld tippen (Trikot, Detail, Hose, Stutzen). Heim und Auswärts.','Formalar: her renk kutusuna dokun (forma, detay, şort, çorap). İç saha ve deplasman var.']),
 ('ed:players','#ed-pl',['Na aba {Jogadores}, escolha o clube e depois o jogador nesta lista.','On the {Jogadores} tab, pick the club and then the player in this list.','En la pestaña {Jogadores}, elige el club y luego el jugador en esta lista.','Dans l’onglet {Jogadores}, choisissez le club puis le joueur dans cette liste.','Im Reiter {Jogadores}: Verein wählen, dann den Spieler aus dieser Liste.','{Jogadores} sekmesinde kulübü, sonra listeden oyuncuyu seç.']),
 ('ed:players','#ed-fn',['Mude nome, sobrenome, posição, overall e idade. Exemplo: coloque o seu nome no camisa 10.','Change first name, last name, position, overall and age. Example: give your name to the number 10.','Cambia nombre, apellido, posición, overall y edad. Ejemplo: pon tu nombre al 10.','Changez prénom, nom, poste, note et âge. Exemple : mettez votre nom au numéro 10.','Ändere Vor- und Nachname, Position, Stärke und Alter. Beispiel: die Nummer 10 trägt deinen Namen.','Ad, soyad, mevki, güç ve yaşı değiştir. Örnek: 10 numaraya kendi adını ver.']),
 ('ed:players','#ed-to',['{Transferir para} move o jogador para outro clube. Elencos e transferências valem em carreiras novas.','{Transferir para} moves the player to another club. Squads and transfers apply to new careers.','{Transferir para} mueve al jugador a otro club. Plantillas y fichajes valen en carreras nuevas.','{Transferir para} envoie le joueur ailleurs. Effectifs et transferts valent pour les nouvelles carrières.','{Transferir para} wechselt den Spieler. Kader und Transfers gelten in neuen Karrieren.','{Transferir para} oyuncuyu başka kulübe taşır. Kadro ve transferler yeni kariyerlerde geçerli.']),
 ('ed:comps',DP%'pick-logo',['Na aba {Campeonatos}, mude o nome e toque em {Logotipo} para usar uma imagem da galeria.','On the {Campeonatos} tab, rename it and tap {Logotipo} to use a picture from your gallery.','En la pestaña {Campeonatos}, cambia el nombre y toca {Logotipo} para usar una imagen de la galería.','Dans {Campeonatos}, changez le nom et touchez {Logotipo} pour une image de la galerie.','Im Reiter {Campeonatos} umbenennen und über {Logotipo} ein Galeriebild wählen.','{Campeonatos} sekmesinde adı değiştir, galeriden resim için {Logotipo} düğmesine dokun.']),
])
cat('publish',['Salvar rascunho e publicar','Save drafts and publish','Guardar borradores y publicar','Brouillons et publication','Entwürfe und Veröffentlichen','Taslak kaydet ve yayınla'],[
 ('ed:clubs',DP%'ed-draft',['{Salvar rascunho} guarda sem ativar. Continue depois em {Meus}, no botão {Editar}.','{Salvar rascunho} keeps it without turning it on. Continue later under {Meus} with {Editar}.','{Salvar rascunho} guarda sin activar. Sigue luego en {Meus}, con {Editar}.','{Salvar rascunho} garde sans activer. Reprenez dans {Meus} avec {Editar}.','{Salvar rascunho} speichert ohne Aktivierung. Weiter unter {Meus} mit {Editar}.','{Salvar rascunho} açmadan saklar. Sonra {Meus} içinde {Editar} ile devam et.']),
 ('ed:clubs',DP%'ed-publish',['{Publicar} salva e abre o formulário da comunidade. É preciso ter conta.','{Publicar} saves and opens the community form. You need an account.','{Publicar} guarda y abre el formulario de la comunidad. Necesitas cuenta.','{Publicar} enregistre et ouvre le formulaire. Un compte est nécessaire.','{Publicar} speichert und öffnet das Formular. Ein Konto ist nötig.','{Publicar} kaydeder ve formu açar. Hesap gerekir.']),
 ('form','#dpc-name',['Preencha nome e descrição. Sem links, contatos ou ofensas.','Fill in name and description. No links, contacts or insults.','Rellena nombre y descripción. Sin enlaces, contactos ni ofensas.','Remplissez nom et description. Pas de liens, contacts ni insultes.','Name und Beschreibung ausfüllen. Keine Links, Kontakte oder Beleidigungen.','Ad ve açıklamayı doldur. Link, iletişim bilgisi veya hakaret yok.']),
 ('form','#dpc-img',['Escolha uma {Imagem de capa} da galeria (opcional). As imagens são conferidas no seu aparelho.','Choose an {Imagem de capa} from your gallery (optional). Pictures are checked on your device.','Elige una {Imagem de capa} de la galería (opcional). Las imágenes se revisan en tu dispositivo.','Choisissez une {Imagem de capa} (facultatif). Les images sont vérifiées sur votre appareil.','Wähle eine {Imagem de capa} (optional). Bilder werden auf deinem Gerät geprüft.','Galeriden {Imagem de capa} seç (isteğe bağlı). Resimler cihazında denetlenir.']),
 ('form',DPC%'publish',['Marque a declaração de autoria e toque em {Publicar na comunidade}. Entre publicações novas há 10 minutos de espera.','Tick the authorship box and tap {Publicar na comunidade}. New publications are 10 minutes apart.','Marca la declaración y toca {Publicar na comunidade}. Entre publicaciones nuevas hay 10 minutos.','Cochez la déclaration et touchez {Publicar na comunidade}. 10 minutes entre deux publications.','Erklärung ankreuzen und {Publicar na comunidade} tippen. Zwischen neuen Paketen liegen 10 Minuten.','Beyanı işaretle ve {Publicar na comunidade} düğmesine dokun. Yeni yayınlar arasında 10 dakika var.']),
 ('mypage',DPC%'update',['Para mudar o que já publicou, abra o seu pacote e toque em {Atualizar publicação}.','To change something you published, open your pack and tap {Atualizar publicação}.','Para cambiar lo publicado, abre tu paquete y toca {Atualizar publicação}.','Pour modifier une publication, ouvrez votre pack et touchez {Atualizar publicação}.','Zum Ändern dein Paket öffnen und {Atualizar publicação} tippen.','Yayınını değiştirmek için paketini açıp {Atualizar publicação} düğmesine dokun.']),
])
cat('install',['Baixar, instalar e ativar','Download, install and turn on','Descargar, instalar y activar','Télécharger, installer, activer','Laden, installieren, aktivieren','İndir, kur ve aç'],[
 (hub,'.dpx-nav [data-dpc="explore"]',['A aba {Explorar}, no alto, mostra os pacotes da comunidade. Toque em um para abrir.','The {Explorar} tab at the top shows community packs. Tap one to open it.','La pestaña {Explorar}, arriba, muestra los paquetes de la comunidad. Toca uno.','L’onglet {Explorar} en haut montre les packs. Touchez-en un.','Der Reiter {Explorar} oben zeigt Community-Pakete. Tippe eines an.','Üstteki {Explorar} sekmesi topluluk paketlerini gösterir. Birine dokun.']),
 ('page',DPC%'get',['{Baixar gratuitamente} guarda o pacote em {Meus}, ainda desligado. Não precisa de conta.','{Baixar gratuitamente} saves the pack under {Meus}, still off. No account needed.','{Baixar gratuitamente} lo guarda en {Meus}, aún desactivado. Sin cuenta.','{Baixar gratuitamente} l’ajoute à {Meus}, encore désactivé. Sans compte.','{Baixar gratuitamente} legt es unter {Meus} ab, noch aus. Ohne Konto.','{Baixar gratuitamente} paketi kapalı olarak {Meus} içine koyar. Hesap gerekmez.']),
 ('page',DPC%'apply',['{Aplicar} baixa e mostra a prévia do que vai mudar.','{Aplicar} downloads and shows a preview of what will change.','{Aplicar} descarga y muestra una vista previa de los cambios.','{Aplicar} télécharge et montre un aperçu des changements.','{Aplicar} lädt und zeigt eine Vorschau der Änderungen.','{Aplicar} indirir ve neyin değişeceğini gösterir.']),
 ('preview','#modal-box [data-dp="install-on"]',['Na prévia, {Instalar e ativar} liga na hora; {Instalar} só guarda.','In the preview, {Instalar e ativar} turns it on right away; {Instalar} only saves it.','En la vista previa, {Instalar e ativar} lo activa; {Instalar} solo lo guarda.','Dans l’aperçu, {Instalar e ativar} l’active ; {Instalar} l’enregistre seulement.','In der Vorschau aktiviert {Instalar e ativar} sofort; {Instalar} speichert nur.','Önizlemede {Instalar e ativar} hemen açar; {Instalar} sadece kaydeder.']),
 (hub,'.dpx-acts [data-dp="import"]',['Recebeu um arquivo .zip de um amigo? Toque em {Importar .zip} e escolha o arquivo.','Got a .zip file from a friend? Tap {Importar .zip} and choose it.','¿Un amigo te envió un .zip? Toca {Importar .zip} y elígelo.','Un ami vous a envoyé un .zip ? Touchez {Importar .zip} et choisissez-le.','Eine .zip von Freunden? {Importar .zip} tippen und Datei wählen.','Arkadaşından .zip mi geldi? {Importar .zip} düğmesine dokunup dosyayı seç.']),
 ('mine','.dpx-sw',['Em {Meus}, esta chave ativa ou desativa cada pacote quando quiser.','Under {Meus}, this switch turns each pack on or off whenever you like.','En {Meus}, este interruptor activa o desactiva cada paquete.','Dans {Meus}, cet interrupteur active ou désactive chaque pack.','Unter {Meus} schaltet dieser Schalter jedes Paket ein oder aus.','{Meus} içinde bu anahtar her paketi açıp kapatır.']),
])
cat('update',['Atualizar e voltar à versão anterior','Update and roll back','Actualizar y volver atrás','Mettre à jour et revenir','Aktualisieren und zurück','Güncelle ve geri dön'],[
 ('mine','.dpx-seal',['Este selo avisa que o criador publicou uma versão nova. Nada muda sozinho.','This badge means the creator published a new version. Nothing changes on its own.','Este sello avisa que hay versión nueva. Nada cambia solo.','Ce badge signale une nouvelle version. Rien ne change tout seul.','Dieses Zeichen meldet eine neue Version. Nichts ändert sich von selbst.','Bu rozet yeni sürüm olduğunu söyler. Hiçbir şey kendiliğinden değişmez.']),
 ('mine','.dpx-btns [data-dpc="upd"]',['Toque em {Atualizar} e confirme. A versão atual fica guardada. Suas carreiras não são apagadas.','Tap {Atualizar} and confirm. The current version is kept. Your careers are not deleted.','Toca {Atualizar} y confirma. La versión actual se guarda. Tus carreras no se borran.','Touchez {Atualizar} et confirmez. La version actuelle est gardée. Vos carrières restent.','{Atualizar} tippen und bestätigen. Die alte Version bleibt gespeichert, Karrieren auch.','{Atualizar} düğmesine dokunup onayla. Eski sürüm saklanır, kariyerlerin silinmez.']),
 ('mine','.dpx-btns [data-dpc="rev"]',['Não gostou? {Voltar à versão anterior} desfaz a última atualização.','Did not like it? {Voltar à versão anterior} undoes the last update.','¿No te gustó? {Voltar à versão anterior} deshace la última actualización.','Pas convaincu ? {Voltar à versão anterior} annule la dernière mise à jour.','Gefällt nicht? {Voltar à versão anterior} macht das letzte Update rückgängig.','Beğenmedin mi? {Voltar à versão anterior} son güncellemeyi geri alır.']),
])
cat('social',['Favoritar, compartilhar e denunciar','Favourite, share and report','Favoritos, compartir y denunciar','Favoris, partager, signaler','Merken, teilen, melden','Favori, paylaş, şikâyet'],[
 ('page','.dpx-favline [data-dpc="fav"]',['O coração guarda o pacote nos favoritos.','The heart adds the pack to your favourites.','El corazón guarda el paquete en favoritos.','Le cœur ajoute le pack aux favoris.','Das Herz merkt das Paket vor.','Kalp, paketi favorilere ekler.']),
 ('mine','[data-dp="msub"][data-k="fav"]',['Seus favoritos ficam em {Meus}, na opção {Favoritos}.','Your favourites are under {Meus}, in {Favoritos}.','Tus favoritos están en {Meus}, en {Favoritos}.','Vos favoris sont dans {Meus}, onglet {Favoritos}.','Deine Favoriten stehen unter {Meus} bei {Favoritos}.','Favorilerin {Meus} içinde {Favoritos} altında.']),
 ('page',DPC%'share',['{Compartilhar} envia o arquivo por um app de mensagens e mostra o código do pacote, que serve para pesquisar em {Explorar}.','{Compartilhar} sends the file through a messaging app and shows the pack code, which you can search in {Explorar}.','{Compartilhar} envía el archivo por mensajería y muestra el código, que puedes buscar en {Explorar}.','{Compartilhar} envoie le fichier et affiche le code, à rechercher dans {Explorar}.','{Compartilhar} sendet die Datei und zeigt den Code für die Suche unter {Explorar}.','{Compartilhar} dosyayı gönderir ve {Explorar} içinde aranabilen paket kodunu gösterir.']),
 ('page',DPC%'report',['Viu algo errado? Toque em {Denunciar} e escolha o motivo. A conta precisa ter 24 horas. Três denúncias, de contas e aparelhos diferentes, ocultam o pacote.','Something wrong? Tap {Denunciar} and choose a reason. The account must be 24 hours old. Three reports from different accounts and devices hide the pack.','¿Algo mal? Toca {Denunciar} y elige el motivo. La cuenta necesita 24 horas. Tres denuncias de cuentas y dispositivos distintos ocultan el paquete.','Un problème ? {Denunciar} puis le motif. Le compte doit avoir 24 heures. Trois signalements de comptes et appareils différents masquent le pack.','Etwas falsch? {Denunciar} und Grund wählen. Das Konto muss 24 Stunden alt sein. Drei Meldungen verschiedener Konten und Geräte verbergen das Paket.','Sorun mu var? {Denunciar} ve sebep seç. Hesap 24 saatlik olmalı. Farklı hesap ve cihazlardan üç şikâyet paketi gizler.']),
 ('page',DPC%'block',['{Bloquear jogador} faz você não ver mais os pacotes dessa pessoa, só no seu aparelho.','{Bloquear jogador} hides that person’s packs, only on your device.','{Bloquear jogador} oculta los paquetes de esa persona, solo en tu dispositivo.','{Bloquear jogador} masque ses packs, seulement sur votre appareil.','{Bloquear jogador} blendet seine Pakete nur auf deinem Gerät aus.','{Bloquear jogador} o kişinin paketlerini yalnız senin cihazında gizler.']),
])
cat('restore',['Restaurar os dados originais','Restore original data','Restaurar datos originales','Restaurer les données d’origine','Originaldaten wiederherstellen','Orijinal verilere dön'],[
 (hub,'.dpx-tools [data-dp="restore"]',['No fim da tela inicial, {Restaurar dados originais} desliga todos os pacotes. Eles continuam em {Meus}.','At the bottom of the home screen, {Restaurar dados originais} turns every pack off. They stay under {Meus}.','Al final del inicio, {Restaurar dados originais} desactiva todos. Siguen en {Meus}.','En bas de l’accueil, {Restaurar dados originais} désactive tout. Les packs restent dans {Meus}.','Ganz unten schaltet {Restaurar dados originais} alle Pakete aus. Sie bleiben unter {Meus}.','Ana ekranın altında {Restaurar dados originais} tüm paketleri kapatır; {Meus} içinde kalırlar.']),
 (hub,'.dpx-tools [data-dp="backups"]',['{Restaurar backup} traz de volta suas carreiras como estavam numa data guardada pelo jogo.','{Restaurar backup} brings your careers back to a date the game saved.','{Restaurar backup} devuelve tus carreras a una fecha guardada por el juego.','{Restaurar backup} remet vos carrières à une date enregistrée par le jeu.','{Restaurar backup} stellt Karrieren auf einen gespeicherten Stand zurück.','{Restaurar backup} kariyerlerini oyunun sakladığı bir tarihe döndürür.']),
 ('mine','.dpx-sw',['Para desligar só um pacote, use a chave dele em {Meus}.','To turn off just one pack, use its switch under {Meus}.','Para desactivar solo uno, usa su interruptor en {Meus}.','Pour un seul pack, utilisez son interrupteur dans {Meus}.','Für nur ein Paket den Schalter unter {Meus} nutzen.','Tek paket için {Meus} içindeki anahtarını kullan.']),
])
UI={'title':['Como usar os DataPacks','How to use DataPacks','Cómo usar los DataPacks','Utiliser les DataPacks','So nutzt du DataPacks','DataPacks nasıl kullanılır'],
 'sub':['Escolha um assunto. Cada um leva menos de um minuto.','Pick a topic. Each takes under a minute.','Elige un tema. Cada uno dura menos de un minuto.','Choisissez un sujet. Moins d’une minute chacun.','Wähle ein Thema. Je unter einer Minute.','Bir konu seç. Her biri bir dakikadan kısa.'],
 'skip':['Pular','Skip','Saltar','Passer','Überspringen','Atla'],'back':['Voltar','Back','Atrás','Retour','Zurück','Geri'],'next':['Próximo','Next','Siguiente','Suivant','Weiter','İleri'],
 'end':['Concluir','Finish','Terminar','Terminer','Fertig','Bitir'],'topics':['Assuntos','Topics','Temas','Sujets','Themen','Konular'],'close':['Fechar','Close','Cerrar','Fermer','Schließen','Kapat'],
 'nextcat':['Próximo assunto','Next topic','Siguiente tema','Sujet suivant','Nächstes Thema','Sonraki konu'],
 'demo':['Exemplo do tutorial: nada é salvo nem enviado.','Tutorial example: nothing is saved or sent.','Ejemplo del tutorial: no se guarda ni se envía nada.','Exemple du tutoriel : rien n’est enregistré ni envoyé.','Tutorial-Beispiel: nichts wird gespeichert oder gesendet.','Eğitim örneği: hiçbir şey kaydedilmez veya gönderilmez.']}
js='''/* ---------- DATAPACKS · tutorial guiado: destaca os botões reais, sem salvar nem enviar nada (gerado por tools/gen_tutorial.py) ---------- */
const DPTUT = (() => {
  const CATS = %s;
  const UI = %s;
  const LANGS = ['pt', 'en', 'es', 'fr', 'de', 'tr'];
  const tr = a => a[Math.max(0, LANGS.indexOf(typeof LANG === 'string' ? LANG : 'pt'))] || a[0];
  const text = a => tr(a).replace(/\\{([^}]+)\\}/g, (m, k) => '«' + T(k) + '»');
  const E = v => esc(v), KEY = 'rodix-tut-done';
  const done = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
  document.head.insertAdjacentHTML('beforeend', `<style id="dpt-css">
#dpt{position:fixed;inset:0;z-index:9000;touch-action:none;font-family:'Hanken Grotesk',sans-serif}
#dpt.menu{background:rgba(3,10,7,.9);display:grid;place-items:center;padding:12px}
.dpt-box{background:var(--panel);color:var(--fg);border:1px solid var(--line2);border-radius:18px;padding:16px;width:min(720px,100%%);max-height:100%%;overflow:auto;box-sizing:border-box;touch-action:pan-y}
.dpt-box h3{margin:0;font:900 26px 'Big Shoulders Display',sans-serif;text-transform:uppercase}
.dpt-box p{margin:2px 0 10px;color:var(--mut);font-size:13px}
.dpt-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px;margin-bottom:10px}
.dpt-list button{display:flex;align-items:center;gap:10px;text-align:left;border:1px solid var(--line2);background:var(--panel2);color:var(--fg);border-radius:12px;padding:9px 12px;font:700 13.5px 'Hanken Grotesk',sans-serif;cursor:pointer;min-height:44px}
.dpt-list i{flex:none;width:24px;height:24px;border-radius:50%%;background:var(--line2);display:grid;place-items:center;font-style:normal;font-size:12px}
.dpt-list button.ok i{background:var(--good);color:#04130a}
.dpt-hole{position:fixed;border:3px solid var(--acc);border-radius:14px;box-shadow:0 0 0 200vmax rgba(2,8,5,.74);box-sizing:border-box;cursor:pointer;animation:dptp 1.1s ease-in-out infinite;transition:left .2s,top .2s,width .2s,height .2s}
@keyframes dptp{50%%{border-color:#fff}}
.dpt-arrow{position:fixed;width:34px;height:34px;pointer-events:none;filter:drop-shadow(0 2px 3px rgba(0,0,0,.6))}
.dpt-arrow svg{width:100%%;height:100%%;fill:var(--acc);animation:dptb .8s ease-in-out infinite alternate}
@keyframes dptb{to{transform:translateY(5px)}}
.dpt-card{position:fixed;width:min(340px,calc(100vw - 16px));max-height:calc(100vh - 12px);overflow:auto;box-sizing:border-box;background:var(--panel);color:var(--fg);border:1px solid var(--line2);border-radius:16px;padding:12px 14px;box-shadow:0 10px 30px rgba(0,0,0,.55)}
.dpt-card small{display:flex;justify-content:space-between;gap:8px;color:var(--acc);font-weight:800;font-size:11.5px;text-transform:uppercase;letter-spacing:.04em}
.dpt-card p{margin:6px 0 8px;font-size:14.5px;line-height:1.4}
.dpt-card em{display:block;color:var(--mut);font-size:11.5px;font-style:normal;margin-bottom:8px}
.dpt-row{display:flex;gap:6px;align-items:center}
.dpt-row button{border:1px solid var(--line2);background:var(--panel2);color:var(--fg);border-radius:10px;padding:8px 12px;font:700 13px 'Hanken Grotesk',sans-serif;cursor:pointer;min-height:38px}
.dpt-row button.pri{background:var(--acc);border-color:var(--acc);color:var(--acc-ink);margin-left:auto}
.dpt-row button.ghost{background:none;border-color:transparent;color:var(--mut);padding:8px 4px}
@media (prefers-reduced-motion:reduce){.dpt-hole,.dpt-arrow svg{animation:none}}
</style>`);

  let box = null, cat = null, i = 0, shown = '', timer = 0, seq = 0;
  /* pacote de exemplo: existe só na memória */
  function sample() {
    const pk = DP.blank(tr(['Exemplo: Unidos da Vila', 'Example: Unidos da Vila', 'Ejemplo: Unidos da Vila', 'Exemple : Unidos da Vila', 'Beispiel: Unidos da Vila', 'Örnek: Unidos da Vila']));
    const id = DP.clubs()[0]; pk.key = 'tour'; pk.on = 1; pk.prev = {}; pk.comm = { id: 'tour-ex', up: 1, ver: '1' }; pk.tourNew = true; pk.teams = id ? [{ id, name: 'Unidos da Vila' }] : [];
    return pk;
  }
  async function screen(go) {
    closeModal(); DPC.tourEnd();
    if (go === 'hub') { DPC.tourHub(); }
    else if (go.startsWith('ed:')) { await DPUI.tourEdit(go.slice(3), shown.startsWith('ed:')); }
    else if (go === 'mine') DPUI.tourMine([sample()]);
    else if (go === 'preview') { DPC.tourPage(false, sample()); DPUI.tourPreview(sample()); }
    else if (go === 'page' || go === 'mypage') DPC.tourPage(go === 'mypage', sample());
    else if (go === 'form') DPC.tourForm(sample());
    else if (go === 'signup' || go === 'login') DPC.tourAccount(go);
    shown = go;
  }
  function root(cls, html) {
    if (!box) { box = document.createElement('div'); box.id = 'dpt'; box.setAttribute('translate', 'no'); document.body.appendChild(box); box.addEventListener('click', click); }
    box.className = cls; box.innerHTML = html; return box;
  }
  function stop() { clearInterval(timer); seq++; }
  function restore() { if (!shown) return; closeModal(); DPC.tourEnd(); DPUI.tourDone(); shown = ''; show('s-dp'); DPC.hub(); }
  function menu() {
    stop(); restore(); cat = null; const ok = done();
    root('menu', `<div class="dpt-box" role="dialog"><h3>${E(tr(UI.title))}</h3><p>${E(tr(UI.sub))}</p><div class="dpt-list">${CATS.map((c, n) => `<button type="button" class="${ok.includes(c.k) ? 'ok' : ''}" data-tut="cat" data-k="${c.k}"><i>${ok.includes(c.k) ? '✓' : n + 1}</i><span>${E(tr(c.title))}</span></button>`).join('')}</div><div class="dpt-row"><button type="button" data-tut="close">${E(tr(UI.close))}</button></div></div>`);
  }
  function close() { stop(); restore(); if (box) { box.remove(); box = null; } }
  async function play(k) { await DP.ready; show('s-dp'); cat = CATS.find(c => c.k === k) || CATS[0]; i = 0; shown = shown || 'start'; step(); }
  const target = () => { const s = cat.steps[i]; return [...document.querySelectorAll(s.el)].find(e => e.getClientRects().length) || null; };
  async function step() {
    stop(); const my = seq, s = cat.steps[i], last = i === cat.steps.length - 1;
    root('', '<div class="dpt-hole" data-tut="next" hidden></div><div class="dpt-arrow" hidden><svg viewBox="0 0 24 24"><path d="M9 2h6v10h5l-8 10-8-10h5z"/></svg></div><div class="dpt-card" style="visibility:hidden" role="dialog"></div>');
    try { if (shown !== s.go || s.go === 'preview' || s.go.startsWith('ed:')) await screen(s.go); } catch (e) { console.warn('tutorial', e); }
    if (my !== seq || !box) return;
    const nextCat = CATS[CATS.indexOf(cat) + 1];
    box.querySelector('.dpt-card').innerHTML = `<small><span>${E(tr(cat.title))}</span><span>${i + 1}/${cat.steps.length}</span></small><p>${E(text(s.tx))}</p>${['mine', 'preview', 'page', 'mypage', 'form'].includes(s.go) ? `<em>${E(tr(UI.demo))}</em>` : ''}<div class="dpt-row"><button type="button" class="ghost" data-tut="close">${E(tr(UI.skip))}</button><button type="button" class="ghost" data-tut="menu">${E(tr(UI.topics))}</button>${i ? `<button type="button" data-tut="back">${E(tr(UI.back))}</button>` : ''}<button type="button" class="pri" data-tut="next">${E(last ? (nextCat ? tr(UI.nextcat) : tr(UI.end)) : tr(UI.next))}</button></div>`;
    await new Promise(r => setTimeout(r, 60)); if (my !== seq || !box) return;
    const el = target(); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center', inline: 'center' });
    place(); timer = setInterval(place, 250);
  }
  /* posiciona o destaque, o cartão (onde couber sem tapar o alvo) e a seta */
  function place() {
    if (!box || !cat) return;
    const hole = box.querySelector('.dpt-hole'), arrow = box.querySelector('.dpt-arrow'), card = box.querySelector('.dpt-card'); if (!card) return;
    const W = innerWidth, H = innerHeight, cw = card.offsetWidth, ch = card.offsetHeight, el = target(), px = v => Math.round(v) + 'px';
    card.style.visibility = 'visible';
    if (!el) { hole.hidden = false; arrow.hidden = true; hole.style.cssText = 'left:50%%;top:50%%;width:0;height:0;border:0'; card.style.left = px((W - cw) / 2); card.style.top = px((H - ch) / 2); return; }
    const b = el.getBoundingClientRect(), x0 = Math.max(3, b.left - 6), y0 = Math.max(3, b.top - 6), x1 = Math.min(W - 3, b.right + 6), y1 = Math.min(H - 3, b.bottom + 6), mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    hole.hidden = false; hole.style.cssText = `left:${px(x0)};top:${px(y0)};width:${px(x1 - x0)};height:${px(y1 - y0)}`;
    const G = 40, fit = (v, max) => Math.min(Math.max(6, v), max - 6);
    let x, y, dir = '';
    if (H - y1 >= ch + G) { x = fit(mx - cw / 2, W - cw); y = y1 + G; dir = 'up'; }
    else if (y0 >= ch + G) { x = fit(mx - cw / 2, W - cw); y = y0 - G - ch; dir = 'down'; }
    else if (W - x1 >= cw + G) { x = x1 + G; y = fit(my - ch / 2, H - ch); dir = 'left'; }
    else if (x0 >= cw + G) { x = x0 - G - cw; y = fit(my - ch / 2, H - ch); dir = 'right'; }
    else { x = mx < W / 2 ? W - cw - 6 : 6; y = my < H / 2 ? H - ch - 6 : 6; dir = y0 > 38 ? 'down' : ''; }
    card.style.left = px(x); card.style.top = px(y);
    arrow.hidden = !dir;
    const A = { up: [mx - 17, y1 + 2, 180], down: [mx - 17, y0 - 36, 0], left: [x1 + 2, my - 17, 90], right: [x0 - 36, my - 17, -90] }[dir];
    if (A) { arrow.style.left = px(fit(A[0], W - 34)); arrow.style.top = px(A[1]); arrow.style.transform = `rotate(${A[2]}deg)`; }
  }
  function finish() { const d = done(); if (!d.includes(cat.k)) { try { localStorage.setItem(KEY, JSON.stringify(d.concat(cat.k))); } catch (e) { } } }
  function click(ev) {
    ev.stopPropagation(); const b = ev.target.closest('[data-tut]'); if (!b) return;
    const a = b.dataset.tut;
    if (a === 'close') return close();
    if (a === 'menu') return menu();
    if (a === 'cat') return play(b.dataset.k);
    if (a === 'back') { if (i) { i--; step(); } return; }
    if (a === 'next') { if (i < cat.steps.length - 1) { i++; return step(); } finish(); const n = CATS[CATS.indexOf(cat) + 1]; if (n) { cat = n; i = 0; return step(); } return menu(); }
  }
  return { menu, play, close, cats: () => CATS };
})();
''' % (json.dumps(C,ensure_ascii=False,separators=(',',':')), json.dumps(UI,ensure_ascii=False,separators=(',',':')))
import os
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','src-dp','tutorial.js'),'w',encoding='utf-8').write(js)
print('passos',sum(len(c['steps']) for c in C))
