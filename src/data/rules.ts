import type { BiosecurityCheckItem, HusbandryRule, QuizQuestion } from '../types';

export const HUSBANDRY_RULES: HusbandryRule[] = [
  {
    id: 'rule-1',
    number: '01',
    title: 'Tsafta da Kare Gona (Biosecurity)',
    subtitle: 'Rigakafi ya fi magani sauƙi da araha',
    explanation:
      'Mafi yawan cututtukan dabbobi suna shigowa gona ne ta hanyar ƙazantar ƙafafu, motoci, ruwa mara tsafta ko sababbin dabbobi. Tsafta ita ce katangar farko.',
    steps: [
      'A sanya kwano mai ruwan maganin tsafta (footbath) a ƙofar shiga gidan kaji ko dabbobi.',
      'A hana baƙi shiga cikin turke ko keji ba tare da izini ko takalmin gona ba.',
      'A wanke kwanukan abinci da ruwa kullum kafin zuba sabo.',
    ],
    mistakeToAvoid: 'Shiga gidan kaji da takalmin kasuwa ko na gonar maƙwabta kai tsaye.',
  },
  {
    id: 'rule-2',
    number: '02',
    title: 'Gida Mai Inganci da Iska',
    subtitle: 'Ƙasa busasshiya, rufi mai inuwa da iska mai zagayawa',
    explanation:
      'Dabbobin da suke rayuwa a cikin zafi, danshi ko cunkuso suna yawan kamuwa da ciwon huhu, coccidiosis da ƙafafu.',
    steps: [
      'A gina gida daga Gabas zuwa Yamma don rage zafin rana kai tsaye.',
      'A ba kowace dabba filin da ya dace da girmanta (kada a cunkusa su).',
      'A gyara rufi kafin damina domin ruwa kada ya ɗiga cikin turke.',
    ],
    mistakeToAvoid: 'Rufe dukkan tagogi saboda tsoron sanyi — rashin iska yana tarar da wari mai guba (ammonia).',
  },
  {
    id: 'rule-3',
    number: '03',
    title: 'Abinci Mai Gina Jiki da Ruwa Mai Tsafta',
    subtitle: 'Ruwa shine sinadari mafi mahimmanci a kiwo',
    explanation:
      'Dabba za ta iya jure rashin abinci na ɗan lokaci, amma ƙarancin ruwa yana rage madara, ƙwai da nauyi nan take.',
    steps: [
      'A bai wa dabbobi ruwa mai sanyi da tsafta a kowane lokaci.',
      'A haɗa abinci mai ma’auni (kuzari, gina jiki, zare, calcium da gishiri).',
      'A sanya abincin dabbobi a kan teburi ko kwano sama da ƙasa.',
    ],
    mistakeToAvoid: 'Canza wa dabbobi abinci farat ɗaya; a rika haɗa sabo da tsoho cikin kwana 5–7.',
  },
  {
    id: 'rule-4',
    number: '04',
    title: 'Alluran Riga-Kafi a Lokacinsu',
    subtitle: 'Kariya daga cututtukan da ba su da magani',
    explanation:
      'Cututtuka irin su Newcastle, Gumboro, PPR da Anthrax ba su da magani idan suka kama dabba; amma allurar riga-kafi tana kare su sosai.',
    steps: [
      'A bi jadawalin allura na kowace dabba ba tare da jinkiri ba.',
      'A ajiye alluran a cikin sanyi (cold chain) kafin amfani.',
      'A yi amfani da ruwa mara chlorine yayin ba da allurar ruwan sha.',
    ],
    mistakeToAvoid: 'Yin allura ga dabbar da ta riga ta kamu da zazzaɓi ko matsananciyar gajiya.',
  },
  {
    id: 'rule-5',
    number: '05',
    title: 'Ware Sababbi da Marasa Lafiya',
    subtitle: 'Tsaron sauran garke (Quarantine)',
    explanation:
      'Dabba ɗaya mai cuta tana iya lalata garke guda cikin mako ɗaya idan ba a ware ta da wuri ba.',
    steps: [
      'Kowace sabuwar dabba da aka saya a ware ta na mako 2–3 kafin a haɗa ta da na gida.',
      'Da zaran dabba ta nuna kasala, gudawa ko tari, a cire ta daga sauran.',
      'A kula da marasa lafiya daga ƙarshe bayan an gama kula da masu lafiya.',
    ],
    mistakeToAvoid: 'Haɗa dabbar da ta dawo daga kasuwa kai tsaye da sauran dabbobin gida.',
  },
  {
    id: 'rule-6',
    number: '06',
    title: 'Kula da Jadawali da Lissafi',
    subtitle: 'Kiwo sana’a ce, ba sha’awa kawai ba',
    explanation:
      'Rubuta abin da aka saya, abin da aka sayar, alluran da aka yi da haihuwa yana taimaka wa manomi ya san inda riba da asara suke.',
    steps: [
      'A yi littafin rubutu na gona: ranar saye, adadin dabbobi da kuɗin abinci.',
      'A rubuta kowace allura, magani da ranar da za a yi na gaba.',
      'A rubuta ranar haɗuwa don sanin lokacin haihuwa da shirin kulawa.',
    ],
    mistakeToAvoid: 'Kashe kuɗin gona ba tare da lissafi ko tantance ko riba ake yi ba.',
  },
  {
    id: 'rule-7',
    number: '07',
    title: 'Sarrafa Shara da Taki',
    subtitle: 'Tsabta da ƙarin kuɗin shiga',
    explanation:
      'Takin kaji, shanu, akuya da fitsarin zomo yana da daraja sosai a noma. Sarrafa shi da kyau yana hana cututtuka kuma yana kawo kuɗi.',
    steps: [
      'A fitar da kashi nesa da gidan dabbobi kuma a rufe shi don ya ruɓe ya zama taki (compost).',
      'A binne gawar dabbar da ta mutu da zurfi (ba a cikin rami na ruwa ba).',
      'A sayar da taki ga manoman gona ko a yi amfani da shi a lambun gida.',
    ],
    mistakeToAvoid: 'Zubar da datti da gawa kusa da rijiya ko rafin da dabbobi ke shan ruwa.',
  },
];

export const BIOSECURITY_CHECKLIST: BiosecurityCheckItem[] = [
  { id: 'bio-1', category: 'Tsafta', label: 'Akwai kwano mai maganin tsafta (footbath) a ƙofar shiga gidan dabbobi.' },
  { id: 'bio-2', category: 'Tsafta', label: 'Ana wanke kwanukan ruwa da sabulu kullum.' },
  { id: 'bio-3', category: 'Tsafta', label: 'Ana cire kashi da burji mai jika ba tare da ɓata lokaci ba.' },
  { id: 'bio-4', category: 'Gida', label: 'Rufin gida baya ɗiga ruwa kuma yana da iska mai zagayawa.' },
  { id: 'bio-5', category: 'Gida', label: 'Abincin dabbobi yana kan teburi ko kwano sama da ƙasa.' },
  { id: 'bio-6', category: 'Abinci', label: 'Dabbobi suna da ruwa mai tsafta a kowane lokaci.' },
  { id: 'bio-7', category: 'Abinci', label: 'Ana ajiye abincin dabbobi a busasshen wuri inda ɓeraye ba za su ci ba.' },
  { id: 'bio-8', category: 'Allura', label: 'Ina da jadawalin allura da ranar yin maganin tsutsotsi.' },
  { id: 'bio-9', category: 'Allura', label: 'Ana yi wa awaki da tumaki allurar PPR duk shekara.' },
  { id: 'bio-10', category: 'Tsaro', label: 'Ina ware sababbin dabbobi mako 2 kafin haɗa su da sauran.' },
  { id: 'bio-11', category: 'Tsaro', label: 'Ina da keɓantaccen wuri don ajiye dabba mara lafiya.' },
  { id: 'bio-12', category: 'Lissafi', label: 'Ina rubuta kuɗin abinci, magani da sayarwa a littafin gona.' },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    question: 'Wacce cuta ce ta fi zama haɗari ga akuya da tumaki wadda ake kare ta da allura sau ɗaya a shekara?',
    options: ['Ciwon Boro (FMD)', 'Murin Akuya da Tumaki (PPR)', 'Ruɓewar ƙafafu', 'Ciwon kunne'],
    correctIndex: 1,
    explanation: 'PPR (Murin Akuya da Tumaki) ita ce cutar da ta fi kisa, kuma allura ɗaya a shekara tana ba da kariya mai ƙarfi.',
  },
  {
    id: 'q2',
    question: 'Idan dabba ta mutu fuju’a kuma baƙin jini yana fita daga hanci da bakinta, me ya kamata a yi?',
    options: [
      'A yanka a raba naman ga jama’a',
      'A buɗe cikinta don ganin cutar',
      'Kada a taɓa ko buɗe ta; a killace wurin kuma a binne ta da zurfi (2m)',
      'A jefa ta cikin rafi',
    ],
    correctIndex: 2,
    explanation: 'Wannan alamar Anthrax (Sammu) ce wadda take kama mutane. Kada a buɗe gawar ko a ci naman.',
  },
  {
    id: 'q3',
    question: 'Me yake haifar da ciwon kashin jini (Coccidiosis) a cikin kaji?',
    options: [
      'Ruwa mai sanyi sosai',
      'Danshi da jika a burjin ƙasan keji',
      'Hashen rana da safe',
      'Yawan cin masara',
    ],
    correctIndex: 1,
    explanation: 'Ƙwayar cutar Coccidiosis tana girma da sauri a cikin burjin ƙasa mai jika ko datti.',
  },
  {
    id: 'q4',
    question: 'Cikin akuya da tunkiya yana ɗaukar kimanin tsawon wane lokaci?',
    options: ['Wata 2', 'Wata 5 (kwana 145–152)', 'Wata 9', 'Wata 12'],
    correctIndex: 1,
    explanation: 'Cikin akuya da tunkiya kimanin kwana 145–152 (wata 5) ne, sannan na saniya wata 9, na zomo kuma wata 1.',
  },
  {
    id: 'q5',
    question: 'Me ya kamata a fara yi kafin a fita da tumaki da shanu kiwo da safe lokacin damina?',
    options: [
      'A ba su busasshiyar ciyawa (hay)',
      'A hana su ruwa na kwana 2',
      'A ba su ɗanyen ganye mai raɓa',
      'A yi musu wanka da ruwan zafi',
    ],
    correctIndex: 0,
    explanation: 'Busasshiyar ciyawa kafin fita kiwo tana hana kumburin ciki (bloat) wanda ɗanyen ciyawa mai raɓa ke haifarwa.',
  },
  {
    id: 'q6',
    question: 'Me ya sa ba a so a haɗa talo-talo da kaji a wuri guda?',
    options: [
      'Kaji za su cinye talo-talo',
      'Talo-talo yana tsoron kaji',
      'Kaji na iya yaɗa cutar blackhead ga talo-talo',
      'Suna yin ƙwai iri ɗaya',
    ],
    correctIndex: 2,
    explanation: 'Kaji suna iya ɗaukar ƙwayar cutar blackhead ba tare da sun mutu ba, amma tana kashe talo-talo da sauri.',
  },
  {
    id: 'q7',
    question: 'Tsawon wane lokaci ya kamata a ware sabuwar dabbar da aka saya kafin a haɗa ta da na garke?',
    options: ['Awa 2 kawai', 'Kwana 1', 'Mako 2–3', 'Wata 6'],
    correctIndex: 2,
    explanation: 'Ware sababbin dabbobi mako 2–3 (quarantine) yana ba da damar gano ɓoyayyun cututtuka kafin su yaɗu.',
  },
  {
    id: 'q8',
    question: 'Menene mafi kyawun hanya don kula da kifi idan suka fara yawo a saman ruwa (hanging)?',
    options: [
      'A ƙara musu abinci da yawa',
      'A dakatar da abinci na kwana 1 a canza ruwa mai tsafta',
      'A rufe tafkin da baƙar leda',
      'A zuba sukari a ruwa',
    ],
    correctIndex: 1,
    explanation: 'Yawo a saman ruwa alamar gurbatar ruwa ko ƙarancin oxygen ce; canza ruwan shine mafitar farko.',
  },
];
