import type { Deck } from './types';

// Spanish Lab starter set: beginner to early intermediate.
// Wrap key words in **double asterisks** to highlight them. Typed drills ignore accents and capitals.
export const spanish: Deck = {
  id: 'spanish',
  title: 'Spanish Lab',
  tagline: 'Spanish from hola to the preterite, plus a little Canarian flavor.',
  topics: [
    { id: 'basics', label: 'Greetings and basics' },
    { id: 'numbers', label: 'Numbers, days, time' },
    { id: 'present', label: 'Present tense' },
    { id: 'serestar', label: 'Ser vs estar' },
    { id: 'irregular', label: 'Irregular verbs' },
    { id: 'past', label: 'Preterite (past)' },
    { id: 'grammar', label: 'Gustar, articles, questions' },
    { id: 'vocab', label: 'Everyday vocab' },
    { id: 'canarias', label: 'Canarian Spanish' },
  ],

  cards: [
    // basics
    { id: 'c1', topic: 'basics', front: '"Nice to meet you"', back: '**Mucho gusto** or **encantado / encantada**.' },
    { id: 'c2', topic: 'basics', front: '"How are you?" (casual vs formal)', back: '**¿Cómo estás?** (tú) / **¿Cómo está usted?** (formal).' },
    { id: 'c3', topic: 'basics', front: '**Tú** vs **usted**', back: 'Tú is informal (friends, family, kids). Usted is formal or respectful (strangers, elders, bosses). Both mean "you".' },
    { id: 'c4', topic: 'basics', front: '"See you later" / "See you tomorrow"', back: '**Hasta luego** / **hasta mañana**.' },
    { id: 'c5', topic: 'basics', front: '"Excuse me" (to get attention vs to pass)', back: '**Disculpe / perdón** to get attention or apologize. **Con permiso** when squeezing past someone.' },
    { id: 'c6', topic: 'basics', front: '"I don\'t understand. Can you repeat?"', back: '**No entiendo. ¿Puede repetir, por favor?**' },
    { id: 'c7', topic: 'basics', front: 'Why the upside-down **¿ ¡**?', back: 'Spanish opens questions and exclamations with ¿ and ¡ so you know the tone from the start: **¿Qué hora es?** **¡Qué bien!**' },

    // numbers
    { id: 'c8', topic: 'numbers', front: '15, 16, 20, 21', back: '**quince**, **dieciséis**, **veinte**, **veintiuno**.' },
    { id: 'c9', topic: 'numbers', front: '50, 70, 100, 500', back: '**cincuenta**, **setenta**, **cien**, **quinientos**.' },
    { id: 'c10', topic: 'numbers', front: 'Days of the week', back: '**lunes, martes, miércoles, jueves, viernes, sábado, domingo**. Not capitalized.' },
    { id: 'c11', topic: 'numbers', front: '"What time is it?" / "It\'s 1:00" / "It\'s 3:30"', back: '**¿Qué hora es?** / **Es la una.** / **Son las tres y media.**' },
    { id: 'c12', topic: 'numbers', front: '"On Monday" / "On Mondays"', back: '**el lunes** (this Monday) / **los lunes** (every Monday). No word for "on".' },
    { id: 'c13', topic: 'numbers', front: 'Months: Jan, May, Aug, Dec', back: '**enero**, **mayo**, **agosto**, **diciembre**. Also lowercase.' },

    // present
    { id: 'c14', topic: 'present', front: 'Present tense **-ar** endings (hablar)', back: 'habl**o**, habl**as**, habl**a**, habl**amos**, habl**áis**, habl**an**.' },
    { id: 'c15', topic: 'present', front: 'Present tense **-er** endings (comer)', back: 'com**o**, com**es**, com**e**, com**emos**, com**éis**, com**en**.' },
    { id: 'c16', topic: 'present', front: 'Present tense **-ir** endings (vivir)', back: 'viv**o**, viv**es**, viv**e**, viv**imos**, viv**ís**, viv**en**. Only nosotros and vosotros differ from -er.' },
    { id: 'c17', topic: 'present', front: 'Stem changers: **e→ie, o→ue, e→i**', back: 'quiero (querer), puedo (poder), pido (pedir). The stem changes in every form **except nosotros/vosotros**.' },
    { id: 'c18', topic: 'present', front: 'Why can you drop **yo, tú, él** in Spanish?', back: 'The verb ending already shows who: **Hablo inglés** = I speak English.' },

    // ser vs estar
    { id: 'c19', topic: 'serestar', front: 'When to use **ser** (DOCTOR)', back: '**D**escription, **O**ccupation, **C**haracteristic, **T**ime/date, **O**rigin, **R**elationship. "Soy de Maryland."' },
    { id: 'c20', topic: 'serestar', front: 'When to use **estar** (PLACE)', back: '**P**osition, **L**ocation, **A**ction (-ndo), **C**ondition, **E**motion. "Estoy cansado."' },
    { id: 'c21', topic: 'serestar', front: '**Es aburrido** vs **está aburrido**', back: 'Es aburrido = he is boring (trait). Está aburrido = he is bored (state).' },
    { id: 'c22', topic: 'serestar', front: 'Location of an **event** uses...', back: '**ser**: "La fiesta **es** en mi casa." People and things use estar: "Mi casa **está** aquí."' },
    { id: 'c23', topic: 'serestar', front: 'Conjugate **ser** (present)', back: 'soy, eres, es, somos, sois, son.' },
    { id: 'c24', topic: 'serestar', front: 'Conjugate **estar** (present)', back: 'estoy, estás, está, estamos, estáis, están.' },

    // irregular
    { id: 'c25', topic: 'irregular', front: '**ir** (to go), present', back: 'voy, vas, va, vamos, vais, van. **Ir a + infinitive** = going to: "Voy a estudiar."' },
    { id: 'c26', topic: 'irregular', front: '**tener** (to have), present', back: 'tengo, tienes, tiene, tenemos, tenéis, tienen. Also used for age: **Tengo 20 años.**' },
    { id: 'c27', topic: 'irregular', front: '"Yo-go" verbs', back: 'Irregular only in the yo form: **hago** (hacer), **pongo** (poner), **salgo** (salir), **traigo** (traer), **digo** (decir), **vengo** (venir).' },
    { id: 'c28', topic: 'irregular', front: '**Tener** expressions', back: '**tener hambre** (hungry), **tener sed** (thirsty), **tener sueño** (sleepy), **tener que + inf.** (have to).' },
    { id: 'c29', topic: 'irregular', front: '**Saber** vs **conocer**', back: 'Saber = know facts or how to (**sé nadar**). Conocer = be familiar with people or places (**conozco Madrid**).' },

    // past
    { id: 'c30', topic: 'past', front: 'Preterite **-ar** endings (hablar)', back: 'habl**é**, habl**aste**, habl**ó**, habl**amos**, habl**asteis**, habl**aron**.' },
    { id: 'c31', topic: 'past', front: 'Preterite **-er / -ir** endings (comer)', back: 'com**í**, com**iste**, com**ió**, com**imos**, com**isteis**, com**ieron**.' },
    { id: 'c32', topic: 'past', front: 'Preterite of **ir** and **ser**', back: 'They are identical: **fui, fuiste, fue, fuimos, fuisteis, fueron**. Context tells you which.' },
    { id: 'c33', topic: 'past', front: 'Preterite vs imperfect', back: 'Preterite = completed actions (**Comí a las 8**). Imperfect = ongoing or habitual past, descriptions (**Comía allí cada día**).' },
    { id: 'c34', topic: 'past', front: 'Preterite of **tener, hacer, estar**', back: '**tuve**, **hice**, **estuve**. Irregular stems with no accent marks.' },

    // grammar
    { id: 'c35', topic: 'grammar', front: 'How does **gustar** work?', back: 'The thing liked is the subject: **Me gusta el café** (coffee pleases me). Plural thing: **Me gustan los tacos**.' },
    { id: 'c36', topic: 'grammar', front: 'Indirect pronouns with gustar', back: '**me, te, le, nos, os, les** gusta. Clarify with "a": **A ella le gusta**.' },
    { id: 'c37', topic: 'grammar', front: 'Question words', back: '**qué** (what), **quién** (who), **dónde** (where), **cuándo** (when), **por qué** (why), **cómo** (how), **cuánto** (how much).' },
    { id: 'c38', topic: 'grammar', front: '**Por** vs **para** (basic)', back: 'Para = goal, destination, deadline, recipient (**para ti**). Por = cause, exchange, duration, through (**gracias por todo**).' },
    { id: 'c39', topic: 'grammar', front: 'Adjective position and agreement', back: 'Usually after the noun and matching gender/number: **la casa blanca**, **los coches rojos**.' },
    { id: 'c40', topic: 'grammar', front: 'Why **el agua** if agua is feminine?', back: 'Feminine nouns starting with a stressed **a** sound take **el** in the singular: el agua fría, but **las aguas**.' },

    // vocab
    { id: 'c41', topic: 'vocab', front: 'Family: mother, father, brother, sister, grandparents', back: '**madre, padre, hermano, hermana, abuelos**.' },
    { id: 'c42', topic: 'vocab', front: 'Work and school', back: '**el trabajo** (job), **el jefe** (boss), **la universidad**, **la tarea** (homework), **el examen**.' },
    { id: 'c43', topic: 'vocab', front: 'At a restaurant: "The check, please"', back: '**La cuenta, por favor.** Ordering: **Quisiera...** (I would like...).' },
    { id: 'c44', topic: 'vocab', front: 'Tech vocab', back: '**la computadora / el ordenador** (computer), **la contraseña** (password), **el archivo** (file), **la red** (network).' },
    { id: 'c45', topic: 'vocab', front: 'False friends: **embarazada**, **éxito**, **carpeta**', back: 'Pregnant (not embarrassed), success (not exit), folder (not carpet).' },
    { id: 'c46', topic: 'vocab', front: 'At the pool / beach', back: '**la piscina** (pool), **el socorrista** (lifeguard), **nadar** (to swim), **la playa** (beach), **la toalla** (towel).' },

    // Canarian Spanish
    { id: 'c47', topic: 'canarias', front: 'What is a **guagua** in the Canary Islands?', back: 'A **bus**. Same word in Cuba and Puerto Rico, a sign of the islands\' ties to the Caribbean.' },
    { id: 'c48', topic: 'canarias', front: 'Plural "you" in Canarian Spanish', back: 'Canarians use **ustedes** for all plural "you", like Latin America, instead of mainland Spain\'s **vosotros**.' },
    { id: 'c49', topic: 'canarias', front: '**Papa** or **patata**?', back: 'Canarians say **papa**, like Latin America. **Papas arrugadas** with **mojo** is the classic island dish.' },
    { id: 'c50', topic: 'canarias', front: 'How do Canarians pronounce **z** and soft **c**?', back: 'Like an **s** (seseo), as in Latin America. "Gracias" sounds like "grasias".' },
  ],

  quiz: [
    { id: 'q1', topic: 'basics', q: 'You meet your friend\'s grandmother. How do you ask how she is?', choices: ['¿Cómo estás?', '¿Cómo está usted?', '¿Qué tal, tío?', '¿Cómo eres?'], answer: 1, explain: '**Usted** is respectful for elders and strangers.' },
    { id: 'q2', topic: 'basics', q: '"Con permiso" is used when:', choices: ['Saying goodbye', 'Squeezing past someone', 'Asking for the check', 'Answering the phone'], answer: 1, explain: 'It asks permission to pass. **Disculpe** gets attention.' },
    { id: 'q3', topic: 'numbers', q: 'How do you say 3:30?', choices: ['Es la tres y media', 'Son las tres y media', 'Son tres y treinta horas', 'Está las tres y media'], answer: 1, explain: 'Plural **son las** for every hour except one (**es la una**). Media = half past.' },
    { id: 'q4', topic: 'numbers', q: 'Which number is **setenta**?', choices: ['17', '60', '70', '700'], answer: 2, explain: 'Sesenta = 60, setenta = 70, setecientos = 700.' },
    { id: 'q5', topic: 'numbers', q: '"I work on Saturdays":', choices: ['Trabajo en sábado', 'Trabajo los sábados', 'Trabajo el sábados', 'Trabajo en los sábados'], answer: 1, explain: 'Use **los** + plural day for habits, with no "en".' },
    { id: 'q6', topic: 'present', q: 'Nosotros ___ (vivir) en Maryland.', choices: ['vivemos', 'vivimos', 'viven', 'vivamos'], answer: 1, explain: '-ir verbs take **-imos** in the nosotros form.' },
    { id: 'q7', topic: 'present', q: 'Yo ___ (poder) ayudar.', choices: ['podo', 'puedo', 'pudo', 'puede'], answer: 1, explain: 'o→ue stem change: **puedo**. (Pudo is preterite, él.)' },
    { id: 'q8', topic: 'present', q: 'Ellos ___ (querer) pizza.', choices: ['queren', 'quieren', 'quieron', 'quiere'], answer: 1, explain: 'e→ie in every form but nosotros/vosotros: **quieren**.' },
    { id: 'q9', topic: 'serestar', q: 'Madrid ___ en España.', choices: ['es', 'está', 'son', 'hay'], answer: 1, explain: 'Location of a place uses **estar**.' },
    { id: 'q10', topic: 'serestar', q: 'Mi hermano ___ ingeniero.', choices: ['es', 'está', 'tiene', 'hace'], answer: 0, explain: 'Occupation uses **ser**.' },
    { id: 'q11', topic: 'serestar', q: '"The party is at my house":', choices: ['La fiesta está en mi casa', 'La fiesta es en mi casa', 'La fiesta hay en mi casa', 'La fiesta tiene en mi casa'], answer: 1, explain: 'Where an **event** takes place uses **ser**.' },
    { id: 'q12', topic: 'serestar', q: 'Ella ___ muy cansada hoy.', choices: ['es', 'está', 'eres', 'son'], answer: 1, explain: 'Temporary condition: **estar**.' },
    { id: 'q13', topic: 'irregular', q: '"I\'m going to study":', choices: ['Voy estudiar', 'Voy a estudiar', 'Vaya a estudiar', 'Ir a estudio'], answer: 1, explain: '**ir a + infinitive** = going to.' },
    { id: 'q14', topic: 'irregular', q: '"I\'m 20 years old":', choices: ['Soy 20 años', 'Estoy 20 años', 'Tengo 20 años', 'Hago 20 años'], answer: 2, explain: 'Age uses **tener**.' },
    { id: 'q15', topic: 'irregular', q: 'Yo ___ (hacer) la tarea.', choices: ['haco', 'hago', 'hace', 'hizo'], answer: 1, explain: 'A yo-go verb: **hago**.' },
    { id: 'q16', topic: 'irregular', q: '"I know how to swim":', choices: ['Conozco nadar', 'Sé nadar', 'Sabo nadar', 'Conoce nadar'], answer: 1, explain: 'Knowing how to do something uses **saber** (yo sé).' },
    { id: 'q17', topic: 'past', q: 'Ayer yo ___ (hablar) con mi jefe.', choices: ['hablo', 'hablé', 'habló', 'hablaba'], answer: 1, explain: 'Completed past action, yo form: **hablé**.' },
    { id: 'q18', topic: 'past', q: '"Fuimos a la playa" means:', choices: ['We were the beach', 'We went to the beach', 'We go to the beach', 'They went to the beach'], answer: 1, explain: 'Fuimos is ir (or ser); with "a la playa" it is **went**.' },
    { id: 'q19', topic: 'past', q: 'Ellos ___ (comer) tacos anoche.', choices: ['comieron', 'comeron', 'comían', 'comen'], answer: 0, explain: 'Preterite -er ellos: **-ieron**.' },
    { id: 'q20', topic: 'past', q: 'Which describes a past habit?', choices: ['Fui al gimnasio ayer', 'Iba al gimnasio cada día', 'Voy al gimnasio', 'Iré al gimnasio'], answer: 1, explain: 'Habitual past = **imperfect** (iba).' },
    { id: 'q21', topic: 'grammar', q: '"I like the songs":', choices: ['Me gusta las canciones', 'Me gustan las canciones', 'Yo gusto las canciones', 'Me gustas las canciones'], answer: 1, explain: 'The songs are the plural subject: **gustan**.' },
    { id: 'q22', topic: 'grammar', q: '"This gift is for you":', choices: ['Este regalo es por ti', 'Este regalo es para ti', 'Este regalo es a ti', 'Este regalo es de tú'], answer: 1, explain: 'Recipient takes **para**.' },
    { id: 'q23', topic: 'grammar', q: 'Which is correct?', choices: ['la agua fría', 'el agua fría', 'el agua frío', 'los agua fría'], answer: 1, explain: '**El** before stressed "a", but the noun stays feminine (fría).' },
    { id: 'q24', topic: 'vocab', q: '"Estoy embarazada" means:', choices: ['I\'m embarrassed', 'I\'m pregnant', 'I\'m busy', 'I\'m late'], answer: 1, explain: 'A classic false friend. Embarrassed = **avergonzado/a**.' },
    { id: 'q25', topic: 'vocab', q: 'A lifeguard is a:', choices: ['salvador', 'socorrista', 'nadador', 'marinero'], answer: 1, explain: '**Socorrista** in Spain; **salvavidas** or **guardavidas** in much of Latin America.' },
    { id: 'q26', topic: 'canarias', q: 'In Gran Canaria, "coger la guagua" means:', choices: ['Catch the bus', 'Grab a coffee', 'Take a wave', 'Pick up a child'], answer: 0, explain: '**Guagua** = bus in the Canaries (and the Caribbean).' },
    { id: 'q27', topic: 'canarias', q: 'A Canarian talking to a group of friends says:', choices: ['¿Vosotros venís?', '¿Ustedes vienen?', '¿Tú vienen?', '¿Usted venís?'], answer: 1, explain: 'Canarian Spanish uses **ustedes** for plural you, even with friends.' },
  ],

  exercises: [
    {
      id: 'x1', kind: 'type', topic: 'present', title: 'Present: hablar, comer, vivir',
      prompt: 'Type the **present tense** form. Accents are optional.',
      loose: true,
      items: [
        { q: 'yo (hablar)', a: ['hablo'] },
        { q: 'tú (comer)', a: ['comes'] },
        { q: 'ella (vivir)', a: ['vive'] },
        { q: 'nosotros (hablar)', a: ['hablamos'] },
        { q: 'nosotros (vivir)', a: ['vivimos'] },
        { q: 'ellos (comer)', a: ['comen'] },
      ],
    },
    {
      id: 'x2', kind: 'type', topic: 'present', title: 'Stem changers',
      prompt: 'Type the **present tense** form.',
      loose: true,
      items: [
        { q: 'yo (querer)', a: ['quiero'] },
        { q: 'nosotros (querer)', a: ['queremos'] },
        { q: 'tú (poder)', a: ['puedes'] },
        { q: 'ellos (dormir)', a: ['duermen'] },
        { q: 'ella (pedir)', a: ['pide'] },
        { q: 'yo (jugar)', a: ['juego'] },
      ],
    },
    {
      id: 'x3', kind: 'type', topic: 'serestar', title: 'Ser or estar?',
      prompt: 'Fill in the right form of **ser** or **estar**.',
      loose: true,
      items: [
        { q: 'Yo ___ de Maryland.', a: ['soy'] },
        { q: 'Nosotros ___ en la biblioteca.', a: ['estamos'] },
        { q: 'La clase ___ a las nueve.', a: ['es'] },
        { q: 'Tú ___ muy nervioso hoy.', a: ['estás', 'estas'] },
        { q: 'Ellas ___ estudiantes.', a: ['son'] },
        { q: 'El café ___ frío.', a: ['está', 'esta'] },
      ],
    },
    {
      id: 'x4', kind: 'type', topic: 'irregular', title: 'Irregular present',
      prompt: 'Type the **present tense** form.',
      loose: true,
      items: [
        { q: 'yo (ir)', a: ['voy'] },
        { q: 'yo (tener)', a: ['tengo'] },
        { q: 'tú (tener)', a: ['tienes'] },
        { q: 'yo (hacer)', a: ['hago'] },
        { q: 'yo (saber)', a: ['sé', 'se'] },
        { q: 'ellos (ir)', a: ['van'] },
        { q: 'yo (salir)', a: ['salgo'] },
      ],
    },
    {
      id: 'x5', kind: 'type', topic: 'past', title: 'Preterite drill',
      prompt: 'Type the **preterite** form.',
      loose: true,
      items: [
        { q: 'yo (hablar)', a: ['hablé'] },
        { q: 'él (comer)', a: ['comió'] },
        { q: 'tú (vivir)', a: ['viviste'] },
        { q: 'nosotros (ir)', a: ['fuimos'] },
        { q: 'ellos (estudiar)', a: ['estudiaron'] },
        { q: 'yo (tener)', a: ['tuve'] },
        { q: 'ella (hacer)', a: ['hizo'] },
      ],
    },
    {
      id: 'x6', kind: 'type', topic: 'numbers', title: 'Numbers',
      prompt: 'Write the number in **Spanish words**.',
      loose: true,
      items: [
        { q: '12', a: ['doce'] },
        { q: '16', a: ['dieciséis'] },
        { q: '22', a: ['veintidós'] },
        { q: '45', a: ['cuarenta y cinco'] },
        { q: '100', a: ['cien'] },
        { q: '2026', a: ['dos mil veintiséis'] },
      ],
    },
    {
      id: 'x7', kind: 'match', topic: 'vocab', title: 'False friends',
      prompt: 'Match each Spanish word to its **real meaning**.',
      pairs: [
        ['embarazada', 'pregnant'],
        ['éxito', 'success'],
        ['carpeta', 'folder'],
        ['librería', 'bookstore'],
        ['constipado', 'has a cold'],
        ['actual', 'current'],
      ],
    },
    {
      id: 'x8', kind: 'match', topic: 'grammar', title: 'Question words',
      prompt: 'Match each **question word** to its meaning.',
      pairs: [
        ['¿Dónde?', 'Where?'],
        ['¿Cuándo?', 'When?'],
        ['¿Por qué?', 'Why?'],
        ['¿Cuánto?', 'How much?'],
        ['¿Quién?', 'Who?'],
        ['¿Cuál?', 'Which?'],
      ],
    },
    {
      id: 'x9', kind: 'match', topic: 'canarias', title: 'Canarias vs mainland',
      prompt: 'Match the **Canarian** word to the mainland Spain word.',
      pairs: [
        ['guagua', 'autobús'],
        ['papa', 'patata'],
        ['ustedes (friends)', 'vosotros'],
        ['millo', 'maíz'],
      ],
    },
  ],
};
