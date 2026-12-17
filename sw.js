self.addEventListener('install',function(e){ self.skipWaiting(); });
self.addEventListener('activate',function(e){ e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch',function(e){});
self.addEventListener('push',function(e){
  var dados = {};
  try { dados = e.data ? e.data.json() : {}; }
  catch(err){ dados = { body: e.data ? e.data.text() : '' }; }
  var titulo = dados.title || 'Barbearia Pontal';
  var opcoes = {
    body: dados.body || '',
    icon: 'icon-512.png',
    badge: 'badge-tesoura.png',
    vibrate: [200,100,200],
    data: { destino: dados.destino || null, url: dados.url || './' }
  };
  e.waitUntil(self.registration.showNotification(titulo, opcoes));
});
self.addEventListener('notificationclick',function(e){
  e.notification.close();
  var dados = e.notification.data || {};
  var url = dados.url || './';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(cs){
    if (cs.length){
      var cliente = cs[0];
      return cliente.focus().then(function(){
        if (dados.destino) cliente.postMessage({tipo:'abrir-destino',destino:dados.destino});
      }).catch(function(){
        if (dados.destino) cliente.postMessage({tipo:'abrir-destino',destino:dados.destino});
      });
    }
    return self.clients.openWindow(url);
  }));
});
