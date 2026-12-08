# lang/ — one world, many languages (design)

The trainer, the sentence generator and the story teller talk about ONE WORLD, written once in language-free CONCEPTS;
each language only says it: German, English, Spanish, French, Italian, Polish, Russian, Chinese — any of them learned
through any other, Slovak the index everything is keyed by. (`../deutsch/` is the German-only original, kept as it was.)

## Layers

    lang/
      concepts/          THE INDEX: every concept once, by its Slovak name -- the IDs everything else uses
      world/             language-free: categories (what a thing is), meanings (what a verb asks for), settings,
                         conditions, valence, situations, places, procedures, the cast, the stories' plots and moves,
                         the shared syllabus, the simple-sentence patterns
      engine/            language-free code: the planner, the story teller, the trainer, the dictionary, the reading
                         page, speech, listening, the grammar engine (paradigms, forms index)
      tools/             checks and builds (Python; two ES-module tools run under gjs)
      de/ en/ es/ fr/    one folder per language: its dictionary (topic files, one line a word), its rules
      it/ pl/ ru/ zh/    (rules/neutral.txt the closed words, roles.txt + frames.txt how its verbs mark their roles,
                         prefer.txt its word choices, forms.txt the morphology drills, speech.txt its prosody,
                         sounds.txt its letter rules, adverbs.txt, irregular.txt, tests.txt), its realizer
                         (realize.js) and morphology (morph.js), ui.txt (the interface in that language), dict.tsv
                         (compiled), order.tsv (corpus ranks)
      *.html             index.html (the one page: Grammar -- words, morphology, syntax, overview --, dictionary, reading; trainer/dictionary/reading.html redirect into it), sentences/stories, speech benches

What may depend on what: `world/` and `engine/` know no language; a language folder knows the world (its lines end
in concept IDs) and the engine (its realizer implements the engine's interface); nothing in `engine/` imports a
language folder by name except German's morphology where German tables are read (de/morph.js) -- the page says which
languages to load (engine/langs.js).

## Concepts (the index)

A concept is a meaning, named by its Slovak word -- with a short Slovak gloss only where one Slovak word has two
meanings (then every sense is glossed: never `jazyk` beside `jazyk (reč)`). The ID is `POS name`: `N jazyk (orgán)`,
`V položiť`, `AN hrdý`, `CON pretože`.

    concepts/<folder>/<file>.txt        the same topics as the dictionaries (abstract/time.txt, life/animals.txt ...)
    # feelings
    N cit
    V cítiť
    AN dobrý : adverb dobre
    N jazyk (orgán) -- v ústach

`-- note` says what a gloss means when it needs saying. A language word points at ONE concept; a concept may have
several words in a language (synonyms: *anfangen*, *beginnen* -> `V začať`), told apart by their own FREQ, register
and valence. The trainer asks a concept; any of its words in the language is right, the commonest shown. A dictionary
line names the concept first on its Slovak side, further Slovak words after it (accepted answers, not IDs):

    1 N die Zunge [ˈtsʊŋə], Zungen = jazyk (orgán)
    1 N die Sprache [ˈʃpʁaːxə], Sprachen = jazyk (reč), reč

**Derived adverbs.** An adjective declares its adverb (`AN dobrý : adverb dobre`); `concepts.read()` lists `AV dobre`
as a concept of its own, linked to the adjective (`of`). A language says it by an explicit `AV` line (well, fast, hard,
vite, bien) or, where it has none and the language has an adverb RULE (tools/adverbs.py: English -ly with its
spellings, German and Chinese the adjective itself, Spanish and Italian -mente on the feminine), the compile derives a
row after each adjective word of the parent (derived = 1, root = the adjective: the dictionary's family shows happy ->
happily). `<lang>/rules/adverbs.txt` silences the rule for an adjective whose derived word is wrong or means something
else (`hard = -`, `long = -`: hardly, longly). French, Russian and Polish have no rule; their adverbs are all written.

**Language-specific closed words** (的, 了, doch, dont, же, by ...) have no Slovak word: their concept is a short Slovak
description of the function, in the `# language-specific closed words` block at the end of the grammar files, one per
function shared by every language that has such a word (`PAR opytovacia častica` for ли and 吗, `PAR hľa` for ecco and
вот, `P oni`, `P ich`, `PAR by`, `PHR treba`, `PAR častica prívlastku (的)`, `PAR počítacie slovo (个)` -- one per
measure word). Content concepts a single language's word lists needed (angličtina, zelený čaj, letenka ...) are in
`concepts/abstract/added.txt`.

Coverage is not 100 % by design: a language without a usual word for a sense says nothing (an adverb no one uses, a
closed word of another language). `python3 tools/words.py LANG` reports what a language leaves unsaid.

**Opposites.** `concepts/opposites.txt` pairs concepts that are opposites, one unordered pair per line, as a rule both of
one part of speech: `AN chudobný <> bohatý`, `V kupovať <> predávať`, `N deň <> noc`, `PRE pred <> za` (the second side
names its POS only when it differs: `PAR áno <> AV nie`). A concept may have several
(`AN studený <> horúci`, `AN studený <> teplý`); the adjectives' pairs carry over to their declared adverbs (dobre <> zle).
`concepts.opposites()` reads and checks the file (both IDs concepts, no pair twice); the compile writes each row's
`opposite` column (the opposite concepts as `POS id`, ` | `-joined), and the dictionary page lists their words in the language
under "opposites" among the related words. The relation is between concepts, so it is declared once for all languages.

**A generic concept in a context.** A concept may be declared the same thing as a more general concept, said in a
context: `N odlet : of odjazd @ lietanie`, `V žrať : of jesť @ zvieratá` (the generic's POS only when it differs;
several grammar items `; `-separated: `: adverb rýchlo; of ...`). `concepts.generics()` reads them; the compile writes
each row's `generic` column (`POS id @ context`); the dictionary page shows the generic's words under "in general ·
context" and, on the generic word, the words of its contexts under "in a context" (Abfahrt: Abflug · lietanie). The
relation is between concepts, declared once for all languages.

**Regional words.** A word not said everywhere its language is spoken -- a national variety (Austrian *Jänner*, British
*lorry*, Spain's *ordenador*), a region (*Sonnabend* in northern Germany), a dialect -- is listed in
marked at the end of its line in the topic file: `REG_AT`, several `REG_DE-S REG_AT`, `REG` for a dialect with no one
region (codes AT CH DE-N DE-S, UK US AU IE SCOT, ES LATAM MX AR, BE CA AF, IT-N IT-S, PL-S PL-W SIL, TW HK CN-N CN-S;
tools/check.py `take_region`). It stands as a derived line under the common word it is a variant of (`- 3 N der Jänner
{Jänner} [ˈjɛnɐ], - = január REG_AT` under Januar); where its concept has only regional words they go under the first
of them, and where there is no such word in the dictionary it stands alone. The dictionary marks the word ("regionálne: Rakúsko",
`region-CODE` in ui.txt) and names the concept's general words beside it; a concept's word lists put regional words
last (data.js, lexicon.js), so the general word is the one shown and said; the trainer does not drill a regional word
whose concept has a general one. 2026-10-20: de 45, en 184 (a British-based dictionary: mostly UK), es 234 (mostly
Spain), fr 5, it 3, zh 22, pl and ru none found.

**The category tree on the dictionary page.** A noun's concept has its categories (`world/categories.txt`,
engine/meaning.js); the page shows each one with its parents up to the root (Affe: mammal ‹ beast ‹ animal ‹ living ‹
concrete ‹ entity), the affordances apart ("one can": openable, washable -- the `AFFORDANCE` directive). A category may be
NAMED by a concept (`mammal : beast = cicavec`, `openable : concrete = V otvoriť`): the page then shows the language's word
for it (Säugetier) instead of the code, and that word's own entry lists the category's subcategories and its direct
members (the nouns in `mammal` itself, not under it: the lists stay short). A category opens a category view
(`#de/cat/mammal`: its way up, its subcategories with their size, its direct members).

**Two more views of the dictionary's list.** "By frequency" lists the language's words in the order of its
`order.tsv` (the commonest first, a hundred at a time, the next hundred loading as the list is scrolled to its end, the search narrowing them). "My list" is the learner's own:
the ★ on a word's card puts the word aside (localStorage `dictionary:list`, `lang|id` entries, kept across languages),
the list shows them with a ✕ each -- what was hard, to come back to.

**Side by side.** ⇄ beside the search shows any list -- a category's words, a search's results, by frequency -- as a
table: a row a concept (its Slovak name and POS first), a column each language chosen in the chips under the search
(the language learned always, first; the choice kept in localStorage `dictionary:compare`), a cell the concept's words
in that language (up to three, a regional one in italics), each a link to its entry. Since every language's words point
at the same concepts, the table is the concept's `byConcept` entries of each dictionary, loaded when first shown.
Its first column is the PICTURES: the rows of one SCENE (pictures.js `sceneKey`: a board's parts -- the orchard's
fruit --, a scene told apart by its last argument -- `dim size big`/`small` --, else the very same spec) are gathered
under the first of them, one picture beside them all (rowspan, sticky while they scroll by); pointing at a row draws
that word's picture there, its thing lit. The scene's name under it, or the scene list beside the chips (scenes of two
or more words, ◀ ▶ to step through them), narrows the table to that scene's words alone -- to explore by pictures.
**Scenes.** 🖼 beside the search is the same exploration without the table: every scene as a card (its whole board in
colour, or its first word's picture; its words under it), the typed word or the category narrowing them to the scenes
that hold them; a card, or the scene list with ◀ ▶, opens one scene -- its picture big beside its words, the word
pointed at lit in it (localStorage `dictionary:scenes`).
A CATEGORY's list (a category chosen, nothing typed) is pictured the same way, in any one language: its words of one
scene gathered under the first, one picture beside them (sticky, the word pointed at lit), words of no picture together
in a block of their own (dictionary.js pagedScenes).

**Startup.** Each language's dictionary is fetched and parsed ONCE (data.js `loadLanguage` keeps the promise; main.js
starts it before the page's texts), the trainer, the dictionary and the reading page sharing it. The forms index
(wordforms.js: every paradigm form -> its entry, ~2 s of German paradigms) is built in 30 ms slices, so the lookup
answers from the first moment and `dem` finds `der` a little later. The picture code (pictscenes, the boards: ~0.7 MB)
and its data (beasts.json 1.5 MB) are imported by loadPictures only, after the words; pictureFor gives null until then.
Measured (local server, headless Chromium): a typed word answered at 3.6 s before, 0.7 s after.

## The world, in concepts

Every world file names concepts, never a language's words: categories (`N banán : fruit`), verb frames, settings,
conditions, valence, situations (`trouble hriankovač pokazený : opraviť`), places, procedures, the cast, stories.
Lists about MEANING (everyday verbs, what one does gladly, states, owners ...) are in `world/lists.txt`; lists about a
language's GRAMMAR (its conjunction words, particles, degree words) stay with the language.

**Frames.** A verb concept's frame names its subject's category and its slots by SEMANTIC ROLES (`world/roles.txt`:
patient, recipient, theme, topic, cause, companion, instrument, goal, location, source ...; clauses `that`,
`whether`, `inf`; `adj`, `pred`):

    V čakať : person > theme event           de: warten (auf A)      en: wait (for)      es: esperar (a)     fr: attendre (A)
    V pomôcť : person > recipient person     de: helfen (D)          en: help (A)        es: ayudar (a)      fr: aider (A)
    V položiť : person > patient thing, goal place

Each language marks a role by default (`<lang>/rules/roles.txt`: patient -> A, recipient -> D) and says, per word, the
marking that differs (`<lang>/rules/frames.txt`: `warten > theme = auf A`); reflexive verbs are the language's own
business. Where-roles (location, goal, source, path) carry no preposition: the language chooses it by the noun's kind
of place (`world/meaning` flags).

**Relations** (free phrases of place, time, manner) are named the same way -- `world/relations.txt`: in, into, on,
onto, at, to, from, under, with, by, for, about, at-hour, on-day, since, ago, because-of ...; each language maps them to
its prepositions (`<lang>/rules/neutral.txt`).

## Sentences: plan once, say in each language

1. **The planner** (`engine/sentences.js` + `world/shapes.txt`, language-free): a sentence PLAN -- clauses with their
   LINKS (because, although, if-unreal, before, after, purpose, relative, that, whether, reported ...), each clause's
   verb concept and frame, its subject and objects (noun concept, number, determiner kind, adjective, degree, owner,
   relative clause), tense, mood, voice, modal, negation, adverbs. Every check that keeps sentences sensible
   (categories, scenes, conditions, valence, the critic rounds' rules) lives here, once, for all languages. The
   planner takes the LEVEL'S WORDS FIRST (`levelFirst`): a verb, noun or adverb above the level is drawn only when no
   word of the level fits the slot.
2. **The realizer** (`<lang>/realize.js` + its rules + `morph.js`): the plan in its language -- word order, agreement,
   articles, cases, the verb cluster, its conjunction for each link (because -> weil | da | denn), its idioms (`hladný`
   -> *Hunger haben*, *be hungry*, *tener hambre*, *avoir faim*, *avere fame*, *być głodnym*).

One plan, several realizers: the same sentence or story in every language side by side. The text form of a plan is the
clause format of `rules/tests.txt` and the stories' moves, language-free (concept IDs, slot names, link concepts, no
word order; inversion is German's business):

    1 MAIN verb=položiť subj=$p1 patient=$wantobj pp=onto:def:stôl tense=past

**The syllabus** is ONE, shared (`world/syllabus.txt`): features named after the plans' constructions (recipient,
direction, no-det, particle-verbs, that-because-if, owner, idioms, relative, passive ...), in German's order of
teaching. A target language's own GATES decide which of its words a feature unlocks (German: separable and reflexive
verbs; English: phrasal verbs need particle-verbs; Romance: a reflexive verb needs reflexive), and its words' FREQ the
level (`loadSentences({ lang })`). `engine/structures.js` reads a plan's structures (the features it shows).

What the planner decides in neutral terms: a verb's frame by ROLES (`world/meaning`: `fixed {concepts}` for a word the
phrase carries), a role's relation by the noun's kind, the links and coordinators as codes, the degree adverbs, pairs,
names, fixed places, correlates as concepts (`world/lists.txt`). Each realizer picks its words (`rules/prefer.txt`;
German weil | da 3:1, its own sich where its frame has one).

Still German inside `engine/sentences.js` (the legacy German path beside planOf): the German token building and its
morphology calls, the particles, the negation token lists, the passive check.

**Tests.** `<lang>/rules/tests.txt`: 136 plans with the sentence each language must say; `sentences.html?test=de/rules/tests.txt`
runs German's, the other languages' run through the realizer alone. Passing: de 136, en 134, es 131, fr 132, it 84,
pl 77, ru 88, zh 70 of 136. The rest are word choices between synonyms, the-more and as-if constructions, idioms, the
Italian passato prossimo against the imperfetto, Polish adverb placement, Chinese 了 placement and pair constructions.

## The languages

The line formats are in each `<lang>/README.md`; the shared parser is `tools/words.py` (German: `tools/check.py`).

- **German** (`de/`): the original dictionary with articles, plurals, the three verb forms and their IPA, cases of
  prepositions, combinations; `de/rules/morphology.txt` the full tables (articles, der- and ein-words, pronouns,
  contractions, endings, umlaut, irregular verbs); the planner's own realizer path. Morphology drills: cases, verb
  forms, adjective endings, the plural; der · die · das.
- **English** (`en/`): forms `past/participle` for irregular verbs, `comparative/superlative`; letter rules for -s -ed
  -ing and `word` lines for the forms no rule makes (be / have / do, the pronouns, irregular plurals).
- **Spanish, French, Italian** (`es/ fr/ it/`): a noun with its article and plural, a verb with its model (`e>ie`,
  `irr`, `isc`), its irregular participle and auxiliary (`être`, `essere`), an adjective with its feminine (and the
  Italian irregular plural pair). Italian's realizer: passato prossimo with avere or essere and participle agreement,
  the imperfetto for states and habits, the congiuntivo, the clitics (glielo, c'è, se n'è andato), the articles by the
  next word's sound and their contractions, di + infinitive for the same subject. The trainer drills the Italian
  articles (il · lo · la · l').
- **Russian, Polish** (`ru/ pl/`): a noun with its gender and plural (`нескл` / `ndm` indeclinable), a verb as the
  imperfective with its perfective partner (`св` / `dk` perfective only), an adjective's irregular comparative; IPA
  with reduction and soft consonants (Russian), `ɛ ɔ` only and penultimate stress (Polish). `morph.js` declines the
  six cases in both numbers by stem class with the consonant alternations and vowel changes, conjugates (Russian two
  conjugations with the 1sg mutations; Polish -am -em -uję -nę -mę and the -ę -isz class), the past by gender (Polish
  by gender × person), the conditional, imperative, participles; `rules/irregular.txt` holds what the rules get wrong.
  The realizers: cases by role marking, the negated object in the genitive, the subject pronoun dropped (Polish),
  się / бы placement, the predicate instrumental, у меня есть / nie ma + genitive, zostać for the passive event, czy
  only with Pan, the perception clause. The trainer drills the gender of nouns whose ending hides it and the aspect
  pairs (one implementation, parametrised by language).
- **Chinese** (`zh/`): the PINYIN in the brackets (compiled to IPA with tone digits by `tools/pinyin.py`: medials as
  glides, ai ei ao ou as diphthongs, r as ɻ), a noun's MEASURE WORD after it, `|` in a separable
  verb-object compound (睡|觉: 了 goes between); measure words are entries too (POS PAR). No morphology beyond the
  measure words and the aspect particles. The realizer is ORDER and PARTICLES: the subject, the time words, the coverb
  phrases before the verb (`frames.txt` with `pre` / `post` and `…` where the noun goes), 了 after the verb for a
  completed event, 把 when an object is placed or given, 吗 or the question word in place, 因为……所以 / 虽然……但是 /
  如果……就, ……的时候 at the end of its clause, the relative clause before its noun, 很 before a predicate adjective,
  比 for comparison, 是……的 for a past passive with an agent, 着 for a state, the measure word with 这 / 一 / a number,
  们 for persons. The adverb of a bare adjective holds only before a verb (快走, 认真学习); else 慢慢, 好好, 高兴地.

Sizes: dict.tsv rows de 12,705, en 13,016, es 13,972, fr 13,744, it 15,462, pl 14,356, ru 13,960, zh 18,376; the index
11,832 concepts (N 5,913, V 2,387, AN 2,004, AV 1,076 of which 839 derived, PHR 132, PAR 101, P 57, PRE 62, NUM 47,
CON 39, INT 8, ART 6). Chinese covers HSK 1-6 except names, erhua variants and bound phrases (24 / 18 / 44 / 45 / 63 /
104 of the six levels unsaid).

## The grammar view (index.html #grammar, engine/app.js; the tab is called Grammar)

The page speaks THE LEARNER'S OWN LANGUAGE (engine/text.js: `<lang>/ui.txt`, `sk/ui.txt` -- Slovak by default, English
the fallback for a missing key; chosen in the settings, "my language", with the vocabulary asked through it); the
language LEARNED is the header's flag; one line chooses the EXERCISE -- **Words**, **Morphology**, **Syntax**, **Overview** -- and that exercise's
filters (the level, the word category's first level, the structure, the rule set, the verbs); the word modes (the
vocabulary both ways, der/die/das, the plural, gender, aspect, measure word, articles) are tabs under it. Every choice
is kept across visits (engine/storage.js: the settings `view`, `pair` = { learn, other: my language },
`speech` in localStorage and in the IndexedDB profile, stamped { t, v }, the newer wins; the answer log in IndexedDB),
and a language change keeps the kind of exercise (morphology in German -> morphology in Spanish). The welcome screen
shows once a browsing session (no name is asked: the totals only); `#panel-settings|stats|data` opens the trainer on that panel at once.

- **Words** (spaced repetition, srs.js): the level is one FREQ (1, 2 or 3), not "up to". The word asked or answered
  is SPOKEN (engine/speak.js). The category filter and the statistics use the categories' first level only. The
  vocabulary exercises show up to three example sentences of the word WITH THE QUESTION (the word marked, or a blank
  till answered; a sentence clicked is spoken): SIMPLE SENTENCES (engine/simple.js, patterns in world/simple.txt) --
  a pattern in the clause format with holes (`$FRAME` a verb's frame filled with the commonest nouns that fit, `$N`
  `$AN` `$AV` the word, `$NOUN`, `$ADJ`, `$AVKEY`), said by the language's realizer with the word asked (`say.use`).
- **Grammar** (engine/practice.js over the planner; the level is the FREQ of what is practised, the planner steered to
  a word of that FREQ; a form or structure the sentences say only with commoner words is marked "none at FREQ n"). A
  grammar sentence is NOT read aloud. **Syntax** -- a sentence with the grammar structure chosen to build again from its
  words: the words AS WRITTEN, the punctuation FIXED in its slot; a click on a word below fills the next slot, a click
  on a word in the sentence takes it back. The chosen structure stays IN FOCUS: beside it a sentence may only show the
  base morphology (present, objects, predicates, object pronouns) and time / place / manner words (ADJUNCT_RULES), a
  second clause only when the structure itself links clauses (CLAUSE_RULES: coord, that-because-if, relative,
  temporal, purpose, conditional ...; the given clause shows as dotted tiles), and never more than nine words to place
  (WORDS.max); "all structures" allows up to three structures and two clauses. Every order the language says the plan
  in with these very words is right. **Morphology** -- a sentence with one word left out, its right form among two
  wrong ones of the same word that other rules make: each language's rule sets in `<lang>/rules/forms.txt`, the forms
  from engine/paradigm.js (each language's own morph.js); the verbs switch (all / irregular) narrows it to forms the
  regular rule alone would make differently.
- **The structures a language has, and a sentence for each** (`world/structures.txt`, engine/structures.js
  `loadStructures`): one or two SIMPLE language-free example plans per structure of the syllabus, which every language's
  realizer says; `-ru -zh` after a structure's name marks a plan a realizer cannot say (no such construction, or said
  wrong). The Syntax exercise offers a language only the structures with a plan it says; it draws the planner's
  sentences first -- a word of the level, then any level (`PHASES`: the words need not be of the level where the
  structure is rare), then longer sentences -- and when none shows the structure, says a declared plan: a structure
  always has a sentence (at German FREQ 1 the planner alone found one for 16 of 66). A structure's IMPLIED ones (a
  polite request is a modal in the Konjunktiv II, a question; an indirect yes/no question a whether-clause) do not
  count against it in focus.
- **Overview** (engine/practice.js `overview`, ui.showOverview): in the card's place, the language's structures by
  stage, each with its declared example sentence, every word in the colour of its part of speech (the word looked up in
  the language's forms index, engine/wordforms.js -- the plan's own concepts first), then the rule sets of forms, each
  with one of those sentences where a form it asks stands (the form marked, by engine/forms.js formsQuestion). A row
  clicked opens that exercise on the structure or rule set.
- **Recorded data** (⋯): every answer kept in the browser, newest first, by exercise, and the whole log as JSON.

## One page, the header (index.html, engine/main.js, engine/header.js)

ONE PAGE holds the three views -- the address says which: `#grammar` (the default), `#dictionary` (or a dictionary address:
`#de`, `#de/Haus`, `#de/cat/food`, `#zh/comp/氵`), `#reading`; `#more` and `#panel-...` are the trainer's own. The trainer
starts at once, the dictionary and the reading when first shown; a change of view or of language reloads nothing (the old
trainer.html, dictionary.html, reading.html addresses redirect, their hash kept). The header: at the LEFT the FLAG of the
language learned -- a click opens the languages (langs.js `flag`, `name`; those with a `dict`), and the one chosen is
learned in every view at once (header.js `chooseLearn` -> `onLearn` listeners; the pair setting is the only record,
storage.js `keptPair` / `keepLearn`; a dictionary link into another language's entry chooses it the same way) -- in the
MIDDLE the tabs Grammar | 📖 Dictionary | 📄 Reading, at the RIGHT ☰: a popup (closed with ✕, Escape or a click outside) with
the dictionary's filters (the category, FREQ 1 2 3, print) while the dictionary is shown, then the trainer's sections: the
settings (one's own language, speech, the version), statistics and recorded data (#panel-stats, #panel-data open one) and
the sentence generator. No name is asked or shown.

## The dictionary (#dictionary, engine/dictionary.js)

A language chosen, a word typed is looked up as one types: the word itself first, then a word the typed FORM belongs
to (dem -> der · dat.m, sind -> sein · present.1pl, them -> they · pron.3pl, della -> di), then the Slovak meanings
(and Chinese pinyin, with or without tone digits) -- a PATTERN: letters from the word's start, `*` anything, the end
open unless a final `.` closes it (haus: Haus, Haushalt ...; haus.: Haus; *ung.: the -ung words; *lauf*: lauf inside).
An entry shows everything the data holds: the word with its article, IPA (pinyin for Chinese) and a 🔊, part of speech,
FREQ, category and parts, the Slovak meanings, the grammar details (gender, plural, aspect partner, participle,
comparison, auxiliary, model, measure word, combinations), "the same word" as other parts of speech (work N · práca /
V · fungovať), its MORPHOLOGY TABLE from engine/paradigm.js's cells laid out per language and part of speech
(`LAYOUTS`, rows and columns in the language's own grammar words), RELATED WORDS as links: the concept's other words,
its OPPOSITES (the `opposite` concepts' words: arm <> reich), the word family (`root`, derived adverbs included), the
words sharing a component of its `parts` or its stem (laufen <> aus·laufen, Haus <> Haus|tür -- a component counts only
when it is a word of the dictionary), the translations in the other seven languages (loaded when asked), three example
sentences (spoken on click), and a 🎤 that recognises a word said (Listening). The address hash holds language and
entry. German has a der · die · das mode (the toggle beside the search): the pattern's nouns counted and shared by
article, then listed by article (*ung. -> die 99 %).

**Pictures (engine/pictures.js, pictscenes.js, pictkit.js; concepts/pictures.txt).** A word that can be shown shows a
small 3-D scene under its meanings -- keyed by CONCEPT (`POS|ID`), so every language's word for it has the same one;
which concept has which scene is a line of concepts/pictures.txt (`AV nikdy = tl never`, `NUM sedem = count 7`). A few
reusable things (pictkit.js), flat-shaded on a canvas from one fixed camera (no library, no turning): a BOX and a red
BALL for where (auf: on it, unter: under a table, neben, hinter, in / außerhalb a glass box; um, durch, aus, zu, von
moving), a HAND (palm, four fingers, thumb, on a sleeve; since 2026-12-04 the palm a shaded ellipsoid with a wrist and
the ball of the thumb, not a box) with a case or a ball (heben, tragen, ziehen, werfen ...), a
FIGURE of limbs (stehen, gehen, sitzen, liegen), a TIME LINE with now as a pin, a CALENDAR of numbered days, 1 to 28,
in week rows with the weekend tinted, twelve small months for a year, a CLOCK, a HOUSE under the sky. For the abstract
words, FAMILIES of scenes take arguments (pictscenes.js): numbers (count 7 -- balls, tens as rods, hundreds as slabs --,
nth 3, share 3 10, piles 3 9 b, sum 2 + 3, frac 1 4, times 2, percent 25, fill 0.5), comparing (dim tall big, scale
heavy, bars up), shapes and parts (shape spiral, piece corner), states (state broken, state steep), motions of balls and
boxes (move swap, move follow, move domino: cause and effect), people (alone, crowd, queue, race; the podium), the time
line's words (tl never: crossed out, tl often: crowded with dots, tl until: a span to a flag ...), weekdays, months,
the sky's hours, logic (logic no, with, without, or, only, except) and colours (until 2026-12-04 a ball and a box -- now PLAIN PICTURES below; the rainbow's six -- red, orange,
yellow, green, blue, purple -- as white light through a glass prism fanned onto a screen, `spectrum red` only its own
ray and band in colour, `spectrum all` the whole fan for colourful, colour, spectrum; 2026-11-24). The concrete and the felt
(pictworld.js): a big FACE showing a feeling (face sad, face afraid) or one of its parts, what people say and think in a speech or thought BUBBLE (talk ask: a "?", talk idea: a
light bulb, talk agree: two ticks), the WEATHER over a house (rain, snow, storm, fog; fire, melt), the desert, a WHEEL (`thing wheel`, Rad: the game's spoked
wooden cart wheel -- iron tyre, felloe, 12 spokes, hub, assets/items/components/cart-wheel.json; `thing tyre`: its modern
tyred wheel -- tread, sidewall, rim, five spokes, hub nuts, modern/components/wheel.json; pictworld cartWheel, tyreWheel),
the FAMILY (child beside a grey grown-up,
old with a stick), BUYING and GIVING between two figures (the one the word is about in colour) and being SICK. THE PEOPLE (2026-11-22): a WOMAN wears
a blouse and an A-line SKIRT (pictworld skirt / skirted, after the game's assets/clothes/a-line-skirt.json: fitted at the
waist, curving out over the hips, flaring to a knee-length hem whose six pleats grow into soft waves -- a lathed shell
hung from the torso's lower end, the thighs it hides left out; the grandmother's longer, the bride's to the floor), her
hair long behind her head; the boards' women likewise in flat (pictflat.js frock: a bodice, a narrow waist, a waved hem
with its folds). A BABY is its own figure, not a small grown-up (pictworld baby): the head a quarter of its length, no
neck, a round belly, short chubby limbs (the beasts' ellipsoids and tapered pills), a onesie with footies -- sitting on a
blanket with a dummy (`kin baby`), or newborn, swaddled on its back in a bonnet, asleep (`kin newborn`: Neugeborene,
geboren werden). The big FACE never takes the page's ink (white in a dark theme: white brows, all-white eyes): its hair
and eyes vary with the face (`seed`, from the mood's name), the brows are the hair a shade darker, an eye is a white, a
coloured iris, a pupil and a glint, lashes near black; the MOUTH is one shape -- a line, or open: a laugh a wide D with
teeth and a tongue, surprise an O (never a line over an open mouth). The full-body figures (man, woman, the old, the
children made from them) have a HEAD of their own too (pictworld withHead): hair -- short, long down the back (sorted
behind the body), white for the old, on the head itself wherever it stoops -- and a small face on the side it looks to:
eyes with a coloured iris, brows the hair's shade darker, a smile; the groom's suit black, his face his own. The
SWIMMER (a front crawl) slants into the water: head and shoulders out of it, turned to breathe (a red cap, an eye, an
open mouth), one arm swinging bent over the water as the other pulls under it, the legs kicking; what is under the
surface drawn darker and duller but whole (a limb cut where it goes in); only a faint wake behind, no ring. The newborn
lies feet first toward the onlooker, its face up and tipped toward them, so it reads upright. The
canines of `eyemouth` are human ones: an incisor's width, a little longer, one blunt rounded cusp. Everyday life
(pictdaily.js): RELATIVES in a row, the one meant in colour (rel mother, rel siblings; a hug, a wedding), what
people DO (eat, read, cook, swim, kneel), ANIMALS of balls and limbs (turtle, rabbit) and how things FEEL (strong, dirty,
wet, dark, soft). THINGS are 2-D BOARDS (pictflat.js, pictboards.js and pictboard*.js): one flat drawing for a field of
words, each word one of its parts -- `table knife` lays the table (napkin, plate, fork -- a real one: a handle rounded at
its end, a slim neck flaring into the head, four tapered tines with round tips and round-bottomed slots, the neck and the
tines' root shaded where it bends up, pictboards.js forkOutline --, knife, spoon, cup) and lifts and
glows the knife in its own colours while the rest fades to grey; `country lake` is the lake in one landscape that also
has the river, the sea, the mountains and the bridge (parts that are scenery glow without moving); groups light several
(`table cutlery`, `country water`), marks add a sign (`body knee pain`: red jags round the knee), `all` the whole
board. The boards: table, kitchen, fruit, veg, meal; room, bedroom, office, papers, tools; clothes, gear, street,
travel; country, meadow, space; body, party, music, play, classroom, castle, town -- 24 sheets of 340 x 200, drawn
with smooth closed outlines (no steps: a carrot, a banana), open containers (a bucket, a basket), every vehicle with
both its wheels -- drawn by pictflat's `d.wheel` (a car's: black tyre, silver rim, five spokes; `{ wood: true }` an old
cart's: iron tyre, wooden felloe, spokes). WATER is never one flat colour (2026-11-22): a board's sea, lake, river, pond,
fountain or bath is filled `{ water: true }` (pictflat waterFill: a gradient lighter far off, rows of small ripples --
light crest over a darker trough, smaller toward the top -- and a few long light streaks; a stream's stroke a broken
lighter line and a sparkle), and in the 3-D scenes every face coloured `water` (the swimmer's pool, the duck's pond, the
flood, a puddle, a pot) is painted by pictkit waterFace (a gradient, ripples laid on the water's own plane so the camera
foreshortens them, streaks; seeded, so a moving scene's water holds still); under water (a fish's, the whale's: a `bg`
made by pictkit deep()) the picture gets shafts of light and the waving surface (underwater()). The plane SHAPES are a board too (`shapes star`, `shapes plane`, `shapes lines`: 32 figures,
patterns and lines drawn flat, not lying on a 3-D floor); only the solids (cube, sphere, cone) stay 3-D. PLAIN PICTURES (2026-12-04, pictplain.js): what reads as well flat as in depth is drawn in 2-D on the 340 x 200 sheet, no camera -- count (the numeral over balls in fives, tens as rods, hundreds as squares of a hundred), nth, share, piles, sum, frac, times, percent, bars, and the COLOURS: every colour a glossy ball on one sheet (`colour pink`: its ball big and ringed; `colour all`/`many`: all alike) and the SPECTRUM flat (white light through a prism into six bands, the one meant in colour). colour and spectrum are one scene each (pictures.js WHOLE). EVERY FIGURE has a face (pictkit figure: two eyes, a mouth, tagged `plain`; withHead swaps it for a person's). An ANIMAL's shapes are drawn in one flat colour each (pictkit `even`, no per-shape gradient) and near shades of one body merged (pictbeasts evenColours: within 60 summed channels of a commoner one), so trunk, neck and head read as one body; only a part clearly on the far side is darker. THE SCENES VIEW points into its picture (pictures.js hitMap: each word's picture drawn small and still, a pixel the word whose picture there differs most from the per-pixel median and is the more colourful; the ground the scene's own word -- `fruit all` Obst, the plain `beast fox` -- else the whole scene unlit), and an entry's picture clicked opens its scene there, that word lit. MORE BOARDS (2026-12-04, pictboardmore.js), each thing plain geometric parts (a body an ellipse, a leg a rounded bar, a rope a curve): `minerals` (a shelf of 28 samples -- ingots stamped with their symbol, ores, gems, rocks, clay, peat, wax, tar), `riding` (stable, horse and tack, the rider with spur and whip), `fishing` (angler on a jetty with rod, reel, float, hook, bait; a fishing boat with fisherman and net) and `landforms` (35 small framed views, the coasts seen from above as on a map); pictboardwork's `worker` is shared for their people. The COUNTRIES (pictflags.js): a flag waving on a
pole (`flag DE`), its man or woman holding it up (`nation SK f`) -- the MAP's flags (../map: flags.js, data/flags/*.txt), copied
by tools/syncflags.py (engine/flaglib.js, concepts/flags.txt: only the flags used and the parts they name), drawn once onto a
canvas and laid on the cloth's strips as a texture (pictkit's face `tex`). The ANIMALS (pictbeasts.js, `beast tiger`):
the GAME's own species (../multiverse: assets/creatures, sculpted bodies), baked by tools/syncbeasts.mjs (its creatures.js
+ bodyspec.js sculptOf, run in node) to ellipsoids, tapered pills and flat faces in the rest pose, concepts/beasts.json
(only the species used); their COATS (stripes, bands, giraffe patches, rosettes, tabby) are the game's shader patterns
ported to JS (engine/coatpat.js) and painted per pixel, once, into the shapes they cover (pictkit coat()); sea animals
float in open water (a shape the game carves from below -- a turtle's shell over its plastron -- is baked as the dome
left above the cut). Where the game has no good one (snake, mouse, insects) the hand-built `animal X` stays. A species' named VARIANT is baked
as VARIANT-SPECIES (`beast polar-bear`: assets/creatures/mammals/bear.json's `polar`, creatures.js dressed --
syncbeasts variantOf); the polar bear was a hand-built `animal polarbear` until 2026-11-22. A body's procedural
`sculpt.coat` -- a porcupine's banded quills, a hedgehog's or an echidna's spines, an emu's and a cassowary's shaggy
plumage, a marmot's and a dormouse's bushy tail -- is not shapes but quills the game sows on its meshed surface
(bodymesh.js sowCoat); syncbeasts coatOf builds the body's shape with the game's own buildShape (node, ~1 s a
species) and reads every quill back from that mesh as tapered pills, one a colour band (the near coat up to 1200
quills, else the far one); the spines are tagged `quills` (`beast porcupine quills`). Until 2026-11-22 no coat was
baked: the porcupine showed only its neck crest, the hedgehog and the echidna were bare. A PAINT wider than the tube
it colours (a dormouse's pale tail tip, a marmot's, an otter's: the game shows it only where it meets the tail) is
baked as a colour band on that tube (syncbeasts tipBands) -- drawn whole it was a ball on the tail's end. The SOLID
coats -- the markings the game lays in the rest pose's space: 38 anteater, 39 skunk, 41 orca, 44 badger, 45 weasel,
60/61 seal, 62 walrus, 63 lynx, 64/65 panda -- are ported in engine/coatpat.js for their markings (the fur's fine
strands left out); until 2026-11-22 they were dropped and the orca was all black. pictkit coat() lays a coat over its
shape grown by 0.9 px, so the seams of the sixty short pills of an orca's white belly do not show; a shape too big
for 250 000 cells is painted coarser instead of left bare. THE WATER'S EDGE: the water animals not drawn in it
(pictbeasts WET -- duck, swan, pelican afloat; flamingo, heron wading; otter, beaver, hippo, crocodile, frog on a
bank; penguin on ice) stand on rippled water under a pale blue (SHORE), not on the card; the water board (pond, sea
floor) is `bgLit`: its water never greyed whichever animal is meant. The
bake also TAGS each shape with its body part (the game's bone and the shape's id: tail, wing, beak, horn, antler, tusk,
teeth, trunk, mane, quills, udder, teat, hump, hoof, claw, paw, snout, fin, ear, head), so `beast fox tail` lights the
tail and greys the rest (`coat`: all but the hard parts -- fur, plumage, scales; `feathers`: wings and tail). An animal's
SOUND (`cry dog loud`) is the animal with a speech bubble from its mouth -- the animal says which sound, the bubble only how
(! loud, ♪ song, ~ soft, sss, zzz, grr, …), so it holds for every language. The FEMALE and the MALE (`beast lion f`,
`beast horse m`): the animal with ♀ / ♂ in a badge in the picture's corner (pictures.js sexSign, drawn as strokes), a
lioness without the mane, a hind without antlers. The FAMILY (`young dog`, `young cow+ox`: mother and father of other
names): ONE scene per species -- the mother ♀ and the father ♂ side by side, the young one small in front -- and every
word of it lights its own member in its colours on a lit patch of floor, the other two grey with grey signs (`young
cow+ox` Kalb, `young cow+ox f` Kuh, `young cow+ox m` Stier; Fohlen/Stute/Hengst, Lamm/Schaf/Widder, Küken/Henne/Hahn,
Ferkel/Sau/Eber, Kitz/Bock, Hündin, Kater -- the scene table gathers them: sceneKey drops the last argument). The young one -- the mother's kind without
what only grown ones carry (antlers, horns, tusks, a mane), a chick in yellow down (DOWN) -- for šteňa, mačiatko, žriebä,
teľa, prasiatko, jahňa, kuriatko. A small lit PART (whiskers, teeth, a claw, an udder: its bounds under a fifth of the
animal) brings the camera nearer it, the rest cut by the frame; lit whiskers drawn thicker. SNAKES (the game lays them
straight) are bent into an S on the ground, thicker, seen from higher up (coil). BIRDS stand: the fliers the game first
modelled only aloft (eagle, falcon, buzzard, owl, parrot, hornbill and their kin) are baked folded and perched as the game
perches them (syncbeasts.mjs perched: PERCHERS' fold, squeeze, pitch) and set down on their feet (body(): `up`). A FISH's
trunk (trunk0..19, ellipsoids the game blends smooth) is baked as one tapering tube (smoothTrunk) -- not a ribbed body;
whiskers and mane locks as root, middle and tip (thin). The 128 species added 2026-11-21 (cheetah to tree frog: every
animal word of life/animals) were first the game's KIN (a near species re-coloured and resized) and were then each REBUILT
as its own model (multiverse tools/creaturegen/rework: a jerboa is a jerboa, not a small kangaroo). INSECTS are 3-D too
(2026-11-21): 63 game species (rework/insects, rework/winged: `kind: parts` bodies) replaced the `bugs`, `crawlers` and
`fliers` boards' animals -- `beast ladybird`, `beast stag-beetle`, `cry cricket song`, `beast longhorn-beetle antenna`,
`beast ladybird elytra` (syncbeasts PARTS `antenna`, `elytra`); the boards keep the things (cobweb, anthill, honeycomb,
termite mound, snail shell, pests, tapeworm). For those `parts` bodies the bake FITS PAINTS (fitPaints): a paint
ellipsoid larger than the body it colours (a wasp's band, a ladybird's spot) would stand out as a disc, so each is made
the patch of its host's surface inside it (an ellipsoid's or a sweep's surface in cells, cut 2 x 2 at the paint's edge)
-- and a patch whose cells all face one way (a spot) one flat ellipse lying on the skin, a ring round the body cells;
a sweep's `bands` (a caterpillar's rings) cut its chain into coloured pieces; fins built as `membrane`s are drawn (their
triangles; wing skins not). A `bug` is seen from higher up (pitch 0.55), framed by its width and depth (spread wings),
its shadow smaller and lighter -- and `ground()` scales shade()'s fixed 4 cm offset down for animals that small. (Not
for the mammals: their paints lie on field-blended hidden ellipsoids -- fitted, the pronghorn's white flank vanished. The badger's, skunk's and orca's whites are coat patterns the picture port lacks: still dark.)
`animalthings` (cage, leash,
bowl, kennel, pen, shelter, fish bone, eggshell, clutch, roe, the three kinds of feather). Pictures are shown 470 wide (were
340; drawn at 1.4x the screen's pixels so they stay sharp -- pictures.js dpr). A GROUP (`herd wolf 5`: a pack, a herd, a
flock, fish a shoal, dragonflies in the air; `herd lion+wolf+bear+fox`: one of each kind for a class -- beasts of prey,
rodents, reptiles -- side by side, their sizes softened so a frog is still seen beside a horse). The RANKS (`taxa genus`,
flat): Regnum Animalia down to Species Panthera leo, a ladder narrowing downwards, in Latin, the word's rank lit; one
scene, like the solids (`solids cone`: all ten bodies on one floor, the meant one coloured and rising) and the boards. The rule in every scene: what is meant
is red (a ball) or teal, the rest grey. A scene that moves plays its recorded motion in a loop while on the screen
(still for reduced motion; a click starts it again). OPPOSITES side by side: a word whose opposite (the `opposite`
column, concepts/opposites.txt) has a picture of its own shows both, left and right -- always in the same order, whichever
word is looked up (the specs sorted: `fill 0` left of `fill 1`) -- its own side framed in the accent colour, the other
grey and faded (pictures.js oppositeOf: one of the same scene family first; not for `dim` and `scale`, whose scene
already holds both sides with the meant one lit). The TRAINER shows the word's picture too (app.js askWord, ui.js
showPicture): under the question of every word drill -- both directions of the vocabulary, the articles, the plural --
since a picture is the meaning, never the answer's spelling. tools/pictures.html shows every scene used, with its concepts
(`?t=0.5` the moment, `?only=tl never,count 7` any specs, `&big=1`, `?pairs=N` the opposite pairs; a hovered scene plays); tools/checkpictures.mjs checks the mapping (every
spec draws, every concept exists) and counts it.

**Chinese characters (engine/hanzi.js, zh/composition.txt).** The composition file gives each character its components
in the order they are written (`的:白|勺`; `|` left to right, `/` top to bottom, `+` one over or inside the other), down
to radical forms (扌 氵 亻) and strokes (the CJK stroke characters ㇐ ㇑ ㇒, or a stroke count for a part not broken up:
`豕:7`, `⺀:2`). From it: a character's components and STROKE COUNT (the sum over the sequence as written -- 心 has ㇔
three times) and, the other way, every character a component is written in, directly or inside one of its components
(木 in 相, so in 想). A Chinese entry lists its CHARACTERS: each with its layout (every component a link), its stroke
count and "in N characters · in N words". A component opens the COMPONENT VIEW (`#zh/comp/木`): its dictionary entries
if it is a word, its composition one level down, the characters it is in (direct ones first and bold, those through a
component lighter; glossed with pinyin and meaning when they are words), and the dictionary words containing it. A
character or component typed in the search gets a "component" row above the words. The 部件 toggle beside the search
(`#zh/comp/`) is the INDEX OF COMPONENTS by stroke count, the most used first (with how many characters have each) -- the
way in for a learner who sees a character and knows only its parts. Composition covers ~2,350 characters (the commonest
first); a character without a line has no characters section. A character that is no word of its own (子 in 桌子) and a
component that is no character (氵 丨) take their MEANING from `zh/chars.txt` (`子 [zǐ] = dieťa, syn, ... -- note`, a
line per reading; 2,513 characters, Slovak): the gloss beside it in the lists, the tooltip of a component link, the
meaning lines of its component view, the search's component row.

## Example sentences from books (engine/books.js, tools/books.py)

Below the made sentences a dictionary entry shows sentences of PUBLIC-DOMAIN NOVELS with the word (2026-12-06, de en es
fr it ru): `LANG/books/STEM.txt`, a plain text file a book (the user's wish, 2026-12-08: single files, no gzip), one
sentence a line, opened by `#<TAB>title<TAB>author`; `LANG/books/list.txt` names them in order (the page loads a
language's all the first time a word asks and joins them). NO INDEX: one regular
expression of every form of the word (the paradigm's, plurals, `forms`; a German noun by its capital, a split verb not)
over the whole text, 5-40 ms. Of the sentences found (a common word's: an even sample of 800) those of 4-28 words whose
words the dictionary mostly knows (80 %, a name inside no fault: no dialect, no page of names), the best length 6-16,
the books in turn; three, "show more" three more; the count of all; a click reads one aloud (each word's sound: the
dictionary's, else the letter rules). The books: `../language/books/LANG/*.txt` (README.md there: sources);
`python3 -I tools/books.py [LANG]` cleans them (Gutenberg's hard wraps, Winnetou's page numbers, footnotes and words cut
at a page, illustrations, editors' brackets, headings; Low German in Grimm and French in War and Peace left out), then
tools/offline.py. pl, zh, sk have none yet.

## Reading (#reading, engine/reading.js)

A text pasted in a language is shown word by word as soon as it is pasted or when typing pauses. A word under the mouse
shows the dictionary words it is a form of (läuft -> laufen present.3sg, ogrodzie -> ogród loc.sg), their meanings and
IPA, with a 📖 into the dictionary; a click says it -- the form's own sound where it is known, else the base word's;
each paragraph has a 🔊 that reads it whole. French and Italian tokens are cut at an elision apostrophe (d'un -> d' + un);
Chinese text is cut into dictionary words by the longest match. A word the dictionary does not know is grey. The text
is kept in localStorage.

**The forms index** (engine/wordforms.js, shared by the dictionary and the reading page), built once per language:
every entry's word, plural, given forms and paradigm forms (engine/paradigm.js; a separable verb's finite part alone is
left out); the German article, der-word and ein-word tables and contractions (de/morph.js); the Italian articulated
prepositions (it/morph.js contract), au/aux/du/des, del/al and the elided forms (d', l', qu', dell' ...); pronouns and
determiners declined as adjectives (Slavic P entries through the AN paradigm, Romance -o pronouns through adjForm);
and the realizers' own closed-word data (`pron`, `det`, `wh` lines of `<lang>/rules/neutral.txt`: I/me/my,
mon,ma,mes, este/esta/estos). Not made yet: German ordinals' forms, Polish and Russian possessives where the base
pronoun is missing, English contractions (don't, it's).

## Listening (engine/listen.js, engine/listen.json, engine/listen_net.json)

A spoken word recognised among a language's dictionary words from their IPA alone: no templates, no speech service.
The recording is described a 10 ms frame in RELATIVE terms a voice keeps whoever speaks: its loudness against the word's
peak and against its own syllable, how periodic it is (the voice on), the SHAPE of its spectrum (10 mel bands 100-7500
Hz, less their mean: how the energy is spread, not how much) and how that shape changes. Every word's IPA (speak.js
`parse`) becomes a CHAIN of speech-sound classes -- one a sound of German (15 vowels, m n ŋ l r j f v s z ʃ ʒ ç x h, a
stop as its closure and its release at the lips, the ridge or the velum, silence); another language's sounds are read as
the nearest (θ as f, ʂ as ʃ, a vowel by its formants) -- each with a least length. The recording is aligned to every
word's chain (Viterbi: a sound lasts as long as the frames fit it, a little a frame past its least length; a sound may be
left out at a price -- h, ʔ, ə, the German r cheaply, a full vowel dearly). Two checks on top: the SYLLABLES counted in
the recording (the peaks of the voiced loudness, 3 dB over the dip between, 70 ms apart; right within half a syllable for
83 % of words) against the word's -- each one too many or too few costs --, and a commoner word (its FREQ) a little
likelier. The nearest words are listed with their share of the score, the best first.

The classes' PROFILES (engine/listen.json, 300 KB, in the offline copy) are measured on real voices:
`tools/listen_fit.js` on the Berlin emotional speech database (emodb.bilderbar.info, free: 10 speakers, 5 men and 5
women, 535 acted sentences, phone labels), each recording also heard through a random cheap microphone (a bass cut, a
tilt, noise) -- a class is a mixture of up to three Gaussians over the features. `tools/listen_eval.js` cuts the words of
two speakers' sentences (a man's, 03, and a woman's, 16) that the fit left out and recognises them among all 13,950
German dictionary words: words of two syllables or more top-1 25 %, top-5 40 %, top-10 49 % (the man 34 / 53 / 59 %, the
woman 19 / 30 / 42 %); through a simulated laptop microphone 20 / 34 / 40 %; about 120 ms a word. Words cut from acted,
running speech are harder than one word said alone into the 🎤. The recogniser it replaced (the synthesizer's MFCC
templates matched by dynamic time warping) found 0 % of them, top-5. The 🎤 records PLAIN sound: the browser's noise
suppression and gain control (on by default) clipped words' starts and wiped s, z, ʃ, f -- through them, with a fake
microphone playing the corpus words in Chromium, sagen came out verringern, heute Gründer, Platz Plan; plain, the page
lists what the file itself gives. But plain, a laptop microphone's own start comes through: it opens at full scale and
drifts back over 0.8 s (measured in Chromium), which counted as speech, and 0.6 s of quiet after it ended the recording
before the word; a click in the room did the same. So a 60 Hz high pass, the first 250 ms not heard, and speech two
chunks (85 ms) in a row 20 dB above the room. The sound comes to 16 kHz through a windowed-sinc low pass. The shares shown are
fitted (with the network e^-Δcost / 1.4: a word shown 40-60 % was right 50 % of the time, 80-100 % 96 %).

THE NETWORK (engine/listen_net.json, 500 KB, in the offline copy). One frame alone does not show a glide into a vowel,
lips closing, a burst; a small network trained here from scratch judges each frame from 21 frames around it (0.2 s): 21 x
37 features -> 320 -> 320 (ReLU) -> the 38 classes, 363,000 weights kept as int8 (a scale a unit), its cost a class's
-(log posterior - log prior) x 0.2. Data: the corpus, and VoxForge's German (voxforge.org, GPL: 345 speakers reading
prompts at home into their own microphones, 24,683 recordings, 32 h), each also through the cheap microphone -- 65 h.
The text read becomes IPA by espeak-ng (`tools/listen_voxforge.py`) and the frames' classes come from the engine's own
aligner (`forceAlign`; `tools/listen_data.js`): first judged by a network trained on the corpus and 850 of the
recordings, then aligned again by a better one (13 % of the frames' classes changed). Two speakers read 39 of the 65 h,
so an epoch takes at most 3 h of any one voice (`tools/listen_train.py --cap`, numpy: 8 epochs in 67 minutes on this
laptop; aligning everything takes about 2 hours, measuring it anew -- `again` -- 35 minutes). Frames of 12 speakers left
out: 75.4 % given the right class. The corpus test above: top-1 50 %, top-5 69 %, top-10 77 % (the profiles: 25 / 40 /
49); the learner's 19 words below: 9 right first, 15 in the top five, 16 in the top 30 (the profiles: 4 in the top five,
the middle rank 720); 8 times sleep (English, German's classes): first 4 times, in the top three 6 (ranks 1 2 1 1 3 1 40
16; the profiles: 41 to 1333). About 130 ms a word, the network 50 of them.

What made it better (each tried on the same data, 4 shorter epochs, 1 h a voice, against the step before):
- 13 features more a frame (FEATURES lo hi hc hs on f0-f7: the voice under a closure or a hiss, where a hiss sits, a
  burst's sharp rise, the formants in finer bands; the profiles keep the first 24): frames 72.0 -> 72.8 %; m 36 -> 51 %
  right, v 37 -> 51, the k burst 47 -> 55, ʃ 81 -> 86 (o 50 -> 39, e 51 -> 47 lost); corpus top-1/top-5 44/69 -> 47/71
  %; sleep's ranks 4 5 19 16 79 10 28 13 -> 4 4 7 6 35 3 21 9. z still taken for s a quarter of the time (much of the
  south says s), ŋ for n.
- 320 units a layer, not 256 (275,000 -> 363,000 weights): frames 73.2 %, corpus 48/71 %, the learner's top five 12 -> 14.
- aligned again by that network: corpus 48/71 -> 50/74 %, the learner's right first 6 -> 8.
- Tried, not kept: a room's echo in 7 of 10 microphone copies (Schroeder reverberation, 0.15-0.6 s): the corpus 50/74 ->
  48/71 %, sleep worse, the learner's words a little better -- no clear gain.

THE LEARNER'S VOICE. On a learner's own 19 words (a laptop microphone in a room) the corpus profiles did far worse than
on the corpus: right first 1, in the top five 4 -- Abend at rank 2384 under Hund (the vowels near a tie, the breath before
the word an h, the voiced b no closure). So the page learns the voice: the word opened after a 🎤 (a result clicked, or
searched for when it was missing) is a sample -- its frames aligned to the word's chain -- kept in localStorage
(`dictionary:my-voice`, the last 40, about 4-15 KB each), and the profiles move toward the samples: one shift for all
classes, then each component's mean (MAP, 20 frames of prior). Learned on that learner's first 12 words, the same words
said again rose from 1 to 4 of 7 in the top five (Abend 1244 -> 5, Wasser 1856 -> 1); on 5 words never learned (from 7
others) it was mixed (Fenster 340 -> 3, vielleicht 30 -> 9; Brot 2 -> 30) -- few samples move few sounds well. With
the network the samples move nothing (yet; they are still kept): one shift of the 24 features learned through it on the
samples (by its gradient) lifted German words said again (learned on 5 others: ranks 12 18 4 13 -> 12 4 4 5) but sank
sleep a little and costs seconds of the page a word; shifting by the samples' mean frame instead threw Minimum to 6530.
Not heard: Chinese tones (no pitch feature yet) and
the vowels' finer qualities beyond the class the frame fits.

## Speech (engine/speak.js, `<lang>/rules/speech.txt`)

One formant synthesizer says every language: the SOUNDS are shared, the IPA comes from the dictionaries (a noun's
article from the dictionary's own ART entry). What differs between languages is DATA, the PROSODY in
`<lang>/rules/speech.txt`: the rhythm -- `stress` (German, English, Russian: the stressed syllables keep the beat, the
unstressed ones squeezed toward feet of one length) or `syllable` (Spanish, French, Italian, Polish, Chinese: every
syllable pulled toward one length) with `even` saying how far --, `long`, `stress` and `unstressed` (a vowel's length
by stress), `final`, `pause` (ms between words), `accent` and `range` (the pitch on a stressed vowel, its fall over a
statement; a question rises), `aspiration`, `say X = Y` (a symbol's sound), `tune KEY = value` (a language's finish:
Chinese eases its tones over 50 ms), `weak = ...` (the words that carry no stress in a phrase).

A word's IPA is the dictionary's; a form the dictionary has not is read by the language's LETTER RULES
(`<lang>/rules/sounds.txt`, engine/sounds.js: `suffix` rules for regular endings, `letters` rules reading the spelling,
`stem ENDING = ...` rules carrying a dictionary word's stress, `stress = penult`, `word X = IPA` for forms no rule
makes). In a sentence (speak.js `phrase`) the weak words carry no stress, a content word without a mark gets one, a
stretch of more than `run` syllables without a beat gets a half stress; the evening-out of the rhythm is bounded (a
vowel .8 to 1.25 of its length). The listener's TEMPO scales every sound and pause on top of the language's `slow`.
Voiced friction is pulsed by the glottal cycle; the glottal source is scaled by 275/f0 so a man's voice stands as
strong against breath and friction as a child's. `ʲ` is a palatalised consonant (place toward the palate, a short j
into the vowel); `ʰ` an aspirated stop; a TONE DIGIT 1-5 after a Mandarin syllable gives its rime a pitch contour (two
third tones in a row said as 2 + 3; a toned rime lasts at least 130 ms). The voice's FINISH is one table, `TUNE`
(`speak_ab.html` the A/B bench). Since 2026-12-04 it is the OLD voice again, by ear (the bench's D then): a sharper
glottal pulse, brighter, no jitter, filters retuned every 5 ms, no nasal zero (`nz` 270). The smooth finish of
2026-10-15 (raised-cosine closure, 1 ms retuning, longer glides, slight jitter, the zero at 450 Hz) is kept as `SMOOTH`,
the bench's D now. Nasal vowels (French ɑ̃ ɔ̃ ɛ̃ œ̃) by a Klatt pole-zero pair (a nasal pole at 270 Hz, the zero moved to `nz`).
Clarity is measured, not guessed: h/hnr2.html (voice over noise), h/ratio_check.html (rhythm), Whisper closed sets
(intelligibility) -- the ear still judges.

### The natural voice (engine/stimme.js, since 2026-12-06)

German is said by default with a REAL SPEAKER's sounds: every diphone (the middle of one sound to the middle of the
next -- the glide between them as he said it) cut once from Thorsten-Voice (Thorsten Müller, CC0, openslr.org/95; 3704
sentences read for speech synthesis, `../../language/thorsten/`, not in the repository). The engine's own ear lines the
recordings up sound by sound (listen.js `forceAlignSounds`, the network judging the frames); of each pair's instances
the one whose two middles are most like those sounds' usual middles (24 log-mel bands), at his usual pitch, is kept --
so any two units meet in a steady middle. Two more of a pair where a word said alone needs them: with its vowel
stressed (`A B|s`: not a weak syllable's reduced vowel) and with its second sound a word's first (`A B|w`: an onset
fully said; a word's first sound after a silence is taken from these first). Each keeps its PITCH MARKS (one a glottal cycle: a normalised-correlation
tracker, the low-passed wave's peak; inside a vowel or m n ŋ l j the cycles it missed filled in at the neighbours'
period -- a missing cycle there is said as hiss) and 15 ms beyond each end. Speaking (TD-PSOLA): the formant voice's
TIMING and TUNE (speak.js parse, timing, the language's prosody: declination, accents, the question's rise) and each
unit mapped onto it, half by half; a grain a glottal cycle (two periods, Hann) added where the new pitch wants its next
cycle, hiss in 5 ms grains with a little jitter (stretched noise never repeats); around each join both units sound over
up to 15 ms each side; the speaker's own small pitch movements kept at a third (micro-prosody). Woman and child: the
grains also resampled (VOICES.scale: a shorter throat's resonances) at their pitch. A silence the corpus has no unit
for (its clips are cut close) takes the sound's own half of another unit (a voiceless stop's closure next to it first).
de/voice/stimme.ogg (Opus, 16 kHz) + stimme.json (1639 units, 1127 pairs, the marks): 0.9 MB, loaded and decoded in the background when
the language is set (speech.txt `natural = de/voice/stimme`); until then, or with the setting "synthetic", the formant
voice speaks. 1.3 ms a word (the formant voice 7-8 ms), ~15 MB in memory.
Measured (Whisper base, 10 sentences + 10 words; listen.js among all 13757 German words, 150 random words): Whisper
word match .57 against the formant voice's .15 (woman .76/.36, child .80/.33 on the sentences; nearly every sentence
word-perfect); the ear's top 1 56 % / top 5 80 % against 45 / 66 %. A word ALONE is hard for Whisper whoever says it:
40 words cut from the speaker's own sentences (real speech) 13/40 exact, the natural voice 9/40, the formant voice 2/40.
Rebuilding: `python3 -I tools/stimme_list.py CORPUS LIST.tsv`, `gjs -m tools/stimme_align.js LIST.tsv ALIGNED.tsv
engine/listen_net.json` (~20 min), `python3 -I tools/stimme_build.py ALIGNED.tsv ../language/stimme_raw/de` (numpy; ~20 min),
`python3 -I tools/stimme_pack.py ../language/stimme_raw/de de/voice` (seconds).
PACKED (2026-12-06, user: "16kHz + Opus"): the build writes raw 16-bit samples (stimme.bin, 3-14 MB a language; kept,
not shipped, in ../language/stimme_raw/LANG); tools/stimme_pack.py resamples them to 16 kHz (speech has 0.02 % of its
energy above 8 kHz) and codes them as Opus at 32 kbps (ffmpeg libopus, soxr: decoded back sample-exact in place and
length), the units' sample counts and marks rescaled. All eight voices 57 MB -> 6.4 MB. Whisper hears no difference
(German .72/.46 raw, .68/.50 at 32 kbps, .74/.51 at 24 kbps -- within its own wobble between runs). loadStimme decodes
with an OfflineAudioContext at the voice's rate (a browser that cannot decode Ogg Opus: the formant voice speaks);
it still reads a raw stimme.bin where a voice has no codec. A German rebuilt from the realigned corpus
(thorsten/realigned.tsv) scored lower (.66/.37) and was not taken.
speak_ab.html: N the natural voice.

OTHER LANGUAGES (2026-12-06): the same engine and units, one speaker each, `natural = LANG/voice/stimme` in the
language's speech.txt (offline.py takes every `*/voice/stimme.*`). English: CMU ARCTIC bdl (an American man, 1127
sentences, festvox.org; his vowels under the dictionary's British names); Polish: MC Speech (Mateusz Czyżnikiewicz,
CC0, 3500 of its sentences); Italian: M-AILABS (a man reading LibriVox books, BSD-style licence; 3500 sentences, via
z-uo/male-LJSpeech-italian); Spanish, French, Russian, Chinese: CSS10 (LibriVox readers; 1600 sentences each, via
the ayousanz/css10-ljspeech-multilingual mirror, whose metadata.csv has no ids -- paired by order with its
audio_durations.csv within a language: the counts match and text length follows duration, r .85-.89 in every book).
`tools/stimme_list.py CORPUS LIST.tsv "" LANG`: espeak-ng's reading, rewritten to the dictionary's symbols (`LANGS`:
English oʊ as əʊ, the flap as t; Polish ʃ ʒ as ʂ ʐ; Italian and Spanish diphthongs as vowel + glide or two vowels,
espeak's reduced or open e i u as the dictionary's plain ones; French yi as ɥi; Russian ы as ɨ, ш ж retroflex, the
unstressed о а as ɐ) -- checked by comparing the symbol sets of the corpus and the dictionary. The ear is German's,
so its lining-up in another language is rough (an English θ or ɹ given a single frame): `tools/stimme_realign.py
ALIGNED.tsv REALIGNED.tsv` learns the speaker's own sounds from that first try (two states a sound, a Gaussian over
13 cepstra and their deltas each, a pause model) and lines every recording up again by Viterbi, three rounds -- also
those the ear could not line up in full. English, Whisper base word match on 12 corpus-style sentences: the ear's lining-up
alone .74, realigned .85, the formant voice .70; on 12 of the dictionary's phrases .42, realigned .65, the formant .46. Polish .56 against .19
(phrases .30 / .08); Italian .65 against .37 on sentences, .75 against .38 on phrases (3500 recordings, after the lister stopped losing
those starting with a dash); Spanish .73 against .46, phrases .65 against .17 (1591 recordings). French .54 against .23,
phrases .42 against .23 (1573 recordings). Chinese .53 against .13, phrases .31 against .07 (1551 recordings, a woman;
the characters read by the longest word zh/dict.tsv or HSK knows, tools/pinyin.py; Whisper scored by characters). Russian .37 against .24,
phrases .17 against .10 (1591 recordings; its soft consonants -- tʲ, lʲ ... -- units of their own: stimme_align.js writes the ʲ,
stimme.js asks for tʲ and takes t where the corpus has none; espeak's ч tʃʲ and щ ɕ written as the dictionary's tɕ, ɕː).

## Tools and the data pipeline

- `python3 tools/words.py LANG [--compile]` reads a language's topic files against the index, reports what it leaves
  unsaid, writes dict.tsv (derived adverbs included); `python3 tools/compile.py` the same for German (tools/check.py
  the reader); `python3 tools/concepts.py` checks the index (every sense glossed, the German coverage).
- `python3 tools/offline.py` writes offline.json (the file list of the offline copy); `tools/order.py` ranks a
  language's words by its Leipzig corpus (`../../language/<lang>/`, not in the repository) into order.tsv.
- `gjs -m tools/listen_fit.js CORPUS [SPEAKERS-LEFT-OUT OUT.json]`, `gjs -m tools/listen_eval.js CORPUS SPEAKERS
  PROFILES.json [mic]` -- the listening profiles and their evaluation (gjs runs the engine's ES modules without node).
- Data is written in batches by Sonnet helpers from briefs: a batch's lines are checked with the shared parser and
  merged into the concept's topic file at the end of its section; concept proposals (`@ POS ID -- note`) are unified to
  one ID per function before they enter the index. The scratchpad holds the briefs and the mergers (mk_in / valw /
  merge_pos / apply_review / apply_grammar).
- Headless checks run pages in Chromium through the DevTools protocol (scratchpad h/tdrive.py URL JSFILE): the test
  pages, the dictionary and reading checks, the gap check (the top 1,000 corpus words a dictionary knows nothing of).

Seeds: `../lang-data/` (4,573 concepts in 8 languages with IPA, function words, spelling rules), the user's own
`~/store/welle/languages/` lists, the Leipzig news corpora, the HSK 1-9 word list.
