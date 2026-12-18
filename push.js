// FCM 토큰 발급 + Firestore(tokens 컬렉션)에 저장
import {initializeApp,getApps,getApp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {getMessaging,getToken,isSupported} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging.js';
import {db,doc,setDoc} from './fb.js';

// ★ Firebase 콘솔 → 프로젝트 설정 → 클라우드 메시징 → 웹 푸시 인증서 → '키 쌍' 값을 여기에 붙여넣기
const VAPID_KEY='여기에_VAPID_공개키_붙여넣기';

async function getPushApp(){
  const exist=getApps().find(a=>a.name==='push');if(exist)return exist;
  const cfg=await import('./firebase-config.js');
  const conf=Object.values(cfg).find(v=>v&&typeof v==='object'&&v.apiKey);
  if(!conf)throw new Error('firebase-config.js에서 설정값을 찾지 못했습니다');
  return initializeApp(conf,'push');
}

export async function registerPush(){
  if(!(await isSupported()))throw new Error('이 브라우저는 푸시를 지원하지 않습니다 (아이폰은 홈 화면에 추가 후 앱으로 열어야 합니다)');
  if(!VAPID_KEY||VAPID_KEY.startsWith('여기에'))throw new Error('push.js에 VAPID 키를 넣어주세요');
  if(Notification.permission!=='granted')throw new Error('알림 권한이 허용되지 않았습니다');
  const reg=await navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready);
  const messaging=getMessaging(await getPushApp());
  const token=await getToken(messaging,{vapidKey:VAPID_KEY,serviceWorkerRegistration:reg});
  if(!token)throw new Error('푸시 토큰을 받지 못했습니다');
  await setDoc(doc(db,'tokens',token),{token,ua:navigator.userAgent.slice(0,120),updatedAt:Date.now()});
  try{localStorage.setItem('pushOK','1')}catch(e){}
  return token;
}
