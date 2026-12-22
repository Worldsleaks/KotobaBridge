'use strict';
const seed=require('./lexicon.cjs');
// Original short Spanish glosses. Explicit conjugation classes, not inferred
// from final kana; kana aliases added only for the authored verb/adjective pair.
const nouns=[
 ['asa','朝','あさ','mañana (parte del día)'],['hiru','昼','ひる','mediodía'],
 ['yoru','夜','よる','noche'],['kyou','今日','きょう','hoy'],
 ['kinou','昨日','きのう','ayer'],['ashita','明日','あした','mañana (día siguiente)'],
 ['ima','今','いま','ahora'],['mai-nichi','毎日','まいにち','todos los días'],
 ['gakkou','学校','がっこう','escuela'],['daigaku','大学','だいがく','universidad'],
 ['sensei','先生','せんせい','profesor; docente'],['tomodachi','友達','ともだち','amigo'],
 ['kazoku','家族','かぞく','familia'],['kodomo','子供','こども','niño; menor'],
 ['ie','家','いえ','casa'],['heya','部屋','へや','habitación'],
 ['eki','駅','えき','estación'],['densha','電車','でんしゃ','tren'],
 ['kuruma','車','くるま','coche'],['basu','バス','バス','autobús'],
 ['michi','道','みち','camino; calle'],['kouen','公園','こうえん','parque'],
 ['mise','店','みせ','tienda'],['hon','本','ほん','libro'],
 ['honya','本屋','ほんや','librería'],['gohan','ご飯','ごはん','arroz cocido; comida'],
 ['pan','パン','パン','pan'],['ocha','お茶','おちゃ','té'],
 ['koohii','コーヒー','コーヒー','café'],['gyuunyuu','牛乳','ぎゅうにゅう','leche'],
 ['sakana','魚','さかな','pez; pescado'],['niku','肉','にく','carne'],
 ['yasai','野菜','やさい','verduras'],['kudamono','果物','くだもの','fruta'],
 ['ringo','りんご','りんご','manzana'],['tamago','卵','たまご','huevo'],
 ['okane','お金','おかね','dinero'],['en','円','えん','yen; círculo (según contexto)'],
 ['jikan','時間','じかん','tiempo; horas'],['shigoto','仕事','しごと','trabajo'],
 ['benkyou','勉強','べんきょう','estudio'],['nihon','日本','にほん','Japón'],['nihon','日本','にっぽん','Japón'],
 ['eigo','英語','えいご','lengua inglesa'],['tegami','手紙','てがみ','carta'],
 ['tenki','天気','てんき','tiempo atmosférico'],['ame','雨','あめ','lluvia'],
 ['yuki','雪','ゆき','nieve'],['kaze-wind','風','かぜ','viento'],
 ['yama','山','やま','montaña'],['kawa','川','かわ','río'],
 ['umi','海','うみ','mar'],['hana-flower','花','はな','flor'],
 ['hana-nose','鼻','はな','nariz'],['ne','根','ね','raíz'],
 ['mado','窓','まど','ventana'],['isu','椅子','いす','silla'],
 ['tsukue','机','つくえ','escritorio'],['kagi','鍵','かぎ','llave'],
 ['kutsu','靴','くつ','zapatos'],['kaban','鞄','かばん','bolso; mochila'],
 ['kasa','傘','かさ','paraguas'],['toire','トイレ','トイレ','aseo'],
 ['kissaten','喫茶店','きっさてん','cafetería'],['ryouri','料理','りょうり','cocina; plato'],
 ['yasumi','休み','やすみ','descanso; día libre'],['shuumatsu','週末','しゅうまつ','fin de semana']
];
const verbs=[
 ['taberu','食べる','たべる','ichidan','comer'],
 ['nomu','飲む','のむ','godan','beber'],
 ['iku','行く','いく','iku','ir'],
 ['kuru','来る','くる','kuru','venir'],
 ['suru','する','する','suru','hacer'],
 ['benkyou-suru','勉強する','べんきょうする','suru','estudiar'],
 ['miru','見る','みる','ichidan','ver; mirar'],
 ['kiku','聞く','きく','godan','escuchar; preguntar'],
 ['hanasu','話す','はなす','godan','hablar'],
 ['yomu','読む','よむ','godan','leer'],
 ['kaku','書く','かく','godan','escribir'],
 ['kau','買う','かう','godan','comprar'],
 ['matsu','待つ','まつ','godan','esperar'],
 ['kaeru-return','帰る','かえる','godan','regresar'],
 ['kaeru-change','変える','かえる','ichidan','cambiar algo'],
 ['kiru-cut','切る','きる','godan','cortar'],
 ['kiru-wear','着る','きる','ichidan','vestirse; ponerse ropa'],
 ['neru','寝る','ねる','ichidan','dormir; acostarse'],
 ['okiru','起きる','おきる','ichidan','levantarse; despertarse'],
 ['asobu','遊ぶ','あそぶ','godan','jugar; divertirse'],
 ['oyogu','泳ぐ','およぐ','godan','nadar'],
 ['shinu','死ぬ','しぬ','godan','morir'],
 ['tsukuru','作る','つくる','godan','crear; preparar'],
 ['hataraku','働く','はたらく','godan','trabajar'],
 ['yasumu','休む','やすむ','godan','descansar; ausentarse'],
 ['aruku','歩く','あるく','godan','caminar'],
 ['hashiru','走る','はしる','godan','correr'],
 ['noru','乗る','のる','godan','subir a; montar'],
 ['oriru','降りる','おりる','ichidan','bajarse; descender'],
 ['akeru','開ける','あける','ichidan','abrir algo'],
 ['shimeru-close','閉める','しめる','ichidan','cerrar algo'],
 ['au','会う','あう','godan','encontrarse con alguien'],
 ['toru-take','取る','とる','godan','tomar; coger'],
 ['toru-photo','撮る','とる','godan','fotografiar; grabar'],
 ['wakaru','分かる','わかる','godan','entender'],
 ['iru-exist','いる','いる','ichidan','estar; existir (ser animado)'],
 ['iru-need','要る','いる','godan','necesitar'],
 ['aru','ある','ある','aru','haber; existir (objeto o entidad inanimada)'],
 ['deru','出る','でる','ichidan','salir; aparecer'],
 ['hairu','入る','はいる','godan','entrar'],
 ['oshieru','教える','おしえる','ichidan','enseñar; informar'],
 ['shiru','知る','しる','godan','conocer; enterarse'],
 ['wasureru','忘れる','わすれる','ichidan','olvidar'],
 ['omou','思う','おもう','godan','pensar; opinar']
];
const adjectives=[
 ['ii','いい','いい','ii','bueno'],
 ['ii','良い','よい','ii','bueno'],
 ['yasui','安い','やすい','i-adjective','barato'],
 ['atsui-hot','暑い','あつい','i-adjective','caluroso (clima)'],
 ['atsui-touch','熱い','あつい','i-adjective','caliente al tacto'],
 ['samui','寒い','さむい','i-adjective','frío ambiental'],
 ['tsumetai','冷たい','つめたい','i-adjective','frío al tacto'],
 ['muzukashii','難しい','むずかしい','i-adjective','difícil'],
 ['yasashii-kind','優しい','やさしい','i-adjective','amable'],
 ['yasashii-easy','易しい','やさしい','i-adjective','fácil'],
 ['tanoshii','楽しい','たのしい','i-adjective','divertido; agradable'],
 ['isogashii','忙しい','いそがしい','i-adjective','ocupado'],
 ['furui','古い','ふるい','i-adjective','antiguo; viejo (cosas)'],
 ['nagai','長い','ながい','i-adjective','largo'],
 ['mijikai','短い','みじかい','i-adjective','corto'],
 ['hayai-early','早い','はやい','i-adjective','temprano'],
 ['hayai-fast','速い','はやい','i-adjective','rápido'],
 ['osoi','遅い','おそい','i-adjective','tardío; lento'],
 ['akarui','明るい','あかるい','i-adjective','luminoso; alegre'],
 ['kurai','暗い','くらい','i-adjective','oscuro'],
 ['suki','好き','すき','none','que gusta'],
 ['kirei','きれい','きれい','none','bonito; limpio'],
 ['shizuka','静か','しずか','none','tranquilo'],
 ['genki','元気','げんき','none','animado; con energía'],
 ['benri','便利','べんり','none','práctico; conveniente']
];
const entries=[];
function add({id,form,reading,pos,glossEs,cls='none'},alias=false){
 entries.push({id,lemma:form,form,reading,pos,glossEs,cls});
 if(alias&&form!==reading) entries.push({id,lemma:form,form:reading,reading,pos,glossEs,cls});
}
const originalForms=new Set(seed.entries.map(e=>e.id+'\0'+e.form));
for(const e of seed.entries){
 // V1's display string is frozen. Rich candidates carry ONE reading each.
 if(e.id==='kb.lex.nani'){
   for(const reading of ['なに','なん'])add({...e,reading},true);
   continue;
 }
 add({...e,cls:e.pos==='i-adjective'?'i-adjective':'none'},e.pos==='i-adjective'&&!originalForms.has(e.id+'\0'+e.reading));
}
for(const [id,form,reading,glossEs] of nouns)add({id:'kb.lex.'+id,form,reading,pos:'noun',glossEs});
for(const [id,form,reading,cls,glossEs] of verbs)add({id:'kb.lex.'+id,form,reading,pos:'verb',glossEs,cls},true);
for(const [id,form,reading,cls,glossEs] of adjectives)add({id:'kb.lex.'+id,form,reading,pos:cls==='none'?'na-adjective':'i-adjective',glossEs,cls},true);
// Fixed everyday formulae. Their component-like submatches remain visible,
// but must not generate unsolicited grammatical practice for the interior.
const formulae=[
 ['sumimasen','すみません','すみません','disculpe; perdón; en ocasiones agradecimiento cortés'],
 ['arigatou-gozaimasu','ありがとうございます','ありがとうございます','muchas gracias (registro cortés)'],
 ['ohayou-gozaimasu','おはようございます','おはようございます','buenos días (registro cortés)'],
 ['douzo','どうぞ','どうぞ','adelante; aquí tiene; por favor, según la situación'],
 ['hai','はい','はい','sí; señal de atención o recepción de lo dicho'],
 ['iie','いいえ','いいえ','no; respuesta negativa o rechazo de lo dicho'],
 ['kudasai','ください','ください','por favor; pide un objeto o, tras forma て, una acción'],
 ['onegaishimasu','お願いします','おねがいします','por favor; petición cortés'],
 ['ittekimasu','いってきます','いってきます','me voy y vuelvo (despedida al salir de casa)'],
 ['tadaima','ただいま','ただいま','ya estoy en casa (saludo al regresar)']
];
for(const [id,form,reading,glossEs] of formulae)add({id:'kb.lex.'+id,form,reading,pos:'expression',glossEs},true);
for(const [id,form,reading,glossEs] of [
 ['toshokan','図書館','としょかん','biblioteca'],
 ['ongaku','音楽','おんがく','música']
])add({id:'kb.lex.'+id,form,reading,pos:'noun',glossEs},true);
// Selected beginner-script aliases, appended rather than altering earlier rows.
for(const id of ['eki','gakkou','ocha','ima','hon','gohan']){
 const e=entries.find(x=>x.id==='kb.lex.'+id&&x.pos==='noun');
 if(e&&e.form!==e.reading&&!entries.some(x=>x.id===e.id&&x.form===e.reading))
   entries.push({...e,form:e.reading});
}
module.exports={version:'authored-4',entries:Object.freeze(entries.map(Object.freeze)),
 formulaIds:Object.freeze(formulae.map(([id])=>'kb.lex.'+id))};
