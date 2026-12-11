/* Rodix Creators · atualização automática (só Edição Creators) */
(function(){
  if(typeof RX_BUILD==='undefined'||typeof CREATOR==='undefined'||!CREATOR) return;
  var BASE='https://raw.githubusercontent.com/luccaolivojao/rodix-app/main/creators/';
  var DBN='rxupd',ST='g';
  function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}return null}
  setTimeout(function(){ try{ ls('rx_ok',String(RX_BUILD)); }catch(e){} },2500);
  function idb(){return new Promise(function(ok,no){try{var r=indexedDB.open(DBN,1);r.onupgradeneeded=function(){r.result.createObjectStore(ST)};r.onsuccess=function(){ok(r.result)};r.onerror=function(){no(r.error)}}catch(e){no(e)}})}
  function put(k,v){return idb().then(function(d){return new Promise(function(ok,no){var t=d.transaction(ST,'readwrite');t.objectStore(ST).put(v,k);t.oncomplete=ok;t.onerror=function(){no(t.error)}})})}
  function banner(b){
    if(document.getElementById('rx-upd'))return;
    var d=document.createElement('div');d.id='rx-upd';
    d.style.cssText='position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:99999;background:#0f2a1c;color:#fff;border:1px solid #3fc27a;border-radius:12px;padding:10px 14px;font:600 14px sans-serif;display:flex;gap:10px;align-items:center;box-shadow:0 6px 24px rgba(0,0,0,.5)';
    d.innerHTML='<span>Nova versão (build '+b+') pronta.</span><button style="background:#3fc27a;color:#06210f;border:0;border-radius:8px;padding:7px 12px;font:700 14px sans-serif">Atualizar agora</button><button style="background:none;color:#9bb;border:0;font:14px sans-serif">Depois</button>';
    var bs=d.querySelectorAll('button');
    bs[0].onclick=function(){location.reload()};
    bs[1].onclick=function(){d.remove()};
    document.body.appendChild(d);
  }
  function check(){
    if(!navigator.onLine)return;
    fetch(BASE+'version.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json()}).then(function(v){
      var b=+v.build; if(!b||b<=RX_BUILD)return;
      if(ls('rx_bad')===String(b))return;      /* essa versão já falhou ao abrir aqui */
      if(ls('rx_have')===String(b)){banner(b);return}
      return fetch(BASE+'game.html?b='+b,{cache:'no-store'}).then(function(r){return r.text()}).then(function(h){
        if(h.length<1e6||h.indexOf('RX_BUILD='+b)<0||h.indexOf('const CREATOR = true')<0||h.indexOf('</html>')<0)return;
        return put('cur',{b:b,h:h}).then(function(){ls('rx_have',String(b));banner(b)});
      });
    }).catch(function(){});
  }
  setTimeout(check,6000);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)setTimeout(check,1500)});
})();
