/* maakt levels op de achtergrond, zodat het beeld blijft lopen */
importScripts('kern.js');onmessage=e=>postMessage({n:e.data,lv:Kern.maakLevel(e.data)});
