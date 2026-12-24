/* ============================================================
   Карта I · Стъпка 2 — „Стълбите с брадата“ · „Вкусването“
   Игра с думи, не промъкване. Броренторм иска да разбере дали влезлите се познават: героите се описват
   един друг с по една дума. Истината ги качва по брадата, грешките ги смъкват към пропастта.

   Един рунд има пет фази (ms.z2.ph): 1 Погледнатият · 2 Думите · 3 Разкриването · 4 Познаването · 5 Истината.
   0 е покой между рундовете.

   ТАЙНАТА. Състоянието пътува през публични релета и го виждат всички екрани. Затова неразкритите думи и
   кой коя е написал НЕ са в ms.z2: пазят се само на екрана на Водещия (z2Sec, памет + localStorage).
   В общото състояние: до фаза 3 — само кой е предал (sub); от фаза 3 — разбърканите думи без автори (words);
   авторът на дума се записва в общото състояние едва при разкриването ѝ във фаза 5.

   Договорът с ядрото е в LEVEL-API.md. Всички имена тук започват с z2 / Z2_.
   Картата е изглед строго отгоре: едно тясно каменно стълбище на серпентина от отчупения долен край до терасата горе.
   Моделът е ПЪТ, не площадки: Z2_PATH е средата на стълбището, по него има осем височини (спирки 0…6 и площадката горе, 7).
   Героите на една височина стоят в колона по стъпалата около спирката и се качват и смъкват, като ВЪРВЯТ по пътя.
   Подложката е assets/z2_map.jpg; мерките са в блока „Геометрия“ по-долу и никъде другаде — пише ги assets/src/z2_fit.py
   от assets/src/z2_geom3.json. Мъхът върху плочите, венците и плитката са рисувани спрайтове в един лист,
   assets/z2_fx.webp (сглобява го assets/src/z2_fx_pack.py) — тези неща не се чертаят с код.
   ============================================================ */

/* ---------- Геометрия — ЕДНО място ----------
   Нищо друго във файла не държи координати. Изглед строго отгоре, клетка 5 фута. При нова картинка: нов z2_geom3.json и
   „python assets/src/z2_fit.py“ — той преписва блока по-долу. Ръчни са само няколкото мерки под него. */
/* Z2_GEOM_BEGIN — този блок го пише assets/src/z2_fit.py от assets/src/z2_geom3.json; на ръка не се пипа */
const Z2_W=1024, Z2_H=1536, Z2_CW=51.2;
/* пътят: средата на стълбището отдолу нагоре (px), през 8 px; краят му е върху горната площадка */
const Z2_PATH=[[135,1215],[139.9,1221.3],[144.8,1227.6],[149.7,1233.9],[154.7,1240.2],[159.6,1246.5],[164.7,1252.7],[169.8,1258.9],[175,1265],[180.2,1271],[185.5,1277.1],[190.7,1283.1],[196,1289],[201.4,1295],[207,1300.8],[212.6,1306.4],[218.3,1312],[224.3,1317.4],[230.3,1322.6],[236.4,1327.8],[242.6,1332.9],[248.8,1337.9],[255.2,1342.8],[261.6,1347.5],[268.2,1352.1],[274.9,1356.4],[281.8,1360.5],[288.8,1364.4],[295.9,1367.9],[303.2,1371.2],[310.6,1374.3],[318.1,1377.2],[325.6,1379.9],[333.2,1382.4],[340.8,1384.7],[348.5,1386.9],[356.3,1388.9],[364.1,1390.7],[371.9,1392.4],[379.8,1393.8],[387.7,1395.1],[395.6,1396.1],[403.6,1397],[411.5,1397.6],[419.5,1398],[427.5,1398.3],[435.5,1398.3],[443.5,1398.2],[451.5,1397.9],[459.5,1397.4],[467.5,1396.6],[475.4,1395.6],[483.3,1394.4],[491.2,1393.1],[499.1,1391.6],[506.9,1390.1],[514.7,1388.4],[522.5,1386.7],[530.3,1384.9],[538.1,1383],[545.8,1380.9],[553.5,1378.7],[561.1,1376.3],[568.7,1373.7],[576.3,1371.1],[583.8,1368.3],[591.3,1365.5],[598.9,1363],[606.5,1360.6],[614,1357.8],[618.3,1352.5],[611.2,1349],[603.5,1347.1],[595.6,1345.5],[587.8,1343.8],[580,1342],[572.3,1339.8],[564.8,1337.1],[557.6,1333.7],[550.5,1329.9],[543.7,1325.7],[537.1,1321.3],[530.6,1316.6],[524.2,1311.8],[517.8,1306.9],[511.5,1302],[505.2,1297.1],[498.9,1292.1],[492.6,1287.2],[486.4,1282.2],[480.2,1277.1],[474,1272.1],[467.8,1267],[461.7,1261.9],[455.5,1256.7],[449.4,1251.6],[443.3,1246.5],[437.2,1241.3],[431,1236.2],[424.9,1231],[418.8,1225.8],[412.7,1220.7],[406.6,1215.5],[400.5,1210.4],[394.3,1205.2],[388.2,1200.1],[382.1,1194.9],[376.1,1189.7],[370,1184.5],[363.9,1179.3],[357.8,1174],[351.8,1168.8],[345.7,1163.6],[339.6,1158.4],[333.5,1153.2],[327.5,1148],[321.4,1142.9],[315.2,1137.7],[309.1,1132.6],[303,1127.4],[296.8,1122.4],[290.6,1117.3],[284.4,1112.3],[278.1,1107.3],[271.9,1102.3],[265.6,1097.3],[259.3,1092.4],[253,1087.4],[246.7,1082.4],[240.5,1077.5],[234.2,1072.5],[227.9,1067.6],[221.6,1062.6],[215.4,1057.6],[209.2,1052.6],[203,1047.5],[196.9,1042.3],[190.8,1037.1],[184.9,1031.7],[179.2,1026.1],[174,1020.1],[169,1013.8],[163.4,1008.1],[157.8,1002.4],[153.4,995.8],[159.1,991.9],[167.1,992.1],[175.1,992.8],[183,993.8],[190.9,994.9],[198.8,996.1],[206.7,997.4],[214.6,998.7],[222.5,1000.1],[230.4,1001.5],[238.2,1002.9],[246.1,1004.3],[254,1005.7],[261.9,1007.1],[269.7,1008.6],[277.5,1010.4],[285.2,1012.5],[292.9,1014.8],[300.5,1017.2],[308.2,1019.6],[315.8,1022.1],[323.4,1024.6],[331,1027.1],[338.5,1029.7],[346.1,1032.3],[353.7,1034.9],[361.2,1037.6],[368.7,1040.3],[376.2,1043],[383.7,1045.8],[391.2,1048.6],[398.7,1051.5],[406.1,1054.5],[413.5,1057.6],[420.8,1060.8],[428.1,1064.1],[435.4,1067.5],[442.6,1070.9],[449.9,1074.2],[457.1,1077.6],[464.4,1080.9],[471.7,1084.1],[479.1,1087.2],[486.5,1090.2],[494,1093],[501.6,1095.5],[509.3,1097.9],[516.9,1100.1],[524.7,1102.2],[532.4,1104.2],[540.2,1106],[548,1107.8],[555.8,1109.5],[563.7,1111.1],[571.5,1112.6],[579.4,1114],[587.3,1115.2],[595.2,1116.4],[603.2,1117.3],[611.1,1118],[619.1,1118.1],[627.1,1117.6],[635,1116.4],[642.8,1114.6],[650.6,1112.9],[658.4,1111.1],[666.2,1109.2],[673.9,1106.9],[681.4,1104.3],[688.8,1101.1],[695.9,1097.5],[702.7,1093.3],[709.3,1088.7],[715.7,1083.9],[721.9,1078.9],[727.9,1073.7],[733.7,1068.2],[739.3,1062.4],[744.7,1056.5],[749.8,1050.3],[754.4,1043.8],[758.8,1037.1],[762.9,1030.2],[766.7,1023.2],[770.4,1016.1],[773.9,1008.9],[777.3,1001.7],[780.7,994.4],[784,987.2],[787.3,979.9],[790.4,972.5],[793.4,965.1],[796.1,957.6],[798.8,950],[801.2,942.4],[803.6,934.8],[805.8,927.1],[807.9,919.3],[809.7,911.5],[811.3,903.7],[812.9,895.9],[814.4,888],[816,880.2],[817.7,872.4],[819.7,864.6],[821.2,856.8],[822.1,848.8],[823.2,840.9],[824.3,833],[825.2,825],[825.2,817],[823,809.4],[816.6,804.9],[808.7,804.1],[800.7,804.5],[792.7,805],[784.8,805.2],[776.8,804.8],[768.8,804.1],[760.8,803.5],[752.8,802.8],[744.9,802.1],[736.9,801.5],[728.9,801],[720.9,800.5],[712.9,800.2],[704.9,800],[696.9,800],[688.9,800.1],[680.9,800.3],[672.9,800.6],[665,801],[657,801.4],[649,801.9],[641,802.4],[633,802.9],[625,803.4],[617,803.9],[609.1,804.4],[601.1,804.9],[593.1,805.4],[585.1,806],[577.1,806.5],[569.1,807.1],[561.2,807.7],[553.2,808.3],[545.2,808.9],[537.2,809.5],[529.3,810.1],[521.3,810.7],[513.3,811.2],[505.3,811.7],[497.3,812.1],[489.3,812.6],[481.4,813.1],[473.4,813.5],[465.4,813.4],[457.4,812.5],[449.6,810.9],[441.8,809.1],[434.1,807],[426.5,804.4],[419.4,800.8],[415,794.5],[418.4,787.4],[424,781.6],[430,776.4],[436.3,771.4],[442.5,766.4],[448.6,761.2],[454.6,755.9],[460.6,750.7],[466.7,745.5],[472.9,740.4],[479.1,735.3],[485.2,730.2],[491.4,725.1],[497.6,720],[503.7,714.9],[509.8,709.8],[516,704.7],[522.1,699.5],[528.3,694.4],[534.4,689.3],[540.5,684.1],[546.6,678.9],[552.7,673.7],[558.7,668.4],[564.7,663.2],[570.7,657.9],[576.7,652.5],[582.6,647.1],[588.4,641.6],[594.2,636.2],[600.4,631.1],[606.5,625.9],[611,619.3],[611.9,611.5],[610.1,603.7],[607.1,596.3],[603.6,589.1],[599.8,582.1],[596,575],[592.3,567.9],[588.5,560.9],[584.2,554.1],[579.3,547.8],[573.3,542.6],[566.3,538.9],[558.6,536.6],[550.7,535.4],[542.7,535],[534.7,535.2],[526.8,536.3],[519,538.2],[511.3,540.2],[503.5,542.2],[495.7,544],[488,545.9],[480.2,547.9],[472.4,549.8],[464.7,551.8],[456.9,553.8],[449.2,555.8],[441.4,557.8],[433.7,559.7],[425.9,561.7],[418.2,563.6],[410.4,565.5],[402.6,567.4],[394.8,569.2],[387,571],[379.2,572.8],[371.4,574.6],[363.6,576.3],[355.8,578],[348,579.8],[340.2,581.5],[332.4,583.2],[324.5,584.8],[316.7,586.5],[308.9,588.1],[301.1,589.8],[293.2,591.4],[285.4,593],[277.5,594.6],[269.7,596.1],[261.8,597.5],[253.9,598.8],[246,599.9],[238.1,601.1],[230.2,602.6],[222.3,603.3],[215.8,599.5],[214.9,591.6],[216.1,583.7],[217.7,575.9],[219.2,568],[220,560],[220,552],[219.7,544],[219.2,536.1],[218.6,528.1],[218,520.1],[217.2,512.2],[216.1,504.2],[215,496.3],[214.2,488.3],[214,480.4],[214.4,472.4],[215.9,464.5],[219.7,457.6],[225.4,451.9],[232,447.4],[238.9,443.4],[245.9,439.5],[252.9,435.6],[259.7,431.5],[266.4,427.1],[273.1,422.7],[279.8,418.3],[286.4,413.9],[293.1,409.4],[299.8,405],[306.4,400.6],[313.1,396.1],[319.8,391.7],[326.4,387.3],[333.1,383],[339.8,378.6],[346.5,374.2],[353.2,369.8],[359.9,365.4],[366.6,361.1],[373.3,356.7],[380.1,352.4],[386.8,348.1],[393.6,343.9],[400.4,339.7],[407.3,335.6],[414.2,331.6],[421.1,327.6],[428.1,323.6],[435.1,319.7],[442,315.8],[449,311.9],[456,308],[463,304],[469.9,300.1],[476.9,296.2],[484,292.5],[490.9,288.5],[497.3,283.6],[503.3,278.4],[509.2,273],[515,267.4],[520.7,261.9],[526.4,256.2],[532.1,250.6],[537.8,245],[543.5,239.4],[549.3,233.9],[555,228.3],[560.8,222.7],[566.5,217.1],[572.2,211.5],[578,206],[583.7,200.5],[589.6,195],[595.5,189.6],[601.3,184.1],[607,178.5],[612.7,172.8],[618.4,167.3],[624.4,162],[630.8,157.1],[637.7,153.1],[645.1,150],[652.7,147.7],[660.6,146.2],[668.6,145.7],[676.5,146.2],[684.3,148],[691.8,150.9],[698.6,155],[704.9,159.9],[710.9,165.2],[716.6,170.8],[722.1,176.6],[727.6,182.4],[733.2,188.2],[738.8,193.8],[744.5,199.5],[749.9,205.4],[755.2,211.4],[760.4,217.4],[765.7,223.5],[771.1,229.3],[776.8,235],[782.9,240.2],[789.5,244.7],[796.6,248.2],[804.2,250.9],[811.9,252.8],[819.8,254.2],[827.7,255.3],[835.7,256.2],[843.6,257.1],[851.5,258.2],[859.5,259.4],[867.4,260.3],[875.4,260.9],[883.4,261.5]];
/* спирките 0…6 като разстояние по пътя (0 е отчупеният долен край); спирка 7 е горната площадка Z2_TOP (кръг), зад нея е отворът Z2_DOOR */
const Z2_ST=[0,560,1160,1672,2048,2464,3184];
const Z2_TOP={x:890,y:262,r:60}, Z2_DOOR=[680,30];
const Z2_SW=70;                         // ширина на стълбището
const Z2_POOLS=[[518,120,44],[670,270,46]];   // двата басейна на терасата: x, y, радиус
/* трите каменни плочи с редовете от гатанката (център) и големината на плоча с рамката */
const Z2_SEC=[{x:822,y:1212},{x:132,y:695},{x:805,y:455}];
const Z2_PLW=62, Z2_PLH=92;
const Z2_FIRES=[[130,1225],[255,1340],[620,1330],[145,980],[650,1060],[848,770],[405,755],[573,640],[200,605],[203,425],[418,188],[570,362],[877,368],[518,42],[595,120],[665,200],[745,270],[832,45],[902,115]];   // огньовете в каменни купи
/* Z2_GEOM_END */
/* Z2_FX_BEGIN — пише го assets/src/z2_fx_pack.py от assets/src/z2_fx_cut.png; не се пипа на ръка */
/* листът с рисуваните ефекти: cov — мъхът върху трите плочи; ring — затворен венец; knot — венец с два свободни края (и двата: x,y,w,h, среда и радиус на дупката);
   hook — кука; tile — отрязък от плитката, който се редува безшевно. Всичко е в px от листа. */
const Z2_FX={src:'assets/z2_fx.webp',cov:[[3,3,187,260],[193,3,177,266],[373,3,184,263]],ring:[3,272,172,182,86.2,89.2,50.7],knot:[178,272,178,220,90.3,88.7,40.5],hook:[359,272,177,182],tile:[542.0,272,123.6,60]};
/* Z2_FX_END */
/* ръчни мерки по картинката (не са в z2_geom3.json) */
const Z2_FALL=[-.78,.62];               // накъде е пропастта от долния край на стълбището (единичен вектор)
const Z2_FALLS=[[640,440,565],[715,570,705],[960,430,555],[415,622,700],[440,892,990],[895,885,1015]];   // водопадчетата: x, от y, до y
const Z2_FOG=[[0,1470,210,7,.15],[520,1512,240,5,.17],[900,1440,180,9,.12],[300,1385,150,6,.07],[100,700,170,4,.06],[700,1130,150,5,.05]];   // мъглата: начало x, y, радиус, px/s, плътност
/* подреждане и ходене */
const Z2_BRW=14, Z2_COVK=2, Z2_WRR=.47;   // дебелина на плитката (px); мъхът върху плоча е толкова пъти по-широк от нея; радиус на дупката на венец около пулче (в клетки)
const Z2_STEP=46, Z2_GAP=43;            // стъпка на колоната по пътя; най-малко разстояние между две пулчета
const Z2_RING=46;                       // радиус на кръга от места на горната площадка (едно в средата и шест около него)
const Z2_SPD=250, Z2_TMAX=10, Z2_WF=.84;            // скорост по стълбите (px/s); най-дълго вървене (s);големина на буквите на изплувалите думи (в клетки)

/* Темите по подразбиране (сменят се от панела). Гласът ги изговаря така: „Гледаме <име>. С една дума, парчета: <тема>?“ */
const Z2_THEMES=['какъв е','от какво се страхува','какво крие','какво ще направи, когато няма изход','какво му дължите','какво ще остане от него','за какво ще излъже'];
/* Редовете от гатанката за Устата (отговорът горе е МАЙКАТА; редовете не казват думата). */
const Z2_LINES=['Преди да имаш име, тя те викаше.','Преди да имаш глас, тя те чуваше.','Преди да имаш зъби, тя те хранеше.'];
/* Числата по подразбиране — всички се сменят от панела. */
const Z2_SET={tl:60,start:2,up:1,down:1,tgAll:2,tgHalf:1,tgBad:1,broDown:1,dc:14,dcH:15};
/* Гласът на Броренторм: само „ние“; героите са „хапка“, „парче“. */
const Z2_V={one:'Една от тези думи е наша.', bro:'Ние познаваме тази хапка по-добре от тях.', broOk:'Чуха гласа ни.', all:'Помнят се. Помним ги и ние.',
  end:'Достатъчно. Вкусихме ги. Устата ни е отворена.', lq:'А ние? Кои бяхме ние?'};
const Z2_PH=['покой','Погледнатият','Думите','Разкриването','Познаването','Истината'];
const Z2_PHS=['','Поглед','Думи','Изплуват','Познава','Истина'];   // кратките имена за лентата с фазите
const Z2_SK='brorentorm_z2_secret';

const z2FxImg=new Image(); z2FxImg.src=Z2_FX.src;      // листът с рисуваните ефекти (мъх, венци, кука, плитка)

/* ---------- Местни променливи на екрана ---------- */
let z2Gd=null, z2Ga=0, z2Gt=0, z2LabC=null, z2Sd=null, z2CardT=null, z2Sec=null, z2Bound=false, z2Mids=null, z2SoonT=null, z2FxT=0;
let z2WAt=0, z2Rev={}, z2BrT={};                      // кога са изплували думите / кога е разкрита дума / кога е сплетена плитка (за анимациите)
let z2UiIv=0, z2UiSig='', z2Ed=false, z2MyW={}, z2Wait=null, z2Pick={}, z2PickRid='';   // екранът на играча
let z2From={};                                        // откъде е тръгнало пулче, което играч мести, и кое поле е целил (само при Водещия)

/* ---------- Помощни ---------- */
function z2Cw(){ return Z2_CW; }
function z2Pcs(ms){ return (ms.tokens||[]).filter(t=>t.type==='pc'&&!t.hidden); }
function z2Tok(ms,id){ return (ms.tokens||[]).find(t=>t.id===id); }
function z2Name(ms,id){ if(id==='bro') return 'Броренторм'; const t=z2Tok(ms,id)||PCS.find(p=>p.id===id); return t?t.name:'?'; }
function z2Col(ms,id){ if(id==='bro') return '#39e07a'; const t=z2Tok(ms,id)||PCS.find(p=>p.id===id); return t?t.color:'#cfc8b4'; }
function z2Idx(id){ const i=PCS.findIndex(p=>p.id===id); return i<0?0:i; }   // поредният номер на героя (за подреждане)
function z2H(z,id){ return typeof z.h[id]==='number'?z.h[id]:z.start; }
function z2Order(ms){ const z=ms.z2; return z2Pcs(ms).filter(t=>!z.done.includes(t.id)).sort((a,b)=>z2Idx(a.id)-z2Idx(b.id)); }
function z2Authors(ms){ const z=ms.z2; return z2Pcs(ms).filter(t=>t.id!==z.tg).sort((a,b)=>z2Idx(a.id)-z2Idx(b.id)); }
function z2Clean(w){ return String(w==null?'':w).replace(/[<>&"'`\\]/g,'').trim().split(/\s+/)[0].slice(0,22); }
function z2Soon(){ clearTimeout(z2SoonT); z2SoonT=setTimeout(()=>{ if(M&&M.id==='z2'&&!IS_PLAYER) buildTraps(); },280); }   // панелът се пренарежда малко след промяна в поле, за да не изяде клика върху съседен бутон
/* Ефектите. Ядрото номерира всеки ефект с Date.now()+Math.random() и екранът на играча пуска само тези с номер над последния видян.
   Два ефекта в една милисекунда могат да излязат с разменени номера и тогава вторият се губи при играчите. Затова след всеки свой
   ефект нивото подрежда номерата във възходящ ред (и още веднъж накрая на същото действие — заради ефектите, които ядрото добавя само). */
function z2FxFix(){ const f=S.fx||[]; for(let i=1;i<f.length;i++) if(!(f[i].id>f[i-1].id)) f[i].id=f[i-1].id+.001; if(f.length&&f[f.length-1].id>lastFx) lastFx=f[f.length-1].id; }
function z2Fx(type,x,y,o){ pushFx(type,x,y,o); z2FxFix(); if(!z2FxT){ z2FxT=1; Promise.resolve().then(()=>{ z2FxT=0; z2FxFix(); }); } }
function z2Uid(p){ return p+Date.now().toString(36)+Math.random().toString(36).slice(2,7); }
function z2Dice(v,def){ v=String(v||'').replace(/\s/g,''); return /^\d+d\d+([+-]\d+)?$/i.test(v)?v:def; }
function z2Ask(ms){ const z=ms.z2; return 'Гледаме '+z2Name(ms,z.tg)+'. С една дума, парчета: '+z.th+'?'; }

/* ---------- Тайното: само на екрана на Водещия ---------- */
function z2S(){ if(IS_PLAYER) return {rid:'',w:{},bro:'',map:{},lq:{},hist:[]};
  if(!z2Sec){ try{ const j=localStorage.getItem(Z2_SK); if(j) z2Sec=JSON.parse(j); }catch(e){} if(!z2Sec||typeof z2Sec!=='object') z2Sec={}; }
  const s=z2Sec; ['w','map','lq'].forEach(k=>{ if(!s[k]||typeof s[k]!=='object') s[k]={}; }); if(!Array.isArray(s.hist)) s.hist=[]; if(typeof s.bro!=='string') s.bro=''; if(typeof s.rid!=='string') s.rid=''; return s; }
function z2SSave(){ if(IS_PLAYER||!z2Sec) return; try{ localStorage.setItem(Z2_SK,JSON.stringify(z2Sec)); }catch(e){} }
function z2WordOf(a){ const s=z2S(); return a==='bro'?s.bro:(s.w[a]||''); }

/* ---------- Състояние ---------- */
function z2Blank(){ return {v:4,ph:0,rn:0,rid:'',tg:null,nx:null,done:[],th:'',thI:-1,thU:[],t0:0,sub:[],words:[],gc:0,h:{},s:{},hang:{},br:[],wrong:0,held:{},
  themes:Z2_THEMES.slice(),lines:Z2_LINES.slice(),shown:[0,0,0],lineAt:[2,4,6],wake:[3,6],dmg:'2d6',dmgF:'6d6',lq:null}; }
function z2Fresh(ms){ let fresh=false;
  if(!ms.z2||ms.z2.v!==4){ fresh=true; const old=ms.z2||{}; ms.z2=z2Blank(); ['themes','lines','lineAt','wake','dmg','dmgF'].concat(Object.keys(Z2_SET)).forEach(k=>{ if(old[k]!=null) ms.z2[k]=old[k]; });
    ms.grid=true; ms.trails={}; if(ms.pend) ms.pend=ms.pend.filter(p=>!/^z2_/.test(p.kind)); if(ms.tokens) ms.tokens=ms.tokens.filter(t=>!(t.type==='npc'&&(t.z2||(t.sid&&/^zk/.test(t.sid))))); }
  const z=ms.z2; for(const k in Z2_SET) if(typeof z[k]!=='number'||!isFinite(z[k])) z[k]=Z2_SET[k];
  ['done','thU','sub','words','br'].forEach(k=>{ if(!Array.isArray(z[k])) z[k]=[]; }); if(!Array.isArray(z.themes)||!z.themes.length) z.themes=Z2_THEMES.slice(); if(!Array.isArray(z.lines)) z.lines=Z2_LINES.slice();
  if(!Array.isArray(z.shown)) z.shown=[0,0,0]; if(!Array.isArray(z.lineAt)) z.lineAt=[2,4,6]; if(!Array.isArray(z.wake)) z.wake=[3,6]; ['h','s','hang','held'].forEach(k=>{ if(!z[k]||typeof z[k]!=='object') z[k]={}; });
  /* герой без височина отива на началната: ако всички са без (ново ниво, „Отначало“) — колоната се нарежда по реда на героите, иначе новият застава най-долу в нея */
  const st=Math.max(0,Math.min(6,z.start|0)), pcs=(ms.tokens||[]).filter(t=>t.type==='pc').sort((a,b)=>z2Idx(a.id)-z2Idx(b.id)), all=fresh||pcs.every(t=>typeof z.h[t.id]!=='number');
  if(all){ z.hang={}; pcs.forEach((t,i)=>{ z.h[t.id]=st; z.s[t.id]=i; }); z2Snap(ms,st); }
  else pcs.forEach(t=>{ if(typeof z.h[t.id]==='number'&&(z.h[t.id]>=7||typeof z.s[t.id]==='number')) return; z.h[t.id]=st; z.s[t.id]=-1e6; z2Snap(ms,st); }); }

/* ---------- Пътят: стълбището като една линия ---------- */
const Z2_CUM=(()=>{ const c=[0]; for(let i=1;i<Z2_PATH.length;i++) c.push(c[i-1]+Math.hypot(Z2_PATH[i][0]-Z2_PATH[i-1][0],Z2_PATH[i][1]-Z2_PATH[i-1][1])); return c; })();
const Z2_LEN=Z2_CUM[Z2_CUM.length-1];
/* разстоянието по пътя, на което стълбището стъпва върху горната площадка (спирка 7) */
const Z2_TS=(()=>{ for(let i=Z2_PATH.length-1;i>0;i--) if(Math.hypot(Z2_PATH[i][0]-Z2_TOP.x,Z2_PATH[i][1]-Z2_TOP.y)>Z2_TOP.r) return Z2_CUM[i]; return Z2_LEN; })();
const Z2_S0=6, Z2_S1=Z2_TS-Z2_STEP;      // колоните стоят в рамките на пътя: между тези две разстояния
function z2R(v){ return Math.round(v*10)/10; }
function z2Seg(s){ let a=0, b=Z2_CUM.length-2; while(a<b){ const m=(a+b+1)>>1; if(Z2_CUM[m]<=s) a=m; else b=m-1; } return a; }
/* точката на разстояние s по пътя; посоката на пътя там; най-близката точка от пътя до (x,y) */
function z2At(s){ s=Math.max(0,Math.min(Z2_LEN,s)); const i=z2Seg(s), a=Z2_PATH[i], b=Z2_PATH[i+1], u=(s-Z2_CUM[i])/((Z2_CUM[i+1]-Z2_CUM[i])||1); return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]; }
function z2Dir(s){ const i=z2Seg(Math.max(0,Math.min(Z2_LEN-.01,s))), a=Z2_PATH[i], b=Z2_PATH[i+1], L=Math.hypot(b[0]-a[0],b[1]-a[1])||1; return [(b[0]-a[0])/L,(b[1]-a[1])/L]; }
function z2Proj(x,y){ let bs=0, bd=1e18; for(let i=0;i<Z2_PATH.length-1;i++){ const a=Z2_PATH[i], b=Z2_PATH[i+1], dx=b[0]-a[0], dy=b[1]-a[1], L2=dx*dx+dy*dy||1; let u=((x-a[0])*dx+(y-a[1])*dy)/L2; u=u<0?0:u>1?1:u;
    const px=a[0]+dx*u-x, py=a[1]+dy*u-y, d=px*px+py*py; if(d<bd){ bd=d; bs=Z2_CUM[i]+Math.sqrt(L2)*u; } } return {s:bs,d:Math.sqrt(bd)}; }
/* парчето от пътя между две разстояния (в която и да е посока), с краищата */
function z2Span(s0,s1){ s0=Math.max(0,Math.min(Z2_LEN,s0)); s1=Math.max(0,Math.min(Z2_LEN,s1)); const out=[z2At(s0)];
  if(s1>s0){ for(let i=z2Seg(s0)+1;i<Z2_PATH.length&&Z2_CUM[i]<s1;i++) out.push(Z2_PATH[i]); } else { for(let i=z2Seg(s0);i>=0&&Z2_CUM[i]>s1;i--) if(Z2_CUM[i]<s0) out.push(Z2_PATH[i]); }
  out.push(z2At(s1)); return out; }
/* изхвърля точките, които лежат на права между съседите си — по правите рамена остават само краищата */
function z2Thin(pts){ if(pts.length<3) return pts; const out=[pts[0]]; let a=0; for(let i=2;i<pts.length;i++){ const A=pts[a], B=pts[i], dx=B[0]-A[0], dy=B[1]-A[1], L=Math.hypot(dx,dy)||1; let far=0;
    for(let j=a+1;j<i;j++){ const d=Math.abs((pts[j][0]-A[0])*dy-(pts[j][1]-A[1])*dx)/L; if(d>far) far=d; } if(far>1.4){ out.push(pts[i-1]); a=i-1; } } out.push(pts[pts.length-1]); return out; }

/* ---------- Спирки и колони ---------- */
/* Местата на n пулчета на спирка h (разстояния по пътя, отдолу нагоре): едно след друго по стълбището, събрани около спирката.
   На завой стъпката по пътя не стига — две пулчета от двете страни на остър ъгъл биха се застъпили; затова всяко следващо място
   се отдалечава, докато е на поне Z2_GAP от всички вече заети. Спирка 0 е в самото начало на пътя — там колоната расте само нагоре. */
const z2SlotC={};
function z2Slots(h,n){ h=Math.max(0,Math.min(6,h|0)); const key=h+'/'+n; if(z2SlotC[key]) return z2SlotC[key]; const c=Math.max(Z2_S0,Math.min(Z2_S1,Z2_ST[h])), sl=[c];
  const ok=s=>{ const b=z2At(s); return sl.every(q=>{ const a=z2At(q); return Math.hypot(a[0]-b[0],a[1]-b[1])>=Z2_GAP; }); };
  const ext=dir=>{ let s=(dir>0?sl[sl.length-1]:sl[0])+dir*Z2_STEP; for(let k=0;k<80;k++,s+=dir*4){ if(s<Z2_S0||s>Z2_S1) return null; if(ok(s)) return s; } return null; };
  while(sl.length<n){ const up=ext(1), dn=ext(-1); if(up==null&&dn==null) break; if(dn==null||(up!=null&&Math.abs(up-c)<=Math.abs(dn-c))) sl.push(up); else sl.unshift(dn); }
  while(sl.length<n) sl.push(sl[sl.length-1]); return z2SlotC[key]=sl; }
/* място № i на горната площадка: едно в средата и шест около него */
function z2TopXY(i){ i=(((i|0)%7)+7)%7; if(!i) return [Z2_TOP.x,Z2_TOP.y]; const a=(i-1)*Math.PI/3+Math.PI/6; return [Math.round(Z2_TOP.x+Math.cos(a)*Z2_RING),Math.round(Z2_TOP.y+Math.sin(a)*Z2_RING)]; }
function z2Hang(z,id){ return !!(z.hang&&z.hang[id]); }
/* колоната на височина h, отдолу нагоре (който виси над пропастта, не е в нея) */
function z2Row(ms,h){ const z=ms.z2; return (ms.tokens||[]).filter(t=>t.type==='pc'&&z2H(z,t.id)===h&&!z2Hang(z,t.id)).sort((a,b)=>((z.s[a.id]||0)-(z.s[b.id]||0))||(z2Idx(a.id)-z2Idx(b.id))); }
/* къде по пътя е пулчето сега */
function z2SCur(ms,t){ const z=ms.z2; if(z2Hang(z,t.id)) return 0; if(z2H(z,t.id)>=7) return Z2_TS; const s=z.s[t.id]; return (typeof s==='number'&&s>=0&&s<=Z2_LEN)?s:z2Proj(t.x,t.y).s; }
/* Пулчето върви по точките. Ядрото го разиграва еднакво на всички екрани (t.walk е в общото състояние); z2e казва на нивото да го
   отпусне в началото и в края (z2EaseOn). Времето зависи от дължината: дълъг преход трае по-дълго (но не повече от Z2_TMAX секунди). */
function z2Walk(ms,t,pts,spd){ if(ms.trails) delete ms.trails[t.id]; const o=[]; (pts||[]).forEach(p=>{ if(!p) return; const L=o[o.length-1]; if(!L||Math.hypot(p[0]-L[0],p[1]-L[1])>1.5) o.push([z2R(p[0]),z2R(p[1])]); });
  const e=(pts||[]).filter(Boolean).pop(); if(e&&o.length>1) o[o.length-1]=[z2R(e[0]),z2R(e[1])];   // вървенето свършва точно на мястото
  const q=z2Thin(o); if(q.length<2){ delete t.walk; return; } let tot=0; for(let i=1;i<q.length;i++) tot+=Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]);
  const T=Math.min(Z2_TMAX,tot/(spd||Z2_SPD)+Math.min(.45,tot/200)); t.walk={id:z2Uid('k'),pts:q,spd:z2R(tot/T),t0:Date.now(),z2e:1}; }
/* Кои места заема колоната: събрана около спирката, но без излишно разместване — ако някой си е тръгнал от края ѝ, останалите не мърдат.
   Избира се между подредбата точно около спирката и съседните ѝ (с едно място по-ниско или по-високо) — тази, при която стоящите вървят най-малко. */
function z2Fit(ms,h,row,skip){ const z=ms.z2, n=row.length, A=z2Slots(h,n); if(!n||n>6) return A; const B=z2Slots(h,n+2).filter((v,i,a)=>!i||v!==a[i-1]), cs=[A]; for(let k=0;k+n<=B.length;k++) cs.push(B.slice(k,k+n));
  const cost=sl=>row.reduce((a,t,i)=>{ const s=z.s[t.id]; return a+((t.id===skip||!(s>=0&&s<=Z2_LEN))?0:Math.abs(s-sl[i])); },0); let best=A, bc=cost(A); for(let i=1;i<cs.length;i++){ const c=cost(cs[i]); if(c<bc-1){ bc=c; best=cs[i]; } } return best; }
/* Подрежда колоната на височина h. mv={id,from,s0,spd,near} е пулчето, което идва отдругаде: тръгва от from, качва се на пътя при s0
   и върви по него до мястото си. Останалите само се сместват по стъпалата, за да му направят място (или да затворят празното). */
function z2Arr(ms,h,mv){ const z=ms.z2;
  if(h>=7){ if(!mv) return; const t=z2Tok(ms,mv.id); if(!t) return; const sl=[0,1,2,3,4,5,6].map(z2TopXY); if(mv.near) sl.sort((a,b)=>Math.hypot(a[0]-mv.near[0],a[1]-mv.near[1])-Math.hypot(b[0]-mv.near[0],b[1]-mv.near[1]));
    const p=sl.find(q=>!(ms.tokens||[]).some(o=>o.id!==t.id&&Math.hypot(o.x-q[0],o.y-q[1])<Z2_GAP))||sl[0]; z.s[t.id]=Z2_LEN; t.x=p[0]; t.y=p[1];
    z2Walk(ms,t,[mv.from].concat(mv.s0==null?[]:z2Span(mv.s0,Z2_TS),[p]),mv.spd); return; }
  const row=z2Row(ms,h), sl=z2Fit(ms,h,row,mv&&mv.id);
  row.forEach((t,i)=>{ const ns=sl[i], p=z2At(ns), px=z2R(p[0]), py=z2R(p[1]), os=z.s[t.id]; z.s[t.id]=ns;
    if(mv&&mv.id===t.id){ t.x=px; t.y=py; z2Walk(ms,t,[mv.from].concat(mv.s0==null?[[px,py]]:z2Span(mv.s0,ns)),mv.spd); }
    else if(Math.hypot(t.x-px,t.y-py)>1.5){ const from=[t.x,t.y]; t.x=px; t.y=py; z2Walk(ms,t,(typeof os==='number'&&os>=0&&os<=Z2_LEN)?z2Span(os,ns):[from,[px,py]],Z2_SPD*.5); } }); }
/* същото без ходене: при ново ниво и „Отначало“ */
function z2Snap(ms,h){ const z=ms.z2; if(h>=7) return; const row=z2Row(ms,h), sl=z2Slots(h,row.length); row.forEach((t,i)=>{ const p=z2At(sl[i]); z.s[t.id]=sl[i]; t.x=z2R(p[0]); t.y=z2R(p[1]); delete t.walk; }); }
/* най-близката спирка до точка от пътя */
function z2NearSt(s){ let b=0, d=1e9; for(let h=0;h<8;h++){ const dd=Math.abs(s-(h>=7?Z2_TS:Z2_ST[h])); if(dd<d){ d=dd; b=h; } } return b; }
function z2OnTop(x,y,m){ return Math.hypot(x-Z2_TOP.x,y-Z2_TOP.y)<=Z2_TOP.r+(m||0); }
/* може ли играч да пусне героя си тук: само в своята колона (или на горната площадка, ако е на нея) */
function z2Zone(ms,id,x,y){ const z=ms.z2, h=z2H(z,id); if(z2Hang(z,id)) return false; if(h>=7) return z2OnTop(x,y,Z2_CW*.45);
  const row=z2Row(ms,h).map(t=>z.s[t.id]).filter(s=>typeof s==='number'&&s>=0&&s<=Z2_LEN); if(!row.length) return false; const pr=z2Proj(x,y);
  return pr.d<=Z2_SW*.5+Z2_CW*.62&&pr.s>=Math.min.apply(null,row)-Z2_STEP*.8&&pr.s<=Math.max.apply(null,row)+Z2_STEP*.8; }
/* Играч е пуснал героя си: tgt е полето, което е целил, cur — където е пулчето сега, org — откъдето е тръгнало.
   В своята колона → заема мястото, което е посочил (другите се сместват). Другаде → кичур го дръпва обратно на мястото му. */
function z2Drop(ms,t,tgt,cur,org){ const z=ms.z2, id=t.id, h=z2H(z,id);
  if(!z2Zone(ms,id,tgt[0],tgt[1])){ const p=z2Hang(z,id)||h>=7?(org||cur):z2At(z2SCur(ms,t)); t.x=z2R(p[0]); t.y=z2R(p[1]); delete t.walk; if(ms.trails) delete ms.trails[id];
    z2Fx('z2_tug',cur[0],cur[1],{id,x0:Math.round(cur[0]),y0:Math.round(cur[1]),ax:Math.round(p[0]),ay:Math.round(p[1])}); return; }
  if(h>=7){ const k=(ms.tokens||[]).filter(q=>q.id!==id&&q.type==='pc'&&z2H(z,q.id)>=7&&Math.hypot(q.x-tgt[0],q.y-tgt[1])<Z2_GAP).sort((a,b)=>Math.hypot(a.x-tgt[0],a.y-tgt[1])-Math.hypot(b.x-tgt[0],b.y-tgt[1]))[0];
    if(k&&org){ const kp=[k.x,k.y]; t.x=kp[0]; t.y=kp[1]; z2Walk(ms,t,[cur,kp],Z2_SPD*.8); k.x=org[0]; k.y=org[1]; z2Walk(ms,k,[kp,org],Z2_SPD*.8); }
    else z2Arr(ms,7,{id,from:cur,s0:null,near:tgt,spd:Z2_SPD*.8}); return; }
  const row=z2Row(ms,h), sl=row.map(q=>z.s[q.id]), me=row.findIndex(q=>q.id===id), pr=z2Proj(tgt[0],tgt[1]); let j=0; sl.forEach((s,i)=>{ if(Math.abs(s-pr.s)<Math.abs(sl[j]-pr.s)) j=i; });
  z.s[id]=sl[j]+(j>me?.5:j<me?-.5:0); z2Arr(ms,h,{id,from:cur,s0:z2Proj(cur[0],cur[1]).s,spd:Z2_SPD*.8}); }
/* Ходът на играч е приложен, а пулчето не е мръднало: ядрото не го пуска на заето поле (в колоната почти всички са заети).
   Тогава решава полето, което е целил: място в колоната или кичурът само го стяга на място. */
function z2After(id){ const f=z2From[id]; if(!f) return; f.q=0; if(IS_PLAYER||!M||M.id!=='z2') return; const ms=MS(), z=ms.z2, t=z2Tok(ms,id); if(!z||!t||t.x!==f.x||t.y!==f.y||!f.last) return;
  delete z2From[id]; const tgt=cellCenterCR(f.last[0],f.last[1]); z2Drop(ms,t,tgt,[t.x,t.y],[f.x,f.y]); save(true); buildTraps(); }
/* където виси герой под отчупения край на стълбището (всеки следващ — малко встрани) */
function z2HangXY(ms){ const z=ms.z2, n=Object.keys(z.hang||{}).length, k=n?Math.ceil(n/2)*(n%2?-1:1):0, a=z2At(0); return [Math.round(a[0]+Z2_FALL[0]*52-Z2_FALL[1]*k*34),Math.round(a[1]+Z2_FALL[1]*52+Z2_FALL[0]*k*34)]; }

/* ---------- Движение по стълбището (само Водещият) ---------- */
/* героят отива на височина h: върви ПО пътя от мястото си до новото; идва ли отдолу, застава най-долу в колоната, идва ли отгоре — най-горе */
function z2Put(ms,id,h,why){ const z=ms.z2, t=z2Tok(ms,id); if(!t) return; h=Math.max(0,Math.min(7,h)); const h0=z2H(z,id), hung=z2Hang(z,id); if(h===h0&&!hung) return;
  const from=[t.x,t.y], s0=z2SCur(ms,t); if(z.hang) delete z.hang[id]; z.h[id]=h; z.s[id]=(h>h0||hung)?-1e6:1e6;
  if(h0!==h) z2Arr(ms,h0); z2Arr(ms,h,{id,from,s0,spd:h<h0?Z2_SPD*1.3:Z2_SPD});
  z2Fx('z2_move',t.x,t.y,{id,x0:Math.round(from[0]),y0:Math.round(from[1]),up:h>=h0?1:0,why:why||''}); }
/* има ли плитка с герой, стоящ по-високо, и не е ли вече спасен този рунд */
function z2Holder(ms,id){ const z=ms.z2; if(z.held[id]) return null; const h=z2H(z,id); for(const b of z.br){ if(b[0]!==id&&b[1]!==id) continue; const o=b[0]===id?b[1]:b[0]; if(z2Tok(ms,o)&&z2H(z,o)>h) return o; } return null; }
function z2HName(h){ return h>=7?'<b>долната устна</b>':h<=0?'ръба над пропастта':'височина '+h; }
function z2Rise(ms,id,n,why){ const z=ms.z2; if(n<=0||!z2Tok(ms,id)) return; const h=z2H(z,id); if(h>=7) return; z2Put(ms,id,h+n,'up'); const nh=z2H(z,id);
  log('🧶 '+esc(z2Name(ms,id))+' се качва на '+z2HName(nh)+(nh>=7?' — в безопасност':'')+(why?' ('+why+')':'')+'.','good'); }
/* смъкване с една височина: плитката може да удържи; под височина 0 героят увисва над пропастта */
function z2Slip(ms,id,o){ o=o||{}; const z=ms.z2, t=z2Tok(ms,id); if(!t||t.hidden) return ''; const h=z2H(z,id), nm=esc(z2Name(ms,id));
  if(h>=7||o.n===0) return 'safe';   // на устната никой не се смъква
  if(z2Hang(z,id)) return 'hang';
  const by=z2Holder(ms,id); if(by){ z.held[id]=1; z2Fx('z2_hold',t.x,t.y,{id,by}); log('🧶 Плитката с '+esc(z2Name(ms,by))+' удържа <b>'+nm+'</b> — не се смъква.','good'); return 'held'; }
  if(h<=0){ const p=z2HangXY(ms), from=[t.x,t.y], s0=z2SCur(ms,t); z.hang=z.hang||{}; z.hang[id]=1; t.x=p[0]; t.y=p[1]; z2Walk(ms,t,[from].concat(z2Span(s0,0),[p]),Z2_SPD*1.4); z2Arr(ms,0); z2Fx('z2_hang',p[0],p[1],{id});
    newPend('z2_hang',[t],{x:p[0],y:p[1],dc:z.dcH,dexpr:z.dmgF,dmg:roll(z.dmgF)}); log('🕳 <b>'+nm+'</b> няма къде да се смъкне — увисва над пропастта.','warn'); return 'hang'; }
  z2Put(ms,id,h-Math.max(1,o.n||1),'down'); log('🧶 Брадата под <b>'+nm+'</b> поддава — смъква се на '+z2HName(z2H(z,id))+(o.why?' ('+o.why+')':'')+'.','warn');
  if(o.dmg) newPend('z2_slip',[t],{x:t.x,y:t.y,dc:z.dc,dexpr:z.dmg,dmg:roll(z.dmg)}); return 'slip'; }
/* Каменният поклонник излиза на стълбището до колоната на най-ниския герой — откъм долната ѝ страна (ако там пътят свършва, откъм горната) */
function z2WakeXY(ms,h){ const z=ms.z2, free=p=>!(ms.tokens||[]).some(t=>Math.hypot(t.x-p[0],t.y-p[1])<Z2_CW*.95); let c=[];
  if(h>=7){ for(let k=1;k<=5;k++) c.push(Z2_TS-k*Z2_STEP*1.1); }
  else { const row=z2Row(ms,h).map(t=>z.s[t.id]).filter(s=>typeof s==='number'&&s>=0&&s<=Z2_LEN), lo=row.length?Math.min.apply(null,row):Z2_ST[h], hi=row.length?Math.max.apply(null,row):Z2_ST[h];
    for(let k=1;k<=4;k++) c.push(lo-k*Z2_STEP*1.15); for(let k=1;k<=4;k++) c.push(hi+k*Z2_STEP*1.15); c=c.filter(s=>s>=Z2_S0&&s<=Z2_S1); }
  const pts=c.map(z2At), p=pts.find(free)||pts[0]||z2At(Z2_ST[Math.max(0,Math.min(6,h))]); return [Math.round(p[0]),Math.round(p[1])]; }
function z2Wake(){ if(IS_PLAYER) return; const ms=MS(), z=ms.z2; const all=z2Pcs(ms), low=(all.filter(t=>z2H(z,t.id)<7).length?all.filter(t=>z2H(z,t.id)<7):all).slice().sort((a,b)=>z2H(z,a.id)-z2H(z,b.id))[0];
  const h=low?z2H(z,low.id):0, p=z2WakeXY(ms,h), x=p[0], y=p[1];
  const n=ms.tokens.filter(t=>t.z2).length+1; spawnCreature(1,x,y,[[x,y]],'Каменен поклонник'+(n>1?' '+n:''),{exact:1}); const nt=ms.tokens[ms.tokens.length-1]; if(nt) nt.z2=1; z2Fx('z2_shift',x,y,{});
  log('🗿 От скалата се откъсва <b>Каменен поклонник</b> (CR 3, 52 ТЖ) — на стълбището, при '+z2HName(h).replace(/<\/?b>/g,'')+'.','warn'); save(true); buildTokens(); buildTraps(); }

/* ---------- Фазите (само Водещият) ---------- */
function z2Go(){ if(IS_PLAYER) return; const z=MS().z2; if(z.lq&&z.lq.on&&!z.lq.words) return z2LqShow();
  if(z.ph===0) return z2Begin(z.nx); if(z.ph===1) return z2Words(); if(z.ph===2) return z2Reveal(); if(z.ph===3) return z2Guess(); if(z.ph===4) return z2Truth();
  const nx=z.words.find(w=>!w.r); if(nx) z2Show(nx.w); else z2Close(); }
/* 1 · Погледнатият: светлината пада върху герой, Броренторм задава темата */
function z2Begin(id){ if(IS_PLAYER) return; const ms=MS(), z=ms.z2, ord=z2Order(ms); const t=ord.find(o=>o.id===id)||ord[0]; if(!t){ toast('Всички са били Погледнати.'); return; }
  let i=z.thI; if(!(i>=0&&i<z.themes.length)){ i=z.themes.findIndex((x,k)=>!z.thU.includes(k)); if(i<0){ z.thU=[]; i=0; } }
  z.ph=1; z.tg=t.id; z.nx=null; z.rid=z2Uid('r'); z.th=z.themes[i]; z.thC=i; z.thI=-1; z.sub=[]; z.words=[]; z.gc=0; z.held={}; z.t0=0; z.lq=null;
  const s=z2S(); s.rid=z.rid; s.w={}; s.bro=''; s.map={}; z2SSave();
  z2Fx('z2_gaze',t.x,t.y,{id:t.id}); log('👁 Рунд '+(z.rn+1)+': Погледът пада върху <b>'+esc(t.name)+'</b>. Тема: <i>'+esc(z.th)+'</i>.'); speak(z2Ask(ms)); save(true); buildTraps(); }
function z2PickTg(id){ if(IS_PLAYER) return; const ms=MS(), z=ms.z2; if(z.ph===0){ z.nx=id||null; save(true); buildTraps(); return; }
  if(z.ph!==1) return; const t=z2Order(ms).find(o=>o.id===id); if(!t) return; z.tg=t.id; z2Fx('z2_gaze',t.x,t.y,{id:t.id}); log('👁 Погледът се мести върху <b>'+esc(t.name)+'</b>.'); speak(z2Ask(ms)); save(true); buildTraps(); }
function z2Theme(i){ if(IS_PLAYER) return; const ms=MS(), z=ms.z2; i=+i; if(!(i>=0&&i<z.themes.length)){ if(z.ph===0){ z.thI=-1; save(true); buildTraps(); } return; }
  if(z.ph===0){ z.thI=i; } else if(z.ph===1){ z.th=z.themes[i]; z.thC=i; speak(z2Ask(ms)); } else return; save(true); buildTraps(); }
/* 2 · Думите: всеки друг пише една дума, тайно, с таймер */
function z2Words(){ if(IS_PLAYER) return; const z=MS().z2; if(z.ph!==1) return; z.ph=2; z.t0=Date.now(); if(typeof z.thC==='number'&&!z.thU.includes(z.thC)) z.thU.push(z.thC); z2Fx('z2_ask',0,0,{}); save(true); buildTraps(); }
function z2DmWord(id,v){ if(IS_PLAYER) return; const ms=MS(), z=ms.z2, s=z2S(); if(z.ph<1||z.ph>2) return; if(s.rid!==z.rid){ s.rid=z.rid; s.w={}; s.bro=''; s.map={}; } const w=z2Clean(v);
  if(id==='bro'){ s.bro=w; } else { if(!z2Authors(ms).some(t=>t.id===id)) return; if(w){ s.w[id]=w; if(!z.sub.includes(id)) z.sub.push(id); } else { delete s.w[id]; z.sub=z.sub.filter(x=>x!==id); } }
  z2SSave(); save(true); z2Soon(); }
/* 3 · Разкриването: думите изплуват разбъркани и без имена */
function z2Reveal(){ if(IS_PLAYER) return; const ms=MS(), z=ms.z2, s=z2S(); if(z.ph!==2) return; if(s.rid!==z.rid){ toast('Думите за този рунд не са на този екран.'); return; }
  const list=z.sub.filter(id=>s.w[id]&&z2Tok(ms,id)).map(id=>({a:id,t:s.w[id]})); if(s.bro) list.push({a:'bro',t:s.bro}); if(!list.length){ toast('Още няма нито една дума.'); return; }
  for(let i=list.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); const x=list[i]; list[i]=list[j]; list[j]=x; }
  const pos=z2Layout(ms,list.map(o=>o.t),z.tg); s.map={}; z.words=list.map((o,k)=>{ const w=z2Uid('w'); s.map[w]=o.a; return {w,t:o.t,p:pos[k]}; }); z.sub=z.sub.filter(id=>s.w[id]); z.gc=0; z.ph=3; z2SSave();
  const t=z2Tok(ms,z.tg); z2Fx('z2_words',t?t.x:W/2,t?t.y:H/2,{}); log('🧶 '+z.words.length+' думи изплуват в брадата около '+esc(z2Name(ms,z.tg))+'.'); if(s.bro) speak(Z2_V.one); save(true); buildTraps(); }
/* 4 · Познаването: Погледнатият връзва всяка дума за автор */
function z2Guess(){ if(IS_PLAYER) return; const z=MS().z2; if(z.ph!==3) return; z.ph=4; z.gc=0; z2Fx('z2_ask',0,0,{}); save(true); buildTraps(); }
function z2Cands(ms){ const z=ms.z2, s=z2S(); const c=z.sub.slice().sort((a,b)=>z2Idx(a)-z2Idx(b)); if(IS_PLAYER?z.words.length>z.sub.length:!!s.bro) c.push('bro'); return c; }
function z2DmGuess(wid,a){ if(IS_PLAYER) return; const ms=MS(), z=ms.z2; if(z.ph!==4&&z.ph!==5) return; const wd=z.words.find(w=>w.w===wid); if(!wd||wd.r) return; a=a||null; if(a&&!z2Cands(ms).includes(a)) return;
  if(a){ const o=z.words.find(w=>w!==wd&&w.g===a&&!w.r); if(o) o.g=wd.g||null; } wd.g=a; save(true); z2Soon(); }
function z2DmConfirm(){ if(IS_PLAYER) return; const z=MS().z2; if(z.ph!==4) return; z.gc=1; z2Fx('z2_link',0,0,{}); save(true); buildTraps(); }
/* 5 · Истината: Водещият разкрива думите една по една */
function z2Truth(){ if(IS_PLAYER) return; const z=MS().z2; if(z.ph!==4) return; z.ph=5; z.gc=1; z2Fx('z2_ask',0,0,{}); save(true); buildTraps(); }
function z2Show(wid){ if(IS_PLAYER) return; const ms=MS(), z=ms.z2, s=z2S(); if(z.ph!==5) return; const i=z.words.findIndex(w=>w.w===wid), wd=z.words[i]; if(!wd||wd.r) return; const a=s.map[wid]; if(!a){ toast('Авторът на тази дума не е на този екран.'); return; }
  const same=(x,y)=>String(x||'').toLocaleLowerCase()===String(y||'').toLocaleLowerCase(); const ok=!!wd.g&&(wd.g===a||same(z2WordOf(wd.g),wd.t));
  wd.a=a; wd.r=1; wd.ok=ok?1:0; const tg=z.tg, an=esc(z2Name(ms,a)), p=z2WXY(ms,i);
  s.hist.push({r:z.rn+1,tg,th:z.th,a,w:wd.t,g:wd.g||'',ok:ok?1:0}); if(s.hist.length>400) s.hist=s.hist.slice(-400); z2SSave();
  z2Fx('z2_true',p[0],p[1],{w:wid,ok:ok?1:0}); if(!ok) z.wrong++;
  if(a==='bro'){ if(ok){ log('👁 „'+esc(wd.t)+'“ — думата на Броренторм. <b>Позната.</b>','good'); speak(Z2_V.broOk); }
    else { log('👁 „'+esc(wd.t)+'“ беше думата на <b>Броренторм</b>, взета за дума на '+esc(z2Name(ms,wd.g||'?'))+'. Всеки без плитка се смъква.','warn'); speak(Z2_V.bro);
      z2Pcs(ms).filter(t=>!z.br.some(b=>b[0]===t.id||b[1]===t.id)).forEach(t=>z2Slip(ms,t.id,{n:z.broDown,why:'без плитка'})); } }
  else if(ok){ log('🧶 „'+esc(wd.t)+'“ — <b>'+an+'</b>. Позната.','good'); z2Rise(ms,a,z.up,'позната дума');
    if(tg&&a!==tg&&!z.br.some(b=>(b[0]===a&&b[1]===tg)||(b[0]===tg&&b[1]===a))){ z.br.push([a,tg]); const t=z2Tok(ms,a); z2Fx('z2_braid',t?t.x:0,t?t.y:0,{a,b:tg}); log('🧶 Плитка се сплита между '+an+' и '+esc(z2Name(ms,tg))+'.','good'); } }
  else { log('🧶 „'+esc(wd.t)+'“ беше на <b>'+an+'</b>'+(wd.g?', а не на '+esc(z2Name(ms,wd.g)):'')+'. Сбъркана.','warn'); z2Slip(ms,a,{n:z.down,dmg:1,why:'сбъркана дума'}); }
  if(!ok&&z.wake.includes(z.wrong)){ log('🗿 Сбъркана дума № '+z.wrong+'.','warn'); z2Wake(); }
  save(true); buildTraps(); buildTokens(); }
/* край на рунда: присъдата за Погледнатия, ред от гатанката, следващият */
function z2Verdict(z){ const n=z.words.length, c=z.words.filter(w=>w.ok).length; return !n?0:c===n?z.tgAll:(c*2>=n?z.tgHalf:-z.tgBad); }
function z2Close(){ if(IS_PLAYER) return; const ms=MS(), z=ms.z2; if(z.ph!==5||z.words.some(w=>!w.r)) return; const tg=z.tg, v=z2Verdict(z), n=z.words.length, c=z.words.filter(w=>w.ok).length;
  log('👁 '+esc(z2Name(ms,tg))+' позна '+c+' от '+n+'.',v>0?'good':'warn'); if(v>0) z2Rise(ms,tg,v,c===n?'позна всичко':'позна поне половината'); else if(v<0) z2Slip(ms,tg,{n:-v,why:'не ги позна'}); if(n&&c===n) speak(Z2_V.all);
  if(tg&&!z.done.includes(tg)) z.done.push(tg); z.rn++; z.ph=0; z.tg=null; z.words=[]; z.sub=[]; z.gc=0; z.held={}; z.rid=''; const s=z2S(); s.rid=''; s.w={}; s.bro=''; s.map={}; z2SSave();
  z2Fx('z2_gaze',Z2_TOP.x,Z2_TOP.y,{}); const li=z.lineAt.indexOf(z.rn); if(li>=0&&li<z.lines.length&&!z.shown[li]&&(z.lines[li]||'').trim()) z2Line(li,1);
  if(!z2Order(ms).length){ log('👁 Всеки беше Погледнат. Вкусването свърши.','good'); if(!(n&&c===n)) speak(Z2_V.end); }
  save(true); buildTraps(); buildTokens(); }
function z2Back(){ if(IS_PLAYER) return; const z=MS().z2; if(z.ph===2){ z.ph=1; z.t0=0; } else if(z.ph===3){ z.ph=2; z.words=[]; z.gc=0; z2S().map={}; z2SSave(); z.t0=Date.now(); } else if(z.ph===4){ z.ph=3; z.gc=0; z.words.forEach(w=>{ delete w.g; }); }
  else if(z.ph===5&&!z.words.some(w=>w.r)){ z.ph=4; z.gc=0; } else if(z.ph===1){ z.ph=0; z.nx=z.tg; z.tg=null; z.rid=''; } else return; save(true); buildTraps(); }
/* редовете от гатанката */
function z2Line(i,auto){ if(IS_PLAYER) return; const z=MS().z2, s=Z2_SEC[i]; if(!s) return; z.shown[i]=1; z2Fx('z2_line',s.x,s.y,{i}); log('📜 Кичур се разтваря. Изсечено под него: <i>'+esc(z.lines[i]||'')+'</i>','good'); if(!auto){ save(true); buildTraps(); } }
function z2LineHide(i){ if(IS_PLAYER) return; MS().z2.shown[i]=0; save(true); buildTraps(); }
/* „Последният въпрос“: всички пишат по една дума за самия Броренторм */
function z2Lq(){ if(IS_PLAYER) return; const z=MS().z2; if(z.ph!==0){ toast('Първо довърши рунда.'); return; } z.lq={on:1,sub:[],words:null,rid:z2Uid('q')}; const s=z2S(); s.lq={}; z2SSave(); z2Fx('z2_gaze',Z2_TOP.x,Z2_TOP.y,{}); speak(Z2_V.lq); save(true); buildTraps(); }
function z2LqWord(id,v){ if(IS_PLAYER) return; const ms=MS(), z=ms.z2, s=z2S(); if(!z.lq||!z.lq.on||z.lq.words) return; const w=z2Clean(v); if(!z2Tok(ms,id)) return; if(w){ s.lq[id]=w; if(!z.lq.sub.includes(id)) z.lq.sub.push(id); } else { delete s.lq[id]; z.lq.sub=z.lq.sub.filter(x=>x!==id); } z2SSave(); save(true); z2Soon(); }
function z2LqShow(){ if(IS_PLAYER) return; const ms=MS(), z=ms.z2, s=z2S(); if(!z.lq||z.lq.words) return; const ids=z.lq.sub.filter(id=>s.lq[id]); if(!ids.length){ toast('Още няма нито една дума.'); return; }
  const list=ids.map(id=>s.lq[id]); for(let i=list.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); const x=list[i]; list[i]=list[j]; list[j]=x; }
  ids.forEach(id=>s.hist.push({r:'последният въпрос',tg:'bro',th:'Кои бяхме ние?',a:id,w:s.lq[id],g:'',ok:-1})); z2SSave(); z.lq.pos=z2Layout(ms,list,null); z.lq.words=list; z2Fx('z2_words',W/2,H/2,{}); log('👁 За Броренторм: '+list.map(w=>'„'+esc(w)+'“').join(', ')+'.'); save(true); buildTraps(); }
function z2LqOff(){ if(IS_PLAYER) return; MS().z2.lq=null; save(true); buildTraps(); }
/* поправки на ръка */
/* ▲▼ от панела: с една височина по стълбището; ▼ на височина 0 е увисване над пропастта (както при сбъркана дума) */
function z2Adj(id,d){ if(IS_PLAYER) return; const ms=MS(), z=ms.z2, h=z2H(z,id);
  if(d<0&&h<=0){ if(z2Hang(z,id)) return; z2Slip(ms,id); }
  else z2Put(ms,id,h+d,d>0?'up':'down');
  save(true); buildTraps(); }
function z2BrDel(i){ if(IS_PLAYER) return; MS().z2.br.splice(i,1); save(true); buildTraps(); }
function z2WrongAdj(d){ if(IS_PLAYER) return; const z=MS().z2; z.wrong=Math.max(0,z.wrong+d); save(true); buildTraps(); }
function z2Set(k,v){ if(IS_PLAYER) return; const z=MS().z2;
  if(k==='dmg') z.dmg=z2Dice(v,'2d6'); else if(k==='dmgF') z.dmgF=z2Dice(v,'6d6'); else if(k==='wake'||k==='lineAt') z[k]=String(v).split(/[^0-9]+/).map(Number).filter(n=>n>0).slice(0,6);
  else { v=+v; if(!isFinite(v)) return; const lim={tl:[5,600],start:[0,6],up:[0,3],down:[0,3],tgAll:[0,4],tgHalf:[0,4],tgBad:[0,3],broDown:[0,3],dc:[1,30],dcH:[1,30]}[k]; if(!lim) return; z[k]=Math.max(lim[0],Math.min(lim[1],Math.round(v))); }
  save(true); z2Soon(); }
function z2SetLine(i,v){ if(IS_PLAYER) return; MS().z2.lines[i]=String(v||'').slice(0,300); save(true); z2Soon(); }
function z2SetThemes(v){ if(IS_PLAYER) return; const z=MS().z2; const l=String(v||'').split(/\n+/).map(s=>s.trim().slice(0,120)).filter(Boolean).slice(0,20); if(!l.length) return; z.themes=l; z.thU=[]; z.thI=-1; save(true); z2Soon(); }
function z2Reset(){ if(IS_PLAYER) return; askConfirm({icon:'↺',title:'Вкусването започва отначало?',text:'Всички се връщат на началната височина; плитките и рундовете се нулират. Списъкът с изговорените думи остава.',yes:'Отначало',onYes:z2ResetDo}); }
function z2ResetDo(){ if(IS_PLAYER) return; const ms=MS(), old=ms.z2||{}; ms.z2=null; ms.tokens=ms.tokens.filter(t=>!(t.type==='npc'&&t.z2)); ms.pend=(ms.pend||[]).filter(p=>!/^z2_/.test(p.kind)); ms.trails={}; ms.tokens.forEach(t=>{ if(t.type==='pc'&&t.cond) delete t.cond.prone; });
  z2Fresh(ms); const z=ms.z2; ['themes','lines','lineAt','wake','dmg','dmgF'].concat(Object.keys(Z2_SET)).forEach(k=>{ if(old[k]!=null) z[k]=old[k]; }); z.h={}; z2Fresh(ms);
  const s=z2S(); s.rid=''; s.w={}; s.bro=''; s.map={}; s.lq={}; z2SSave(); z2Gd=null; z2CardHide(); log('Вкусването е върнато в началото.'); save(true); buildTraps(); buildTokens(); buildSave(); }
function z2Exit(){ if(IS_PLAYER) return; if(typeof setStep==='function') setStep('st3'); if(MAPS.z3) goMap('z3'); else goMap('hub'); }
/* списъкът с изговорените думи (само при Водещия) */
function z2HistText(){ const ms=MS(), s=z2S(); return s.hist.map(e=>(typeof e.r==='number'?'Рунд '+e.r:e.r)+' · за '+z2Name(ms,e.tg)+' („'+e.th+'“) · '+z2Name(ms,e.a)+': '+e.w+(e.ok<0?'':e.ok?' · познато':' · сбъркано'+(e.g?' (взето за '+z2Name(ms,e.g)+')':''))).join('\n'); }
function z2HistCopy(){ const t=z2HistText(); try{ navigator.clipboard.writeText(t).then(()=>toast('Копирано.'),()=>toast('Не успях да копирам.')); }catch(e){ toast('Не успях да копирам.'); } }
function z2HistClr(){ if(IS_PLAYER) return; askConfirm({icon:'🗑',title:'Изтриваш списъка с думите?',text:'Връщане няма.',yes:'Изтрий',onYes:()=>{ z2S().hist=[]; z2SSave(); buildTraps(); }}); }

/* ---------- Заявки от играчите: дума (z2w) и познаване (z2g) ----------
   Вървят като обикновена заявка (act → move), но НЕ минават през „Играчите: свободно / с одобрение / спрени“:
   при „с одобрение“ ядрото би сложило думата в общото състояние (S.preq), а при „спрени“ би я изхвърлило.
   Затова на екрана на Водещия onPMove е обвит: заявките с вид z2… идват направо тук. */
function z2Bind(){ z2EaseOn(); if(z2Bound) return; z2Bound=true; if(IS_PLAYER) return; z2Mids=new Set();
  if(typeof onPMove==='function'){ const orig=onPMove; onPMove=function(d){ if(d&&typeof d.k==='string'&&d.k.slice(0,2)==='z2'){ z2Act(d); return; } return orig(d); }; }
  window.addEventListener('storage',e=>{ if(e.key===Z2_SK){ z2Sec=null; if(M&&M.id==='z2') buildTraps(); } }); }
function z2Act(d){ if(IS_PLAYER||!M||M.id!=='z2'||d.map!=='z2'||!d.mid||z2Mids.has(d.mid)) return; z2Mids.add(d.mid); if(z2Mids.size>3000) z2Mids.clear(); const ms=MS(), z=ms.z2, s=z2S(), who=String(d.who||'');
  if(d.k==='z2w'){ const w=z2Clean(d.w); if(!w) return;
    if(z.lq&&z.lq.on&&!z.lq.words&&d.rid===z.lq.rid){ if(!z2Pcs(ms).some(t=>t.id===who)) return; s.lq[who]=w; if(!z.lq.sub.includes(who)) z.lq.sub.push(who); z2SSave(); save(true); buildTraps(); return; }
    if(z.ph!==2||d.rid!==z.rid||!z2Authors(ms).some(t=>t.id===who)) return; if(s.rid!==z.rid){ s.rid=z.rid; s.w={}; s.bro=''; s.map={}; }
    s.w[who]=w; if(!z.sub.includes(who)) z.sub.push(who); z2SSave(); save(true); buildTraps(); }
  else if(d.k==='z2g'){ if(z.ph!==4||z.gc||d.rid!==z.rid||who!==z.tg||!d.g||typeof d.g!=='object') return; const c=z2Cands(ms), used={};
    z.words.forEach(wd=>{ const a=d.g[wd.w]; wd.g=(typeof a==='string'&&c.includes(a)&&!used[a])?a:null; if(wd.g) used[wd.g]=1; }); z.gc=1; z2Fx('z2_link',0,0,{}); log('🧶 '+esc(z2Name(ms,who))+' върза думите.'); save(true); buildTraps(); } }

/* ---------- Спасителни хвърляния ---------- */
const Z2_PEND={
  z2_slip:{ spec(p){ return {icon:'🧶',name:'Брадата поддава',col:'#c9b98a',ab:'Сила',dc:p.dc,dmg:p.dexpr||'',dt:'удар',half:true,eff:'<b>Провал:</b> пълна щета. <b>Успех:</b> половин.'}; },
    kick(p){ return 'Смъква се'; }, anchor(p){ return [p.x,p.y]; },
    fire(p){ const ms=MS(), tot=p.dmg?p.dmg.total:0; (p.targets||[]).forEach(tg=>{ const t=z2Tok(ms,tg.id); if(!t) return; const n=tg.res?Math.floor(tot/2):tot; z2Fx('z2_hurt',t.x,t.y,{id:t.id,n}); log('🧶 '+esc(t.name)+' поема <b>'+n+'</b> ('+(p.dexpr||'')+(tg.res?', половин':'')+').',tg.res?'good':'warn'); }); save(true); } },
  z2_hang:{ spec(p){ return {icon:'🕳',name:'Над пропастта',col:'#ff8a6a',ab:'Сила',dc:p.dc,dmg:p.dexpr||'',dt:'удар',half:false,eff:'<b>Провал:</b> пада, поема щетата, брадата го връща на долния край на стълбището, съборен. <b>Успех:</b> издърпва се обратно.'}; },
    kick(p){ return 'Виси'; }, anchor(p){ return [p.x,p.y]; },
    fire(p){ const ms=MS(), z=ms.z2, tot=p.dmg?p.dmg.total:0; (p.targets||[]).forEach(tg=>{ const t=z2Tok(ms,tg.id); if(!t) return; const from=[t.x,t.y], hung=z2Hang(z,t.id);
      if(hung){ delete z.hang[t.id]; z.h[t.id]=0; z.s[t.id]=-1e6; z2Arr(ms,0,{id:t.id,from,s0:0,spd:Z2_SPD*.7}); }   // връща се най-долу в колоната на височина 0 (ако Водещият междувременно го е преместил — остава там)
      if(tg.res){ z2Fx('z2_hold',from[0],from[1],{id:t.id}); log('🕳 '+esc(t.name)+' се издърпва обратно на стълбището.','good'); }
      else { if(hung) delete t.walk; setCond(t,'prone',1); z2Fx('z2_fall',from[0],from[1],{id:t.id,n:tot}); log('🕳 <b>'+esc(t.name)+'</b> пада в пропастта: <b>'+tot+'</b> ('+(p.dexpr||'')+'). Брадата го издърпва обратно на долния край на стълбището, съборен.','warn'); } }); save(true); } } };

/* ---------- Ефекти ---------- */
/* Спокойни: без проблясъци през целия екран и без тръскане — звук, малко прах, мека светлина. Самото вървене го играе ядрото (t.walk). */
Object.assign(PFX,{
  z2_gaze:(x,y,o,w)=>{ sfx('beam'); if(o&&o.id) cineFocus(x,y,12,2600); },
  z2_ask:(x,y,o,w)=>{ sfx('tell'); },
  z2_words:(x,y,o,w)=>{ z2WAt=Date.now(); z2Rev={}; sfx('rumble'); cineFocus(x,y,16,5200); },
  z2_link:(x,y,o,w)=>{ sfx('close'); },
  z2_true:(x,y,o,w)=>{ if(o&&o.w) z2Rev[o.w]=Date.now(); if(o&&o.ok){ sfx('bell'); addLight(x,y,w*3.4,'246,220,146',.36,1600); } else { sfx('slam'); addLight(x,y,w*3.4,'224,96,70',.3,1600); } cineFocus(x,y,14,3000); },
  z2_move:(x,y,o,w)=>{ sfx('stone'); if(o&&!o.up) debris(o.x0,o.y0,6,{}); },
  /* кичур хваща пулчето, изведено извън колоната му, и го връща на мястото му */
  z2_tug:(x,y,o,w)=>{ sfx('close'); if(!o||!o.id) return; tokGlide(o.id,o.x0,o.y0,280,640,0,{ease:'in'}); addAnim('z2_tugs',x,y,{id:o.id,ax:o.ax,ay:o.ay},1350); },
  z2_braid:(x,y,o,w)=>{ if(o) z2BrT[o.a+'|'+o.b]=Date.now(); sfx('close'); },
  z2_hold:(x,y,o,w)=>{ sfx('tell'); if(o&&o.id) addAnim('z2_rings',x,y,{id:o.id},2100); },
  z2_hang:(x,y,o,w)=>{ sfx('rumble'); shake=Math.max(shake,4); debris(x,y,8,{}); cineFocus(x,y,9,2600); },
  z2_hurt:(x,y,o,w)=>{ if(o&&o.n) floatT(x,y-w*.6,'−'+o.n,'#ff9a7a',0,0); if(o&&o.id) tokTint(o.id,0,700,'#ff5a4a',.45,1); },
  z2_fall:(x,y,o,w)=>{ sfx('slam'); shake=Math.max(shake,6); if(o&&o.id){ tokFall(o.id,0,900); tokGlide(o.id,x,y,900,700,0); } if(o&&o.n) floatT(x,y-w*.6,'−'+o.n,'#ff9a7a',500,1); },
  z2_shift:(x,y,o,w)=>{ sfx('stone'); shake=Math.max(shake,4); debris(x,y,10,{}); cineFocus(x,y,9,2400); },
  z2_line:(x,y,o,w)=>{ sfx('stone'); addLight(x,y,w*3,'246,220,146',.4,2200); cineFocus(x,y,8,2600); later(900,()=>z2CardShow(o.i)); },
  z2_card:(x,y,o,w)=>{ z2CardShow(o.i); }
});
Object.assign(ANIMD,{
  /* кичур се протяга от мястото в колоната до пулчето и го стяга с венец; свободните краища на венеца сочат назад към мястото */
  z2_tugs:{ over:(a,k)=>{ const ms=MS(), t=ms&&z2Tok(ms,a.o.id); if(!t) return; const p=dispPos(t), al=Math.max(0,k<.1?k/.1:k<.7?1:(1-k)/.3), d=Math.hypot(a.o.ax-p.x,a.o.ay-p.y);
    ctx.save(); ctx.globalAlpha=al; if(d>Z2_CW*.6) z2DrawBraid({x:a.o.ax,y:a.o.ay},{x:p.x,y:p.y},Math.min(1,k*5),0);
    z2Wreath(Z2_FX.knot,p.x,p.y,Z2_CW*Z2_WRR*.88,d>4?Math.atan2(a.o.ay-p.y,a.o.ax-p.x)-Math.PI/2:0,1); ctx.restore(); } },
  /* плитката удържа героя: затворен венец ляга около пулчето, стяга се и избледнява */
  z2_rings:{ over:(a,k)=>{ const ms=MS(), t=ms&&z2Tok(ms,a.o.id); if(!t) return; const p=dispPos(t), al=Math.max(0,k<.14?k/.14:k<.72?1:(1-k)/.28), e=easeO(Math.min(1,k/.3));
    z2Wreath(Z2_FX.ring,p.x,p.y,Z2_CW*Z2_WRR*(1.22-.22*e),(1-e)*.5,al); } }
});
/* Ходенето по стълбите с отпускане в началото и в края. Ядрото разиграва t.walk с постоянна скорост; за ходовете на това ниво (walk.z2e)
   тук само се пресмята къде по същите точки е пулчето в същия момент — тръгва бавно, върви равно, спира плавно. Времетраенето е същото. */
function z2EaseOn(){ if(typeof dispPos!=='function'||dispPos.z2e) return; const orig=dispPos, cc={};
  const f=function(t){ const p=orig(t); try{ const wk=t&&t.walk; if(p&&p.walking&&wk&&wk.z2e&&wk.pts&&wk.pts.length>1){
      let c=cc[wk.id]; if(!c){ const cum=[0]; for(let i=1;i<wk.pts.length;i++) cum.push(cum[i-1]+Math.hypot(wk.pts[i][0]-wk.pts[i-1][0],wk.pts[i][1]-wk.pts[i-1][1])); c=cc[wk.id]={cum,tot:cum[cum.length-1],t0:performance.now()}; const ks=Object.keys(cc); if(ks.length>80) ks.slice(0,40).forEach(k=>{ delete cc[k]; }); }
      const T=c.tot/(wk.spd||200), el=(performance.now()-c.t0)/1000, ta=Math.min(.55,T*.38), vp=c.tot/Math.max(.001,T-ta), rem=Math.max(0,T-el);
      let d=el<ta?vp*el*el/(2*ta):el<T-ta?vp*(el-ta/2):c.tot-vp*rem*rem/(2*ta); d=Math.max(0,Math.min(c.tot,d));
      let i=1; while(i<c.cum.length-1&&c.cum[i]<d) i++; const a=wk.pts[i-1], b=wk.pts[i], u=(d-c.cum[i-1])/((c.cum[i]-c.cum[i-1])||1); p.x=a[0]+(b[0]-a[0])*u; p.y=a[1]+(b[1]-a[1])*u;
      const w=cellW(); p.wu=d/(w*.5); if(!t.model) p.hop=0; } }catch(e){} return p; };
  f.z2e=1; dispPos=f; }

/* ---------- Картата с ред от гатанката (на всички екрани) ---------- */
function z2Host(){ const v=document.getElementById('voice'); return (v&&v.parentElement)||document.body; }
function z2CardHide(){ clearTimeout(z2CardT); const el=document.getElementById('z2Card'); if(el) el.style.display='none'; }
function z2CardShow(i){ if(!M||M.id!=='z2') return; const z=MS().z2; if(!z||!z.shown[i]) return; const txt=(z.lines[i]||'').trim(); if(!txt) return;
  let el=document.getElementById('z2Card'); if(!el){ el=document.createElement('div'); el.id='z2Card'; el.style.cssText='position:absolute;inset:0;z-index:11;display:none;align-items:center;justify-content:center;background:rgba(4,5,6,.5);cursor:pointer'; el.onclick=z2CardHide; z2Host().appendChild(el); }
  el.innerHTML='<div data-i="'+i+'" style="max-width:min(720px,86vw);padding:30px 46px 28px;border-radius:14px;text-align:center;background:radial-gradient(130% 170% at 50% 0%,rgba(46,42,34,.97),rgba(14,13,11,.96));border:1px solid rgba(232,197,108,.34);box-shadow:0 0 70px rgba(232,197,108,.1),0 30px 90px rgba(0,0,0,.7)">'+
    '<div style="font-size:10px;letter-spacing:.35em;text-transform:uppercase;color:#c9a24c;opacity:.85;margin-bottom:14px">Изсечено под брадата</div>'+
    '<div id="z2CardText" style="font-family:\'Cormorant Garamond\',serif;font-size:clamp(22px,3vw,38px);line-height:1.32;color:#efe7d2;text-shadow:0 0 18px rgba(232,197,108,.14)">'+esc(txt).split(/\n+/).map(l=>'<div>'+l+'</div>').join('')+'</div></div>';
  el.style.display='flex'; clearTimeout(z2CardT); z2CardT=setTimeout(z2CardHide,16000); }
function z2LineAt(x,y){ return Z2_SEC.findIndex(s=>Math.abs(x-s.x)<=Z2_PLW/2+8&&Math.abs(y-s.y)<=Z2_PLH/2+8); }

/* ---------- Екранът на играча: поле за една дума, избор на автор. Без правила и без числа. ---------- */
function z2Send(k,data){ const m=Object.assign({k,map:'z2',mid:z2Uid(k),who:MEID,by:MEID,cid:CID},data); pSend('move',m); return m; }
function z2UiMe(id){ const el=document.getElementById('meSel'); if(el){ el.value=id; el.dispatchEvent(new Event('change')); } if(MEID!==id){ MEID=id; try{ localStorage.setItem('brorentorm_me',id); }catch(e){} } z2UiSig=''; z2UiSync(); }
function z2UiRid(z){ return (z.lq&&z.lq.on&&!z.lq.words)?z.lq.rid:z.rid; }
function z2UiSend(){ const el=document.getElementById('z2In'); if(!el) return; const w=z2Clean(el.value); if(!w||!MEID){ el.focus(); return; } const z=MS().z2, rid=z2UiRid(z); z2MyW[rid]=w; z2Ed=false;
  const m=z2Send('z2w',{w,rid}); z2Wait={rid,m,at:Date.now(),n:0}; z2UiSig=''; z2UiSync(); }
function z2UiEdit(){ z2Ed=true; z2UiSig=''; z2UiSync(); }
function z2UiPick(wid,a){ const z=MS().z2; for(const k in z2Pick) if(z2Pick[k]===a&&k!==wid) z2Pick[k]=z2Pick[wid]||null; z2Pick[wid]=z2Pick[wid]===a?null:a; z2UiSig=''; z2UiSync(); }
function z2UiConfirm(){ const z=MS().z2; if(z.words.some(w=>!z2Pick[w.w])) return; const g={}; z.words.forEach(w=>{ g[w.w]=z2Pick[w.w]; }); const m=z2Send('z2g',{g,rid:z.rid}); z2Wait={rid:z.rid,m,at:Date.now(),n:0,g:1}; z2UiSig=''; z2UiSync(); }
function z2UiSync(){ if(!M||M.id!=='z2') return; const ms=MS(), z=ms&&ms.z2; if(!z) return;
  if(!IS_PLAYER){ const e=document.getElementById('z2tm'); if(e&&z.ph===2&&z.t0){ const r=Math.max(0,Math.ceil(z.tl-(Date.now()-z.t0)/1000)); const s=r>0?'остават '+r+' s':'времето изтече'; if(e.textContent!==s) e.textContent=s; } return; }
  if(!z2UiIv) z2UiIv=setInterval(()=>{ if(M&&M.id==='z2') z2UiSync(); else { clearInterval(z2UiIv); z2UiIv=0; } },400);
  const me=MEID, isPc=z2Pcs(ms).some(t=>t.id===me), lq=!!(z.lq&&z.lq.on&&!z.lq.words), rid=z2UiRid(z), sub=lq?z.lq.sub:z.sub, wordPh=lq||z.ph===2;
  if(z2Wait){ const acked=z2Wait.g?!!z.gc:sub.includes(me); if(acked||z2Wait.rid!==rid||(!z2Wait.g&&!wordPh)) z2Wait=null; else if(Date.now()-z2Wait.at>2600){ if(z2Wait.n>=3){ z2Wait=null; toast('Не стигна до Водещия — опитайте пак.'); z2UiSig=''; } else { z2Wait.n++; z2Wait.at=Date.now(); pSend('move',z2Wait.m); } } }
  if(z2PickRid!==z.rid){ z2PickRid=z.rid; z2Pick={}; z2Ed=false; }
  let mode=''; if(wordPh){ if(!me) mode='who'; else if(isPc&&(lq||me!==z.tg)) mode=z2Wait&&!z2Wait.g?'wait':(sub.includes(me)&&!z2Ed?'sent':'word'); }
  else if(z.ph===4&&me===z.tg&&!z.gc) mode=z2Wait&&z2Wait.g?'gwait':'guess';
  const cap=lq?['','#39e07a',Z2_V.lq]:(z.ph>=1&&z.ph<=5&&z.tg?[z2Name(ms,z.tg),z2Col(ms,z.tg),z.th]:null);
  /* лентата на ядрото за спасително хвърляне стои на същото място горе — тогава надписът слиза под нея */
  const bn=document.getElementById('saveBanner'), bnY=bn&&bn.classList.contains('show')?Math.round(bn.getBoundingClientRect().bottom+8):0;
  const sig=[bnY,mode,rid,z.ph,cap?cap.join('|'):'',me,wordPh&&!lq?z.t0+'/'+z.tl:'',mode==='guess'?z.words.map(w=>w.w+':'+(z2Pick[w.w]||'')).join():''].join('~'); if(sig===z2UiSig) return; z2UiSig=sig;
  let el=document.getElementById('z2Ui'); if(!el){ el=document.createElement('div'); el.id='z2Ui'; el.style.cssText='position:absolute;inset:0;z-index:9;pointer-events:none;font-family:Manrope,system-ui,sans-serif'; z2Host().appendChild(el); }
  const keep=document.getElementById('z2In'), kv=keep&&document.activeElement===keep?keep.value:null; let h='';
  let capH=''; if(cap) capH='<div id="z2Cap" style="max-width:86vw;text-align:center;padding:10px 26px 12px;border-radius:14px;background:radial-gradient(120% 160% at 50% 0%,rgba(10,20,14,.82),rgba(5,6,8,.72));border:1px solid rgba(46,230,135,.22)">'+
    (cap[0]?'<div style="font:700 13px Manrope;letter-spacing:.3em;text-transform:uppercase;color:'+cap[1]+'">'+esc(cap[0])+'</div>':'')+'<div style="font-family:\'Cormorant Garamond\',serif;font-size:clamp(20px,2.6vw,32px);line-height:1.2;color:#e9e4d3">'+esc(cap[2])+'</div></div>';
  const chip=(lab,col,on,fn)=>'<button onclick="'+fn+'" style="pointer-events:auto;cursor:pointer;margin:2px;padding:6px 11px;border-radius:999px;font:600 13px Manrope;white-space:nowrap;color:'+(on?'#0c0d0f':'#ece6d4')+';background:'+(on?col:'rgba(20,21,27,.86)')+';border:2px solid '+col+'">'+esc(lab)+'</button>';
  let box='';
  if(wordPh&&!lq&&z.t0){ const left=Math.max(0,z.tl-(Date.now()-z.t0)/1000), pc=Math.max(0,Math.min(100,left/z.tl*100));   // таймерът: кичур, който се свива
    box+='<div style="height:12px;margin:0 auto 12px;width:min(460px,70vw)"><div id="z2Tm" data-left="'+left.toFixed(1)+'" style="height:100%;margin:0 auto;width:'+pc.toFixed(1)+'%;border-radius:6px;background:repeating-linear-gradient(115deg,#cfc6a8 0 7px,#8d866f 7px 14px);box-shadow:0 0 0 1px rgba(0,0,0,.6),0 2px 8px rgba(0,0,0,.6)"></div></div>'; }
  if(mode==='who') box+='<div style="text-align:center"><div style="font:600 13px Manrope;color:#cfc8b4;margin-bottom:6px">Аз съм…</div>'+z2Pcs(ms).sort((a,b)=>z2Idx(a.id)-z2Idx(b.id)).map(t=>chip(t.name,t.color,false,'z2UiMe(\''+t.id+'\')')).join('')+'</div>';
  else if(mode==='word'){ const v=kv!=null?kv:(z2MyW[rid]||''); box+='<div style="display:flex;gap:8px;justify-content:center;pointer-events:auto"><input id="z2In" type="text" maxlength="22" autocomplete="off" autocapitalize="off" spellcheck="false" value="'+esc(v)+'" oninput="if(/\\s/.test(this.value)) this.value=this.value.replace(/\\s+/g,\'\')" onkeydown="if(event.key===\'Enter\') z2UiSend()" style="width:min(340px,58vw);padding:12px 16px;border-radius:12px;border:2px solid '+z2Col(ms,me)+';background:rgba(12,13,16,.94);color:#f1ead8;font:600 22px \'Cormorant Garamond\',serif;text-align:center;outline:none">'+
      '<button id="z2Ok" onclick="z2UiSend()" style="cursor:pointer;width:52px;border-radius:12px;border:0;background:'+z2Col(ms,me)+';color:#0c0d0f;font:700 22px Manrope">➤</button></div>'; }
  else if(mode==='wait'||mode==='sent') box+='<div style="text-align:center;pointer-events:auto"><span id="z2Mine" style="display:inline-block;padding:10px 22px;border-radius:12px;border:2px solid '+z2Col(ms,me)+';background:rgba(12,13,16,.9);color:#f1ead8;font:600 22px \'Cormorant Garamond\',serif;opacity:'+(mode==='wait'?.55:1)+'">'+(z2MyW[rid]?esc(z2MyW[rid]):'✓')+'</span>'+(mode==='sent'?' <button id="z2Edit" onclick="z2UiEdit()" style="cursor:pointer;margin-left:6px;padding:9px 12px;border-radius:10px;border:1px solid #4a4f5c;background:rgba(20,21,27,.86);color:#ece6d4;font:600 15px Manrope">✎</button>':'')+'</div>';
  else if(mode==='guess'||mode==='gwait'){ const c=z2Cands(ms), all=z.words.every(w=>z2Pick[w.w]);
    box+='<div id="z2Guess" style="pointer-events:auto;max-height:62vh;overflow:auto;scrollbar-width:thin;scrollbar-color:#5a5546 transparent;padding:8px 14px 10px;border-radius:14px;background:rgba(9,10,12,.9);border:1px solid rgba(232,197,108,.28);opacity:'+(mode==='gwait'?.55:1)+'">'+z.words.map(w=>'<div data-w="'+w.w+'" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:3px 0;border-bottom:1px solid rgba(255,255,255,.06)"><div style="min-width:150px;font:600 23px \'Cormorant Garamond\',serif;color:#f1ead8">'+esc(w.t)+'</div><div>'+
      c.map(a=>chip(a==='bro'?'👁 Броренторм':z2Name(ms,a),z2Col(ms,a),z2Pick[w.w]===a,'z2UiPick(\''+w.w+'\',\''+a+'\')')).join('')+'</div></div>').join('')+
      '<div style="text-align:center;margin-top:8px"><button id="z2GOk" '+(all&&mode==='guess'?'':'disabled')+' onclick="z2UiConfirm()" style="cursor:pointer;padding:9px 34px;border-radius:12px;border:0;background:'+(all?'#e8c56c':'#4a4638')+';color:#0c0d0f;font:700 20px Manrope">✓</button></div></div>'; }
  /* надписът с Погледнатия и темата стои горе; полето за думата е точно под него (не закрива площадките долу и остава над клавиатурата на телефон);
     изборът на автор е долу */
  const gm=mode==='guess'||mode==='gwait';
  if(capH||(box&&!gm)) h+='<div id="z2Top" style="position:absolute;left:50%;top:'+(bnY?bnY+'px':'calc(var(--tbh,56px) + 10px)')+';transform:translateX(-50%);width:min(760px,96vw);display:flex;flex-direction:column;align-items:center;gap:10px">'+capH+(box&&!gm?'<div id="z2Box" style="width:100%">'+box+'</div>':'')+'</div>';
  if(box&&gm) h+='<div id="z2Box" style="position:absolute;left:50%;bottom:3vh;transform:translateX(-50%);width:min(1000px,96vw)">'+box+'</div>';
  el.innerHTML=h; const tm=document.getElementById('z2Tm'); if(tm){ const left=+tm.dataset.left; requestAnimationFrame(()=>{ tm.getBoundingClientRect(); tm.style.transition='width '+left+'s linear'; tm.style.width='0%'; }); }
  if(mode==='word'&&kv!=null){ const i=document.getElementById('z2In'); if(i){ i.focus(); try{ i.setSelectionRange(kv.length,kv.length); }catch(e){} } } }
function z2UiOff(){ const el=document.getElementById('z2Ui'); if(el) el.innerHTML=''; z2UiSig=''; }

/* ---------- Рисуване ---------- */
/* Подреждането на думите се смята веднъж, при разкриването (от Водещия), и се пази в състоянието — така надписите не се местят,
   когато героите после се качват и смъкват. Търси се място близо до Погледнатия, което НЕ закрива него и колоната около него,
   не закрива друго пулче и плоча с ред, не застъпва друга дума и по възможност не лежи върху стълбището. */
function z2Layout(ms,texts,tg){ const cw=Z2_CW, gt=tg&&z2Tok(ms,tg), foc=gt?[gt.x,gt.y]:[Z2_W/2,Z2_H*.5], placed=[], out=[];
  const tw=t=>{ let w=t.length*.42*cw; try{ ctx.save(); ctx.font='600 '+(cw*Z2_WF)+'px "Cormorant Garamond",serif'; w=ctx.measureText(t).width; ctx.restore(); }catch(e){} return Math.min(cw*7.2,w)+cw*2.3; };
  const hit=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
  const toks=(ms.tokens||[]).map(t=>[t.x-cw*.75,t.y-cw*1.05,t.x+cw*.75,t.y+cw*.9]), hard=gt?[[gt.x-cw*1.5,gt.y-cw*1.7,gt.x+cw*1.5,gt.y+cw*1.4]]:[];
  const plq=Z2_SEC.map(q=>[q.x-Z2_PLW/2,q.y-Z2_PLH/2,q.x+Z2_PLW/2,q.y+Z2_PLH/2]), top=[Z2_TOP.x-Z2_TOP.r,Z2_TOP.y-Z2_TOP.r,Z2_TOP.x+Z2_TOP.r,Z2_TOP.y+Z2_TOP.r], stair=[]; for(let s=0;s<=Z2_LEN;s+=36) stair.push(z2At(s));
  texts.forEach(t=>{ const w=tw(t); let best=null;
    for(let y=cw*1.4;y<=Z2_H-cw*2;y+=cw*.5) for(let x=w/2+6;x<=Z2_W-w/2-6;x+=cw*.5){ const r=[x-w/2,y-cw*.72,x+w/2,y+cw*1.4]; if(placed.some(q=>hit(q,r))) continue;
      let on=0; for(let i=0;i<stair.length;i++){ const p=stair[i]; if(p[0]>r[0]&&p[0]<r[2]&&p[1]>r[1]&&p[1]<r[3]) on++; }
      const sc=hard.filter(k=>hit(k,r)).length*500+toks.filter(k=>hit(k,r)).length*60+plq.filter(k=>hit(k,r)).length*30+(hit(top,r)?8:0)+on*1.2+Math.hypot(x-foc[0],y-foc[1])/cw; if(!best||sc<best.sc) best={sc,x,y,r}; }
    if(!best) best={x:Z2_W/2,y:Z2_H/2,r:[0,0,0,0]}; placed.push(best.r); out.push([Math.round(best.x/cw*10)/10,Math.round(best.y/cw*10)/10]); }); return out; }
function z2WXY(ms,i){ const wd=ms.z2.words[i]; return wd&&wd.p?[wd.p[0]*Z2_CW,wd.p[1]*Z2_CW]:[Z2_W/2,Z2_H*.3+i*Z2_CW*2]; }
/* храстът, който покрива плоча: изрязан е от самата картина; при отваряне се отдръпва настрани и избледнява */
function z2FxOk(){ return z2FxImg.complete&&z2FxImg.naturalWidth>0; }
/* спрайт r=[x,y,w,h,…] от листа: точката (ax,ay) от него (по подразбиране средата) ляга на (x,y); w — ширина в px от картата */
function z2Spr(r,x,y,w,rot,a,ax,ay){ if(!z2FxOk()||!r||a<=.01) return; const k=w/r[2]; ctx.save(); ctx.globalAlpha*=Math.min(1,a); ctx.translate(x,y); if(rot) ctx.rotate(rot);
  ctx.drawImage(z2FxImg,r[0],r[1],r[2],r[3],-(ax==null?r[2]/2:ax)*k,-(ay==null?r[3]/2:ay)*k,w,r[3]*k); ctx.restore(); }
/* венец около пулче: дупката му (радиус R) ляга върху пулчето */
function z2Wreath(r,x,y,R,rot,a){ z2Spr(r,x,y,r[2]*R/r[6],rot,a,r[4],r[5]); }
/* плочата е обрасла с мъх, докато редът не е отворен; при отваряне мъхът се отдръпва встрани и избледнява */
function z2DrawCover(i,vis){ if(vis<=.01) return; const s=Z2_SEC[i], r=Z2_FX.cov[i%Z2_FX.cov.length], dir=s.x<Z2_W/2?-1:1, e=easeO(1-vis), w=Z2_PLW*Z2_COVK;
  z2Spr(r,s.x+dir*e*w*.4,s.y+e*w*.12,w,dir*e*.14,Math.min(1,vis*1.6)); }
/* Погледът: мека светлина, която бавно се премества върху Погледнатия и го следва; в покой угасва към отвора горе */
function z2GazeStep(){ const ms=MS(), z=ms.z2, t=z.tg&&z2Tok(ms,z.tg), on=!!(t&&z.ph>=1&&!(t.hidden&&IS_PLAYER)), n=Date.now(), dt=Math.max(0,Math.min(120,z2Gt?n-z2Gt:16)); z2Gt=n;
  const rest=[Z2_DOOR[0],Z2_DOOR[1]+70], g=on?dispPos(t):null, tx=g?g.x:rest[0], ty=g?g.y:rest[1]; if(!z2Gd) z2Gd=rest.slice();
  const k=1-Math.exp(-dt/(on?560:1400)); z2Gd[0]+=(tx-z2Gd[0])*k; z2Gd[1]+=(ty-z2Gd[1])*k; z2Ga+=((on?1:0)-z2Ga)*(1-Math.exp(-dt/900)); if(z2Ga<.003) z2Ga=0; }
function z2Glow(x,y,R,col,a){ if(a<=.003) return; const g=ctx.createRadialGradient(x,y,0,x,y,R); g.addColorStop(0,'rgba('+col+','+a+')'); g.addColorStop(.5,'rgba('+col+','+(a*.45)+')'); g.addColorStop(1,'rgba('+col+',0)'); ctx.fillStyle=g; ctx.fillRect(x-R,y-R,R*2,R*2); }
function z2DrawGround(now){ const ms=MS(), z=ms.z2; if(!z) return; const cw=Z2_CW, n=Date.now();
  // живото в картината: отворът горе диша, водата в басейните и водопадчетата проблясват леко, над пропастта се носи мъгла
  ctx.save(); ctx.globalCompositeOperation='lighter';
  z2Glow(Z2_DOOR[0],Z2_DOOR[1]+18,cw*3.4,'110,235,165',.085+.045*Math.sin(n/2300));
  Z2_POOLS.forEach((p,i)=>{ ctx.save(); ctx.beginPath(); ctx.arc(p[0],p[1],p[2]*.8,0,7); ctx.clip(); for(let j=0;j<3;j++){ const a=n/5200+j*2.1+i*1.3; z2Glow(p[0]+Math.cos(a)*p[2]*.36,p[1]+Math.sin(a*1.3)*p[2]*.3,p[2]*.55,'150,235,215',.09+.035*Math.sin(n/1700+j*1.9+i)); } ctx.restore(); });
  ctx.lineCap='round'; Z2_FALLS.forEach((f,i)=>{ const L=f[2]-f[1]; for(let j=0;j<3;j++){ const u=((n/(3600+i*260))+j/3+i*.37)%1, y=f[1]+u*L, a=.2*Math.sin(u*Math.PI), x=f[0]+Math.sin(u*5+i)*1.5; if(a<=.01) continue;
      const g=ctx.createLinearGradient(x,y-13,x,y+13); g.addColorStop(0,'rgba(200,225,235,0)'); g.addColorStop(.5,'rgba(200,225,235,'+a+')'); g.addColorStop(1,'rgba(200,225,235,0)'); ctx.strokeStyle=g; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(x,y-13); ctx.lineTo(x,y+13); ctx.stroke(); } });
  ctx.restore();
  if(typeof SPR!=='undefined'&&SPR.mist){ ctx.save(); Z2_FOG.forEach((f,i)=>{ const r=f[2], x=((f[0]+n/1000*f[3])%(Z2_W+2*r)+(Z2_W+2*r))%(Z2_W+2*r)-r, y=f[1]+Math.sin(n/7000+i*1.7)*10; blit(SPR.mist,x,y,r,f[4]*(.85+.15*Math.sin(n/4100+i))); }); ctx.restore(); }
  // изсечените редове върху трите плочи и храстите, които ги покриват
  if(!z2Sd) z2Sd=z.shown.map(v=>v?1:0); Z2_SEC.forEach((s,i)=>{ const tg=z.shown[i]?1:0; z2Sd[i]+=Math.max(-.02,Math.min(.02,tg-z2Sd[i])); const k=z2Sd[i];
    if(k>.02){ ctx.save(); ctx.lineCap='round'; for(let r=0;r<5;r++){ const yy=s.y-16+r*10, wv=14+14*Math.abs(Math.sin(i*3.1+r*1.7)), x0=s.x-15;
        ctx.strokeStyle='rgba(255,250,232,'+(.3*k)+')'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(x0,yy+1.3); ctx.lineTo(x0+wv,yy+1.3); ctx.stroke();
        ctx.strokeStyle='rgba(34,30,20,'+(.82*k)+')'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(x0,yy); ctx.lineTo(x0+wv,yy); ctx.stroke(); }
      ctx.globalCompositeOperation='lighter'; z2Glow(s.x,s.y,Z2_PLH*.85,'246,220,146',k*(.15+.035*Math.sin(n/2600+i))); ctx.restore(); }
    z2DrawCover(i,1-k); });
  // Погледът
  z2GazeStep(); if(z2Ga>0){ ctx.save(); ctx.globalCompositeOperation='lighter'; z2Glow(z2Gd[0],z2Gd[1],cw*3.1*(1+.03*Math.sin(n/2600)),'170,255,205',.34*z2Ga); ctx.restore(); } }
/* плитка между двама герои / кичур, който държи герой */
/* Плитка от a до b, наредена от рисувания отрязък (редува се безшевно) по леко провиснала дъга; k<1 — още расте от a към b.
   Отрязъците са цял брой и леко се разтягат, за да свършат точно в b. Краищата остават под пулчетата. */
function z2DrawBraid(a,b,k,now,th){ if(!z2FxOk()||k<=0) return; if(k>=1&&b.x<a.x){ const q=a; a=b; b=q; }   // готовата плитка винаги се реди отляво надясно (светлината ѝ е отгоре)
  const dx=b.x-a.x, dy=b.y-a.y, L=Math.hypot(dx,dy); if(L<6) return; th=th||Z2_BRW; const T=Z2_FX.tile, seg=T[2]*th/T[3], sag=Math.min(30,L*.08), n=Math.max(1,Math.round(L/seg)), end=n*Math.min(1,k);
  const pt=u=>[a.x+dx*u, a.y+dy*u+Math.sin(u*Math.PI)*sag]; let p0=pt(0);
  for(let i=0;i<end;i++){ const f=Math.min(1,end-i), p1=pt((i+f)/n), d=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]); ctx.save(); ctx.translate(p0[0],p0[1]); ctx.rotate(Math.atan2(p1[1]-p0[1],p1[0]-p0[0]));
    ctx.drawImage(z2FxImg,T[0],T[1],T[2]*f,T[3],0,-th/2,d+.5,th); ctx.restore(); p0=p1; } }
/* къде да стои номерът на всяка спирка (само за Водещия): встрани от стълбището, откъм по-празната страна */
function z2Labs(){ if(z2LabC) return z2LabC; const far=(x,y,s)=>{ let d=1e9; for(let i=0;i<Z2_PATH.length;i+=3){ if(Math.abs(Z2_CUM[i]-s)<150) continue; const q=Z2_PATH[i]; d=Math.min(d,Math.hypot(q[0]-x,q[1]-y)); } return d; };
  z2LabC=Z2_ST.map(s=>{ const p=z2At(s), d=z2Dir(s+2), o=Z2_SW*.5+30, a=[p[0]-d[1]*o,p[1]+d[0]*o], b=[p[0]+d[1]*o,p[1]-d[0]*o], q=far(a[0],a[1],s)>=far(b[0],b[1],s)?a:b; return [Math.max(34,Math.min(Z2_W-34,q[0])),Math.max(16,Math.min(Z2_H-16,q[1])),p[0],p[1]]; });
  z2LabC.push([Z2_TOP.x,Z2_TOP.y-Z2_TOP.r-40,Z2_TOP.x,Z2_TOP.y]); return z2LabC; }
function z2DrawUnder(now){ const ms=MS(), z=ms.z2; if(!z) return;
  z.br.forEach(b=>{ const A=z2Tok(ms,b[0]), B=z2Tok(ms,b[1]); if(!A||!B||(IS_PLAYER&&(A.hidden||B.hidden))) return; const t0=z2BrT[b[0]+'|'+b[1]]; z2DrawBraid(dispPos(A),dispPos(B),t0?Math.min(1,(Date.now()-t0)/1100):1,now); });
  // който виси над пропастта, го държи кичур от долния край на стълбището
  const e=z2At(0); (ms.pend||[]).forEach(p=>{ if(p.kind!=='z2_hang') return; (p.targets||[]).forEach(tg=>{ if(tg.res!=null||!z2Hang(z,tg.id)) return; const t=z2Tok(ms,tg.id); if(!t||(IS_PLAYER&&t.hidden)) return; const d=dispPos(t); z2DrawBraid({x:e[0],y:e[1]},{x:d.x,y:d.y},1,now); z2Wreath(Z2_FX.knot,d.x,d.y,Z2_CW*Z2_WRR*.88,Math.atan2(Z2_FALL[1],Z2_FALL[0])-Math.PI/2,1); }); });
  if(IS_PLAYER) return; const u=1/cam.s; ctx.save(); ctx.textBaseline='middle'; ctx.lineJoin='round';   // номерата на спирките — само за Водещия
  z2Labs().forEach((q,h)=>{ const t=h+(h===7?' · устната':h===0?' · ръбът':''); if(h<7){ ctx.strokeStyle='rgba(232,197,108,.7)'; ctx.lineWidth=2*u; ctx.beginPath(); ctx.arc(q[2],q[3],5*u+2,0,7); ctx.stroke(); }
    ctx.textAlign=h===7?'center':q[0]<q[2]-8?'right':q[0]>q[2]+8?'left':'center'; ctx.font='700 '+(12*u)+'px Manrope'; ctx.lineWidth=3*u; ctx.strokeStyle='rgba(0,0,0,.85)'; ctx.strokeText(t,q[0],q[1]); ctx.fillStyle='#e8c56c'; ctx.fillText(t,q[0],q[1]); }); ctx.restore(); }
function z2DrawWord(wd,p,i,now,ms,z){ now=Date.now(); const cw=Z2_CW, t0=z2WAt?z2WAt+i*380:0, k=t0?Math.max(0,Math.min(1,(now-t0)/1100)):1; if(k<=0) return; const e=easeO(k);
  let fs=cw*Z2_WF; ctx.font='600 '+fs+'px "Cormorant Garamond",serif'; let tw=ctx.measureText(wd.t).width; const maxW=cw*7.2; if(tw>maxW){ fs*=maxW/tw; ctx.font='600 '+fs+'px "Cormorant Garamond",serif'; tw=maxW; }
  const bw=tw+cw*.9, bh=cw*1.22, x=p[0], y=p[1]+(1-e)*cw*.14, rv=z2Rev[wd.w], rk=rv?Math.min(1,(now-rv)/900):1;
  ctx.save(); ctx.globalAlpha=e;
  if(wd.g&&!(wd.r&&wd.ok)){ const gt=z2Tok(ms,wd.g); if(gt||wd.g==='bro'){ const gp=gt?dispPos(gt):null, gx=gp?gp.x:Z2_DOOR[0], gy=gp?gp.y:Z2_DOOR[1]+40; ctx.strokeStyle=z2Col(ms,wd.g); ctx.globalAlpha=e*(wd.r?.25:.7); ctx.lineWidth=2.5; ctx.setLineDash([7,6]); ctx.beginPath(); ctx.moveTo(x,y); ctx.quadraticCurveTo((x+gx)/2,Math.min(y,gy)-cw*.6,gx,gy); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha=e; } }
  ctx.strokeStyle='rgba(190,182,158,.8)'; ctx.lineWidth=3; [-1,1].forEach(s=>{ ctx.beginPath(); ctx.moveTo(x+s*bw/2,y); ctx.bezierCurveTo(x+s*(bw/2+cw*.5),y-cw*.5,x+s*(bw/2+cw*.7),y+cw*.5,x+s*(bw/2+cw*.25),y+cw*.42); ctx.stroke(); });
  const rr=bh/2; ctx.beginPath(); ctx.moveTo(x-bw/2+rr,y-bh/2); ctx.arcTo(x+bw/2,y-bh/2,x+bw/2,y+bh/2,rr); ctx.arcTo(x+bw/2,y+bh/2,x-bw/2,y+bh/2,rr); ctx.arcTo(x-bw/2,y+bh/2,x-bw/2,y-bh/2,rr); ctx.arcTo(x-bw/2,y-bh/2,x+bw/2,y-bh/2,rr); ctx.closePath();
  ctx.fillStyle='rgba(14,13,11,.9)'; ctx.fill(); ctx.lineWidth=wd.r?4:2.5; ctx.strokeStyle=wd.r?(wd.ok?'rgba(246,220,146,'+(.6+.4*rk)+')':'rgba(224,84,62,'+(.6+.4*rk)+')'):(wd.g?z2Col(ms,wd.g):'rgba(207,198,168,.75)'); ctx.stroke();
  ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillStyle=wd.r&&!wd.ok?'#e8b4a6':'#f1ead8'; ctx.fillText(wd.t,x,y+fs*.04);
  if(wd.r){ ctx.globalAlpha=e*rk; const nm=z2Name(ms,wd.a); ctx.font='700 '+(cw*.36)+'px Manrope'; const nw=ctx.measureText(nm).width+cw*.5; ctx.fillStyle='rgba(8,8,8,.88)'; ctx.fillRect(x-nw/2,y+bh/2+2,nw,cw*.52); ctx.fillStyle=z2Col(ms,wd.a); ctx.fillText(nm,x,y+bh/2+2+cw*.27);
    if(!wd.ok){ ctx.strokeStyle='rgba(224,84,62,.9)'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(x-bw*.3,y-bh*.5); ctx.lineTo(x-bw*.08,y-bh*.05); ctx.lineTo(x-bw*.2,y+bh*.12); ctx.lineTo(x+bw*.05,y+bh*.5); ctx.stroke(); } }
  ctx.restore(); }
function z2DrawOver(now){ const ms=MS(), z=ms.z2; if(!z) return; const cw=Z2_CW;
  // Погледнатият: тънък спокоен пръстен около пулчето, за да се вижда кой е и сред другите в колоната
  if(z.tg&&z2Ga>.02){ const t=z2Tok(ms,z.tg); if(t&&!(t.hidden&&IS_PLAYER)){ const p=dispPos(t); ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.strokeStyle='rgba(170,255,205,'+(.8*z2Ga)+')'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(p.x,p.y,cw*.56,0,7); ctx.stroke(); ctx.restore(); } }
  // кой вече е предал дума: малка кука от плитка над пулчето
  const sub=(z.lq&&z.lq.on&&!z.lq.words)?z.lq.sub:(z.ph===2?z.sub:[]); sub.forEach(id=>{ const t=z2Tok(ms,id); if(!t||(t.hidden&&IS_PLAYER)) return; const d=dispPos(t); z2Spr(Z2_FX.hook,d.x+cw*.38,d.y-cw*.54,cw*.58,0,1); });
  if(z.words.length) z.words.forEach((wd,i)=>z2DrawWord(wd,z2WXY(ms,i),i,now,ms,z));
  else if(z.lq&&z.lq.words){ const ps=z.lq.pos||[]; z.lq.words.forEach((t,i)=>z2DrawWord({w:'q'+i,t},ps[i]?[ps[i][0]*cw,ps[i][1]*cw]:[Z2_W/2,Z2_H*.3+i*cw*2],i,now,ms,z)); }
  z2UiSync(); }
/* светлините на нивото (огньовете в купите са lights на картата и ги пали ядрото, както на Моста) */
function z2Lights(now,cw){ const z=MS().z2; if(!z) return; const n=Date.now();
  lightPool(Z2_DOOR[0],Z2_DOOR[1]+20,cw*4.4,'120,235,170',.2+.09*Math.sin(n/2300));
  Z2_POOLS.forEach((p,i)=>lightPool(p[0],p[1],p[2]*1.7,'120,220,200',.1+.03*Math.sin(n/1900+i*2)));
  if(z2Ga>0&&z2Gd) lightPool(z2Gd[0],z2Gd[1],cw*4.4,'190,255,215',.72*z2Ga);
  Z2_SEC.forEach((s,i)=>{ if(z.shown[i]) lightPool(s.x,s.y,cw*2,'246,220,146',.22); }); }

/* ---------- Панел на Водещия ---------- */
/* ядрото пренаписва целия раздел при всяка промяна; ако Водещият пише в поле, връщаме му мястото и написаното */
function z2Keep(){ const ae=document.activeElement; if(!ae||!ae.id||ae.id.slice(0,2)!=='z2'||!/^(INPUT|TEXTAREA)$/.test(ae.tagName)) return; const id=ae.id, v=ae.value; let a=null,b=null; try{ a=ae.selectionStart; b=ae.selectionEnd; }catch(e){}
  Promise.resolve().then(()=>{ const e=document.getElementById(id); if(!e||e===document.activeElement) return; e.value=v; try{ e.focus(); if(a!=null) e.setSelectionRange(a,b); }catch(x){} }); }
function z2Panel(){ const ms=MS(), z=ms.z2; if(!z) return ''; z2Keep(); const s=z2S(), pcs=z2Pcs(ms).sort((a,b)=>z2Idx(a.id)-z2Idx(b.id)), ord=z2Order(ms), nm=id=>esc(z2Name(ms,id)), cn=id=>'<b style="color:'+z2Col(ms,id)+'">'+nm(id)+'</b>';
  const lq=!!(z.lq&&z.lq.on), lqOpen=lq&&!z.lq.words, inp='background:#0e1014;color:#e9e4d3;border:1px solid #2a3140;border-radius:8px;padding:5px 8px;font:13px/1.3 inherit';
  let go='', dis=false; const nxw=z.words.find(w=>!w.r), v=z2Verdict(z), nxt=ord.find(t=>t.id===z.nx)||ord[0], names=l=>l.map(t=>cn(t.id)).join(', ');
  if(lqOpen) go='▶ Покажи думите за Броренторм ('+z.lq.sub.length+')';
  else if(z.ph===0){ if(ord.length) go='▶ '+(z.rn?'Следващ рунд':'Започни')+': Погледът пада върху '+nm(nxt.id); else { go='Всички са били Погледнати'; dis=true; } }
  else if(z.ph===1) go='▶ Думите (таймер '+z.tl+' s)';
  else if(z.ph===2) go='▶ Разкриване ('+(z.sub.length+(s.bro?1:0))+' думи)';
  else if(z.ph===3) go='▶ Познаването';
  else if(z.ph===4) go='▶ Истината'+(z.gc?'':' (още не е потвърдено)');
  else go=nxw?'▶ Разкрий следващата':'▶ Край на рунда: '+nm(z.tg)+' '+(v>0?'▲'+v:v<0?'▼'+(-v):'остава');
  // какво чака играта в момента — един ред под главния бутон
  let st='';
  if(lqOpen){ const w=pcs.filter(t=>!z.lq.sub.includes(t.id)); st=w.length?'Чакаме думи за Броренторм от: '+names(w):'Всички писаха — покажи думите.'; }
  else if(lq) st='Думите за Броренторм са на картата.';
  else if(z.ph===0) st=!ord.length?'Всеки беше Погледнат. Изходът „↑ Към Устата“ е най-долу.':z.rn?'Рунд '+z.rn+' свърши. Следва '+cn(nxt.id)+'.':'Оттук се започва. Бутонът пуска първия рунд: Погледът пада върху '+cn(nxt.id)+' и гласът задава темата.';
  else if(z.ph===1) st='Гласът пита за '+cn(z.tg)+'. Ако искаш, напиши отдолу думата на Броренторм — после пусни таймера.';
  else if(z.ph===2){ const w=z2Authors(ms).filter(t=>!z.sub.includes(t.id)); st=w.length?'Чакаме думи от: '+names(w):'Всички предадоха — разкрий думите.'; }
  else if(z.ph===3) st='Думите са на картата, без имена. Следва '+cn(z.tg)+' да ги върже.';
  else if(z.ph===4) st=z.gc?cn(z.tg)+' потвърди избора си — започни разкриването.':'Чакаме '+cn(z.tg)+' да върже думите на своя екран.';
  else { const left=z.words.filter(w=>!w.r).length; st=left?'Остават '+left+' неразкрити — бутонът разкрива следващата.':'Всичко е разкрито — затвори рунда.'; }
  if((ms.pend||[]).length) st+=' <span style="color:#f3c977">⏳ Чака спасително хвърляне — прозорецът е върху картата.</span>';
  const strip='<div id="z2Strip" style="display:flex;gap:4px;margin:10px 0 8px">'+[1,2,3,4,5].map(i=>{ const on=!lq&&z.ph===i, past=!lq&&z.ph>i; return '<div data-ph="'+i+'"'+(on?' data-on="1"':'')+' style="flex:1;min-width:0;overflow:hidden;text-align:center;padding:5px 1px 6px;border-radius:8px;font-size:11px;line-height:1.25;border:1px solid '+(on?'#e8c56c':past?'#1f5a38':'#2a3140')+';background:'+(on?'#e8c56c':past?'rgba(46,230,135,.10)':'transparent')+';color:'+(on?'#14120c':past?'#8ef0b4':'#8b93a3')+';font-weight:'+(on?800:600)+'"><div style="font-size:14px">'+i+'</div>'+Z2_PHS[i]+'</div>'; }).join('')+'</div>';
  let h='<div class="card" style="border-color:#1f5a38"><div class="zhead"><div class="ticon">👁</div><div class="tname">Вкусването — рунд '+(z.ph?z.rn+1:z.rn)+' от '+pcs.length+'</div><span class="pill '+(z.ph?'rev':'')+'" id="z2Ph">'+(lq?'последният въпрос':z.ph?z.ph+' · '+Z2_PH[z.ph]:Z2_PH[0])+'</span></div>';
  h+=strip+'<button class="btn ok" id="z2Go" '+(dis?'disabled':'')+' onclick="z2Go()" style="display:block;width:100%;padding:13px 10px;font-size:15px;font-weight:800;line-height:1.25;white-space:normal">'+go+'</button>';
  h+='<div style="display:flex;gap:8px;align-items:flex-start;margin-top:8px"><div id="z2Now" style="flex:1;font-size:13px;line-height:1.45">'+st+'</div>'+(z.ph>0&&!lq?'<button class="btn sm" id="z2Bk" title="Върни една фаза назад" onclick="z2Back()">◀ назад</button>':'')+'</div>';
  if(!lq){ h+='<div class="kv">';
    if(z.ph===0) h+='<div>Следващ</div><div><select id="z2tgSel" onchange="z2PickTg(this.value)" style="'+inp+'">'+ord.map((t,i)=>'<option value="'+t.id+'"'+((z.nx?z.nx===t.id:i===0)?' selected':'')+'>'+esc(t.name)+'</option>').join('')+'</select>'+(z.done.length?' <span class="muted">били: '+z.done.map(nm).join(', ')+'</span>':'')+'</div>';
    else h+='<div>Погледнат</div><div>'+(z.ph===1?'<select id="z2tgSel" onchange="z2PickTg(this.value)" style="'+inp+'">'+ord.map(t=>'<option value="'+t.id+'"'+(z.tg===t.id?' selected':'')+'>'+esc(t.name)+'</option>').join('')+'</select>':cn(z.tg))+'</div>';
    if(z.ph<=1){ const cur=z.ph===1?z.thC:z.thI; h+='<div>Тема</div><div><select id="z2thSel" onchange="z2Theme(this.value)" style="'+inp+';max-width:100%">'+(z.ph===0?'<option value="-1">— следващата неизползвана —</option>':'')+z.themes.map((t,i)=>'<option value="'+i+'"'+(cur===i?' selected':'')+'>'+esc(t)+(z.thU.includes(i)?' ✓':'')+'</option>').join('')+'</select></div>'; }
    else h+='<div>Тема</div><div><i>'+esc(z.th)+'</i></div>';
    h+='</div>';
    if(z.ph>=1&&z.rid&&s.rid!==z.rid&&z.ph>=2) h+='<p style="margin:6px 0 0;font-size:12px;color:#ff9a7a">Думите за този рунд не са на този екран (пазят се само в браузъра, от който Водещият е започнал рунда).</p>';
    if(z.ph===1||z.ph===2){ const au=z2Authors(ms);
      h+='<p class="muted" style="margin:8px 0 4px">'+(z.ph===2?'Предали: <b>'+z.sub.length+' от '+au.length+'</b> · <span id="z2tm"></span>':'Думата на Броренторм може да се напише отсега.')+'</p>';
      if(z.ph===2) au.forEach(t=>{ const has=z.sub.includes(t.id); h+='<div class="row" style="margin-top:4px;align-items:center"><span style="width:86px;color:'+t.color+';font-weight:700">'+esc(t.name)+'</span><span class="pill '+(has?'rev':'')+'" id="z2st_'+t.id+'">'+(has?'предал':'чака')+'</span><input id="z2w_'+t.id+'" type="text" maxlength="22" value="'+esc(s.w[t.id]||'')+'" placeholder="вместо играча" style="'+inp+';flex:1;min-width:60px" onchange="z2DmWord(\''+t.id+'\',this.value)">'+(has?'<button class="btn sm" id="z2x_'+t.id+'" title="Върни думата — играчът пише наново" onclick="z2DmWord(\''+t.id+'\',\'\')">✕</button>':'')+'</div>'; });
      h+='<div class="row" style="margin-top:6px;align-items:center"><span style="width:86px;color:#39e07a;font-weight:700">Броренторм</span><input id="z2w_bro" type="text" maxlength="22" value="'+esc(s.bro||'')+'" placeholder="думата на бога" style="'+inp+';flex:1;min-width:60px" onchange="z2DmWord(\'bro\',this.value)"></div>'; }
    if(z.ph>=3){ const c=z2Cands(ms); h+='<div style="margin-top:8px">'; z.words.forEach(w=>{ const a=s.map[w.w]; h+='<div class="row" style="margin-top:4px;align-items:center"><b style="min-width:90px;font-size:15px">„'+esc(w.t)+'“</b><span class="muted" style="flex:1">'+(a?'писа: '+cn(a):'—')+'</span>';
        if(z.ph===4||(z.ph===5&&!w.r)) h+='<select id="z2g_'+w.w+'" onchange="z2DmGuess(\''+w.w+'\',this.value)" style="'+inp+'"><option value="">— избор —</option>'+c.map(x=>'<option value="'+x+'"'+(w.g===x?' selected':'')+'>'+nm(x)+'</option>').join('')+'</select>';
        else if(z.ph===5) h+='<span class="muted">взета за '+(w.g?nm(w.g):'никого')+'</span>';
        if(z.ph===5) h+=w.r?'<span class="pill '+(w.ok?'rev':'')+'" style="'+(w.ok?'':'color:#ff9a7a')+'">'+(w.ok?'позната':'сбъркана')+'</span>':'<button class="btn sm ok" id="z2r_'+w.w+'" onclick="z2Show(\''+w.w+'\')">Разкрий</button>';
        h+='</div>'; }); h+='</div>';
      if(z.ph===4) h+='<p class="muted" style="margin:8px 0 0">'+(z.gc?'<b style="color:#8ef0b4">'+nm(z.tg)+' потвърди.</b>':nm(z.tg)+' връзва думите на своя екран.')+' Можеш да избереш вместо него и да <button class="btn sm" id="z2gc" onclick="z2DmConfirm()">потвърдиш</button></p>'; }
    }
  else { h+='<p class="muted" style="margin:8px 0 4px">„'+Z2_V.lq+'“ — всеки пише по една дума за Броренторм. Показват се заедно, без имена.</p>';
    if(lqOpen) pcs.forEach(t=>{ const has=z.lq.sub.includes(t.id); h+='<div class="row" style="margin-top:4px;align-items:center"><span style="width:86px;color:'+t.color+';font-weight:700">'+esc(t.name)+'</span><span class="pill '+(has?'rev':'')+'">'+(has?'предал':'чака')+'</span><input id="z2q_'+t.id+'" type="text" maxlength="22" value="'+esc(s.lq[t.id]||'')+'" style="'+inp+';flex:1;min-width:60px" onchange="z2LqWord(\''+t.id+'\',this.value)"></div>'; });
    else h+='<p style="margin:4px 0 0">'+z.lq.words.map(w=>'„'+esc(w)+'“').join(' · ')+'</p>';
    h+='<div class="row"><button class="btn sm" onclick="z2LqOff()">Затвори въпроса</button></div>'; }
  h+='</div>';
  // височините и плитките
  h+='<div class="card"><div class="zhead"><div class="ticon">🧶</div><div class="tname">Брадата</div><span class="pill '+(z.wrong?'rev':'')+'" id="z2Wr">сбъркани: '+z.wrong+'</span></div>';
  pcs.forEach(t=>{ const hh=z2H(z,t.id); h+='<div class="row" style="margin-top:4px;align-items:center"><span style="flex:1;color:'+t.color+';font-weight:700">'+esc(t.name)+(z.tg===t.id?' 👁':'')+(z.done.includes(t.id)?' <span class="muted" style="font-weight:400">· бил</span>':'')+'</span><span id="z2h_'+t.id+'" class="pill '+(hh>=7?'rev':'')+'" style="'+(hh<=0?'color:#ff9a7a':'')+'">'+(hh>=7?'7 · устната':hh<=0?'0 · ръбът':'височина '+hh)+'</span><button class="btn sm" id="z2dn_'+t.id+'" onclick="z2Adj(\''+t.id+'\',-1)">▼</button><button class="btn sm" id="z2up_'+t.id+'" onclick="z2Adj(\''+t.id+'\',1)">▲</button></div>'; });
  if(z.br.length) h+='<p class="muted" style="margin:8px 0 2px">Плитки:</p><div class="row" style="margin-top:0">'+z.br.map((b,i)=>'<span class="pill" id="z2b'+i+'">'+nm(b[0])+' ⟷ '+nm(b[1])+' <a href="#" style="color:#ff9a7a;text-decoration:none" onclick="z2BrDel('+i+');return false">✕</a></span>').join('')+'</div>';
  h+='<div class="row"><button class="btn sm" onclick="z2WrongAdj(-1)">сбъркани −</button><button class="btn sm" onclick="z2WrongAdj(1)">+</button><button class="btn sm" id="z2Wk" title="Каменен поклонник (CR 3, 52 ТЖ) на стълбището до най-ниския герой" onclick="z2Wake()">🗿 Събуди поклонник</button></div></div>';
  // редовете от гатанката
  h+='<div class="card"><div class="zhead"><div class="ticon">📜</div><div class="tname">Редовете за Устата</div><span class="pill">'+z.shown.filter(Boolean).length+' / '+Z2_SEC.length+'</span></div>';
  Z2_SEC.forEach((sc,i)=>{ h+='<div style="margin-top:8px"><div class="row" style="margin-top:0;align-items:center"><b>'+(i+1)+'.</b> <span class="muted" style="flex:1">след рунд '+(z.lineAt[i]||'—')+'</span>'+(z.shown[i]?'<button class="btn sm" onclick="z2Line('+i+')">Покажи пак</button><button class="btn sm" onclick="z2LineHide('+i+')">Скрий</button>':'<button class="btn sm ok" id="z2lo'+i+'" onclick="z2Line('+i+')">Открий сега</button>')+'</div>'+
    '<textarea id="z2l'+i+'" rows="2" style="width:100%;margin-top:4px;'+inp+';resize:vertical" onchange="z2SetLine('+i+',this.value)">'+esc(z.lines[i]||'')+'</textarea></div>'; });
  h+='<p class="muted" style="margin:8px 0 0">Отговорът горе е МАЙКАТА — редовете не я казват. Открит ред се чете пак с клик върху плочата на картата.</p></div>';
  // темите
  h+='<div class="card"><div class="zhead"><div class="ticon">❓</div><div class="tname">Темите</div></div><textarea id="z2themes" rows="7" style="width:100%;'+inp+';resize:vertical" onchange="z2SetThemes(this.value)">'+esc(z.themes.join('\n'))+'</textarea><p class="muted" style="margin:6px 0 0">По една на ред. Гласът казва: „Гледаме <i>име</i>. С една дума, парчета: <i>тема</i>?“</p></div>';
  // числата
  const num=(k,lab)=>'<div>'+lab+'</div><div><input id="z2n'+k+'" type="number" step="1" value="'+z[k]+'" style="width:64px" onchange="z2Set(\''+k+'\',this.value)"></div>', txt=(k,lab,val)=>'<div>'+lab+'</div><div><input id="z2n'+k+'" type="text" value="'+esc(val)+'" style="width:64px" onchange="z2Set(\''+k+'\',this.value)"></div>';
  h+='<div class="card"><div class="zhead"><div class="ticon">⚙</div><div class="tname">Числа</div></div><div class="kv">'+num('tl','Таймер за думите (s)')+num('start','Начална височина (0–6)')+num('up','Позната дума: авторът ▲')+num('down','Сбъркана дума: авторът ▼')+txt('dmg','… и поема',z.dmg)+num('dc','… Сила DC за половин')+
    num('tgAll','Погледнатият: всичко ▲')+num('tgHalf','… поне половината ▲')+num('tgBad','… иначе ▼')+num('broDown','Думата на бога сбъркана: без плитка ▼')+num('dcH','Над пропастта: Сила DC')+txt('dmgF','… падане',z.dmgF)+txt('wake','Поклонник на сбъркана №',z.wake.join(', '))+txt('lineAt','Ред от гатанката след рунд',z.lineAt.join(', '))+'</div>';
  h+='<p class="muted" style="margin:8px 0 0">Плитката държи: който има плитка с герой, стоящ по-високо, не се смъква — веднъж на рунд. На устната никой не се смъква.</p></div>';
  // всичко изговорено
  h+='<div class="card"><div class="zhead"><div class="ticon">🗒</div><div class="tname">Изговорените думи</div><span class="pill" id="z2Hn">'+s.hist.length+'</span></div>';
  if(s.hist.length){ h+='<div id="z2Hist" style="max-height:220px;overflow:auto;font-size:12.5px;line-height:1.5">'; let last=''; s.hist.forEach(e=>{ const key=e.r+'|'+e.tg+'|'+e.th; if(key!==last){ last=key; h+='<div style="margin-top:6px;color:#c9a24c">'+(typeof e.r==='number'?'Рунд '+e.r:esc(String(e.r)))+' · за '+nm(e.tg)+' · <i>'+esc(e.th)+'</i></div>'; }
      h+='<div>'+cn(e.a)+': „'+esc(e.w)+'“'+(e.ok<0?'':e.ok?' <span style="color:#8ef0b4">✓</span>':' <span style="color:#ff9a7a">✗'+(e.g?' взета за '+nm(e.g):'')+'</span>')+'</div>'; }); h+='</div><div class="row"><button class="btn sm" onclick="z2HistCopy()">Копирай</button><button class="btn sm" onclick="z2HistClr()">Изчисти списъка</button></div>'; }
  else h+='<p class="muted" style="margin:6px 0 0">Тук остава кой за кого какво е казал — и след „Отначало“. Пази се само в този браузър.</p>';
  h+='</div>';
  h+='<div class="card"><div class="row" style="margin-top:0"><button class="btn sm" id="z2LqB" title="„А ние? Кои бяхме ние?“ — всички пишат по една дума за Броренторм" onclick="z2Lq()">👁 Последният въпрос</button><button class="btn sm ok" onclick="z2Exit()">↑ Към Устата</button><button class="btn sm warn" id="z2Rs" onclick="z2Reset()">↺ Отначало</button></div></div>';
  return h; }

/* ---------- Регистриране ---------- */
registerMap({
  id:'z2', kind:'battle', order:20,
  tab:'Стълбите',
  title:'Стълбите с брадата', kicker:'Карта I · Стъпка 2', sub:'Очите горе не просто светят.<br>Те гледат.',
  img:'assets/z2_map.jpg', video:null, vfit:'cover',
  W:Z2_W, H:Z2_H, gridPx:Z2_CW, grid:true,
  plates:{x0:0,x1:1,y0:0,y1:1,cols:Math.round(Z2_W/Z2_CW),none:true},
  /* огньовете в каменните купи потрепват като на Моста — пали ги ядрото */
  lights:Z2_FIRES.map(f=>[f[0]/Z2_W,f[1]/Z2_H]), amb:[150,152,172], covers:[], eyes:null, glow:null,
  /* Картата е в мащаб — мрежата, линийката и формите за магии са си на място. „Редакция“ се крие сама (няма маркери).
     Скрит е само редът за ново същество: поклонника го буди нивото, а „Събери партито в началото“ би разместил героите спрямо колоните им. */
  hide:['mobs'],
  hint:{touch:'Изберете кой сте от „Аз съм…“ горе. „Сочи“ показва на всички къде гледате; задържане на празно място праща сигнал.',
        mouse:'Изберете кой сте от „Аз съм…“ горе. „Сочи“ или Shift + мишката показва на всички къде гледате.'},
  start:i=>{ const h=Math.max(0,Math.min(6,Z2_SET.start)), p=z2At(z2Slots(h,7)[((i|0)%7+7)%7]); return [p[0]/Z2_W,p[1]/Z2_H]; },
  zones:[
    {id:'s2',n:1,name:'Стълбището',poly:[[0,1],[1,1],[1,.258],[0,.258]],
      read:'Мостът свършва в срутище. Оттук нагоре скалата е лице. По нея се вие едно тясно каменно стълбище — рамо наляво, рамо надясно, с купа огън на всеки завой — между храсти, мъгла и тънки водопади. Щом и последният стъпи на него, от пукнатините се измъкват кичури: сиви, каменни, живи. Увиват се около глезени и китки — не стискат, държат. Никой не може да слезе от стъпалото, на което стои. Горе, зад терасата, тъмният отвор бавно издишва зеленикава светлина.',
      dm:'<b>„Вкусването“ — игра с думи.</b> Всичко се води от раздел „Капани“: лентата с петте фази показва къде сте, големият бутон прави следващата стъпка. 1) Погледът пада върху един герой и Броренторм задава темата. 2) Всеки друг пише една дума на своя екран (избрал е „Аз съм…“), тайно; ти пишеш една от името на бога. 3) Думите изплуват без имена. 4) Погледнатият връзва всяка дума за автор и посочва коя е на бога. 5) Разкриваш ги една по една — авторът казва защо я е написал.<br><b>Залозите:</b> позната дума качва автора и сплита плитка; сбъркана го смъква (2d6, Сила за половин). Думата на бога, взета за дума на приятел, смъква всеки без плитка. Плитка с по-високо стоящ герой удържа веднъж на рунд. Под височина 0 — пропастта. На 3-тата и 6-ата сбъркана дума се буди Каменен поклонник.<br><b>Пулчетата:</b> стълбището има осем височини (0 — отчупеният долен край, 7 — площадката горе). Героите на една височина стоят в колона по стъпалата и се качват и смъкват по стълбището сами. Влачиш ли пулче — застава в колоната на най-близката височина. Играч мести своя герой само в своята колона; изведе ли го навън, кичур го връща.<br>Авторите нямат право да си признаят — това го пазиш ти. Героите не могат да си помогнат с действие, само с думи.'},
    {id:'s3',n:2,name:'Долната устна',poly:[[0,.258],[1,.258],[1,0],[0,0]],
      read:'Терасата е широка колкото площад и камъкът ѝ е топъл. В двата кръгли басейна водата е тъмна и неподвижна. Зад колоните е отворът — там е тъмно, и оттам диша. Който стъпи на площадката пред него, брадата го пуска.',
      dm:'Височина 7 — павираната площадка горе вдясно. Който е тук, е в безопасност и продължава да пише думи. Изход към Устата: „↑ Към Устата“ най-долу в раздел „Капани“.'}],
  traps:[],
  hooks:{
    fresh:z2Fresh,
    /* при влизане Водещият попада направо на раздел „Капани“ — там е цялото водене на нивото */
    enter(){ z2Gd=null; z2Ga=0; z2Gt=0; z2Sd=null; z2UiSig=''; z2From={}; z2Bind(); z2Sec=null; if(!IS_PLAYER) setTimeout(()=>{ try{ if(M&&M.id==='z2'&&typeof showPane==='function') showPane('traps'); }catch(e){} },0); },
    leave(){ z2CardHide(); z2UiOff(); },
    drawGround:z2DrawGround, drawUnder:z2DrawUnder, drawOver:z2DrawOver, lights:z2Lights,
    panel:z2Panel,
    hover(x,y,dragging){ if(dragging) return false; const i=z2LineAt(x,y); return i>=0&&!!MS().z2.shown[i]; },
    click(x,y,e){ const i=z2LineAt(x,y); if(i<0||!MS().z2.shown[i]) return false; z2CardShow(i); return true; },
    /* Ход на играч (изпълнява се при Водещия, поле по поле). Героят се мести само в своята колона; на първото поле извън нея спира —
       и щом стигне там, кичур го връща (arrived). block се вика за всяко поле преди пулчето да е мръднало: оттам се помни откъде е тръгнало
       и кое поле е целил играчът. */
    block(t,key,c,r){ if(t&&t.type==='pc'){ let f=z2From[t.id]; if(!f||f.x!==t.x||f.y!==t.y||Date.now()-f.at>60) f=z2From[t.id]={x:t.x,y:t.y,at:Date.now(),last:null,q:0}; f.last=[c,r]; if(!f.q){ f.q=1; const id=t.id; Promise.resolve().then(()=>z2After(id)); } } return false; },
    stopAt(t,key,c,r){ if(!t||t.type!=='pc') return false; const ms=MS(); if(!ms.z2) return false; const p=cellCenterCR(c,r); return !z2Zone(ms,t.id,p[0],p[1]); },
    /* Водещият пуска пулче където и да е → най-близката точка от пътя → най-близката спирка; пулчето застава в колоната там.
       Играч — мястото в своята колона, което е посочил, или кичурът го връща. */
    arrived(t,info){ if(IS_PLAYER||!t||t.type!=='pc') return; const ms=MS(), z=ms.z2; if(!z) return;
      if(info.by==='dm'){ const from=[t.x,t.y], pr=z2Proj(t.x,t.y), h0=z2H(z,t.id), top=z2OnTop(t.x,t.y,Z2_CW*.6), h=top?7:z2NearSt(pr.s); if(z.hang) delete z.hang[t.id]; delete t.walk; if(ms.trails) delete ms.trails[t.id];
        z.h[t.id]=h; z.s[t.id]=pr.s; if(h0!==h) z2Arr(ms,h0); z2Arr(ms,h,{id:t.id,from,s0:top?null:pr.s,near:from,spd:Z2_SPD}); }
      else { const f=z2From[t.id], org=f?[f.x,f.y]:null, tgt=f&&f.last?cellCenterCR(f.last[0],f.last[1]):[t.x,t.y]; z2Drop(ms,t,tgt,[t.x,t.y],org); }
      delete z2From[t.id]; save(true); buildTraps(); }
  },
  pend:Z2_PEND
});
