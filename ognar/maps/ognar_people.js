/* ============================================================
   Залата на Огнар · именуваните хора на вътрешните места — само видимото (това стига и до екрана на играчите).
   p = кой образ от листа с портрети (assets/hall_faces.webp, 6 в ред); sheet = друг лист, вписан с ogSheet (по подразбиране 'a');
   sz = едрина (1 човек, 1.15 голиат, .85 джудже, .7 дете); look = временният образ, ако няма портрет (p:null).
   Името, белегът жив/паднал и бележките са в maps/ognar_dm.js — зарежда се само при Водещия.
   Кой къде стои денем и вечер е в картата на всяко място (people:{...} в ogPlace).
   Ключовете og01–og39 са на вътрешните места; външните места ползват свои (ou01…).
   ============================================================ */
ogPeople([
  {id:'og01',p:0, sz:1.15,look:{skin:'#a9a39b',hair:'#e6e2da',gol:1,cl:'#6d5a3e'}},
  {id:'og02',p:1, sz:1,   look:{skin:'#c99a74',hair:'#5a3a22',cl:'#8a7a5c'}},
  {id:'og03',p:2, sz:.85, look:{skin:'#d4a585',hair:'#b5532a',cl:'#7a5a2c',braid:1}},
  {id:'og04',p:3, sz:1,   look:{skin:'#b9a48e',hair:'#8d8a84',cl:'#4c5560'}},
  {id:'og05',p:4, sz:1.15,look:{skin:'#9b978f',hair:null,gol:1,cl:'#7d6a4a'}},
  {id:'og06',p:5, sz:1.15,look:{skin:'#8f949a',hair:null,gol:1,cl:'#5a4a3a'}},
  {id:'og07',p:6, sz:1,   look:{skin:'#d1a988',hair:'#3a2a20',cl:'#8c4b3a',braid:1}},
  {id:'og08',p:7, sz:1,   look:{skin:'#b7b0a6',hair:'#4a4038',cl:'#56606a'}},
  {id:'og09',p:8, sz:.7,  look:{skin:'#d8ad8a',hair:'#c9a05a',cl:'#a98a4a'}},
  {id:'og10',p:9, sz:1.15,look:{skin:'#8d9298',hair:null,gol:1,cl:'#4a4640'}},
  {id:'og11',p:10,sz:1.15,look:{skin:'#a59f96',hair:'#2e2a28',gol:1,cl:'#7a6a3a',braid:1}},
  {id:'og12',p:11,sz:1.15,look:{skin:'#a09a92',hair:null,gol:1,cl:'#3f5a4a'}},
  {id:'og13',p:12,sz:1,   look:{skin:'#9aa0a8',hair:'#6a6660',cl:'#5c4a3a',horn:1}},
  {id:'og14',p:13,sz:1,   look:{skin:'#cfa686',hair:'#1e1a18',cl:'#6a6258',braid:1}},
  /* хората на другите помещения. Образи № 14–17 са свободните от втория лист; № 18–26 идват с третия лист (дотогава — временен образ) */
  {id:'og15',p:18,sz:1,   look:{skin:'#b98a66',hair:'#2a221c',cl:'#4a4038',braid:1}},
  {id:'og16',p:14,sz:1.15,look:{skin:'#a9a39b',hair:null,gol:1,cl:'#7a6048'}},
  {id:'og17',p:16,sz:.85, look:{skin:'#c99a74',hair:'#8d8a84',cl:'#5a4636'}},
  {id:'og18',p:19,sz:1.15,look:{skin:'#9b978f',hair:'#2e2a28',gol:1,cl:'#3f4a52',braid:1}},
  {id:'og19',p:15,sz:1,   look:{skin:'#d6ae8c',hair:'#e2ded4',cl:'#8a8170'}},
  {id:'og20',p:20,sz:1,   look:{skin:'#c99a74',hair:'#5a3a22',cl:'#4a5563'}},
  {id:'og21',p:21,sz:1,   look:{skin:'#d6ae8c',hair:'#c9a05a',cl:'#7c6a3c',braid:1}},
  {id:'og22',p:22,sz:1.15,look:{skin:'#a59f96',hair:'#e2ded4',gol:1,cl:'#5a4a3a'}},
  {id:'og23',p:23,sz:.85, look:{skin:'#a9a39b',hair:'#2e2a28',gol:1,cl:'#7a6a3a',braid:1}},
  {id:'og24',p:17,sz:1,   look:{skin:'#b98a66',hair:null,cl:'#6a6258'}},
  {id:'og25',p:24,sz:1.15,look:{skin:'#8f949a',hair:'#6a6660',gol:1,cl:'#4a4640'}},
  {id:'og26',p:25,sz:1,   look:{skin:'#d1a988',hair:'#b5532a',cl:'#8a8170'}},
  {id:'og27',p:26,sz:1.15,look:{skin:'#a9a39b',hair:'#e6e2da',gol:1,cl:'#7a3f2e',braid:1}}
],'ognar_dm');
