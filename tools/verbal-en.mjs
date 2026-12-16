const P = (s) => s.split(',').map((x) => x.split(':').map((y) => y.trim()));
export const REL = {
  syn: { n: 'Synonyms (similar meaning)', p: P('big:large,happy:joyful,fast:rapid,brave:courageous,smart:intelligent,begin:commence,end:conclude,tired:exhausted,angry:furious,quiet:silent,huge:enormous,small:tiny,rich:wealthy,hard:difficult,strange:odd,help:assist,buy:purchase,choose:select,shout:yell,error:mistake') },
  ant: { n: 'Antonyms (opposite meaning)', p: P('ancient:modern,generous:stingy,brave:cowardly,victory:defeat,expand:contract,accept:reject,wise:foolish,arrive:depart,strong:weak,optimistic:pessimistic,increase:decrease,success:failure,love:hate,truth:lie,public:private,entrance:exit,bright:dim,fast:slow') },
  tool: { n: 'Tool and its function', p: P('pen:writing,knife:cutting,key:unlocking,broom:sweeping,needle:sewing,scale:weighing,hammer:pounding,saw:sawing,shovel:digging,brush:painting,ruler:measuring,telescope:observing,umbrella:shielding,oven:baking') },
  part: { n: 'Part and whole', p: P('wheel:car,page:book,room:house,leaf:tree,finger:hand,letter:word,petal:flower,branch:tree,lens:camera,screen:computer,sleeve:shirt,key:keyboard,wing:bird,chapter:book') },
  work: { n: 'Worker and workplace', p: P('doctor:hospital,teacher:school,judge:court,farmer:farm,baker:bakery,actor:stage,scientist:laboratory,sailor:ship,librarian:library,chef:kitchen,pilot:cockpit,player:stadium') },
  cause: { n: 'Cause and effect', p: P('study:success,negligence:failure,exercise:fitness,fire:smoke,rain:flood,practice:mastery,carelessness:accident,sunlight:warmth,virus:illness,effort:reward,lying:distrust,saving:wealth,drought:famine') },
  group: { n: 'Individual and group', p: P('bird:flock,ship:fleet,soldier:army,player:team,tree:forest,star:galaxy,book:library,wolf:pack,cow:herd,fish:school,bee:swarm,singer:choir') },
  kind: { n: 'Type and category', p: P('lion:animal,rose:flower,apple:fruit,iron:metal,car:vehicle,chair:furniture,falcon:bird,gold:metal,sword:weapon,riyal:currency,cup:container,oak:tree') },
  young: { n: 'Animal and its young', p: P('lion:cub,cow:calf,sheep:lamb,horse:foal,hen:chick,dog:puppy,cat:kitten,goat:kid,deer:fawn') },
  place: { n: 'Thing and where it is found', p: P('airplane:airport,ship:port,train:station,book:library,car:garage,money:bank,medicine:pharmacy,bread:bakery,painting:gallery,film:cinema') },
};
const C = (s) => s.split(',').map((x) => x.trim());
export const ODD = [
  ['fruits', 'food', C('apple,banana,orange,grape,pomegranate,fig,apricot,peach,pear,strawberry,watermelon,date')],
  ['vegetables', 'food', C('carrot,onion,cucumber,zucchini,potato,radish,lettuce,eggplant,cabbage,pepper,spinach')],
  ['birds', 'animal', C('falcon,eagle,dove,sparrow,owl,duck,parrot,crow,peacock,ostrich,hoopoe')],
  ['wild animals', 'animal', C('lion,tiger,wolf,elephant,giraffe,fox,bear,gazelle,monkey,cheetah')],
  ['stationery', 'tools', C('pen,eraser,ruler,notebook,sharpener,chalk,ink,paper,pencil')],
  ['Saudi cities', 'place', C('Riyadh,Jeddah,Makkah,Madinah,Dammam,Abha,Tabuk,Hail,Taif,Buraidah,Jazan,Najran')],
  ['Arab countries', 'place', C('Egypt,Jordan,Oman,Qatar,Kuwait,Morocco,Tunisia,Lebanon,Yemen,Iraq,Syria,Libya')],
  ['body parts', 'body', C('hand,foot,eye,ear,nose,shoulder,knee,head,back,mouth,neck')],
  ['colours', 'misc', C('red,blue,green,yellow,white,black,purple,orange,grey,brown')],
  ['professions', 'people', C('doctor,engineer,teacher,lawyer,carpenter,pilot,baker,nurse,pharmacist,accountant,blacksmith')],
  ['means of transport', 'things', C('car,train,aeroplane,ship,bicycle,bus,metro,truck,boat')],
  ['furniture', 'things', C('chair,table,bed,wardrobe,sofa,desk,bookcase,shelf')],
  ['planets', 'sky', C('Mercury,Venus,Earth,Mars,Jupiter,Saturn,Uranus,Neptune')],
  ['kitchen utensils', 'tools', C('spoon,fork,knife,plate,pot,jug,cup,pan,sieve')],
  ['drinks', 'food', C('water,juice,tea,coffee,milk,yoghurt drink,cocoa')],
  ['metals', 'metal', C('iron,gold,silver,copper,aluminium,lead,zinc,tin')],
  ['school subjects', 'misc', C('physics,chemistry,biology,mathematics,geography,history,grammar,literature')],
  ['emotions', 'misc', C('joy,sadness,anger,fear,love,anxiety,hope,surprise')],
  ['seasons', 'time', C('summer,winter,spring,autumn')],
  ['electrical appliances', 'things', C('phone,computer,television,air conditioner,refrigerator,washing machine,fan,kettle')],
  ['days of the week', 'time', C('Saturday,Sunday,Monday,Tuesday,Wednesday,Thursday,Friday')],
];
export const COMP = [
  ['He who seeks ______ will find; he who sows will reap.', ['diligently', 'carelessly', 'lazily', 'rarely'], 0, 'Seeking is rewarded when done diligently.'],
  ['The teacher explained the lesson so ______ that every student understood it.', ['clearly', 'vaguely', 'hastily', 'rudely'], 0, 'Universal understanding follows a clear explanation.'],
  ['Because the road was ______ with snow, the buses stopped running.', ['covered', 'free', 'clear', 'lined'], 0, 'Buses stop when the road is covered with snow.'],
  ['She was so ______ that she refused to admit her mistake.', ['stubborn', 'humble', 'flexible', 'honest'], 0, 'Refusing to admit a mistake shows stubbornness.'],
  ['Despite his wealth, he lived a ______ life, avoiding luxury.', ['modest', 'lavish', 'wasteful', 'careless'], 0, '"Despite wealth … avoiding luxury" requires modest.'],
  ['The scientist spent years of ______ research before announcing the discovery.', ['painstaking', 'careless', 'brief', 'casual'], 0, 'Years of work suggests painstaking effort.'],
  ['The company had to ______ production because of the shortage of raw materials.', ['reduce', 'expand', 'celebrate', 'ignore'], 0, 'A shortage forces reduction.'],
  ['His ______ speech moved the audience to tears.', ['touching', 'boring', 'confusing', 'rude'], 0, 'Moving an audience to tears requires a touching speech.'],
  ['Although the task seemed ______, the team completed it in one day.', ['impossible', 'simple', 'pleasant', 'short'], 0, '"Although … completed in a day" signals contrast with impossible.'],
  ['The judge was known for his ______; he never favoured either side.', ['impartiality', 'bias', 'anger', 'haste'], 0, 'Never favouring a side is impartiality.'],
  ['A balanced diet is ______ to good health.', ['essential', 'harmful', 'irrelevant', 'opposed'], 0, 'A balanced diet is essential to health.'],
  ['The rapid ______ of technology has changed how we communicate.', ['advance', 'collapse', 'delay', 'silence'], 0, 'Technology advances rapidly.'],
  ['He was ______ for his bravery and received a medal.', ['honoured', 'punished', 'ignored', 'blamed'], 0, 'A medal is an honour.'],
  ['The desert is ______; few plants survive there.', ['arid', 'humid', 'fertile', 'lush'], 0, 'Few plants survive in arid land.'],
  ['The more you practise, the ______ you become.', ['better', 'worse', 'slower', 'sadder'], 0, 'Practice improves skill.'],
  ['Honesty is the best policy, ______ it may sometimes be hard.', ['although', 'because', 'so', 'unless'], 0, 'A concession is introduced by although.'],
  ['The ______ rain flooded the streets within an hour.', ['torrential', 'light', 'gentle', 'occasional'], 0, 'Flooding in an hour requires torrential rain.'],
  ['Her ______ for the project inspired the whole team.', ['enthusiasm', 'doubt', 'boredom', 'fear'], 0, 'Inspiration comes from enthusiasm.'],
  ['The manager asked the staff to ______ the deadline, as the client was waiting.', ['meet', 'forget', 'extend', 'avoid'], 0, 'Staff are asked to meet a deadline.'],
  ['Scarce water ______ the farmers to adopt modern irrigation.', ['forced', 'prevented', 'bored', 'delayed'], 0, 'Scarcity forces adoption of better methods.'],
  ['He apologised ______ for being late.', ['sincerely', 'rarely', 'proudly', 'loudly'], 0, 'One apologises sincerely.'],
  ['Reading ______ vocabulary and sharpens the mind.', ['enriches', 'reduces', 'hides', 'stops'], 0, 'Reading enriches vocabulary.'],
  ['The ______ of the new law was met with strong protests.', ['announcement', 'cancellation', 'praise', 'absence'], 0, 'Protests follow an announcement.'],
  ['The athlete\'s ______ training paid off when she won the gold medal.', ['rigorous', 'lazy', 'careless', 'brief'], 0, 'Winning gold results from rigorous training.'],
  ['Since he had never travelled abroad, the city was completely ______ to him.', ['unfamiliar', 'familiar', 'boring', 'ordinary'], 0, 'Never travelled → unfamiliar.'],
  ['Please ______ your answers carefully before submitting the exam.', ['review', 'ignore', 'hide', 'forget'], 0, 'Review answers before submitting.'],
  ['The old bridge was ______ unsafe and was closed to traffic.', ['declared', 'praised', 'painted', 'invited'], 0, 'Authorities declare a bridge unsafe.'],
  ['______ the heavy traffic, we arrived on time.', ['Despite', 'Because of', 'Due to', 'Thanks to'], 0, 'Arriving on time contrasts with heavy traffic.'],
  ['A good leader listens to others ______ making a decision.', ['before', 'after', 'unless', 'while not'], 0, 'Listening comes before deciding.'],
  ['The patient\'s condition ______ after taking the medicine, and he soon recovered.', ['improved', 'worsened', 'vanished', 'froze'], 0, 'He recovered, so condition improved.'],
];
export const ERR = [
  ['When the summer [[heat]] became unbearable, people [[wore]] thick woollen coats to stay [[cool]] in the [[sun]].', 1, 'Thick woollen coats do not keep people cool in the heat.'],
  ['The [[lazy]] student passed with [[high]] marks thanks to his [[hard]] work and [[dedication]].', 0, 'Hard work and dedication do not fit a lazy student.'],
  ['The road was [[crowded]], so we arrived [[early]] at the [[meeting]] after [[two]] hours of delay.', 1, 'Crowding and delay cause lateness, not early arrival.'],
  ['Temperatures [[rose]] sharply, so the water in the [[river]] [[froze]] and turned into [[vapour]].', 3, 'Rising temperatures cannot cause freezing.'],
  ['The [[generous]] man was [[famous]] for [[hoarding]] his money and never [[giving]] to the poor.', 0, 'Hoarding money contradicts being generous.'],
  ['After the team [[won]] the final, the players went home [[sad]], [[crying]] with [[joy]].', 1, 'Winning and crying with joy do not match sad.'],
  ['The doctor [[prescribed]] a medicine that [[increased]] the patient\'s [[pain]] and [[suffering]].', 1, 'A medicine is prescribed to reduce pain.'],
  ['Regular [[exercise]] causes [[weakness]], [[fatigue]] and a lack of [[energy]].', 1, 'Exercise builds strength, not weakness.'],
  ['The city [[flourished]] after the government [[neglected]] its [[factories]] and [[schools]].', 1, 'Flourishing follows investment, not neglect.'],
  ['[[Honesty]] is one of the [[worst]] [[qualities]] people [[admire]].', 1, 'Honesty is among the best qualities.'],
  ['The lesson was [[clear]], so the students [[understood]] nothing and [[asked]] no [[questions]].', 1, 'A clear lesson should be understood.'],
  ['The farmer [[watered]] his field, so it became [[barren]] and [[dry]] all [[year]].', 1, 'Watering makes land fertile, not barren.'],
  ['Eating too [[much]] leads to [[thinness]], [[disease]] and a lack of [[movement]].', 1, 'Overeating leads to obesity, not thinness.'],
  ['The family [[saved]] part of their [[income]], so they ended up in [[debt]] with no [[savings]].', 2, 'Saving produces savings, not debt.'],
];
export const PASS = [
  { t: 'Reading', x: 'Reading is food for the mind. Just as the body needs nourishment to grow strong, the mind needs knowledge to develop. Regular readers enjoy a wider outlook, a richer vocabulary and a stronger ability to express and analyse ideas. Studies show that frequent readers concentrate better and solve problems more effectively than others. However, the benefit does not come from reading a great deal alone, but from choosing books well, understanding them and discussing them.',
    q: [['What is the main idea of the passage?', ['The benefits of reading and how to gain them', 'Different types of books', 'How to cure poor concentration', 'The history of libraries'], 0], ['According to the passage, benefit comes from:', ['Choosing well and understanding', 'Reading quickly', 'Buying many books', 'Reading at night'], 0], ['The passage implies that regular readers are:', ['Better at concentration and problem solving', 'Faster at walking', 'Less expressive', 'Uninterested in discussion'], 0]] },
  { t: 'Water', x: 'Water covers about seventy per cent of the Earth\'s surface, yet only a small fraction of it is fresh water suitable for drinking, and most of that is locked in polar ice or deep underground. Consequently, dry countries turn to desalinating seawater and reducing consumption. Experts argue that protecting water sources from pollution is as important as finding new ones.',
    q: [['Where is most fresh water found?', ['In polar ice and underground', 'In rivers', 'In the seas', 'In clouds'], 0], ['What do dry countries do, according to the passage?', ['Desalinate seawater', 'Import ice', 'Reduce population', 'Dig new rivers'], 0], ['Which statement does the passage support?', ['Protecting water from pollution matters as much as finding new sources', 'Fresh water covers most of the Earth', 'Desalination is useless', 'Saving water is unnecessary'], 0]] },
  { t: 'Time', x: 'Time is a person\'s real capital: lost money can be replaced, but time once gone never returns. Successful people in every field are the most careful with their time. They plan each day, set priorities and never postpone today\'s work until tomorrow. Procrastinators, on the other hand, let work pile up until they cannot finish it, and then complain about a lack of time, though they are the cause.',
    q: [['Why is time called a person\'s real capital?', ['Because it cannot be replaced once lost', 'Because it can be sold', 'Because it grows when spent', 'Because it is like money'], 0], ['The word "procrastinators" means people who:', ['Delay doing things', 'Work fast', 'Plan carefully', 'Teach others'], 0], ['The passage suggests that procrastinators\' complaints about lack of time are:', ['Caused by their own delays', 'Caused by broken clocks', 'Caused by low pay', 'Justified for everyone'], 0]] },
  { t: 'The Desert', x: 'To a first-time visitor the desert seems empty of life, but it is in fact a rich world of creatures adapted to harsh conditions. The camel stores fat in its hump and can endure thirst for days; desert plants send their roots deep in search of water; and many animals emerge only at night to escape the heat. The desert teaches us that life finds a way even in the hardest environments.',
    q: [['What is the main idea?', ['The desert is full of well-adapted life', 'The desert has no life', 'Camels are the strongest animals', 'Heat kills plants'], 0], ['Why do many desert animals come out at night?', ['To escape the heat', 'To look for camels', 'Because food is scarce by day', 'Because they fear people'], 0], ['A camel stores fat in its:', ['hump', 'tail', 'feet', 'neck'], 0]] },
  { t: 'Technology', x: 'Modern technology has transformed life within a few decades: communication is instant and information is a click away. Alongside these benefits come challenges, such as over-reliance on devices, weaker face-to-face contact within families and the spread of false news. Specialists stress that technology is a neutral tool whose value depends on how it is used.',
    q: [['What view of technology does the passage express?', ['A neutral tool whose value depends on use', 'Entirely harmful', 'Entirely beneficial', 'Not worth attention'], 0], ['Which challenge is mentioned?', ['The spread of false news', 'High device prices', 'Power cuts', 'Difficulty communicating'], 0], ['The word "instant" means:', ['Happening immediately', 'Very slow', 'Once a month', 'Difficult'], 0]] },
  { t: 'Exercise', x: 'The benefits of exercise go beyond physical fitness to mental and social health: it reduces stress, improves sleep, boosts self-confidence and offers chances to meet people and build team spirit. Doctors recommend about thirty minutes of moderate activity a day, increased gradually, while avoiding sudden strain.',
    q: [['What is the main idea?', ['The wide-ranging benefits of exercise', 'The dangers of strain', 'The history of sport', 'Types of games'], 0], ['The recommended daily activity is about:', ['thirty minutes', 'two hours', 'five minutes', 'ninety minutes'], 0], ['A non-physical benefit of exercise mentioned is:', ['reduced stress', 'greater height', 'sharper eyesight', 'lower temperature'], 0]] },
];
COMP.push(
  ['The committee reached a ______ decision after hours of heated debate.', ['unanimous', 'divided', 'hesitant', 'secret'], 0, 'Reaching agreement after debate → unanimous.'],
  ['Her ______ remarks hurt his feelings, though she meant no harm.', ['careless', 'thoughtful', 'gracious', 'flattering'], 0, 'No harm meant → careless remarks.'],
  ['The company\'s profits ______ sharply after the launch of its new product.', ['soared', 'vanished', 'stalled', 'shrank'], 0, 'A successful launch makes profits soar.'],
  ['Because the instructions were ______, many students made mistakes.', ['ambiguous', 'precise', 'brief', 'helpful'], 0, 'Mistakes follow ambiguous instructions.'],
  ['He is so ______ that he gives most of his income to charity.', ['generous', 'greedy', 'frugal', 'selfish'], 0, 'Donating income → generous.'],
  ['The explorers faced ______ conditions, including freezing winds and little food.', ['harsh', 'pleasant', 'mild', 'ideal'], 0, 'Freezing winds and little food are harsh.'],
  ['The new regulations are intended to ______ pollution in major cities.', ['curb', 'promote', 'ignore', 'celebrate'], 0, 'Regulations aim to curb pollution.'],
  ['Unlike his ______ brother, Omar was shy and rarely spoke in class.', ['outgoing', 'reserved', 'timid', 'quiet'], 0, '"Unlike … shy" requires outgoing.'],
  ['The evidence was so ______ that the jury had no doubt about the verdict.', ['conclusive', 'flimsy', 'doubtful', 'missing'], 0, 'No doubt → conclusive evidence.'],
  ['To ______ the risk of injury, athletes should warm up before training.', ['minimise', 'increase', 'ignore', 'invite'], 0, 'Warming up minimises injury risk.'],
  ['The speaker was ______; his talk lasted only five minutes but covered every point.', ['concise', 'rambling', 'tedious', 'vague'], 0, 'Short but complete → concise.'],
  ['Heavy rain ______ the match, so it was played the next day.', ['postponed', 'won', 'attended', 'created'], 0, 'Rain postpones a match.'],
  ['Although the plan seemed ______ at first, it proved highly effective.', ['unrealistic', 'sensible', 'obvious', 'certain'], 0, '"Although … proved effective" signals contrast.'],
  ['The museum ______ thousands of ancient artefacts from across the region.', ['houses', 'destroys', 'forgets', 'sells off'], 0, 'A museum houses artefacts.'],
  ['She spoke with such ______ that no one doubted her sincerity.', ['conviction', 'hesitation', 'sarcasm', 'confusion'], 0, 'Sincerity comes from conviction.'],
  ['The suspect ______ any involvement in the crime.', ['denied', 'admitted', 'confirmed', 'boasted of'], 0, 'A suspect claiming innocence denies involvement.'],
  ['Fresh fruit is ______ to a healthy diet, providing vitamins and fibre.', ['vital', 'harmful', 'irrelevant', 'unrelated'], 0, 'Vitamins and fibre make fruit vital.'],
  ['The old castle, once ______, now lies in ruins.', ['magnificent', 'hidden', 'broken', 'tiny'], 0, '"Once … now in ruins" contrasts with magnificent.'],
  ['The negotiators worked tirelessly to ______ a peaceful settlement.', ['achieve', 'avoid', 'prevent', 'delay forever'], 0, 'Negotiators work to achieve a settlement.'],
  ['The manager ______ the employees for their outstanding teamwork.', ['commended', 'criticised', 'ignored', 'dismissed'], 0, 'Outstanding teamwork is commended.'],
);
ERR.push(
  ['The driver [[sped]] along the crowded road and arrived [[safely]] because he [[obeyed]] the [[strict]] speed limit.', 0, 'Speeding contradicts obeying the speed limit.'],
  ['It was a [[rainy]] day, so the children played [[happily]] on the [[dry]] playground [[outside]].', 2, 'A playground is wet, not dry, on a rainy day.'],
  ['The student [[neglected]] his [[lessons]], so his results were [[excellent]] and his teachers were [[pleased]].', 2, 'Neglect does not produce excellent results.'],
  ['Too much [[late-night]] work leads to [[energy]], [[freshness]] and a clear [[mind]].', 1, 'Too much late-night work leads to exhaustion, not energy.'],
  ['The price [[rose]] because of [[weak]] demand and [[increased]] [[supply]].', 0, 'Weak demand and more supply lower prices.'],
  ['It was [[freezing]], so people lit fires to feel [[cold]] and [[warm]] in their [[homes]].', 1, 'Fires are lit to feel warm, not cold.'],
  ['The employee was known for his [[carelessness]], which earned him his manager\'s [[trust]], [[respect]] and [[praise]].', 0, 'Carelessness does not earn trust and respect.'],
);
const rc = (t, x, q) => PASS.push({ t, x, q });
rc('Sleep', 'An adult needs about seven hours of sleep each night. While we sleep, the body repairs its cells and the brain consolidates what was learned during the day. Researchers have found that students who stay up late before an exam score lower than those who sleep well, even if they studied for longer. Yet many people still believe that sleepless nights prove commitment, when in fact they drain the ability to concentrate.', [['What position does the passage defend?', ['Enough sleep is essential for learning and concentration', 'Late nights prove commitment', 'Exams need no preparation', 'Sleep wastes time'], 0], ['What does the brain do during sleep, according to the passage?', ['Consolidates what was learned', 'Stops working', 'Forgets lessons', 'Uses more energy'], 0], ['The word "drain" most nearly means:', ['use up', 'increase', 'organise', 'store'], 0]]);
rc('Proverbs', 'Proverbs are the distilled experience of a people, packed into short sentences that are easy to remember. They pass between generations by word of mouth because each one compresses a long situation into a single line, used when the occasion arises. A proverb differs from a maxim in that it is usually tied to a story or event, whereas a maxim is stated in general, abstract terms. Consequently, understanding a proverb often requires knowing the occasion on which it was first said.', [['What distinguishes a proverb from a maxim?', ['It is tied to a story or occasion', 'It is longer', 'It uses harder words', 'It has more authors'], 0], ['Why do proverbs spread easily by word of mouth?', ['They are short and memorable', 'They are written down', 'They are obscure', 'They are new'], 0], ['The passage suggests that to understand a proverb you may need to:', ['know its original occasion', 'memorise only its words', 'translate it', 'change it'], 0]]);
rc('Solar Energy', 'Saudi Arabia enjoys a great number of sunshine hours every year, which makes it well suited to producing electricity from solar power. Solar panels convert sunlight into electricity without releasing harmful emissions. However, the cost of storage and desert dust are challenges that call for inventive technical solutions, and specialists believe that investing in scientific research is the way to overcome them.', [['Why is the Kingdom well suited to solar power?', ['It has many hours of sunshine', 'It has heavy rainfall', 'It has low temperatures', 'It has a small population'], 0], ['Which challenges are mentioned?', ['Storage costs and desert dust', 'Harmful emissions', 'A lack of sunlight', 'Expensive land'], 0], ['What solution do specialists favour?', ['Investing in scientific research', 'Halting projects', 'Importing energy', 'Reducing output'], 0]]);
rc('Language', 'Arabic is among the richest languages in vocabulary and forms: one meaning may have many words, and a single root may yield many derivations. The Holy Qur\'an preserved it from decline and made it a language of culture and science for centuries. With technological change, calls have emerged to make it easier to learn and to use in digital content so that its own speakers do not abandon it.', [['What makes Arabic rich, according to the passage?', ['Many words per meaning and many derivations per root', 'Few letters', 'Easy grammar', 'A large number of speakers only'], 0], ['What preserved Arabic from decline?', ['The Holy Qur\'an', 'Technology', 'Translation', 'Modern schooling'], 0], ['Why have modern calls for easier learning emerged?', ['So speakers do not abandon it', 'To abolish grammar', 'To cut its letters', 'To replace it'], 0]]);
rc('Innovation', 'Innovation does not appear from nowhere; it arises when curiosity meets knowledge and perseverance. The great inventors failed many times before succeeding, but they treated each failure as a lesson that brought them closer to a solution. Advanced societies encourage new ideas even when they seem strange, because most useful inventions looked unfamiliar at first.', [['What conditions produce innovation?', ['Curiosity, knowledge and perseverance', 'Luck alone', 'Money alone', 'Isolation'], 0], ['How did great inventors view failure?', ['As a lesson that brought them closer to a solution', 'As the end of the road', 'As proof of inability', 'As something to hide'], 0], ['Why do advanced societies welcome strange ideas?', ['Useful inventions often looked unfamiliar at first', 'Strange ideas are entertaining', 'They are easy to build', 'To copy others'], 0]]);
rc('Volunteering', 'Volunteering gives a person a sense of satisfaction because they see the effect of their effort on other people\'s lives without expecting anything in return. It also builds practical skills such as communication, time management and teamwork. Reports indicate that societies where volunteering is widespread are more cohesive and better able to face crises.', [['What is the main idea?', ['The benefits of volunteering to individuals and society', 'Types of jobs', 'Marketing skills', 'How to raise money'], 0], ['A skill volunteering builds is:', ['communication and time management', 'memorisation', 'speed reading', 'drawing'], 0], ['According to the passage, volunteering societies are:', ['more cohesive and better able to face crises', 'richer', 'smaller', 'slower to grow'], 0]]);
const mergePairs = (rel, s) => { const have = new Set(REL[rel].p.map((x) => x.join(':'))); P(s).forEach((x) => { if (!have.has(x.join(':'))) REL[rel].p.push(x); }); };
mergePairs('syn', 'abundant:plentiful,ancient:archaic,brief:short,conceal:hide,diligent:hardworking,enormous:vast,fragile:delicate,genuine:authentic,hostile:unfriendly,imitate:copy,keen:eager,lucid:clear,meagre:scanty,obvious:evident,prudent:cautious,rapid:swift,reluctant:unwilling,scarce:rare,tranquil:calm,vital:essential,wrath:anger,abandon:desert,assist:aid,delay:postpone,famous:renowned,gloomy:dismal,honest:truthful,humble:modest,mend:repair,observe:notice,permit:allow,require:need,reveal:disclose,sturdy:strong,trivial:minor');
mergePairs('ant', 'abundant:scarce,benevolent:cruel,cautious:reckless,complex:simple,conceal:reveal,diligent:lazy,expand:shrink,fragile:sturdy,hostile:friendly,humble:arrogant,inferior:superior,permanent:temporary,rural:urban,transparent:opaque,vague:precise,voluntary:compulsory,wealth:poverty,ascend:descend,import:export,innocent:guilty,major:minor,minimum:maximum,positive:negative,remember:forget,scatter:gather,sharp:blunt,tight:loose,thick:thin,ugly:beautiful,absent:present,buy:sell,create:destroy,early:late,empty:full,fail:succeed');

REL.sound = { n: 'Animal and its sound', p: P('lion:roar,horse:neigh,donkey:bray,cat:meow,dog:bark,bee:buzz,wolf:howl,cow:moo,crow:caw,snake:hiss') };
REL.material = { n: 'Raw material and product', p: P('cotton:cloth,wheat:bread,milk:cheese,wood:furniture,leather:shoes,sand:glass,olives:oil,sugarcane:sugar,petroleum:petrol') };
REL.user = { n: 'Tool and the person who uses it', p: P('scalpel:surgeon,needle:tailor,plough:farmer,brush:painter,stethoscope:doctor,whiteboard:teacher,chisel:sculptor,microscope:scientist') };
REL.unit = { n: 'Quantity and its unit', p: P('length:metre,weight:gram,temperature:degree,volume:litre,force:newton,time:second') };
