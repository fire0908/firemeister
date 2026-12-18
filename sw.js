self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
// 서버 푸시(FCM 등)를 나중에 붙일 때를 대비한 처리
self.addEventListener('push',e=>{
  let data={};try{data=e.data?e.data.json():{}}catch(_){}
  const n=data.notification||data;
  e.waitUntil(self.registration.showNotification(n.title||'투표 결과가 나왔어요',{body:n.body||'눌러서 순위를 확인하세요',tag:'vote-result'}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
    for(const c of list){if('focus' in c)return c.focus()}
    return self.clients.openWindow('./');
  }));
});
