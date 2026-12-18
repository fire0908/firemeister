self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));

// FCM 서버 푸시 수신 (폰이 잠겨 있어도 OS가 이 이벤트를 깨워서 실행)
self.addEventListener('push',e=>{
  let p={};try{p=e.data?e.data.json():{}}catch(_){}
  const n=p.notification||p.data||p;
  e.waitUntil(self.registration.showNotification(n.title||'투표 결과가 나왔어요',{
    body:n.body||'눌러서 순위를 확인하세요',
    tag:'vote-result',
    icon:'./icon-192.png',
    badge:'./icon-192.png',
    data:{url:'./'}
  }));
});

self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
    for(const c of list){if('focus' in c)return c.focus()}
    return self.clients.openWindow('./');
  }));
});
