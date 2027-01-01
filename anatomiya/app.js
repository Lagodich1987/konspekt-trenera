/* прежнее имя файла: сюда приходит только старая страница из памяти телефона */
(async()=>{let n=1;try{n=+(sessionStorage.getItem('reold')||0);sessionStorage.setItem('reold',n+1)}catch(e){}if(n>2)return;try{for(const k of await caches.keys())await caches.delete(k)}catch(e){}location.replace(location.pathname+'?n='+Date.now()+location.hash)})();
