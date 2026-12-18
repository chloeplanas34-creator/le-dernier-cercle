/* ============================================================
   BANQUE DE QUESTIONS — niveau adulte
   d   : difficulté 1..5 (le cercle 1 pioche en niveau 1, le dernier cercle en niveau 5)
   t   : 'txt' = réponse à taper ; sinon QCM à 4 propositions
   img : image affichée sous la question (fonction qui renvoie un SVG)
   o   : propositions (texte simple, ou {t,i} avec i = image) ; a = index de la bonne
   ans/ok : pour 'txt', réponse affichée + variantes acceptées (accents/majuscules ignorés)
   ============================================================ */
const W=l=>({t:l,i:()=>V.weight(l)});                                 // proposition = un poids
const FL=(cap,cols,vert)=>({t:cap,cap,i:()=>V.flag(cols,vert)});       // proposition = un drapeau
const SHP=(cap,k,c)=>({t:cap,i:()=>V.single(k,c)});                    // proposition = une forme
const scaleOf=inner=>()=>V.scale(inner);

const QUESTIONS = [
 /* ---------------- NIVEAU 1 ---------------- */
 {d:1,t:'txt',q:"Quelle est la capitale de l'Australie ?",img:()=>V.emoji('🦘'),ans:"Canberra",ok:["canberra"]},
 {d:1,q:"Combien pèse une baguette de pain ?",img:scaleOf(V.on('🥖',110)),o:[W("100 g"),W("250 g"),W("500 g"),W("1 kg")],a:1},
 {d:1,t:'txt',q:"Combien de touches compte un piano classique ?",img:()=>V.emoji('🎹'),ans:"88",ok:["88"]},
 {d:1,t:'txt',q:"Quel est le symbole chimique de l'or ?",img:()=>V.element("79","?","Or"),ans:"Au",ok:["au"]},
 {d:1,q:"Combien pèse un œuf de poule moyen ?",img:scaleOf(V.on('🥚',100)),o:[W("30 g"),W("60 g"),W("100 g"),W("150 g")],a:1},
 {d:1,q:"Dans quelle ville se trouve la Sagrada Família ?",img:()=>V.emoji('⛪'),o:["Madrid","Séville","Barcelone","Valence"],a:2},
 {d:1,t:'txt',q:"Quel peintre a réalisé « La Nuit étoilée » ?",img:()=>V.night(),ans:"Vincent van Gogh",ok:["van gogh","vincent van gogh","gogh","vangogh"]},
 {d:1,q:"Quel est le plus grand organe du corps humain ?",img:()=>V.emoji('🖐️'),o:["Le foie","La peau","Les poumons","L'intestin grêle"],a:1},
 {d:1,t:'txt',q:"Combien de joueurs compte une équipe de rugby à XV sur le terrain ?",img:()=>V.emoji('🏉'),ans:"15",ok:["15","quinze"]},
 {d:1,q:"Combien pèse une pomme moyenne ?",img:scaleOf(V.on('🍎',110)),o:[W("50 g"),W("180 g"),W("400 g"),W("700 g")],a:1},

 /* ---------------- NIVEAU 2 ---------------- */
 {d:2,q:"Quel est le drapeau de l'Irlande ?",img:()=>V.emoji('☘️'),
   o:[FL("Irlande",["#169b62","#ffffff","#ff883e"],true),FL("Italie",["#009246","#ffffff","#ce2b37"],true),FL("Côte d'Ivoire",["#f77f00","#ffffff","#009e60"],true),FL("Hongrie",["#ce2939","#ffffff","#477050"],false)],a:0},
 {d:2,q:"Combien pèse une canette de soda de 33 cl pleine ?",img:scaleOf(V.CAN),o:[W("150 g"),W("350 g"),W("500 g"),W("750 g")],a:1},
 {d:2,t:'txt',q:"Quelle est la racine carrée de 1 764 ?",img:()=>V.tile("√1764"),ans:"42",ok:["42"]},
 {d:2,q:"Quel fleuve traverse la ville de Budapest ?",img:()=>V.emoji('🌉'),o:["La Vistule","Le Danube","L'Elbe","Le Rhin"],a:1},
 {d:2,t:'txt',q:"En quelle année le mur de Berlin est-il tombé ?",img:()=>V.emoji('🧱'),ans:"1989",ok:["1989"]},
 {d:2,q:"Quel gaz est le plus abondant dans l'atmosphère terrestre ?",img:()=>V.emoji('🌍'),o:["L'oxygène","L'azote","L'argon","Le dioxyde de carbone"],a:1},
 {d:2,q:"Combien pèse un ballon de football (taille 5) ?",img:scaleOf(V.on('⚽',110)),o:[W("150 g"),W("430 g"),W("800 g"),W("1,2 kg")],a:1},
 {d:2,q:"Quel est le plus haut sommet des Alpes ?",img:()=>V.emoji('🏔️'),o:["Le Cervin","Le Mont Rose","Le Mont Blanc","Le Grossglockner"],a:2},
 {d:2,t:'txt',q:"Quel est le symbole chimique du sodium ?",img:()=>V.element("11","?","Sodium"),ans:"Na",ok:["na"]},
 {d:2,q:"Combien pèse une demi-pastèque ?",img:scaleOf(V.MELON),o:[W("500 g"),W("1 kg"),W("2,5 kg"),W("5 kg")],a:2},
 {d:2,t:'txt',q:"En quelle année l'homme a-t-il marché sur la Lune pour la première fois ?",img:()=>V.emoji('🌕'),ans:"1969",ok:["1969"]},

 /* ---------------- NIVEAU 3 ---------------- */
 {d:3,q:"Il est 3 h 15. Quel angle forment les deux aiguilles ?",img:()=>V.clock(3,15),o:["0°","7,5°","15°","22,5°"],a:1},
 {d:3,q:"Quelle est la hauteur actuelle de la tour Eiffel, antenne comprise ?",img:()=>V.eiffel(),o:["250 m","330 m","410 m","480 m"],a:1},
 {d:3,t:'txt',q:"Combien d'os compte le squelette d'un adulte ?",img:()=>V.emoji('🦴'),ans:"206",ok:["206"]},
 {d:3,q:"Quel pays possède le plus de fuseaux horaires (territoires d'outre-mer inclus) ?",img:()=>V.emoji('🌍'),o:["La Russie","La France","Les États-Unis","Le Royaume-Uni"],a:1},
 {d:3,t:'txt',q:"En quelle année Napoléon Bonaparte est-il sacré empereur ?",img:()=>V.emoji('👑'),ans:"1804",ok:["1804"]},
 {d:3,q:"Combien de temps met la lumière du Soleil pour atteindre la Terre ?",img:()=>V.emojis(['☀️','🌍']),o:["8 secondes","8 minutes","80 minutes","8 heures"],a:1},
 {d:3,q:"Combien pèse un litre d'huile d'olive ?",img:scaleOf(V.BOTTLE),o:[W("500 g"),W("920 g"),W("1,3 kg"),W("2 kg")],a:1},
 {d:3,t:'txt',q:"Quel est le plus petit nombre premier à trois chiffres ?",img:()=>V.tile("2 · 3 · 5 · 7 …"),ans:"101",ok:["101"]},
 {d:3,q:"Combien de fois le cœur humain bat-il environ en une journée ?",img:()=>V.emoji('❤️'),o:["10 000","50 000","100 000","1 million"],a:2},
 {d:3,t:'txt',q:"Quelle est la formule chimique du sel de table ?",img:()=>V.emoji('🧂'),ans:"NaCl",ok:["nacl","chlorure de sodium"]},
 {d:3,t:'txt',q:"Quelle ville était la capitale du Brésil avant Brasilia ?",img:()=>V.emoji('🌴'),ans:"Rio de Janeiro",ok:["rio de janeiro","rio"]},

 /* ---------------- NIVEAU 4 ---------------- */
 {d:4,q:"Quel nombre complète la suite : 2, 3, 5, 9, 17, … ?",img:()=>V.seq([2,3,5,9,17,'?']),o:["31","33","34","29"],a:1},
 {d:4,q:"Il est 9 h 20. Quel angle forment les deux aiguilles ?",img:()=>V.clock(9,20),o:["150°","160°","170°","180°"],a:1},
 {d:4,q:"Quel est le drapeau du Mali ?",img:()=>V.emoji('🌍'),
   o:[FL("Mali",["#14b53a","#fcd116","#ce1126"],true),FL("Guinée",["#ce1126","#fcd116","#009460"],true),FL("Bolivie",["#d52b1e","#f9e300","#007934"],false),FL("Lituanie",["#fdb913","#006a44","#c1272d"],false)],a:0},
 {d:4,t:'txt',q:"Quel peintre a réalisé « Les Ménines » en 1656 ?",img:()=>V.emoji('🖼️'),ans:"Diego Vélasquez",ok:["velazquez","velasquez","diego velazquez","diego velasquez"]},
 {d:4,q:"Combien pèse un cerveau humain adulte ?",img:scaleOf(V.on('🧠',110)),o:[W("500 g"),W("900 g"),W("1,4 kg"),W("2,5 kg")],a:2},
 {d:4,q:"Quelle forme complète la grille ?",img:()=>V.matrix(),
   o:[SHP("Carré bleu",'square',V.COL[1]),SHP("Carré rouge",'square',V.COL[0]),SHP("Rond rouge",'circle',V.COL[0]),SHP("Carré vert",'square',V.COL[2])],a:1},
 {d:4,t:'txt',q:"Combien y a-t-il de secondes dans une journée ?",img:()=>V.emoji('⏳'),ans:"86 400",ok:["86400"]},
 {d:4,t:'txt',q:"Quel est le plus grand lac d'eau douce du monde par sa superficie ?",img:()=>V.emoji('🏞️'),ans:"Le lac Supérieur",ok:["superieur","lac superieur","lake superior","superior"]},
 {d:4,t:'txt',q:"Combien de pays indépendants compte l'Amérique du Sud ?",img:()=>V.emoji('🌎'),ans:"12",ok:["12","douze"]},
 {d:4,q:"Quel nombre complète la suite : 1, 2, 6, 24, 120, … ?",img:()=>V.seq([1,2,6,24,120,'?']),o:["600","720","480","240"],a:1},
 {d:4,t:'txt',q:"Combien d'anagrammes (même sans sens) peut-on former avec les lettres du mot ROUE ?",img:()=>V.tile("R O U E"),ans:"24",ok:["24"]},

 /* ---------------- NIVEAU 5 ---------------- */
 {d:5,q:"Quel nombre complète la suite : 1, 11, 21, 1211, 111221, … ?",img:()=>V.seq([1,11,21,1211,111221,'?']),o:["311221","312211","13112221","123321"],a:1},
 {d:5,q:"Quel mathématicien a démontré le « dernier théorème de Fermat » ?",img:()=>V.tile("xⁿ + yⁿ = zⁿ"),o:["Andrew Wiles","Grigori Perelman","Terence Tao","Pierre Deligne"],a:0},
 {d:5,t:'txt',q:"Quel est le numéro atomique du fer ?",img:()=>V.element("?","Fe","Fer"),ans:"26",ok:["26"]},
 {d:5,q:"En 24 heures, combien de fois les aiguilles d'une horloge se superposent-elles ?",img:()=>V.clock(12,0),o:["11","12","22","24"],a:2},
 {d:5,q:"Combien de diagonales possède un octogone ?",img:()=>V.octagon(),o:["16","20","24","28"],a:1},
 {d:5,q:"Quel est le chiffre des unités de 7 puissance 2024 ?",img:()=>V.tile("7²⁰²⁴"),o:["1","3","7","9"],a:0},
 {d:5,q:"Combien y a-t-il de nombres premiers inférieurs à 50 ?",img:()=>V.tile("2 · 3 · 5 · 7 · 11 …"),o:["13","14","15","16"],a:2},
 {d:5,t:'txt',q:"Par combien de zéros se termine le nombre 20 ! (factorielle de 20) ?",img:()=>V.tile("20 !"),ans:"4",ok:["4","quatre"]},
 {d:5,t:'txt',q:"Quelle est la valeur de la constante e (base du logarithme népérien) arrondie au centième ?",img:()=>V.tile("e"),ans:"2,72",ok:["2,72","2.72","2,718","2.718","2,71828"]},
];
