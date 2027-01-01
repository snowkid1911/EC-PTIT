// Serve an offline message only for navigation within this app. No account data is cached.
self.addEventListener('fetch',event=>{
 const u=new URL(event.request.url);
 if(event.request.mode!=='navigate'||!u.href.startsWith(self.registration.scope)||u.searchParams.has('code'))return;
 event.respondWith(fetch(event.request).catch(()=>new Response(`<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Ôn thi EC</title><style>body{font:16px/1.6 system-ui;margin:15vh auto;padding:24px;max-width:420px;background:#f5f7fc;color:#152443}button{border:0;border-radius:14px;color:white;background:#1555d9;font:inherit;padding:12px 24px}</style><b>ÔN THI EC PTIT</b><h1>Chưa có kết nối</h1><p>Hãy kết nối lại mạng để mở bài và đồng bộ tiến độ.</p><button onclick="location.reload()">Thử lại</button></html>`,{headers:{'Content-Type':'text/html; charset=utf-8'}})));
});
