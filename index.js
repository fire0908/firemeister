const {onDocumentWritten}=require('firebase-functions/v2/firestore');
const {initializeApp}=require('firebase-admin/app');
const {getFirestore}=require('firebase-admin/firestore');
const {getMessaging}=require('firebase-admin/messaging');
initializeApp();

// ★ Firestore 데이터베이스 위치와 같은 지역으로 맞추세요
//   (콘솔 → Firestore → 데이터 탭 상단 또는 설정에서 확인. 서울이면 asia-northeast3, 기본값이면 us-central1)
const REGION='asia-northeast3';

const BAD=['messaging/registration-token-not-registered','messaging/invalid-registration-token'];

exports.notifyVoteClosed=onDocumentWritten({document:'meta/current',region:REGION},async(event)=>{
  const before=event.data.before.exists?event.data.before.data():null;
  const after=event.data.after.exists?event.data.after.data():null;
  if(!after||after.status!=='closed')return;
  if(!Array.isArray(after.results)||!after.results.length)return;
  if(before&&before.status==='closed'&&before.pollId===after.pollId)return; // 같은 투표 중복 발송 방지

  const db=getFirestore();
  const snap=await db.collection('tokens').get();
  const tokens=snap.docs.map(d=>d.data().token||d.id);
  if(!tokens.length)return;

  const title='투표 결과가 나왔어요';
  const body=(after.title?after.title+' · ':'')+'눌러서 순위를 확인하세요';
  const dead=[];

  for(let i=0;i<tokens.length;i+=500){
    const chunk=tokens.slice(i,i+500);
    const res=await getMessaging().sendEachForMulticast({
      tokens:chunk,
      data:{title,body,pollId:String(after.pollId||'')},     // data 전용 → sw.js의 push 핸들러가 알림을 띄움
      webpush:{headers:{Urgency:'high',TTL:'86400'}}
    });
    res.responses.forEach((r,j)=>{if(!r.success&&r.error&&BAD.includes(r.error.code))dead.push(chunk[j])});
  }
  // 만료된 토큰 정리
  await Promise.all(dead.map(t=>db.collection('tokens').doc(t).delete().catch(()=>{})));
  console.log(`sent=${tokens.length} removed=${dead.length}`);
});
