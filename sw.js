self.addEventListener('install',function(e){ self.skipWaiting(); });
self.addEventListener('activate',function(e){ e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch',function(e){});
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
