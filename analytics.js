// ゲーム表示回数カウンタ（個人情報は集めない）
// 既存Firebaseプロジェクト icedance-pairline を流用し、
// rooms/analytics-<game>-<日付>/players/<ランダムID> に1件書いて数える。
(function(){
  try{
    var game=(document.currentScript&&document.currentScript.dataset.game)||"unknown";
    if(!/^[a-z0-9-]+$/.test(game))return;
    var KEY="AIzaSyDY71TQNCOEaKTIhnTN6vnzma4s0P2Deog";
    var d=new Date(Date.now()+9*3600*1000); // 日本時間の日付
    var ymd=d.getUTCFullYear()+String(d.getUTCMonth()+1).padStart(2,"0")+String(d.getUTCDate()).padStart(2,"0");
    function run(){
      fetch("https://identitytoolkit.googleapis.com/v1/accounts:signUp?key="+KEY,{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({returnSecureToken:true})
      }).then(function(r){return r.json()}).then(function(a){
        if(!a.idToken||!a.localId)return;
        var base="https://firestore.googleapis.com/v1/projects/icedance-pairline/databases/(default)/documents/rooms/";
        [ymd,"total"].forEach(function(suffix){
          fetch(base+"analytics-"+game+"-"+suffix+"/players/"+a.localId,{
            method:"PATCH",
            headers:{"Content-Type":"application/json","Authorization":"Bearer "+a.idToken},
            body:JSON.stringify({fields:{
              r:{integerValue:"1"},
              line:{stringValue:"analytics "+game+" "+suffix},
              name:{stringValue:"view"},
              at:{integerValue:String(Date.now())}
            }}),
            keepalive:true
          }).catch(function(){});
        });
      }).catch(function(){});
    }
    if("requestIdleCallback" in window)requestIdleCallback(run,{timeout:3000});
    else setTimeout(run,800);
  }catch(e){}
})();
