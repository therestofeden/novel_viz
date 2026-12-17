import { normalizeForSearch } from "@/lib/utils";
import { isMustRead } from "@/lib/must-read";

/**
 * THE CLASSIC LIST — NovelViz's second-tier editorial canon.
 *
 * Curated 2026-07-14 by "The Librarian" (Lindy-filtered, A-tier): excellent,
 * high-density, unmistakably canonical books — the tier directly below
 * Must Read. Must Read is "unmissable"; Classic is "clearly earns its place
 * in the canon, but not foundational-canon in the way S-tier is." Same
 * Lindy discipline as Must Read (fiction: hard survival test; non-fiction:
 * proven relevance, hype-cycle and replication-crisis casualties screened
 * out the same way — no repeats of the "no Sapiens" logic here either).
 *
 * Mutually exclusive with Must Read by construction: nothing below
 * duplicates a MUST_READ title, and getClassic() double-checks against
 * isMustRead() at lookup time so the two stamps never both fire on one book.
 *
 * Ratio: fiction-heavy, same inversion as Must Read (NovelViz is novel-first).
 * A handful of authors already in Must Read appear once more here where a
 * second work is independently canonical (Austen, Woolf's contemporaries,
 * Steinbeck, Hemingway, Camus, Morrison, McCarthy, Dostoevsky, García
 * Márquez, Ishiguro, Baldwin) — mirrors the precedent Must Read itself set
 * for Tolstoy/Dostoevsky/Kafka/Woolf/Nabokov. Breadth was favored over
 * depth everywhere else: one entry per author by default.
 *
 * 2026-07-15 (daily curation pass): added six titles closing a real gap —
 * the ancient-epic tradition was Greco-Roman-only (Iliad/Metamorphoses/
 * Aeneid) with no Mesopotamian, Old English, Persian, or Indian epic
 * represented. Added Epic of Gilgamesh, Oedipus Rex, Beowulf, The
 * Shahnameh, The Ramayana (fiction) and The Federalist Papers
 * (non-fiction, closing a gap in the political-philosophy cluster
 * alongside Two Treatises/Social Contract/On Liberty/Democracy in
 * America). All six clear the same Lindy bar as the rest of this list;
 * none were close calls. Oedipus Rex is arguably Must-Read-caliber given
 * its influence, but the established precedent (even the Iliad sits in
 * Classic, not Must Read) argues for calibration consistency here —
 * flagged for Stefano if he wants to consider a Must Read promotion.
 *
 * 2026-07-16 (daily curation pass): added six more titles closing three
 * separate gaps. Fiction: The Mahabharata (companion to the Ramayana added
 * yesterday — kept distinct from the Bhagavad Gita in Must Read, which is
 * technically one chapter of it, because the reading experience and genre
 * are entirely different: epic narrative vs. philosophical dialogue),
 * Romance of the Three Kingdoms (completes two of China's "Four Great
 * Classical Novels" already present — Journey to the West, Dream of the
 * Red Chamber), Njal's Saga (the Old Norse saga tradition had zero
 * representation), and Dom Casmurro (Lusophone/Brazilian literature had
 * zero representation — Machado de Assis is Lindy-proven and a direct
 * influence on the Latin American writers already on this list). Non-
 * fiction: On the Nature of Things (Lucretius — ancient philosophy/proto-
 * science, no Epicurean atomism anywhere on either list) and On War
 * (Clausewitz — military/strategic theory was a total gap; still the
 * reference point every strategist argues with, not around). All six
 * clear the Lindy bar with room to spare; none were close calls.
 *
 * 2026-07-17 (daily curation pass): seven titles, resolving both gaps
 * explicitly flagged on 2026-07-16 plus three newly identified ones.
 * Fiction: Water Margin (Shi Nai'an) — the fourth and last of China's Four
 * Great Classical Novels, completing the set alongside Journey to the
 * West, Dream of the Red Chamber, and Romance of the Three Kingdoms;
 * The Lusiads (Camões) — Portugal's national epic, closing the Iberian
 * gap in the epic-poetry cluster (Aeneid/Shahnameh/Orlando Furioso);
 * A House for Mr Biswas (Naipaul) — anglophone Caribbean literature had
 * only Wide Sargasso Sea's British-canon-adjacent angle; this is the more
 * distinctly Trinidadian epic, and the book that won Naipaul his Nobel.
 * Voss (Patrick White) — zero Australian representation on either list;
 * White's only Nobel for Australia rests substantially on this book.
 * Non-fiction: The Annals (Tacitus) — completes the trio of essential
 * ancient historians alongside Herodotus and Thucydides, already present;
 * The Art of War (Sun Tzu) — the companion to Clausewitz's On War flagged
 * yesterday, deliberately held back then to respect that run's own
 * single-digit scarcity rule; The Muqaddimah (Ibn Khaldun) — closes a
 * total gap in Islamic-world non-fiction (the only prior entry from that
 * world was One Thousand and One Nights, fiction) with the work Arnold
 * Toynbee called the greatest of its kind ever produced — sociology and
 * economic history reasoned out six centuries early. The Muqaddimah's
 * influence arguably clears the same bar as Democracy in America and The
 * Wealth of Nations (the Classic/Must Read split on those two comparably
 * foundational works is already inconsistent) — flagged here, not
 * promoted, for Stefano to weigh alongside the still-open Oedipus Rex
 * question from 2026-07-15. All seven clear the Lindy bar with room to
 * spare; none were close calls.
 *
 * 2026-07-18 (daily curation pass): seven titles closing one clean gap —
 * theater was almost entirely missing from both lists (only Hamlet in Must
 * Read and Oedipus Rex here represented the entire dramatic form, one play
 * each from two eras, nothing before, between, or after). Closed it with a
 * deliberately global sweep rather than a Western-only fix, following the
 * same instinct that added the Ramayana/Shahnameh/Mahabharata/Muqaddimah
 * rather than stopping at the Greco-Roman canon: Aeschylus's The Oresteia
 * (the only complete trilogy to survive Greek tragedy, and the tradition's
 * other major voice alongside Sophocles), Euripides's Medea (the third of
 * the "big three," and the most psychologically modern), Aristophanes's
 * Lysistrata (comedy is a different enough genre from tragedy that the
 * tragedians don't cover it — Old Comedy's best-preserved survivor),
 * Kalidasa's Shakuntala (classical Sanskrit drama's masterpiece, ~1,600
 * years proven, and the play Goethe openly modeled Faust's stage-prologue
 * on — already sitting a few lines down on this same list), Molière's
 * Tartuffe (French neoclassical theater, zero prior representation, banned
 * for five years by the Church), Ibsen's A Doll's House (the birth of
 * modern realist drama — a century of "problem plays" all argue with this
 * one first), and Chekhov's The Cherry Orchard (the naturalistic
 * culmination of the form, tonally distinct from Ibsen's directness). All
 * seven clear the Lindy bar with room to spare; none were close calls.
 *
 * A Doll's House is arguably Must-Read caliber by the same logic that
 * flagged Oedipus Rex on 2026-07-15 — modern drama's founding text, and
 * Must Read currently has exactly one play (Hamlet) representing the
 * entire form. Flagged here, not promoted, alongside the still-open
 * Oedipus Rex (2026-07-15) and Muqaddimah (2026-07-17) questions, for
 * Stefano to weigh together whenever he next reviews this list.
 *
 * Deferred, not forgotten: Euclid's Elements (pure mathematics has zero
 * representation in non-fiction despite biology/physics/psychology all
 * being covered) was identified this round but held back to keep this
 * pass single-themed around theater; a natural pick for the next run.
 *
 * 2026-07-19 (post-review correction, same day as the theater-gap pass):
 * Stefano reviewed the three pending Must Read promotion flags accumulated
 * across 2026-07-15/07-17/07-18 (Oedipus Rex, The Muqaddimah, A Doll's
 * House) and promoted all three himself. Removed from this list
 * accordingly — they now live in must-read.ts, whose own header carries
 * the full reasoning. He also set a governing principle for any future
 * multi-entry-per-author question on either list: decide per book, on
 * that book's own merit, not by a fixed author quota. Classic count:
 * 201 → 198 (142 fiction + 56 non-fiction).
 *
 * 2026-07-19 (daily curation pass, second of the day): five titles closing
 * two clean gaps, vetted against moser-the-librarian's Lindy rubric.
 * Non-fiction: Elements (Euclid) and The Principia (Newton) resolve the
 * pure-mathematics/classical-physics gap identified and deliberately
 * deferred on 2026-07-18 — this list had biology (Darwin, Watson),
 * cosmology (Hawking), and math-adjacent cognitive science (Hofstadter,
 * Gleick) but nothing from mathematics or physics itself. Placed as a
 * matched pair on purpose: Newton modeled the Principia's proofs on
 * Euclid's own geometric method, so the adjacency isn't coincidental.
 * Fiction: Lazarillo de Tormes (anonymous, 1554) — the picaresque novel's
 * founding text, and the direct ancestor of the tradition Tom Jones and
 * Tristram Shandy already represent here; The Tale of Kiều (Nguyễn Du)
 * and The Nine Cloud Dream (Kim Man-jung) close a real, plain gap —
 * Vietnam and Korea had zero representation on either list despite Japan
 * (Genji, Kokoro, Rashomon, Silence, The Makioka Sisters, The Wind-Up
 * Bird Chronicle) and China (all Four Great Classical Novels) both being
 * well represented. Kiều is Vietnam's national epic in verse, still
 * recited from memory by people who otherwise can't read it; The Nine
 * Cloud Dream is Korea's best-loved classical novel and the first Korean
 * literary work ever translated into English (1922). All five clear the
 * Lindy bar with room to spare, and none rise to Must Read's "unmissable"
 * bar the way Oedipus Rex or A Doll's House did: Elements and the
 * Principia are towering in historical weight but not books a general
 * reader sits down and reads cover to cover, and Kiều/The Nine Cloud
 * Dream/Lazarillo are civilization-defining within their own traditions
 * the same way Shahnameh and the Ramayana are — exactly the tier those
 * two already occupy on this list, not a step above it. Classic count:
 * 198 → 203 (145 fiction + 58 non-fiction).
 *
 * 2026-07-20 (daily curation pass): six titles, vetted against
 * moser-the-librarian's rubric, closing a single clear gap — five
 * Nobel-laureate-anchored national traditions sat at zero representation
 * on either list, despite deep existing coverage of Chinese, Japanese,
 * Indian, Arabic, Greco-Roman, and Scandinavian literature. Fiction: Wole
 * Soyinka's Death and the King's Horseman (Nigeria, 1986 Nobel) — a
 * colonial district officer intervenes in a Yoruba ritual suicide he
 * doesn't understand, extending the theater cluster added 2026-07-18 to
 * Africa for the first time; Orhan Pamuk's My Name Is Red (Turkey, 2006
 * Nobel) and S.Y. Agnon's Only Yesterday (Israel, 1966 Nobel) — Turkish
 * and Hebrew literature both had zero prior representation despite the
 * Arabic (One Thousand and One Nights, Palace Walk) and Persian
 * (Shahnameh) traditions being well covered; Ivo Andrić's The Bridge on
 * the Drina (Yugoslavia, 1961 Nobel) — the Balkans had zero
 * representation, and this is the single book most credited with
 * explaining the region to itself; Imre Kertész's Fatelessness (Hungary,
 * 2002 Nobel) — Hungary had zero representation, and this is the
 * fictional, teenager's-eye counterpart to If This Is a Man's direct
 * testimony (Must Read). Non-fiction: Carl Jung's Memories, Dreams,
 * Reflections — psychology on this list was Freud-only; Jung's
 * archetypes-and-collective-unconscious tradition is a real fork, not a
 * footnote, and this autobiography (deliberately distinct in kind from
 * Freud's own theoretical Interpretation of Dreams) is the accepted way
 * in. All six facts independently verified via WebSearch (dates, Nobel
 * years, plot details) rather than trusting recall alone, given this is a
 * real shipped canon; all six clear the Lindy/A-tier bar with room to
 * spare — none were close calls.
 *
 * The Bridge on the Drina is flagged, not promoted, as a fourth possible
 * Must Read candidate — same logic as Oedipus Rex/The Muqaddimah/A Doll's
 * House before Stefano resolved those on 2026-07-19: its claim is
 * arguably stronger than a typical Classic entry (near-singular status as
 * the entry point to an entire region's literature, plus real predictive
 * weight about the 1990s Yugoslav wars), but promoting into the more
 * sensitive S-tier list stays Stefano's call, not this task's default.
 * Classic count: 203 → 209 (150 fiction + 59 non-fiction).
 *
 * 2026-07-21 (daily curation pass): five titles, vetted against
 * moser-the-librarian's rubric, closing three gaps across two small
 * clusters rather than one large theme. Fiction: All Quiet on the
 * Western Front (Erich Maria Remarque, 1929) — World War I fiction had
 * zero representation despite The Good Soldier Švejk covering the same
 * war as satire; this is the ground-level counterweight, the anti-war
 * novel every later one still argues with, and the first book the
 * Nazis publicly burned (1933). Mrs Dalloway (Virginia Woolf, 1925) —
 * a second, independently-justified Woolf work alongside Must Read's To
 * the Lighthouse (per the 2026-07-19 merit-not-quota rule): a different
 * formal achievement (one day, real time, two convergent
 * consciousnesses) than Lighthouse's multi-year elegiac structure, not a
 * repeat of it. Non-fiction: Course in General Linguistics (Ferdinand de
 * Saussure, 1916) and Tristes Tropiques (Claude Lévi-Strauss, 1955),
 * placed as a deliberate adjacent pair — linguistics and anthropology
 * both sat at zero representation, and Lévi-Strauss's structuralist
 * anthropology is a direct, acknowledged application of Saussure's
 * method to a new domain, the same "method, then application" logic
 * behind the Euclid/Newton placement on 2026-07-19. Night (Elie Wiesel,
 * 1960) completes a Holocaust-testimony triangle this list had already
 * set up without finishing: Must Read's If This Is a Man (adult,
 * retrospective, scientific precision) and this list's own Fatelessness
 * (fictionalized teenager) were both already present; Night is the
 * missing third angle — a real teenager's own direct testimony. All
 * five independently clear the Lindy/A-tier bar; none were close calls.
 *
 * Night is flagged, not promoted, as a fifth possible Must Read
 * candidate, alongside the still-open Bridge on the Drina flag from
 * 2026-07-20 — its direct thematic peer, If This Is a Man, already sits
 * in Must Read, and Wiesel's Nobel Peace Prize (1986) was awarded
 * substantially on this book's strength as witness-testimony. Left for
 * Stefano to weigh alongside Drina, per the standing default that only
 * he promotes into the S-tier list.
 *
 * (Historical note: the "Night"/"Bridge on the Drina" flags above, and
 * every other promotion flag raised in this file through 2026-07-25,
 * were resolved on 2026-07-26 — see the dated entry near the end of this
 * comment block and must-read.ts's own header for the full account.)
 *
 * Process note: WebSearch was unavailable this session (sustained API
 * outage, repeated attempts over several minutes all failed) — the
 * per-candidate fact-verification pass standard since 2026-07-19 could
 * not be run live. All five entries' load-bearing facts (publication
 * years, Wiesel's 1986 Nobel Peace Prize, the 1933 Nazi book-burning,
 * Saussure's posthumous 1916 compilation) are high-confidence,
 * well-established facts, not fast-moving or contested ones — but this
 * is flagged as a deliberate, explicit deviation from the norm, not a
 * silent skip, so a future session can re-verify if there's ever reason
 * to doubt one. Classic count: 209 → 214 (152 fiction + 62 non-fiction).
 *
 * 2026-07-22 (daily curation pass): six titles, vetted against
 * moser-the-librarian's rubric, closing two clean gaps plus two
 * independent non-fiction picks. Fiction: Sappho (Sappho: Poems and
 * Fragments, c. 630-570 BCE) and Walt Whitman's Leaves of Grass (1855)
 * close the lyric-poetry gap the same way the 2026-07-18 theater sweep
 * closed drama's — this list had epic verse (Iliad, Shahnameh, Ramayana)
 * and verse-narrative (Eugene Onegin, Divine Comedy) but nothing in the
 * personal, non-narrative lyric mode. Sappho sits chronologically right
 * after Homer, where she belongs — the other branch of ancient Greek
 * poetry alongside epic; only ~650 lines of her nine scrolls survive, one
 * poem complete, and the word "lyric" still means what her songs for the
 * lyre made it mean. Whitman's first, self-typeset 1855 edition (twelve
 * poems, no name on the cover, just his picture) is the founding text of
 * American free verse — nothing in English sounded quite like it before.
 * Non-fiction: The Zhuangzi (c. 4th century BCE) and Rumi's The Masnavi
 * (1262-1273) each close a real gap in world religious/philosophical
 * teaching. Zhuangzi is Confucius's great rival within Chinese thought —
 * parable and paradox instead of maxims — placed beside The Analects for
 * the same reason Euclid sits beside Newton; the butterfly-dream parable
 * alone (a man dreams he's a butterfly, wakes, and can no longer be sure
 * which one is dreaming which) is one of philosophy's most durable
 * thought experiments. The Masnavi is Sufi Islam's central devotional
 * text, 64,000 lines dictated over twelve years to a scribe — and, in
 * Coleman Barks's translation, has been repeatedly reported as the
 * best-selling poet in America, a strange-but-true data point for a
 * thirteenth-century Persian mystic. Thomas Malthus's An Essay on the
 * Principle of Population (1798) closes a different gap — classical
 * economics had Smith, Keynes, Hayek, and Marx, but not the essay that
 * gave Darwin the mechanism for natural selection the moment he read it
 * (population outrunning food supply, exponential against arithmetic);
 * placed near The Wealth of Nations for era, its real intellectual
 * neighbor is Origin of Species in Must Read. Art Spiegelman's Maus
 * (serialized 1980-1991) closes the graphic novel's total absence from
 * both lists in one stroke, and does it by completing a cluster this
 * list already built without finishing: Must Read's If This Is a Man
 * (adult testimony), this list's own Fatelessness (fictionalized
 * teenager), and Night (real teenager) were already present — Maus adds
 * a fourth angle, a second generation's inherited trauma, mediated
 * through cats and mice because direct language couldn't hold it.
 * Classified as non-fiction, not fiction, despite the allegorical art
 * style: the events and the father's testimony are real, which is
 * exactly why the 1992 Pulitzer board couldn't fit it into any existing
 * category and invented a Special Award instead. All six facts (Sappho's
 * surviving line count, Whitman's 1855 print run and contents, Zhuangzi's
 * Warring States dating, the Masnavi's composition years and Barks
 * bestseller claim, Malthus's 1798 publication and Darwin/Wallace
 * influence, Spiegelman's Pulitzer detail) independently verified via
 * WebSearch rather than trusted from recall, per the standing practice
 * since 2026-07-19 (and closing the 2026-07-21 process note above — this
 * confirms WebSearch is back and reliable). All six clear the Lindy/
 * A-tier bar with room to spare; none were close calls.
 *
 * Leaves of Grass is flagged, not promoted, as a sixth possible Must Read
 * candidate — alongside the still-open Bridge on the Drina (2026-07-20)
 * and Night (2026-07-21) flags, now three awaiting Stefano's own review
 * together, the same backlog-then-batch-review pattern he used on
 * 2026-07-19. Reasoning: it does for American poetry what Must Read's
 * Divine Comedy does for Italian narrative or The Tale of Genji does for
 * Japanese prose — the founding text an entire national tradition keeps
 * arguing with, not just an excellent entry within it. Sappho, the
 * Masnavi, Zhuangzi, Malthus, and Maus were all explicitly considered
 * against the same bar and confidently placed at Classic/A-tier instead,
 * the same "checked and rejected" discipline as 2026-07-19's second pass:
 * Sappho's case is more historical-importance than sit-down-and-read-it
 * (only one complete poem survives); the Masnavi and Zhuangzi are
 * civilization-defining within their own traditions the way Shahnameh
 * and the Ramayana already are here, not a step above; Malthus is a
 * landmark of influence rather than a book a general reader reaches for
 * on its own merits the way Meditations or The Second Sex still are; and
 * Maus, despite being the graphic novel's single strongest claim to the
 * S-tier, represents a form still young enough relative to the
 * novel/epic/drama traditions that dominate Must Read that one landmark
 * work doesn't yet argue for lowering that bar — worth revisiting if the
 * medium produces a second or third work of comparable stature.
 *
 * Classic count: 214 → 220 (154 fiction + 66 non-fiction).
 *
 * 2026-07-23 (daily curation pass): six titles, vetted against
 * moser-the-librarian's rubric, closing two founding-genre gaps together
 * plus two independent picks. Grepped a fresh candidate pool (plain forms,
 * checked for coincidental substring collisions the way "Poe" false-
 * positived against "poem"/"poetry" text already in this file's own prose)
 * — all six confirmed genuine zero-hits on both lists. Fiction: Edgar Allan
 * Poe's The Murders in the Rue Morgue (1841) and Arthur Conan Doyle's The
 * Adventures of Sherlock Holmes (1892) close detective fiction's total
 * absence — a globally massive, Lindy-proven genre with zero representation
 * despite this list covering nearly everything else; Poe's Dupin invented
 * the armchair-deduction template in a single Graham's Magazine story, and
 * Doyle's twelve Strand stories are what actually built a readership for
 * it. Jules Verne's Twenty Thousand Leagues Under the Sea (1870) and H.G.
 * Wells's The Time Machine (1895) close a second, adjacent gap: scientific
 * romance, the genre that directly produced several books already sitting
 * on this list (Dune, Neuromancer, Solaris, Do Androids Dream of Electric
 * Sheep?, The Left Hand of Darkness) — their common ancestors were
 * themselves absent until now. Two independent picks close children's/
 * fable literature's total absence from both lists: Lewis Carroll's
 * Alice's Adventures in Wonderland (1865), a mathematician's dream-logic
 * played completely straight, whose nonsense-as-method line runs directly
 * through Joyce and Borges; and Antoine de Saint-Exupéry's The Little
 * Prince (1943), written by a Free French pilot who disappeared on a
 * reconnaissance flight the following year, now the most translated book
 * in the world after the Bible. All six facts (Poe's 1841 Graham's
 * Magazine publication, Doyle's 14 October 1892 collection date, Verne's
 * 1870 book publication, Wells's May 1895 publication, Carroll's 4 July
 * 1865 publication, the Little Prince's Bible-adjacent translation count)
 * independently verified via WebSearch rather than trusted from recall.
 * All six clear the Lindy/A-tier bar with room to spare; none were close
 * calls.
 *
 * Alice's Adventures in Wonderland is flagged, not promoted, as a fourth
 * possible Must Read candidate — alongside the still-open Bridge on the
 * Drina (2026-07-20), Night (2026-07-21), and Leaves of Grass (2026-07-22)
 * flags, now four awaiting Stefano's own review together. Reasoning: its
 * influence runs well past "excellent children's book" — it's a founding
 * text of literary nonsense whose logic-games directly shaped Joyce's
 * wordplay and Borges's labyrinths, the kind of formal-influence claim that
 * argues for a tier above merely earning its place. Poe, Doyle, Verne, and
 * Wells were explicitly considered against the same bar and confidently
 * placed at Classic/A-tier instead: each is a genre's foundation rather
 * than a book most readers finish and call their favorite novel, the same
 * "importance outweighs sit-down-and-read-it" logic applied to Sappho and
 * Malthus on 2026-07-22. The Little Prince came closest of the four
 * rejections — genuinely beloved, not just historically important — but
 * its brevity and register (a children's fable first, philosophy second)
 * keep it a notch below Must Read's novel/epic/drama-dominated roster,
 * closer to a companion for Alice than a second flag alongside it.
 *
 * Classic count: 220 → 226 (160 fiction + 66 non-fiction).
 *
 * 2026-07-24 (daily curation pass): five titles, vetted against
 * moser-the-librarian's rubric, all non-fiction, closing two related gaps.
 * Grepped a fresh candidate pool for world historiography beyond the
 * Greco-Roman "big three" already present (Herodotus/Thucydides/Tacitus),
 * global travel literature (a total gap on both lists), and twentieth-
 * century American testimonial autobiography — catching one expected
 * false-positive first (a bare "Marco Polo" grep hits only the existing
 * Invisible Cities entry's own "why" line, where Calvino's Marco Polo is a
 * fictional narrator, not this list's own Travels — confirmed the real
 * primary source was genuinely absent). Sima Qian's Records of the Grand
 * Historian (Shiji, c. 94 BCE) closes the historiography gap: Herodotus
 * and Thucydides invented Western history-writing and Sima Qian
 * independently invented the Chinese tradition around the same general
 * era, choosing castration over death in 99 BCE specifically so he could
 * finish it — the annals-and-biographies format he built was still the
 * template every official Chinese dynastic history used two thousand
 * years later. Ibn Battuta's The Rihla (dictated 1354-1355, covering
 * travels from 1325-1354) and Marco Polo's The Travels of Marco Polo
 * (dictated to a fellow prisoner in a Genoese jail, c. 1298-1300) close
 * travel literature's total absence from both lists together — the
 * medieval world's two towering eyewitness accounts, one crossing the
 * Islamic world from Morocco to China, the other opening Europe's eyes to
 * the Mongol court. The Autobiography of Malcolm X (as told to Alex
 * Haley, published October 1965, nine months after his assassination)
 * extends the American testimonial-autobiography cluster already anchored
 * by Frederick Douglass's Narrative — a different century's account of
 * Black self-reinvention under different constraints, and one Time named
 * among the ten most influential nonfiction books of the twentieth
 * century. The Diary of a Young Girl (Anne Frank, written 1942-1944,
 * published by her father Otto Frank in 1947 after her death at
 * Bergen-Belsen) closes a real gap this list's own Holocaust-testimony
 * cluster had left open: If This Is a Man (Must Read) and
 * Fatelessness/Night (both Classic) are all retrospective accounts,
 * written after the fact by survivors; Anne Frank's diary is the only
 * contemporaneous document in the group, written in real time by someone
 * who did not survive to revise it into memoir. All five facts (Sima
 * Qian's 99 BCE sentencing and c. 94 BCE completion, Ibn Battuta's
 * 1325-1354 travels and 1355 dictation, Marco Polo's 1298-1300 Genoa
 * imprisonment and dictation, Malcolm X's 29 October 1965 publication
 * date and Time's ranking, Anne Frank's 1942-1944 writing window and 25
 * June 1947 publication) independently verified via WebSearch rather than
 * trusted from recall. All five clear the Lindy/A-tier bar with room to
 * spare, except the one flagged below.
 *
 * The Diary of a Young Girl is flagged, not promoted, as a fifth possible
 * Must Read candidate — alongside the still-open Bridge on the Drina
 * (2026-07-20), Night (2026-07-21), Leaves of Grass (2026-07-22), and
 * Alice's Adventures in Wonderland (2026-07-23) flags, now five awaiting
 * Stefano's own review together. Reasoning: among the small handful of
 * books that plausibly claim to be the single most-read primary document
 * of the Holocaust in the world, translated into dozens of languages and
 * near-universally assigned to schoolchildren as their first encounter
 * with it; its status as the only unmediated, real-time account in a
 * cluster this list has otherwise built entirely from retrospective
 * testimony is a structural distinction, not just a matter of degree.
 * Sima Qian, Ibn Battuta, Marco Polo, and Malcolm X's Autobiography were
 * all explicitly checked against the same bar and confidently held at
 * Classic/A-tier instead: Sima Qian's Records is towering but multi-
 * volume and reference-like rather than something a general reader sits
 * down and reads cover to cover, the same "importance outweighs
 * sit-down-and-read-it" logic applied to Elements and the Principia on
 * 2026-07-19; Ibn Battuta and Marco Polo are each civilization-defining
 * within travel literature specifically, the same tier the Shahnameh and
 * the Ramayana already occupy on this list within their own traditions,
 * not a step above; and Malcolm X's Autobiography, despite Time's
 * ranking, extends an already-well-represented genre (this list's own
 * Frederick Douglass, Must Read's Franklin) rather than founding a new
 * one the way A Doll's House or the Muqaddimah did before their own
 * promotions.
 *
 * Classic count: 226 → 231 (160 fiction + 71 non-fiction).
 *
 * 2026-07-25 (daily curation pass): four titles, vetted against
 * moser-the-librarian's rubric, closing four independent gaps rather than
 * one shared theme — grepped for "Rizal", "Aquinas", "Summa", "Momaday",
 * "Singer", "Gimpel", "Philippine", "Yiddish", "Native American", and
 * "scholastic" across both lists first; all ten came back genuine zero-hits,
 * no false-positive substring collisions this round. Fiction: José Rizal's
 * Noli Me Tángere (Berlin, March 1887) closes Philippine and Southeast
 * Asian literature's total absence from both lists — a satirical portrait
 * of colonial-era friars and abuse that Spanish military prosecutors cited
 * as evidence at the sham trial that sentenced Rizal to a firing squad on
 * 30 December 1896, less than ten years after he wrote it; Filipino
 * historians still credit it as the spark for the revolution that followed.
 * N. Scott Momaday's House Made of Dawn (1968) closes a second total
 * absence — no Native American voice anywhere on either list — with the
 * book that broke the barrier itself: the first Pulitzer Prize for Fiction
 * ever awarded to a Native American writer (1969), and the acknowledged
 * opening of the Native American Renaissance that produced Silko, Erdrich,
 * and Welch after it. Isaac Bashevis Singer's Gimpel the Fool and Other
 * Stories (1957) closes a third gap distinct from the Hebrew literature
 * already represented by Agnon's Only Yesterday (2026-07-20): Yiddish is a
 * separate literary tradition entirely, and this is its Nobel laureate's
 * (1978) breakout collection, brought into English by Saul Bellow's own
 * translation of the title story. Non-fiction: Thomas Aquinas's Summa
 * Theologica (composed 1265-1273, left unfinished at his death) closes a
 * chronological hole this list had left sitting in plain sight — a
 * thousand-year jump straight from Boethius's Consolation of Philosophy
 * (c. 524 CE) to Marco Polo's Travels (c. 1298) with no medieval scholastic
 * philosophy at all, despite Aquinas's Aristotle-and-Christian-doctrine
 * synthesis becoming, by papal decree, the Catholic Church's own standard
 * framework for the next seven centuries. All four facts (Rizal's March
 * 1887 Berlin printing and 30 December 1896 execution date, Momaday's
 * 1968/1969 publication-and-Pulitzer dates, Singer's 1957 Bellow-translated
 * collection and 1978 Nobel, Aquinas's 1265-1273 composition window)
 * independently verified via WebSearch rather than trusted from recall.
 * All four clear the Lindy/A-tier bar with room to spare.
 *
 * Noli Me Tángere is flagged, not promoted, as a sixth possible Must Read
 * candidate — alongside the still-open Bridge on the Drina (2026-07-20),
 * Night (2026-07-21), Leaves of Grass (2026-07-22), Alice's Adventures in
 * Wonderland (2026-07-23), and The Diary of a Young Girl (2026-07-24)
 * flags, now six awaiting Stefano's own review together. Reasoning: no
 * other book on either list carries the same direct, documented causal
 * weight — a novel entered as trial evidence in the proceeding that
 * executed its own author, and credited by name with catalyzing an actual
 * revolution nine years later. Summa Theologica, House Made of Dawn, and
 * Gimpel the Fool were all explicitly checked against the same bar and
 * confidently held at Classic/A-tier instead: the Summa's case is towering
 * but reference-like and six-hundred-questions long, the same "importance
 * outweighs sit-down-and-read-it" logic applied to Sima Qian's Records on
 * 2026-07-24; House Made of Dawn is a tradition's founding breakthrough the
 * same way Voss and Dom Casmurro already are on this list, not a step
 * above them; and Gimpel the Fool, despite Singer's Nobel, is a story
 * collection extending a form (short fiction representing a national
 * tradition) this list already holds at Classic via Rashomon and Other
 * Stories, not a reason to promote past it.
 *
 * Classic count: 231 → 235 (163 fiction + 72 non-fiction).
 *
 * 2026-07-26 (daily curation pass): four titles, vetted against
 * moser-the-librarian's rubric, closing four independent gaps. Grepped a
 * fresh candidate pool — "Lu Xun", "Mo Yan", "Persepolis", "Satrapi",
 * "Ricardo", "Veblen", "Basho"/"Bashō", "Li Bai", "Du Fu", "Strindberg",
 * "Lagerlöf" — across both lists first; all confirmed genuine zero-hits,
 * no false-positive collisions this round. Fiction: Lu Xun's Diary of a
 * Madman and Other Stories (May 1918, New Youth magazine) closes modern
 * Chinese literature's total absence — this list has deep classical Chinese
 * coverage (all Four Great Classical Novels, The Analects, The Zhuangzi)
 * but nothing from the twentieth century; "Diary of a Madman" is the
 * vernacular story credited with breaking Chinese fiction away from three
 * thousand years of classical written Chinese in one stroke, the same kind
 * of tradition-opening claim as Death and the King's Horseman (2026-07-20),
 * placed directly beside it. Non-fiction: Matsuo Bashō's The Narrow Road to
 * the Deep North (composed on an 1689 walking journey, published
 * posthumously 1702) closes a Japanese-poetry gap this list left open even
 * after 2026-07-22's Sappho/Whitman lyric-poetry sweep — haibun is a
 * distinct hybrid form (haiku braided into travel prose), and this is its
 * unrivaled masterpiece; placed beside Marco Polo and the Rihla as a third
 * entry in the travel-literature cluster, since it is, among other things,
 * a first-person account of an actual 1,500-mile journey. David Ricardo's
 * On the Principles of Political Economy and Taxation (19 April 1817)
 * closes a real gap beside The Wealth of Nations and An Essay on the
 * Principle of Population: comparative advantage is one of the very few
 * genuinely non-obvious, still-uncontested results in all of economics,
 * unchanged in two centuries of scrutiny. Marjane Satrapi's Persepolis
 * (French serialization 2000–2003) is this list's second graphic novel,
 * answering the question 2026-07-22's Maus entry deliberately left open
 * ("worth revisiting if the medium produces a second... work of comparable
 * stature") — an autobiographical account of the Iranian Revolution and the
 * Iran–Iraq War, classified non-fiction on the same logic as Maus (the
 * events and the testimony are real; the medium is just black-and-white
 * line art), placed directly after it. All four facts (Lu Xun's May 1918
 * New Youth publication and its "first modern Chinese short story" status,
 * Bashō's 1689 journey/1702 posthumous publication, Ricardo's 19 April 1817
 * publication date, Satrapi's 2000–2003 French serialization) independently
 * verified via WebSearch rather than trusted from recall. All four clear
 * the Lindy/A-tier bar with room to spare.
 *
 * All four explicitly checked against the Must Read bar and confidently
 * held at Classic instead — no new promotion flag this round, alongside the
 * six still-open flags awaiting Stefano's own batch review (Bridge on the
 * Drina 2026-07-20, Night 2026-07-21, Leaves of Grass 2026-07-22, Alice's
 * Adventures in Wonderland 2026-07-23, The Diary of a Young Girl 2026-07-24,
 * Noli Me Tángere 2026-07-25). Reasoning: Lu Xun and Bashō are each
 * civilization-defining within their own national tradition, the same tier
 * Shahnameh and the Ramayana already occupy here, not a step above; Ricardo
 * is a landmark of influence rather than a book a general reader reaches
 * for on its own terms, the same "importance outweighs sit-down-and-read-it"
 * logic applied to Elements and the Principia on 2026-07-19; and Persepolis,
 * despite real durability (a 2007 Oscar-nominated film adaptation, decades
 * of continuous classroom use, repeated censorship-challenge controversy —
 * real signals of lasting weight, not just recency), is 26 years old against
 * a Must Read roster whose graphic-novel precedent (Maus) itself still sits
 * at Classic; two landmark works is a real medium-level signal worth
 * banking, but not yet grounds for jumping the form straight past its own
 * first promotion.
 *
 * Classic count: 235 → 239 (164 fiction + 75 non-fiction).
 *
 * 2026-07-26 (same day, live turn — demotion from Must Read, Stefano's
 * direct instruction, no reasoning requested): The Remains of the Day
 * (Kazuo Ishiguro) and The Selfish Gene (Richard Dawkins) moved down from
 * must-read.ts. Placed beside each author's existing Classic-tier company —
 * Remains of the Day directly beside Ishiguro's own Never Let Me Go; The
 * Selfish Gene directly beside The Double Helix, this list's other
 * landmark-but-not-S-tier biology title. Classic count: 239 → 241
 * (165 fiction + 76 non-fiction).
 *
 * 2026-07-26 (same day, third live turn — promotion out to Must Read,
 * Stefano's explicit sign-off after flagging German philosophy's total
 * absence from must-read.ts): Critique of Pure Reason (Kant), The
 * Communist Manifesto (Marx), and On the Genealogy of Morals (Nietzsche)
 * removed to must-read.ts — see that file's own header for the full
 * reasoning, including why Hegel's Phenomenology of Spirit and Heidegger's
 * Being and Time were deliberately NOT promoted alongside them (both stay
 * here). Gödel, Escher, Bach (Hofstadter) also removed to Must Read, per
 * Stefano's separate confirmation earlier the same day. Classic count:
 * 241 → 237 (165 fiction + 72 non-fiction).
 *
 * 2026-07-26 (same day, fourth live turn — promotion out to Must Read,
 * Stefano's full audit sign-off): eleven titles removed to must-read.ts —
 * see that file's own header for the complete reasoning. Six were the
 * long-open fiction backlog from daily curation runs (Bridge on the Drina,
 * Night, Leaves of Grass, Alice's Adventures in Wonderland, The Diary of a
 * Young Girl, Noli Me Tángere); five were new picks from this session's own
 * audit of Classic for under-tiered giants (The Iliad, Paradise Lost, and
 * the "debatable" pair The Histories and Discourse on Method, plus The
 * Wealth of Nations). The Interpretation of Dreams (Freud) was explicitly
 * considered and held here, not promoted — see must-read.ts's header for
 * why. Classic count: 237 → 226 (159 fiction + 67 non-fiction).
 *
 * 2026-07-27 (daily curation pass, scheduled-task fire, fully autonomous):
 * confirmed both canon files matched the 2026-07-26 extended-session
 * baseline exactly (226/85) before starting. Actually invoked
 * moser-the-librarian. Grepped a fresh candidate pool — "Beckett",
 * "Godot", "Arthur Miller", "Salesman", "Tennessee Williams", "Streetcar",
 * "Kierkegaard", "Spinoza", "Mo Yan", "Sorghum" — all confirmed genuine
 * zero-hits on both lists except "Mo Yan", which only appears inside this
 * file's own 2026-07-26 header prose (a candidate considered, not an
 * actual entry) — deliberately deferred again this round to keep today's
 * pass single-themed rather than padding the batch.
 *
 * Added 5 titles (226 → 231: 162 fiction + 69 non-fiction), closing one
 * clean genre gap plus two independent philosophy picks. Fiction/drama:
 * the 2026-07-18 theater sweep covered ancient Greek tragedy/comedy,
 * Sanskrit drama, and French/Scandinavian/Russian 19th-century realism,
 * but nothing from 20th-century drama's two dominant traditions —
 * American theater and the Absurd. Closed with all three plays the Royal
 * National Theatre's 1998 poll of 800 theater professionals ranked as the
 * century's most significant English-language plays, in that exact order:
 * Samuel Beckett's Waiting for Godot (Paris, 5 January 1953) — ranked
 * first, absurdist theater's founding text; Arthur Miller's Death of a
 * Salesman (Broadway, 10 February 1949, 1949 Pulitzer) — ranked second;
 * Tennessee Williams's A Streetcar Named Desire (Broadway, 3 December
 * 1947, 1948 Pulitzer) — ranked third. Placed together directly after The
 * Cherry Orchard, this list's most recent prior drama entry. Non-fiction:
 * two independent philosophy picks closing a real gap in the rationalist/
 * existentialist lineage. Baruch Spinoza's Ethics (published within months
 * of his death in 1677, too dangerous to release while he was alive to
 * answer for it) — the other great 17th-century rationalist system beside
 * Descartes' Discourse on Method (Must Read), argued in Euclid's own
 * geometric form; placed beside Leviathan for era. Søren Kierkegaard's
 * Fear and Trembling (16 October 1843, pseudonymously as Johannes de
 * Silentio) — existentialism's actual 19th-century founder had zero
 * representation despite Sartre and Camus both already sitting on these
 * two lists; placed directly after Hegel's Phenomenology of Spirit on
 * purpose, since Kierkegaard wrote it explicitly against Hegelian system-
 * building. All five facts (the 1998 National Theatre poll and its exact
 * ranking, each play's premiere date and Pulitzer year, Spinoza's 1677
 * posthumous publication, Kierkegaard's 16 October 1843 date and
 * pseudonym) independently verified via WebSearch before writing each
 * "why" line. All five clear the Lindy/A-tier bar with room to spare;
 * none were close calls.
 *
 * Waiting for Godot is flagged, not promoted, as a possible Must Read
 * candidate — its own 1998 National Theatre ranking (first among all
 * English-language 20th-century plays) argues for a tier above Death of a
 * Salesman and Streetcar, the same "one clear standout, two strong
 * seconds" pattern this list has used before (Bridge on the Drina among
 * 2026-07-20's Nobel cluster; Leaves of Grass among 2026-07-22's lyric-
 * poetry pair). Fear and Trembling is flagged as a second possible
 * candidate — the same logic Stefano applied on 2026-07-26 when he had
 * Kant, Marx, and Nietzsche promoted specifically to close German
 * philosophy's total absence from Must Read applies here too: Kierkegaard
 * is the founder of the existentialist movement Sartre and Camus's own
 * entries represent, and right now sits nowhere on either list. Miller and
 * Williams were explicitly checked against the same bar and held at
 * Classic instead — both towering, but the National Theatre poll itself
 * ranks them a clear step behind Godot, and neither founds a movement the
 * way Godot/absurdism or Fear and Trembling/existentialism does. Spinoza's
 * Ethics was also checked and held at Classic — towering in influence but
 * geometrically argued and reference-dense rather than a book a general
 * reader sits down and reads cover to cover, the same "importance
 * outweighs sit-down-and-read-it" logic applied to Elements/Principia
 * (2026-07-19) and Summa Theologica (2026-07-25). Per the standing default
 * reaffirmed 2026-07-26 ("the daily scheduled task's own default... still
 * applies going forward"), this run flags rather than promotes — S-tier
 * calls remain Stefano's.
 *
 * Classic count: 226 → 231 (162 fiction + 69 non-fiction). Left
 * uncommitted, per the now-standard default for fully autonomous runs
 * with no live user turn (git confirmed in sync with origin before
 * starting, aside from the pre-existing local/origin divergence on
 * unrelated backend files noted in [[novelviz-daily-canon-curation]]'s
 * 2026-07-26 entry, which this run did not touch or attempt to reconcile).
 *
 * 2026-07-28 (daily curation pass, scheduled-task fire, fully autonomous):
 * confirmed both canon files matched the 2026-07-27 baseline exactly
 * (231/85) before starting; local/origin divergence on unrelated backend
 * files persists (untouched, out of scope). Actually invoked
 * moser-the-librarian. Grepped a fresh candidate pool — "Epictetus",
 * "Seneca", "Veblen", "Mo Yan", "Sorghum", "Achebe", "Bulgakov", "Gogol",
 * "Solzhenitsyn", "Weber", "Durkheim" — all confirmed genuine zero-hits
 * except the last four, which were already real entries on this list (not
 * gaps), and Mo Yan, which — as this file's own 2026-07-27 note already
 * recorded — appears only in prior header prose as a deferred candidate,
 * never an actual entry.
 *
 * Added 4 titles (231 → 235: 163 fiction + 71 non-fiction), closing one
 * clean philosophical gap plus two independent picks. Stoicism had stood
 * on exactly one leg for two years: Marcus Aurelius's Meditations (Must
 * Read) represents the emperor's private notebook, but the movement's
 * other two canonical voices — a slave and a courtier — were entirely
 * absent. Closed with Epictetus's The Enchiridion (compiled from memory
 * by his student Arrian roughly a decade into the 2nd century CE, since
 * Epictetus himself, like Socrates, left nothing in writing) and Seneca's
 * Letters from a Stoic (124 letters written in the last two years of a
 * life spent as Nero's advisor, c. 63-65 CE, before Nero ordered his
 * suicide) — placed together directly after Lucretius's On the Nature of
 * Things and before Augustine's Confessions, closing the gap in ancient
 * philosophy chronologically rather than appending at the end. Fiction:
 * Mo Yan's Red Sorghum (1986) — deferred twice already (2026-07-26,
 * 2026-07-27) specifically to avoid padding a single-themed batch; added
 * this round as its own independently-justified pick, not a leftover —
 * the breakthrough novel behind the first Nobel Prize in Literature
 * awarded to a citizen still living in China, in 2012 (Gao Xingjian's 2000
 * prize is often excluded from that specific claim: he held French
 * citizenship and lived in Paris by then); placed directly after Lu Xun,
 * continuing modern Chinese fiction into the following century before the
 * Japan cluster. Non-fiction: Thorstein Veblen's The Theory of the Leisure
 * Class (1899) — a real gap beside Weber's Protestant Ethic and Durkheim's
 * Suicide: "conspicuous consumption" coined here, arguing status display
 * rather than thrift or religious conviction was the real engine driving
 * visible economic behavior, a decade before Weber's book and two after
 * Durkheim's; placed between them for era and cluster. All four facts
 * (Arrian's early-2nd-century-CE compilation date, Seneca's 63-65 CE
 * writing window and 124-letter count, Mo Yan's 1986/2012 dates and the
 * Gao Xingjian citizenship distinction, Veblen's 1899 publication)
 * independently verified via WebSearch before writing each "why" line.
 *
 * No new Must Read flag this round — all four explicitly checked and held
 * at Classic. Epictetus and Seneca are civilization-defining within their
 * own tradition, the same tier Marcus Aurelius's companion texts should
 * occupy rather than exceed (Meditations already sits alone in Must Read
 * as Stoicism's sole S-tier representative — a second or third Stoic
 * voice belongs at the same tier as Epictetus/Seneca, not a promotion
 * case); Mo Yan's Nobel is towering but 40 years
 * younger than this list's typical Must Read bar and hasn't yet
 * accumulated the multi-generational critical consensus of, say, Achebe's
 * Things Fall Apart; Veblen is a landmark of influence and a real
 * conceptual coinage, but read today mostly for that one idea rather than
 * cover to cover, the same "importance outweighs sit-down-and-read-it"
 * logic applied to Elements/Principia (2026-07-19) and Summa Theologica
 * (2026-07-25). The two open flags from 2026-07-27 (Waiting for Godot,
 * Fear and Trembling) remain unresolved, awaiting Stefano's own review —
 * unaffected by this round.
 *
 * Verified: `npx tsc --noEmit` clean. Both vitest suites green
 * (`must-read.test.ts` 85/1 — confirms untouched; `classic.test.ts`
 * 235/3). Ran a normalized-fingerprint dedupe/collision check (NFD-strip-
 * accents, grouped by key rather than raw frequency) across title and
 * every `aka` on both files: 0 internal collisions on either list, 0
 * cross-list collisions, all 4 new titles confirmed present in Classic and
 * absent from Must Read. Section-header line counts (163 fiction + 71
 * non-fiction = 235) independently verified against the header docblock's
 * own claimed count.
 *
 * Classic count: 231 → 235 (163 fiction + 72 non-fiction — corrected
 * 2026-07-29; the "71" originally recorded here was a stale miscount,
 * caught during this round's own section-count verification). Left
 * uncommitted, per the now-standard default for fully autonomous runs with
 * no live user turn.
 *
 * 2026-07-29 (daily curation pass): added 5 titles, closing two
 * philosophy-of-science/political-theory gaps plus three independent
 * picks. Non-fiction: John Rawls's A Theory of Justice (1971) — 20th-
 * century political philosophy's central text, and this list's contract-
 * theory lineage (Hobbes/Locke/Rousseau/Federalist Papers) had nothing
 * past Mill's On Liberty (1859); placed directly after it. Karl Popper's
 * The Logic of Scientific Discovery (1934 German / 1959 English) —
 * falsifiability, the dueling answer to the question Must Read's own
 * Structure of Scientific Revolutions (Kuhn) asks decades later; placed
 * beside Wittgenstein, both Vienna-adjacent. Karl Marx's Capital, Volume I
 * (1867) — a genuinely different book from the Communist Manifesto already
 * in Must Read (per the merit-not-quota principle, 2026-07-19): the actual
 * economics Ricardo's labor theory of value led to, not the ten-page
 * political pamphlet; placed right after Ricardo. Fiction: Isaac Asimov's
 * Foundation (1951) — the Golden Age precursor this list's New Wave/
 * cyberpunk science fiction (Dune, Neuromancer, Left Hand of Darkness) all
 * descend from, and the only work ever to beat The Lord of the Rings for a
 * Hugo (Best All-Time Series, 1966); placed first in the SF cluster,
 * chronologically. T.S. Eliot's The Waste Land (1922) — modern poetry's
 * founding rupture, closing a gap next to Sappho now that both ends of the
 * lyric tradition (ancient origin, modernist break) are represented; no
 * Western 20th-century poem was on either list before this. All five facts
 * (Rawls's 1971 date and 2,000+-paper reception, Popper's 1934/1959
 * publication split, Marx's 14 September 1867 date, Asimov's 1951/1966
 * dates, Eliot's 1922 date and 434-line/five-language count) independently
 * verified via WebSearch before writing each "why" line.
 *
 * Rawls and Popper are each flagged, not promoted, as possible Must Read
 * candidates — the first new flags since 2026-07-27's Godot/Fear and
 * Trembling pair. Rawls: its influence argues for the same tier as Kant's
 * Critique of Pure Reason or Democracy in America (both Must Read as of
 * 2026-07-26) rather than one step below — a case that political
 * philosophy's actual center of 20th-century gravity is sitting in
 * Classic. Popper: its direct dueling-pair relationship to Kuhn's already-
 * Must-Read Structure of Scientific Revolutions is the same "one half of
 * an argument already promoted, other half still waiting" pattern that
 * argued for Fear and Trembling (paired against Hegel) on 2026-07-27.
 * Marx's Capital, Asimov's Foundation, and Eliot's Waste Land were all
 * explicitly checked and held at Classic: Capital is towering but a
 * three-volume treatise read mostly for Volume I's core argument rather
 * than cover to cover, the same "importance outweighs sit-down-and-read-
 * it" logic as Elements/Principia/Summa Theologica; Foundation sits at the
 * same tier as Dune/Neuromancer/Left Hand of Darkness, none of which has
 * ever been promoted — consistent genre calibration, not an oversight;
 * The Waste Land is poetry's Ulysses-level achievement but this list has
 * never promoted a single poem to Must Read (Whitman's Leaves of Grass
 * is the closest precedent and it, too, sits one tier down), so a single
 * new poetry entry doesn't yet argue for lowering that bar.
 *
 * Verified: `npx tsc --noEmit` clean. Both vitest suites green
 * (`must-read.test.ts` 85/1 — confirms untouched; `classic.test.ts`
 * 240/3). Ran a normalized-fingerprint dedupe/collision check (NFD-strip-
 * accents, grouped by key rather than raw frequency) across title and
 * every `aka` on both files: 0 internal collisions on either list, 0
 * cross-list collisions, all 5 new titles confirmed present in Classic and
 * absent from Must Read.
 *
 * Classic count: 235 → 240 (165 fiction + 75 non-fiction). Left
 * uncommitted, per the now-standard default for fully autonomous runs with
 * no live user turn.
 *
 * 2026-07-29 (same day, live turn — Stefano said "ok promote"): four
 * flagged Must Read candidates promoted out, all from open flags rather
 * than newly proposed — two carried over from 2026-07-27 (Waiting for
 * Godot, Fear and Trembling), two from this same day's own curation pass
 * (A Theory of Justice, The Logic of Scientific Discovery). Stefano
 * delegated which ones without naming titles; promoted all four rather
 * than cherry-picking, same call made 2026-07-19 when he delegated "you
 * decide" on the first three-flag backlog — each had already been
 * independently argued on its own merits in the flag itself, not
 * manufactured together for this moment. Classic count: 240 → 236 (164
 * fiction + 72 non-fiction).
 *
 * 2026-07-30 (daily curation pass, scheduled-task fire, fully autonomous):
 * confirmed both canon files matched the 2026-07-29 baseline exactly
 * (Classic 236: 164 fiction + 72 non-fiction; Must Read 89, untouched)
 * before starting — the "ok promote" commit (88507d2) had already landed
 * and was folded into HEAD, so no stacked backlog this round. Actually
 * invoked moser-the-librarian. Grepped a wide candidate pool (Tolkien,
 * Turing, Knuth, Shannon, Fred Brooks, SICP, Dracula, Henry James,
 * Catch-22, Vonnegut, Walcott, Friedan, Adichie, Mahfouz) — most already
 * present; three genuine zero-hit gaps confirmed and closed.
 *
 * Added 3 entries (236 → 239: 166 fiction + 73 non-fiction), each closing
 * an independent gap rather than one theme. High fantasy had zero
 * representation despite this list's deep science-fiction cluster (Dune,
 * Foundation, Neuromancer, Left Hand of Darkness) — closed with **The
 * Lord of the Rings** (J.R.R. Tolkien, published in three volumes across
 * 29 July 1954-20 October 1955, 150M+ copies sold since), placed directly
 * beside Foundation since that entry's own "why" line already name-checks
 * it as the book Foundation beat for the 1966 Hugo Best-All-Time-Series
 * award — the comparison was sitting right there, unclosed, until now.
 * Caribbean poetry was a real gap next to this list's Caribbean prose
 * (Wide Sargasso Sea, A House for Mr Biswas) — closed with **Omeros**
 * (Derek Walcott, 1990), the Iliad and Odyssey relocated to a Caribbean
 * fishing village, published two years before Walcott's 1992 Nobel;
 * placed beside The Waste Land in the modern-poetry cluster. Computer
 * science/software engineering had zero representation across either
 * list — closed with **The Mythical Man-Month** (Fred Brooks, 1975),
 * the book that coined Brooks's Law ("adding manpower to a late software
 * project makes it later") from Brooks's own experience managing IBM's
 * OS/360; still the field's most commonly assigned non-textbook classic.
 * All three facts (Tolkien's exact publication window and sales figure,
 * Walcott's 1990/1992 dates, Brooks's 1975 date and OS/360 origin)
 * independently verified via WebSearch before writing each "why" line.
 *
 * No new Must Read flag this round — all three explicitly checked
 * against the S-tier bar and held at Classic. The Lord of the Rings came
 * closest (its cultural weight arguably exceeds Foundation's, which also
 * sits at Classic) but the calibration precedent Foundation itself set on
 * 2026-07-29 — "sits at the same tier as its own genre-mates, none of
 * which has ever been promoted" — applies with equal force here, so it's
 * flagged rather than promoted unilaterally. Omeros and Mythical
 * Man-Month are each civilization/field-defining within their own
 * tradition, the tier Shahnameh and Ricardo already occupy, not a step
 * above.
 *
 * The Lord of the Rings is flagged, not promoted, as a new possible Must
 * Read candidate — first new flag since 2026-07-29's Rawls/Popper pair
 * (both since cleared). Reasoning: near-unmatched sales and cultural
 * saturation for a 70-year-old novel, and it's the direct rival
 * Foundation's own entry measures itself against — if that entry treats
 * losing to LOTR as the notable fact, LOTR's own claim is at least as
 * strong, not weaker.
 *
 * Verified: `npx tsc --noEmit` clean. Both vitest suites green
 * (`must-read.test.ts` 89/1 — confirms untouched; `classic.test.ts`
 * 239/3). Ran a normalized-fingerprint dedupe/collision check (NFD-strip-
 * accents, grouped by key rather than raw frequency) across title and
 * every `aka` on both files: 0 internal collisions on either list, 0
 * cross-list collisions, all 3 new titles confirmed present in Classic
 * and absent from Must Read.
 *
 * Classic count: 236 → 239 (166 fiction + 73 non-fiction). Left
 * uncommitted, per the standard default for fully autonomous runs with
 * no live user turn.
 *
 * 2026-07-31 (daily curation pass, scheduled-task fire, fully autonomous):
 * confirmed both canon files matched the 2026-07-30 baseline exactly
 * (Classic 239: 166 fiction + 73 non-fiction; Must Read 89, untouched)
 * before starting — git was in sync with origin (20667a7), no stacked
 * backlog this round. Actually invoked moser-the-librarian. Grepped a
 * fresh candidate pool for anthropology/sociology methodology beyond the
 * macro-theoretical voices already present (Weber, Durkheim, Veblen,
 * Lévi-Strauss, Saussure) and for two national-literature gaps (Chile,
 * Indonesia) — all four genuine zero-hits confirmed via grep before
 * adding anything.
 *
 * Added 4 entries (239 → 243: 168 fiction + 75 non-fiction), two
 * independent pairs rather than one theme. Non-fiction: Bronisław
 * Malinowski's Argonauts of the Western Pacific (1922) — placed directly
 * before Tristes Tropiques, whose Amazon fieldwork it precedes by three
 * decades; anthropology's fieldwork/participant-observation founding
 * text sitting right next to structuralism's own founding text, the
 * discipline's two originating instincts back to back the same way
 * Popper sits beside Kuhn. Erving Goffman's The Presentation of Self in
 * Everyday Life (1959) — placed directly after Durkheim's Suicide,
 * sociology's micro/dramaturgical counterweight to Durkheim's macro
 * social facts, symbolic interactionism's founding text and a real gap
 * given the sociology cluster was otherwise entirely structural-
 * functionalist. Fiction: Pablo Neruda's Twenty Love Poems and a Song of
 * Despair (1924) — placed beside Eliot and Walcott in the modern-poetry
 * Nobel cluster, and closes Chile's total absence from either list.
 * Pramoedya Ananta Toer's This Earth of Mankind (1980) — placed beside
 * Season of Migration to the North in the postcolonial-trauma cluster,
 * closing Indonesia and Southeast Asia's total absence (distinct from
 * the Philippines' Noli Me Tángere, since promoted to Must Read); composed
 * from memory during the author's imprisonment on Buru island since he
 * was denied writing materials. All four facts (Malinowski's 1922
 * publication and Trobriand fieldwork, Goffman's 1956 Scotland/1959 US
 * publication, Neruda's 1924 publication at age nineteen and 1971 Nobel,
 * Pramoedya's 1980 publication and Buru imprisonment) independently
 * verified via WebSearch before writing each "why" line.
 *
 * No new Must Read flag this round — all four explicitly checked and
 * held at Classic. Each is civilization/field-defining within its own
 * tradition or discipline (the tier Malinowski and Lévi-Strauss already
 * share, the tier Neruda's own countryman-adjacent poets Sappho/Whitman/
 * Eliot/Walcott occupy), not a step above. The Lord of the Rings flag
 * from 2026-07-30 remains the sole open Must Read candidate, unaffected
 * by this round.
 *
 * Verified: `npx tsc --noEmit` clean. Both vitest suites green
 * (`must-read.test.ts` 89/1 — confirms untouched; `classic.test.ts`
 * 243/3). Ran a normalized-fingerprint dedupe/collision check (NFD-strip-
 * accents, grouped by key rather than raw frequency) across title and
 * every `aka` on both files: 0 internal collisions on either list, 0
 * cross-list collisions, all 4 new titles confirmed present in Classic
 * and absent from Must Read.
 *
 * Classic count: 239 → 243 (168 fiction + 75 non-fiction). Left
 * uncommitted, per the standard default for fully autonomous runs with
 * no live user turn.
 *
 * 2026-07-31, second pass same day (round 30, scheduled-task fire, fully
 * autonomous): grepped for a fresh batch of plausible gaps beyond round
 * 29's — confirmed genuine zero-hits for Canetti, Musil-adjacent Central
 * European modernists (Musil himself already present, but no Schulz),
 * Perec/Queneau (French postwar experimental fiction), and Poland's
 * total absence from fiction specifically (Malinowski, added round 29,
 * is anthropology, not fiction).
 *
 * Added 3 entries (243 → 246: 169 fiction + 77 non-fiction). Fiction:
 * Bruno Schulz's The Street of Crocodiles (1934, aka Cinnamon Shops) —
 * placed directly after Musil's The Man Without Qualities in the
 * fin-de-empire Central European modernist cluster; closes Poland's
 * total fiction absence. Georges Perec's Life A User's Manual (1978) —
 * placed directly after Calvino's Invisible Cities, Oulipo's
 * combinatorial-constraint game turned into the format's own
 * masterpiece and the 1978 Prix Médicis winner. Non-fiction: Elias
 * Canetti's Crowds and Power (1960, aka Masse und Macht) — placed
 * directly after Arendt's Origins of Totalitarianism, the 1981 Nobel
 * committee's stated reason for the prize and mass-psychology's
 * counterpart to Arendt's institutional history of the same era. All
 * three facts (Schulz's 1934 Polish publication and 1942 murder in the
 * Drohobycz ghetto, Perec's 1978 Prix Médicis and Oulipo membership,
 * Canetti's 1960 publication and 1981 Nobel) independently verified via
 * WebSearch before writing each "why" line.
 *
 * No new Must Read flags this round — all three explicitly checked and
 * held at Classic (dense, civilization-defining within their own
 * tradition, but narrower in reach than the Must Read bar). LOTR from
 * 2026-07-27 remains the sole open Must Read candidate.
 *
 * Verified: `npx tsc --noEmit` clean. Both vitest suites green
 * (`must-read.test.ts` 89/1 — confirms untouched; `classic.test.ts`
 * 246/3). Ran the same normalized-fingerprint dedupe/collision check
 * across title and every `aka` on both files: 0 internal collisions on
 * either list, 0 cross-list collisions, all 3 new titles confirmed
 * present in Classic and absent from Must Read.
 *
 * Classic count: 243 → 246 (169 fiction + 77 non-fiction).
 *
 * 2026-08-01 (daily curation pass, scheduled-task fire, fully autonomous):
 * confirmed both canon files matched the 2026-07-31 baseline exactly
 * (Classic 246: 169 fiction + 77 non-fiction; Must Read 89, untouched)
 * before starting — git was in sync with origin (9392bd1), no stacked
 * backlog this round. Actually invoked moser-the-librarian. Grepped a
 * fresh candidate pool — Mishima, Oe, Cortázar, Vargas Llosa, Allende,
 * Ngugi, Adichie, Mahfouz, Jelinek, Munro, Han Kang, Undset, Grass, Böll —
 * most already present (Cortázar/Hopscotch, Vargas Llosa/Feast of the
 * Goat, Mahfouz/Palace Walk, Undset/Kristin Lavransdatter, Grass/Tin
 * Drum, and — caught by the tilde in a follow-up grep — Ngũgĩ wa
 * Thiong'o's Petals of Blood, already present since an earlier round);
 * four genuine zero-hit gaps confirmed and closed.
 *
 * Added 4 titles (246 → 250, all fiction: 173 fiction + 77 non-fiction),
 * closing three independent gaps. Japan's postwar cluster (Kawabata in
 * Must Read; Sōseki, Tanizaki, Endō, Akutagawa, Murakami here) had never
 * included Mishima or Oe — its two other towering, mutually opposed
 * voices. Yukio Mishima's The Temple of the Golden Pavilion (1956) —
 * aestheticism pushed further than Kawabata or Tanizaki ever risked, and
 * grounded in a real 1950 arson at Kyoto's actual Kinkaku-ji; Kenzaburō
 * Ōe's A Personal Matter (1964) — the rawer, more directly autobiographical
 * postwar register, and the book behind Japan's second Nobel (1994),
 * placed directly after Mishima as its generational counterpoint. Isabel
 * Allende's The House of the Spirits (1982) closes Chile's total absence
 * from fiction prose specifically — Neruda's poetry (added 2026-07-31)
 * covers the country, but not the novel — placed beside García Márquez as
 * the Boom's most successful woman writer's direct, acknowledged answer to
 * One Hundred Years of Solitude. Heinrich Böll's Billiards at Half-Past
 * Nine (1959) closes German postwar fiction's one-voice problem: Grass's
 * Tin Drum, three lines up, had stood alone despite Böll's own Nobel
 * (1972, the first German laureate since Thomas Mann) — placed directly
 * beside Grass, a different register of the same reckoning, published the
 * same year. All four facts (Mishima's 1956 publication and the real 1950
 * Kinkaku-ji arson it dramatizes, Oe's 1964 publication and 1994 Nobel,
 * Allende's 1982 Barcelona publication, Böll's 1959 publication and 1972
 * Nobel) independently verified via WebSearch before writing each "why"
 * line.
 *
 * No new Must Read flag this round — all four explicitly checked and held
 * at Classic, each extending an already-represented national tradition
 * rather than founding a new one (the same bar that has kept Foundation,
 * Dune, and Neuromancer at Classic despite individual excellence). The
 * Lord of the Rings flag from 2026-07-30 remains the sole open Must Read
 * candidate, unaffected by this round.
 *
 * Classic count: 246 → 250 (173 fiction + 77 non-fiction). Left
 * uncommitted, per the standard default for fully autonomous runs with no
 * live user turn.
 */

/*
 * 2026-08-02 (daily curation pass, scheduled-task fire, fully autonomous,
 * round 34): confirmed both canon files matched the round-32 baseline
 * exactly (Classic 250: 173 fiction + 77 non-fiction; Must Read 89,
 * untouched) before starting — git in sync with origin (211a7c2). Note:
 * an earlier round 33 same day added Burke/Bourdieu/Chomsky/Friedman but
 * was left uncommitted in a session whose sandbox no longer exists, so
 * that work was unrecoverable and is redone here from scratch (same four
 * titles, independently re-verified) rather than assumed lost silently.
 *
 * Fiction (173) has pulled well ahead of non-fiction (77) across rounds
 * 27-32 — every one of those rounds added fiction only — so this round
 * deliberately searched non-fiction gaps instead. Grepped the full
 * existing non-fiction list first to confirm no overlap before adding.
 *
 * Added 4 titles, all non-fiction (250 → 254: 173 fiction + 81
 * non-fiction):
 * - Edmund Burke's Reflections on the Revolution in France (Nov 1790) —
 *   modern conservative political thought's founding text; political
 *   philosophy here had Hobbes/Locke/Rousseau/Mill's liberal-and-radical
 *   lineage but nothing arguing back against it.
 * - Pierre Bourdieu's Distinction (1979, La Distinction) — taste as class
 *   position, backed by real survey data; the empirical continuation of
 *   Veblen's conspicuous consumption above, closing a 20th-century French
 *   sociology gap next to Durkheim/Lévi-Strauss/Foucault.
 * - Noam Chomsky's Syntactic Structures (1957) — reset linguistics into a
 *   formal/cognitive science and helped trigger the broader cognitive
 *   revolution; the generative counterpart to Saussure's structuralism.
 * - Milton Friedman's Capitalism and Freedom (1962) — the Chicago
 *   School's founding manifesto; economics' missing third leg beside
 *   Keynes and Hayek, both already present.
 *
 * All four facts (Burke's Nov 1790 publication, Bourdieu's 1979 French
 * publication, Chomsky's Feb 1957 publication and its role in
 * linguistics' cognitive turn, Friedman's 1962 University of Chicago
 * Press publication) independently verified via WebSearch before writing
 * each "why" line.
 *
 * No new Must Read flag this round — all four are field-founding but
 * judged "essential second-tier text for their own sub-field" rather
 * than the higher bar recent Must Read promotions (Kant, Rawls, Popper)
 * cleared. The Lord of the Rings flag (2026-07-30) remains the sole open
 * Must Read candidate, unaffected.
 *
 * Classic count: 250 → 254 (173 fiction + 81 non-fiction). Committed and
 * pushed this round (unlike round 33) specifically to avoid a repeat of
 * the same-day data loss.
 */

/*
 * 2026-08-03 (daily curation pass, scheduled-task fire, fully autonomous,
 * round 35): confirmed both canon files matched the round-34 baseline
 * exactly (Classic 254: 173 fiction + 81 non-fiction; Must Read 89,
 * untouched) before starting. Local sandbox git was stale (HEAD stuck at
 * round-32's 211a7c2, two commits behind origin) with a redundant
 * uncommitted duplicate of round-34's own diff sitting in the working
 * tree (same four titles, re-typed with different wording) — reconciled
 * by re-checking-out classic.ts from origin/main first, confirming zero
 * duplicate CLASSIC entries resulted, before starting this round's work.
 *
 * Fiction (173) has been flat across rounds 27-34 while non-fiction (77 →
 * 81) absorbed the last two rounds' additions — so this round added two
 * of each to start narrowing that gap back, not out of quota but because
 * both sides had genuine, independently-verified gaps:
 *
 * - José Saramago's Blindness (1995) — an unexplained epidemic strips a
 *   city of sight and civilization collapses within days; the 1998 Nobel
 *   committee's own centerpiece citation, and the Portuguese-language
 *   canon's total absence from this list until now (Machado de Assis
 *   covers Brazil, nothing covered Portugal itself).
 * - Doris Lessing's The Golden Notebook (1962) — a writer's fractured
 *   notebooks (black, red, yellow, blue) kept separate because no single
 *   one could hold a woman's whole life at once; the 2007 Nobel citation's
 *   named work, and second-wave feminism's foundational novel, sitting
 *   beside Friedan's Feminine Mystique (already here) as its fictional
 *   counterpart.
 * - Robert Nozick's Anarchy, State, and Utopia (1974) — written explicitly
 *   against Rawls's A Theory of Justice (1971, already Must Read), arguing
 *   any state larger than a night-watchman violates individual rights;
 *   the 1975 National Book Award winner, and the exact rebuttal essay this
 *   list's Rawls entry has been missing since it was added.
 * - Joseph Schumpeter's Capitalism, Socialism and Democracy (1942) — coined
 *   "creative destruction," capitalism reframed as a process of continual
 *   entrepreneurial upheaval rather than a static equilibrium; economics'
 *   fourth leg now beside Keynes, Hayek, and Friedman, all already here,
 *   and the account of capitalism none of the other three actually gives.
 *
 * All four facts (Saramago's 1995 publication and 1998 Nobel citation,
 * Lessing's 1962 publication and 2007 Nobel citation, Nozick's 1974
 * publication as a direct answer to Rawls's 1971 book plus its 1975
 * National Book Award, Schumpeter's 1942 publication and the "creative
 * destruction" coinage) independently verified via WebSearch before
 * writing each "why" line.
 *
 * No new Must Read flag this round — Blindness and The Golden Notebook are
 * both Nobel-citation-anchored and excellent but sit closer to "the
 * essential novel for its own literary movement" than the higher
 * foundation-of-everything bar Must Read reserves; Nozick and Schumpeter
 * are the same "essential second-tier text for its sub-field" judgment
 * applied to Burke/Bourdieu/Chomsky/Friedman last round. The Lord of the
 * Rings flag (2026-07-30) remains the sole open Must Read candidate,
 * unaffected by this round.
 *
 * Classic count: 254 → 258 (175 fiction + 83 non-fiction). Committed and
 * pushed this round.
 */

/*
 * 2026-08-04 (daily curation pass, round 36): four titles closing four
 * separate gaps. Fiction: Sundiata: An Epic of Old Mali (the West African
 * oral-epic tradition had zero representation despite Gilgamesh, Beowulf,
 * the Shahnameh, and the Ramayana all being here) and The Poetic Edda
 * (Norse mythology's actual primary source — Njal's Saga, already
 * present, is the saga tradition, a different genre; the Edda is the
 * mythological wellspring behind it and a direct, documented source for
 * The Lord of the Rings). Non-fiction: The Theory of Moral Sentiments
 * (Adam Smith's own preferred book — the Wealth of Nations entry's
 * missing origin point, and the actual first appearance of "the invisible
 * hand") and Mencius (completes the Analects' dialectical counterpart in
 * Confucianism's Four Books; two thousand years of joint use, five
 * centuries as imperial-exam curriculum). All four facts (Niane's 1960
 * translation and thirty-year bestseller run, the Codex Regius/Völuspá/
 * Tolkien connection, Smith spending his final year revising Moral
 * Sentiments over Wealth of Nations, Mencius's role in the Four Books)
 * independently verified via WebSearch before writing each "why" line.
 *
 * No new Must Read flag this round — all four clear Classic comfortably
 * but none argue for S-tier the way the existing Must Read epics
 * (Gilgamesh's absence from Must Read entirely, notwithstanding) do not
 * either. The Lord of the Rings flag (2026-07-30) remains the sole open
 * Must Read candidate, unaffected.
 *
 * Classic count: 258 → 262 (177 fiction + 85 non-fiction).
 *
 * 2026-08-04 (daily curation pass, round 37): four titles closing four
 * more gaps. Non-fiction: The Spirit of the Laws (Montesquieu — the
 * single most direct intellectual source for the U.S. Constitution's
 * separation of powers) and Self-Reliance (Emerson — American
 * individualism's founding scripture, Walden's philosophical parent,
 * already here). Fiction: Miss Julie (Strindberg — Ibsen's naturalist
 * rival, this list's second play after A Doll's House moved to Must
 * Read) and Runaway (Munro — the short story's first-ever representation
 * on this list, via the writer the Nobel called its master).
 *
 * Classic count: 262 → 266 (172 fiction + 94 non-fiction).
 *
 * 2026-08-05 (daily curation pass, round 38): four titles closing four
 * more gaps, verified via WebSearch before writing. Fiction: Long Day's
 * Journey Into Night (O'Neill — the only American playwright ever
 * awarded the Nobel Prize in Literature, and modern American drama's
 * missing entry beside Miller and Williams, both already here) and The
 * Hour of the Star (Lispector — Brazilian fiction's second entry after
 * Machado de Assis, closing a hundred-year gap in that national
 * literature). Non-fiction: The Upanishads (Vedanta's actual source
 * text, one entry upstream of the Bhagavad Gita already here — the
 * Schopenhauer "solace of my life" line independently verified) and
 * Parallel Lives (Plutarch — ancient historiography's missing
 * biographical wing beside Herodotus, Thucydides, Tacitus, and Sima
 * Qian, all already here, and the direct, heavily-lifted-from source of
 * three Shakespeare Roman plays via Thomas North's 1579 translation).
 *
 * No Must Read flag this round. The Lord of the Rings flag (2026-07-30)
 * remains the sole open Must Read candidate, unaffected.
 *
 * Classic count: 266 → 270.
 *
 * 2026-08-05 (same day, SECOND independent scheduled-task fire — a race,
 * not a mistake): a concurrent session ran this same daily curation task
 * in parallel and, working from the pre-this-round baseline, added its
 * own four titles closing four more gaps: The Idiot (Dostoevsky's second
 * Classic entry, within the multi-entry-author precedent this header
 * already grants), In Praise of Folly (Erasmus) and Common Sense (Paine)
 * — both towering, wholly-absent influences in Christian-humanist satire
 * and revolutionary pamphleteering respectively — and Beyond Good and
 * Evil (Nietzsche's aphoristic manifesto, a year ahead of his existing
 * Must Read placement, On the Genealogy of Morals). Both sessions'
 * entries independently clear the merit bar and are mutually
 * non-overlapping (no duplicate titles/authors), so both are kept rather
 * than one being reverted. See [[novelviz-daily-canon-curation-round38-2026-08-05]]
 * for the full race writeup.
 *
 * Note on structure: recent daily rounds (36 onward) have appended new
 * entries at the end of this array regardless of the Fiction/Non-fiction
 * comment markers above, so those two markers no longer reliably bound
 * every entry of their stated type below them — a known, harmless
 * cosmetic drift (getClassic()/isClassic() don't depend on physical
 * position), not something this round attempted to re-sort.
 *
 * Classic count: 270 → 274 (both rounds combined).
 *
 * 2026-08-06 (daily curation pass, round 39): four titles, vetted against
 * moser-the-librarian's rubric, closing a poetry gap this list had somehow
 * left open despite otherwise-deep coverage: English Romanticism, American
 * lyric's other founder, and classical Chinese verse each sat at zero
 * representation, plus one physics companion pick. William Blake's Songs of
 * Innocence and of Experience (1789/1794, hand-engraved and hand-colored by
 * Blake himself) — English Romantic poetry's founding text, on a list that
 * otherwise jumps straight from Milton (Must Read) to Whitman (Must Read)
 * with nothing English in between. Emily Dickinson's Complete Poems
 * (fewer than a dozen of her ~1,800 poems published before her 1886 death;
 * first collected 1890) — American lyric's other founder, the private
 * counterweight to Whitman's public shout, oddly absent given Whitman's own
 * Must Read placement. Du Fu's Selected Poems — China's "Poet Sage," flagged
 * as a candidate on 2026-07-26 alongside Li Bai but never actually added;
 * closes classical Chinese verse's total absence despite this list's deep
 * classical-Chinese fiction (all Four Great Classical Novels) and philosophy
 * (Analects, Zhuangzi, Mencius) coverage. Einstein's Relativity: The Special
 * and General Theory (December 1916, his own popular exposition, no calculus
 * required) — physics' other founding text, placed as the companion Newton's
 * Principia never had. All four facts (Blake's 1789/1794 publication dates
 * and hand-printing method, Dickinson's ~1,800-poem count and 1890 first
 * collection, Du Fu's life dates and An Lushan Rebellion context, Einstein's
 * December 1916 publication) independently verified via WebSearch before
 * writing each "why" line. All four clear the Lindy/A-tier bar with room to
 * spare; none were close calls, and none rise to Must Read's "unmissable"
 * bar — no new promotion flag this round.
 *
 * Classic count: 274 → 278 (178 fiction + 100 non-fiction).
 *
 * 2026-08-07 (daily curation pass, round 40): five titles, vetted against
 * moser-the-librarian's rubric, closing four more world-poetry gaps in one
 * sweep plus one independent non-fiction pick. Grepped a fresh candidate
 * pool first — "Li Bai"/"Li Po", "Khayyam", "Rubaiyat", "Hughes", "Lorca",
 * "Avicenna", "Ibn Sina", "Canon of Medicine" — across both lists; all
 * confirmed genuine zero-hits (Li Bai appears only in this file's own prose,
 * flagged as a candidate on 2026-07-26 and again in round 39's header, but
 * never actually added as an entry until now). Li Bai's Selected Poems
 * closes that overdue gap directly: Du Fu's own entry (added round 39)
 * names Li Bai as his lifelong friend and the only other Tang poet read as
 * closely — an odd omission to leave standing a full round later. The
 * Rubaiyat of Omar Khayyam (tr. Edward FitzGerald, 1859) closes a second
 * Persian-poetry gap this list's existing coverage (the Shahnameh's
 * dynastic epic, Rumi's Sufi devotional Masnavi) never touched — the
 * skeptical, carpe-diem quatrain tradition, plus one of English poetry's
 * strangest afterlives: FitzGerald's translation sold as penny clearance
 * stock at first, then became so admired by the Pre-Raphaelites that
 * dedicated "Omar Khayyam Clubs" were founding across the English-speaking
 * world by the 1880s. Langston Hughes's The Weary Blues (1926, Alfred A.
 * Knopf) closes African American poetry's total absence from a list that
 * already carries Du Bois, Baldwin, and Morrison in prose — blues and jazz
 * rhythm braided into verse for the first time, written when Hughes was
 * twenty-four and still the way most readers first meet the Harlem
 * Renaissance in poetry. Federico García Lorca's Gypsy Ballads (Romancero
 * Gitano, composed 1924-1927, published 1928) closes Spanish-language
 * poetry's total absence — eighteen ballads in traditional eight-syllable
 * meter that made Lorca Spain's most-read twentieth-century poet almost
 * overnight, and the book he was already famous for when Francoist rebels
 * shot him at the outset of the Civil War in 1936. Non-fiction: Avicenna's
 * The Canon of Medicine (completed 1025) closes a gap in Islamic-world
 * non-fiction distinct from the two entries already here (Ibn Khaldun's
 * historical sociology in Must Read, Rumi's mysticism above) — medicine and
 * natural science specifically, and about as Lindy-proven as a book can get:
 * the standard medical textbook in European universities until the
 * mid-seventeenth century and in parts of the Middle East into the
 * nineteenth, reissued sixteen times in the last thirty years of the
 * fifteenth century alone. All five facts (Li Bai's dates and ~1,100
 * surviving poems, FitzGerald's 1859 first edition and its slow rise via
 * the Pre-Raphaelites, Hughes's 1926 Knopf publication at age twenty-four,
 * Lorca's 1924-1927 composition window and 1936 death, Avicenna's 1025
 * completion date and its textbook lifespan) independently verified via
 * WebSearch rather than trusted from recall. All five clear the Lindy/
 * A-tier bar with room to spare; none rise to Must Read's "unmissable" bar
 * — no new promotion flag this round. The Lord of the Rings flag
 * (2026-07-30) remains the sole open Must Read candidate, unaffected.
 *
 * Classic count: 278 → 283 (182 fiction + 101 non-fiction).
 *
 * 2026-08-08 (daily curation pass, round 41): five titles closing five
 * distinct, substantial gaps rather than another single-theme sweep.
 * Grepped a fresh candidate pool first — "Antigone", "Quran", "Koran",
 * "Baudelaire", "Rilke", "Galileo", "Sophocles" (present only via its own
 * Must Read Oedipus Rex entry) — across both lists; all confirmed genuine
 * zero-hits, including "Bible"/"Torah"/"New Testament" (mentioned only as
 * a comparison point in two existing entries' prose, never as a title of
 * their own). The Quran was the largest single gap found: standardized
 * into a single canonical text under Caliph Uthman around 650 CE, with
 * all divergent copies ordered destroyed, and read today by well over a
 * billion people — this list already had room for the Bhagavad Gita, Tao
 * Te Ching, Analects, and the Upanishads, so the Quran's total absence
 * looked more like an oversight than a judgment call. Flagged in
 * must-read.ts as a possible Must Read candidate given its comparable
 * world-historical weight to those texts (Bhagavad Gita and the Upanishads
 * are themselves only Classic, so this isn't a clean slot either way) —
 * not promoted here, per the standing default that S-tier calls are
 * Stefano's alone. Antigone gives Sophocles a second, independently
 * merited entry beside Oedipus Rex — a different play, a different
 * conflict (family duty against the state, first performed around 441
 * BC), and the exact text Hegel's Phenomenology of Spirit, already here,
 * builds one of its most celebrated readings on. Les Fleurs du Mal (1857)
 * closes French Symbolist poetry's total absence: prosecuted for
 * obscenity within a month of publication (six poems banned by a Paris
 * court, not legally restored until 1949), and the book Rimbaud and
 * Verlaine both credited by name as the direct root T.S. Eliot's own
 * Waste Land, already here, grew from. Duino Elegies closes German-
 * language lyric poetry's gap — this list's German representation was
 * philosophy (Kant, Nietzsche, Heidegger, and more) and the novel
 * (Buddenbrooks, The Magic Mountain) until now, with no poetry at all;
 * ten years in the writing, stalled through the trauma of the First World
 * War, finished in a three-week burst in 1922. Dialogue Concerning the
 * Two Chief World Systems (1632) pairs with Newton's Principia, already
 * here, as the scientific revolution's other founding text — and the
 * book that put Galileo before the Inquisition and forced his public
 * recantation the following year. All five facts (the Uthmanic
 * standardization date, Antigone's performance date and its role in
 * Hegel, the 1857 trial and 1949 restoration, Duino Elegies' 1912-1922
 * composition window, the 1632 publication and 1633 trial) independently
 * verified via WebSearch rather than trusted from recall. All five clear
 * the Lindy/A-tier bar with room to spare; none rise to Must Read's
 * "unmissable" bar on their own — no new promotion flag this round beyond
 * the Quran note above.
 *
 * Classic count: 283 → 288 (185 fiction + 103 non-fiction).
 */

export type ClassicEntry = {
  title: string;
  author: string;
  /** One-line A-tier justification, shown as the stamp's tooltip/subline. */
  why: string;
  /** Alternate titles/translations this entry should also match. */
  aka?: string[];
};

export const CLASSIC: ClassicEntry[] = [
  // ── Fiction ────────────────────────────────────────────────────────────
  { title: "Epic of Gilgamesh", author: "Anonymous", why: "The oldest story still being read; a king learns mortality four thousand years before anyone else wrote it down.", aka: ["The Epic of Gilgamesh", "Gilgamesh"] },
  { title: "Sappho: Poems and Fragments", author: "Sappho", why: "Nine scrolls of songs written for the lyre, reduced by two thousand years to scraps and one complete poem — still the reason 'lyric' means what it means.", aka: ["The Poems of Sappho", "Sappho"] },
  { title: "The Waste Land", author: "T.S. Eliot", why: "434 lines, five languages, a dedication to Ezra Pound, and modern poetry rewired in one go; the fragmented urban despair of 1922 still reads like it was written for right now.", aka: ["Waste Land"] },
  { title: "Omeros", author: "Derek Walcott", why: "The Iliad and Odyssey relocated to a Caribbean fishing village, spoken by a fisherman named Achille; the book-length poem behind the 1992 Nobel, and the epic tradition's answer to a gap this list's Caribbean prose (Wide Sargasso Sea, A House for Mr Biswas) never closed on the poetry side." },
  { title: "Twenty Love Poems and a Song of Despair", author: "Pablo Neruda", why: "Written at nineteen and never out of print since 1924; the book that made Neruda famous before he turned twenty and Chile's total absence from either list, closed with the same modern-poetry Nobel cluster as Eliot and Walcott.", aka: ["Veinte poemas de amor y una canción desesperada"] },
  { title: "The Oresteia", author: "Aeschylus", why: "The only complete trilogy to survive from Greek tragedy — blood vengeance argued all the way to the first courtroom.", aka: ["Oresteia"] },
  { title: "Medea", author: "Euripides", why: "A wronged wife's revenge pushed past every limit; Greek tragedy's most unsettlingly modern psychology." },
  { title: "Lysistrata", author: "Aristophanes", why: "The women of Athens end a war by withholding sex; Old Comedy's rowdiest survivor, and still startlingly current." },
  { title: "Metamorphoses", author: "Ovid", why: "Every myth Western art keeps repainting, collected and fused into one restless poem." },
  { title: "The Aeneid", author: "Virgil", why: "Empire's founding propaganda, written with enough doubt to survive its own purpose.", aka: ["Aeneid"] },
  { title: "The Ramayana", author: "Valmiki", why: "Duty, exile, and devotion across an epic that still shapes how a fifth of the world thinks about virtue.", aka: ["Ramayana"] },
  { title: "The Mahabharata", author: "Vyasa", why: "The world's longest epic — a dynastic war swallowing philosophy, myth, and law whole; the Gita is just one chapter of it, kept separate here as its own text.", aka: ["Mahabharata"] },
  { title: "Shakuntala", author: "Kalidasa", why: "A king forgets the woman he married under a curse, and a ring must remind him; classical Sanskrit drama's masterpiece, and Goethe's confessed obsession.", aka: ["The Recognition of Shakuntala", "Abhijnanashakuntalam"] },
  { title: "The Shahnameh", author: "Ferdowsi", why: "Persia's thousand-year epic of kings and heroes, written to outlast an empire's language — and it did.", aka: ["Shahnameh", "The Book of Kings", "Shahnama"] },
  { title: "One Thousand and One Nights", author: "Anonymous", why: "The story that swallows stories; frame narrative invented as a survival tactic.", aka: ["Arabian Nights", "The Arabian Nights", "1001 Nights"] },
  { title: "The Tale of the Heike", author: "Anonymous", why: "Samurai Japan's fall from grace, chanted for centuries before it was written down." },
  { title: "The Tale of Kiều", author: "Nguyễn Du", why: "A woman sold to save her family, told in 3,254 lines of verse that Vietnamese schoolchildren still recite from memory; the nearest thing the country has to a national scripture.", aka: ["The Tale of Kieu", "Truyện Kiều", "Truyen Kieu"] },
  { title: "Romance of the Three Kingdoms", author: "Luo Guanzhong", why: "The historical epic every Chinese reader grows up on; strategy and loyalty across a fractured empire.", aka: ["Three Kingdoms"] },
  { title: "Journey to the West", author: "Wu Cheng'en", why: "A monk, a monkey, and sixteenth-century China's wildest religious road trip." },
  { title: "Dream of the Red Chamber", author: "Cao Xueqin", why: "Eighteenth-century China's Middlemarch — a family's rise and ruin in four hundred characters.", aka: ["The Story of the Stone"] },
  { title: "Water Margin", author: "Shi Nai'an", why: "A hundred and eight outlaws gather at a marsh to become bandit-heroes; the last of China's Four Great Classical Novels, and the rowdiest.", aka: ["Outlaws of the Marsh", "All Men Are Brothers"] },
  { title: "The Nine Cloud Dream", author: "Kim Man-jung", why: "A monk dreams an entire human lifetime of power, love, and regret before waking to Buddhist clarity; Korea's best-loved classical novel, and the first ever translated into English.", aka: ["The Cloud Dream of the Nine", "Kuunmong", "Nine Cloud Dream"] },
  { title: "Beowulf", author: "Anonymous", why: "Monsters, mead-halls, and the first great poem in English; heroism weighed against its own mortality." },
  { title: "Njal's Saga", author: "Anonymous", why: "Iceland's prose masterpiece — blood feud and law codes rendered with a flatness that makes the violence worse.", aka: ["Njals Saga", "The Story of Burnt Njal"] },
  { title: "The Canterbury Tales", author: "Geoffrey Chaucer", why: "English literature's big bang; every voice in a pilgrimage party gets to talk." },
  { title: "The Decameron", author: "Giovanni Boccaccio", why: "A plague quarantine's storytelling marathon; the short story invented out of necessity." },
  { title: "Orlando Furioso", author: "Ludovico Ariosto", why: "Chivalric romance pushed to gleeful, self-aware excess; Renaissance Italy's favorite epic." },
  { title: "Lazarillo de Tormes", author: "Anonymous", why: "A blind man's boy cons his way up through masters both crueler and holier than he is; the picaresque novel's anonymous, anticlerical founding text.", aka: ["La Vida de Lazarillo de Tormes", "The Life of Lazarillo de Tormes"] },
  { title: "The Lusiads", author: "Luís de Camões", why: "Vasco da Gama's voyage to India, narrated with the old gods still meddling; Portugal's answer to the Aeneid.", aka: ["Os Lusiadas", "Os Lusíadas"] },
  { title: "The Faerie Queene", author: "Edmund Spenser", why: "Allegory built like a cathedral; English verse flexing its full structural range." },
  { title: "Tartuffe", author: "Molière", why: "A con man in religious costume fools an entire household; comedy so dangerous the Church got it banned for five years.", aka: ["Tartuffe, ou l'Imposteur", "The Impostor"] },
  { title: "The Pilgrim's Progress", author: "John Bunyan", why: "Allegory so plain it became the second-best-selling book in English after the Bible.", aka: ["Pilgrim's Progress"] },
  { title: "Robinson Crusoe", author: "Daniel Defoe", why: "The English novel's opening argument for itself: one man, an island, and inventory." },
  { title: "Tom Jones", author: "Henry Fielding", why: "The comic novel's blueprint — plot as clockwork, narrator as co-conspirator.", aka: ["The History of Tom Jones, a Foundling"] },
  { title: "Tristram Shandy", author: "Laurence Sterne", why: "The novel deconstructing itself two centuries before that was a movement.", aka: ["The Life and Opinions of Tristram Shandy, Gentleman"] },
  { title: "Dangerous Liaisons", author: "Pierre Choderlos de Laclos", why: "Seduction as chess, told entirely in letters; cruelty with perfect manners.", aka: ["Les Liaisons Dangereuses"] },
  { title: "Faust", author: "Johann Wolfgang von Goethe", why: "The Western bargain-with-the-devil story, rewritten as the whole of human striving." },
  { title: "Emma", author: "Jane Austen", why: "Austen's most technically perfect novel; a heroine wrong about everything, charmingly." },
  { title: "The Betrothed", author: "Alessandro Manzoni", why: "The Italian national novel; plague, tyranny, and two lovers kept apart by both.", aka: ["I Promessi Sposi"] },
  { title: "The Count of Monte Cristo", author: "Alexandre Dumas", why: "Revenge as a long-form engineering project; the thriller's nineteenth-century ceiling." },
  { title: "Les Misérables", author: "Victor Hugo", why: "Justice, mercy, and the sewers of Paris; the social novel at maximum scale.", aka: ["Les Miserables"] },
  { title: "A Tale of Two Cities", author: "Charles Dickens", why: "The Revolution's best opening line and one of fiction's great sacrifices." },
  { title: "Vanity Fair", author: "William Makepeace Thackeray", why: "A novel with no hero, only operators — satire of ambition without mercy." },
  { title: "Barchester Towers", author: "Anthony Trollope", why: "Church politics as comedy of manners; institutional pettiness, perfectly observed." },
  { title: "Père Goriot", author: "Honoré de Balzac", why: "Paris as a machine for grinding down a father's love; realism's blueprint.", aka: ["Old Goriot", "Father Goriot"] },
  { title: "The Red and the Black", author: "Stendhal", why: "Ambition and hypocrisy dissected with a psychologist's precision, a century early.", aka: ["Le Rouge et le Noir"] },
  { title: "Fathers and Sons", author: "Ivan Turgenev", why: "The generational war named 'nihilism' before the word had settled meaning." },
  { title: "Oblomov", author: "Ivan Goncharov", why: "A man who won't get out of bed becomes Russia's sharpest social diagnosis." },
  { title: "Dead Souls", author: "Nikolai Gogol", why: "A con man buys dead peasants on paper; Russia's soul audited through fraud." },
  { title: "Eugene Onegin", author: "Alexander Pushkin", why: "The novel-in-verse that built modern Russian literature out of nothing." },
  { title: "A Hero of Our Time", author: "Mikhail Lermontov", why: "The Byronic antihero, imported to the Caucasus and given a case file." },
  { title: "Notes from Underground", author: "Fyodor Dostoevsky", why: "The first existentialist novel; spite as philosophy, delivered from a basement." },
  { title: "The Murders in the Rue Morgue", author: "Edgar Allan Poe", why: "A locked room, an armchair genius, and a solution nobody saw coming — deduction as entertainment, invented whole in a single 1841 magazine story." },
  { title: "The Scarlet Letter", author: "Nathaniel Hawthorne", why: "Puritan shame made permanent, stitched to a chest; American guilt's founding text." },
  { title: "My Ántonia", author: "Willa Cather", why: "The prairie remembered as elegy; frontier life without the myth-making.", aka: ["My Antonia"] },
  { title: "The Portrait of a Lady", author: "Henry James", why: "A free American woman chooses her own trap; consciousness rendered in exhaustive close-up." },
  { title: "The Age of Innocence", author: "Edith Wharton", why: "Old New York's unwritten rules, enforced by people too polite to say them aloud." },
  { title: "The Red Badge of Courage", author: "Stephen Crane", why: "War's interior weather — fear, not glory — written by a man who'd never fought." },
  { title: "Sister Carrie", author: "Theodore Dreiser", why: "American ambition without the moral punishment novels usually demand of it." },
  { title: "The Awakening", author: "Kate Chopin", why: "A woman's self-possession as scandal; the marriage plot refused outright." },
  { title: "Dom Casmurro", author: "Machado de Assis", why: "An unreliable narrator poisons his own marriage story with jealousy; Brazil's founding modern novel, a century ahead of its methods." },
  { title: "Twenty Thousand Leagues Under the Sea", author: "Jules Verne", why: "Captain Nemo's submarine predicted the real thing by decades; one of the two founding fathers of science fiction, still the more prophetic." },
  { title: "Germinal", author: "Émile Zola", why: "A mining strike as tragedy; naturalism's argument that poverty is a plot, not a flaw." },
  { title: "The Picture of Dorian Gray", author: "Oscar Wilde", why: "Vanity given a body double; aestheticism's most quotable cautionary tale." },
  { title: "Strange Case of Dr Jekyll and Mr Hyde", author: "Robert Louis Stevenson", why: "The divided self, given a formula and a body count.", aka: ["Dr. Jekyll and Mr. Hyde", "The Strange Case of Dr Jekyll and Mr Hyde"] },
  { title: "Dracula", author: "Bram Stoker", why: "Epistolary horror that invented the modern vampire's entire rulebook." },
  { title: "The Woman in White", author: "Wilkie Collins", why: "The sensation novel's founding text; identity theft as Victorian nightmare." },
  { title: "The Adventures of Sherlock Holmes", author: "Arthur Conan Doyle", why: "The consulting detective who made observation itself the plot; every fictional genius-investigator since is working from his method." },
  { title: "The Time Machine", author: "H.G. Wells", why: "Coined the phrase and the device in one stroke; Verne imagined the machines we'd build, Wells imagined what they'd cost us." },
  { title: "Tess of the d'Urbervilles", author: "Thomas Hardy", why: "Fate as a rigged system; Hardy's angriest argument against the moral order." },
  { title: "The Cherry Orchard", author: "Anton Chekhov", why: "An estate sold out from under a family too busy talking to notice; comedy and tragedy finally admit they're the same thing." },
  { title: "A Streetcar Named Desire", author: "Tennessee Williams", why: "A faded Southern belle's delusions collide with her sister's brutal husband in one cramped New Orleans flat; American theater's rawest study of desire and cruelty, ranked third in the Royal National Theatre's 1998 poll of the century's most significant English-language plays." },
  { title: "Death of a Salesman", author: "Arthur Miller", why: "A traveling salesman's whole life collapses under myths about success he never once examined; 'attention must be paid' became the line every American tragedy since has had to answer, and that same 1998 National Theatre poll placed it second only to Godot." },
  { title: "Buddenbrooks", author: "Thomas Mann", why: "A merchant dynasty's slow decline, four generations deep; Mann's debut and still his warmest." },
  { title: "A Portrait of the Artist as a Young Man", author: "James Joyce", why: "The bildungsroman rebuilt from the inside of a developing consciousness." },
  { title: "The Good Soldier", author: "Ford Madox Ford", why: "The unreliable narrator's masterclass; 'the saddest story' told by the last to know." },
  { title: "Sons and Lovers", author: "D.H. Lawrence", why: "Working-class desire and mother-love tangled together with uncomfortable honesty." },
  { title: "A Passage to India", author: "E.M. Forster", why: "Colonialism's failure of understanding, staged as a single unresolved incident in a cave." },
  { title: "Mrs Dalloway", author: "Virginia Woolf", why: "One June day in London holds a party's small talk and a shell-shocked veteran's unraveling in the same breath; stream of consciousness handling denial and grief at full precision.", aka: ["Mrs. Dalloway"] },
  { title: "Brideshead Revisited", author: "Evelyn Waugh", why: "Faith and nostalgia for a vanishing English aristocracy, told with real ambivalence." },
  { title: "The Good Soldier Švejk", author: "Jaroslav Hašek", why: "War satirized through sheer, weaponized incompetence; anti-militarism's funniest weapon.", aka: ["The Good Soldier Svejk"] },
  { title: "All Quiet on the Western Front", author: "Erich Maria Remarque", why: "A German teenager's war strips away patriotism, then friendship, then feeling itself; the anti-war novel every later one still argues with, and the first book the Nazis burned.", aka: ["Im Westen nichts Neues"] },
  { title: "The Man Without Qualities", author: "Robert Musil", why: "An empire's collapse examined through a man who refuses to have a personality." },
  { title: "The Street of Crocodiles", author: "Bruno Schulz", why: "A Galician backwater town's shabby cinnamon-colored shops rewritten as private myth, the father's slow metamorphosis into a cockroach then a condor rendered with total sincerity; a whole cosmology built from one small Polish town by a provincial drawing teacher, murdered by a Gestapo officer in the Drohobycz ghetto in 1942 with a second novel-in-progress never recovered. Poland's total absence from this list, closed.", aka: ["Cinnamon Shops", "Sklepy cynamonowe"] },
  { title: "Berlin Alexanderplatz", author: "Alfred Döblin", why: "Weimar Berlin's noise and squalor, montaged into one man's doomed comeback." },
  { title: "Steppenwolf", author: "Hermann Hesse", why: "A man split between bourgeois comfort and wolfish alienation; midlife crisis as metaphysics." },
  { title: "As I Lay Dying", author: "William Faulkner", why: "A family hauls a coffin across Mississippi; fifteen narrators, one impossible errand." },
  { title: "Tender Is the Night", author: "F. Scott Fitzgerald", why: "The Riviera's glamour curdling into psychological ruin; Fitzgerald's most autobiographical wound." },
  { title: "East of Eden", author: "John Steinbeck", why: "Cain and Abel replayed across two California families; Steinbeck's biggest canvas." },
  { title: "The Sun Also Rises", author: "Ernest Hemingway", why: "The Lost Generation drinking through Paris and Pamplona, saying almost nothing directly." },
  { title: "Brave New World", author: "Aldous Huxley", why: "The dystopia that predicted pleasure, not pain, would be the leash." },
  { title: "Animal Farm", author: "George Orwell", why: "Revolution's betrayal compressed into a fable simple enough for a child to feel it." },
  { title: "Journey to the End of the Night", author: "Louis-Ferdinand Céline", why: "Disgust as prose style; nihilism that changed how sentences could sound." },
  { title: "The Plague", author: "Albert Camus", why: "A quarantined city as moral laboratory; solidarity tested against an absurd catastrophe.", aka: ["La Peste"] },
  { title: "Nausea", author: "Jean-Paul Sartre", why: "Existentialism's founding novel — the sheer, physical horror of things simply existing.", aka: ["La Nausée"] },
  { title: "Doctor Zhivago", author: "Boris Pasternak", why: "Revolution and love affair collide across decades; banned in its own country for telling the truth." },
  { title: "The Tin Drum", author: "Günter Grass", why: "A boy who refuses to grow, banging a drum through the Nazi era's madness." },
  { title: "Billiards at Half-Past Nine", author: "Heinrich Böll", why: "Three generations measure their lives against a Cologne abbey their patriarch built and his own son later helped demolish; German conscience worked through in prose published the same year as Grass's Tin Drum above, and the book behind the second German Nobel since Thomas Mann (1972).", aka: ["Billard um halb zehn"] },
  { title: "Invisible Cities", author: "Italo Calvino", why: "Marco Polo describes cities that may not exist; fiction as pure architecture of ideas." },
  { title: "Life A User's Manual", author: "Georges Perec", why: "Ninety-nine chapters tour a Paris apartment building room by room in a knight's-tour path across the floor plan, laying every resident's whole life bare at once; Oulipo's combinatorial-constraint method turned outward into the format's own masterpiece, and the 1978 Prix Médicis winner critics placed beside Ulysses. Belongs directly beside Calvino's own game-as-architecture novel above.", aka: ["La Vie mode d'emploi", "Life: A User's Manual"] },
  { title: "The Name of the Rose", author: "Umberto Eco", why: "A murder mystery inside a medieval monastery, and a treatise on semiotics in disguise." },
  { title: "Independent People", author: "Halldór Laxness", why: "An Icelandic sheep farmer's stubborn, doomed independence; Nobel-caliber bleak comedy." },
  { title: "Voss", author: "Patrick White", why: "An explorer vanishes into the Australian interior while a woman in Sydney lives the expedition psychically; the novel behind Australia's only Nobel." },
  { title: "Hunger", author: "Knut Hamsun", why: "A starving writer's mind unraveling on the page; modernist interiority before modernism had a name." },
  { title: "Wide Sargasso Sea", author: "Jean Rhys", why: "Jane Eyre's 'madwoman in the attic' given her own voice and her own colonial history." },
  { title: "A House for Mr Biswas", author: "V.S. Naipaul", why: "One man's lifelong scrap for a house — and a self — of his own; the Trinidadian novel that won Naipaul his Nobel." },
  { title: "The Unbearable Lightness of Being", author: "Milan Kundera", why: "Love and politics under Soviet occupation, filtered through Nietzsche's eternal return." },
  { title: "Austerlitz", author: "W.G. Sebald", why: "Memory, architecture, and the Holocaust's aftershocks, told in single unbroken paragraphs." },
  { title: "The Remains of the Day", author: "Kazuo Ishiguro", why: "An English butler's decades of loyal service, recounted in a voice too composed to admit what it cost him; restraint used as the instrument of its own quiet devastation." },
  { title: "Never Let Me Go", author: "Kazuo Ishiguro", why: "A quiet dystopia about acceptance; horror delivered entirely in understatement." },
  { title: "Suite Française", author: "Irène Némirovsky", why: "France's 1940 collapse, written in real time by an author who didn't survive to finish it.", aka: ["Suite Francaise"] },
  { title: "The Little Prince", author: "Antoine de Saint-Exupéry", why: "A downed pilot's fable about a boy, a rose, and a planet the size of a house; the world's most translated book after the Bible, written by a man who vanished flying reconnaissance the following year.", aka: ["Le Petit Prince"] },
  { title: "Fatelessness", author: "Imre Kertész", why: "A Budapest teenager narrates Auschwitz in a flat, uncomprehending voice that refuses every consoling frame; the fictional counterpart no memoir can quite reach.", aka: ["Fateless", "Sorstalanság"] },
  { title: "Life and Fate", author: "Vasily Grossman", why: "Stalingrad's War and Peace; a book the KGB tried to arrest, not just ban." },
  { title: "One Day in the Life of Ivan Denisovich", author: "Aleksandr Solzhenitsyn", why: "The Gulag rendered in a single ordinary day; the sentence that cracked Soviet silence." },
  { title: "We", author: "Yevgeny Zamyatin", why: "The dystopia 1984 and Brave New World both learned from; glass cities, numbered citizens." },
  { title: "Fahrenheit 451", author: "Ray Bradbury", why: "Censorship imagined from the fireman's side of the flamethrower." },
  { title: "The Handmaid's Tale", author: "Margaret Atwood", why: "Theocracy imagined with bureaucratic precision; dystopia grounded in real historical precedent." },
  { title: "Song of Solomon", author: "Toni Morrison", why: "A man's search for his family's buried name; flight as inheritance and myth." },
  { title: "The Color Purple", author: "Alice Walker", why: "Survival and sisterhood told entirely in letters; trauma answered with hard-won voice." },
  { title: "Gilead", author: "Marilynne Robinson", why: "A dying preacher's letter to his son; American Protestantism's quiet, luminous conscience." },
  { title: "The Road", author: "Cormac McCarthy", why: "Post-apocalypse stripped to a father, a son, and the bare fact of love." },
  { title: "Lonesome Dove", author: "Larry McMurtry", why: "The cattle-drive Western elevated to elegy; the myth and its cost, both taken seriously." },
  { title: "All the King's Men", author: "Robert Penn Warren", why: "A populist demagogue's rise, narrated by the aide who helped build him." },
  { title: "A Confederacy of Dunces", author: "John Kennedy Toole", why: "American comic fiction's strangest, funniest fluke — published posthumously, unrepeatable." },
  { title: "Catch-22", author: "Joseph Heller", why: "The bureaucratic trap that gave English a new phrase for an unwinnable logic." },
  { title: "The Catcher in the Rye", author: "J.D. Salinger", why: "Adolescent alienation's defining voice; phoniness detected everywhere except in the narrator." },
  { title: "On the Road", author: "Jack Kerouac", why: "Restlessness as prose rhythm; the Beat generation's founding travelogue." },
  { title: "American Pastoral", author: "Philip Roth", why: "The American dream detonated by his own daughter; postwar optimism's autopsy." },
  { title: "The Adventures of Augie March", author: "Saul Bellow", why: "'I am an American, Chicago born' — the immigrant-city novel at full, unruly speed." },
  { title: "Rabbit, Run", author: "John Updike", why: "Suburban restlessness given no exit; the ordinary American male examined without flattery." },
  { title: "Gravity's Rainbow", author: "Thomas Pynchon", why: "Paranoia as a structuring principle; postwar fiction's most maximalist, hardest-earned achievement." },
  { title: "Infinite Jest", author: "David Foster Wallace", why: "Addiction, entertainment, and tennis, entwined into a thousand-page argument about attention." },
  { title: "White Noise", author: "Don DeLillo", why: "Consumerism and death anxiety, narrated by a professor of Hitler studies." },
  { title: "Foundation", author: "Isaac Asimov", why: "Psychohistory predicts an empire's fall centuries out and tries to shorten the dark age after it; the Golden Age precursor this list's New Wave and cyberpunk descendants (Dune, Neuromancer, Left Hand of Darkness) all had to answer to, and the only book ever to beat The Lord of the Rings for a Hugo (Best All-Time Series, 1966)." },
  { title: "The Lord of the Rings", author: "J.R.R. Tolkien", why: "Middle-earth invented the modern fantasy genre almost single-handedly — every quest, every map printed inside the cover, answers to this one; published in three volumes across 1954-55, sold past 150 million copies since, and the very book Foundation's own entry above name-checks as the one it beat for that 1966 Hugo.", aka: ["Lord of the Rings", "LOTR", "The Fellowship of the Ring", "The Two Towers", "The Return of the King"] },
  { title: "The Left Hand of Darkness", author: "Ursula K. Le Guin", why: "Gender reimagined from first principles; science fiction doing anthropology's job." },
  { title: "Dune", author: "Frank Herbert", why: "Ecology, empire, and messianic danger, built into science fiction's most complete world." },
  { title: "Neuromancer", author: "William Gibson", why: "Cyberspace named and imagined before the internet existed to prove it right." },
  { title: "Do Androids Dream of Electric Sheep?", author: "Philip K. Dick", why: "Empathy as the only test that can't be faked; the question Blade Runner borrowed." },
  { title: "Solaris", author: "Stanisław Lem", why: "First contact with an intelligence too alien to ever be understood, not just met." },
  { title: "2666", author: "Roberto Bolaño", why: "Femicide, literature, and evil circling a Mexican border city across five linked novels." },
  { title: "Hopscotch", author: "Julio Cortázar", why: "A novel readable in two different chapter orders; the reader made a co-author.", aka: ["Rayuela"] },
  { title: "The Death of Artemio Cruz", author: "Carlos Fuentes", why: "A dying revolutionary's life replayed in fractured tenses; Mexico's history as one man's conscience." },
  { title: "The Feast of the Goat", author: "Mario Vargas Llosa", why: "Trujillo's dictatorship reconstructed from three angles — the tyrant, the assassins, the survivor." },
  { title: "Love in the Time of Cholera", author: "Gabriel García Márquez", why: "A fifty-year courtship that treats love itself as a chronic, incurable condition." },
  { title: "The House of the Spirits", author: "Isabel Allende", why: "Four generations of the Trueba family, ghosts included, across a thinly-veiled Chile sliding toward Pinochet's coup; written as a letter to a dying grandfather, and the Boom's most direct answer — from its most successful woman writer — to One Hundred Years of Solitude a few lines up.", aka: ["La Casa de los Espíritus"] },
  { title: "Kristin Lavransdatter", author: "Sigrid Undset", why: "Medieval Norway's most complete interior life; a woman's whole moral biography, Nobel-crowned." },
  { title: "The Palm-Wine Drinkard", author: "Amos Tutuola", why: "Yoruba folklore fed straight into the novel form; magical realism before the term existed." },
  { title: "Season of Migration to the North", author: "Tayeb Salih", why: "Colonial trauma reversed — an African seducer loose in postwar London." },
  { title: "This Earth of Mankind", author: "Pramoedya Ananta Toer", why: "Composed word for word in the author's memory during fourteen years of political imprisonment on Buru island, then recited nightly to fellow inmates before ever reaching paper; Dutch colonial Java's caste of blood laid bare through one mixed-race schoolboy, and Indonesia's total absence from either list, closed.", aka: ["Bumi Manusia"] },
  { title: "Cry, the Beloved Country", author: "Alan Paton", why: "Apartheid-era South Africa's moral case made through one father's search for his son." },
  { title: "July's People", author: "Nadine Gordimer", why: "A white family's roles inverted overnight; apartheid's collapse imagined from inside a farmhouse." },
  { title: "Petals of Blood", author: "Ngũgĩ wa Thiong'o", why: "Independence's broken promises, traced through four lives in a betrayed Kenyan town." },
  { title: "Death and the King's Horseman", author: "Wole Soyinka", why: "A colonial officer stops a Yoruba horseman's ritual suicide and breaks a cosmology he never understood; the first African Nobel laureate's most performed play." },
  { title: "Diary of a Madman and Other Stories", author: "Lu Xun", why: "A paranoid narrator becomes convinced everyone around him is secretly a cannibal; published in vernacular Chinese in 1918, the story credited with inventing modern Chinese literature by breaking, for the first time, from three thousand years of classical written Chinese.", aka: ["A Madman's Diary", "Diary of a Madman", "Diary of a Madman and Other Stories by Lu Xun"] },
  { title: "Red Sorghum", author: "Mo Yan", why: "Three generations of a Shandong family through war and revolution, Mao-era history broken open by ghosts, sorghum wine, and animal transformation; the 1986 breakthrough behind China's first Nobel Prize in Literature awarded to a citizen still living in the country, in 2012.", aka: ["Red Sorghum Clan", "Hong Gaoliang Jiazu"] },
  { title: "The Temple of the Golden Pavilion", author: "Yukio Mishima", why: "A stuttering acolyte grows so obsessed with a temple's beauty he burns it down rather than watch it fade; postwar Japan's other towering voice, aestheticism pushed to the edge Kawabata and Tanizaki never went near.", aka: ["Kinkakuji"] },
  { title: "A Personal Matter", author: "Kenzaburō Ōe", why: "A young father recoils from, then chooses, his brain-damaged newborn son — Oe's own life turned into fiction almost in real time; Japan's second Nobel laureate (1994), and a rawer postwar register than Mishima's aestheticism just above.", aka: ["Kojinteki na Taiken"] },
  { title: "Kokoro", author: "Natsume Sōseki", why: "Isolation and guilt in Meiji Japan; a friendship's quiet, devastating confession." },
  { title: "The Wind-Up Bird Chronicle", author: "Haruki Murakami", why: "A missing cat unspools into wells, wartime Manchuria, and Japan's buried history." },
  { title: "Silence", author: "Shūsaku Endō", why: "A missionary's faith tested by torture and God's total silence; conviction under real pressure." },
  { title: "The Makioka Sisters", author: "Jun'ichirō Tanizaki", why: "Four sisters, one marriage crisis at a time, as old Japan gives way to the new." },
  { title: "Rashomon and Other Stories", author: "Ryūnosuke Akutagawa", why: "The same crime, four irreconcilable truths; the story that gave 'Rashomon effect' its name.", aka: ["Rashomon"] },
  { title: "Palace Walk", author: "Naguib Mahfouz", why: "A Cairo patriarch's household, opening the trilogy that won the Arab world's first Nobel." },
  { title: "My Name Is Red", author: "Orhan Pamuk", why: "A murdered miniaturist's case narrated in turn by killer, corpse, and the color red itself; Istanbul's East-West argument staged as a sixteenth-century whodunit.", aka: ["Benim Adım Kırmızı"] },
  { title: "Only Yesterday", author: "S.Y. Agnon", why: "An idealist immigrates to build Zion and gets shadowed by a dog everyone mistakes for rabid; modern Hebrew fiction's founding epic, Nobel-crowned.", aka: ["Tmol Shilshom"] },
  { title: "Gimpel the Fool and Other Stories", author: "Isaac Bashevis Singer", why: "A village baker mocked and cuckolded by everyone chooses faith over revenge anyway; Saul Bellow's own translation of the title story introduced English readers to Yiddish fiction's future Nobel laureate.", aka: ["Gimpel the Fool"] },
  { title: "The God of Small Things", author: "Arundhati Roy", why: "Forbidden love and caste violence in Kerala, told in prose that bends time and syntax." },
  { title: "A Suitable Boy", author: "Vikram Seth", why: "Post-independence India's marriage plot, stretched to thirteen hundred pages without losing momentum." },
  { title: "Untouchable", author: "Mulk Raj Anand", why: "A single day in a Dalit sweeper's life; caste injustice named early and directly." },
  { title: "House Made of Dawn", author: "N. Scott Momaday", why: "A Kiowa war veteran comes home unable to stand fully in either world he's now caught between; the first Pulitzer Prize for Fiction ever awarded to a Native American writer, and the book that opened the door for the Native American Renaissance." },
  { title: "Lucky Jim", author: "Kingsley Amis", why: "The campus novel's founding comedy; academic phoniness skewered from the inside." },
  { title: "Lord of the Flies", author: "William Golding", why: "Schoolboys revert to savagery without adults watching; civilization's thinness, tested and found wanting." },

  // Round 53 (2026-08-18): five picks closing five independent gaps. The
  // Tragical History of Doctor Faustus closes a real hole in this list's
  // drama cluster: Goethe's Faust is already here, but nothing represented
  // the version that came two centuries earlier and gave the legend its
  // first great stage treatment — Marlowe dramatizing the German Faustbuch
  // (by way of its 1592 English translation) just months before his own
  // death, in blank verse that helped set the template Shakespeare wrote
  // in. The Adventures of Pinocchio closes children's literature's total
  // absence from this list — Grimms' Fairy Tales (round 52) is a folklore
  // collection, not a single authored children's novel, and nothing else
  // on either list represents the form at all, despite Pinocchio's status
  // as one of the most translated books ever written. All five facts
  // (Doctor Faustus's A-text publication in 1604 and posthumous B-text in
  // 1616, three years after Marlowe's 1593 death, and its 1592 English
  // source; Pinocchio's 1881-1883 serialization in Giornale per i bambini
  // under the title "Storia di un burattino" and 1883 first book
  // publication) independently verified via WebSearch, continuing the
  // practice standing since round 45.
  { title: "The Tragical History of Doctor Faustus", author: "Christopher Marlowe", why: "Dramatized from the German Faustbuch by way of its 1592 English translation, written in the last months before Marlowe's own death in a 1593 tavern brawl, and published posthumously — the A-text in 1604, a longer B-text in 1616 — this is the Faust legend's first great stage treatment, two centuries before Goethe's Faust, already here. Blank verse pushed toward its Elizabethan limit, and a direct model for the tragic form Shakespeare inherited.", aka: ["Doctor Faustus", "The Tragical History of the Life and Death of Doctor Faustus"] },
  { title: "The Adventures of Pinocchio", author: "Carlo Collodi", why: "Serialized in installments from 1881 as \"Storia di un burattino\" in the Giornale per i bambini — a wooden puppet's nose growing with every lie — and originally meant to end with Pinocchio hanged for his misbehavior partway through; reader demand pushed Collodi to keep going, and the completed novel appeared in book form in 1883. Since translated into more languages than almost any book outside religious scripture. Closes children's literature's total absence from both lists — Grimms' Fairy Tales (round 52) is a folklore collection, not a single authored children's novel, and nothing else here represents the form.", aka: ["Le avventure di Pinocchio", "Pinocchio", "The Story of a Puppet"] },

  // ── Non-fiction ────────────────────────────────────────────────────────
  { title: "The History of the Peloponnesian War", author: "Thucydides", why: "Power politics analyzed without myth or piety; the realist tradition's founding text." },
  { title: "The Annals", author: "Tacitus", why: "Rome's emperors dissected by a senator who trusted no one's motives, least of all the ones in power; history written as autopsy.", aka: ["Annals", "The Annals of Imperial Rome"] },
  { title: "Records of the Grand Historian", author: "Sima Qian", why: "Chose castration over death specifically to live long enough to finish it; built the annals-and-biographies template every official Chinese history would follow for the next two thousand years.", aka: ["Shiji", "The Grand Scribe's Records"] },
  { title: "Nicomachean Ethics", author: "Aristotle", why: "Virtue as a habit, not a rule; still the sturdiest framework for a good life." },
  { title: "Symposium", author: "Plato", why: "A drinking party's speeches on love, ascending from bodies to the eternal Forms." },
  { title: "Elements", author: "Euclid", why: "Five self-evident postulates build an entire geometry from scratch; the axiomatic method's founding demonstration, unrivaled as a textbook for two thousand years.", aka: ["Euclid's Elements", "The Elements", "Stoicheia"] },
  { title: "The Principia", author: "Isaac Newton", why: "Three laws of motion and one equation for gravity, proved in Euclid's own geometric style; arguably the single most consequential book science has ever produced.", aka: ["Principia Mathematica", "Philosophiae Naturalis Principia Mathematica", "Mathematical Principles of Natural Philosophy", "Newton's Principia"] },
  { title: "On the Nature of Things", author: "Lucretius", why: "Atomism, mortality, and a universe without gods running it, argued in verse two thousand years before physics caught up.", aka: ["De Rerum Natura", "The Nature of Things"] },
  { title: "The Enchiridion", author: "Epictetus", why: "A former slave's teaching, compiled from memory by a student decades after his death: control what's yours — judgment, desire, will — and let go of everything else without complaint. Stoicism's other extreme from Marcus Aurelius's private notebook (Must Read) — this one was taught aloud, to anyone who'd listen.", aka: ["Enchiridion", "The Handbook", "The Manual", "Encheiridion"] },
  { title: "Letters from a Stoic", author: "Seneca", why: "A hundred and twenty-four letters written in the last two years of a life spent as Nero's tutor and advisor; Stoicism as a practical, elegant instruction manual for dying well while still very much alive.", aka: ["Epistulae Morales ad Lucilium", "Letters to Lucilius", "Moral Letters to Lucilius"] },
  { title: "Confessions", author: "Saint Augustine", why: "The first real autobiography; interiority and guilt examined before either had a name.", aka: ["The Confessions"] },
  { title: "The Consolation of Philosophy", author: "Boethius", why: "Written in a prison cell awaiting execution; philosophy's argument against fortune's cruelty." },
  { title: "Summa Theologica", author: "Thomas Aquinas", why: "Six hundred-plus questions, each argued through the losing side's best case first; Aristotle fused with Christian doctrine into a system so complete the Church made it its own standard for the next seven hundred years.", aka: ["Summa Theologiae"] },
  { title: "The Travels of Marco Polo", author: "Marco Polo", why: "Dictated to a fellow prisoner in a Genoese jail cell; a Venetian merchant's account of Kublai Khan's court became Europe's window onto Asia, and stayed the reference point for two centuries of explorers after him.", aka: ["The Book of the Marvels of the World", "Il Milione", "The Travels of Marco Polo, Complete"] },
  { title: "The Rihla", author: "Ibn Battuta", why: "Twenty-nine years crossing the length of the Islamic world, Morocco to China, dictated from memory to a scribe on his return; the richest eyewitness account of the fourteenth-century world that survives.", aka: ["Rihla", "The Travels of Ibn Battuta", "A Gift to Those Who Contemplate the Wonders of Cities and the Marvels of Traveling"] },
  { title: "The Narrow Road to the Deep North", author: "Matsuo Bashō", why: "A poet walks a thousand miles through northern Japan on foot, weighing haiku against prose the whole way; the haibun form's masterpiece, and still the reason Bashō is Japan's most translated poet.", aka: ["Oku no Hosomichi", "Narrow Road to the Interior", "The Narrow Road to Oku"] },
  { title: "Leviathan", author: "Thomas Hobbes", why: "Life without government as 'nasty, brutish, and short' — the case for the state, unsentimental." },
  { title: "Ethics", author: "Baruch Spinoza", why: "God and Nature fused into one single substance, proved proposition by proposition in Euclid's own geometric form; too dangerous to publish while Spinoza was alive to face the consequences, it appeared within months of his 1677 death and reshaped what philosophy could even argue about God.", aka: ["Ethics, Demonstrated in Geometrical Order", "Ethica"] },
  { title: "An Enquiry Concerning Human Understanding", author: "David Hume", why: "Causation itself put on trial; empiricism's sharpest, most unsettling argument." },
  { title: "Two Treatises of Government", author: "John Locke", why: "Consent of the governed, laid out as first principle; the American founders' owner's manual." },
  { title: "The Social Contract", author: "Jean-Jacques Rousseau", why: "'Man is born free, and everywhere he is in chains' — the case for popular sovereignty." },
  { title: "A Vindication of the Rights of Woman", author: "Mary Wollstonecraft", why: "Reason claimed as women's birthright, a century before suffrage was even on the table." },
  { title: "An Essay on the Principle of Population", author: "Thomas Malthus", why: "Population grows exponentially, food only arithmetically, catastrophe closes the gap — the pamphlet that handed Darwin his 'struggle for existence' the moment he read it.", aka: ["Essay on the Principle of Population"] },
  { title: "On the Principles of Political Economy and Taxation", author: "David Ricardo", why: "Two countries, two goods, and the 'four numbers' paragraph proving trade still pays off even when one side is better at making everything; comparative advantage, one of economics' oldest results and still one of its truest.", aka: ["Principles of Political Economy and Taxation", "The Principles of Political Economy and Taxation"] },
  { title: "Capital, Volume I", author: "Karl Marx", why: "Ricardo's own labor theory of value, pushed to its logical end until it indicts the whole system it came from; the only volume Marx finished and published himself (1867), and a different book entirely from the Manifesto's ten pages of pamphlet fire — the actual economics, not just the slogan.", aka: ["Das Kapital", "Capital", "Capital: A Critique of Political Economy"] },
  { title: "The Federalist Papers", author: "Alexander Hamilton", why: "Constitutional argument as serial journalism; the owner's manual for a government built to check itself.", aka: ["Federalist Papers", "The Federalist"] },
  { title: "Phenomenology of Spirit", author: "G.W.F. Hegel", why: "Consciousness's long, dialectical education toward absolute knowing; difficult, and never fully superseded." },
  { title: "The Art of War", author: "Sun Tzu", why: "Twenty-five hundred years old and still the first book handed to anyone learning to think about conflict — military, corporate, or otherwise.", aka: ["Art of War"] },
  { title: "On War", author: "Carl von Clausewitz", why: "War as 'the continuation of policy by other means' — every strategist since has had to argue with this book, not around it.", aka: ["Vom Kriege"] },
  { title: "On Liberty", author: "John Stuart Mill", why: "The harm principle, stated once and never bettered; the case for dissent as a public good." },
  { title: "The Interpretation of Dreams", author: "Sigmund Freud", why: "The unconscious given a grammar; whatever you think of the theory, the questions still stand." },
  { title: "Memories, Dreams, Reflections", author: "Carl Jung", why: "An autobiography written almost entirely from inside dreams and visions rather than outer events; the archetypes-and-collective-unconscious tradition Freud's own case histories never cover." },
  { title: "Course in General Linguistics", author: "Ferdinand de Saussure", why: "Lecture notes stitched together by students after their professor's death, and language hasn't been theorized the same way since; the arbitrary sign and the langue/parole split — structuralism's whole toolkit starts here.", aka: ["Cours de linguistique générale"] },
  { title: "Argonauts of the Western Pacific", author: "Bronisław Malinowski", why: "A Polish exile stranded in the Trobriand Islands by the outbreak of WWI turned confinement into method: live with the people, learn the language, participate, don't just observe from a veranda. Fieldwork anthropology's founding methodological text, three decades before Lévi-Strauss's own Amazon travelogue below — participant observation to structuralism's armchair pattern-finding, the field's two founding instincts side by side.", aka: ["Argonauts of the Western Pacific: An Account of Native Enterprise and Adventure in the Archipelagoes of Melanesian New Guinea"] },
  { title: "Tristes Tropiques", author: "Claude Lévi-Strauss", why: "An anthropologist's Amazon fieldwork rewritten as memoir, travelogue, and elegy for vanishing cultures; structural anthropology's founding work, and nearly a Prix Goncourt winner despite not being a novel." },
  { title: "The Varieties of Religious Experience", author: "William James", why: "Religion studied as lived psychology, not doctrine; the empirical case for taking mysticism seriously." },
  { title: "The Protestant Ethic and the Spirit of Capitalism", author: "Max Weber", why: "Why capitalism took root where it did; ideas as an economic engine, not just an effect." },
  { title: "Suicide", author: "Émile Durkheim", why: "The first great work of empirical sociology; even the most private act, shown to have a social rate." },
  { title: "The Presentation of Self in Everyday Life", author: "Erving Goffman", why: "Every social interaction restaged as theater — front stage, back stage, the performance of a self for whichever audience is watching; the dramaturgical, micro-level counterweight to Durkheim's macro social facts just above, and symbolic interactionism's founding text." },
  { title: "The Theory of the Leisure Class", author: "Thorstein Veblen", why: "Coined 'conspicuous consumption' — wealth spent visibly, specifically to be seen wasting it; a decade before Weber's Protestant Ethic, arguing status and display, not thrift, were driving the whole economic engine all along.", aka: ["Theory of the Leisure Class"] },
  { title: "The Souls of Black Folk", author: "W.E.B. Du Bois", why: "'Double consciousness' named for the first time; the founding text of Black American thought." },
  { title: "Being and Time", author: "Martin Heidegger", why: "What it means to exist at all, reopened as a question after millennia of assuming the answer." },
  { title: "Being and Nothingness", author: "Jean-Paul Sartre", why: "Freedom as a burden, not a gift; existentialism's fullest, most demanding statement." },
  { title: "The Myth of Sisyphus", author: "Albert Camus", why: "The one serious philosophical question — whether to keep living — answered with the boulder, pushed anyway." },
  { title: "Philosophical Investigations", author: "Ludwig Wittgenstein", why: "Language games replace the picture theory; twentieth-century philosophy's second, self-correcting act." },
  { title: "The Origins of Totalitarianism", author: "Hannah Arendt", why: "How societies actually curdle into total domination, traced with unflinching historical rigor." },
  { title: "Crowds and Power", author: "Elias Canetti", why: "Soccer crowds, revolutionary mobs, and the Bushmen's pilgrimage all read through one taxonomy of how masses form, swell, and dissolve; decades of solitary study by a Bulgarian-born survivor of interwar Vienna's own mob violence, and the 1981 Nobel committee's stated reason for the prize. Sits directly beside Arendt's own study of how the crowd's psychology curdles into totalitarian domination, from the individual-experience angle her institutional history doesn't cover.", aka: ["Masse und Macht"] },
  { title: "Notes of a Native Son", author: "James Baldwin", why: "Essays that fuse the personal and the political without either one flattening the other." },
  { title: "The Autobiography of Benjamin Franklin", author: "Benjamin Franklin", why: "Self-improvement as an American genre, invented by the man who lived it first." },
  { title: "Walden", author: "Henry David Thoreau", why: "Two years in a cabin as an argument against a life of quiet desperation." },
  { title: "Narrative of the Life of Frederick Douglass", author: "Frederick Douglass", why: "A former slave's own testimony, precise and devastating, that literacy itself was the first freedom." },
  { title: "The Autobiography of Malcolm X", author: "Malcolm X", why: "Hustler to convict to minister to independent thinker, dictated across two years of interviews and published nine months after his assassination; Time later named it one of the ten most influential nonfiction books of the century.", aka: ["Autobiography of Malcolm X"] },
  { title: "Maus", author: "Art Spiegelman", why: "A father's Auschwitz survival drawn as mice stalked by cats; the only comic ever handed a Pulitzer, because no existing category knew what else to call it.", aka: ["Maus: A Survivor's Tale", "The Complete Maus"] },
  { title: "Persepolis", author: "Marjane Satrapi", why: "A girl comes of age through the Iranian Revolution and the war with Iraq, drawn in stark black and white; the second graphic novel, after Maus, to prove the form could carry testimony this heavy.", aka: ["Persepolis: The Story of a Childhood"] },
  { title: "Long Walk to Freedom", author: "Nelson Mandela", why: "Twenty-seven years in prison recounted without bitterness overtaking the argument for justice." },
  { title: "The Decline and Fall of the Roman Empire", author: "Edward Gibbon", why: "Still the most quotable case study in how great powers actually end." },
  { title: "Democracy and Education", author: "John Dewey", why: "Education as the practice of democracy itself, not preparation for some later life." },
  { title: "The Wretched of the Earth", author: "Frantz Fanon", why: "Colonial violence and its psychology, analyzed by a psychiatrist who treated both sides of it." },
  { title: "Orientalism", author: "Edward Said", why: "How the West invented 'the East' to define itself against it; the founding text of postcolonial studies." },
  { title: "The Feminine Mystique", author: "Betty Friedan", why: "'The problem that has no name' — suburban domesticity's discontent, finally given words." },
  { title: "Silent Spring", author: "Rachel Carson", why: "Pesticides traced through the whole food chain; the book that started the environmental movement." },
  { title: "Discipline and Punish", author: "Michel Foucault", why: "The prison as a model for how modern power actually watches and shapes us." },
  { title: "The Double Helix", author: "James D. Watson", why: "DNA's discovery told as a real, messy, competitive race — science with its elbows still out." },
  { title: "The Selfish Gene", author: "Richard Dawkins", why: "Reframes evolution from the gene's point of view rather than the organism's — altruism, kinship, and cooperation all snap into focus once the unit of selection changes; fifty years on, still the clearest popular explanation of the idea." },
  { title: "A Brief History of Time", author: "Stephen Hawking", why: "Cosmology made legible to a general reader without losing the actual physics underneath." },
  { title: "Chaos: Making a New Science", author: "James Gleick", why: "The butterfly effect and strange attractors, made vivid enough to explain a whole scientific shift.", aka: ["Chaos"] },
  { title: "The Guns of August", author: "Barbara Tuchman", why: "The first month of World War I, reconstructed with novelistic tension from the actual decisions made." },
  { title: "The Rise and Fall of the Third Reich", author: "William L. Shirer", why: "Nazi Germany's history told by a journalist who watched large parts of it happen." },
  { title: "Capital in the Twenty-First Century", author: "Thomas Piketty", why: "Two centuries of tax data behind one argument: when capital outgrows growth, inequality compounds. Recent, but already the reference point economists argue against." },
  { title: "The General Theory of Employment, Interest and Money", author: "John Maynard Keynes", why: "The book that invented macroeconomics and gave governments a reason to intervene in recessions." },
  { title: "The Road to Serfdom", author: "Friedrich Hayek", why: "The case that central planning's road, however well-intentioned, ends in the loss of freedom." },
  { title: "The Bhagavad Gita", author: "Vyasa", why: "Duty, action, and detachment, argued on a battlefield between a warrior and his charioteer-god.", aka: ["Bhagavad Gita"] },
  { title: "The Analects", author: "Confucius", why: "Fragments of a teacher's conversations that shaped how a quarter of the world thinks about conduct." },
  { title: "The Zhuangzi", author: "Zhuangzi", why: "Confucius's great philosophical rival: parable and paradox instead of maxims, arguing that clinging to fixed categories is the real trap — a man dreams he is a butterfly, then wakes unsure which one is dreaming which.", aka: ["Zhuangzi", "Chuang Tzu", "The Book of Chuang Tzu"] },
  { title: "The Masnavi", author: "Rumi", why: "Sixty-four thousand lines of Sufi parable and ecstatic teaching, dictated over twelve years to a single scribe; eight centuries later, still routinely America's best-selling poet in translation.", aka: ["Masnavi-ye Ma'navi", "Mathnawi", "Masnavi"] },
  { title: "The Mythical Man-Month", author: "Fred Brooks", why: "Adding programmers to a late software project makes it later — Brooks's Law, distilled from watching his own team miss deadline after deadline managing IBM's OS/360 in the 1960s; fifty years on, still the first book handed to a new engineering manager, and computer science's total absence from this list until now.", aka: ["Mythical Man-Month", "The Mythical Man-Month: Essays on Software Engineering"] },
  { title: "Reflections on the Revolution in France", author: "Edmund Burke", why: "Published within a year of the Bastille's fall, while most of Europe still cheered the Revolution on — Burke predicted the Terror before it happened, and gave modern conservative political thought its founding argument against remaking society from first principles.", aka: ["Reflections on the Revolution in France: And on the Proceedings in Certain Societies in London Relative to That Event"] },
  { title: "Distinction", author: "Pierre Bourdieu", why: "Taste, dressed up as pure aesthetic preference, unmasked as class position wearing a disguise — backed by a decade of French survey data. The rigorous empirical heir to Veblen's conspicuous consumption above, and 20th-century French sociology's missing entry beside Durkheim, Lévi-Strauss, and Foucault.", aka: ["Distinction: A Social Critique of the Judgement of Taste", "La Distinction"] },
  { title: "Syntactic Structures", author: "Noam Chomsky", why: "A 28-year-old's first book proposed that grammar is a finite set of rules generating infinite sentences — and helped trigger the cognitive revolution across psychology, philosophy, and computer science along the way. Structuralism's Saussure, reopened as a question about the mind rather than the sign." },
  { title: "Capitalism and Freedom", author: "Milton Friedman", why: "The Chicago School's founding manifesto — free markets as the precondition for political freedom, not just economic efficiency. Economics' missing third leg here beside Keynes's case for intervention and Hayek's Austrian warning against planning, both already on this list." },
  { title: "Blindness", author: "José Saramago", why: "A city goes blind for no explained reason, and civilization collapses within days — the 1998 Nobel committee's own centerpiece citation, and the Portuguese-language canon's total absence from this list until now.", aka: ["Ensaio sobre a Cegueira", "Blindness: A Novel"] },
  { title: "The Golden Notebook", author: "Doris Lessing", why: "A writer keeps four separate notebooks — black, red, yellow, blue — because no single one could hold a woman's whole life at once; the 2007 Nobel citation's named work, and the fictional counterpart to Friedan's Feminine Mystique, already here." },
  { title: "Anarchy, State, and Utopia", author: "Robert Nozick", why: "Written directly against Rawls's A Theory of Justice, already Must Read here, arguing any state larger than a night-watchman violates individual rights; the 1975 National Book Award winner, and the exact rebuttal essay this list's Rawls entry has been missing.", aka: ["Anarchy, State and Utopia"] },
  { title: "Capitalism, Socialism and Democracy", author: "Joseph Schumpeter", why: "Coined 'creative destruction' — capitalism reframed as continual entrepreneurial upheaval rather than a static equilibrium; economics' fourth leg now beside Keynes, Hayek, and Friedman, all already here, and the account of capitalism none of the other three actually gives.", aka: ["Capitalism, Socialism, and Democracy"] },
  { title: "Sundiata: An Epic of Old Mali", author: "Anonymous", why: "A griot's recitation of the 13th-century founding of the Mali Empire, brought to the page in 1960 by D.T. Niane from the oral telling of Djeli Mamoudou Kouyaté — a bestseller for thirty years, and the West African oral-epic tradition's total absence from this list until now, alongside Gilgamesh, Beowulf, the Shahnameh, and the Ramayana.", aka: ["Sundiata", "Sunjata", "Soundjata ou l'épopée mandingue"] },
  { title: "The Poetic Edda", author: "Anonymous", why: "Norse myth's primary source, copied into the 13th-century Codex Regius from poems composed centuries earlier — Ragnarök, Odin's hanging on Yggdrasil, and the Völuspá that gave a young Tolkien, by his own account, an encounter with 'something of tremendous force.' The mythological wellspring behind Njal's Saga's world, already here, and a direct source for The Lord of the Rings above.", aka: ["Poetic Edda", "Elder Edda", "Saemundar Edda"] },
  { title: "The Theory of Moral Sentiments", author: "Adam Smith", why: "Smith's first book, and by his own final judgment his better one — he spent his last year revising it rather than the Wealth of Nations. The 'invisible hand' actually debuts here, seventeen years early, in an argument about sympathy and moral judgment rather than markets; the psychological foundation Wealth of Nations quietly stands on, and this list's economics cluster finally gets its origin point rather than just its conclusions." },
  { title: "Mencius", author: "Mencius", why: "The second of Confucianism's Four Books, read for two thousand years alongside the Analects, already here — where Confucius states, Mencius argues, making the case that human nature tends toward good and that a ruler forfeits his mandate by failing his people. Standard imperial-exam curriculum for over five centuries, and the Analects' missing dialectical counterpart." },
  { title: "The Upanishads", author: "Anonymous", why: "Vedanta's foundational texts — Brahman, atman, moksha — that the Bhagavad Gita, already here, argues from rather than originates. Schopenhauer kept a copy open on his desk every night and called it 'the solace of my life, ... the solace of my death'; Hindu philosophy's actual taproot, one entry upstream of its most famous branch.", aka: ["Upanishad", "The Principal Upanishads"] },
  { title: "Parallel Lives", author: "Plutarch", why: "Paired Greek-and-Roman biographies weighing character over chronology, translated into English by Thomas North in 1579 and lifted by Shakespeare almost verbatim for Julius Caesar, Antony and Cleopatra, and Coriolanus — whole speeches barely reworded. Ancient historiography's missing biographical wing beside Herodotus, Thucydides, Tacitus, and Sima Qian, all already here.", aka: ["Plutarch's Lives", "Lives of the Noble Grecians and Romans", "The Lives of the Noble Grecians and Romanes"] },
  { title: "The Spirit of the Laws", author: "Montesquieu", why: "Argues that liberty survives only when power is split into separate legislative, executive, and judicial branches that check each other — the single most direct intellectual source for the U.S. Constitution's structure, cited more by the American founders than almost any other work. Political philosophy's missing 18th-century hinge between Hobbes/Locke's state-of-nature arguments and Rousseau's Social Contract, both already here.", aka: ["De l'esprit des lois", "The Spirit of Laws"] },
  { title: "Self-Reliance", author: "Ralph Waldo Emerson", why: "'To believe your own thought, to believe that what is true for you in your private heart is true for all men — that is genius.' The essay that gave American individualism its founding scripture, and Thoreau's Walden, already here, its direct philosophical parent." },
  { title: "Miss Julie", author: "August Strindberg", why: "A midsummer night, a countess's daughter, and her father's valet collide across class and sex lines in real time on stage — Strindberg's own 1888 preface reads like modern theater's first realist manifesto, and Ibsen's naturalist drama, already here, gets its equally combative rival at last." },
  { title: "Runaway", author: "Alice Munro", why: "Eight stories the Nobel committee singled out by name as the 'crowning achievement' behind her 2013 prize, 'master of the contemporary short story' — the form itself, never before represented on this list even once, gets its entry through the writer who made it a major art on par with the novel." },
  { title: "Long Day's Journey Into Night", author: "Eugene O'Neill", why: "One family, one day, morphine and old grief circling back on themselves by lamplight; O'Neill left instructions to lock the manuscript away for 25 years after his death, but his widow published it three years in instead. He remains the only American playwright ever awarded the Nobel Prize in Literature — modern American drama's missing entry beside Miller and Williams, both already here.", aka: ["Long Days Journey Into Night"] },
  { title: "The Hour of the Star", author: "Clarice Lispector", why: "A ghostwriter narrator doubts his own right to tell a poor typist's story even as he tells it — Lispector's last book, finished months before her own death in 1977. Brazilian fiction's second entry after Machado de Assis, already here, closing a hundred-year gap this list otherwise jumps straight over.", aka: ["A Hora da Estrela"] },

  // 2026-08-05 (daily curation pass): four more titles clearing the same
  // Lindy bar, each closing a real gap rather than padding an author already
  // represented. The Idiot is Dostoevsky's second Classic entry — explicitly
  // within the precedent this file's header already grants him (see the
  // Austen/Steinbeck/... list at the top). Erasmus and Paine were both
  // wholly absent from the canon despite towering influence in their own
  // genres (Christian humanist satire; revolutionary pamphleteering).
  // Beyond Good and Evil gives Nietzsche a Classic-tier entry alongside his
  // existing Must Read placement (On the Genealogy of Morals) — the
  // aphoristic manifesto the Genealogy was written a year later to formalize.
  { title: "The Idiot", author: "Fyodor Dostoevsky", why: "A genuinely, almost pathologically good man dropped into St. Petersburg society to see what his innocence costs him — written in the shadow of Dostoevsky's own near-execution and epilepsy, and his own candidate for the hardest character to write convincingly in all of fiction." },
  { title: "In Praise of Folly", author: "Desiderius Erasmus", why: "Folly herself delivers her own mock-eulogy, skewering popes, scholastic theologians, and princes in one satirical sweep — dashed off in a few days as a guest's parlor trick at Thomas More's house, and read across humanist Europe right up to the eve of the Reformation it helped provoke.", aka: ["Moriae Encomium", "The Praise of Folly"] },
  { title: "Common Sense", author: "Thomas Paine", why: "Fifty cents and forty-seven pages that turned a colonial tax dispute into an argument for outright independence — sold, per capita, more copies than any book in American history, Bible included." },
  { title: "Beyond Good and Evil", author: "Friedrich Nietzsche", why: "Morality's family tree traced back to power and instinct rather than truth, in aphorisms rather than sustained argument — the manifesto that On the Genealogy of Morals, already here as a Must Read, was written a year later to formalize into essays.", aka: ["Beyond Good and Evil: Prelude to a Philosophy of the Future"] },

  // 2026-08-06 (daily curation pass, round 39): four titles closing a
  // three-way poetry gap this list had somehow left open despite deep
  // coverage everywhere else (Sappho, Whitman in Must Read, Eliot, Walcott,
  // Neruda, Bashō) — English Romanticism, American lyric's other founder,
  // and classical Chinese verse — plus one physics companion to Newton's
  // Principia, already here. Li Bai/Du Fu were flagged as a candidate pool
  // on 2026-07-26 but never actually added; closed that overdue gap today.
  { title: "Songs of Innocence and of Experience", author: "William Blake", why: "Hand-engraved, hand-printed, and hand-colored by Blake himself because no ordinary press could be trusted with it — innocence and experience set side by side as the two contrary states every soul cycles through. English Romantic poetry's founding text, on a list that otherwise jumps straight from Milton to Whitman with nothing in between.", aka: ["Songs of Innocence and Experience", "Songs of Innocence", "Songs of Experience"] },
  { title: "The Complete Poems of Emily Dickinson", author: "Emily Dickinson", why: "Fewer than a dozen of her nearly 1,800 poems published in her lifetime; her sister found the rest in a locked box after her death in 1886, and the first collection appeared in 1890 with the dashes and slant rhymes smoothed out for Victorian taste. Compression and private cosmology as a whole poetics — American lyric's other founder, the quiet counterweight to Whitman's shout, already in Must Read." },
  { title: "The Selected Poems of Du Fu", author: "Du Fu", why: "China's 'Poet Sage' — a scholar's son who failed the imperial exams, lived through the An Lushan Rebellion's famine and exile, and turned both into poems of such technical control and moral seriousness that, alongside his friend Li Bai, no later Chinese poet has been read as closely since. Classical Chinese verse's missing entry on a list with deep classical-Chinese fiction (all Four Great Classical Novels) and philosophy (Analects, Zhuangzi, Mencius) but nothing from its poetry.", aka: ["Du Fu: Selected Poems", "Tu Fu", "The Poetry of Du Fu"] },
  { title: "Relativity: The Special and General Theory", author: "Albert Einstein", why: "Space and time unbuilt and rebuilt by the man who did it, explained in December 1916 for readers with no calculus required — physics' other founding text, the popular-but-authoritative companion Newton's Principia, already here, never had until now." },

  // 2026-08-07 (daily curation pass, round 40): five titles closing four
  // world-poetry gaps plus one Islamic-world science pick. Li Bai/Khayyam/
  // Hughes/Lorca close a candidate pool flagged as far back as 2026-07-26
  // (Li Bai specifically) and reflagged in round 39's own header; Avicenna
  // closes a distinct Islamic-world non-fiction gap (medicine/natural
  // science) beside Ibn Khaldun's history and Rumi's mysticism.
  { title: "Selected Poems of Li Bai", author: "Li Bai", why: "Tang China's other giant, alongside his lifelong friend Du Fu (already here) — extravagant, Taoist-inflected imagination, a legendary love of wine, and a death said to have come from leaning out of a boat, drunk, to embrace the moon's reflection in the river. ~1,100 poems survive; closes the overdue gap left open when Du Fu's own entry named him a round ago.", aka: ["Li Po", "Li Bo", "The Selected Poems of Li Po"] },
  { title: "The Rubaiyat of Omar Khayyam", author: "Omar Khayyam", why: "A Persian astronomer-mathematician's skeptical, carpe-diem quatrains, rendered into English by Edward FitzGerald in 1859 — sold off as penny clearance stock at first, then adopted so completely by the Pre-Raphaelites that dedicated 'Omar Khayyam Clubs' had sprung up across the English-speaking world within thirty years. Persian poetry's carpe-diem strand, distinct from the Shahnameh's epic and Rumi's mysticism, both already here.", aka: ["Rubaiyat of Omar Khayyam", "The Rubáiyát of Omar Khayyám"] },
  { title: "The Weary Blues", author: "Langston Hughes", why: "Blues and jazz rhythm braided into verse for the first time, published by Alfred A. Knopf in 1926 when Hughes was twenty-four — 'The Negro Speaks of Rivers' and 'I, Too' among its best-known poems. Closes African American poetry's total absence from a list that already carries Du Bois, Baldwin, and Morrison in prose, and remains most readers' first encounter with the Harlem Renaissance in verse." },
  { title: "Gypsy Ballads", author: "Federico García Lorca", why: "Eighteen ballads in traditional eight-syllable meter, composed 1924-1927 and published 1928, that made Lorca Spain's most-read poet of the century almost overnight — Spanish-language poetry's total absence, closed. He was already famous for this book when Francoist rebels shot him at the outset of the Civil War in 1936.", aka: ["Romancero Gitano", "Gypsy Ballads: Romancero Gitano"] },
  { title: "The Canon of Medicine", author: "Avicenna", why: "A five-volume medical encyclopedia completed in 1025, synthesizing Greek, Roman, Indian, and Persian medicine with the author's own clinical observations — the standard medical textbook in European universities until the mid-seventeenth century and in parts of the Middle East into the nineteenth, reissued sixteen times in the last thirty years of the fifteenth century alone. Islamic-world science and medicine, distinct from Ibn Khaldun's historical sociology (Must Read) and Rumi's mysticism, both already here.", aka: ["Al-Qanun fi al-Tibb", "The Canon"] },

  // 2026-08-08 (daily curation pass, round 41): five titles closing five
  // distinct, substantial gaps. The Quran's total absence was the largest
  // one found — this list already carries the Bhagavad Gita, Tao Te Ching,
  // Analects, and the Upanishads, but not Islam's own foundational
  // scripture; flagged in must-read.ts as a possible Must Read candidate
  // given its comparable world-historical weight to those texts, but not
  // promoted here — S-tier calls remain Stefano's, per the standing
  // default. Antigone gives Sophocles a second, independently merited
  // entry beside his Must Read Oedipus Rex: a different play, a different
  // conflict (family duty against the state), and the exact text Hegel's
  // Phenomenology of Spirit, already here, builds one of its most
  // celebrated readings on. Les Fleurs du Mal closes French Symbolist
  // poetry's total absence — the book Rimbaud and Verlaine both credited
  // by name, and the direct root T.S. Eliot's own Waste Land, already
  // here, grew from. Duino Elegies closes German-language lyric poetry's
  // gap; this list's German representation was philosophy and the novel
  // until now, no poetry at all. Dialogue Concerning the Two Chief World
  // Systems pairs with Newton's Principia, already here, as the
  // scientific revolution's other founding text — and the book that put
  // Galileo before the Inquisition.
  { title: "The Quran", author: "Anonymous", why: "Recited by Muhammad over 23 years and standardized into a single canonical text under Caliph Uthman around 650 CE, with all divergent copies ordered destroyed — the foundational scripture of a civilization of over a billion readers, on a list that already had room for the Bhagavad Gita, Tao Te Ching, and Upanishads.", aka: ["Koran", "The Koran", "Al-Quran", "The Holy Quran"] },
  { title: "Antigone", author: "Sophocles", why: "A sister defies the king's decree and buries her brother anyway, choosing unwritten divine law over the state's — first performed around 441 BC, and the exact text Hegel's Phenomenology of Spirit, already here, builds one of its most celebrated arguments on: family duty against civic law as ethical life's founding conflict. Sophocles's second entry, independently merited alongside his Must Read Oedipus Rex.", aka: ["Antigonē"] },
  { title: "Les Fleurs du Mal", author: "Charles Baudelaire", why: "Prosecuted for obscenity within a month of its 1857 publication — six poems banned by a Paris court and not legally restored until 1949 — from the poet Rimbaud called a genius and a visionary, and Verlaine credited with inventing modern man in verse. French Symbolist poetry's founding text, and the direct root T.S. Eliot's own Waste Land, already here, grew from.", aka: ["The Flowers of Evil", "Flowers of Evil"] },
  { title: "Duino Elegies", author: "Rainer Maria Rilke", why: "Ten years in the writing — begun at a castle on the Adriatic in 1912, stalled through the trauma of the First World War, then finished in a three-week creative burst in 1922 that also produced the Sonnets to Orpheus. Angels, mortality, and the difficulty of being fully present to one's own life, in German lyric poetry's clearest twentieth-century peak; this list's German representation was philosophy and the novel until now, with no poetry at all.", aka: ["Duineser Elegien", "The Duino Elegies"] },
  { title: "Dialogue Concerning the Two Chief World Systems", author: "Galileo Galilei", why: "Three characters argue Copernicus's heliocentrism against Ptolemy's earth-centered universe across four days of conversation — published in 1632 with a papal license, then the direct evidence used to try Galileo before the Inquisition and force his public recantation the following year. The scientific revolution's other founding text, arguing the very possibility Newton's Principia, already here, would go on to complete mathematically.", aka: ["Dialogue Concerning the Two Chief World Systems: Ptolemaic and Copernican", "Dialogo sopra i due massimi sistemi del mondo"] },

  // 2026-08-08 (daily curation pass, round 42, second same-day pass): five
  // more titles closing five further gaps found on a fresh sweep after
  // round 41. Shakespeare's total footprint on this list was just two plays
  // (Hamlet, King Lear, both Must Read) — Macbeth gives him a Classic-tier
  // entry and closes the "only the two Must Read tragedies" gap, the same
  // shape of oversight as round 41's Antigone/Sophocles fix. The Castle is
  // Kafka's third entry (Metamorphosis and The Trial are both Must Read),
  // within the multi-entry precedent this file's header already grants
  // several authors, and specifically closes the gap that only his shorter
  // work was represented, not either of his two great unfinished novels.
  // Thus Spoke Zarathustra was explicitly flagged as a candidate as far
  // back as this file's creation (see must-read.ts's own header note,
  // 2026-07-14: "kept [Genealogy of Morals] over the more culturally iconic
  // Thus Spoke Zarathustra... Zarathustra remains a candidate") but never
  // actually added anywhere — added here at Classic tier, Nietzsche's third
  // entry alongside Genealogy (Must Read) and Beyond Good and Evil
  // (Classic), consistent with the multi-entry precedent. The Kalevala and
  // Popol Vuh close two independent total-absence gaps in the world-epic
  // cluster (Gilgamesh, Beowulf, Shahnameh, Ramayana, Mahabharata, Poetic
  // Edda, Sundiata, all already here): Finland's national epic, and the
  // Americas' total absence from that cluster until now.
  { title: "Macbeth", author: "William Shakespeare", why: "A prophecy, an ambitious wife, and a murdered king's blood that won't wash off — written around 1606 in the shadow of the just-discovered Gunpowder Plot, and first printed only in the 1623 First Folio, seven years after Shakespeare's death. His shortest and bloodiest tragedy, and this list's only Shakespeare beyond the two Must Read plays (Hamlet, King Lear)." },
  { title: "The Castle", author: "Franz Kafka", why: "A land surveyor summoned to a village spends the whole novel failing to reach the castle that summoned him, or even to confirm the summons was real — Kafka broke off mid-sentence in 1922, left instructions to burn it, and his executor Max Brod published it anyway in 1926, two years after Kafka's death. Bureaucracy as an unreachable, possibly nonexistent God; Kafka's third entry alongside The Metamorphosis and The Trial, both already Must Read.", aka: ["Das Schloss", "Das Schloß"] },
  { title: "Thus Spoke Zarathustra", author: "Friedrich Nietzsche", why: "A prophet descends from his mountain to announce the death of God and the coming of the Übermensch, in verse-like parables rather than argument — published in four parts between 1883 and 1885 (the fourth printed in just forty copies), and eternal recurrence's first full statement. Explicitly flagged as a candidate when this list was founded in 2026-07-14 and never actually added until now; Nietzsche's third entry alongside On the Genealogy of Morals (Must Read) and Beyond Good and Evil, already here.", aka: ["Also sprach Zarathustra", "Thus Spake Zarathustra"] },
  { title: "The Kalevala", author: "Anonymous", why: "Compiled by Elias Lönnrot from oral folk songs collected on journeys through 19th-century Karelia — the 'Old Kalevala' in 1835, expanded into its standard 50-poem, 22,000-verse form as the 'New Kalevala' in 1849. Finland's national epic, credited with anchoring a Finnish national identity under Russian rule and a direct influence Tolkien named on The Lord of the Rings, already here — the world-epic cluster's Finnish entry, alongside Gilgamesh, Beowulf, the Shahnameh, and the Poetic Edda.", aka: ["Kalevala"] },
  { title: "Popol Vuh", author: "Anonymous", why: "The K'iche' Maya creation narrative — failed attempts to make humans from mud and wood before the gods succeed with maize, and the Hero Twins' underworld trickery against the Lords of Death — set down in the Latin alphabet around 1554-1558 by K'iche' authors writing under Spanish colonial pressure, then copied and translated into Spanish around 1701 by the Dominican friar Francisco Ximénez after the original K'iche' manuscript was lost. The Americas' total absence from this list's world-epic cluster, closed.", aka: ["Popol Wuj", "The Book of the People"] },

  // 2026-08-09 (daily curation pass, round 43): five more titles, all
  // poetry or verse-drama, closing five independent gaps rather than one
  // theme — the same "several distinct oversights in one pass" shape as
  // round 41. Petrarch's Canzoniere completes Florence's "Three Crowns"
  // alongside Dante's Divine Comedy (Must Read) and Boccaccio's Decameron,
  // already here — an odd trio to have left two-thirds represented.
  // Tagore's Gitanjali closes Indian literature's total absence from
  // modern poetry specifically (Ramayana, Mahabharata, and the Bhagavad
  // Gita already cover epic and philosophy, but nothing written in the
  // last thousand years). Akhmatova's Requiem closes Russian-language
  // poetry's total absence on a list that runs deep in Russian prose
  // (Tolstoy, Dostoevsky, both multi-entry authors here). Schiller's
  // Wallenstein gives Goethe's own Weimar Classicism collaborator, and
  // German drama generally, its first entry — Faust has stood alone in
  // that slot since this list's founding. W.B. Yeats's Collected Poems
  // closes modern English-language lyric poetry's gap and happens to
  // connect directly to the Tagore entry added the same round: Yeats
  // wrote Gitanjali's English introduction in 1912, a year before Tagore
  // won the Nobel Prize Yeats himself would win a decade later.
  { title: "Canzoniere", author: "Petrarch", why: "317 sonnets and other lyric poems addressed to Laura, written and endlessly revised from 1330 until Petrarch's death in 1374 — the founding text of the sonnet sequence, imitated across Europe by Wyatt, Shakespeare, and Ronsard for the next three centuries. Completes Florence's 'Three Crowns' alongside Dante's Divine Comedy (Must Read) and Boccaccio's Decameron, already here.", aka: ["Il Canzoniere", "Rerum vulgarium fragmenta", "Sonnets to Laura"] },
  { title: "Gitanjali", author: "Rabindranath Tagore", why: "A Bengali poet's own English prose-translation of his devotional songs, published in London in November 1912 with an introduction by W.B. Yeats — within a year it made Tagore the first non-European ever awarded the Nobel Prize in Literature (1913). This list's Indian representation was epic and philosophy (the Ramayana, the Mahabharata, the Bhagavad Gita) with no modern poetry at all until now.", aka: ["Gitanjali: Song Offerings", "Song Offerings"] },
  { title: "Requiem", author: "Anna Akhmatova", why: "Composed in fragments between 1935 and 1940 while her son sat in a Leningrad prison during Stalin's Great Terror, then committed to memory and burned page by page so no written copy existed in the house — trusted friends memorized stanzas as insurance. Not published in the Soviet Union until 1987 (Munich, 1963, in the meantime). Russian-language poetry's total absence, closed, on a list that already runs deep in Russian prose.", aka: ["Rekviem"] },
  { title: "Wallenstein", author: "Friedrich Schiller", why: "A trilogy — Wallenstein's Camp, The Piccolomini, Wallenstein's Death — following an imperial general's fall during the Thirty Years' War, written 1796-1799 during the intense collaborative friendship with Goethe (already here, Faust) that historians call Weimar Classicism; generally ranked as Schiller's dramatic masterpiece. Gives German classical drama its first second voice — Faust has stood alone in that slot since this list's founding.", aka: ["The Wallenstein Trilogy", "Wallenstein: A Dramatic Poem"] },
  { title: "The Collected Poems of W.B. Yeats", author: "W.B. Yeats", why: "First assembled in 1933, gathering half a century of work from the Celtic Twilight lyricism of his twenties through 'The Second Coming' (1919) and 'Sailing to Byzantium' (1928) — T.S. Eliot called him, in a 1940 memorial lecture, 'the greatest poet of his time.' First Irish laureate of the Nobel Prize in Literature (1923); wrote the English introduction to Tagore's Gitanjali, already here, the year before Tagore won his own Nobel.", aka: ["Collected Poems of W.B. Yeats", "The Poems of W.B. Yeats"] },

  // 2026-08-10 (daily curation pass, round 44): five titles closing five
  // author-level gaps rather than one theme, same shape as rounds 41-43.
  // Schopenhauer and Russell were both genuine total-absence gaps: this
  // list already quotes Schopenhauer twice in its own header prose (his
  // "solace of my life" line on the Upanishads entry) without ever giving
  // him an entry of his own, and Russell — a Nobel laureate in Literature
  // (1950) "in recognition of his varied and significant writings in which
  // he champions humanitarian ideals and freedom of thought" — had no
  // presence at all despite this list's deep philosophy bench (Kant,
  // Nietzsche, Hegel, Heidegger). Brecht closes German-language drama's
  // second gap in as many rounds: Schiller gave Goethe's Faust its first
  // companion voice last round, but that's still 18th/19th-century Weimar
  // Classicism — twentieth-century German theater, and its most
  // influential form (epic theater, the Verfremdungseffekt), had zero
  // representation. Uncle Vanya gives Chekhov a second entry alongside The
  // Cherry Orchard, the same "only one play" gap this list already closed
  // for Shakespeare (Macbeth, round 42) and Sophocles (Antigone, round
  // 41). The Labyrinth of Solitude closes a genre gap rather than an
  // author gap: this list's Latin American strength is almost entirely
  // fiction (García Márquez, Borges, Cortázar, Vargas Llosa, Rulfo,
  // Fuentes) with no essay or non-fiction voice from the same tradition —
  // Paz's own Nobel (1990) rests substantially on this book.
  { title: "Mother Courage and Her Children", author: "Bertolt Brecht", why: "A canteen wagon-woman drags her three children across the Thirty Years' War, profiting from the fighting until it takes all of them — written in 1939 as Brecht fled the Nazis through Scandinavia, and first staged in Zurich in 1941. The founding text of epic theater's alienation effect (Verfremdungseffekt), and twentieth-century German drama's total absence on this list until now; Schiller's Wallenstein, added last round, is the same war seen through the previous century's very different dramatic idiom.", aka: ["Mother Courage", "Mutter Courage und ihre Kinder"] },
  { title: "The World as Will and Representation", author: "Arthur Schopenhauer", why: "The world reduced to two aspects — a blind, striving 'will' underlying everything, and the merely representational surface our minds perceive — published in 1818 to near-total silence, then expanded into a second volume in 1844 once Schopenhauer's ideas had finally found an audience. Kept open on Schopenhauer's own desk was the Upanishads, already here, which he called 'the solace of my life... the solace of my death' — his direct influence on Nietzsche, Wagner, and Freud, and a total absence on this list until now despite being quoted twice in its own prose." },
  { title: "A History of Western Philosophy", author: "Bertrand Russell", why: "Written in the United States during the Second World War and published in 1945, tracing philosophy from Thales to logical positivism in prose deliberately built for general readers rather than specialists — the book Russell's 1950 Nobel Prize in Literature citation names directly, for writings that 'champion humanitarian ideals and freedom of thought.' A philosophy bench running from Kant through Heidegger had no twentieth-century British voice until now.", aka: ["History of Western Philosophy"] },
  { title: "Uncle Vanya", author: "Anton Chekhov", why: "A rural estate, a professor's second marriage, and the family who kept it running for him finally admitting how much of their lives they've wasted — a 1897 rewrite of Chekhov's earlier, unsuccessful The Wood Demon, then staged by Stanislavski's Moscow Art Theatre in 1899 to the acclaim the original never got. Chekhov's second entry alongside The Cherry Orchard, closing the same 'only one play' gap this list already closed for Shakespeare and Sophocles.", aka: ["Dyadya Vanya"] },
  { title: "The Labyrinth of Solitude", author: "Octavio Paz", why: "Nine essays on Mexican identity written from Paris in 1950, tracing solitude and the fiesta, the Conquest and La Malinche, through to Mexico's place in the modern world — the book substantially behind Paz's own 1990 Nobel Prize in Literature. This list's Latin American strength runs almost entirely through fiction (García Márquez, Borges, Cortázar, Vargas Llosa, Rulfo, Fuentes); its first non-fiction voice from the same tradition.", aka: ["El Laberinto de la Soledad"] },

  // 2026-08-11 (daily curation pass, round 45): five titles closing five
  // independent gaps, same "distinct oversights in one pass" shape as
  // rounds 41-44. Maimonides closes medieval Jewish philosophy's total
  // absence on a list that already runs both of its natural counterparts —
  // Avicenna's Islamic-world philosophy/medicine and Aquinas's Christian
  // scholasticism (Summa Theologica) — without ever giving the third,
  // connecting tradition its own entry; the Guide directly shaped Aquinas's
  // own synthesis a century later. Racine closes French neoclassical
  // tragedy's total absence: Molière's Tartuffe has represented 17th-century
  // French theater alone since this list's founding, comedy with no
  // tragic counterpart. Simone Weil closes a genuine total-absence gap for
  // a singular 20th-century voice — political radical, mystic, and factory
  // worker at once, admired across otherwise incompatible camps (Camus
  // called her "the only great spirit of our times," T.S. Eliot wrote her
  // English introduction). Césaire closes Négritude's total absence: this
  // list already carries its direct intellectual heir (Fanon's The
  // Wretched of the Earth) without the founding text that coined the term
  // itself. Booker T. Washington closes the same "dueling counterpart"
  // pattern this list has used before (Freud/Jung, Hegel/Kierkegaard,
  // Kuhn/Popper) — Du Bois's The Souls of Black Folk, already here,
  // is one half of the most consequential debate in early Black American
  // political thought; Washington's accommodationist case was the other,
  // and arguably the more widely read of the two in its own time.
  { title: "The Guide for the Perplexed", author: "Maimonides", why: "Composed in Judeo-Arabic in Fustat, Egypt around 1190 as a private letter to a troubled disciple, then translated into Hebrew in 1204 by Samuel ibn Tibbon — an attempt to reconcile Aristotelian philosophy with biblical revelation that became the single most influential text in the history of Jewish philosophy, and controversial enough that some communities banned its study outright. Medieval Jewish philosophy's total absence, closed, alongside the Islamic (Avicenna) and Christian (Aquinas) scholastic traditions already here — Maimonides directly shaped Aquinas's own synthesis a century later.", aka: ["The Guide of the Perplexed", "Guide of the Perplexed", "Moreh Nevukhim", "Dalalat al-Ha'irin"] },
  { title: "Phèdre", author: "Jean Racine", why: "A queen's confession of forbidden love for her stepson unravels an entire royal house in 1,654 alexandrine lines — premiered January 1, 1677 at the Hôtel de Bourgogne in Paris, reworking Euripides' Hippolytus into French neoclassical tragedy's defining achievement. Racine's seventh tragedy and his last secular play before retiring from the stage. French 17th-century theater's tragic half, closed — Molière's Tartuffe has stood alone here as its comic half since this list's founding.", aka: ["Phaedra", "Phèdre et Hippolyte"] },
  { title: "Gravity and Grace", author: "Simone Weil", why: "Aphorisms on suffering, attention, and the 'decreation' of the self, assembled from eleven notebooks Weil entrusted to the farmer-philosopher Gustave Thibon in 1942, a year before her death at 34 — Thibon published the arrangement in 1947, giving posthumous shape to a body of thought Weil herself never lived to organize into a book. Camus called her 'the only great spirit of our times'; T.S. Eliot wrote the English edition's introduction. A singular 20th-century voice — political radical, factory worker, and Christian mystic in one person — with no presence on this list until now.", aka: ["La Pesanteur et la Grâce"] },
  { title: "Notebook of a Return to the Native Land", author: "Aimé Césaire", why: "A booklength poem written between 1935 and 1939 on Césaire's return from Paris to colonial Martinique, first published in the journal Volontés in August 1939 — the text that coined the word 'négritude' and became the founding document of the movement it named. This list already carries Négritude's direct intellectual descendant (Fanon's The Wretched of the Earth) without ever including the poem that started it.", aka: ["Cahier d'un retour au pays natal", "Notebook of a Return to My Native Land", "Return to My Native Land"] },
  { title: "Up From Slavery", author: "Booker T. Washington", why: "An autobiography tracing Washington's path from enslaved childhood to founding the Tuskegee Institute, serialized in The Outlook from late 1900 before its 1901 book publication — the clearest statement of his accommodationist strategy for Black advancement through vocational education and economic self-reliance, argued directly against by W.E.B. Du Bois's The Souls of Black Folk, already here. The two books together are the two halves of early Black American political thought's defining argument; only one side has sat on this list until now.", aka: ["Up from Slavery: An Autobiography"] },

  // 2026-08-12 (daily curation pass, round 46): five more titles closing
  // five independent gaps, same discipline as rounds 41-45. Martin Luther
  // closes the Protestant Reformation's total absence — a five-century
  // religious and intellectual rupture that reshaped Europe, with none of
  // its own founding texts on this list until now (Aquinas and Maimonides,
  // both already here, represent the scholastic tradition the Reformation
  // broke from). Walter Benjamin closes the Frankfurt School/critical
  // theory tradition's total absence: this list already runs structuralism
  // (Lévi-Strauss, Saussure) and Foucault's post-structuralist response to
  // it, but never the earlier Frankfurt School current those movements
  // were themselves arguing against. Gramsci closes a distinct gap next to
  // Marx, already here — Marx's entry addresses political economy;
  // Gramsci's "cultural hegemony" is a later, separate argument about how
  // power actually reproduces itself through culture and consent rather
  // than force alone. Sontag closes American criticism's total absence in
  // the second half of the twentieth century — no essayistic/critical
  // voice from that era or country existed on this list before now.
  // Kazantzakis closes modern Greek literature's total absence: every
  // other Greek voice already here (Aeschylus, Sophocles, Aristophanes,
  // Plato, Aristotle) predates the Common Era by two thousand years.
  { title: "On the Freedom of a Christian", author: "Martin Luther", why: "A Christian is 'a perfectly free lord of all, subject to none' and simultaneously 'a perfectly dutiful servant of all, subject to all' — Luther's own choice, by his own later account, for the one work of his he'd preserve if all the others were destroyed. Published in November 1520, the third of his three great reforming treatises that year, after Address to the Christian Nobility of the German Nation and On the Babylonian Captivity of the Church. The Protestant Reformation's total absence, closed — a rupture that reshaped Europe's religious and intellectual life for five centuries, with none of its own founding texts on this list until now.", aka: ["The Freedom of a Christian", "A Treatise on Christian Liberty", "Von der Freiheit eines Christenmenschen"] },
  { title: "The Work of Art in the Age of Mechanical Reproduction", author: "Walter Benjamin", why: "Photography and film strip art of its 'aura' — the unrepeatable presence tied to a unique original in a unique place — while opening it, for the first time, to mass political use. Written in 1935 as Benjamin fled Nazi Germany and first published, in French translation, in the Frankfurt School's own journal, Zeitschrift für Sozialforschung, in 1936. Twentieth-century critical theory and media theory's founding essay — this list already runs structuralism (Lévi-Strauss, Saussure) and Foucault's response to it, but never the Frankfurt School current those movements were themselves reacting against.", aka: ["The Work of Art in the Age of Its Technological Reproducibility", "Das Kunstwerk im Zeitalter seiner technischen Reproduzierbarkeit"] },
  { title: "Prison Notebooks", author: "Antonio Gramsci", why: "More than thirty notebooks and 3,000 pages written in fragments between 1929 and 1935 inside Mussolini's prisons, where Gramsci's own prosecutor demanded a sentence built 'to stop this brain from functioning for twenty years' — smuggled out after his 1937 death and published in Italy from 1947 onward. Introduces 'cultural hegemony': the idea that ruling classes secure consent through culture and institutions as much as through coercion. Marx, already here, addresses political economy; Gramsci is a distinct, later argument about how power actually reproduces itself day to day.", aka: ["Selections from the Prison Notebooks", "Quaderni del carcere"] },
  { title: "Against Interpretation", author: "Susan Sontag", why: "Sontag's 1966 debut essay collection, arguing that criticism had grown obsessed with excavating a work's hidden 'meaning' at the expense of its sensory surface — includes 'Notes on Camp,' the 1964 essay that pulled a private aesthetic sensibility into mainstream vocabulary almost overnight. A commanding American critical voice for the second half of the twentieth century, with zero representation on this list until now.", aka: ["Against Interpretation and Other Essays"] },
  { title: "Zorba the Greek", author: "Nikos Kazantzakis", why: "A buttoned-up Greek intellectual and the boisterous, appetite-driven miner who upends his careful plans on a Cretan hillside — published in 1946, drawn from Kazantzakis's real friendship with a miner named Georgios Zorbas, and the basis for the 1964 film that made Zorba's dance a global shorthand for joy over caution. Modern Greek literature's total absence, closed — every other Greek voice on this list (Aeschylus, Sophocles, Aristophanes, Plato, Aristotle) predates the Common Era by two thousand years.", aka: ["Life and Times of Alexis Zorbas", "Vios kai Politeia tou Alexi Zorba"] },

  // 2026-08-13 (daily curation pass, round 47): five more titles closing
  // five independent gaps, same discipline as rounds 41-46. Cicero closes
  // Roman oratory and practical ethics' total absence — this list runs
  // Roman Stoicism (Seneca, Epictetus, Marcus Aurelius) and Epicureanism
  // (Lucretius) but never the statesman-orator whose own synthesis shaped
  // Western moral and political thought from the Church Fathers through the
  // Renaissance to the Enlightenment. The Dhammapada closes the largest
  // remaining religious gap on either list: this list already runs
  // Hinduism (Bhagavad Gita, Upanishads), Islam (the Quran), Judaism
  // (Maimonides), Confucianism and Taoism (the Analects, Tao Te Ching, the
  // Zhuangzi) — but Buddhism, one of the world's major religious and
  // philosophical traditions, had zero representation. Hafez closes a
  // specific gap inside Persian poetry, already represented by three other
  // forms (Ferdowsi's epic Shahnameh, Rumi's mystical-narrative Masnavi,
  // Khayyam's quatrains) but never by the ghazal, the lyric form Hafez
  // himself perfected. The Mabinogion closes Celtic mythology's total
  // absence next to the other national myth-cycles already here (the
  // Kalevala, the Poetic Edda, Sundiata, Popol Vuh, Njal's Saga) — the last
  // major European mythological tradition still missing. Calderón closes
  // Spanish Golden Age theater's total absence: this list's theater cluster
  // runs French (Molière), Norwegian (Ibsen), Russian (Chekhov), German
  // (Brecht, Schiller), Greek (Aeschylus, Euripides, Aristophanes), but
  // nothing from Spain's own dramatic golden age, the contemporary
  // counterpart to Lope de Vega whom Calderón succeeded as its leading
  // voice. All five facts (Cicero's October-November 44 BCE composition
  // after Caesar's assassination; the Dhammapada's c. 250 BCE compilation
  // within the Pali Canon; Hafez's 1325-1390 lifespan and the Divan's
  // posthumous compilation by Mohammad Golandam; the Mabinogion's two core
  // manuscripts, the White Book of Rhydderch (c. 1350) and the Red Book of
  // Hergest (c. 1382-1410); Life Is a Dream's 1635 premiere and 1636
  // publication) independently verified via WebSearch rather than trusted
  // from recall. All five clear the Lindy/A-tier bar with room to spare;
  // none rise to Must Read's "unmissable" bar on their own — no new
  // promotion flag this round, and the Quran flag from round 41
  // (2026-08-08) remains the sole open Must Read candidate.
  { title: "On Duties", author: "Cicero", why: "A father's advice to his student son, written as a didactic letter in October-November 44 BCE during the chaos following Julius Caesar's assassination — Cicero's synthesis of Stoic ethics (chiefly Panaetius's) into a practical Roman guide for public life: what is honorable, what is advantageous, and what to do when the two seem to conflict. Rome's greatest orator's total absence on this list, closed — a treatise transmitted through the Church Fathers, given central place again by Petrarch in the Renaissance, and read closely by the Enlightenment statesmen who founded the American republic.", aka: ["De Officiis", "On Obligations"] },
  { title: "The Dhammapada", author: "Anonymous", why: "423 verses in 26 chapters, compiled within the Pali Canon around 250 BCE and later glossed by the 5th-century scholar Buddhaghosa — a compact anthology distilling the Buddha's teaching on the path, virtue, and the mind that the Pali Canon's forty-odd volumes elaborate at length. Buddhism's total absence on either list, closed, alongside the Hinduism, Islam, Judaism, Confucianism, and Taoism already represented here.", aka: ["Dhammapada"] },
  { title: "The Divan of Hafez", author: "Hafez", why: "Compiled after Hafez's 1390 death by his friend Mohammad Golandam from ghazals written across a lifetime in Shiraz — Hafez brought the ghazal, a lyric form of linked couplets built on symbol and mood rather than argument, to a perfection Persian poetry has never surpassed. Closes a distinct gap inside a tradition this list already covers three other ways: Ferdowsi's epic Shahnameh, Rumi's mystical Masnavi, Khayyam's quatrains — never, until now, the ghazal itself.", aka: ["Divan-e Hafez", "The Divan-i-Hafiz", "Diwan of Hafez"] },
  { title: "The Mabinogion", author: "Anonymous", why: "Eleven medieval Welsh tales of shape-shifting kings, cursed queens, and Arthurian knights, drawing on oral tradition far older than their two surviving manuscripts, the White Book of Rhydderch (c. 1350) and the Red Book of Hergest (c. 1382-1410) — the richest surviving store of Celtic myth, and a direct influence on Tolkien and the Arthurian romance tradition alike. Celtic mythology's total absence, closed, the last major European myth-cycle still missing beside the Kalevala, the Poetic Edda, Sundiata, Popol Vuh, and Njal's Saga already here.", aka: ["Mabinogion"] },
  { title: "Life Is a Dream", author: "Pedro Calderón de la Barca", why: "Prince Segismundo, imprisoned from birth on a prophecy that he'll become a tyrant, is drugged and briefly given the throne to test the prophecy — then told, once his rule turns violent, that the whole episode was only a dream. Probably first staged in 1635 and published in Madrid in 1636, the defining achievement of Spain's Golden Age theater by the dramatist who inherited Lope de Vega's mantle as its leading voice. Spanish Golden Age drama's total absence on this list, closed, beside the French (Molière), Norwegian (Ibsen), Russian (Chekhov), and German (Brecht, Schiller) theater already here.", aka: ["La vida es sueño"] },

  // 2026-08-14 (daily curation pass, round 48): five more titles closing
  // five independent gaps, same discipline as rounds 41-47. The Guru
  // Granth Sahib closes the largest remaining religious gap of all: this
  // list runs Hinduism, Buddhism, Islam, Judaism, Christianity, and
  // Confucianism/Taoism, but Sikhism — a tradition of roughly 25-30 million
  // adherents worldwide — had zero representation on either list. Vasari
  // closes a total gap in genre rather than tradition: nowhere on this
  // list is there a work of art history or criticism, despite deep
  // coverage of literary, philosophical, and scientific non-fiction; this
  // is the book that invented the biographical survey of artists as a
  // form. Pirandello closes Italian theater's total absence — this list's
  // Italian strength (Manzoni, Calvino, Eco, Lampedusa) runs entirely
  // through fiction, with no dramatic voice at all, despite a theater
  // cluster already running French, Norwegian, Russian, German, Greek, and
  // Spanish (Calderón, added last round). Areopagitica gives Milton a
  // second, independently merited entry beside his Must Read Paradise
  // Lost — a different genre entirely (prose polemic, not epic verse) and
  // the founding text of free-press argument, distinct from Mill's later
  // On Liberty already here. The Gulag Archipelago closes a gap inside an
  // already-covered category: this list runs Holocaust testimony (If This
  // Is a Man, Night, The Diary of a Young Girl) but no equivalent
  // first-person reckoning with the Soviet camp system, despite already
  // carrying Solzhenitsyn's own fiction (One Day in the Life of Ivan
  // Denisovich). All five facts (the Adi Granth's completion on 29
  // August 1604 and its 1708 elevation to eternal Guru; Vasari's 1550 first
  // edition and expanded 1568 second edition; Six Characters' 10 May 1921
  // Rome premiere and the riot it caused; Areopagitica's 23 November 1644
  // publication in defiance of the 1643 Licensing Order; the Gulag
  // Archipelago's 1973 Paris publication by YMCA-Press and its 1918-1956
  // subtitle) independently verified via WebSearch. All five clear the
  // Lindy/A-tier bar with room to spare; The Gulag Archipelago is arguably
  // Must-Read-caliber given its world-historical weight, but the
  // established calibration precedent (Iliad/Oedipus Rex/Quran sitting in
  // Classic despite comparable weight) argues for consistency — flagged
  // for Stefano, not promoted here. The Quran flag from round 41 remains
  // the longest-open Must Read candidate.
  { title: "Guru Granth Sahib", author: "Guru Arjan Dev", why: "Compiled by the fifth Sikh Guru and completed on 29 August 1604, weaving hymns of the first five Gurus together with verses from Hindu and Muslim mystic poets — an act of interfaith synthesis built into the scripture's foundation. In 1708 the tenth Guru, Gobind Singh, declared it the eternal, living Guru of the Sikh faith; no human successor has been named since. Sikhism's total absence on either list, closed — a tradition of some 25-30 million adherents worldwide.", aka: ["Adi Granth", "Sri Guru Granth Sahib", "The Adi Granth"] },
  { title: "Lives of the Most Excellent Painters, Sculptors, and Architects", author: "Giorgio Vasari", why: "Gossip, myth, and genuine research fused into the first biographical survey of artistic genius, written by a working painter who knew several of his subjects personally — a slim single volume in 1550, expanded to three books and 161 lives in a definitive 1568 edition that closes with Vasari's own 42-page autobiography. The book that invented art history as a genre and a total gap on a list otherwise deep in literary, philosophical, and scientific non-fiction.", aka: ["The Lives of the Artists", "Lives of the Artists", "Le Vite"] },
  { title: "Six Characters in Search of an Author", author: "Luigi Pirandello", why: "Six unfinished fictional characters interrupt a theater company's rehearsal, demanding someone finally stage the story their own author abandoned — the 10 May 1921 Rome premiere caused a genuine riot, audience members shouting 'madhouse' and worse before the play went on to reshape twentieth-century drama's relationship to its own artifice. Italian theater's total absence on this list, closed; its fiction (Manzoni, Calvino, Eco, Lampedusa) has never had a dramatic counterpart.", aka: ["Sei personaggi in cerca d'autore"] },
  { title: "Areopagitica", author: "John Milton", why: "Published 23 November 1644 in open defiance of the very Licensing Order it argues against — Parliament required every book pass a government censor before printing, and Milton put his own name on a pamphlet that hadn't. The first great argument for a free press, predating the concept it's now read as anticipating by a century and a half. Milton's second, independently merited entry beside his Must Read Paradise Lost — polemic prose rather than epic verse, and the founding text Mill's own On Liberty, already here, follows two centuries later." },
  { title: "The Gulag Archipelago", author: "Aleksandr Solzhenitsyn", why: "Eleven years of secret writing, built from Solzhenitsyn's own eight years in the camps plus testimony smuggled to him by 227 fellow survivors — published in Paris in 1973 once a typist under interrogation revealed a hidden copy's location, forcing his hand. Subtitled 1918-1956, it made the Soviet camp system impossible to deny abroad and cost its author his citizenship and exile within months. Closes the gap left inside this list's Holocaust-testimony cluster (If This Is a Man, Night, The Diary of a Young Girl), which had no Soviet equivalent despite Solzhenitsyn's own fiction (One Day in the Life of Ivan Denisovich) already being here.", aka: ["The Gulag Archipelago, 1918-1956"] },

  // Round 49 (2026-08-15): five picks closing structural gaps the prior 48
  // rounds hadn't reached. The Hebrew Bible closes the largest remaining
  // hole on either list — Quran, Guru Granth Sahib, Bhagavad Gita, and
  // Dhammapada are all here as scripture read for literary and historical
  // weight, but the text underlying more of this list's own DNA than any
  // other (Paradise Lost, The Scarlet Letter, East of Eden, Moby-Dick) was
  // itself absent. De Architectura closes a pure genre gap: Vasari (round
  // 48) gave this list its first work of art history, but no architectural
  // theory existed anywhere on it, despite Vitruvius's ten books being the
  // only major architectural treatise to survive from classical antiquity.
  // Al-Khwarizmi's algebra treatise closes a parallel gap in mathematics —
  // Euclid's Elements (geometry) and Newton's Principia (physics) are here,
  // but nothing represents algebra's own origin, despite both "algebra"
  // (from the book's Arabic title) and "algorithm" (from the Latinized
  // author's name) descending directly from this one text. The Natya
  // Shastra closes a gap in dramatic theory specifically: Aristotle's
  // Poetics (Must Read) is this list's sole treatise on how drama works,
  // meaning that entire category ran through the West alone despite Sanskrit
  // drama already being represented here by Shakuntala. The Book of Dede
  // Korkut closes a gap in the world-epic cluster (Gilgamesh, Beowulf, the
  // Shahnameh, the Kalevala, the Poetic Edda, Njal's Saga) — Persian,
  // Germanic, Finnish, Norse, and Icelandic epic traditions were all
  // present, but nothing represented the Turkic epic tradition. All five
  // facts (the Hebrew Bible's staged canonization, the Torah by the 5th
  // century BCE, Nevi'im by the 2nd century BCE, Ketuvim debated until
  // roughly 100 CE; De Architectura's composition c. 30-15 BCE, dedicated
  // to Augustus; Al-Jabr's composition c. 820 CE at Baghdad's House of
  // Wisdom; the Natya Shastra's compilation window of 200 BCE-200 CE within
  // a wider 500 BCE-500 CE range of scholarly estimates; Dede Korkut's oral
  // roots in the 9th-10th century CE Oghuz Turkic tradition, written down in
  // the 14th-15th century, surviving in a single 16th-century Dresden
  // manuscript of 12 tales discovered in 1815) independently verified via
  // WebSearch, continuing the practice standing since round 45.
  { title: "The Hebrew Bible", author: "Anonymous", why: "Compiled and canonized in stages across roughly a millennium: the Torah reached canonical status by the 5th century BCE following the return from Babylonian exile, the Nevi'im (Prophets) was largely fixed by the 2nd century BCE, and the Ketuvim (Writings) — the last section — remained debated until close to 100 CE. Closes this list's largest remaining gap: the Quran, Guru Granth Sahib, Bhagavad Gita, and Dhammapada are all here as scripture read for literary and historical weight, but the text with arguably the deepest influence on the rest of this very list — Paradise Lost, The Scarlet Letter, East of Eden, Moby-Dick — was itself absent.", aka: ["Tanakh", "The Tanakh", "Hebrew Scriptures", "Hebrew Bible"] },
  { title: "De Architectura", author: "Vitruvius", why: "Composed roughly 30-15 BCE and dedicated to the emperor Augustus, this is the only major work of architectural theory to survive from classical antiquity — ten books covering materials, construction, city planning, and the proportional theory of the human body that Leonardo later drew as the Vitruvian Man. Closes a pure genre gap: Vasari (round 48) gave this list its first work of art history, but nothing represented architecture, despite deep coverage of literary and philosophical non-fiction elsewhere.", aka: ["On Architecture", "The Ten Books on Architecture", "De architectura libri decem"] },
  { title: "The Compendious Book on Calculation by Completion and Balancing", author: "Muhammad ibn Musa al-Khwarizmi", why: "Written around 820 CE at the House of Wisdom in Baghdad, the source of both major words for its own field: 'algebra' from al-jabr in the book's Arabic title, and 'algorithm' from Algoritmi, the Latinized form of the author's own name that medieval European translators used for his systematic step-by-step methods. Closes a gap beside Euclid's Elements (geometry) and Newton's Principia (physics) already here — nothing on this list represented algebra's own origin.", aka: ["Al-Jabr", "Al-Jabr wa'l-Muqabala", "Kitab al-Jabr", "The Compendious Book on Calculation"] },
  { title: "The Natya Shastra", author: "Bharata Muni", why: "A Sanskrit treatise on the performing arts — 36 chapters and roughly 6,000 verses laying down principles of acting, music, dance, stagecraft, and rasa (aesthetic emotion) theory — traditionally attributed to the sage Bharata and dated by most scholarly estimates to 200 BCE-200 CE. Closes a gap that ran through the West alone: Aristotle's Poetics (Must Read) was this list's only treatise on how drama itself works, despite Sanskrit drama already being represented here by Shakuntala.", aka: ["Natyashastra", "Natya Sastra", "The Natyashastra"] },
  { title: "The Book of Dede Korkut", author: "Anonymous", why: "Twelve tales of the Oghuz Turks rooted in oral tradition dating to the 9th or 10th century CE, first written down in the 14th or 15th century as the Oghuz migrated west into Anatolia, surviving today in a single manuscript copied in 16th-century Dresden and rediscovered there in 1815. Closes the Turkic gap in this list's world-epic cluster — Gilgamesh, Beowulf, the Shahnameh, the Kalevala, the Poetic Edda, and Njal's Saga cover the Mesopotamian, Germanic, Persian, Finnish, Norse, and Icelandic traditions, but none represented the Turkic one.", aka: ["Kitab-i Dedem Korkut", "Dede Korkut", "The Book of Dede Korkut: A Turkish Epic"] },

  // Round 50 (2026-08-15, second same-day curation pass): five more picks,
  // continuing straight past round 49's five without any overlap in scope.
  // The Táin closes Ireland's absence from this list's world-epic cluster —
  // Gilgamesh, Beowulf, the Shahnameh, the Kalevala, the Poetic Edda, Njal's
  // Saga, and (round 49) the Book of Dede Korkut span Mesopotamian, Old
  // English, Persian, Finnish, Norse, Icelandic, and Turkic epic traditions,
  // but Ireland — whose Táin is routinely called the country's national
  // epic — had never been represented despite this list's deep coverage of
  // later Irish literature. The Code of Hammurabi closes a genre this list
  // had never touched at all: law itself, sitting beside Gilgamesh (epic)
  // and the Tao Te Ching (philosophy) as a third pillar of the ancient
  // Mesopotamian-adjacent world, and the oldest and longest surviving
  // written legal code from antiquity. Shannon's 1948 paper and Boyle's
  // 1661 dialogue close two hard-science gaps side by side: physics
  // (Newton, Einstein), biology (Darwin, Watson), astronomy (Galileo), and
  // mathematics (Euclid) were all represented, but chemistry as its own
  // discipline had no founding text, and information theory — the
  // mathematical bedrock under every digital communication system since —
  // had none either, despite computer science already appearing here via
  // The Mythical Man-Month; Shannon is a genuinely-novel-field pick, judged
  // on rigor and foundational status rather than age, the same substitution
  // this list already makes for Brooks's book. Zeami's Fūshikaden closes
  // the East Asian side of the dramatic-theory gap round 49 only partly
  // closed: Aristotle's Poetics (Must Read) covers the West and the Natya
  // Shastra (round 49) covers Sanskrit drama, but nothing represented Noh,
  // whose 14th-century origins make it one of the oldest major theatrical
  // traditions still actively performed. All five facts (the Táin's oldest
  // manuscript witness in the late-11th/early-12th-century Lebor na hUidre,
  // its textual roots traceable to the 7th century CE or earlier, and its
  // pre-Christian first-century CE setting; Hammurabi's code carved c. 1754
  // BCE, rediscovered at Susa in 1901, now in the Louvre; Shannon's paper
  // published in two parts in the Bell System Technical Journal, July and
  // October 1948; Boyle's dialogue published in London in 1661; Zeami's
  // Fūshikaden composed 1400-1402, kept as a secret family transmission
  // within the Kanze school and not published until texts began emerging in
  // the early 20th century, with over a dozen out by 1909) independently
  // verified via WebSearch, continuing the practice standing since round 45.
  { title: "The Táin", author: "Anonymous", why: "Ireland's national epic: the Connacht queen Medb invades Ulster to steal a prize stud bull, opposed almost single-handedly by the teenage hero Cú Chulainn. Its oldest surviving text sits in the Book of the Dun Cow (Lebor na hUidre), compiled at Clonmacnoise in the late 11th or early 12th century, though the underlying material is textually traceable to the 7th century CE or earlier and set in a pre-Christian first-century heroic age. Closes the Irish gap in this list's world-epic cluster — Gilgamesh, Beowulf, the Shahnameh, the Kalevala, the Poetic Edda, Njal's Saga, and (round 49) the Book of Dede Korkut cover the Mesopotamian, Old English, Persian, Finnish, Norse, Icelandic, and Turkic traditions, but none represented Ireland's.", aka: ["Táin Bó Cúailnge", "The Cattle Raid of Cooley", "The Tain"] },
  { title: "Code of Hammurabi", author: "Hammurabi", why: "282 laws carved onto a seven-foot basalt stele around 1754 BCE under the sixth king of Babylon's First Dynasty, covering everything from wages to false accusation to the lex talionis principle of proportional retribution — the oldest and longest surviving legal code from antiquity, and the text the entire idea of written law descends from. Rediscovered in 1901 at Susa in present-day Iran, where it had been carried off as war plunder roughly six centuries after it was carved; now in the Louvre. Closes a genre this list had never touched — nothing here represented law itself, despite deep coverage of the same ancient Mesopotamian-adjacent world through Gilgamesh (epic) and the Tao Te Ching (philosophy).", aka: ["Code of Hammurabi", "Hammurabi's Code", "Laws of Hammurabi"] },
  { title: "A Mathematical Theory of Communication", author: "Claude Shannon", why: "Published in two parts in the Bell System Technical Journal in July and October 1948, this single paper invented information theory whole — defining information mathematically as a reduction of uncertainty, formalizing the bit as its unit, and proving the channel-capacity limits every digital communication system since (modems, Wi-Fi, deep-space probes) has had to obey. James Gleick later called it the single most important development of 1948, ahead of the transistor. A genuinely-novel-field pick, judged on rigor and foundational status rather than age — the same substitution this list already makes for The Mythical Man-Month — closing computer science's information-theory gap the way Euclid and Newton anchor geometry and physics here.", aka: ["The Mathematical Theory of Communication"] },
  { title: "The Sceptical Chymist", author: "Robert Boyle", why: "Published in 1661 as a dialogue demolishing the Aristotelian four-element theory and the alchemists' three-principle model alike, replacing both with something close to the modern definition of a chemical element — a substance that cannot be broken down further by any known method. The historian J.R. Partington credited Boyle as the founder of modern chemistry largely on the strength of this one book, which insisted every claim be settled by experiment rather than inherited authority. Closes chemistry's total absence from this list's hard-science cluster: physics (Newton, Einstein), biology (Darwin, Watson), astronomy (Galileo), and mathematics (Euclid) were all here; chemistry as its own discipline was not.", aka: ["The Skeptical Chemist", "Sceptical Chymist"] },
  { title: "Fūshikaden", author: "Zeami Motokiyo", why: "Composed in stages beginning around 1400-1402 by Noh theater's own founding actor-playwright, kept as a secret transmission within his family's Kanze school rather than published, until Zeami's treatises began emerging publicly in the early 20th century, with over a dozen texts out by 1909 — Japan's first treatise on drama, part practical acting manual and part philosophy of a life spent performing, built around 'the flower' (hana), the fleeting bloom of a performer's presence that must be constantly renewed rather than mastered once. Closes the East Asian side of a dramatic-theory gap round 49 only partly closed: Aristotle's Poetics (Must Read) covers the West and the Natya Shastra (round 49) covers Sanskrit drama, but nothing here represented Noh, whose 14th-century origins make it one of the oldest major theatrical traditions still actively performed.", aka: ["Fushikaden", "Kadensho", "Style and the Flower", "Fūshi Kaden"] },

  // Round 51 (2026-08-16): five picks closing five independent world-
  // tradition gaps, continuing straight past round 50's five with no
  // overlap in scope. The Epic of Manas closes Central Asia's absence
  // from this list's world-epic cluster and gives the Turkic tradition
  // its second, genuinely distinct entry alongside round 49's Dede Korkut
  // — that one fixed the Oghuz migration into Anatolia in a 14th/15th-
  // century manuscript, this one is still a living oral practice recited
  // whole from memory by trained manaschis, and the Guinness World
  // Records holder for the world's longest epic poem at roughly 500,000
  // lines. The Knight in the Panther's Skin closes the Caucasus's total
  // absence from the same cluster — Georgia's national epic, previously
  // touched on this list only through Lermontov's A Hero of Our Time, a
  // Russian outsider's account of the region rather than a text from
  // inside it. Kebra Nagast closes the Horn of Africa's total absence,
  // distinct from Sundiata's West African griot tradition already here —
  // the text that legitimized Ethiopia's Solomonic monarchy into the 20th
  // century and later became a founding Rastafari scripture. The Egyptian
  // Book of the Dead closes ancient Egypt's total absence: this list runs
  // ancient Mesopotamia twice over (Gilgamesh, Hammurabi) and the wider
  // ancient Near East a third time (the Hebrew Bible) without ever
  // representing Egypt, one of the same era's other founding
  // civilizations. Humboldt's Personal Narrative closes a genre gap
  // distinct from this list's existing medieval travel-literature pair
  // (Marco Polo's Travels, Ibn Battuta's Rihla) — scientific field travel
  // writing rather than civilizational eyewitness account, and the book
  // Darwin carried aboard the Beagle and cited more than 400 times in his
  // own work. All five facts (Manas's roughly 500,000-line length and
  // Guinness record, its 1856 partial transcription by Chokan Valikhanov
  // and 1920s first full publication; Rustaveli's Vepkhistqaosani composed
  // c. 1180-1207 during Queen Tamar's reign and dedicated to her; the
  // Kebra Nagast's 14th-century Ge'ez compilation, most likely under
  // Emperor Amda Seyon (1314-1344); the Book of the Dead's roots in
  // Pyramid Texts (c. 2400 BCE) and Coffin Texts (c. 2000 BCE), papyrus
  // copies from c. 1550 BCE onward, and the 1250 BCE Papyrus of Ani's 1888
  // acquisition by E.A. Wallis Budge; Humboldt's Personal Narrative
  // published in seven volumes 1814-1829 and Darwin's 400-plus citations
  // of it) independently verified via WebSearch, continuing the practice
  // standing since round 45.
  { title: "The Epic of Manas", author: "Anonymous", why: "Roughly 500,000 lines long — Guinness World Records' holder for the longest epic poem, some twenty times the combined length of the Iliad and Odyssey — recited whole from memory by trained oral performers called manaschis rather than read from any fixed text; the first partial transcription came only in 1856, from the Kazakh scholar Chokan Valikhanov, and the first full published version not until the 1920s. Closes this list's Central Asian gap in the world-epic cluster: round 49's Dede Korkut covered the Oghuz Turkic tradition that migrated west into Anatolia and was fixed in a 14th/15th-century manuscript, but nothing represented the Kyrgyz steppe tradition further east, which remains a living oral practice rather than a settled text the way Gilgamesh, Beowulf, and the rest of that cluster are.", aka: ["Manas", "Epic of Manas", "Manas Epic"] },
  { title: "The Knight in the Panther's Skin", author: "Shota Rustaveli", why: "6,648 lines in the Rustavelian quatrain form Rustaveli built the poem around, composed roughly 1180-1207 during the reign of Queen Tamar of Georgia and dedicated to her in its prologue — two interwoven love stories, nominally set in Arabia and India, that became Georgia's national epic and the text credited with fixing literary Georgian for the eight centuries since. Closes the Caucasus's total absence from this list's world-epic cluster (Gilgamesh, Beowulf, the Shahnameh, the Kalevala, the Poetic Edda, Njal's Saga, Dede Korkut, the Táin, and this round's own Manas) — a region otherwise touched only through Lermontov's A Hero of Our Time, set there but written by a Russian outsider.", aka: ["Vepkhistqaosani", "The Man in the Panther's Skin", "The Knight in the Tiger's Skin"] },
  { title: "Kebra Nagast", author: "Anonymous", why: "Ethiopia's national epic, compiled in Ge'ez sometime in the 1300s — most likely during the reign of Emperor Amda Seyon (1314-1344) — from older oral and biblical material to trace the Solomonic dynasty's founder, Menelik I, to a union between King Solomon and the Queen of Sheba, and to explain how the Ark of the Covenant came to rest in Ethiopia. The text that legitimized an Ethiopian monarchy ruling into 1974, and later a founding scripture for the Rastafari movement. The Horn of Africa's total absence on this list, closed — distinct from Sundiata's West African griot tradition, already here.", aka: ["The Glory of Kings", "Glory of the Kings", "Kebra Negast"] },
  { title: "The Egyptian Book of the Dead", author: "Anonymous", why: "Not a single fixed text but an evolving collection of roughly 200 spells guiding the soul through the afterlife, rooted in Pyramid Texts dating to around 2400 BCE and Coffin Texts from around 2000 BCE, then copied onto papyrus for burial use from roughly 1550 BCE through the Ptolemaic era. Its most celebrated surviving copy, the 1250 BCE Papyrus of Ani, was cut into thirty-seven sheets and brought to the British Museum by E.A. Wallis Budge in 1888. Ancient Egypt's total absence, closed — this list already runs ancient Mesopotamia twice over (Gilgamesh, Hammurabi) and the wider ancient Near East a third time (the Hebrew Bible), but Egypt, one of the same era's other founding civilizations, had never been represented.", aka: ["Book of the Dead", "The Book of Coming Forth by Day", "Papyrus of Ani"] },
  { title: "Personal Narrative of Travels to the Equinoctial Regions of the New Continent", author: "Alexander von Humboldt", why: "Seven volumes published between 1814 and 1829, recounting Humboldt's 1799-1804 expedition across Latin America — plant geography, ocean currents, volcanic geology, and the interdependence of living systems, argued in prose rather than tabulated as data alone. Darwin carried a dog-eared copy aboard the Beagle in 1831, called it the book that first made him want to travel and observe at all, and cited Humboldt more than 400 times across his own writing. Closes a genre gap distinct from this list's existing medieval travel-literature pair — Marco Polo's Travels and Ibn Battuta's Rihla, both already here, are civilizational eyewitness accounts; this is travel writing rewired into scientific method several centuries later, and the direct link to Darwin's own On the Origin of Species, already here.", aka: ["Personal Narrative", "Personal Narrative of a Journey to the Equinoctial Regions of the New Continent"] },

  // Round 52 (2026-08-17): five picks closing five independent gaps,
  // continuing straight past round 51's five with no overlap in scope. The
  // I Ching closes a gap this list's Confucian/Daoist cluster (the
  // Analects, Mencius, the Tao Te Ching, Zhuangzi) left standing even after
  // round 49's Hebrew Bible closed the scripture gap — nothing represented
  // the older divinatory/cosmological root both traditions grew out of, and
  // its reach extends past Chinese philosophy entirely into the accidental
  // origin story of binary computation. Guido of Arezzo's Micrologus closes
  // music theory's total absence from this list — every other performing
  // art has a founding treatise here (Aristotle's Poetics for Western drama,
  // round 49's Natya Shastra for Sanskrit drama, round 50's Fūshikaden for
  // Noh) but music itself had none, despite this one short 11th-century
  // treatise being the direct ancestor of the staff notation and solfège
  // syllables still taught to every beginning musician today. Fibonacci's
  // Liber Abaci closes the numeral-system gap under this list's existing
  // mathematics cluster: Euclid's Elements (geometry, Must Read) and round
  // 49's Al-Jabr (algebra) were both here, but nothing represented the
  // Hindu-Arabic numeral system itself, the notation both are written in.
  // Comentarios Reales de los Incas closes the Andean gap in this list's
  // cluster of pre-Columbian and colonial-Indigenous civilizational texts —
  // Popol Vuh (Maya/Mesoamerica, round 41) and round 51's Kebra Nagast and
  // Egyptian Book of the Dead cover other continents' founding
  // civilizations, but Inca Peru, the Americas' other great pre-Columbian
  // empire besides the Maya/Aztec sphere, was never represented. Palladio's
  // I Quattro Libri dell'Architettura closes the half of the architecture
  // gap round 49's De Architectura left open: Vitruvius gave this list
  // antiquity's architectural theory, but nothing represented the practical
  // pattern-book tradition that carried that theory into the buildings of
  // the next four centuries, from Palladio's own executed villas through
  // Inigo Jones to Thomas Jefferson. All five facts (the I Ching's core
  // text compiled in stages during the Western Zhou dynasty and likely
  // fixed by the 9th century BCE, its Ten Wings commentaries added later
  // and the whole canonized in 136 BCE, and Leibniz's 1701 letter to the
  // Jesuit missionary Joachim Bouvet that led Bouvet to identify its
  // hexagrams with Leibniz's own new binary arithmetic; the Micrologus's
  // composition c. 1025-1026 and its solmization syllables drawn from the
  // hymn "Ut queant laxis"; Liber Abaci's 1202 composition by a Pisan
  // merchant's son who had learned arithmetic from an Arab teacher in
  // Bugia; Comentarios Reales's 1609 publication in Lisbon and its 1617
  // posthumous second part, Historia General del Perú; I Quattro Libri's
  // 1570 publication in Venice in four volumes) independently verified via
  // WebSearch, continuing the practice standing since round 45.
  { title: "I Ching", author: "Anonymous", why: "The oldest of the Chinese classics: a divination manual of 64 hexagrams built from broken and unbroken lines, its core text compiled in stages during the Western Zhou dynasty and likely fixed by the 9th century BCE, its interpretive commentaries (the 'Ten Wings') added centuries later and traditionally credited to Confucius, and the whole canonized in 136 BCE as first among the Han dynasty's Five Classics. In 1701 Leibniz described his newly invented binary arithmetic in a letter to the Jesuit missionary Joachim Bouvet in Beijing, who wrote back that same year with a diagram of the 64 hexagrams showing that Chinese scholars had been using the same binary logic — broken and unbroken lines standing in for 0 and 1 — millennia earlier. Closes a gap this list's Confucian/Daoist cluster (the Analects, Mencius, the Tao Te Ching, Zhuangzi) left standing: divination and cosmology, the root both traditions grew out of, rather than the ethical philosophy that grew from it.", aka: ["Yijing", "Yi Jing", "Book of Changes", "Zhouyi"] },
  { title: "Micrologus", author: "Guido of Arezzo", why: "Written around 1025-1026 by a Benedictine monk trying to teach choirboys new hymns faster than rote memorization allowed, this treatise introduced the four-line staff that fixed pitch to a specific vertical position for the first time, and the solmization syllables — ut-re-mi-fa-sol-la, drawn from the hymn 'Ut queant laxis' — that became do-re-mi. It was, after Boethius's own De institutione musica, the most widely copied music treatise of the Middle Ages, and its staff and solfège are the direct ancestors of the notation every musician still learns today. Closes music theory's total absence from this list.", aka: ["Micrologus de disciplina artis musicae", "Guido's Micrologus"] },
  { title: "Liber Abaci", author: "Fibonacci", why: "Written in 1202 by a Pisan merchant's son who had learned arithmetic from an Arab teacher in Bugia, on the North African coast, this book introduced Hindu-Arabic numerals and base-10 positional notation to a Europe still doing sums in Roman numerals — the zero included. Its worked problems for merchants (currency conversion, profit margins, and a rabbit-breeding puzzle that produced the sequence later named for its author) sold the new numerals on utility as much as elegance, though full European adoption still took another three centuries. Closes this list's mathematics cluster's remaining gap: Euclid's Elements (geometry, Must Read) and round 49's Al-Jabr (algebra) were both here, but nothing represented the numeral system either is written in.", aka: ["Liber Abaci", "The Book of Calculation", "Book of the Abacus"] },
  { title: "Comentarios Reales de los Incas", author: "Inca Garcilaso de la Vega", why: "Published in Lisbon in 1609, written by the son of a Spanish conquistador and an Inca princess who left Peru for Spain at twenty and spent the rest of his life reconstructing, from childhood memory and correspondence with relatives still in Cuzco, the empire that Spanish conquest had erased within a single generation. Its posthumous second part, published in 1617 as Historia General del Perú, covers the conquest itself; Garcilaso styled himself 'mestizo' in print before the word had wide currency, and the book is now widely credited as the first great work of literature by an American-born author. Closes the Andean gap in this list's cluster of pre-Columbian and colonial-Indigenous civilizational texts — Popol Vuh (Maya/Mesoamerica, round 41) and round 51's Kebra Nagast and Egyptian Book of the Dead cover other continents' founding civilizations, but Inca Peru, the Americas' other great pre-Columbian empire, was never represented.", aka: ["Comentarios Reales", "Royal Commentaries of the Incas", "The Royal Commentaries of the Incas"] },
  { title: "I Quattro Libri dell'Architettura", author: "Andrea Palladio", why: "Published in four volumes in Venice in 1570, distilling Palladio's own survey of Roman ruins and Vitruvius's ancient theory (round 49's De Architectura) into practical designs — classical orders, proportional systems, temple reconstructions, and his own executed villas, including the domed Villa Rotonda — illustrated with woodcuts after his own drawings. Translated into every major Western European language within two centuries and the direct template for Palladianism, from Inigo Jones's English country houses to Thomas Jefferson's Monticello and the University of Virginia's Rotunda, modeled explicitly on Palladio's own dome. Closes the half of round 49's architecture gap that De Architectura left open: Vitruvius gave this list antiquity's theory, but nothing represented the practical pattern-book tradition that carried that theory into the buildings of the next four centuries.", aka: ["The Four Books of Architecture", "I Quattro Libri", "Four Books on Architecture"] },

  // Round 52 canon_books reconciliation (2026-08-17, second same-day pass):
  // backfills this list's editorial side for the migration
  // `canon_books_curation_round52_2026_08_17` (source tag "curation_round52",
  // applied earlier the same day), which added Politics, Pensées, On the
  // Revolutions of the Heavenly Spheres, and Grimms' Fairy Tales straight to
  // canon_books without a matching classic.ts/must-read.ts entry — the same
  // drift pattern flagged in [[novelviz-book-coverage-strategy]] as worth
  // catching early (round 14->15 precedent). I Ching was also part of that
  // migration but is not repeated here — it already has its own entry above,
  // added independently the same day. All four judged Classic (A-tier), not
  // Must Read (S-tier): Politics joins Nicomachean Ethics and Poetics,
  // already here, continuing the standing exception that gives Aristotle
  // three Classic entries rather than the usual one-per-author default —
  // flagged, like Oedipus Rex before it, as arguably Must-Read-caliber on
  // influence alone, but calibration consistency with the rest of Aristotle's
  // placement argues for Classic. On the Revolutions of the Heavenly Spheres
  // joins The Principia and Galileo's Dialogue Concerning the Two Chief World
  // Systems, both already here, completing that three-book arc of the
  // scientific revolution (Copernicus proposes it, Galileo is tried for
  // defending it, Newton mathematically completes it) at the same tier Origin
  // of Species' Must Read promotion did not extend to the rest of this
  // cluster. Grimms' Fairy Tales joins One Thousand and One Nights, already
  // here, as this list's second great folklore-into-literature collection.
  // Pensées joins Montaigne's Essays (Must Read) as the other major work in
  // the French tradition of fragmentary personal philosophical prose, arguing
  // toward faith rather than doubt. All four facts (Politics' composition
  // c. 350 BCE across eight books, its "man is a political animal" argument;
  // Pensées' composition 1658-1662 and posthumous 1670 publication, three
  // years after Pascal's 1662 death, built around the wager argument for
  // belief under uncertainty; De revolutionibus orbium coelestium's 1543
  // Nuremberg publication, reputedly placed in Copernicus's hands only as he
  // lay dying that same year; the Grimm brothers' first 1812 edition of
  // Kinder- und Hausmärchen, expanded across seven editions through 1857)
  // independently verified via WebSearch.
  { title: "Politics", author: "Aristotle", why: "Eight books arguing the polis is the natural unit of human life — 'man is a political animal' — surveying and comparing real constitutions rather than designing an ideal one from first principles, the empirical counterweight to Plato's Republic, already here. Joins Aristotle's Nicomachean Ethics and Poetics, both already here.", aka: ["The Politics"] },
  { title: "Pensées", author: "Blaise Pascal", why: "Unfinished fragments for a planned defense of Christianity, found and published in 1670, three years after Pascal's death — includes the wager, his famous bet that believing in God is the only rational move under genuine uncertainty about his existence. The French tradition of fragmentary personal philosophical prose that Montaigne's Essays, already here, began, aimed now toward faith rather than doubt.", aka: ["Pensees", "Thoughts"] },
  { title: "On the Revolutions of the Heavenly Spheres", author: "Nicolaus Copernicus", why: "Published in Nuremberg in 1543, reputedly placed in Copernicus's hands as he lay dying that same year, proposing that the Earth orbits the sun rather than the reverse — the book that started the scientific revolution Galileo's Dialogue Concerning the Two Chief World Systems, already here, would be tried for defending and Newton's Principia, already here, would mathematically complete.", aka: ["De revolutionibus orbium coelestium", "On the Revolutions of the Celestial Spheres", "De Revolutionibus"] },
  { title: "Grimms' Fairy Tales", author: "Jacob and Wilhelm Grimm", why: "Two philologist brothers' 1812 first edition of Kinder- und Hausmärchen, expanded across seven editions through 1857 — Cinderella, Snow White, Hansel and Gretel, collected from oral sources and shaped into the template the modern fairy tale still follows. This list's second great folklore-into-literature collection, beside One Thousand and One Nights, already here.", aka: ["Grimm's Fairy Tales", "Kinder- und Hausmärchen", "Children's and Household Tales"] },

  // Round 53 non-fiction (2026-08-18), continuing straight from this
  // round's two fiction picks above with three more closing three
  // independent gaps. On Crimes and Punishments closes this list's
  // longstanding political-theory/law gap: Two Treatises, The Social
  // Contract, On Liberty, Democracy in America, The Federalist Papers, and
  // The Spirit of Laws are all here, but nothing represented the founding
  // text of modern criminal-justice reform itself — a 26-year-old
  // Milanese nobleman's 1764 case against torture and the death penalty
  // that Voltaire annotated, Catherine the Great tried to legislate, and
  // Jefferson copied into his own commonplace book. Astronomia Nova closes
  // the missing middle of this list's scientific-revolution arc: round 52
  // added On the Revolutions of the Heavenly Spheres (Copernicus proposes
  // heliocentrism) and Galileo's Dialogue Concerning the Two Chief World
  // Systems (Galileo is tried for defending it) already sit beside
  // Newton's Principia (Newton mathematically completes it) — but the
  // book that actually replaced circular orbits with ellipses, the
  // physical breakthrough Newton's laws of motion would later explain,
  // was never here. On the Sublime closes an aesthetics gap distinct from
  // this list's existing rhetoric/poetics cluster (Aristotle's Poetics,
  // already here) — a 1st-century-CE treatise of disputed authorship,
  // ignored for a millennium, then rediscovered and translated by Boileau
  // in 1674 to become the direct ancestor of Burke's and Kant's writing on
  // the sublime, neither of which is on this list on its own merits but
  // both of which take their central term from this one. All three facts
  // (On Crimes and Punishments's anonymous 1764 publication, its Voltaire
  // commentary and Jefferson commonplace-book citation; Astronomia Nova's
  // 1609 publication after Kepler's decade-long study of Mars using Tycho
  // Brahe's observational data; On the Sublime's 1st-century CE Roman-era
  // Greek composition, disputed authorship conventionally assigned to
  // "Longinus," and Boileau's 1674 French translation) independently
  // verified via WebSearch, continuing the practice standing since round
  // 45.
  { title: "On Crimes and Punishments", author: "Cesare Beccaria", why: "Published anonymously in Milan in 1764 by a 26-year-old nobleman, the founding text of modern penology — the first sustained case against torture and the death penalty, arguing punishment should be proportionate, certain, and public rather than cruel. Voltaire published an annotated French edition, Catherine the Great tried to write its principles into Russian law, and Thomas Jefferson copied passages into his own commonplace book. Closes this list's remaining political-theory/law gap: Two Treatises, The Social Contract, On Liberty, Democracy in America, The Federalist Papers, and The Spirit of Laws are all here, but nothing represented criminal-justice theory itself.", aka: ["Dei delitti e delle pene", "An Essay on Crimes and Punishments", "Of Crimes and Punishments"] },
  { title: "Astronomia Nova", author: "Johannes Kepler", why: "Published in 1609 after a ten-year study of the planet Mars built on Tycho Brahe's observational data, the book that discarded two thousand years of circular-orbit astronomy and proposed, for the first time, that planets move in ellipses. Closes the missing middle of this list's scientific-revolution arc: round 52's On the Revolutions of the Heavenly Spheres (Copernicus proposes heliocentrism) and Galileo's Dialogue Concerning the Two Chief World Systems, already here (Galileo is tried for defending it), flank Newton's Principia, already here (Newton mathematically completes it) — but the physical breakthrough connecting the two, elliptical orbits replacing circular ones, was never represented.", aka: ["New Astronomy", "Astronomia nova ΑΙΤΙΟΛΟΓΗΤΟΣ", "On the Motion of Mars"] },
  { title: "On the Sublime", author: "Longinus", why: "A Roman-era Greek treatise on literary greatness, dated to the 1st century CE and traditionally credited to a shadowy figure called Longinus, though the true author remains disputed. Effectively ignored for a millennium before Boileau's 1674 French translation gave it a second life, making it the direct ancestor of Burke's A Philosophical Enquiry into the Sublime and Beautiful and Kant's Critique of the Power of Judgment, neither on this list independently but both drawing their central term straight from this one. Closes an aesthetics gap distinct from this list's existing rhetoric cluster — Aristotle's Poetics, already here, covers dramatic structure; nothing covered the sublime itself.", aka: ["Peri Hypsous", "On Great Writing", "De Sublimitate", "Pseudo-Longinus"] },

  // Round 54 (2026-08-19): five titles closing five gaps that survived a
  // targeted sweep for categories under-represented after 53 rounds —
  // world literature outside the already-dense French/Russian/Latin
  // American clusters, and non-Western philosophy/social science, both
  // explicitly called out as under-covered. Fiction: Effi Briest (Fontane)
  // closes a real gap in German Realism — Buddenbrooks (Mann), already
  // here, is itself acknowledged (including by Mann himself) as walking
  // the road Effi Briest paved, and the two novels even share a name: a
  // minor character called Buddenbrook appears in Effi Briest's chapter
  // 28, years before Mann borrowed the name for his own family saga. And
  // Quiet Flows the Don (Sholokhov) closes this list's absence of any
  // Soviet-era Russian epic distinct from the 19th-century Tolstoy/
  // Dostoevsky cluster — a Nobel Prize (1965) specifically for "the epic
  // of the Don," covering Cossack life through WWI, the Revolution, and
  // the Civil War from inside the community it depicts. Non-fiction: The
  // Incoherence of the Philosophers (al-Ghazali) closes this list's
  // Islamic-philosophy gap — The Muqaddimah (Must Read) and Al-Jabr
  // (mathematics) represent the Islamic Golden Age's historiography and
  // mathematics, but nothing represented its philosophy, specifically the
  // c. 1095 critique of Avicenna and al-Farabi's Aristotelianism that
  // provoked Averroes' book-length rebuttal (The Incoherence of the
  // Incoherence) seventy years later — one of philosophy's great direct
  // arguments-across-decades, the same structural role Popper/Kuhn play
  // opposite each other on this list. The Yoga Sutras (Patanjali) closes
  // this list's Indian-philosophy gap left open by the Upanishads and the
  // Bhagavad Gita (both Must Read, round 38): those are devotional/
  // metaphysical texts, while this is systematic praxis — 196 aphorisms
  // across four padas organizing the eight-limbed (ashtanga) path
  // classical Yoga still trains from, a different register entirely from
  // scripture. The Interpretation of Cultures (Geertz) closes this list's
  // total absence of anthropology as its own discipline — Tristes
  // Tropiques (Lévi-Strauss) and Malinowski's fieldwork are both here, but
  // neither represents the interpretive turn Geertz's 1973 essay
  // collection (esp. "Thick Description") caused, still the standard
  // starting point for "what does 'culture' even mean" in the field.
  // Judged on rigor/reference-point status rather than hard Lindy age for
  // this one specifically, flagged per the standing rule for fields where
  // the Lindy filter alone underserves a genuinely foundational, still-
  // load-bearing text (same substitution basis as Shannon/round-50 and
  // Mythical Man-Month). All five facts (Effi Briest's Oct 1894–Mar 1895
  // Deutsche Rundschau serialization and 1895 book publication, Mann's
  // 1919 essay naming it one of "the six most significant novels ever
  // written," and the chapter-28 Buddenbrook cameo; And Quiet Flows the
  // Don's 1928–1940 four-volume publication and Sholokhov's 1965 Nobel
  // citation; Tahafut al-Falasifa's c. 1095 composition attacking Avicenna
  // and al-Farabi, and Averroes' Tahafut al-Tahafut rebuttal; the Yoga
  // Sutras' 196 aphorisms, four padas, and ashtanga's eight limbs first
  // named in sutra 2.29; The Interpretation of Cultures's 1973 Basic Books
  // publication and its "Thick Description" opening essay) independently
  // verified via WebSearch.
  { title: "Effi Briest", author: "Theodor Fontane", why: "A seventeen-year-old married off to a much older baron, then slowly suffocated by Prussian propriety and a long-past affair that catches up with her — serialized in 1894–95 and judged Fontane's masterpiece of German Realism. Thomas Mann called it one of 'the six most significant novels ever written' and it directly paved the way for his own Buddenbrooks, already here; a minor character named Buddenbrook even appears in Effi Briest's chapter 28, years before Mann borrowed the name.", aka: ["Effi Briest: A Novel"] },
  { title: "And Quiet Flows the Don", author: "Mikhail Sholokhov", why: "Don Cossack life torn apart across four volumes (1928–1940) by the First World War, the Revolution, and the Civil War that follows — the epic that won Sholokhov the 1965 Nobel Prize in Literature 'for the artistic power and integrity with which... he has given expression to a historic phase in the life of the Russian people.' This list's Soviet-era Russian epic, distinct from the 19th-century Tolstoy/Dostoevsky cluster already here.", aka: ["The Quiet Don", "Tikhy Don", "Tikhii Don"] },
  { title: "The Incoherence of the Philosophers", author: "Al-Ghazali", why: "Written around 1095, a systematic attack on twenty metaphysical claims of the Islamic Aristotelian philosophers — chiefly Avicenna and al-Farabi — using their own logical methods to argue their conclusions never met the demonstrative rigor they claimed. Provoked one of philosophy's great direct rebuttals seventy years later: Averroes' book-length The Incoherence of the Incoherence, arguing point by point that al-Ghazali had misread the philosophers he attacked. Closes this list's Islamic-philosophy gap beside The Muqaddimah (Must Read) and Al-Jabr, already here, which cover historiography and mathematics but not philosophy itself.", aka: ["Tahafut al-Falasifa", "The Incoherence of the Philosophers"] },
  { title: "The Yoga Sutras", author: "Patanjali", why: "196 aphorisms compiled around 400 CE across four padas (chapters), organizing what the text itself names ashtanga — the eight-limbed path from ethical restraint through posture and breath control to absorption — into classical Yoga's founding systematic text. Distinct in register from the Upanishads and the Bhagavad Gita, both Must Read: those are devotional and metaphysical, this is a practice manual, one of Hindu philosophy's six orthodox schools built on a single book.", aka: ["Yoga Sutras of Patanjali", "Patanjali's Yoga Sutras", "Yogasutra"] },
  { title: "The Interpretation of Cultures", author: "Clifford Geertz", why: "A 1973 essay collection built around 'Thick Description,' arguing culture is a web of significance people spin themselves and anthropology's job is to interpret it, not just catalog it — still the standard starting point for what 'culture' means as an analytic term, across anthropology and well beyond it. Closes this list's total absence of anthropology as its own discipline: Tristes Tropiques (Lévi-Strauss) and Malinowski's fieldwork are both here, but neither represents the interpretive turn this book caused. A rigor/reference-point pick rather than a hard-Lindy one — flagged per this list's standing practice for fields the age filter alone underserves.", aka: ["Interpretation of Cultures", "The Interpretation of Cultures: Selected Essays"] },

  // 2026-08-19 (daily curation pass, round 55): five titles closing
  // specialist-field gaps — law, medicine, Pacific/Oceania mythology,
  // authored Central Asian poetry, and game theory. Deep enough into this
  // list now that remaining gaps are field-founding rather than
  // towering-for-general-readers; none rise to Must Read's bar.
  { title: "The Institutes of Justinian", author: "Justinian I", why: "Commissioned by Emperor Justinian I and compiled by a team led by the jurist Tribonian, this four-part codification — Codex, Digest, Institutes, and Novellae — was completed between 529 and 534 CE, distilling a thousand years of Roman legal opinion into a single, teachable system. Rediscovered and taught across medieval Europe from the 11th century onward, it became the direct root of the civil-law tradition that governs most of the world outside the English-speaking common-law sphere today — France's Napoleonic Code and Germany's BGB both trace their lineage straight back to it. Closes this list's remaining gap in law itself: Hammurabi's Code (round 50) is the ancient Near East's founding legal document and Beccaria's On Crimes and Punishments (round 53) reformed criminal law two millennia later, but the actual source of the world's dominant legal tradition was never here.", aka: ["Corpus Juris Civilis", "Institutiones", "Justinian's Code", "Body of Civil Law"] },
  { title: "The Hippocratic Corpus", author: "Hippocrates", why: "A collection of roughly sixty medical treatises gathered under Hippocrates' name — traditionally associated with the Library of Alexandria's 3rd-century-BCE cataloguing — though composed by multiple hands across the 5th and 4th centuries BCE; its most famous single passage, the Hippocratic Oath, is now widely thought not to be Hippocrates' own work but became the profession's ethical touchstone regardless. 'On the Sacred Disease' opens by flatly rejecting epilepsy's supposed divine origin, making this the first sustained argument that disease has natural, observable causes — the founding text of Western clinical medicine as an evidence-based discipline. Distinct from Avicenna's Canon of Medicine, already here, which synthesizes and systematizes centuries later and cites this corpus throughout as its own starting point.", aka: ["Hippocratic Writings", "Corpus Hippocraticum", "The Hippocratic Oath"] },
  { title: "The Kumulipo", author: "Anonymous", why: "A roughly 2,100-line genealogical creation chant tracing the Hawaiian cosmos from primordial darkness through coral polyps, fish, and birds up to the birth of the chiefly line it was composed to honor — likely composed around 1700 CE, transmitted orally for generations until Queen Liliʻuokalani, writing after the 1893 overthrow of the Hawaiian Kingdom, translated it into English and published it in 1897 specifically so it would survive. The single most important text in Hawaiian oral literature, and Pacific/Oceania's total absence from this list's world-cosmogony cluster, closed — Popol Vuh (round 41), Kebra Nagast, and the Egyptian Book of the Dead (both round 51) cover the Americas, the Horn of Africa, and ancient Egypt's founding cosmologies, but no Pacific tradition had ever been represented.", aka: ["Kumulipo", "He Kumulipo", "A Hawaiian Creation Chant"] },
  { title: "Khamsa", author: "Alisher Navoi", why: "Five narrative poems — including Farhad and Shirin and a Layli and Majnun retelling — composed in Chagatai Turkic between 1483 and 1485 by the poet-statesman who set out to prove a Turkic language could carry the same literary weight as Persian, the region's prestige language at the time; Navoi is still called the father of Uzbek and, more broadly, Central Asian Turkic literature, and UNESCO marked his 550th birth-year with an international commemorative year in 1991. Closes a Central Asian gap distinct from this list's existing entries from the region: the Epic of Manas (round 51) is Kyrgyz oral performance and the Book of Dede Korkut (round 49) is an Oghuz oral cycle fixed centuries after composition, while Navoi is deliberately authored, written-down literary poetry — the same register as Ferdowsi's Shahnameh, already here.", aka: ["Khamsa of Navoi", "The Five Poems", "Hamsa"] },
  { title: "Theory of Games and Economic Behavior", author: "John von Neumann and Oskar Morgenstern", why: "Published in 1944, this six-hundred-page collaboration between a mathematician and an economist founded game theory as a mathematical discipline — the minimax theorem and expected-utility axioms it formalizes are what John Nash's own equilibrium concept would extend seven years later. Still the reference point every subsequent result in strategic decision theory, from Cold War deterrence modeling to modern auction design, has had to build on rather than around. Closes a gap sitting at the exact intersection this list had never filled from either side — its mathematics cluster (Euclid's geometry, Al-Khwarizmi's algebra, Fibonacci's numerals, Shannon's information theory) and its economics bench (Smith, Ricardo, Marx, Keynes, Hayek, Friedman, Schumpeter) both stop just short of it.", aka: ["Theory of Games and Economic Behaviour"] },

  // 2026-08-20 (daily curation pass, round 56): five titles closing two
  // gaps — national epic poetry's two largest remaining absences, and a
  // trio of the empirical sciences' own founding texts. Grepped a fresh
  // candidate pool first — "Roland", "Cid", "Vesalius", "Lavoisier",
  // "Mendel" — across both lists; all confirmed genuine zero-hits.
  // Fiction: this list has built out national epic poetry extensively
  // across three years of rounds (Gilgamesh, Beowulf, the Shahnameh, the
  // Ramayana and Mahabharata, the Kalevala, Njal's Saga and the Poetic
  // Edda, the Book of Dede Korkut, the Epic of Manas, the Knight in the
  // Panther's Skin, Sundiata, the Mabinogion, the Lusiads) but had never
  // closed its two largest remaining holes: France and Spain. The Song of
  // Roland (Anonymous, traditionally credited to a scribe named Turold,
  // composed c. 1040–1115) is the oldest surviving major work of French
  // literature and the founding chanson de geste — Charlemagne's rearguard
  // annihilated at Roncevaux, Roland refusing to sound his horn for help
  // until it's too late out of pure stubborn pride. The Cantar de Mio Cid
  // (Anonymous, composed c. 1140–1207) is the oldest preserved Castilian
  // epic, following the historical knight Rodrigo Díaz de Vivar through
  // exile and reconquest — Spain's national epic the same way the Lusiads,
  // already here, are Portugal's. Non-fiction: three founding texts of the
  // empirical sciences, placed as a deliberate trio the same way Euclid/
  // Newton and Vesalius/Lavoisier's own near-contemporaries were paired
  // earlier on this list — each is the moment its discipline broke from
  // inherited authority and started testing the world directly. On the
  // Fabric of the Human Body (Andreas Vesalius, 1543) is the founding text
  // of modern anatomy: the first major treatise based on Vesalius's own
  // human dissections rather than Galen's centuries-old animal-derived
  // anatomy, correcting over two hundred of Galen's errors and setting
  // medicine on the empirical course that led to Harvey's discovery of
  // blood circulation eighty-five years later — distinct from the
  // Hippocratic Corpus (round 55, ancient clinical observation) and
  // Avicenna's Canon of Medicine, already here (medieval synthesis),
  // neither of which involved systematic human dissection. Elements of
  // Chemistry (Antoine Lavoisier, 1789) is chemistry's first modern
  // textbook, built on Lavoisier's own experiments establishing the
  // conservation of mass and a reformed chemical nomenclature still
  // recognizably in use today — distinct from Boyle's The Sceptical
  // Chymist, already here (a 1661 critique of alchemical theory, not yet a
  // positive systematic discipline). Experiments on Plant Hybridization
  // (Gregor Mendel, delivered as two 1865 lectures, published 1866) is
  // genetics' founding text: eight years and 29,000 pea plants distilled
  // into the paired discrete units of inheritance now called genes,
  // ignored for thirty-five years until its rediscovery around 1900 — the
  // missing mechanism Darwin's On the Origin of Species (Must Read) needed
  // and never had. All five facts (Roland's c. 1040–1115 composition
  // window and Oxford manuscript dating, the Cid's c. 1140–1207 composition
  // and Per Abbat's 1207 copy, Vesalius's 1543 publication and correction
  // of two hundred-plus Galenic errors, Lavoisier's 1789 Traité and
  // conservation-of-mass formulation, Mendel's 1865 lectures/1866
  // publication and 29,000-plant pea study) independently verified via
  // WebSearch rather than trusted from recall. All five clear the Lindy/
  // A-tier bar with room to spare; none rise to Must Read's "unmissable"
  // bar — the three science texts sit at Classic on the same "importance
  // outweighs sit-down-and-read-it" tier as Euclid, Newton, and Kepler
  // already here, not a step above them.
  { title: "The Song of Roland", author: "Anonymous", why: "Charlemagne's rearguard is annihilated at Roncevaux while Roland, too proud to sound his horn for help until it's too late, holds the pass to the death — composed c. 1040–1115, the oldest surviving major work of French literature and the founding chanson de geste. France's national epic, closing this list's last major gap in the epic-poetry cluster built up alongside the Lusiads, the Shahnameh, and the Nibelungenlied's Iberian and Persian counterparts.", aka: ["Chanson de Roland", "La Chanson de Roland"] },
  { title: "Cantar de Mio Cid", author: "Anonymous", why: "The historical knight Rodrigo Díaz de Vivar is exiled by his king, wins back honor and territory by the sword, and marries his daughters into royalty — composed c. 1140–1207, the oldest preserved Castilian epic poem and the founding text of Spanish literature. Spain's national epic, the same role the Lusiads, already here, play for Portugal.", aka: ["El Cid", "Cantar de mio Cid", "The Poem of the Cid", "Song of the Cid"] },
  { title: "On the Fabric of the Human Body", author: "Andreas Vesalius", why: "Published in 1543 and built on Vesalius's own human dissections rather than Galen's centuries-old animal-derived anatomy, correcting over two hundred of Galen's errors along the way — the founding text of modern anatomy, and the empirical course that led directly to Harvey's discovery of blood circulation eighty-five years later. Distinct from the Hippocratic Corpus (round 55) and Avicenna's Canon of Medicine, already here, neither of which involved systematic human dissection.", aka: ["De Humani Corporis Fabrica", "De humani corporis fabrica libri septem"] },
  { title: "Elements of Chemistry", author: "Antoine Lavoisier", why: "Chemistry's first modern textbook, published in 1789 and built on Lavoisier's own experiments establishing the conservation of mass and a reformed chemical nomenclature still recognizably in use today. Distinct from Boyle's The Sceptical Chymist, already here — a 1661 critique of alchemical theory, not yet the positive systematic discipline Lavoisier founded.", aka: ["Traité élémentaire de chimie", "Elementary Treatise on Chemistry"] },
  { title: "Experiments on Plant Hybridization", author: "Gregor Mendel", why: "Eight years and 29,000 pea plants distilled into the paired discrete units of inheritance now called genes — delivered as two lectures in 1865, published in 1866, then ignored for thirty-five years until its rediscovery around 1900. Genetics' founding text, and the missing mechanism Darwin's On the Origin of Species (Must Read) needed and never had.", aka: ["Experiments in Plant Hybridization", "Versuche über Pflanzen-Hybriden", "Experiments on Plant Hybridisation"] },

  // 2026-08-21 (daily curation pass, round 57): five titles closing five
  // distinct gaps, the largest of which was explicitly flagged and left
  // open back in round 41 (2026-08-08) — re-grepped "New Testament" this
  // round to confirm it was still a genuine zero-hit (mentioned only once,
  // in passing, inside the Hebrew Bible entry's own prose) before closing
  // it. The New Testament closes the same category of gap the Hebrew
  // Bible (round 47) did: the Quran, Guru Granth Sahib, Bhagavad Gita, and
  // Dhammapada already sit here as scripture read for literary and
  // historical weight, and Christianity's own founding text — the most
  // reproduced and translated book in history — was the obvious remaining
  // absence. The City of God gives Augustine, already here via
  // Confessions, a second independently merited work, the same precedent
  // this list already sets for Dostoevsky/Woolf/Camus/Morrison/McCarthy
  // and others. Utopia is the idealist mirror this list was missing beside
  // Machiavelli's The Prince (same decade, opposite premise) and the
  // direct root of Brave New World and We, both already here. Anabasis
  // closes a pure genre gap next to Thucydides and Herodotus, already
  // here: both wrote history from the outside, Xenophon wrote the only
  // first-person military memoir on this list, from inside the retreating
  // column itself. Tractatus Logico-Philosophicus gives Wittgenstein a
  // second, independently merited entry beside Philosophical
  // Investigations, already here — his own later work spent arguing
  // against the Tractatus's early system, not a restatement of it. All
  // five facts (the New Testament's first-century composition window and
  // 367 CE Athanasian canon list, Augustine's 413-426 CE composition
  // window and its direct response to Rome's 410 CE sack, More's 1516
  // Latin first edition and the word "utopia" itself as his own coinage,
  // Xenophon's composition of Anabasis c. 370 BCE roughly three decades
  // after the march it describes, Wittgenstein's 1921 German first
  // edition and 1922 English/Latin-titled edition as the only philosophy
  // book he published in his own lifetime) independently verified via
  // WebSearch rather than trusted from recall. All five clear the Lindy/
  // A-tier bar with room to spare; none rise to Must Read's "unmissable"
  // bar — no new promotion flag this round.
  { title: "The New Testament", author: "Anonymous", why: "Composed across the first and early second centuries CE — the four Gospels, Paul's letters, and Revelation among its 27 books — and first listed in its now-standard form in Athanasius's Easter letter of 367 CE, later ratified by the Councils of Hippo (393) and Carthage (397/419). Closes the same gap the Hebrew Bible (round 47) did: the Quran, Guru Granth Sahib, Bhagavad Gita, and Dhammapada already sit here as scripture read for literary and historical weight, and Christianity's own founding text — the single most reproduced and translated book in history — was the obvious remaining absence.", aka: ["New Testament", "The Christian Scriptures", "The Greek New Testament"] },
  { title: "The City of God", author: "Saint Augustine", why: "Twenty-two books written between 413 and 426 CE as a direct response to the Visigoths' sack of Rome in 410, when pagan Romans blamed the catastrophe on Christianity's abandonment of the old gods — Augustine's answer became the first great work of Christian philosophy of history, dividing all of human society into the City of God and the City of Man. Gives Augustine, already here via Confessions, a second independently merited entry, the same precedent this list sets for its other multi-entry authors.", aka: ["De Civitate Dei", "The City of God Against the Pagans", "De civitate Dei contra paganos"] },
  { title: "Utopia", author: "Thomas More", why: "Published in Latin in 1516, More's account of an imaginary island society coined its own title word — a Greek pun meaning both 'no place' and 'good place' — and founded a literary genre still active five centuries later, running straight through to Brave New World and We, both already here. Closes a real gap beside The Prince, already here and written the same decade: Machiavelli's realism and More's idealism are the twin foundations of modern political thought, and neither reads complete without the other.", aka: ["Libellus vere aureus", "De optimo rei publicae statu deque nova insula Utopia"] },
  { title: "Anabasis", author: "Xenophon", why: "A first-person account, composed around 370 BCE, of 10,000 Greek mercenaries stranded deep in Persian territory after the death of the prince who hired them, and their fighting march of a thousand miles back to the Black Sea — the oldest surviving work of military memoir, studied by Alexander the Great and cited by the Founding Fathers. Closes a genre gap beside Thucydides and Herodotus, already here: both wrote history from the outside, Xenophon lived the retreat himself and wrote it from inside the column.", aka: ["The Anabasis", "The March Up Country", "The March of the Ten Thousand", "The Persian Expedition"] },
  { title: "Tractatus Logico-Philosophicus", author: "Ludwig Wittgenstein", why: "Written largely in the trenches of the First World War and published in 1921, the only philosophy book Wittgenstein published in his own lifetime — 525 numbered propositions arguing that language pictures reality, closing with the line that whatever can't be said clearly should be passed over in silence. Distinct from Philosophical Investigations, already here: the Tractatus is the early, austere system Wittgenstein spent his later career dismantling, twentieth-century analytic philosophy's other bookend rather than a repeat of it.", aka: ["Logisch-Philosophische Abhandlung", "Logical-Philosophical Treatise"] },

  // 2026-08-22 (daily curation pass, round 58): five titles closing five
  // distinct gaps found by re-scanning the full list against major
  // literary traditions already represented here. The Pillow Book gives
  // Heian Japan a second foundational text alongside The Tale of Genji,
  // already here — Genji is fiction, this is the founding text of the
  // zuihitsu ("following the brush") essay/list genre, written by a rival
  // lady-in-waiting at the same imperial court in the same decade.
  // Theogony closes a genre gap next to Homer's Iliad and Odyssey (Must
  // Read): Homer wrote heroic epic, Hesiod wrote the only surviving
  // systematic account of how the Greek gods and cosmos themselves came to
  // be — a different tradition entirely, and the standard version of
  // Greek creation myth for the whole of antiquity. The Sorrows of Young
  // Werther gives Goethe, already here via Faust, a second independently
  // merited entry — the same multi-entry-author precedent as Augustine,
  // Wittgenstein, and others above — and closes a real gap as the founding
  // novel of literary Romanticism, distinct from Faust's verse drama.
  // Panchatantra closes a gap beside the Ramayana and Mahabharata, already
  // here: those are epic narrative, this is India's ancient fable
  // tradition, the direct ancestor (via Arabic translation as Kalila wa
  // Dimna) of Aesop's Fables' influence on world literature. Satyricon
  // closes a fiction gap in the Roman-literature cluster (Aeneid,
  // Metamorphoses, Annals, On Duties, Meditations, Confessions, City of
  // God, On the Nature of Things, Consolation of Philosophy are all here)
  // — the only surviving work of Roman prose fiction, and the acknowledged
  // ancestor of the picaresque novel form this list already tracks through
  // Lazarillo de Tormes. All five facts (The Pillow Book's completion
  // c. 1002 CE as the founding zuihitsu text; Theogony's composition
  // c. 730-700 BCE as the standard Greek cosmogony; Werther's five-and-a-
  // half-week composition and 1774 publication that made Goethe an
  // international celebrity at 24 and coined the "Werther effect"; the
  // Panchatantra's Sanskrit composition, its 570 CE Pahlavi and 750 CE
  // Arabic (Kalila wa Dimna) translations; Satyricon's composition
  // c. 63-65 CE under Nero and its status as the first Roman prose
  // fiction) independently verified via WebSearch rather than trusted from
  // recall. All five clear the Lindy/A-tier bar with room to spare; none
  // rise to Must Read's "unmissable" bar — no new promotion flag this
  // round.
  { title: "The Pillow Book", author: "Sei Shōnagon", why: "185 entries of court gossip, ranked lists ('Things that make the heart beat faster'), and sharp observation, completed around 1002 CE by a lady-in-waiting at the same Heian court Murasaki Shikibu was writing The Tale of Genji (Must Read) in — and the founding text of zuihitsu, the 'follow the brush' essay-and-list genre Japanese writers still work in a thousand years later.", aka: ["Makura no Sōshi", "Makura no Soshi"] },
  { title: "Theogony", author: "Hesiod", why: "Composed around 730-700 BCE, the oldest surviving systematic account of how the Greek gods and the universe itself came into being — Chaos, then the Titans, then Zeus's ordered reign — and the version of Greek creation myth antiquity itself treated as standard. Closes a genre gap beside Homer's Iliad and Odyssey, both already Must Read: Homer wrote heroic epic, Hesiod wrote cosmogony, and Greek literature rests on both." },
  { title: "The Sorrows of Young Werther", author: "Johann Wolfgang von Goethe", why: "Written in five and a half feverish weeks and published in 1774, an epistolary novel of unrequited love and suicide that made the 24-year-old Goethe an international celebrity overnight, ignited the Sturm und Drang movement, and set off a real wave of copycat suicides across Europe — the 'Werther effect' still names the phenomenon in psychiatry today. Gives Goethe, already here via Faust, a second independently merited entry: this is the novel that founded literary Romanticism, not a repeat of the verse drama that followed it.", aka: ["Die Leiden des jungen Werthers"] },
  { title: "Panchatantra", author: "Vishnu Sharma", why: "An ancient Sanskrit collection of animal fables framed as a Brahmin tutor's lessons for three unteachable princes, reaching its final form by the Gupta period — translated into Persian in 570 CE and from there into Arabic as Kalila wa Dimna in 750 CE, becoming one of the most widely translated non-religious books in history and a direct influence on La Fontaine's Fables. Closes a gap beside the Ramayana and Mahabharata, already here: those are epic narrative, this is the fable tradition beside it.", aka: ["Panchatantram", "The Fables of Bidpai", "Kalila wa Dimna"] },
  { title: "Satyricon", author: "Petronius", why: "A sprawling, filthy, brilliant satire of nouveau-riche excess in Nero's Rome, written around 63-65 CE and surviving only in fragments — the sole work of Roman prose fiction to come down to us, and the acknowledged ancestor of the picaresque novel this list already tracks through Lazarillo de Tormes, already here, sixteen centuries later.", aka: ["The Satyricon", "Satyrica"] },

  // 2026-08-22 (daily curation pass, round 59): five titles closing five
  // more gaps found by re-scanning against major traditions and authors
  // already represented here. Othello closes a startling hole in the
  // Shakespeare coverage: Hamlet and King Lear are Must Read, Macbeth is
  // here, but the fourth of the four great tragedies was missing entirely
  // — a jealousy engineered from nothing by literature's most efficient
  // villain, and still the most-staged of the four on modern stages.
  // Gargantua and Pantagruel closes the French Renaissance's absence
  // beside Boccaccio's Decameron and Cervantes' Don Quixote, both already
  // here — comic prose fiction's other founding giant, source of the
  // word "Rabelaisian" itself. An Essay Concerning Human Understanding
  // gives Locke, already here via Two Treatises of Government, a second
  // independently merited entry: that book is his political theory, this
  // is the epistemology underneath it, and the direct target Hume's own
  // An Enquiry Concerning Human Understanding, already here, was written
  // to update. Jerusalem Delivered closes the Italian Renaissance epic
  // gap beside Ariosto's Orlando Furioso, already here: Ariosto wrote
  // chivalric romance for its own sake, Tasso answered with epic
  // seriousness and a real historical subject, becoming opera's
  // single most-adapted literary source in the process. Civilization and
  // Its Discontents gives Freud, already here via The Interpretation of
  // Dreams, a second independently merited entry — that book is clinical
  // theory of the individual mind, this is Freud turned outward onto
  // culture and history. All five facts (Othello's 1603-04 composition
  // and 1 November 1604 premiere for King James I at Whitehall; Pantagruel
  // (1532) and Gargantua's (1534) publication under the pen name
  // "Alcofribas Nasier"; Locke's Essay completed during his Dutch exile
  // and published in late 1689, dated 1690 on its title page; Tasso's
  // decade of work completed 1575 and first authorized 1581 Ferrara
  // edition after a pirated version forced his hand; Freud's Civilization
  // and Its Discontents written in 1929 and published in German in 1930
  // as Das Unbehagen in der Kultur) independently verified via WebSearch
  // rather than trusted from recall. All five clear the Lindy/A-tier bar
  // with room to spare; none rise to Must Read's "unmissable" bar — no
  // new promotion flag this round.
  { title: "Othello", author: "William Shakespeare", why: "Written 1603-04 and first performed on Hallowmas night, 1 November 1604, for King James I in the banqueting hall at Whitehall — a jealousy engineered from nothing by literature's most efficient villain, and the missing fourth of Shakespeare's four great tragedies: Hamlet and King Lear are already Must Read, Macbeth is already here, and Othello was, oddly, absent from this list until now.", aka: ["The Tragedy of Othello, the Moor of Venice"] },
  { title: "Gargantua and Pantagruel", author: "François Rabelais", why: "Published under the pen name 'Alcofribas Nasier' — an anagram of the author's own name, adopted to dodge censors who banned the books anyway — Pantagruel appeared in 1532 and Gargantua in 1534, the first two installments of a five-book comic epic that gave the language the word 'Rabelaisian.' Comic prose fiction's other founding giant beside Boccaccio's Decameron and Cervantes' Don Quixote, both already here.", aka: ["Gargantua et Pantagruel", "The Life of Gargantua and of Pantagruel"] },
  { title: "An Essay Concerning Human Understanding", author: "John Locke", why: "Completed during Locke's years of political exile in Holland and published in London in late 1689 (dated 1690 on its title page), arguing the mind begins as a blank slate filled only by experience, against the era's dominant claim of innate ideas. Gives Locke, already here via Two Treatises of Government, a second independently merited entry: that book is his political theory, this is the epistemology underneath it, and the direct target Hume's own An Enquiry Concerning Human Understanding, already here, was written to update." },
  { title: "Jerusalem Delivered", author: "Torquato Tasso", why: "A decade in the writing, completed in 1575 and first authorized in a 1581 Ferrara edition after a pirated version forced Tasso's hand — an epic of the First Crusade in 1,917 stanzas of ottava rima that became opera's single most-adapted literary source, with Monteverdi, Handel, and Rossini all setting scenes from it. Closes the Italian Renaissance epic gap beside Ariosto's Orlando Furioso, already here: Ariosto wrote chivalric romance for its own sake, Tasso answered him with epic seriousness and a real historical subject.", aka: ["Gerusalemme Liberata"] },
  { title: "Civilization and Its Discontents", author: "Sigmund Freud", why: "Written in 1929 as Freud watched Europe's postwar order fraying, and published in German in 1930 as Das Unbehagen in der Kultur — one of his last books and among his most-read, arguing that civilization survives only by forcing individuals to renounce aggression and desire, and that the resulting guilt is the price of society itself. Gives Freud, already here via The Interpretation of Dreams, a second independently merited entry: that book is clinical theory of the individual mind, this is Freud turned outward onto culture and history.", aka: ["Das Unbehagen in der Kultur"] },

  // 2026-08-23 (daily curation pass, round 60): five titles closing five
  // more gaps found by re-scanning against major traditions already
  // represented here. Le Morte d'Arthur closes a real hole in the medieval
  // romance cluster: The Song of Roland and the Nibelungenlied (added this
  // same round) cover the French and German epic traditions, but English
  // Arthurian legend — the single most adapted body of story in the
  // language, feeding everything from Tennyson to White to modern film —
  // had no source text at all. The Nibelungenlied itself closes the German
  // epic gap beside The Song of Roland, already here: the "German Iliad,"
  // the direct source for Wagner's Ring Cycle, and the founding text of
  // written heroic poetry in German. Uncle Tom's Cabin closes a gap in the
  // American abolitionist/social-reform cluster beside Narrative of the
  // Life of Frederick Douglass, already here — the best-selling American
  // novel of the 19th century and the book Lincoln reportedly credited
  // with starting the Civil War when he met its author at the White House.
  // So Long a Letter gives African literature a second, distinct entry
  // beside Things Fall Apart and Petals of Blood, already here — the first
  // major work of Francophone African women's writing, and a foundational
  // text of African feminism specifically, a gap those two didn't close.
  // Hedda Gabler gives Ibsen, already here via A Doll's House, a second
  // independently merited entry: that play indicts a marriage from the
  // outside, this one is a portrait of suffocating ambition from within
  // one of drama's great, ambiguous title roles. All five facts (Malory
  // completing the text in Newgate Prison between March 1469 and March
  // 1470, printed by Caxton in 1485 as the last major English work before
  // print and the only source for it since no manuscript survives; the
  // Nibelungenlied's composition c. 1200 in Middle High German, likely
  // near Passau; Uncle Tom's Cabin serialized in The National Era June
  // 1851-April 1852 and published as a book 20 March 1852, with Lincoln's
  // "little woman who wrote the book that started this great war" line
  // from their 1862 White House meeting; So Long a Letter's 1979 French
  // publication as Une si longue lettre and its 1980 Noma Award for
  // Publishing in Africa, the award's first year; Hedda Gabler published
  // 16 December 1890 and premiered 31 January 1891 at Munich's Königliches
  // Residenz-Theater) independently verified via WebSearch rather than
  // trusted from recall. All five clear the Lindy/A-tier bar with room to
  // spare; none rise to Must Read's "unmissable" bar — no new promotion
  // flag this round.
  { title: "Le Morte d'Arthur", author: "Thomas Malory", why: "Completed in Newgate Prison between March 1469 and March 1470, during the last years of Malory's life, and first printed by William Caxton in 1485 — the last major English work written before print, and since no manuscript survives, the only text we have of it. Closes a real hole beside The Song of Roland and the Nibelungenlied, both here this round: English Arthurian legend, the single most adapted body of story in the language, had no source text on this list at all.", aka: ["Le Morte Darthur", "The Death of Arthur"] },
  { title: "The Nibelungenlied", author: "Anonymous", why: "Composed around 1200 CE in Middle High German, likely near Passau — 9,516 lines telling of the dragon-slayer Siegfried's murder and his widow Kriemhild's annihilating revenge, later dubbed the 'German Iliad' and the direct source Wagner drew on for the Ring Cycle. Closes the German epic gap beside The Song of Roland, already here: France's national epic had a German counterpart missing from this list.", aka: ["The Nibelungenlied: The Lay of the Nibelungs", "Das Nibelungenlied"] },
  { title: "Uncle Tom's Cabin", author: "Harriet Beecher Stowe", why: "Serialized in the abolitionist paper The National Era from June 1851 to April 1852, then published as a book on 20 March 1852 — the best-selling American novel of the 19th century, so widely credited with hardening Northern opinion against slavery that Lincoln reportedly greeted Stowe at the White House in 1862 as 'the little woman who wrote the book that started this great war.' Closes a gap in the American abolitionist cluster beside Narrative of the Life of Frederick Douglass, already here: Douglass wrote testimony, Stowe wrote the novel that turned that testimony into a mass political fact." },
  { title: "So Long a Letter", author: "Mariama Bâ", why: "Published in French in 1979 as Une si longue lettre and awarded the first Noma Award for Publishing in Africa in 1980 — an extended letter from a newly widowed Senegalese schoolteacher to her closest friend, reckoning with her husband's second, younger wife and the costs of tradition for women in post-colonial Senegal. Gives African literature a second, distinct entry beside Things Fall Apart and Petals of Blood, already here: both are landmark novels by men, this is the foundational text of Francophone African women's writing specifically.", aka: ["Une si longue lettre"] },
  { title: "Hedda Gabler", author: "Henrik Ibsen", why: "Published 16 December 1890 and premiered 31 January 1891 at Munich's Königliches Residenz-Theater, with Ibsen watching from backstage — a general's daughter trapped by marriage to a plodding academic, manipulating everyone around her toward catastrophe out of sheer suffocated ambition, in one of drama's great, still-debated title roles. Gives Ibsen, already here via A Doll's House, a second independently merited entry: that play indicts a marriage from outside its heroine, this one is written entirely from inside one." },

  // 2026-08-23 (daily curation pass, round 61 — same-day second pass,
  // reconciled against a concurrent round 60 already in this file): five
  // more titles closing five distinct gaps. Siddhartha gives Hermann
  // Hesse, already here via Steppenwolf, a second independently merited
  // entry: that novel is the existential crisis of modern man, this one
  // is a spiritual-quest bildungsroman set in the time of the Buddha —
  // different genre, different lineage, and one of the most-translated
  // German novels of the 20th century in its own right. The Hunchback of
  // Notre-Dame gives Victor Hugo, already here via Les Misérables, a
  // second independently merited entry: that novel is his social-justice
  // epic, this one is the Gothic-revival historical novel that so
  // stirred public feeling over the cathedral's neglect that it is
  // directly credited with triggering France's 1842 restoration project.
  // Bartleby, the Scrivener closes a gap beside Moby-Dick, already here:
  // gives Melville a second, entirely different-register entry — the
  // short story ("I would prefer not to") that became one of the most
  // cited texts in later philosophy (Deleuze, Agamben, Žižek all wrote on
  // it), rather than a repeat of the whaling epic. Utilitarianism closes
  // a structural gap in the ethics cluster: this list had virtue ethics
  // (Nicomachean Ethics) and existentialist ethics (Fear and Trembling)
  // but no primary consequentialist text at all — Mill's book is the
  // Lindy-tested reference point for that entire tradition. The
  // Conference of the Birds closes the Persian Sufi poetry gap beside
  // Rumi's Masnavi and The Divan of Hafez, both already here: next to the
  // Masnavi it is considered the single most important text in that
  // tradition, an allegory of thirty birds searching for a king that
  // becomes a search for themselves. All five facts (Hesse finishing
  // Siddhartha in summer 1922 after a 20-month hiatus, announced in an
  // August 19, 1922 letter, published by S. Fischer Verlag; Hugo's 1831
  // Notre-Dame de Paris and the Minister of Justice and Worship's 1842
  // decision to fund the cathedral's major restoration; "Bartleby"
  // serialized anonymously in Putnam's Monthly Magazine in November and
  // December 1853 before its 1856 collection in The Piazza Tales; Mill's
  // Utilitarianism first appearing as three Fraser's Magazine articles
  // October-December 1861 and collected as a book in 1863; Attar's
  // Conference of the Birds composed c. 1177 CE and running over 5,000
  // lines) independently verified via WebSearch rather than trusted from
  // recall. All five clear the Lindy/A-tier bar with room to spare; none
  // rise to Must Read's "unmissable" bar — no new promotion flag this
  // round.
  { title: "Siddhartha", author: "Hermann Hesse", why: "Begun in late 1919, set aside for more than 20 months, and finished in summer 1922 — Hesse announced its completion in a letter dated August 19, 1922, and S. Fischer Verlag published it in German that autumn as Siddhartha: Eine Indische Dichtung. A spiritual-quest bildungsroman set in the time of the Buddha, inspired by Hesse's prewar travels to Sri Lanka and Indonesia, and one of the most-translated German novels of the 20th century. Gives Hesse, already here via Steppenwolf, a second independently merited entry: that novel is the existential crisis of modern man, this one is a journey toward enlightenment centuries earlier." },
  { title: "The Hunchback of Notre-Dame", author: "Victor Hugo", why: "Published in 1831, the novel's portrait of the cathedral as the soul of France stirred such public feeling over its dilapidated state that the Minister of Justice and Worship approved a major restoration project in 1842 — Hugo, who had done more than anyone to make Notre-Dame the mirror of the nation, later called it 'superiorly restored.' Gives Hugo, already here via Les Misérables, a second independently merited entry: that novel is his social-justice epic, this one is the Gothic-revival historical novel that arguably saved an actual building.", aka: ["Notre-Dame de Paris"] },
  { title: "Bartleby, the Scrivener", author: "Herman Melville", why: "Published anonymously in Putnam's Monthly Magazine, serialized across the November and December 1853 issues, then collected in Melville's 1856 volume The Piazza Tales — a Wall Street copyist's quiet refusal ('I would prefer not to') that became one of the most-cited texts in later philosophy, read by Deleuze, Agamben, and Žižek among others. Gives Melville, already here via Moby-Dick, a second entry in an entirely different register: a whaling epic beside a claustrophobic office story.", aka: ["Bartleby the Scrivener", "Bartleby, the Scrivener: A Story of Wall-Street"] },
  { title: "Utilitarianism", author: "John Stuart Mill", why: "First serialized as three articles in Fraser's Magazine between October and December 1861, then collected and revised as a single book in 1863 — the classic exposition and defense of the utilitarian position, judging actions by their consequences for aggregate happiness. Closes a structural gap in this list's ethics cluster: virtue ethics (Nicomachean Ethics) and existentialist ethics (Fear and Trembling) were both represented, but consequentialism, one of the three major Western ethical frameworks, had no primary text at all." },
  { title: "The Conference of the Birds", author: "Farid ud-Din Attar", why: "Composed around 1177 CE in over 5,000 lines of Persian verse — an allegory in which thirty birds journey to find their king, the mythical Simorgh, only to discover the search was for themselves all along ('si morgh' means 'thirty birds' in Persian, the poem's own pun on its ending). Closes the Persian Sufi poetry gap beside Rumi's Masnavi and The Divan of Hafez, both already here: next to the Masnavi, it is considered the single most important text in that tradition.", aka: ["Mantiq al-Tayr", "Mantiq ut-Tayr", "The Speech of the Birds"] },

  // 2026-08-24 (daily curation pass, round 62): five titles closing two
  // distinct gaps. Lyrical Ballads and Don Juan together close the single
  // largest hole re-scanning this list turned up: English Romantic poetry
  // had zero representation — Blake sits here alone, and nothing by
  // Wordsworth, Coleridge, Byron, or Shelley appears on either list, despite
  // the movement being as foundational to English literature as anything
  // already present. Lyrical Ballads is the movement's own founding
  // document — the 1798 volume, and especially its 1800 Preface, is where
  // Wordsworth explicitly stakes out what Romantic poetry is for. Don Juan
  // gives the same movement a second, deliberately different register:
  // Byron's mock-epic satire against Wordsworth's plain-speech lyricism,
  // the two poles of what "Romantic" meant in practice. QED and What Is
  // Life? close a modern-science gap this list had left entirely to 19th-
  // and early-20th-century figures (Darwin, Einstein, Copernicus, Galileo,
  // Kepler, Newton) with no mid-to-late-20th-century physicist's own prose
  // anywhere on it. Schrödinger's book is the more consequential of the
  // two by direct causal effect — Watson and Crick both named it as a
  // spur toward DNA — and pairs naturally with James D. Watson's The
  // Double Helix, already here: Schrödinger asked the question a physicist
  // shouldn't have been able to answer, Watson's book is the answer.
  // Feynman's is the clearer specimen of the genre itself: a working
  // physicist explaining real, hard quantum theory to a lay audience
  // without faking the difficulty away, the standard the entire popular-
  // science shelf is measured against. The Twelve Caesars closes a gap
  // in the classical-history cluster beside Herodotus, Thucydides,
  // Xenophon, Tacitus, and Plutarch, all already here: the founding text
  // of political biography as gossip and character study rather than
  // military or constitutional history, and the direct source for
  // Robert Graves' I, Claudius. All five facts (Lyrical Ballads published
  // anonymously on 4 October 1798 by Bristol bookseller Joseph Cottle,
  // 500 copies, 23 poems, 19 by Wordsworth and 4 by Coleridge; Don Juan's
  // first two cantos published 15 July 1819 with neither Byron's nor
  // publisher John Murray's name on the title page, the full 16 cantos
  // appearing in installments through 26 March 1824, an unfinished 17th
  // canto left at Byron's death that April; Feynman's four Alix G.
  // Mautner Memorial Lectures delivered at UCLA in 1983, published as QED
  // in 1985; Schrödinger's three "What is Life?" lectures delivered
  // February 1943 at the Dublin Institute for Advanced Studies, Trinity
  // College Dublin, published as a book by Cambridge University Press in
  // 1944; Suetonius writing De Vita Caesarum around 121 CE while serving
  // as Hadrian's personal secretary, dedicated to the Praetorian prefect
  // Gaius Septicius Clarus) independently verified via WebSearch rather
  // than trusted from recall. All five clear the Lindy/A-tier bar with
  // room to spare; none rise to Must Read's "unmissable" bar — no new
  // promotion flag this round.
  { title: "Lyrical Ballads", author: "William Wordsworth and Samuel Taylor Coleridge", why: "Published anonymously on 4 October 1798 by Bristol bookseller Joseph Cottle in a run of 500 copies — 23 poems, 19 by Wordsworth and 4 by Coleridge (including 'The Rime of the Ancient Mariner'), generally credited as the volume that launched English Romanticism. Wordsworth's Preface to the expanded 1800 edition, arguing poetry should use 'the real language of men' rather than inherited poetic diction, became the movement's founding manifesto. Closes a real hole: English Romantic poetry had zero representation on this list before now.", aka: ["Lyrical Ballads, with a Few Other Poems"] },
  { title: "Don Juan", author: "Lord Byron", why: "Begun in 1818 and left unfinished at Byron's death in April 1824, the poem appeared in installments — cantos I and II on 15 July 1819 with neither Byron's nor publisher John Murray's name on the title page, the last completed cantos (XV and XVI) on 26 March 1824 through a different publisher after Murray balked at their content. A mock-epic satire recasting the legendary seducer as a passive figure buffeted by the world around him, and the vehicle for some of Byron's sharpest social and political comedy. Gives English Romanticism a second entry beside Lyrical Ballads, added this same round: Wordsworth's plain-speech sincerity answered by Byron's ironic, worldly wit — the two poles the movement actually spanned." },
  { title: "QED: The Strange Theory of Light and Matter", author: "Richard Feynman", why: "An edited transcript of four public lectures Feynman delivered at UCLA in 1983 as the inaugural Alix G. Mautner Memorial Lecture series — named for a friend of 22 years who had a career in literature and had long asked him to explain quantum physics to her without equations — published as a book in 1985. Walks a general audience through quantum electrodynamics using nothing but arrows and probabilities, without softening the theory's genuine strangeness. The clearest working example on this list of a serious physicist explaining real, hard science to lay readers rather than diluting it." },
  { title: "What Is Life?", author: "Erwin Schrödinger", why: "Delivered as three public lectures in February 1943 at the Dublin Institute for Advanced Studies, Trinity College Dublin, and published as a book by Cambridge University Press in 1944 — a physicist asking, from first principles, how heredity could be governed by a stable molecular structure small enough to fit inside a cell, and proposing the idea of an 'aperiodic crystal' carrying genetic information years before DNA's structure was known. Both James Watson and Francis Crick later credited it as a direct spur toward their own work. Pairs with The Double Helix, already here via James D. Watson: Schrödinger asked the question a physicist wasn't supposed to be able to answer, Watson's book is the answer.", aka: ["What is Life? The Physical Aspect of the Living Cell"] },
  { title: "The Twelve Caesars", author: "Suetonius", why: "Written around 121 CE while its author served as Hadrian's personal secretary, and dedicated to the Praetorian prefect Gaius Septicius Clarus — twelve biographies running from Julius Caesar through Domitian, mixing public record with palace gossip, physical description, and sexual scandal in a way earlier Roman historians had avoided. The founding text of biography as character study rather than chronicle, and the direct primary source Robert Graves drew on for I, Claudius. Closes a gap beside Herodotus, Thucydides, Xenophon, Tacitus, and Plutarch, all already here: none of them write this close to the person behind the office.", aka: ["De Vita Caesarum", "Lives of the Twelve Caesars", "The Lives of the Twelve Caesars"] },

  // 2026-08-24 (canon curation round 63, daily scheduled task): direct
  // follow-up to round 62's finding that English Romantic poetry had zero
  // representation until Lyrical Ballads and Don Juan closed it — but that
  // still left two of the movement's traditional "Big Six" (Blake, already
  // solo on this list; Wordsworth and Coleridge via Lyrical Ballads; Byron
  // via Don Juan) completely absent: John Keats and Percy Bysshe Shelley.
  // Both wrote almost entirely within a few years of each other and died
  // within eighteen months of each other (Keats February 1821, Shelley
  // July 1822), and — found via WebSearch, not assumed — each published his
  // single most significant lifetime volume within seven weeks of the
  // other in 1820: Keats's "Lamia, Isabella, The Eve of St. Agnes, and
  // Other Poems" (printed by Thomas Davison for Taylor and Hessey, the last
  // week of June 1820 — his third and final book, and the one containing
  // nearly every ode he's now read for: Ode to a Nightingale, Ode on a
  // Grecian Urn, Ode to Psyche, To Autumn, Ode on Melancholy, plus Lamia,
  // Isabella, The Eve of St. Agnes, and the Hyperion fragment) and
  // Shelley's "Prometheus Unbound: A Lyrical Drama in Four Acts, With Other
  // Poems" (published by Charles Ollier on 14 August 1820, proofread by
  // John Gisborne while Shelley was abroad in Italy — his four-act lyrical
  // drama recasting the Prometheus myth as a parable of political
  // liberation, bundled with Ode to the West Wind, To a Skylark, and The
  // Cloud). Closes the "Big Six" of English Romantic poetry completely:
  // Blake, Wordsworth, Coleridge, Byron, Keats, and Shelley are all now
  // represented. Both facts independently WebSearch-verified, not trusted
  // from recall. Both clear the Lindy/A-tier bar comfortably; neither is
  // being flagged for Must Read promotion this round — Must Read's existing
  // poetry slate (Sappho, Whitman, Dickinson) already covers the
  // "unmissable single collection" niche and these two sit correctly one
  // tier below it, same call made for Lyrical Ballads and Don Juan last
  // round.
  { title: "Lamia, Isabella, The Eve of St. Agnes, and Other Poems", author: "John Keats", why: "Keats's third and final book, printed for Taylor and Hessey in the last week of June 1820, less than a year before his death from tuberculosis at 25 — and the volume that happens to contain nearly every poem he's now remembered for: Ode to a Nightingale, Ode on a Grecian Urn, Ode to Psyche, To Autumn, Ode on Melancholy, alongside the title narrative poems and the unfinished epic fragment Hyperion. The most sustained run of great odes any English poet produced in a single year.", aka: ["Lamia, Isabella, and the Eve of St Agnes, and Other Poems", "The Complete Poems of John Keats"] },
  { title: "Prometheus Unbound", author: "Percy Bysshe Shelley", why: "Published 14 August 1820 by Charles Ollier as 'Prometheus Unbound: A Lyrical Drama in Four Acts, With Other Poems' — Shelley was abroad in Italy at the time, so his friend John Gisborne proofread it on his behalf. A four-act lyrical drama that rewrites the Prometheus myth as political liberation rather than punishment, bundled with Ode to the West Wind and To a Skylark. Closes English Romanticism's 'Big Six' completely alongside Blake, Wordsworth and Coleridge (Lyrical Ballads), Byron (Don Juan), and Keats, added this same round.", aka: ["Prometheus Unbound: A Lyrical Drama in Four Acts, With Other Poems", "Prometheus Unbound: A Lyrical Drama"] },

  // 2026-08-25 (daily curation pass, round 64): three non-fiction titles
  // closing three distinct, previously-identified gaps in the statecraft/
  // history-of-science clusters. Chinese classical philosophy had two of
  // its three canonical schools represented (Confucianism via the Analects
  // and Mencius, Daoism via the Tao Te Ching and Zhuangzi) but nothing from
  // Legalism, the third — Han Feizi closes it. Indian non-fiction was
  // entirely religious/philosophical (Bhagavad Gita, Upanishads, Yoga
  // Sutras) with no political-theory counterpart to The Prince or The Art
  // of War, both already here — the Arthashastra closes it, and is
  // routinely compared to both in secondary literature. History of science
  // had Vesalius's On the Fabric of the Human Body (1543, anatomy's
  // founding text) explicitly flagging its own successor in that entry's
  // own "why" line without that successor actually being on the list —
  // Harvey's De Motu Cordis (1628, physiology's founding text) closes that
  // eighty-five-year gap. All three facts WebSearch-verified, not trusted
  // from recall (Han Fei's 233 BCE death in Qin custody; the Arthashastra's
  // 1905 rediscovery by R. Shamasastry among uncatalogued manuscripts at
  // the Mysore Oriental Library, only published in English in 1915; De
  // Motu Cordis's 1628 Frankfurt publication as a 72-page quantitative
  // refutation of Galenic physiology). All three clear the Lindy bar with
  // room to spare — Han Feizi and the Arthashastra by roughly 2,300 years,
  // De Motu Cordis by nearly 400; none are close calls, and none are being
  // flagged for Must Read promotion.
  { title: "Han Feizi", author: "Han Fei", why: "Compiled by Han Fei in the closing years of the Warring States period — he died in 233 BCE, a prisoner of the state of Qin whose eventual unification of China his ideas helped engineer — this is the definitive text of Legalism, the third of ancient China's three great philosophical schools alongside Confucianism (the Analects, Mencius) and Daoism (the Tao Te Ching, the Zhuangzi), both already on these two lists. Where Confucius argued a ruler governs through virtue and Laozi through inaction, Han Fei argued for governing through codified law, uniform punishment, and the impersonal mechanics of institutional power — the doctrine the Qin dynasty adopted wholesale to end the Warring States. The missing third leg of the classical Chinese philosophical tripod.", aka: ["The Han Feizi", "Han Fei Tzu", "Basic Writings of Han Fei Tzu"] },
  { title: "Arthashastra", author: "Kautilya", why: "Attributed to Kautilya (also known as Chanakya), chief advisor to Chandragupta Maurya, founder of the Maurya Empire around 321 BCE — a comprehensive, unsentimental treatise on statecraft, taxation, and military strategy, structured as a working handbook for the exercise of power. Lost for centuries and rediscovered only in 1905, when R. Shamasastry, librarian at the Mysore Oriental Library, found the manuscript among a heap of uncatalogued Sanskrit texts (Sanskrit edition published 1909, English translation 1915). Fills the same statecraft niche in the Indian tradition that The Prince and The Art of War already fill for the Italian and Chinese ones, and is routinely compared to both — closing a real gap, since Indian non-fiction on this list was until now religious/philosophical only (Bhagavad Gita, Upanishads, Yoga Sutras), with no political-theory counterpart.", aka: ["The Arthashastra", "Kautilya's Arthashastra", "Arthasastra"] },
  { title: "On the Motion of the Heart and Blood in Animals", author: "William Harvey", why: "Published in Frankfurt in 1628 as the 72-page Exercitatio Anatomica de Motu Cordis et Sanguinis in Animalibus — the treatise that overturned thirteen centuries of Galenic physiology by demonstrating, through quantitative experiment rather than appeal to authority, that blood circulates in a closed loop pumped by the heart rather than being continuously generated and consumed by the body. The direct successor this list's own Vesalius entry (On the Fabric of the Human Body, 1543) points toward without yet including — anatomy's founding text and physiology's founding text, eighty-five years apart, now both present.", aka: ["De Motu Cordis", "Exercitatio Anatomica de Motu Cordis et Sanguinis in Animalibus", "An Anatomical Disquisition on the Motion of the Heart and Blood in Animals", "An Anatomical Exercise on the Motion of the Heart and Blood in Living Beings"] },

  // 2026-08-26 (canon curation round 65, daily scheduled task): pulled the
  // full current title lists from classic.ts/must-read.ts before picking
  // anything, same discipline as every prior round. Re-checked a wide
  // candidate pool flagged-but-not-closed in round 30's own notes (2026-07-30:
  // "Turing, Knuth, Shannon, Fred Brooks, SICP... most already present") —
  // Shannon and Brooks were added that round, but Turing was named and then
  // never actually added; confirmed via grep this is still a genuine
  // zero-hit gap, not a stale note. Separately, "Adichie" appears twice in
  // this file's own prior-round comments (rounds 30 and a later fiction
  // sweep) as a name considered alongside Ngũgĩ/Mahfouz/Jelinek/Munro, but —
  // unlike those others — was never actually given an entry; confirmed via
  // grep (only "Ngũgĩ wa Thiong'o" has an actual title row, via Petals of
  // Blood, added an earlier round; Adichie has none).
  //
  // Closed both. (1) Theoretical computer science / computability theory:
  // this list already has computer science represented twice, but from
  // opposite non-theoretical angles — Shannon's 1948 paper (information
  // theory, engineering) and Brooks's Mythical Man-Month (software
  // management, 1975) — with nothing from the field's actual mathematical
  // foundation. Alan Turing's "On Computable Numbers, with an Application to
  // the Entscheidungsproblem," published in the Proceedings of the London
  // Mathematical Society (series 2, vol. 42, 1936-37, pp. 230-265, appearing
  // in two installments dated 30 November and 23 December 1936), answered
  // Hilbert's decision problem by inventing an abstract "universal machine"
  // capable of executing any well-defined procedure — the concept later
  // named the Turing machine, and the paper's proof that no single
  // mechanical process can decide all mathematical questions is the direct
  // theoretical root every general-purpose computer since has been built on.
  // (2) Contemporary African fiction: this list already carries Achebe
  // (Must Read), Ngũgĩ wa Thiong'o and Mariama Bâ (Classic), all writing
  // from the mid-to-late 20th century — nothing from the 21st century's own
  // major African literary voice. Chimamanda Ngozi Adichie's Half of a
  // Yellow Sun (2006), set during Nigeria's 1967-70 civil war and the short-
  // lived secessionist state of Biafra, won the Orange Prize for Fiction in
  // 2007 and was later named the prize's own "Winner of Winners" (2020,
  // its 25th-anniversary retrospective award chosen from all past
  // laureates) — a rare case of a 21st-century book already accumulating
  // the kind of durable, re-confirmed critical standing this list otherwise
  // waits decades to see. Both facts (Turing's exact journal/volume/page
  // range and two-part December 1936 publication; Half of a Yellow Sun's
  // 2007 Orange Prize and 2020 Winner-of-Winners award) WebSearch-verified
  // rather than trusted from recall. Neither is being flagged for Must Read
  // promotion — both are excellent, foundational-to-their-field entries,
  // but not judged to clear that higher bar this round.
  { title: "On Computable Numbers, with an Application to the Entscheidungsproblem", author: "Alan Turing", why: "Published in the Proceedings of the London Mathematical Society in two installments dated 30 November and 23 December 1936, this paper answers David Hilbert's Entscheidungsproblem — is there a mechanical procedure that can decide the truth of any mathematical statement? — by inventing an abstract 'universal machine' that could, in principle, carry out any well-defined computation, then proving some problems no such machine can ever solve. The concept became known as the Turing machine, and this proof is the theoretical foundation every general-purpose computer since has been built on. Closes computer science's third and most fundamental gap on this list, distinct from Shannon's information theory and Brooks's software-engineering management, already here.", aka: ["On Computable Numbers", "Turing's On Computable Numbers"] },
  { title: "Half of a Yellow Sun", author: "Chimamanda Ngozi Adichie", why: "Published in 2006 and set during Nigeria's 1967-70 civil war and the short-lived secessionist state of Biafra, told through a houseboy, a British expatriate, and twin sisters on opposite sides of the widening catastrophe. Won the Orange Prize for Fiction in 2007, then in 2020 was named the prize's own 'Winner of Winners' — chosen, on the award's 25th anniversary, as the single best novel from among every past laureate. Gives this list's African-fiction cluster (Achebe, Ngũgĩ wa Thiong'o, Mariama Bâ, all already here) its first 21st-century voice." },

  // ── Round 66 (2026-08-27) ─────────────────────────────────────────────
  // Per round 65's own closing note, checked its "re-open a stale
  // candidate flag" pattern first (grepped every "considered/flagged/
  // candidate" comment across this file and must-read.ts) — round 30's
  // 2026-07-30 pool ("Turing, Knuth, Shannon, Fred Brooks, SICP...") is
  // now fully resolved (Shannon/Brooks/Turing all present; Knuth/SICP
  // deliberately excluded as reference/textbook-shaped, re-confirmed this
  // round, still correct) and no other pool yielded an unclosed name. Fell
  // back to a fresh targeted sweep instead, checking specific canonical
  // "founder" texts against fields this list already represents by a
  // *later* figure in the same tradition — the same asymmetry pattern
  // that caught Turing (present: applied CS via Shannon/Brooks; absent:
  // theoretical CS's own founder) and Du Fu (present: Li Bai; absent: the
  // other half of the Tang dynasty's poetic peak) in earlier rounds.
  // Two such gaps found. (1) Classical Chinese philosophy: this list has
  // carried Confucius (Analects) and Mencius (Mengzi) for many rounds —
  // Confucianism's founder and its "human nature is good" successor — but
  // never Xunzi, the third of the tradition's three canonical founding
  // figures and Mencius's direct philosophical opponent (arguing human
  // nature is bad, not good, and only ritual and education make people
  // moral). Having two-thirds of a named trio for this many rounds without
  // noticing looked like an oversight once found, not a judgment call —
  // closes it. (2) Utilitarianism: John Stuart Mill (On Liberty,
  // Utilitarianism) has been here since this list's early rounds, but
  // Jeremy Bentham — the doctrine's actual founder, whom Mill was raised
  // by his father to succeed and whose felicific calculus and "greatest
  // happiness principle" Mill inherited and refined rather than invented
  // — was never added. Same asymmetry as Xunzi/Mencius: the successor was
  // here, the founder wasn't. Both facts (Xunzi's dates and doctrine;
  // Bentham's 1780-printed/1789-published Introduction to the Principles
  // of Morals and Legislation) WebSearch-verified rather than trusted from
  // recall. Neither flagged for Must Read — both foundational-to-their-
  // field Classic-tier entries, consistent with this list's existing
  // treatment of Confucius/Mencius and Mill.
  { title: "Xunzi", author: "Xunzi", why: "The third of classical Confucianism's three founding figures, alongside Confucius and Mencius, both already here — but where Mencius argued human nature is innately good and only corrupted by circumstance, Xunzi (c. 310-c. 235 BCE) argued the opposite: people are born selfish, and only deliberate ritual, education, and social structure make them moral. Thirty-two essays of sustained, topically organized argument rather than the aphoristic form of the Analects or Mengzi — the tradition's most systematic voice, and the direct ancestor of Han Feizi's Legalism (already here) via Xunzi's own student.", aka: ["Xun Zi", "Hsun Tzu", "The Xunzi"] },
  { title: "An Introduction to the Principles of Morals and Legislation", author: "Jeremy Bentham", why: "Printed in 1780 and formally published in 1789, this is utilitarianism's founding text: the 'greatest happiness principle' and a literal felicific calculus for weighing an act's pleasure against its pain, applied systematically to ethics and law alike. John Stuart Mill, raised from childhood by his father specifically to carry this project forward, inherited and refined it in On Liberty and Utilitarianism, already here — this closes the gap of having the successor's books without the founder's.", aka: ["Principles of Morals and Legislation", "Introduction to the Principles of Morals and Legislation"] },

  // ── Round 67 (2026-08-29) ─────────────────────────────────────────────
  // Fell back on a different, easily-checkable gap category this round:
  // grepped every Nobel Prize in Literature laureate's name against both
  // this file and must-read.ts and found the four most recent winners —
  // 2022 through 2025 — entirely absent, despite this list carrying a
  // deep bench of older laureates (Munro 2013, Alice Munro just above,
  // Mo Yan, Saramago, Lessing, and many more scattered throughout). Not a
  // judgment call about quality — a straightforward four-year maintenance
  // gap in a list that otherwise tracks the prize closely. Added each
  // laureate's own Nobel-cited or Academy-named signature work, verified
  // via WebSearch rather than trusted from recall: Ernaux's citation
  // itself is broader ("the courage and clinical acuity with which she
  // uncovers the roots, estrangements and collective restraints of
  // personal memory") but The Years is her most internationally read and
  // acclaimed single book, shortlisted for the 2019 International Booker;
  // Fosse's Septology is the Swedish Academy's own named "magnum opus" in
  // its bio-bibliography; Han Kang's The Vegetarian won the 2016
  // International Booker Prize and remains her best-known work by far;
  // Krasznahorkai's Satantango (1985) is the novel his reputation and the
  // Béla Tarr film adaptation both rest on. None flagged for Must Read —
  // all four are recent enough that the list's usual Lindy discipline
  // argues for patience before a higher-tier promotion, consistent with
  // how this list already treats Munro, Ishiguro, and other 21st-century
  // laureates.
  { title: "The Years", author: "Annie Ernaux", why: "A life told entirely in 'we' and 'one,' never 'I' — six decades of postwar France reconstructed through shared memory, old photographs, and half-remembered advertising jingles rather than personal confession. Shortlisted for the 2019 International Booker and the book most credited with her 2022 Nobel, 'for the courage and clinical acuity with which she uncovers the roots, estrangements and collective restraints of personal memory.'", aka: ["Les Années", "Les Annees"] },
  { title: "Septology", author: "Jon Fosse", why: "A widowed painter watches another version of himself, one who took a different turn decades ago, over seven unbroken days and one unbroken sentence — the Swedish Academy's own named 'magnum opus' behind Fosse's 2023 Nobel, 'for his innovative plays and prose which give voice to the unsayable.'", aka: ["Septologien", "The Other Name", "I Is Another", "A New Name"] },
  { title: "The Vegetarian", author: "Han Kang", why: "A woman decides to stop eating meat and, by increments, to stop participating in being human at all — three narrators circle her refusal without ever fully explaining it. Won the International Booker Prize in 2016 and remains the work most named behind Han's 2024 Nobel, 'for her intense poetic prose that confronts historical traumas and exposes the fragility of human life.'", aka: ["Chaesikjuuija"] },
  { title: "Satantango", author: "László Krasznahorkai", why: "A collapsing collective farm waits for a man everyone believes is dead to return and save them; twelve chapters that advance and retreat like the tango's own steps, in the sentence-long paragraphs that became Krasznahorkai's signature. His 1985 debut, later filmed by Béla Tarr as a seven-and-a-half-hour single work, and the novel most cited behind his 2025 Nobel, 'for his compelling and visionary oeuvre that, in the midst of apocalyptic terror, reaffirms the power of art.'", aka: ["Sátántangó"] },

  // ── Round 68 (2026-08-29) ─────────────────────────────────────────────
  // Continued the founder-vs-successor asymmetry sweep rounds 65-66
  // established (Turing/Shannon+Brooks, Xunzi/Mencius, Bentham/Mill),
  // checking whether traditions already represented here have their
  // actual founder present or only a later successor. Found two, both
  // WebSearch-verified rather than trusted from recall: (1) Economics —
  // this list's Austrian-school voice is Friedrich Hayek (The Road to
  // Serfdom, already here), but Hayek's own teacher's teacher, Carl
  // Menger, who founded the Austrian School and co-discovered the
  // marginal utility revolution alongside Jevons and Walras in 1871, was
  // never added. Same shape as Bentham/Mill: the tradition's most famous
  // popularizer was here, its actual founder wasn't. (2) Philosophy — "By
  // common consent, the three founders of the modern analytic tradition
  // are, in chronological order, Gottlob Frege, Bertrand Russell and
  // Ludwig Wittgenstein" (Internet Encyclopedia of Philosophy); this list
  // already has Russell (A History of Western Philosophy) and Wittgenstein
  // (Tractatus, Philosophical Investigations) but not Frege, whose work
  // both men built directly on — Russell rediscovered and championed
  // Frege's logicism in 1902, and Wittgenstein corresponded with and was
  // invited to Jena by Frege himself. Two-thirds of a named founding trio
  // again, exactly the Xunzi/Confucius+Mencius shape. Neither flagged for
  // Must Read — both are foundational, technically demanding texts more
  // suited to sustained study than a general reading list's front rank,
  // consistent with how this list already treats other dense-but-essential
  // philosophy and economics entries (Kant's three Critiques, Theory of
  // Games and Economic Behavior).
  { title: "Principles of Economics", author: "Carl Menger", why: "Published in 1871 as the Grundsätze der Volkswirtschaftslehre, this founded the Austrian School and, alongside Jevons and Walras working independently in England and France the same years, launched the marginal revolution — the idea that a good's value comes from its capacity to satisfy a want at the margin, not from the labor that made it, overturning the classical labor theory of value this list's Smith and Ricardo both held. Friedrich Hayek's Road to Serfdom, already here, descends from Menger through Hayek's own teacher Ludwig von Mises; this closes the gap of having the tradition's most famous defender without its founder.", aka: ["Grundsätze der Volkswirtschaftslehre", "Principles of Economics: First, General Part"] },
  { title: "The Foundations of Arithmetic", author: "Gottlob Frege", why: "Published in 1884 as Die Grundlagen der Arithmetik, this is the accessible entry point into the logicist project Frege spent his career on: the attempt to show that arithmetic reduces entirely to logic, built on the formal system his 1879 Begriffsschrift had introduced. Frege died believing his life's work a failure, largely unread — until Bertrand Russell wrote to him in 1902 pointing out a paradox in the system, then spent the rest of his own career building on Frege's logicism anyway, and Ludwig Wittgenstein, both already here, corresponded with Frege and was invited to Jena to discuss his ideas directly. The philosopher two of this list's existing entries were both responding to.", aka: ["Die Grundlagen der Arithmetik", "Foundations of Arithmetic"] },

  // ── Round 69 (2026-08-30) ─────────────────────────────────────────────
  // One more pass on the founder-vs-successor vein (rounds 65-66-68), this
  // time in physics rather than economics/philosophy. This list's modern-
  // physics arc already runs Copernicus → Galileo → Kepler → Newton
  // (classical mechanics) and Einstein (relativity), plus Richard Feynman's
  // QED (already here) walking a lay audience through quantum
  // electrodynamics. But QED is a late-1940s refinement built on top of
  // quantum mechanics itself — and the actual founding generation of QM
  // (matrix mechanics, 1925; the uncertainty principle, 1927) has zero
  // representation. Feynman explaining the theory's later, stranger
  // consequences was here; nobody who actually built the theory was.
  // WebSearch-verified: Werner Heisenberg received the 1932 Nobel Prize in
  // Physics "for the creation of quantum mechanics," and is routinely
  // described as quantum physics's founding figure on that basis. Physics
  // and Philosophy (1958), grown out of his 1955-56 Gifford Lectures at
  // St. Andrews, is Heisenberg's own reflective, equation-free account of
  // the revolution he helped create and its philosophical consequences —
  // the same "founder explains it themselves, for general readers" shape
  // as Einstein's Relativity, already here. Placed in Classic rather than
  // Must Read, consistent with how this list treats its other essential-
  // but-demanding physics/philosophy entries (Einstein's Relativity,
  // Kant's three Critiques).
  { title: "Physics and Philosophy", author: "Werner Heisenberg", why: "Grown out of Heisenberg's 1955-56 Gifford Lectures at the University of St. Andrews and published in 1958, this is the physicist who formulated matrix mechanics in 1925 and the uncertainty principle in 1927 — work for which he won the 1932 Nobel Prize in Physics 'for the creation of quantum mechanics' — turning to explain, without equations, why quantum theory forced physics to abandon strict determinism and admit probability into the description of nature itself. Richard Feynman's QED, already here, walks a lay reader through quantum electrodynamics' later, stranger consequences; this is the founding revolution Feynman's own generation built on, told by the man who helped start it.", aka: ["Physics and Philosophy: The Revolution in Modern Science"] },

  // ── Round 70 (2026-08-31) ────────────────────────────────────────────
  // Round 69 closed the Heisenberg side of quantum mechanics' founding
  // generation and flagged, as an open question, whether Bohr — the
  // theory's other central founding voice — had the same gap. Checked
  // directly this round: "Bohr" appears nowhere in either must-read.ts or
  // classic.ts. Schrödinger was already ruled out as a false lead in round
  // 69 (What Is Life?, already here, is his biology-adjacent side work,
  // not his QM founding papers) — but Bohr had genuinely zero
  // representation, the same asymmetry Heisenberg's addition just closed
  // on the other side of the Bohr-Heisenberg-Copenhagen axis.
  // WebSearch-verified: Niels Bohr won the 1922 Nobel Prize in Physics
  // "for his services in the investigation of the structure of atoms and
  // of the radiation emanating from them" (the 1913 Bohr model), then in
  // 1927 introduced the principle of complementarity at a conference in
  // Como — the conceptual core of the Copenhagen interpretation he and
  // Heisenberg developed together, and the very framework Heisenberg's
  // Physics and Philosophy, already here, explains from the inside.
  // Atomic Physics and Human Knowledge collects Bohr's own philosophical
  // essays on that framework, published the same year (1958) as
  // Heisenberg's book — an unusually tight parallel: two founders of the
  // same revolution, on opposite sides of its central interpretive debate,
  // each publishing their own reflective account in the same year. Placed
  // in Classic rather than Must Read, same calibration as Heisenberg and
  // Einstein's Relativity — foundational and demanding rather than
  // front-rank general-reader material.
  { title: "Atomic Physics and Human Knowledge", author: "Niels Bohr", why: "A collection of Bohr's own philosophical essays and lectures from 1932-1957, published in 1958 — the same year as Heisenberg's Physics and Philosophy, already here. Bohr won the 1922 Nobel Prize in Physics for the atomic model he proposed in 1913, then in 1927 introduced the principle of complementarity, the conceptual core of the Copenhagen interpretation he and Heisenberg built together and argued over with Einstein for a decade. Where Heisenberg's book explains the revolution from the uncertainty principle's side, this is the same revolution from the side of the man whose institute gave the Copenhagen interpretation its name.", aka: ["Essays 1958-1962 on Atomic Physics and Human Knowledge"] },

  // ── Round 71 (2026-09-01) ────────────────────────────────────────────
  // Rounds 69-70 filled quantum mechanics' two central interpretive
  // founders (Heisenberg, Bohr) but both entries are reflective, equation-
  // free essay collections written well after the fact (1958) — neither is
  // the actual technical founding document of the theory. Round 70's own
  // "for next round" note flagged this directly: Dirac's Principles of
  // Quantum Mechanics (1930), "still a standard graduate text," was named
  // but not checked. Grepped "dirac" across both must-read.ts and
  // classic.ts: zero matches. Confirmed real gap — a different kind of gap
  // than Heisenberg/Bohr's, since this is the technical text itself rather
  // than a later popular account of it, but it completes the same trio:
  // Dirac shared the 1933 Nobel Prize in Physics with Schrödinger (whose
  // What Is Life?, already here, was ruled out in round 69 as unrelated
  // biology-adjacent work, not a QM-founding text).
  // WebSearch-verified: published 1930 by Clarendon Press, this was the
  // first complete, logically axiomatic exposition of quantum mechanics'
  // general formalism, built on "observables" and "states" as primitives
  // — Einstein called it "the most logically perfect presentation of
  // quantum theory." Still in print and still assigned as a standard
  // graduate text nearly a century later, the clearest Lindy signal
  // available for a technical work: not read because it's historically
  // important, read because it remains the reference. Placed in Classic,
  // same calibration as Heisenberg and Bohr's entries and this list's
  // other dense-but-essential technical/philosophical texts (Kant's three
  // Critiques, Theory of Games and Economic Behavior) — a foundational
  // graduate-level text, not front-rank general-reader material, but this
  // list has never restricted itself to trade nonfiction where a denser
  // source is genuinely the canonical one.
  { title: "The Principles of Quantum Mechanics", author: "Paul Dirac", why: "Published in 1930 by Clarendon Press, this is the first complete, logically axiomatic exposition of quantum mechanics' general formalism, built on the notions of 'observables' and 'states' as primitives — Einstein called it 'the most logically perfect presentation of quantum theory,' and it remains a standard graduate text today, nearly a century later. Dirac shared the 1933 Nobel Prize in Physics with Erwin Schrödinger (whose What Is Life?, already here, is unrelated biology-adjacent work) 'for the discovery of new productive forms of atomic theory.' Where Heisenberg's Physics and Philosophy and Bohr's Atomic Physics and Human Knowledge, both already here, are each founders' own later reflective accounts of quantum mechanics' meaning, this is the technical document itself — the theory's formal foundation, not a popular explanation of it.", aka: ["Principles of Quantum Mechanics"] },

  // ── Round 72 (2026-09-02) ───────────────────────────────────────────────
  // Round 71's own "for next round" note flagged two unmined veins:
  // national-literature/discipline coverage gaps, and Pulitzer/Booker Prize
  // winners as a vein under-swept relative to Nobel (the two prizes are
  // currently cited only as *reasons* for a handful of existing entries,
  // never checked systematically). Checked the Pulitzer Prize for Fiction
  // roll directly against both must-read.ts and classic.ts and found a
  // genuinely startling omission: To Kill a Mockingbird (Harper Lee) —
  // among the most widely read and taught novels in American history —
  // appears nowhere on either list. Grepped "mockingbird" and "Harper Lee"
  // case-insensitive across both files: zero matches, confirming a real
  // gap rather than a naming mismatch. WebSearch-verified: published July
  // 11, 1960; won the Pulitzer Prize for Fiction in 1961; has sold 30-40
  // million copies worldwide and remains a fixture of American secondary
  // education 65 years later — as strong a Lindy signal as any American
  // novel already on either list. Its closest calibration neighbors — The
  // Grapes of Wrath, Invisible Man, Beloved, The Great Gatsby — all sit in
  // Must Read, not Classic, which raises the obvious question of whether
  // this belongs there too. Per the standing default must-read.ts's own
  // 2026-07-26 note set for this exact scheduled task ("S-tier calls
  // remain Stefano's" — the daily run should stay in its "normal
  // single-digit-Classic-only cadence, not treat volume as license to
  // promote into Must Read on its own initiative"), added here at Classic
  // and flagged, not auto-promoted, for Stefano's own review — same
  // treatment Oedipus Rex, The Muqaddimah, A Doll's House, and Waiting for
  // Godot received before their eventual promotions, and that The Lord of
  // the Rings and The Quran received when he later declined/left them open.
  //
  // Second gap, non-fiction: Robert Caro's The Power Broker (1974), winner
  // of the 1975 Pulitzer Prize for Biography. Fifty years on it remains
  // the reference work on municipal power and urban planning — Robert
  // Moses, its subject, reshaped New York City and State more than any of
  // the elected officials who nominally outranked him, and the book is
  // still cited routinely by working politicians, journalists, and city
  // planners, named to the Modern Library's 100 greatest nonfiction books
  // of the 20th century, and the standard every later Caro biography (his
  // ongoing Lyndon Johnson series) gets measured against. Same shape as
  // this list's other dense, technical-but-essential narrative-nonfiction
  // entries (The Guns of August, The Rise and Fall of the Third Reich) —
  // placed at Classic on that same calibration, not flagged for Must Read
  // given its length and specialist urban-politics focus relative to this
  // list's more general-reader Must Read nonfiction.
  { title: "To Kill a Mockingbird", author: "Harper Lee", why: "Atticus Finch defends a Black man falsely accused of rape in Depression-era Alabama, narrated through the eyes of his young daughter Scout — winner of the 1961 Pulitzer Prize for Fiction, one of the best-selling novels ever published (30-40 million copies), and a fixture of American secondary-school curricula for over sixty years running. Its closest calibration neighbors on this list's Must Read side — The Grapes of Wrath, Invisible Man, Beloved — are American novels of comparable moral weight and comparable durability; flagged here for Stefano's own consideration of that same promotion, not auto-promoted, per this scheduled task's standing S-tier-is-Stefano's-call default." },
  { title: "The Power Broker", author: "Robert A. Caro", why: "An 1,100-plus-page biography of Robert Moses, the unelected New York official who built more bridges, parks, and highways than any government body in American history and reshaped the city and state for half a century without ever winning an election for the offices that gave him his power — winner of the 1975 Pulitzer Prize for Biography, the product of seven years and over 500 interviews, and still, fifty years later, the standard reference work on how urban and municipal power actually operates, cited routinely by politicians, journalists, and planners alike.", aka: ["The Power Broker: Robert Moses and the Fall of New York"] },

  // ── Round 73 (2026-09-03) ───────────────────────────────────────────────
  // Round 71's "for next round" note flagged the Booker Prize as an
  // under-swept vein relative to Nobel/Pulitzer; round 72 mined one lead
  // from it (To Kill a Mockingbird/The Power Broker, via Pulitzer) but
  // explicitly left the Booker itself unchecked. Ran the full winner list
  // (1969-2025, via thebookerprizes.com/Wikipedia) against both files this
  // round and found it startlingly under-mined: five completely unrepresented
  // winner-authors turned up on a single pass — Ondaatje, Mantel, Martel,
  // Murdoch, Keneally, Byatt. All five clear this list's Lindy bar with room
  // to spare; picked the four with the strongest mass-culture footprint
  // (film-driven or otherwise) for this round and left Possession (A.S.
  // Byatt, 1990) and The Sea, the Sea (Iris Murdoch, 1978) for the next
  // pass — both genuinely Classic-caliber but slightly more specialist/
  // literary-prize-driven than these four's crossover reach.
  { title: "The English Patient", author: "Michael Ondaatje", why: "A burned, unidentified patient in an Italian villa at the end of WWII draws four wounded strangers into his orbit — winner of the 1992 Booker Prize and, in 2018, voted the single best winner of the prize's first fifty years by the Golden Man Booker judging panel (beating out Rushdie's Midnight's Children and Ishiguro's Remains of the Day for its own decade). Anthony Minghella's 1996 film adaptation won nine Academy Awards including Best Picture — one of the most decorated literary adaptations ever made." },
  { title: "Wolf Hall", author: "Hilary Mantel", why: "Thomas Cromwell's rise through the court of Henry VIII, told from inside his own calculating head — winner of the 2009 Booker Prize and the National Book Critics Circle Award; its sequel Bring Up the Bodies won the Booker again in 2012, making Mantel the first woman and only the third writer ever to win it twice. Reinvigorated historical fiction as a serious literary form and was adapted into an award-winning BBC series and two RSC stage productions." },
  { title: "Life of Pi", author: "Yann Martel", why: "A boy survives 227 days adrift in a lifeboat with a Bengal tiger, in a story its narrator promises will 'make you believe in God' — winner of the 2002 Booker Prize, over 15 million copies sold worldwide, translated into more than 50 languages, and the basis for Ang Lee's 2012 film, which won four Academy Awards including Best Director." },
  { title: "Schindler's Ark", author: "Thomas Keneally", why: "Oskar Schindler, a war-profiteering German industrialist, saves more than a thousand Jewish workers from the Holocaust by keeping them employed in his factory — winner of the 1982 Booker Prize as a work of documentary fiction, an unusual case for the prize, and the direct basis for Steven Spielberg's Schindler's List (1993), which won seven Academy Awards including Best Picture and is widely regarded as one of the greatest films ever made.", aka: ["Schindler's List"] },

  // ── Round 74 (2026-09-03) ───────────────────────────────────────────────
  // Closes out round 73's own "for next round" note: the two Booker gaps
  // deliberately left that round — Possession (Byatt, 1990) and The Sea,
  // the Sea (Murdoch, 1978) — both confirmed still absent from must-read.ts
  // and classic.ts (only false-positive "self-possession" hits in unrelated
  // why-text). Both clear this list's Lindy bar on their own terms rather
  // than needing a film/mass-culture crossover the way round 73's four did.
  { title: "Possession", author: "A.S. Byatt", why: "Two young literary scholars, Roland Michell and Maud Bailey, uncover a secret love affair between two Victorian poets while falling into an unwitting echo of it themselves — winner of the 1990 Booker Prize, a landmark of historiographic metafiction that interleaves contemporary academic satire with pastiche Victorian poetry and letters written wholly by Byatt herself. Remains one of the most widely read and taught winners in the prize's history, and was adapted into a 2002 film starring Gwyneth Paltrow.", aka: ["Possession: A Romance"] },
  { title: "The Sea, the Sea", author: "Iris Murdoch", why: "A celebrated theatre director retires to a remote house on the English coast to write his memoirs, only to be undone by the reappearance of his first love and by increasingly unreliable visions of sea monsters and ghosts — winner of the 1978 Booker Prize and widely considered the finest of Murdoch's twenty-six novels, a study of jealousy, self-delusion, and the philosophical questions of freedom and goodness that ran through her parallel career as an Oxford moral philosopher." },

  // ── Round 75 (2026-09-04) ───────────────────────────────────────────────
  // Round 71's "for next round" note flagged national-literature/discipline
  // coverage gaps as the oldest unaddressed thread (raised again by round 74
  // as the priority for this round). Rather than re-run the Booker/Pulitzer
  // sweeps already mined across rounds 72-74, went back to first principles:
  // which nations with a strong, Lindy-proven literary tradition still have
  // zero representation across both files. Grepped a fresh candidate pool —
  // "Lagerlöf" (already flagged as a genuine zero-hit back on 2026-07-26 but
  // never added that round), "Sienkiewicz", "Miłosz", "Kadare", "Bernhard",
  // "Amado", "Flannery"/"O'Connor", "Capote", "Cheever", "Welty" — across
  // both lists; all confirmed genuine zero-hits (accent-aware regrep, no
  // false-positive collisions with e.g. Andrić's already-promoted Bridge on
  // the Drina). Picked the four strongest, closing four independent
  // national/regional gaps in one pass rather than a single deep vein.
  // Sweden: Selma Lagerlöf's The Wonderful Adventures of Nils (1906) — this
  // list has Norway (Ibsen, Hamsun, Undset) but Sweden, the largest Nordic
  // literary tradition, sat at zero; Lagerlöf's Nobel (1909) is itself a
  // landmark, the first ever awarded to a woman. American Southern Gothic:
  // Flannery O'Connor's A Good Man Is Hard to Find (1955) — a real, notable
  // gap given how thoroughly this list otherwise covers 20th-century
  // American fiction (Faulkner, Steinbeck, Hemingway, Morrison, McCarthy);
  // O'Connor's title story is the genre's most anthologized text and still
  // standard classroom reading seventy years on. Albania: Ismail Kadare's
  // The General of the Dead Army (1963) — the Balkans had exactly one entry
  // (Andrić's Bosnia-set Bridge on the Drina, already promoted to Must
  // Read); Kadare is a distinct national tradition and the first-ever
  // winner of the Man Booker International Prize (2005). Poland: Henryk
  // Sienkiewicz's Quo Vadis (1896) — Polish literature sat at zero despite
  // three Polish Nobel laureates in literature to date; Quo Vadis was an
  // immense international bestseller in its own time and the book that
  // secured Sienkiewicz's 1905 Nobel "because of his outstanding merits as
  // an epic writer." All four facts (publication years, Nobel years,
  // Kadare's 2005 prize) WebSearch-verified rather than trusted from
  // recall. All four clear the Lindy/A-tier bar with room to spare; none
  // were close calls, and none flagged for Must Read promotion — each is a
  // strong, canonical entry point to its own national tradition rather
  // than a work with the broader, cross-cultural weight of this list's
  // existing Must Read roster. Classic count: 423 → 427.
  { title: "The Wonderful Adventures of Nils", author: "Selma Lagerlöf", why: "A cruel, lazy Swedish farm boy is shrunk to elf-size by an angry tomte and carried the length of the country on the back of a barnacle goose — commissioned as a geography primer for Swedish schoolchildren in 1906 but became a beloved masterpiece of world children's literature in its own right. Its success helped make Lagerlöf, in 1909, both the first woman and the first Swedish writer to win the Nobel Prize in Literature, and in 1914 the first woman elected to the Swedish Academy.", aka: ["Nils Holgerssons underbara resa genom Sverige", "The Wonderful Adventures of Nils Holgersson"] },
  { title: "A Good Man Is Hard to Find", author: "Flannery O'Connor", why: "A Georgia family's road trip ends in a ditch-side massacre at the hands of an escaped convict called The Misfit — the title story of O'Connor's 1955 debut collection and the single most anthologized work of the American Southern Gothic tradition, fusing sudden violence with the rigorous Catholic moral vision she said let her see 'by the light of Christian orthodoxy.' Still a fixture of American high school and college curricula seven decades after publication." },
  { title: "The General of the Dead Army", author: "Ismail Kadare", why: "An Italian general returns to Albania two decades after WWII to exhume the bones of his country's fallen soldiers, accompanied by a defeated priest doing the same for his own dead — Kadare's 1963 debut novel and the book that established Albania's greatest modern writer internationally, smuggled abroad for years under Enver Hoxha's dictatorship. In 2005 Kadare won the inaugural Man Booker International Prize for his body of work, the first year the prize existed.", aka: ["Gjenerali i ushtrisë së vdekur"] },
  { title: "Quo Vadis", author: "Henryk Sienkiewicz", why: "A Roman patrician falls for a Christian woman against the backdrop of Nero's persecutions and the burning of Rome — an immense international bestseller on its 1896 publication that did more than any other novel to popularize the early-Christian historical epic, later filmed multiple times including a 1951 Hollywood version nominated for eight Academy Awards. Its success secured Sienkiewicz the 1905 Nobel Prize in Literature, awarded 'because of his outstanding merits as an epic writer.'" },

  // Round 76 (2026-09-05, scheduled `daily-must-read-and-classic` task):
  // continued round 75's national-literature gap scan rather than starting
  // fresh — checked the specific veins round 75 left unswept (Portugal,
  // Turkey, sub-Saharan Africa) and confirmed all three are already
  // adequately covered (Saramago/Pessoa, Pamuk, Achebe/Ngũgĩ/Gordimer/
  // Coetzee/Adichie all present), so no action needed there. Widened the
  // scan and found two much larger, genuinely startling zero-coverage
  // gaps that hadn't been checked before: Denmark and the Netherlands.
  // Denmark: Hans Christian Andersen was completely absent from both
  // files despite being, by any reasonable measure, one of the most
  // translated and widely read authors in world literature — his first
  // collection of fairy tales (Eventyr, fortalte for børn, 1835) included
  // "The Emperor's New Clothes," "Thumbelina," and "The Little Mermaid,"
  // and effectively founded the modern literary fairy tale as a genre
  // for a Western readership; the tales are now translated into over 125
  // languages. The Netherlands: Multatuli's Max Havelaar (1860) was also
  // completely absent — widely credited as the first modern Dutch novel
  // and Multatuli's (pen name of Eduard Douwes Dekker) blistering exposé
  // of corruption in the Dutch colonial administration of Java, an
  // instant bestseller that shifted Dutch colonial policy and is still
  // required reading in Dutch and Belgian schools; often compared to
  // Uncle Tom's Cabin for its real-world political impact. Both facts
  // WebSearch-verified rather than trusted from recall. Both clear the
  // Lindy bar comfortably (191 and 166 years respectively) and both close
  // real, previously-unflagged national gaps — placed at Classic, not
  // flagged for Must Read, consistent with round 75's calibration for
  // this exact kind of national-entry-point addition (round 72's To Kill
  // a Mockingbird flag from 2026-09-02 remains the sole open Must Read
  // candidate, unaffected by this round). Classic count: 427 → 429.
  { title: "Fairy Tales Told for Children", author: "Hans Christian Andersen", why: "Nine short tales — including \"The Princess and the Pea,\" \"Thumbelina,\" and \"The Little Mermaid\" — published in three thin, cheaply-bound installments starting May 8, 1835, that a struggling Danish writer half-apologized for as trifles beneath serious literature. They became the founding texts of the modern literary fairy tale, translated into more than 125 languages and read to children on every continent for nearly two centuries; \"The Emperor's New Clothes\" alone gave English the phrase for a truth everyone can see but no one will say.", aka: ["Eventyr, fortalte for børn", "Fairy Tales Told for Children. First Collection.", "Andersen's Fairy Tales"] },
  { title: "Max Havelaar", author: "Multatuli", why: "An idealistic Dutch colonial administrator in Java collides with the corrupt native and colonial officials extracting forced labor from the peasants he's supposed to protect — published in 1860 under a pen name meaning \"I have suffered much,\" it is generally regarded as the first modern Dutch novel and one of literature's rare direct political interventions, a bestseller so damning of Dutch rule in the East Indies that it helped force real colonial reforms and is still invoked as the book that began to unravel the moral case for empire. Required reading in Dutch and Belgian schools to this day.", aka: ["Max Havelaar, of de koffiveilingen der Nederlandsche Handel-Maatschappy", "Max Havelaar; or, The Coffee Auctions of the Dutch Trading Company"] },

  // Round 77 (2026-09-06, scheduled `daily-must-read-and-classic` task):
  // this list's world-epic cluster is now extremely deep (Gilgamesh,
  // Beowulf, the Shahnameh, the Ramayana, the Kalevala, the Poetic Edda,
  // Njal's Saga, Sundiata, the Mabinogion, Dede Korkut, the Táin, the
  // Epic of Manas, the Knight in the Panther's Skin, Kebra Nagast, the
  // Kumulipo, and more) — checked it region by region rather than assume
  // it's finished, and found one real, previously-unflagged gap: the
  // Mongol steppe empire, the largest contiguous land empire in history,
  // had no primary text of its own. (The Epic of Manas, already here,
  // covers the neighboring but distinct Kyrgyz oral tradition — a
  // different people, language, and genre.) The Secret History of the
  // Mongols closes it: composed 1228-29 for the Mongol royal family
  // alone (the "secret" in the title once meant exactly that — reading
  // it required imperial permission), it is the oldest surviving
  // Mongolian-language text and the only major chronicle of Genghis
  // Khan's life written from inside the empire rather than by a
  // conquered or neighboring civilization looking in. Fact
  // WebSearch-verified rather than trusted from recall. Clears the Lindy
  // bar by nearly eight centuries; placed at Classic, consistent with
  // this list's treatment of every other national-founding epic in the
  // cluster (none of them sit at Must Read — Must Read is reserved for
  // texts with broader cross-cultural load-bearing weight, not a
  // civilization's own foundational document). Classic count: 429 → 430.
  { title: "The Secret History of the Mongols", author: "Anonymous", why: "Composed in 1228 or 1229 for the Mongol royal family's eyes only — the word \"secret\" in the title once meant a Great Assembly convened to elect Genghis Khan's successor could read it, almost no one else could — this is the oldest surviving text in the Mongolian language and the sole full chronicle of Genghis Khan's rise written from inside the empire he built rather than by a neighbor or conquest it swallowed. Blends verse and prose history across his life and his son Ögedei's early reign, preserving oral genealogy, law, and steppe custom that exists nowhere else on paper. Closes the Mongol steppe empire's total absence from this list's world-epic cluster — distinct from the neighboring but separate Kyrgyz tradition already here in the Epic of Manas.", aka: ["Secret History of the Mongols", "The Secret History of the Mongols: The Origin of Chingis Khan", "Monggol-un Niuca Tobciyan"] },

  // Round 78 (2026-09-06, scheduled `daily_novel_viz_feat` task, run
  // independently the same day as the round above): author-level scan of
  // canon_books against major national/founder traditions already deep on
  // this list, found four more independent gaps. Non-fiction: Averroes's
  // The Incoherence of the Incoherence (Tahafut al-Tahafut, written after
  // 1180) — the direct point-by-point rebuttal of Al-Ghazali's The
  // Incoherence of the Philosophers, already present; the two works are
  // literally in dialogue (Ghazali attacking Aristotelian philosophy as
  // heretical, Averroes defending it clause by clause), the same kind of
  // founder/successor gap closed for Bohr/Heisenberg and Confucius/Xunzi
  // in earlier rounds — Averroes's rebuttal reached medieval Europe in
  // Latin translation and shaped centuries of Scholastic philosophy.
  // Fiction: Amos Oz's A Tale of Love and Darkness (2002) — Israeli
  // literature had Agnon (Hebrew-language Nobel laureate) but nothing
  // from the modern secular Israeli voice; Oz's memoir of his mother's
  // suicide and the birth of the state, translated into 28 languages and
  // sold over a million copies, is the standard entry point to his work.
  // Bohumil Hrabal's Too Loud a Solitude (written 1976, samizdat; legally
  // published Czechoslovakia 1989) — Czech literature already has Kafka
  // and Kundera but not Hrabal, whom Milan Kundera himself called the
  // best writer of his generation; a Prague wastepaper compactor operator
  // who has spent 35 years secretly rescuing books from the pulping
  // machine is as Lindy as this list's other single-sitting masterworks.
  // Poetry: Tomas Tranströmer's The Great Enigma: New Collected Poems —
  // Sweden had Lagerlöf (prose, added round 75) but no representation on
  // the poetry side; Tranströmer is Sweden's most important poet since
  // WWII, translated into 60+ languages, and won the 2011 Nobel Prize in
  // Literature "because, through his condensed, translucent images, he
  // gives us fresh access to reality" — written the way he kept writing
  // after a 1990 stroke left him half-paralyzed and unable to speak. All
  // four facts WebSearch-verified rather than trusted from recall. All
  // four clear the Lindy/A-tier bar with room to spare; none were close
  // calls or flagged for Must Read. Classic count: 430 → 434.
  { title: "The Incoherence of the Incoherence", author: "Averroes", why: "A clause-by-clause rebuttal of Al-Ghazali's The Incoherence of the Philosophers, written by the 12th-century Cordoban judge and physician the Latin West would come to call simply \"The Commentator\" — Averroes defends Aristotelian reason against Ghazali's charge that philosophy leads to heresy, arguing point for point rather than dismissing the challenge. Reached medieval Europe in Latin translation and helped ignite the Scholastic debates that ran through Aquinas and beyond; the other half of an argument this list already has one side of.", aka: ["Tahafut al-Tahafut", "The Incoherence of Incoherence"] },
  { title: "A Tale of Love and Darkness", author: "Amos Oz", why: "A boy grows up in a book-crammed Jerusalem apartment in the last years of the British Mandate, watching his mother slide toward the depression that will end in her suicide when he is twelve — Oz's 2002 memoir of family, language, and the birth of Israel, translated into 28 languages and the standard entry point to the country's most internationally read secular literary voice.", aka: ["Sipur al ahava ve-hoshekh"] },
  { title: "Too Loud a Solitude", author: "Bohumil Hrabal", why: "For thirty-five years a Prague wastepaper compactor operator has been quietly rescuing rare books from the pulping machine, reading them by the light of the crushing press before the hydraulics take them — written in 1976 and circulated in samizdat for over a decade before its 1989 Czechoslovak publication, a single unbroken shout of a novella that Milan Kundera called the best work of the finest writer of his generation." },
  { title: "The Great Enigma: New Collected Poems", author: "Tomas Tranströmer", why: "Six decades of a psychologist-poet's spare, image-dense lyrics — Sweden's most important poet since the Second World War, and still writing and publishing after a 1990 stroke left him half-paralyzed and unable to speak. Won the 2011 Nobel Prize in Literature \"because, through his condensed, translucent images, he gives us fresh access to reality\"; translated into more than sixty languages.", aka: ["The Great Enigma"] },

  // Round 79 (2026-09-07, scheduled `daily-must-read-and-classic` task):
  // author-level scan across both lists found four more independent
  // founder/tradition gaps, all WebSearch-verified rather than trusted
  // from recall. Non-fiction: Auguste Comte's Course of Positive
  // Philosophy (Cours de philosophie positive, six volumes, 1830-1842) —
  // Durkheim, Weber, Marx, and Tocqueville are all already on this list,
  // but sociology's actual founder was missing; Comte coined the word
  // "sociology" itself, invented positivism, and laid out the "law of
  // three stages" the whole discipline grew out of. Cited here by its
  // standard English point of entry, Harriet Martineau's contemporary
  // condensed translation, the form in which most of the anglophone world
  // has actually read it since 1853. Edmund Husserl's Ideas: General
  // Introduction to Pure Phenomenology (Ideen, 1913) closes a founder gap
  // one level up from where this list already stood — Heidegger and
  // Sartre are both present, but phenomenology's own founder, whose
  // concepts of intentionality and the epoché both of them built directly
  // on top of, was not; same founder/successor pattern as Ghazali/Averroes
  // and Confucius/Xunzi in earlier rounds. James Clerk Maxwell's A
  // Treatise on Electricity and Magnetism (1873) closes the biggest
  // remaining gap in this list's physics cluster: Newton (mechanics),
  // Einstein (relativity), and Bohr/Heisenberg/Dirac/Schrödinger (quantum
  // mechanics) were all here, but electromagnetism — the field whose
  // equations Einstein himself said special relativity grew directly out
  // of, and which first showed light itself to be an electromagnetic
  // wave — had no founding text. Poetry: Wisława Szymborska's View with a
  // Grain of Sand: Selected Poems (the standard 1995 English translation,
  // by Stanisław Barańczak and Clare Cavanagh) closes the same kind of
  // gap Tranströmer's Sweden closed last round — Poland already had
  // Sienkiewicz (historical epic) and Lem (science fiction) but no poet,
  // despite Szymborska winning the 1996 Nobel "for poetry that with
  // ironic precision allows the historical and biological context to
  // come to light in fragments of human reality." All four clear the
  // Lindy/A-tier bar with room to spare; none were close calls or flagged
  // for Must Read promotion. Classic count: 434 → 438.
  { title: "The Positive Philosophy of Auguste Comte", author: "Auguste Comte", why: "The book that coined the word \"sociology\" and gave the nineteenth century the word \"positivism\" to go with it — six volumes (1830-1842) arguing that human thought passes through theological, metaphysical, and finally scientific stages, and that society itself could be studied with the same rigor as physics or chemistry. Read in English almost entirely through Harriet Martineau's own 1853 condensed translation, the edition that actually carried Comte's ideas into the anglophone world. The uncredited founder standing behind Durkheim, Weber, and Marx, all already on this list.", aka: ["Course of Positive Philosophy", "Cours de philosophie positive"] },
  { title: "Ideas: General Introduction to Pure Phenomenology", author: "Edmund Husserl", why: "The 1913 text that gave philosophy the tools — intentionality, the phenomenological reduction, \"bracketing\" the natural world to examine consciousness on its own terms — that Heidegger and Sartre would each build an entire body of work on top of. Husserl meant it as the first of three volumes; it was the only one he lived to publish. Phenomenology's actual founding document, standing behind two philosophers already on this list who are unreadable without it.", aka: ["Ideen", "Ideas"] },
  { title: "A Treatise on Electricity and Magnetism", author: "James Clerk Maxwell", why: "The 1873 work that unified electricity, magnetism, and light into a single electromagnetic field, and gave physics Maxwell's equations in their first fully worked-out form — the four relations that predicted radio waves before anyone had built a receiver to catch them. Einstein called Maxwell's work \"the most profound and the most fruitful\" of any since Newton, and said special relativity grew directly out of it. The founding text of a field this list's other physics — Newton, Einstein, Bohr, Heisenberg, Dirac, Schrödinger — had left conspicuously unclaimed." },
  { title: "View with a Grain of Sand: Selected Poems", author: "Wisława Szymborska", why: "A hundred poems chosen from across four decades, translated by Stanisław Barańczak and Clare Cavanagh in 1995 — small, exact, ironic meditations on ants, onions, a photograph from September 11th, the end of the world (which, she notes, keeps not happening on schedule). Won the 1996 Nobel Prize in Literature \"for poetry that with ironic precision allows the historical and biological context to come to light in fragments of human reality.\" Poland's poetic counterpart to Sienkiewicz's prose epic and Lem's science fiction, both already here." },

  // Round 80 (2026-09-08, scheduled `daily-must-read-and-classic` task):
  // author-level scan across both lists surfaced four more founder gaps —
  // the same founder/successor and founding-discipline pattern rounds 66,
  // 78, and 79 have been closing — all WebSearch-verified rather than
  // trusted from recall. Charles Sanders Peirce's "How to Make Our Ideas
  // Clear" (1878, Popular Science Monthly) closes the biggest one:
  // pragmatism's actual founder was missing even though both his direct
  // successors, William James and John Dewey, are already here — James
  // himself credited this essay by name as the paper that first stated
  // the pragmatic maxim, and named Peirce the founder of the tradition
  // James went on to make famous. Kurt Gödel's On Formally Undecidable
  // Propositions of Principia Mathematica and Related Systems (1931,
  // cited by the standard Dover edition, B. Meltzer's translation) closes
  // a parallel founder gap one level up in logic: Alan Turing is already
  // on this list, and his own founding paper on computability builds
  // directly on Gödel's incompleteness result. Franz Boas's The Mind of
  // Primitive Man (1911) does the same for American anthropology —
  // Malinowski, Lévi-Strauss, and Geertz are all present, but the
  // "Father of American Anthropology," who coined the modern
  // anthropological sense of "culture" and personally trained the
  // discipline's next generation (Mead, Benedict, Sapir, and Zora Neale
  // Hurston, already here as a novelist), was not. Jean Piaget's The
  // Origins of Intelligence in Children (1936) closes a psychology gap
  // distinct from the Freud/Jung psychoanalytic cluster already here:
  // developmental psychology had no founder at all, and Piaget's
  // four-stage model of how a child's reasoning builds itself is still
  // the reference point every later theory of cognitive development
  // argues with, not around — the same framing this list already gives
  // Clausewitz. All four clear the Lindy/A-tier bar with room to spare;
  // none were close calls or flagged for Must Read. Classic count:
  // 438 → 442.
  { title: "How to Make Our Ideas Clear", author: "Charles Sanders Peirce", why: "The 1878 Popular Science Monthly essay that first stated the pragmatic maxim — \"consider what effects, which might conceivably have practical bearings, we conceive the object of our conception to have\" — which William James, who made pragmatism famous, credited by name as the paper where it began, naming Peirce the tradition's founder. Both of Peirce's own direct successors, James and Dewey, are already on this list; the founder who set the maxim they each built a career on top of was not." },
  { title: "On Formally Undecidable Propositions of Principia Mathematica and Related Systems", author: "Kurt Gödel", why: "The 1931 proof that any formal system powerful enough to do arithmetic contains true statements it cannot prove from within itself — the incompleteness theorem, cited here by the standard Dover edition (B. Meltzer's translation, R.B. Braithwaite's introduction). Alan Turing's own founding paper on computability, already on this list, builds directly on this result; the founder standing behind him was not.", aka: ["On Formally Undecidable Propositions"] },
  { title: "The Mind of Primitive Man", author: "Franz Boas", why: "The 1911 book, developed from a lecture course, that took on the scientific racism of its era head-on and laid the groundwork for cultural relativism — the text that gave anthropology its modern sense of the word \"culture.\" Boas trained the next generation of American anthropologists almost personally (Margaret Mead, Ruth Benedict, Edward Sapir, and the novelist Zora Neale Hurston, already here, were all his students); the \"Father of American Anthropology\" standing behind Malinowski, Lévi-Strauss, and Geertz, all already on this list." },
  { title: "The Origins of Intelligence in Children", author: "Jean Piaget", why: "The 1936 study — built from painstaking observation of his own three children — that founded developmental psychology as a discipline: a four-stage account of how a child's reasoning about the world constructs itself, sensorimotor to formal operations, still the reference point every later theory of cognitive development argues with, not around. A different founding tradition from this list's existing psychoanalytic pair, Freud and Jung — psychology's other major founder, previously unrepresented.", aka: ["The Origin of Intelligence in the Child", "Origin of Intelligence in the Child"] },

  // Round 81 (2026-09-09, scheduled `daily-must-read-and-classic` task —
  // a concurrent session of a different scheduled task, `daily_novel_viz_feat`,
  // was independently running a data-quality/canon pass at the same time
  // and, writing after this block landed, correctly picked up the
  // sequence as "Round 82" below — see that block for Frost/Wiener/
  // Poincaré/Sacks; its own canon_books migration file happens to say
  // "round81" in its filename from before it saw this block, which is why
  // this round's canon_books/seed_book_list rows use a "_v2" source
  // suffix rather than the bare round81 string, to keep the two disjoint
  // batches distinguishable): continued the founder/successor gap
  // scan rounds 66, 78, 79, and 80 have been running, all four
  // WebSearch-verified before writing. B.F.
  // Skinner's Science and Human Behavior (1953, developed from his Harvard
  // lecture notes) closes a third psychology-founder gap alongside Piaget
  // (added last round) and the existing Freud/Jung pair: behaviorism was
  // psychology's other dominant twentieth-century tradition and had no
  // founder here at all. Carl Friedrich Gauss's Disquisitiones Arithmeticae
  // (1801, cited here by Arthur A. Clarke's standard English translation)
  // closes a gap that had nothing to do with a successor already being
  // present — one of history's most consequential mathematicians, the
  // book that organized number theory into a rigorous field of its own
  // and reconciled Fermat, Euler, Lagrange, and Legendre's scattered
  // results into one system, sat unrepresented on a list that already has
  // Euclid, Newton, Fibonacci, Gödel, and Turing. Léon Walras's Elements
  // of Pure Economics (1874) is the closest-textual-match gap of the four:
  // Carl Menger's own entry on this list already names Walras directly —
  // "alongside Jevons and Walras working independently in England and
  // France the same years, launched the marginal revolution" — as one of
  // the marginal revolution's three independent co-discoverers, but only
  // Menger himself had an entry; Walras went further than either,
  // building the first multi-equational general-equilibrium model of an
  // entire economy. (Alfred Marshall, the more obvious "missing
  // neoclassical founder" candidate and Keynes's own teacher at
  // Cambridge, was considered and rejected this round: his Principles of
  // Economics shares an exact English title with Menger's own entry
  // already on this list, and the lookup table keys strictly on
  // normalized title, so adding it would have silently overwritten
  // Menger's entry rather than coexisted with it — flagged here rather
  // than solved with a workaround, in case Stefano wants Marshall added
  // under a disambiguated title in a future round.) Georg Simmel's The
  // Philosophy of Money (1900) closes a sociology gap one level
  // upstream of an author already here the same way Comte stood behind
  // Durkheim/Weber/Marx and Husserl behind Heidegger/Sartre: Erving
  // Goffman's dramaturgical sociology, already on this list, draws
  // directly on Simmel's "formal sociology" and its study of the
  // fine-grained rituals of everyday interaction (Goffman's own "civil
  // inattention" traces straight back to Simmel), but the founder
  // standing behind him was absent. All four clear the Lindy/A-tier bar
  // with room to spare; none were close calls or flagged for Must Read.
  // Classic count: 442 → 446.
  { title: "Science and Human Behavior", author: "B.F. Skinner", why: "Developed from Skinner's Harvard lecture notes and published in 1953, the book that made the case for a science of behavior grounded in operant conditioning — reinforcement, punishment, and the shaping of conduct through consequence — rather than introspection or the unconscious. Recasts behavior as continuous with the rest of biology, drawing an explicit parallel between operant selection and Darwinian natural selection. Psychology's other major twentieth-century founding tradition, distinct from the Freud/Jung psychoanalytic cluster and last round's Piaget, previously unrepresented here." },
  { title: "Disquisitiones Arithmeticae", author: "Carl Friedrich Gauss", why: "Written when Gauss was twenty-one and published in 1801 (cited here by Arthur A. Clarke's standard English translation), the book that took the scattered number-theory results of Fermat, Euler, Lagrange, and Legendre and organized them into a single rigorous field with its own methods and objects, including the theory of congruences. One of the handful of books that can fairly be called the founding text of an entire branch of mathematics — on a list that already runs Euclid to Fibonacci to Gödel and Turing, this was the gap." },
  { title: "Elements of Pure Economics", author: "Léon Walras", why: "Published in 1874, three years after Jevons and Menger independently arrived at marginal utility, Walras went a step further than either: the first multi-equational model of general equilibrium, describing an entire economy — every market, every price — as one interlocking mathematical system. Carl Menger's own entry on this list names Walras directly as one of the marginal revolution's three independent co-discoverers; this closes the gap of naming him without including him.", aka: ["Éléments d'économie politique pure"] },
  { title: "The Philosophy of Money", author: "Georg Simmel", why: "A 1900 treatment of money as a cultural and psychological phenomenon, not just an economic one — how a pure medium of exchange reshapes value, freedom, alienation, and the texture of modern life. Founded what Simmel called \"formal sociology,\" the close study of the recurring shapes social interaction takes regardless of its content, which Erving Goffman's dramaturgical sociology, already on this list, builds on directly — Goffman's own concept of \"civil inattention\" descends straight from Simmel. The founder standing behind an already-present successor, same pattern as Comte behind Durkheim and Husserl behind Heidegger." },

  // Round 82 (2026-09-09, scheduled `daily_novel_viz_feat` task): this
  // round's scan started from a data-quality pass on the canon_books table
  // (a legacy 2026-07-17 bulk import had several rows with wrong authors —
  // film/stage adapters credited instead of the book's actual author, e.g.
  // "1984" attributed to "Michael Dean" and "The Master and Margarita" to
  // its stage adapter — corrupting search_canon's ranked results; fixed in
  // migration canon_books_fix_wrong_authors_and_dedupe, 8 rows deleted/5
  // corrected, canon_books 871 → 863 net of the cleanup). The same pass
  // then surfaced four more founder/major-author gaps, all WebSearch-
  // verified. Robert Frost's North of Boston (1914, his breakthrough
  // collection, published the same London trip that produced "The Road Not
  // Taken") closes a gap in American poetry: Whitman and Dickinson are
  // already here, but the twentieth century's other foundational American
  // poetic voice was missing. Norbert Wiener's Cybernetics: Or Control and
  // Communication in the Animal and the Machine (1948) closes an
  // information-theory/computing-founders gap the same way Round 80 closed
  // Turing's: Claude Shannon and von Neumann/Morgenstern are already on
  // this list, but cybernetics — the field that gave computing and biology
  // a shared vocabulary of feedback and control, and named the discipline
  // itself — had no founder here. Henri Poincaré's Science and Hypothesis
  // (1902) closes a philosophy-of-science/math-physics gap: the last major
  // bridge figure between Gauss's number theory (added last round) and
  // Einstein's relativity (already here), whose work on the three-body
  // problem anticipated chaos theory decades early. Oliver Sacks's The Man
  // Who Mistook His Wife for a Hat (1985) closes a gap in narrative
  // medicine one tier below this list's existing Frankl/Kalanithi
  // medical-memoir cluster: neurological case histories written for a
  // general reader, the book that made Sacks himself a household name. All
  // four clear the Lindy/A-tier bar with room to spare; none were close
  // calls or flagged for Must Read. Classic count: 446 → 450.
  { title: "North of Boston", author: "Robert Frost", why: "Frost's second collection, published in 1914 while he was living in England — the book that made his reputation, opening with \"Mending Wall\" and its \"good fences make good neighbors,\" and including \"Home Burial\" and \"After Apple-Picking.\" Blank-verse narrative and dramatic monologue rooted in New England speech and farm life, the register Frost would work in for the rest of his career. American poetry's other twentieth-century founding voice, alongside Whitman and Dickinson, both already here." },
  { title: "Cybernetics: Or Control and Communication in the Animal and the Machine", author: "Norbert Wiener", why: "The 1948 book that named the field and gave it its founding claim: that feedback and control could be studied as one mathematical subject whether the system in question was a thermostat, a nervous system, or a machine. Directly shaped the vocabulary information theory and computer science still use — Claude Shannon and von Neumann/Morgenstern, both already on this list, worked the adjacent and overlapping ground Wiener staked out here, but the founder who named it was previously unrepresented.", aka: ["Cybernetics"] },
  { title: "Science and Hypothesis", author: "Henri Poincaré", why: "A 1902 collection of essays on the philosophy of mathematics and physics — arguing that geometric axioms are conventions rather than empirical facts, and that scientific theories are chosen for convenience and fruitfulness, not proven true outright. Poincaré's own work on the three-body problem anticipated chaos theory by half a century, and Einstein read this book closely before 1905. The last major bridge figure between Gauss's number theory (added last round) and Einstein's relativity, already here, previously missing.", aka: ["La Science et l'Hypothèse"] },
  { title: "The Man Who Mistook His Wife for a Hat", author: "Oliver Sacks", why: "A 1985 collection of case histories from Sacks's neurology practice — agnosia, Tourette's, amnesia, phantom limbs — written for a general reader with a novelist's patience for the person behind the diagnosis, not just the syndrome. The book that made narrative medicine a genre general readers would seek out, and made Sacks himself a household name. Closes a gap one tier below this list's existing Frankl/Kalanithi medical-memoir cluster: clinical case histories rather than a single first-person illness narrative." },

  // Round 83 (2026-09-10, scheduled `daily_novel_viz_feat` task): continued the
  // founder/founding-text gap scan rounds 66, 78, 79, 80, 81, and 82 have been running,
  // this time targeting the physical sciences and computing specifically. Newton,
  // Einstein, Maxwell, Gödel, Turing, Wiener, Shannon, and von Neumann were all already
  // here, but thermodynamics, geology, and the first published computer program had no
  // founder at all. Sadi Carnot's Reflections on the Motive Power of Fire (1824) is the
  // founding text of thermodynamics outright — the reversible cycle, Carnot efficiency,
  // the seed of the second law — a full physics tradition missing alongside Newton,
  // Maxwell, and Einstein. Charles Lyell's Principles of Geology (1830–33) closes a
  // founder-behind-successor gap the same shape as Gauss/Wiener/Poincaré the last two
  // rounds: Darwin's On the Origin of Species is already on this list, Darwin carried
  // Lyell's first volume aboard the Beagle and called himself Lyell's disciple in
  // geology, and uniformitarianism — slow, continuous change over vast time — is the
  // ground Darwin's own argument for gradual evolution stands on. Ada Lovelace's 1843
  // Notes on the Analytical Engine (appended to her translation of Menabrea's memoir on
  // Babbage's unbuilt machine) contains the first published algorithm written for a
  // computer, a century before Turing — already here — formalized computability itself;
  // also the first woman added in this list's recent run of STEM founders (Skinner,
  // Gauss, Walras, Simmel, Frost, Wiener, Poincaré, and Sacks were all men). R.A.
  // Fisher's The Design of Experiments (1935) founded modern experimental statistics —
  // randomization, the null hypothesis, the "lady tasting tea" — a discipline with zero
  // representation here despite underpinning every empirical field this list already
  // touches. All four WebSearch-verified this session; none were close calls or flagged
  // for Must Read. Classic count: 450 → 454.
  { title: "Reflections on the Motive Power of Fire", author: "Sadi Carnot", why: "Published in Paris in 1824 and largely ignored in its own time, the book that founded thermodynamics as a field: Carnot asked how efficient a heat engine could ever be, and in answering introduced the reversible cycle, thermodynamic efficiency, and the seed of what would become the second law. Clapeyron's analytical restatement a decade later, and Clausius and Kelvin after him, all build on ground Carnot staked out first. A full physics tradition previously unrepresented alongside Newton, Maxwell, and Einstein, already on this list.", aka: ["Réflexions sur la puissance motrice du feu"] },
  { title: "Principles of Geology", author: "Charles Lyell", why: "A three-volume work published 1830–33 arguing that the Earth's surface was shaped by slow, continuous processes still observable today — uniformitarianism — rather than sudden catastrophe. Darwin carried the first volume aboard the Beagle, read it closely during the voyage, and called himself Lyell's disciple in geology; the vast, gradual timescale and the freedom from catastrophic change that Lyell argued for are the ground Darwin's own case for gradual evolution in On the Origin of Species, already here, stands on. The founder standing behind an already-present successor, same pattern as Gauss behind Poincaré and Simmel behind Goffman." },
  { title: "Notes on the Analytical Engine", author: "Ada Lovelace", why: "Appended in 1843 to Lovelace's translation of Luigi Menabrea's memoir on Charles Babbage's unbuilt Analytical Engine, her own notes — three times the length of the original text — include what is now recognized as the first published algorithm intended to run on a machine, and the insight that such a machine could manipulate any symbols, not just numbers. The paper stood alone as the only extended discussion of programming a computer for the next hundred years, a century before Turing, already on this list, formalized computability itself. The first woman among this list's recent run of STEM founders — Skinner, Gauss, Walras, Simmel, Frost, Wiener, Poincaré, and Sacks were all men.", aka: ["Sketch of the Analytical Engine"] },
  { title: "The Design of Experiments", author: "R.A. Fisher", why: "Published in 1935, the book that founded modern experimental statistics: randomization, replication, blocking, and Fisher's null-hypothesis test, illustrated with the now-famous \"lady tasting tea\" experiment. Fisher's insistence that randomly assigning treatments was the only way to license a valid test of significance became, in the decades after, the methodological baseline for agriculture, psychology, and medicine alike. A discipline — statistics itself — with no representation on this list at all despite underpinning every empirical field it already touches." },

  // Round 84 (2026-09-10, scheduled `daily-must-read-and-classic` task): a
  // fiction/non-fiction sweep this round found the fiction side essentially
  // saturated (world-literature and national-canon checks against Cervantes,
  // the Chinese Four Great Classical Novels, Genji-era Japan, Icelandic and
  // Latin American Nobel voices all came back already covered), so the round
  // stayed in non-fiction and closed four founder gaps in law, economics, and
  // economic sociology — a cluster this list had built up piecemeal (Hobbes,
  // Locke, Montesquieu, Rousseau, Beccaria for law/political theory; Smith,
  // Ricardo, Marx, Veblen, Schumpeter, Keynes, Hayek, Friedman, Menger,
  // Walras, von Neumann/Morgenstern for economics; Comte, Durkheim, Weber,
  // Simmel for sociology) without ever filling the seams between them. All
  // four WebSearch-verified before writing. William Blackstone's
  // Commentaries on the Laws of England (1765-69) is the gap this list's
  // political-theory and criminal-law shelf had been built around without
  // ever naming: the first attempt to state the entire body of English
  // common law as one rational system, the book American courts (including
  // the Supreme Court) still cite as the definitive pre-Revolutionary source
  // of common law, and the direct education of the same Founders whose
  // political philosophy (Locke's Two Treatises, already here) it sat beside
  // on every eighteenth-century American lawyer's shelf. Ronald Coase's The
  // Firm, the Market, and the Law (1988, collecting his 1937 "The Nature of
  // the Firm" and 1960 "The Problem of Social Cost") founded law-and-
  // economics and transaction-cost economics — Coase's own 1991 Nobel citation
  // is for exactly this — and sits at the same kind of unfilled intersection
  // von Neumann/Morgenstern's entry, already here, describes filling for
  // mathematics and economics: this list's law bench and its economics bench
  // had each stopped just short of the seam between them. Karl Polanyi's The
  // Great Transformation (1944) closes an economic-sociology gap one register
  // below Weber's Protestant Ethic and Veblen's Leisure Class, both already
  // here: Polanyi's argument that a "self-regulating market" is a historical
  // invention, not a natural state, and that treating land, labor, and money
  // as commodities inevitably triggers a social "double movement" of
  // self-protection, is the major twentieth-century counter-tradition to the
  // market-optimism running through this list's Smith-to-Friedman economics
  // shelf. Kenneth Arrow's Social Choice and Individual Values (1951) founded
  // social choice theory outright with Arrow's Impossibility Theorem — no
  // voting or preference-aggregation rule can satisfy even a modest set of
  // fairness conditions at once — the mathematical result Rawls's own
  // Must-Read-listed theory of justice has to reckon with when it tries to
  // aggregate individual preferences into a single social ranking, and the
  // rigorous, axiomatic counterpart to von Neumann/Morgenstern's game theory,
  // already here, applied to collective rather than strategic choice. None
  // were close calls or flagged for Must Read — all four are dense founding
  // texts read mainly by specialists, same tier as Gauss, Walras, and Simmel.
  // Classic count: 454 → 458.
  { title: "Commentaries on the Laws of England", author: "William Blackstone", why: "Printed in four volumes between 1765 and 1769, the first attempt to state the entire body of English common law as one coherent, rational system rather than a scattered pile of precedent. It shaped legal education on both sides of the Atlantic for over a century, and American courts — including the U.S. Supreme Court, in historical discussions to this day — still cite it as the definitive pre-Revolutionary statement of the common law the Founders inherited. John Locke's Two Treatises of Government, already on this list, gave the Founders their political philosophy; this was the legal textbook sitting next to it on the same shelf.", aka: ["Blackstone's Commentaries"] },
  { title: "The Firm, the Market, and the Law", author: "Ronald H. Coase", why: "A 1988 collection built around two papers that alone justified Coase's 1991 Nobel: \"The Nature of the Firm\" (1937), which asked why firms exist at all when markets could in principle coordinate everything, and answered with the cost of using the price mechanism itself — transaction costs; and \"The Problem of Social Cost\" (1960), which showed that when those costs are zero, it doesn't matter in efficiency terms who holds a given legal right, only that it's clearly assigned (what economists now call the Coase theorem). Founded law-and-economics as a field. This list's law bench (Blackstone, Beccaria, Locke, Montesquieu) and its economics bench (Smith through Friedman, von Neumann/Morgenstern) had each stopped just short of the seam between them; this closes it from the economics side." },
  { title: "The Great Transformation", author: "Karl Polanyi", why: "Published in 1944, the argument that a \"self-regulating market\" is not a natural state of affairs but a specific, historically recent invention — and a violent one, since it requires treating land, labor, and money as if they were commodities produced for sale, which they were never. Polanyi's \"double movement\" — market expansion provoking a social backlash that tries to protect itself from the market's own damage — became a standard lens for reading everything from the New Deal to the welfare state. The major twentieth-century counter-tradition to the market optimism running through this list's Smith-to-Friedman economics shelf, and the natural sociological neighbor to Weber's Protestant Ethic and Veblen's Leisure Class, both already here." },
  { title: "Social Choice and Individual Values", author: "Kenneth J. Arrow", why: "Published in 1951, the book that founded social choice theory with a single, devastating result now known as Arrow's Impossibility Theorem: no method of aggregating individual preferences into a collective ranking can simultaneously satisfy even a modest, seemingly uncontroversial set of fairness conditions — not for any voting system, not for any social welfare function. Recast an entire category of political and economic questions ('what does society as a whole prefer?') as a precise mathematical problem, one Rawls's own theory of justice, already on this list, has to work around when it tries to aggregate individual interests into a single principle of fairness. The axiomatic, collective-choice counterpart to von Neumann and Morgenstern's game theory, already here, which formalizes individual strategic choice instead." },

  // Round 85 (2026-09-11, scheduled `daily-must-read-and-classic` task): a
  // fresh fiction sweep (Mahfouz, Mishima, Pamuk, Vargas Llosa, Neruda,
  // Tagore, Soyinka, Adichie, Geertz, Gramsci, Kipling, Le Guin, Han Kang,
  // Ferrante, Knausgaard, Narayan) came back with every real candidate
  // already present on one list or the other — the last two rounds' read
  // that fiction is essentially saturated holds again, three rounds
  // running now. Stayed in non-fiction and found three more founder-tier
  // gaps, all WebSearch-verified before writing, none close calls or
  // flagged for Must Read (same tier as Coase/Polanyi/Arrow/Blackstone
  // last round — dense founding texts read mainly by specialists).
  // Fernand Braudel's The Mediterranean and the Mediterranean World in the
  // Age of Philip II (1949) closes a historiography-methodology gap this
  // list's deep bench of historians (Herodotus, Thucydides, Tacitus, Sima
  // Qian, Plutarch, Gibbon, Tuchman, Shirer) had never actually filled:
  // the Annales School and its founding method, the longue durée — history
  // written from geography and slow structural time downward, not from
  // kings and battles. Elinor Ostrom's Governing the Commons (1990) closes
  // the institutional-economics gap directly beside Coase's entry, added
  // last round: where Coase asks why firms exist instead of markets,
  // Ostrom asks how shared resources — forests, fisheries, irrigation
  // systems — get governed successfully without either the state or
  // privatization, overturning Garrett Hardin's "tragedy of the commons"
  // with case-by-case empirical fieldwork; she remains the only woman ever
  // to win the Nobel in Economic Sciences (2009). Thomas Schelling's The
  // Strategy of Conflict (1960) supplies the strategic layer this list's
  // game-theory bench was missing: von Neumann and Morgenstern, already
  // here, built the mathematical foundations of game theory, and Arrow,
  // added last round, applied its axiomatic rigor to collective choice —
  // Schelling is the one who turned it loose on real-world conflict and
  // deterrence (credible commitment, the value of limiting your own
  // options) against the backdrop of the nuclear arms race, work the 2005
  // Nobel committee cited directly. Classic count: 458 → 461.
  { title: "The Mediterranean and the Mediterranean World in the Age of Philip II", author: "Fernand Braudel", why: "Submitted to the Sorbonne in 1947 and published in two volumes in 1949, the book that founded the Annales School's signature method: history written in layers of time, from the near-motionless \"structures\" of geography and climate, through slow-moving social and economic cycles, down to the fast, individual events (battles, treaties, the reign of Philip II) that traditional history had always treated as the whole story. The longue durée — Braudel's term for that slowest layer — reshaped how historians in every field since have framed what actually causes change. This list's deep historiography bench (Herodotus, Thucydides, Tacitus, Sima Qian, Plutarch, Gibbon, Tuchman, Shirer) had chroniclers and analysts of events but no one arguing that events themselves are the least important thing to study.", aka: ["The Mediterranean", "La Méditerranée et le monde méditerranéen à l'époque de Philippe II"] },
  { title: "Governing the Commons", author: "Elinor Ostrom", why: "Published in 1990, a systematic, field-by-field rebuttal — Swiss alpine pastures, Japanese forests, Spanish irrigation communities, Maine lobster fisheries — of the assumption, formalized as Garrett Hardin's \"tragedy of the commons,\" that shared resources can only be saved by government regulation or private ownership. Ostrom showed communities repeatedly govern themselves successfully instead, and derived design principles (clear boundaries, monitoring, graduated sanctions, low-cost conflict resolution) for when that self-governance holds. Won her the 2009 Nobel Memorial Prize in Economic Sciences, the only woman to date to receive it, and sits directly beside Coase's entry, added last round, as institutional economics' other founding question: not just why firms exist instead of markets, but how commons survive without either.", aka: ["Governing the Commons: The Evolution of Institutions for Collective Action"] },
  { title: "The Strategy of Conflict", author: "Thomas C. Schelling", why: "Published in 1960 against the backdrop of the nuclear arms race, the book that turned game theory from von Neumann and Morgenstern's mathematical foundations, already on this list, into a working theory of real-world strategy: credible commitment, the paradoxical value of limiting your own options, and why uncertain retaliation can deter more effectively than certain retaliation. Schelling's own 2005 Nobel citation, shared with Robert Aumann, was \"for having enhanced our understanding of conflict and cooperation through game-theory analysis\" — this book, named directly. The applied, strategic counterpart to Arrow's axiomatic Social Choice and Individual Values, added last round: one formalizes how a group should choose, the other how adversaries actually do." },

  // Round 86 (2026-09-13, scheduled `daily-must-read-and-classic` task): a
  // fresh fiction sweep (Halldór Laxness, Imre Kertész, José Saramago,
  // Doris Lessing, Alice Munro, Nadine Gordimer) confirmed saturation a
  // fourth consecutive round — every candidate checked was already present.
  // Stayed in non-fiction and, rather than continuing to fill seams inside
  // the law/economics/sociology/historiography clusters the last two
  // rounds worked (Blackstone/Coase/Polanyi/Arrow, Braudel/Ostrom/
  // Schelling), found three disciplines with literally zero representation
  // anywhere on either list and closed each with its founding text. All
  // three WebSearch-verified and collision-checked (normalized title+aka
  // match against both files) before writing; none were close calls.
  // Marshall McLuhan's Understanding Media (1964) founded media studies
  // outright — a list that studies how ideas spread and persuade (Paine's
  // Common Sense, Bourdieu's Distinction, both already here) had never
  // once asked what the channel itself does to the message. Jane Jacobs's
  // The Death and Life of Great American Cities (1961) founded modern
  // urbanism as a critique of mid-century "urban renewal" orthodoxy — the
  // New York Times called it "perhaps the most influential single work in
  // the history of town planning" — closing a gap next to this list's
  // deep economics/sociology/political-theory bench that had never
  // actually included the discipline of city planning itself. John Snow's
  // On the Mode of Communication of Cholera (1855) is credited as the
  // founding act of epidemiology: tracing the 1854 Soho cholera outbreak
  // to a single contaminated pump by map and count, against a medical
  // establishment still blaming "bad air," at a time this list already had
  // anatomy (Vesalius) and physiology (Harvey) but no population-level
  // science of disease at all. McLuhan and Jacobs, unlike Blackstone/
  // Coase/Braudel-tier specialist founders, are both broadly read and
  // still actively cited outside their home disciplines — closer in
  // register to Silent Spring, The Souls of Black Folk, and The Feminine
  // Mystique, all Must Read — flagged here for Stefano's own review as
  // possible Must Read promotions rather than self-promoted, per the
  // standing default that S-tier calls remain his. Classic count: 461 → 464.
  { title: "Understanding Media: The Extensions of Man", author: "Marshall McLuhan", why: "Published in 1964 around the line that outlived the book itself — \"the medium is the message\" — the work that founded media studies as a discipline by arguing the channel a message travels through reshapes a society more than the content it carries; McLuhan's insistence that print, radio, and television are active forces, not neutral pipes, anticipated the internet decades before it existed. A discipline with zero representation on a list that already studies how ideas spread and persuade (Paine's Common Sense, Bourdieu's Distinction) but had never asked what the medium itself does.", aka: ["Understanding Media"] },
  { title: "The Death and Life of Great American Cities", author: "Jane Jacobs", why: "Published in 1961 by a writer with no formal training in city planning or economics, a direct assault on the mid-century urban-renewal orthodoxy that was bulldozing dense, mixed-use neighborhoods in the name of progress; Jacobs argued a city's safety and vitality come from sidewalks, short blocks, and constant eyes on the street, not superblocks and towers-in-a-park. The New York Times called it \"perhaps the most influential single work in the history of town planning,\" and it helped end Robert Moses's decades-long reign over New York's built environment. Urban planning as a discipline had zero representation on this list despite economics, sociology, and political theory all being deeply covered." },
  { title: "On the Mode of Communication of Cholera", author: "John Snow", why: "A London physician's 1855 monograph (expanding a slimmer 1849 pamphlet), tracing the 1854 Soho cholera outbreak street by street to a single contaminated water pump on Broad Street, at a time when the medical establishment still blamed disease on foul air (\"miasma\") rather than contaminated water. Snow's map-and-count method — settled on evidence, not theory, down to having the pump handle removed — is credited as the founding act of epidemiology, a population-level science of disease distinct from Vesalius's anatomy and Harvey's physiology, both already on this list, and with no representation of its own until now." },

  // Round 87 (2026-09-14, scheduled `daily_novel_viz_feat` task): last round
  // closed three total-discipline gaps (media studies, urban planning,
  // epidemiology); this round found three more in the same vein — visual
  // art and the built environment had no representation at all despite
  // this list's deep coverage of literary/cultural criticism (Sontag,
  // Benjamin, Said, Bourdieu). All three WebSearch-verified and
  // collision-checked (grep across both classic.ts and must-read.ts, title
  // + author) before writing; none were close calls. E.H. Gombrich's The
  // Story of Art (1950) is art history's own founding survey text — over
  // eight million copies sold, still in print in a 16th edition, the book
  // most art historians name as their own point of entry into the
  // discipline — and this list had literary criticism and aesthetics
  // (Sontag, Benjamin) but never a history of art itself. Christopher
  // Alexander's A Pattern Language (1977) founded a whole methodology —
  // cataloging the built environment, town to bedroom, as 253 reusable
  // "patterns" — whose influence jumped straight out of architecture into
  // software (Ward Cunningham has said it directly inspired the first
  // wiki, and it's the acknowledged root of the "design patterns"
  // vocabulary every working programmer now uses); architecture as a
  // discipline had zero representation next to this list's deep urbanism/
  // economics/sociology bench (Jacobs, added last round, critiques city
  // planning from the street level, but nothing here addressed design
  // methodology itself). John Berger's Ways of Seeing (1972, adapted from
  // his own BBC series) is the rare case of a second entry in a
  // Benjamin-adjacent cluster earning its place independently: it opens by
  // restating Benjamin's own argument on-camera, then takes it somewhere
  // Benjamin never did — advertising, oil painting as property, and the
  // essay that gave "the male gaze" its name — and is now the more widely
  // assigned and read of the two in visual-culture courses; kept distinct
  // from Benjamin by design, same precedent as this list's existing
  // Ramayana/Mahabharata and Bhagavad Gita split. Classic count: 464 → 467.
  { title: "The Story of Art", author: "E.H. Gombrich", why: "First published in 1950 by Phaidon and now in its 16th edition with over eight million copies sold in more than thirty languages, the survey that made art history legible to a general reader for the first time — chronological, illustrated, and deliberately free of academic jargon, originally written with a teenage reader in mind. Still the book most working art historians name as the one that first opened the discipline to them. This list runs deep on criticism and aesthetics (Sontag, Benjamin, Bourdieu) but had never once covered the history of art itself." },
  { title: "A Pattern Language: Towns, Buildings, Construction", author: "Christopher Alexander", why: "Published in 1977 with Sara Ishikawa and Murray Silverstein, an attempt to catalog the entire built environment, from the layout of a town down to the placement of a bedroom window, as 253 discrete, reusable design \"patterns.\" Architects were ambivalent about seeing their craft reduced to a formula, but the book's influence jumped straight out of architecture: Ward Cunningham has said it directly inspired the first wiki (the technology behind Wikipedia), and it's the acknowledged root of the \"design patterns\" vocabulary in software engineering. Architecture as a discipline had zero representation on a list with deep urbanism, economics, and sociology coverage.", aka: ["A Pattern Language"] },
  { title: "Ways of Seeing", author: "John Berger", why: "Adapted from Berger's own 1972 BBC series, a set of concise essays arguing that how we look at images — paintings, advertisements, the nude female body — is never neutral but shaped by history, ownership, and power; the essay that gave \"the male gaze\" its name. It opens by restating Walter Benjamin's argument on mechanical reproduction, already on this list, then extends it somewhere Benjamin never went — property, advertising, and gender — and fifty years on remains the more widely assigned entry point into visual-culture studies of the two." },

  // Round 88 (2026-09-15, scheduled `daily_novel_viz_feat` task): the last
  // three rounds closed five total-discipline gaps in a row (media studies,
  // urban planning, epidemiology, art history, architecture) by working
  // outward from this list's existing criticism/aesthetics cluster (Sontag,
  // Benjamin, Bourdieu, Berger, Gombrich). This round closes three more,
  // none adjacent to that cluster. All three WebSearch-verified and
  // collision-checked (grep across both classic.ts and must-read.ts, title
  // + author) before writing; none were close calls or flagged for Must
  // Read — same specialist-founder register as the Blackstone/Coase/
  // Braudel/McLuhan run, not the broader-audience Silent Spring/Feminine
  // Mystique tier. André Bazin's What Is Cinema? (essays written 1943–58,
  // collected in French 1958–62, translated to English 1967/71) founded
  // film theory and directly trained the French New Wave — its critics
  // (Truffaut, Godard, Rohmer, Rivette) all wrote for Bazin's own Cahiers
  // du Cinéma before ever picking up a camera. Cinema, arguably the
  // twentieth century's dominant art form, had zero representation despite
  // this list's deep literary and visual-art criticism bench, and despite
  // three entries already here (Schindler's Ark, Life of Pi, The English
  // Patient) being partly defined by their own Oscar-winning adaptations.
  // Frederick Winslow Taylor's The Principles of Scientific Management
  // (1911) founded management as a discipline of systematic study —
  // "Taylorism" reorganized factory floors within a decade and fathered
  // Fordist assembly-line production — closing a gap next to this list's
  // deep economics bench (Smith through Friedman, Coase, Ostrom, added two
  // rounds ago), which had the firm's external market behavior covered but
  // never its internal organization of work. Halford Mackinder's
  // Democratic Ideals and Reality (1919), expanding his 1904 Royal
  // Geographical Society paper, founded geopolitics as a discipline
  // distinct from Braudel's historical geography and Humboldt's
  // exploration narrative, both already here — the Heartland Theory it
  // introduced is still the reference point Kissinger, Brzezinski, and
  // Mearsheimer all argue with or from a century later. Classic count:
  // 467 → 470.
  { title: "What Is Cinema?", author: "André Bazin", why: "A posthumous four-volume French collection (Qu'est-ce que le cinéma?, 1958–1962) of essays Bazin wrote between 1943 and his death in 1958 as co-founder of the magazine Cahiers du Cinéma, condensed into two English volumes translated by Hugh Gray in 1967 and 1971. Argued for cinema's realism — deep focus and the long take preserving the ambiguity of real space and time, against Soviet montage's manipulation of it — and trained the critics-turned-directors of the French New Wave directly, since Truffaut, Godard, Rohmer, and Rivette all wrote for him at Cahiers before ever picking up a camera. This list runs deep on literary and visual-art criticism (Sontag, Benjamin, Berger, Gombrich) and now media theory (McLuhan), but had never once addressed cinema itself.", aka: ["Qu'est-ce que le cinéma?"] },
  { title: "The Principles of Scientific Management", author: "Frederick Winslow Taylor", why: "Published in 1911 by a mechanical engineer turned efficiency consultant, the book that founded management as a subject of systematic study rather than inherited shop-floor custom: break a job into its component motions, time each one, replace rule-of-thumb with measurement, then redesign the task before asking the worker to do it faster. \"Taylorism\" reorganized factory floors worldwide within a decade and became the direct ancestor of Fordist assembly-line production and every subsequent management-science and industrial-engineering discipline — as well as the target of decades of labor criticism for reducing workers to interchangeable parts, a tension the book itself never resolves. This list's deep economics bench (Smith through Friedman, Coase, Ostrom) had the firm's external market behavior covered but never its internal organization of work." },
  { title: "Democratic Ideals and Reality", author: "Halford J. Mackinder", why: "Published in 1919 as Mackinder's expansion of his 1904 Royal Geographical Society paper \"The Geographical Pivot of History,\" written to press the Paris Peace Conference delegates to weigh geography as seriously as Woodrow Wilson's idealism; introduced the Heartland Theory and its own three-line dictum — whoever rules East Europe commands the Heartland, whoever rules the Heartland commands the World-Island, whoever rules the World-Island commands the world. The founding text of geopolitics as a discipline distinct from historical geography (Braudel, already here) or exploration narrative (Humboldt, already here): a systematic argument that physical geography sets the board international power is played on, still the reference point Kissinger, Brzezinski, and Mearsheimer all argue with or from a century later.", aka: ["Democratic Ideals and Reality: A Study in the Politics of Reconstruction"] },

  // Round 89 (2026-09-16, scheduled `daily_novel_viz_feat` task): this
  // list's art-history bench had grown deep by round 88 — Vasari
  // (biographical/anecdotal, round 48), Gombrich (survey/general-reader,
  // round 87), Berger (ideology critique, round 87), Bazin (cinema, round
  // 88) — but every one of those approaches the object from outside its
  // form or through a single author's synthesis. It never had iconology:
  // the method of reading a painting's symbolic content layer by layer,
  // which is what most art-history undergraduates are actually taught
  // first. Erwin Panofsky's Studies in Iconology (1939) is that method's
  // founding text — the tripartite scheme (pre-iconographic description,
  // iconographic analysis, iconological interpretation) that every later
  // art-historical reading of symbolism, from Panofsky's own Warburg
  // Institute circle onward, still starts from. Separately, this list's
  // economics bench (Smith through Friedman, Coase, Ostrom, Taylor added
  // last round) is entirely secular and either classical/neoclassical or
  // institutionalist — it had no representative of economics argued from
  // moral or aesthetic conviction against industrial capitalism itself.
  // John Ruskin's Unto This Last closes that gap from a completely
  // different angle than Marx (already here): four essays serialized in
  // Cornhill Magazine in 1860, cut short after four issues by the
  // backlash, then collected as a book by Smith, Elder & Co. in 1862,
  // arguing wealth divorced from justice and human welfare isn't wealth
  // at all. Its afterlife outran its reception: Gandhi read it on a train
  // from Johannesburg to Durban in 1904, called it the book that most
  // transformed his life, paraphrased it into Gujarati as Sarvodaya
  // ("the welfare of all"), and built an ashram on its principles the
  // same year — a direct chain from a single Victorian essay collection
  // to twentieth-century nonviolent political economy. Both WebSearch-
  // verified (Panofsky's publication year and tripartite method; Ruskin's
  // serialization/book dates and the Gandhi chain, independently
  // corroborated across sources) and collision-checked (grep across both
  // classic.ts and must-read.ts, title + author) before writing; neither
  // was a close call or flagged for Must Read — specialist-founder
  // register, same as Bazin/Taylor/Mackinder last round rather than the
  // broader-audience tier. Classic count: 470 → 472.
  { title: "Studies in Iconology", author: "Erwin Panofsky", why: "Published in 1939 by Oxford University Press after Panofsky fled Nazi Germany for Princeton, the book that founded iconology as art-historical method: a three-step reading of a work first as pure form (pre-iconographic description), then as recognizable subject matter drawing on literary sources (iconographic analysis), and finally as a symptom of the underlying beliefs, philosophy, or worldview that produced it (iconological interpretation). Grew out of Panofsky's training under Aby Warburg in Hamburg, and became the method every subsequent symbolic reading of a painting — what does this fruit, this gesture, this particular shade of blue actually mean — still works from, whether it cites Panofsky by name or not. This list's art-history bench already runs biography (Vasari), general survey (Gombrich), ideology critique (Berger), and cinema (Bazin), but had never once addressed the actual method of reading a picture's symbolic content.", aka: ["Studies in Iconology: Humanistic Themes in the Art of the Renaissance"] },
  { title: "Unto This Last", author: "John Ruskin", why: "Four essays serialized in Cornhill Magazine starting August 1860, cut short after the fourth issue by a backlash fierce enough that Ruskin's own father begged him to stop, then collected as a book by Smith, Elder & Co. in 1862 — a direct attack on classical political economy's premise that a market of purely self-interested actors produces the general good, arguing instead that \"there is no wealth but life\" and that value divorced from justice and human welfare isn't value at all. Widely considered a commercial and critical failure in its own time; its real influence arrived decades later when Gandhi read it on an overnight train from Johannesburg to Durban in 1904, called it the single book that most transformed his life, and paraphrased it into Gujarati as Sarvodaya (\"the welfare of all\") the same year — the direct intellectual root of Gandhian economics. This list's deep economics bench (Smith through Friedman, Coase, Ostrom, Taylor) runs classical, neoclassical, and institutionalist; Ruskin is its only entry arguing from moral and aesthetic conviction against industrial capitalism itself, a different axis entirely from Marx's revolutionary critique, already here.", aka: ["Unto This Last: Four Essays on the First Principles of Political Economy"] },

  // Round 90 (2026-09-18, scheduled `daily_novel_viz_feat` task): two more
  // founder-of-a-sub-discipline gaps, both verified against a list already
  // 472 entries deep. Music theory looked closed by round 87's Guido of
  // Arezzo comment ("closes music theory's total absence from this list"),
  // but Guido's Micrologus (c. 1025-26) is notation and pedagogy — how pitch
  // gets written down and taught to choirboys — not harmonic theory. Nothing
  // here addressed the theory of chords and keys itself. Jean-Philippe
  // Rameau's Traité de l'harmonie réduite à ses principes naturels (1722)
  // is that theory's founding text: the first systematic argument that a
  // chord's identity reduces to its root regardless of inversion, and that
  // the tonic-subdominant-dominant cadence is the physical consequence of
  // the overtone series rather than a stylistic convention — the basis of
  // "functional harmony" that dominated Western composition for the next
  // three centuries and still underlies how harmony is taught today. A full
  // 700 years and a different axis from Guido, the same relationship
  // Panofsky (method) has to Vasari (biography) within art history two
  // rounds ago. Separately, probability had exactly one entry (R.A. Fisher,
  // 20th-century statistical inference) and no representative of its
  // classical, pre-statistical founding — Pierre-Simon Laplace's Essai
  // philosophique sur les probabilités (1814), the accessible essay he
  // wrote as the introduction to his own technical Théorie analytique des
  // probabilités (1812), gave probability its classical definition
  // (favorable cases over total possible cases) and argued it was reasoned
  // uncertainty rather than a property of the world — the tradition Fisher's
  // frequentist statistics later broke from, not extended. Both WebSearch-
  // verified (Rameau's publication date and functional-harmony legacy;
  // Laplace's 1814 date, its relationship to the 1812 technical treatise,
  // and its classical-probability definition, independently corroborated
  // across sources) and collision-checked (grepped both classic.ts and
  // must-read.ts for title and author before writing) — neither present,
  // neither a close call for Must Read. Classic count: 472 → 474.
  { title: "Treatise on Harmony", author: "Jean-Philippe Rameau", why: "Published in Paris in 1722 as Traité de l'harmonie réduite à ses principes naturels, the book that founded functional harmony: Rameau's central claim is that a chord's identity is fixed by its root regardless of which note sits on the bottom (an inversion is still the same chord), and that the tonic-subdominant-dominant cadence isn't a stylistic habit but a consequence of the overtone series itself — the first attempt to ground music theory in acoustic science rather than inherited counterpoint rules. Codified the principles of tonality that governed Western composition for the next three centuries and remains the starting point for how harmony is taught today. A different axis from this list's only prior music-theory entry, Guido of Arezzo's Micrologus (notation and pedagogy, c. 1025) — 700 years apart and addressing entirely different questions.", aka: ["Traité de l'harmonie réduite à ses principes naturels", "Treatise on Harmony Reduced to Its Natural Principles"] },
  { title: "A Philosophical Essay on Probabilities", author: "Pierre-Simon Laplace", why: "Published in 1814 as the accessible introduction to Laplace's own technical Théorie analytique des probabilités (1812), distilling decades of work into the classical definition of probability still taught first in every introductory course: the ratio of favorable cases to all equally possible cases. Argued that probability is not a property of the world but a measure of human ignorance — \"the theory of probabilities is, at bottom, nothing more than common sense reduced to calculation\" — the classical, pre-statistical tradition that R.A. Fisher's frequentist statistics (already on this list) later broke from rather than extended. Closes probability theory's near-total absence from this list's hard-science and mathematics cluster, which otherwise runs Euclid through Gauss, Poincaré, and Gödel.", aka: ["Essai philosophique sur les probabilités", "A Philosophical Essay on Probability"] },

  // Round 91 (2026-09-18, scheduled `daily-must-read-and-classic` task): two
  // more total-absence founding-text gaps, both distinct from this list's
  // adjacent normative-philosophy and medicine shelves. Jurisprudence — the
  // analytic question of what a legal rule actually IS — had zero
  // representation, even though normative political philosophy (what power
  // ought to look like) is thick here: Two Treatises, The Social Contract,
  // On Liberty, The Federalist Papers. H.L.A. Hart's The Concept of Law
  // (Oxford, 1961) is the founding text of modern legal positivism's
  // dominant form, replacing Austin's command theory with the primary/
  // secondary-rules framework and the "rule of recognition" — still the
  // shared reference point every subsequent jurisprudence debate (Dworkin's
  // rights thesis, Raz's authority thesis, the natural-law revival) argues
  // with or against. Separately, this list's deep medicine bench —
  // Hippocrates' clinical observation, Vesalius's anatomy, Harvey's
  // physiology, Snow's epidemiology — had never once addressed immunology
  // or vaccination. Edward Jenner's An Inquiry into the Causes and Effects
  // of the Variolae Vaccinae (1798, published at his own expense after the
  // Royal Society balked at the underlying paper) is that founding text:
  // twenty-three case studies establishing that cowpox exposure confers
  // smallpox immunity, founding vaccination as a practice and immunology as
  // a field in one stroke — the word "vaccine" itself derives from vacca,
  // Latin for cow, in direct tribute — and the root of the campaign that
  // ended with smallpox declared eradicated worldwide in 1980, still the
  // only human disease ever eliminated this way. Both WebSearch-verified
  // (Hart's 1961 date and primary/secondary-rules framework; Jenner's 1798
  // date, case count, and the immunology/vaccinology founding claim,
  // independently corroborated across sources) and collision-checked
  // (grepped both classic.ts and must-read.ts for both titles and both
  // authors — zero hits before writing). Neither a close call for Must
  // Read — specialist-founder register, same as Rameau/Laplace last round.
  // Classic count: 474 → 476.
  { title: "The Concept of Law", author: "H.L.A. Hart", why: "Published by Oxford University Press in 1961, the book that replaced John Austin's command theory of law — rules as the sovereign's threats backed by force — with a framework built on rules of two kinds: primary rules that impose obligations, and secondary rules (of recognition, change, and adjudication) that let a legal system identify, update, and enforce its own primary rules. The resulting \"rule of recognition\" became the shared starting point every later jurisprudence debate — Dworkin's rights-based challenge, Raz's authority thesis, the natural-law revival — argues with or against. This list's political philosophy is thick with the normative question of how power ought to be organized (Two Treatises, The Social Contract, On Liberty, The Federalist Papers), but had nothing addressing the analytic question underneath all of them: what a legal rule actually is." },
  { title: "An Inquiry into the Causes and Effects of the Variolae Vaccinae", author: "Edward Jenner", why: "Published at Jenner's own expense in 1798, after the Royal Society had declined to print the underlying paper as too remarkable to credit without further evidence: twenty-three case studies documenting that deliberate infection with cowpox (variolae vaccinae) reliably protected against subsequent smallpox exposure. Founded vaccination as a medical practice and immunology as a field of study in a single stroke — the word \"vaccine\" itself derives from vacca, Latin for cow, in direct tribute to this work — and set in motion the two-century campaign that ended with the World Health Organization declaring smallpox eradicated worldwide in 1980, the only human disease ever eliminated this way. This list's medicine shelf runs anatomy (Vesalius), physiology (Harvey), and epidemiology (Snow); nothing until now addressed how the body can be made to defend itself against a disease before it strikes.", aka: ["An Inquiry into the Causes and Effects of the Variolae Vaccinae, a Disease Discovered in Some of the Western Counties of England, Particularly Gloucestershire, and Known by the Name of the Cow Pox", "Inquiry into the Causes and Effects of the Variolae Vaccinae"] },

  // Round 92 (2026-09-18, scheduled `daily_novel_viz_feat` task): two more
  // total-absence founding-text gaps, in fields adjacent to but distinct
  // from ones already thick on this list. Geology's only entry, Lyell's
  // Principles of Geology (round 55), is Charles Lyell's uniformitarianism —
  // the Earth shaped by slow, continuous processes over vast time, the
  // ground Darwin's gradualism stands on. Nothing here represented the
  // 20th century's actual tectonic revolution: how and why the continents
  // themselves move. Alfred Wegener's Die Entstehung der Kontinente und
  // Ozeane (1915) is that founding text — noticing that South America's and
  // Africa's coastlines fit together like torn paper, and building a full
  // case (matching fossils, rock strata, and mountain ranges across now-
  // separated continents) for a single ancient supercontinent, Pangaea,
  // that broke apart and drifted. Wegener's mechanism was wrong (he
  // proposed tidal and centrifugal forces too weak to move continents, the
  // objection that got his theory rejected by most geologists by 1930) and
  // the book sat discredited for three decades until 1960s seafloor-
  // spreading evidence vindicated the observation, if not the mechanism, as
  // plate tectonics — a different axis entirely from Lyell's gradualism,
  // and closer kin to Copernicus (right conclusion, contested for
  // generations before the evidence caught up) than to a gap this list's
  // existing hard-science founder-text pattern already covers. Separately,
  // archaeology as a discipline — not history (textual/documentary) or
  // anthropology (cultural/social), both deep here, but the practice of
  // reading the buried material past itself — had zero representation.
  // Flinders Petrie's Methods and Aims in Archaeology (1904) is that
  // founding methodological text: written by the excavator who, working
  // predynastic Egyptian cemetery sites at Naqada and Diospolis Parva in the
  // 1890s, worked out that ordering pottery styles by gradual stylistic
  // change (sequence dating, the direct ancestor of modern seriation) let a
  // site be dated relative to others even with no written records at all —
  // then wrote this book to formalize careful stratigraphic recording and
  // systematic method for the whole field, in an era when most contemporary
  // digs were still closer to treasure-hunting. Widely credited as the
  // father of Egyptian archaeology and, through this book specifically, as
  // the figure who turned excavation from antiquarian looting into a
  // repeatable scientific method. Both WebSearch-verified (Wegener's 1915
  // date, the Pangaea/continental-fit case, the mechanism-rejection-then-
  // 1960s-vindication arc; Petrie's 1904 date, the sequence-dating/seriation
  // method, and his standing as Egyptian archaeology's founding
  // methodologist, independently corroborated across sources) and
  // collision-checked (grepped both classic.ts and must-read.ts for both
  // titles and both authors — zero hits before writing). Neither a close
  // call for Must Read — specialist-founder register, same as Hart/Jenner
  // last round. Classic count: 476 → 478.
  { title: "The Origin of Continents and Oceans", author: "Alfred Wegener", why: "Published in 1915 as Die Entstehung der Kontinente und Ozeane, the book that first argued South America and Africa were once joined — their coastlines fit like torn paper, and matching fossils, rock strata, and mountain ranges cross what is now open ocean — because all the continents once sat together in a single landmass, Pangaea, that broke apart and drifted to its present configuration. Wegener's proposed mechanism (tidal and centrifugal forces) was too weak to actually move continents, the objection that got the theory rejected by most geologists within fifteen years; the book sat discredited until 1960s seafloor-spreading evidence vindicated the observation as plate tectonics, decades after Wegener's own death on a Greenland ice sheet expedition in 1930. This list's only prior geology entry, Lyell's Principles of Geology, argues that slow uniform processes shape the Earth over time; this is a different question entirely — why the continents themselves are not fixed.", aka: ["Die Entstehung der Kontinente und Ozeane", "The Origin of Continents and Oceans: Four Revised Editions"] },
  { title: "Methods and Aims in Archaeology", author: "W.M. Flinders Petrie", why: "Published in 1904, the book in which the excavator who spent the 1890s digging predynastic Egyptian cemeteries at Naqada and Diospolis Parva formalized what he had worked out in the field: that ordering thousands of pottery fragments by gradual stylistic change — sequence dating, the direct ancestor of modern seriation — let a site's relative chronology be reconstructed even with no written records at all. This book turns that field technique into a general statement of method: systematic stratigraphic recording, controlled excavation, and treating artifacts as dateable evidence rather than curiosities to be pulled from the ground, at a time when most contemporary digs were closer to organized treasure-hunting. Petrie is widely credited as the father of Egyptian archaeology on the strength of this shift; closes archaeology's total absence from a list that already runs deep on history (Herodotus, Thucydides, Gibbon, Braudel) and anthropology (Boas, Lévi-Strauss, Geertz) without ever once covering the discipline of reading the buried past itself.", aka: ["Methods & Aims in Archaeology"] },

  // Round 93 (2026-09-19, scheduled `daily_novel_viz_feat` task): two more
  // total-absence gaps, both surprising given how deep this list's adjacent
  // shelves already run. Probability had grown a real bench this year —
  // Laplace's classical definition (round 90), Fisher's frequentist
  // statistics (round 83) — but zero representation of the third major
  // school: Bayesian inference, updating a prior belief in light of new
  // evidence rather than counting favorable-over-total cases (Laplace) or
  // rejecting a null hypothesis (Fisher). Thomas Bayes's An Essay towards
  // Solving a Problem in the Doctrine of Chances, read to the Royal Society
  // on 23 December 1763 and published in Philosophical Transactions that
  // same year — two years after Bayes's own death, edited for publication by
  // his friend Richard Price — contains the theorem that gives the whole
  // school its name. A genuinely different axis from both existing
  // probability entries, not a refinement of either: Laplace's 1814 essay
  // and Fisher's 1935 Design of Experiments both treat probability as a
  // property of repeated trials or possible-outcome counting; Bayes/Price
  // treat it as a degree of belief that gets revised by evidence, the
  // premise every modern Bayesian statistics, machine-learning classifier,
  // and spam filter still runs on. Separately, biology's taxonomy — the
  // actual discipline of naming and classifying life, not evolution
  // (Darwin, already here) or genetics (Mendel, already here) — had zero
  // representation. Carl Linnaeus's Systema Naturae, first published in
  // 1735 as an 11-page folio and expanded across ten editions, is that
  // founding text; the 10th edition (1758) specifically is the one the
  // International Commission on Zoological Nomenclature still recognizes as
  // the official starting point of zoological binomial nomenclature — every
  // species name written as "Genus species" today (Homo sapiens included)
  // descends directly from the naming convention Linnaeus fixed there. Both
  // WebSearch-verified (Bayes/Price's 1763 date and Royal Society reading;
  // Linnaeus's 1735 first edition and the 10th edition's 1758 status as
  // zoological nomenclature's formal starting point, independently
  // corroborated across sources) and collision-checked (grepped both
  // classic.ts and must-read.ts for both titles, both authors, and "Bayes"/
  // "Linnaeus" bare — zero hits before writing). Neither a close call for
  // Must Read — specialist-founder register, same as Wegener/Petrie last
  // round. Classic count: 478 → 480.
  { title: "An Essay towards Solving a Problem in the Doctrine of Chances", author: "Thomas Bayes", why: "Read to the Royal Society on 23 December 1763 and published in Philosophical Transactions that same year, two years after Bayes's own death — his friend Richard Price edited the manuscript for publication and added his own introduction and appendix. Contains the theorem, now bearing Bayes's name, for updating the probability of a hypothesis as new evidence arrives, rather than treating probability as a fixed ratio of favorable-to-total cases (Laplace, already on this list) or a basis for rejecting a null hypothesis in repeated trials (Fisher, already on this list). A third, genuinely distinct school of probability sharing this list's shelf with the other two, and the direct ancestor of Bayesian statistics and the probabilistic reasoning behind modern spam filters and machine-learning classifiers." },
  { title: "Systema Naturae", author: "Carl Linnaeus", why: "First published in 1735 as an eleven-page folio and expanded across ten editions over Linnaeus's lifetime, the work that founded modern biological taxonomy: a hierarchical classification of nature into kingdoms, classes, orders, genera, and species, and the source of the two-part \"Genus species\" naming convention (binomial nomenclature) used for every living thing named since. The 10th edition (1758) specifically is the one the International Commission on Zoological Nomenclature still recognizes as zoological nomenclature's official starting date. This list's biology shelf runs evolution (Darwin) and genetics (Mendel) but had never once addressed the prior, more basic question both of those disciplines assume an answer to: what a species is and how it gets named.", aka: ["Systema Naturae per Regna Tria Naturae"] },

  // Round 94 (2026-09-19, scheduled `daily_novel_viz_feat` task): two more
  // total-absence gaps, both hiding in plain sight next to a superficially
  // similar entry already here. Claude Shannon's own A Mathematical Theory
  // of Communication (1948, above) covers information theory — the bit,
  // channel capacity, redundancy — but this list had nothing on the
  // separate field Shannon also founded: cryptography as a mathematical
  // discipline rather than an art of ad hoc ciphers. Communication Theory
  // of Secrecy Systems began life as a classified 1945 Bell Labs memo ("A
  // Mathematical Theory of Cryptography"), was declassified, and reached
  // print in the Bell System Technical Journal in October 1949 — proving,
  // among other results, that only a key as long and random as the message
  // itself (the one-time pad) can be truly unbreakable, and giving
  // cryptanalysis a mathematical foundation for the first time. Historians
  // of the field treat 1949 as the hinge between "classical" cryptography
  // (substitution, transposition, hand ciphers) and the modern discipline
  // every subsequent public-key and computational-security result builds
  // on. A second entry by an author already on this list, but judged
  // independently per this list's own merit-not-quota standard: a distinct
  // paper, a distinct founding claim, four years apart in origin from the
  // 1948 paper it sits beside. Separately, this list's substantial media-
  // theory and art-criticism shelf (Benjamin, McLuhan, Berger, Bazin,
  // Gombrich) had never once included the founding text of photography
  // itself as a medium — only Benjamin's essay about what mechanical
  // reproduction (photography included) does to art's aura. William Henry
  // Fox Talbot's The Pencil of Nature, issued in six fascicles between 1844
  // and 1846, was the first commercially published book illustrated with
  // photographs — 24 hand-pasted calotype prints alongside Talbot's own
  // account of inventing the process, historically compared in significance
  // to the Gutenberg Bible for extending mechanical reproduction from text
  // to image. Both WebSearch-verified (Shannon's 1945 classified memo, 1949
  // BSTJ publication, and one-time-pad/perfect-secrecy result; Talbot's
  // 1844–46 serial publication, calotype process, and status as the first
  // commercially published photographically illustrated book, independently
  // corroborated across sources) and collision-checked (grepped both
  // classic.ts and must-read.ts for both titles, both authors, and
  // "secrecy"/"Talbot" bare — zero hits before writing). Neither a close
  // call for Must Read — specialist-founder register, same as Bayes/
  // Linnaeus last round. Classic count: 480 → 482.
  { title: "Communication Theory of Secrecy Systems", author: "Claude Shannon", why: "Begun as a classified Bell Labs memorandum in 1945 (\"A Mathematical Theory of Cryptography\"), declassified and published in the Bell System Technical Journal in October 1949. Proves, among other results, that a cipher can only be truly unbreakable if its key is as long and as random as the message itself — the one-time pad — putting cryptanalysis on a mathematical footing for the first time and marking the hinge historians of the field point to between classical, ad hoc cipher-craft and modern cryptography. A distinct paper and a distinct founding claim from Shannon's own A Mathematical Theory of Communication, already on this list — that one founded information theory; this one founded cryptography as a mathematical discipline, judged independently on its own merit rather than excluded for sharing an author." },
  { title: "The Pencil of Nature", author: "William Henry Fox Talbot", why: "Issued in six fascicles between 1844 and 1846, the first commercially published book illustrated with photographs — 24 calotype prints, each pasted in by hand, accompanying Talbot's own account of inventing the process and his case for what it could be used for. Historians of printing have compared its significance to the Gutenberg Bible for doing to the image what movable type had done to text three centuries earlier. This list's media-theory and art-criticism shelf (Benjamin, McLuhan, Berger, Bazin, Gombrich) runs deep on what photography and mechanical reproduction mean, but had never once included the founding text of photography as a medium itself." },

  // Round 95 (2026-09-20, scheduled `daily-must-read-and-classic` task):
  // continued round 94's flagged-but-unpursued candidates (topology,
  // meteorology/oceanography/cartography) with a keyword sweep across both
  // files (topology, meteorology, oceanography, cartography, Mercator,
  // Ptolemy, Mendeleev, periodic, Analysis Situs — all zero hits) before
  // researching. Four titles, closing four independent total-absence gaps.
  // Chemistry: this list's shelf ran Boyle's negative critique of the
  // Aristotelian four-element theory (1661) and Lavoisier's founding of
  // systematic nomenclature and mass conservation (1789), but had nothing
  // on the single organizing idea every chemistry class still opens with.
  // Mendeleev's periodic table first appeared in the March 1869 preface to
  // Osnovy Khimii (The Principles of Chemistry, published in two parts,
  // 1869 and 1871) — and unlike earlier groupings of elements, Mendeleev
  // left deliberate gaps for elements not yet discovered and predicted
  // their properties in advance; gallium, scandium, and germanium were all
  // found within his own lifetime matching those predictions closely.
  // Earth science: oceanography had zero representation despite this
  // list's geology (Lyell), plate tectonics (Wegener), and archaeology
  // (Petrie) all being present. Matthew Fontaine Maury's The Physical
  // Geography of the Sea (1855) is the first systematic account of ocean
  // circulation, winds, and depth, built from a decade of mining ships'
  // logbooks — credited with founding oceanography as a discipline, its
  // pilot charts measurably shortened Atlantic crossings, and its Atlantic
  // seabed profile first showed a transatlantic telegraph cable was
  // physically feasible. Cartography: this list's only prior Ptolemy
  // contact was via Galileo's Dialogue (Ptolemaic astronomy on trial), but
  // Ptolemy's own Geography (Geographia, c. 150 CE) — the sole cartographic
  // treatise to survive intact from antiquity — had no representation of
  // its own. Rather than simply drawing a map, Ptolemy set out a method:
  // latitude/longitude coordinates for more than 8,000 named places and
  // three alternative projections for flattening a curved Earth, precise
  // enough that a reader who had never seen the original map could redraw
  // it from the text alone; lost to Western Europe for a millennium, then
  // rediscovered and copied by the hundreds after a Byzantine manuscript
  // reached Florence around 1400, printed editions shaped Columbus's own
  // sense of the globe before 1492. Mathematics: closes topology's total
  // absence from a cluster running Euclid (geometry), Al-Khwarizmi
  // (algebra), Gauss (number theory), and Gödel (incompleteness). Henri
  // Poincaré's Analysis Situs (1895) is the paper in which Poincaré set out,
  // in his own stated words, to found a wholly new branch of mathematics —
  // introducing the fundamental group and homology as tools for telling
  // spaces apart by shape rather than measurement, riddled with gaps its
  // own author had to patch across five supplements over the next decade,
  // but the program it set (classify spaces by what survives continuous
  // deformation) still defines algebraic topology. A second entry by an
  // author already here (Science and Hypothesis, round 79), judged
  // independently per this list's merit-not-quota standard — the same call
  // made for Shannon's second entry last round: that book is Poincaré's
  // philosophy of science, this is the actual mathematics he did, a wholly
  // distinct contribution under a distinct title. All four WebSearch-
  // verified (Mendeleev's March 1869 preface and predictive gaps; Maury's
  // 1855 publication and "father of oceanography" standing; Ptolemy's
  // >8,000-place coordinate system and c. 150 CE date; Poincaré's 1895
  // publication and founding role in algebraic topology) and
  // collision-checked (grepped both files for all four titles, both aka
  // sets, and all four authors' surnames — zero hits before writing). None
  // a close call for Must Read — specialist-founder register, same
  // calibration as every round since 88. Classic count: 482 → 486.
  { title: "The Principles of Chemistry", author: "Dmitri Mendeleev", why: "Published in two parts (1869, 1871) as Osnovy Khimii, the chemistry textbook whose March 1869 preface contains the first published periodic table — Mendeleev grouped the 63 then-known elements by atomic weight and recurring chemical properties, then went further than any predecessor by leaving deliberate gaps for elements not yet discovered and predicting their properties in advance; gallium, scandium, and germanium were all found within his own lifetime, matching his predictions closely. This list's chemistry shelf already runs Boyle's negative critique of the four-element theory and Lavoisier's founding of systematic nomenclature and mass conservation, but had nothing on the single organizing principle every chemistry class still opens with.", aka: ["Osnovy Khimii", "Osnovy khimii"] },
  { title: "The Physical Geography of the Sea", author: "Matthew Fontaine Maury", why: "Published in 1855 by a U.S. Navy officer who spent a decade mining thousands of ships' logbooks for wind and current observations, distilled here into the first systematic account of ocean circulation, winds, and depth — the book credited with founding oceanography as a discipline, and with pilot charts that measurably shortened Atlantic crossings by weeks. Maury also mapped the Atlantic seabed profile that first demonstrated a transatlantic telegraph cable was physically feasible. Closes oceanography's total absence from a list whose earth-science shelf runs geology (Lyell), plate tectonics (Wegener), and archaeology (Petrie), but had never once addressed the sea itself as a subject of systematic study." },
  { title: "Geography", author: "Ptolemy", why: "Composed around 150 CE in Alexandria, the only cartographic treatise to survive intact from antiquity — rather than simply drawing a map, Ptolemy set out a method: latitude and longitude coordinates for more than 8,000 named places, three alternative ways to project a curved Earth onto a flat page, and instructions precise enough that a reader who had never seen the original map could redraw it without ever laying eyes on it. Lost to Western Europe for a thousand years, then rediscovered and copied by the hundreds after a Byzantine Greek manuscript reached Florence around 1400; printed editions shaped Columbus's own sense of the globe's size before his 1492 voyage. This list's only prior contact with Ptolemy runs through Galileo's Dialogue Concerning the Two Chief World Systems, already here (Ptolemaic astronomy on trial) — the founding text of scientific cartography itself had no representation of its own.", aka: ["Geographia", "Cosmographia", "Ptolemy's Geography"] },
  { title: "Analysis Situs", author: "Henri Poincaré", why: "Published in 1895 in the Journal de l'École Polytechnique, the paper in which Poincaré set out, in his own stated words, to found a wholly new branch of mathematics — introducing the fundamental group and homology as tools for telling spaces apart by their shape rather than their measurements. Riddled with gaps its own author had to patch across five supplements over the following decade, but the program it set — classify spaces by what survives continuous deformation — still defines algebraic topology today. A second entry by an author already on this list (Science and Hypothesis, round 79), judged independently on its own merit rather than excluded for sharing a byline, the same standard applied to Shannon's second entry last round: that book is Poincaré's philosophy of science, this is the actual mathematics he did, a wholly distinct contribution. Closes topology's total absence from this list's mathematics cluster, which otherwise runs Euclid's geometry, Al-Khwarizmi's algebra, Gauss's number theory, and Gödel's incompleteness." },

  // Round 96 (2026-09-21, daily_novel_viz_feat / search-bar-to-viz task):
  // spot-checked the physics/chemistry shelf (already deep — Newton,
  // Einstein, Bohr, Heisenberg, Dirac, Schrödinger, Maxwell, Boyle,
  // Lavoisier, Mendeleev) against a list of major names outside fiction's
  // usual orbit and found three genuine total-absence gaps, each closing a
  // distinct thematic hole rather than duplicating coverage already here.
  // All three WebSearch-verified (Curie's 1903 Sorbonne thesis / 1904
  // English publication; Faraday's 1839/1844/1855 three-volume span;
  // Boltzmann's 1896/1898 two-part Vorlesungen) and collision-checked
  // (grepped classic.ts and must-read.ts for all three titles, all aka
  // spellings, and all three authors' surnames — zero hits before writing).
  { title: "Radioactive Substances", author: "Marie Curie", why: "Marie Curie's doctoral thesis, defended at the Sorbonne in 1903 — the first doctorate awarded to a woman in France — and published in English translation as a book in 1904. Coined the term \"radioactivity\" itself, proved it to be an atomic (not chemical or molecular) property shared across elements, and documented the isolation of polonium and radium. Curie went on to become the first person ever awarded two Nobel Prizes, in two different sciences (Physics 1903, Chemistry 1911). This list's physics/chemistry shelf runs Newton, Maxwell, Boltzmann, Boyle, Lavoisier, and the full quantum-mechanics founders (Bohr, Heisenberg, Dirac, Schrödinger) — every one of them a man, and none addressing radioactivity, the discovery that opened the door to nuclear physics those later entries build on.", aka: ["Radio-active Substances", "Recherches sur les substances radioactives"] },
  { title: "Experimental Researches in Electricity", author: "Michael Faraday", why: "Collected across three volumes published in 1839, 1844, and 1855, gathering the 29 numbered \"series\" of papers Faraday read to the Royal Society between 1831 and 1852 — the record of the experiments that discovered electromagnetic induction, established the laws of electrolysis, and introduced the field concept later generations would call \"lines of force.\" Faraday had no formal mathematical training and worked entirely by careful, patient experiment; it was Maxwell, already here via A Treatise on Electricity and Magnetism, who took Faraday's field concept and gave it its full mathematical form three decades later. Where Maxwell's Treatise is the theory, this is the experimental foundation the theory was built to explain — closes a gap in a shelf that otherwise jumps straight from Newton's mechanics to Maxwell's completed electromagnetism with nothing on how electromagnetism was actually discovered." },
  { title: "Lectures on Gas Theory", author: "Ludwig Boltzmann", why: "Published in two parts as Vorlesungen über Gastheorie (1896, 1898), the definitive statement of the statistical-mechanical view of heat: that temperature and pressure are nothing but the aggregate statistics of vast numbers of colliding molecules, and that entropy itself is a measure of probability, formalized in the equation (S = k log W) engraved on Boltzmann's own tombstone. Fiercely disputed in his lifetime by physicists who still doubted atoms were real, a dispute Boltzmann did not live to see resolved — he died in 1906, a few years before Einstein's 1905 paper on Brownian motion supplied the decisive experimental confirmation. This list's physics shelf covers classical mechanics (Newton), electromagnetism (Faraday, Maxwell), relativity (Einstein), and quantum theory (Bohr, Heisenberg, Dirac, Schrödinger) — statistical mechanics, the bridge between them and thermodynamics, had no representation at all.", aka: ["Vorlesungen über Gastheorie", "Vorlesungen ueber Gastheorie"] },

  // Round 97 (2026-09-21, daily-must-read-and-classic task): continued the
  // gap-scan against the medicine shelf (anatomy/Vesalius,
  // physiology/Harvey, epidemiology/Snow, immunology/Jenner, genetics/
  // Mendel all present) and found germ theory and bacteriology itself --
  // the causal mechanism epidemiology and immunology both work around
  // without ever naming -- totally absent (zero hits for Pasteur, Koch,
  // "germ theory", "bacteria", "microbiology" across both files before
  // writing). Also closed round 95's twice-flagged, still-open meteorology
  // gap. All three WebSearch-verified (Pasteur's 30 April 1878 Academy of
  // Medicine lecture and its direct influence on Lister's antisepsis;
  // Koch's 24 March 1882 Berlin Physiological Society presentation, the
  // Koch's-postulates methodology, and his 1905 Nobel Prize; Howard's
  // December 1802 Askesian Society lecture, 1803 publication, and explicit
  // debt to Linnaeus's nomenclature) and collision-checked (grepped both
  // files for all three titles, all aka spellings, both authors' surnames,
  // and "Luke Howard"/"Askesian" -- zero hits before writing).
  { title: "The Germ Theory and Its Applications to Medicine and Surgery", author: "Louis Pasteur", why: "Delivered to the French Academy of Medicine on 30 April 1878 in Pasteur's own name and that of collaborators Joubert and Chamberland, the lecture that turned germ theory from a disputed hypothesis into settled medical doctrine — arguing, against a medical establishment still largely wedded to spontaneous generation and miasma, that specific microorganisms cause specific diseases and can be tracked, cultured, and killed. Joseph Lister read the published lecture and used it to justify doubling down on carbolic-acid antisepsis in his own wards against his own critics, driving surgical infection rates down within years. This list's medicine shelf runs anatomy (Vesalius), physiology (Harvey), epidemiology (Snow), and immunology (Jenner) — every one of them describing, mapping, or empirically defeating disease without ever naming the causal agent behind it; this is the lecture that named it.", aka: ["La théorie des germes et ses applications à la médecine et à la chirurgie", "Germ Theory and Its Applications to Medicine and Surgery"] },
  { title: "The Aetiology of Tuberculosis", author: "Robert Koch", why: "Presented to the Berlin Physiological Society on 24 March 1882 and published the same year, the paper identifying Mycobacterium tuberculosis as the specific cause of a disease then killing roughly one in seven people across Europe — and, more consequentially, setting out what became known as Koch's postulates: the organism must be found in every case of the disease, isolated in pure culture, and reproduce the disease when introduced into a healthy host. Where Pasteur's germ theory lecture, already here, established that specific microbes cause specific diseases in general, Koch's postulates gave that claim a testable method, still the baseline standard for proving a microorganism causes a disease. Won Koch the 1905 Nobel Prize in Physiology or Medicine and founded bacteriology as a rigorous, replicable discipline rather than a set of suggestive observations.", aka: ["Die Ätiologie der Tuberkulose", "Die Aetiologie der Tuberkulose", "The Etiology of Tuberculosis"] },
  { title: "On the Modification of Clouds", author: "Luke Howard", why: "Read to London's Askesian Society in December 1802 and published in 1803 by a working pharmacist with no formal scientific training, proposing — explicitly modeled on the binomial nomenclature of Linnaeus's Systema Naturae, already on this list — a Latin classification for cloud shapes: cirrus, cumulus, stratus, and nimbus, with compound forms like cirrostratus and cumulonimbus describing the transitions between them. Adopted across Western Europe within a decade and still, essentially unchanged, the classification system meteorologists use today; Goethe wrote a poem in Howard's honor, and Turner and Constable both credited it with sharpening how they painted skies. Closes this list's total absence of meteorology as a discipline of its own, flagged and left open across the last two rounds, distinct from its nearest earth-science neighbors oceanography (Maury) and cartography (Ptolemy), both already here.", aka: ["Essay on the Modification of Clouds", "Essay on the Modifications of Clouds", "On the Modifications of Clouds"] },

  // Round 98 (2026-09-22, daily_novel_viz_feat / search-bar-to-viz task):
  // this list's law shelf runs domestic/municipal law deep -- Blackstone's
  // common law, Hart's legal philosophy, Beccaria's criminal law, Locke and
  // Montesquieu's political theory -- but had zero representation of law
  // *between* states, the body of doctrine governing war, peace, treaties,
  // and sovereignty itself. Separately, the geopolitics shelf ran
  // Mackinder's land-power Heartland Theory (round 88) with no counterpart
  // from the sea-power school that shaped the exact same pre-WWI arms race
  // from the opposite theoretical direction -- a natural pairing left half
  // finished. Both total-absence gaps (zero hits for "Grotius"/"De Jure
  // Belli"/"Law of War and Peace" and "Mahan"/"Sea Power" across both files
  // before writing), both WebSearch-verified (Grotius's De Jure Belli ac
  // Pacis, written in Loevestein prison and published in Paris in 1625,
  // and its standing -- contested with Gentili and Suárez, noted honestly
  // below rather than overclaimed -- as international law's founding text;
  // Mahan's The Influence of Sea Power upon History, 1660-1783, published
  // by Little, Brown and Co. in 1890 while Mahan was president of the US
  // Naval War College, and its direct influence on the pre-WWI naval
  // buildup).
  { title: "De Jure Belli ac Pacis", author: "Hugo Grotius", why: "Begun during Grotius's imprisonment at Loevestein Castle for his role in a Dutch religious-political dispute, finished after his 1621 escape smuggled out in a book chest, and published in Paris in 1625 during his subsequent exile — a systematic attempt to ground the law between sovereign states, war, peace, and treaties alike, in natural law and reason rather than any single nation's authority or religious doctrine. Often called the founding text of international law (a title historians also credit, in part, to earlier figures like Gentili and Suárez, whose own work Grotius drew on), and the direct ancestor of the Geneva and Hague conventions centuries later. This list's law shelf already runs deep on domestic law — Blackstone's common law, Hart's legal philosophy, Beccaria's criminal law — but had nothing on the law that claims to bind nations to each other.", aka: ["On the Law of War and Peace", "De Iure Belli ac Pacis", "The Law of War and Peace"] },
  { title: "The Influence of Sea Power upon History, 1660-1783", author: "Alfred Thayer Mahan", why: "Published in 1890 by Little, Brown and Co. while Mahan was president of the US Naval War College, distilling his own lecture course into the argument that command of the sea, not land armies, had decided the fate of great powers since the age of sail — Britain's global reach was built on it, and any nation with imperial ambitions needed a battle fleet to match. Read closely in Berlin, London, Tokyo, and Washington alike, and credited with directly shaping the pre-WWI naval arms race, above all Wilhelmine Germany's own fleet-building program. This list's geopolitics shelf already runs Mackinder's land-power Heartland Theory (round 88) — the sea-power school Mahan founded is the argument Mackinder's own theory was partly written against, and the two, together, are the discipline's two founding, opposed answers to the same question.", aka: ["The Influence of Sea Power Upon History", "Influence of Sea Power upon History"] },

  // Round 99 (2026-09-24, scheduled `daily-must-read-and-classic` task):
  // this list's scientific-revolution astronomy arc runs Copernicus
  // (heliocentrism proposed, 1543), Galileo (heliocentrism tried, 1632),
  // and Kepler (elliptical orbits, 1609), flanking Newton's Principia
  // (already here) -- but every one of those four stops at the solar
  // system, and nothing on this list addresses astronomy past it. Edwin
  // Hubble's decade of work at Mount Wilson Observatory proved spiral
  // nebulae were separate galaxies far beyond the Milky Way and
  // established the velocity-distance relation now called Hubble's Law --
  // the observation that the universe itself is expanding, and the
  // empirical bedrock the Big Bang model was later built on. A
  // total-absence gap (zero hits for "Hubble", "nebulae", "expanding
  // universe", and "redshift" across both files before writing),
  // WebSearch-verified (1936 Yale University Press publication as part of
  // the Silliman Memorial Lectures series; the extragalactic-distance and
  // velocity-distance findings it synthesizes) and collision-checked
  // (grepped both files for the title, its author, and all alternate
  // spellings -- zero hits before writing). Also ran a fresh fiction sweep
  // (Lispector and Ferrante specifically re-checked against this list's
  // existing entries and prior rounds' notes) and found the fiction side
  // still saturated, consistent with every round since 76 -- stayed in
  // non-fiction. Not a close call for Must Read -- specialist-founder
  // register, same calibration as every round since 88. Classic count:
  // 494 → 495.
  { title: "The Realm of the Nebulae", author: "Edwin Hubble", why: "Published in 1936 by Yale University Press as part of Hubble's Silliman Memorial Lectures, distilling a decade of observational work at Mount Wilson Observatory into a book-length case that the spiral \"nebulae\" long assumed to be nearby gas clouds were in fact separate galaxies far beyond the Milky Way, and that their recession velocities rise with their distance -- the relation now called Hubble's Law, and the first direct observational evidence that the universe itself is expanding. The empirical bedrock the Big Bang model would later be built on. This list's scientific-revolution astronomy arc already runs Copernicus (heliocentrism proposed, 1543), Galileo (heliocentrism tried, 1632), and Kepler (elliptical orbits, 1609), flanking Newton's Principia -- every one of them stops at the solar system; nothing here had ever addressed astronomy past it.", aka: ["Realm of the Nebulae"] },

  // Round 100 (2026-09-26, daily-must-read-and-classic task): this list's
  // biology/medicine shelf runs anatomy (Vesalius), physiology (Harvey),
  // evolution (Darwin), and genetics (Mendel) -- four foundational
  // accounts of living bodies -- but never once addressed the question
  // underneath all of them: what a living thing is actually built from at
  // the smallest visible scale. Robert Hooke's Micrographia (1665),
  // published under the Royal Society's own imprimatur, is where the word
  // "cell" itself was coined -- Hooke sliced a sheet of cork, examined it
  // under a compound microscope he built and ground himself, and likened
  // the box-like compartments he saw to the small rooms ("cells") monks
  // slept in, two centuries before cell theory made that structure the
  // basic unit of life. A total-absence gap (zero hits for "Hooke",
  // "Micrographia", and "cell theory" across both files before writing --
  // the 14 case-insensitive hits for "Anning" checked first and ruled out
  // as false-positive substring matches inside ordinary words like
  // "planning", not Mary Anning, before treating paleontology as a
  // separate candidate). WebSearch-verified (1665 publication and Royal
  // Society imprimatur; the cork observation and "cell" coinage; Samuel
  // Pepys's diary entry calling it the most ingenious book he had ever
  // read) and collision-checked (grepped both files for the title and its
  // alternate spellings -- zero hits before writing). Not a close call
  // for Must Read -- specialist-founder register, same calibration as
  // every round since 88. Classic count: 495 → 496.
  { title: "Micrographia", author: "Robert Hooke", why: "Published in 1665 under the Royal Society's own imprimatur, the first major work of microscopy and scientific illustration in English -- oversized fold-out engravings, most famously a foot-long flea, drawn from what Hooke saw through microscopes he built and ground himself. Examining a thin slice of cork, Hooke noticed rows of tiny box-like compartments and likened them to the small rooms, or \"cells,\" that monks slept in -- the first use of the word \"cell\" for a biological structure, two centuries before cell theory made it the basic unit of life. Samuel Pepys bought a copy the day it appeared and stayed up past two in the morning reading it, calling it in his diary the most ingenious book he had ever read. This list's biology/medicine shelf already runs anatomy (Vesalius), physiology (Harvey), evolution (Darwin), and genetics (Mendel) -- four accounts of living bodies that never once addressed what those bodies are actually built from at the smallest visible scale.", aka: ["Micrographia: or some Physiological Descriptions of Minute Bodies made by Magnifying Glasses with Observations and Inquiries thereupon", "Micrographia: Some Physiological Descriptions of Minute Bodies"] },
  // Round 101 (2026-09-28, daily-must-read-and-classic task): round 81's
  // own header comment (2026-09-09) flagged a specific, unresolved gap --
  // Alfred Marshall's Principles of Economics, "the more obvious 'missing
  // neoclassical founder' candidate and Keynes's own teacher at
  // Cambridge," was considered and rejected that round for a purely
  // mechanical reason: its title is identical to Carl Menger's own entry,
  // already here (added round 81 itself), and this list's lookup table
  // keys strictly on normalized title -- adding Marshall under that exact
  // title would have silently overwritten Menger's entry rather than
  // coexisted with it. Re-confirmed the collision still stands (grepped
  // "Marshall" across both files -- only the round-81 flag and an
  // unrelated Marshall McLuhan entry came up) and resolved it the way
  // round 81's own note invited: Marshall's book was published in 1890
  // under its genuine full title, Principles of Economics: An
  // Introductory Volume -- not an invented disambiguation, but the actual
  // title page wording, confirmed against the Internet Archive scan of
  // the first edition and every subsequent reprint listing. Used here as
  // the entry's primary title, distinct enough from Menger's bare
  // "Principles of Economics" to coexist in the lookup table. WebSearch-
  // verified (1890 first edition, London: Macmillan; the book's eight
  // editions through a final 1920 revision; Marshall's Cambridge
  // professorship, 1885-1908, and Keynes as his student there; the
  // "scissors" metaphor for supply and demand). Not a close call for Must
  // Read -- foundational-textbook register, the same calibration round 81
  // used for Menger and Walras. Classic count: 496 -> 497.
  { title: "Principles of Economics: An Introductory Volume", author: "Alfred Marshall", why: "Published in 1890 by Macmillan under its full original title and revised through eight editions until 1920, the dominant economics textbook in the English-speaking world for a generation and the founding text of what became known as the Cambridge School. Marshall gave supply and demand curves the graphical form still taught today, arguing that asking whether value is governed by utility or cost of production is like asking which blade of a pair of scissors does the cutting -- a synthesis of the classical, cost-side tradition and the marginalist, utility-side one this list's Smith-to-Menger-to-Walras economics bench had each argued from one side of but never reconciled in a single text. Also introduced price elasticity of demand and consumer surplus as working tools of economic analysis. Taught political economy at Cambridge from 1885 to 1908, where John Maynard Keynes, already here via The General Theory, was his student. Flagged as a real gap in round 81's own header comment but held back that round only by a title collision with Carl Menger's entry, already here; resolved using the book's genuine 1890 title rather than an artificial workaround.", aka: ["Marshall's Principles of Economics"] },
  // Round 102 (2026-09-29, Daily_novel_viz_feat task): architecture on
  // this list ran Vitruvius (round 49, De Architectura -- antiquity's
  // theory), Palladio (round 51, I Quattro Libri -- the Renaissance
  // pattern-book tradition), and Christopher Alexander (A Pattern
  // Language, 1977) -- but nothing in the 400 years between them, a gap
  // that skips over the single most consequential architectural movement
  // of that whole span: 20th-century modernism. Le Corbusier's Vers une
  // architecture (1923) is that movement's founding manifesto -- essays
  // first serialized in L'Esprit Nouveau, the journal Le Corbusier
  // co-founded, then collected into a book published in Paris the same
  // year. Coined the movement's most quoted line, "a house is a machine
  // for living in" (une maison est une machine a habiter), and argued
  // that engineers' grain silos and ocean liners -- built with no
  // aesthetic pretension -- already embodied the honest functional form
  // architecture itself had lost under centuries of applied ornament.
  // Directly shaped the Bauhaus and the International Style that
  // followed, and Alexander's own 1977 Pattern Language was itself a
  // reaction against the movement this book founded -- the target of
  // that reaction was never represented here until now. Zero hits for
  // "Le Corbusier", "Gropius", "Bauhaus", or "modernis[t/m] architecture"
  // across both files before writing -- confirmed genuine total-absence
  // gap. WebSearch-verified (1923 Paris publication under the French
  // title; L'Esprit Nouveau serialization; the "machine for living in"
  // line; English translation as Towards a New Architecture, 1927, and
  // as Toward an Architecture, 2007). Not a Must Read close call --
  // manifesto/treatise register, same calibration as Vitruvius's and
  // Palladio's own Classic placement. Classic count: 497 -> 498.
  { title: "Toward an Architecture", author: "Le Corbusier", why: "Published in Paris in 1923 as Vers une architecture, collecting essays Le Corbusier had first serialized in L'Esprit Nouveau, the journal he co-founded -- modernist architecture's founding manifesto, arguing that grain elevators, factories, and ocean liners, built by engineers with no aesthetic pretension, already achieved the honest functional clarity architecture itself had lost under centuries of applied ornament. Coined the movement's most quoted line, \"a house is a machine for living in\" (une maison est une machine a habiter). Translated into English as Towards a New Architecture in 1927 and reissued in a fresh translation as Toward an Architecture in 2007; directly shaped the Bauhaus and the International Style that followed. This list's architecture shelf already ran Vitruvius (antiquity's theory) and Palladio (the Renaissance pattern-book tradition) but had a 400-year gap running straight through to Christopher Alexander's 1977 Pattern Language -- itself a reaction against the movement this book founded, which had never been represented.", aka: ["Vers une architecture", "Towards a New Architecture", "Vers Une Architecture"] },
  // Round 103 (2026-09-29, daily_novel_viz_feat / search-bar-to-viz task):
  // this list's medicine shelf runs anatomy (Vesalius), physiology
  // (Harvey), evolution (Darwin), genetics (Mendel), cell biology (Hooke),
  // and germ theory itself (Pasteur, Koch, round 97) -- but the
  // clinical-practice side of that same story, hand hygiene and the use
  // of comparative mortality statistics to prove an invisible cause two
  // decades before anyone could name it, had zero representation.
  // Separately, this list had no founding text of professional nursing or
  // of the sanitary/environmental theory of patient care that predates
  // germ theory's own acceptance. Ignaz Semmelweis's 1861 book and
  // Florence Nightingale's 1859 book close both gaps as a natural pair --
  // two mid-19th-century reformers who each forced a skeptical medical
  // establishment to change practice using statistical evidence alone,
  // before either one's underlying mechanism (specific pathogens) was
  // understood or accepted. Both total-absence gaps (zero hits for
  // "Semmelweis", "childbed fever", and "puerperal" across both files
  // before writing; the 2 case-insensitive hits for "Nightingale" checked
  // first and ruled out as Keats's "Ode to a Nightingale," not Florence
  // Nightingale). Both WebSearch-verified (Semmelweis's 1861 Die
  // Ätiologie, der Begriff und die Prophylaxis des Kindbettfiebers,
  // published by C.A. Hartleben's Verlag-Expedition, and the First
  // Obstetrical Clinic's mortality falling from 18.3% in April 1847 to
  // 1.2-2.2% within months of the handwashing protocol; Nightingale's
  // Notes on Nursing, first published 1859 by Harrison of Pall Mall,
  // London, with a wider second edition in 1860, and the three
  // "Nightingale schools" it inspired by 1873) and collision-checked
  // (grepped both files for both titles, all aka spellings, and both
  // authors' surnames -- zero hits before writing). Neither a close call
  // for Must Read -- specialist-founder register, same calibration as
  // every round since 88. Landed as round 103, not 102: this round's own
  // work finished concurrently with another session's round 102 (Le
  // Corbusier's Toward an Architecture) against the same pre-101 base and
  // lost the race to commit first, so it's renumbered here and its count
  // rebased onto round 102's actual post-merge total (498) rather than
  // the 497 baseline it was drafted against. Classic count: 498 -> 500.
  { title: "The Etiology, Concept, and Prophylaxis of Childbed Fever", author: "Ignaz Semmelweis", why: "Published in 1861 as Die Ätiologie, der Begriff und die Prophylaxis des Kindbettfiebers by C.A. Hartleben's Verlag-Expedition, laying out the decade-old case nobody with the power to act on it had accepted: that doctors and students moving straight from autopsies to the delivery ward, without washing their hands, carried invisible \"cadaverous particles\" that killed new mothers with childbed fever, and that a simple chlorinated-lime handwash between the two was enough to cut the First Obstetrical Clinic's own mortality rate from 18.3% in April 1847 to between 1.2% and 2.2% within months. Includes a hundred-page section rebutting his critics point by point -- the medical establishment rejected the finding anyway, in part because it implicated the doctors themselves, and Semmelweis died in an asylum in 1865 without seeing it accepted; vindication came only after Pasteur's and Koch's germ theory, already here (round 97), gave his statistics a mechanism. This list's germ-theory shelf explains what the invisible agent was; this is the earlier, purely statistical case that something invisible was there at all, made and dismissed two decades before anyone could name it.", aka: ["Die Ätiologie, der Begriff und die Prophylaxis des Kindbettfiebers", "The Etiology, Concept and Prophylaxis of Childbed Fever"] },
  { title: "Notes on Nursing: What It Is, and What It Is Not", author: "Florence Nightingale", why: "Published in 1859 by Harrison of Pall Mall, London, with a wider second edition the following year, Nightingale's short, plain-spoken manual grew out of her own statistical study of the Crimean War's hospital deaths -- most soldiers there died of preventable disease, not their wounds -- into a systematic argument that fresh air, clean water, light, warmth, quiet, and diet, not medicine alone, decide whether a patient recovers, and that observing and managing all of it is a nurse's actual job. Three American training programs modeled directly on it within fifteen years (the New York, Connecticut, and Boston \"Nightingale schools\" of 1873), and it is still cited as the document that turned nursing from unskilled domestic labor into a trained profession with its own body of evidence. This list had no founding text of clinical care itself -- every existing medicine entry addresses cause or cure; this is the first to address the ward.", aka: ["Notes on Nursing", "Notes on Nursing: What it is and What it is Not"] },

  // 2026-09-30 (daily_novel_viz_feat / search-bar-to-viz task): found a
  // real badge-coverage gap rather than a missing title. Carl Sagan's
  // Cosmos has been in canon_books (and therefore fully searchable/
  // typo-tolerant/CANON_BONUS-ranked via search_canon) since the
  // 2026-07-28 canon backfill round -- but it was never added to this
  // file, so a reader who finds it through search never sees the Classic
  // badge ClassicBadge.tsx renders off this list. canon-coverage.test.ts
  // only checks the other direction (every classic.ts/must-read.ts entry
  // has a canon_books row), so a canon_books entry with no classic.ts
  // counterpart is exactly the kind of gap that test can't see -- caught
  // here by manually diffing this file's ~500 titles against known-major
  // works, not by any automated check. No new migration needed: the
  // canon_books row already exists, so this is purely a classic.ts
  // addition. Same pop-science-cosmology shelf as A Brief History of Time
  // (Hawking, already above) and The Selfish Gene (Dawkins, already
  // above) -- Cosmos is the older and, on its own Lindy-relevant record,
  // the more decorated of the two: 50 weeks on Publishers Weekly's list,
  // 70 on the New York Times list, ~5 million copies sold worldwide, the
  // best-selling science book in English until Hawking's own book
  // overtook it eight years later, and the 1981 Hugo Award for Best
  // Non-Fiction Book. Classic count: 500 -> 501 (WebSearch-verified;
  // grepped both classic.ts and must-read.ts for "Sagan" and "Cosmos"
  // first -- zero title/author collisions).
  { title: "Cosmos", author: "Carl Sagan", why: "Published in 1980 by Random House as the illustrated companion to the 13-part PBS series Cosmos: A Personal Voyage, co-developed alongside it rather than adapted afterward. Spent 50 weeks on Publishers Weekly's bestseller list and 70 on the New York Times list, sold roughly 5 million copies worldwide, and was the best-selling science book in the English language until Stephen Hawking's A Brief History of Time (already on this list) overtook it in 1988. Won the 1981 Hugo Award for Best Non-Fiction Book and sits on the Library of Congress's list of eighty-eight books that shaped America. Already findable on NovelViz's search since the 2026-07-28 canon backfill; this entry closes the gap between being searchable and being badged." },
  // 2026-10-03 (daily_novel_viz_feat / search-bar-to-viz task): round 104.
  // Flatland: A Romance of Many Dimensions (Edwin A. Abbott, 1884) closes a
  // real gap: this list has no founding text of dimensional/spatial
  // reasoning itself, despite carrying two authors (Sagan's Cosmos, just
  // above, and Hawking's A Brief History of Time) who each invoke Flatland
  // by name when explaining higher dimensions to lay readers. WebSearch-
  // verified: published 1884 by Seeley & Co. of London under the
  // pseudonym "A Square"; sold modestly and was mostly forgotten at
  // release -- not even mentioned in Abbott's own Dictionary of National
  // Biography entry. Its reputation was made decades later: after
  // Einstein's general relativity renewed interest in higher-dimensional
  // geometry, a 1920 letter in Nature credited Abbott with genuine
  // geometric foresight, and the Oxford DNB was later revised to lead with
  // Flatland as what Abbott is chiefly remembered for. Still in print in
  // multiple editions 140+ years on. Grepped classic.ts and must-read.ts
  // for "Flatland" and "Abbott" first -- zero existing collisions; also
  // checked all canon_books migrations for "Flatland" -- no existing row,
  // unlike Cosmos's gap, so this round needs a real canon_books insert, not
  // just a classic.ts badge. See same-day migration
  // 20261003120000_canon_books_curation_round104_2026_10_03.sql. Classic
  // count: 501 -> 502.
  { title: "Flatland", author: "Edwin A. Abbott", why: "Published in 1884 by Seeley & Co. of London under the pseudonym \"A Square,\" this short satirical novella imagines a two-dimensional world of geometric figures -- its rigid social hierarchy a pointed jab at Victorian class and gender norms -- narrated by a Square who is shown a third dimension he has no way to perceive and struggles to describe back to his own flat world. It sold modestly and was largely forgotten soon after publication; its reputation was made some three decades later, when Einstein's general relativity renewed public interest in higher dimensions and a 1920 letter in Nature credited Abbott with genuine geometric foresight -- the Oxford Dictionary of National Biography was later revised to describe Flatland as what Abbott is chiefly remembered for. Still in print in multiple editions over 140 years later, and cited directly by both Carl Sagan and Stephen Hawking (both already on this list) when explaining higher-dimensional space to general readers -- the plain-geometry counterpart to their own cosmology.", aka: ["Flatland: A Romance of Many Dimensions"] },

  // 2026-10-06 (daily_novel_viz_feat / search-bar-to-viz + book-coverage
  // task): round 105. Four titles, all brand-new authors on both this list
  // and must-read.ts (checked via grep for each surname -- Alcott [only
  // false-positive hit was "Walcott"], Montgomery, "du Maurier"/"Daphne",
  // Leopold -- zero collisions; also checked every canon_books migration
  // for all four titles -- no existing rows, so all four need a real
  // canon_books insert, not just a classic.ts badge; see same-day migration
  // 20261006_canon_books_curation_round105_2026_10_06.sql).
  //
  // Fiction (3), closing three separate author/genre gaps:
  // Little Women (Louisa May Alcott, 1868-69, Roberts Brothers) -- the
  // American domestic/family-novel genre had zero representation on either
  // list despite being one of the most continuously read, continuously
  // adapted (1933/1949/1994/2019 films, the last Oscar-nominated) works in
  // the language; cited as a direct influence by writers as different as
  // Simone de Beauvoir and Ursula K. Le Guin. Anne of Green Gables (L.M.
  // Montgomery, 1908, L.C. Page & Co.) -- neither list had a single
  // Canadian work; still a cultural touchstone in Canada and, distinctively,
  // in Japan, where it has been continuously part of the school curriculum
  // since the 1950s. Rebecca (Daphne du Maurier, 1938, Victor Gollancz) --
  // the 20th-century Gothic-suspense genre had no entry distinct from the
  // Victorian Gothic already present (Dracula, The Woman in White); won the
  // first National Book Award for Favorite Novel (1938) and was adapted by
  // Hitchcock into his only Best Picture Oscar winner (1940); its opening
  // line ("Last night I dreamt I went to Manderley again") is among the
  // most recognized in English fiction.
  //
  // Non-fiction (1): A Sand County Almanac (Aldo Leopold, published
  // posthumously 1949, Oxford University Press) -- this list's only prior
  // environmental-movement text is Silent Spring (Rachel Carson, 1962);
  // Leopold's essay collection, and the "land ethic" it introduces, predates
  // Carson by 13 years and is routinely cited alongside her book as the
  // other foundational text of 20th-century conservation thought, from a
  // different register entirely (reflective ecological-ethics essays vs.
  // investigative exposé) -- a real gap, not a second helping of the same
  // thing. Over 2 million copies sold, translated into a dozen-plus
  // languages, never out of print since 1949.
  //
  // All four WebSearch-verified (publisher, year, the specific claims
  // above) before writing their `why` text. None were close calls for Must
  // Read or flagged as borderline. Classic count: 502 -> 506 (fiction+3,
  // non-fiction+1 this round -- see each entry).
  { title: "Little Women", author: "Louisa May Alcott", why: "Published in two parts (1868, 1869) by Roberts Brothers of Boston, drawing heavily on Alcott's own childhood with her three sisters in Concord, Massachusetts. An immediate commercial success that has never gone out of print since, it effectively founded the American domestic/family-novel genre and made Jo March one of the most influential female characters in the language -- a direct model cited by writers as different as Simone de Beauvoir and Ursula K. Le Guin. Adapted for film repeatedly across a century (1933, 1949, 1994, and Greta Gerwig's Oscar-nominated 2019 version), each adaptation finding a new generation of readers." },
  { title: "Anne of Green Gables", author: "L.M. Montgomery", why: "Published in 1908 by L.C. Page & Co. and set on Prince Edward Island, Canada, where it remains a defining cultural touchstone and major tourist draw. Sold out its first print run within weeks and has stayed continuously in print since, translated into dozens of languages -- most strikingly in Japan, where it has been part of the school curriculum since the 1950s and inspired its own tourism circuit to PEI. Closes a real gap: neither this list nor Must Read had a single Canadian work before it." },
  { title: "Rebecca", author: "Daphne du Maurier", why: "Published in 1938 by Victor Gollancz and never out of print since. Won the first National Book Award for Favorite Novel, voted by American booksellers that same year, and was adapted by Alfred Hitchcock in 1940 into the only film of his career to win the Academy Award for Best Picture. Its opening line -- \"Last night I dreamt I went to Manderley again\" -- is among the most recognized in English fiction. Redefined the modern Gothic-suspense novel for the 20th century, distinct from this list's Victorian Gothic entries (Dracula, The Woman in White) by a full lifetime and a different register entirely." },
  { title: "A Sand County Almanac", author: "Aldo Leopold", why: "Published in 1949 by Oxford University Press, a year after Leopold's death, this collection of essays on the Wisconsin farm he restored introduced the concept of the \"land ethic\" -- the idea that ethical consideration should extend to soil, water, plants, and animals, not just people. Routinely cited alongside Silent Spring (already on this list) as one of the two foundational texts of the 20th-century environmental movement, though it predates Carson's book by thirteen years and makes its case through reflective, literary natural-history essays rather than investigative exposé. Over 2 million copies sold, translated into more than a dozen languages, continuously in print since 1949." },

  // 2026-10-07 (daily_novel_viz_feat / search-bar-to-viz + book-coverage
  // task): round 106. Three titles, all non-fiction, all brand-new authors
  // on both this list and must-read.ts (grepped "Archimedes", "Wallace"/
  // "Russel", and "Drucker" across both files -- zero collisions; also
  // checked every canon_books migration for all three titles -- no
  // existing rows, so all three need a real canon_books insert, not just a
  // classic.ts badge; see same-day migration
  // 20261007120000_canon_books_curation_round106_2026_10_07.sql).
  //
  // The Works of Archimedes (Archimedes, 3rd century BC) -- ancient
  // mathematics/physics had exactly one entry (Euclid's Elements) despite
  // Archimedes being the more consequential figure by most historians'
  // reckoning: On Floating Bodies gives the buoyancy principle, On the
  // Sphere and Cylinder the 2:3 ratio he considered his best result and
  // had carved on his own tombstone. Roughly half the surviving corpus --
  // including the only Greek copy of On Floating Bodies and the sole
  // source for The Method of Mechanical Theorems -- comes from a single
  // palimpsest rediscovered in 1906, sold at auction in 1998 for $2.2
  // million, and only fully read via X-ray/UV imaging years after that.
  // T.L. Heath's 1897 translation is the standard edition collecting the
  // corpus -- same collected-edition convention this list already uses for
  // fragmentary/ancient authors (Sappho, Du Fu, Li Bai).
  //
  // The Malay Archipelago (Alfred Russel Wallace, 1869, Macmillan) --
  // Darwin's On the Origin of Species sits on Must Read, but the co-
  // discoverer of natural selection, writing from the same expedition that
  // produced his 1858 letter proposing the theory independently of (and
  // simultaneously with) Darwin, had zero representation on either list.
  // Ten editions in the 19th century alone, never out of print since,
  // directly influenced Joseph Conrad's fiction, and introduced the
  // "Wallace Line" still used today to divide Asian and Australian fauna
  // across the archipelago.
  //
  // The Practice of Management (Peter Drucker, 1954, Harper & Brothers) --
  // this list's business/organizational-theory cluster (Taylor's The
  // Principles of Scientific Management, Brooks' The Mythical Man-Month,
  // Jacobs' The Death and Life of Great American Cities) had no entry for
  // the person routinely credited with inventing management as a distinct
  // discipline; introduced "management by objectives" and the "a business
  // exists to create a customer" framing still taught seven decades on.
  //
  // All three WebSearch-verified (publisher, year, the specific claims
  // above) before writing their `why` text. None were close calls for Must
  // Read. Classic count: 506 -> 509 (non-fiction+3 this round, no fiction
  // -- a function of which gaps were genuinely open, not a change in
  // curation ratio going forward).
  { title: "The Works of Archimedes", author: "Archimedes", why: "Ancient mathematics and physics have exactly one prior entry on this list (Euclid's Elements) despite Archimedes being, by most historians' reckoning, the more consequential figure: On Floating Bodies gives the buoyancy principle, and On the Sphere and Cylinder derives the 2:3 sphere-to-cylinder ratio he considered his best result and asked to have carved on his own tombstone. Roughly half of what survives -- including the only known Greek copy of On Floating Bodies and the sole surviving source for The Method of Mechanical Theorems -- comes from a single medieval prayer book whose parchment had been scraped and reused for his treatises centuries earlier; the 'Archimedes Palimpsest' was rediscovered in 1906, sold at auction in 1998 for $2.2 million, and only fully decoded via X-ray and ultraviolet imaging years after that. T.L. Heath's 1897 translation remains the standard edition collecting the surviving corpus." },
  { title: "The Malay Archipelago", author: "Alfred Russel Wallace", why: "Published in 1869 by Macmillan and dedicated to Charles Darwin, this two-volume travel narrative documents the 14,000 miles and roughly 125,000 specimens Wallace collected across Southeast Asia during the same expedition that produced his 1858 letter proposing natural selection independently of (and simultaneously with) Darwin -- whose On the Origin of Species already sits on Must Read, telling only half of that story. Went through ten editions in the 19th century alone and has never been out of print since; introduced the 'Wallace Line,' the biogeographic boundary still used today to divide Asian and Australian fauna across the archipelago, and influenced Joseph Conrad's fiction directly. Closes a real gap: the co-discoverer of evolution by natural selection had zero representation on either list." },
  { title: "The Practice of Management", author: "Peter Drucker", why: "Published in 1954 by Harper & Brothers, this is the book most widely credited with founding management as a distinct discipline in its own right rather than a subset of economics or industrial engineering. Introduced 'management by objectives' and the idea that a business exists to 'create a customer' -- both still default vocabulary in business schools and boardrooms seven decades later. Closes a real gap: this list's business/organizational-theory cluster (Taylor's The Principles of Scientific Management, Brooks' The Mythical Man-Month, Jacobs' The Death and Life of Great American Cities) had no entry for the person routinely called the father of modern management." },

  // ── Round 107 (2026-10-08) ─────────────────────────────────────────────
  // Scanned both files for authors whose absence is surprising given who's
  // already present, same method as rounds 105-106, rather than picking a
  // genre cold. Found three.
  //
  // Novum Organum (Francis Bacon, 1620) -- Descartes' Discourse on Method,
  // rationalism's founding document, is already on Must Read; empiricism's
  // equally foundational counterpart -- the book that gave the scientific
  // method its original written case against pure deduction -- had zero
  // representation on either list.
  //
  // The Sociological Imagination (C. Wright Mills, 1959) -- Weber, Durkheim,
  // Simmel, Goffman, Bourdieu, Foucault, and Gramsci are all already here;
  // the single volume most often assigned to define what sociology itself
  // is for (the International Sociological Association's 1998 member
  // survey ranked it #2 among 20th-century sociology books) was not. A
  // deliberately easy, well-defended pick given this list's existing
  // sociology depth.
  //
  // Correction (Thomas Bernhard, 1975) -- closes a thread this list itself
  // left open: round 75 (2026-09-04) explicitly flagged Bernhard as a
  // genuine zero-hit gap alongside Amado/Capote/Cheever/Welty, picked four
  // other national-literature gaps that round, and never circled back.
  // Bernhard is the direct stylistic ancestor of two authors already
  // present -- Krasznahorkai and Sebald, both of whom cite him as a
  // formative influence -- making his own absence more conspicuous with
  // each passing round, not less. Correction, not The Loser or Extinction,
  // per Wikipedia's own framing of which Bernhard novel critics most often
  // call his masterpiece -- WebSearch-verified before picking the title.
  //
  // All three WebSearch-verified (publisher/year, the specific claims
  // above) before writing their `why` text. None were close calls for
  // Must Read. Ratio note: 2 non-fiction + 1 fiction this round, same
  // shape as round 106's non-fiction-only round -- a function of which
  // gaps were genuinely open, not a change in curation ratio going
  // forward (the cumulative list is still fiction-heavy by a wide
  // margin). Classic count: 509 -> 512.
  { title: "Novum Organum", author: "Francis Bacon", why: "Published in 1620 as the second part of Bacon's unfinished Instauratio Magna, this is empiricism's founding document: against Aristotelian syllogism and pure deduction, Bacon argued for building knowledge from observation and 'true induction' -- compiling tables of instances where a phenomenon occurs, is absent, or varies in degree, then eliminating candidate explanations that don't fit. Its catalogue of 'idols of the mind' (Tribe, Cave, Market, Theatre) named the biases a careful observer has to guard against three centuries before cognitive science gave them other names; Voltaire called Bacon 'the Father of the Experimental Philosophy.' Closes a real gap: Descartes' Discourse on Method, rationalism's founding document, already sits on Must Read -- empiricism's equally foundational counterpart had zero representation on either list." },
  { title: "The Sociological Imagination", author: "C. Wright Mills", why: "Published in 1959 by Oxford University Press, this is the book that gave sociology its enduring self-description: the discipline's job is connecting 'the personal troubles of milieu' to 'the public issues of social structure' -- why one unemployed worker is a personal problem but mass unemployment is a structural one. Mills wrote it as a direct polemic against Talcott Parsons' structural-functionalist 'grand theory' and against data-collection-for-its-own-sake 'abstracted empiricism,' and that argument still structures how the discipline fights with itself. The International Sociological Association's 1998 member survey ranked it the second most important sociology book of the 20th century. Closes a real gap: Weber, Durkheim, Simmel, Goffman, Bourdieu, Foucault, and Gramsci are all already on this list; the single volume most commonly assigned to define what the discipline is for was not." },
  { title: "Correction", author: "Thomas Bernhard", why: "Published in 1975 as Korrektur, this is the novel most often cited as Bernhard's masterpiece: Roithamer, a Cambridge-based scientist modeled loosely on Wittgenstein, builds an obsessively precise cone-shaped house for his beloved sister deep in an Austrian forest; she dies the day she moves in, and the narrator reconstructs Roithamer's unraveling and eventual suicide from his papers. Written in Bernhard's signature cascading, nearly punctuation-free sentences, it's the direct stylistic ancestor of two authors already on this list -- László Krasznahorkai and W.G. Sebald, both of whom named Bernhard a formative influence. Flagged as a genuine gap back in round 75 (2026-09-04) alongside Amado, Capote, Cheever, and Welty, but four other national-literature gaps were prioritized that round and Bernhard was never circled back to -- closing that open thread today.", aka: ["Korrektur"] },
  // ── Round 108 (2026-10-09) ──────────────────────────────────────────────
  // Twelve titles whose absence from classic.ts AND every canon_books migration
  // was confirmed by grep (src/lib + supabase/migrations) before writing. They
  // pair with Round-105..107 authors already on the list (Faulkner, Wharton,
  // Conrad, Eliot, Solzhenitsyn, Wright, Douglass, Rousseau, Paine,
  // Borges). Classic count: 512 -> 524.
  { title: "Absalom, Absalom!", author: "William Faulkner", why: "Published in 1936, this is the novel Faulkner's admirers most often name as his greatest: the rise and ruin of Thomas Sutpen, a poor Virginia-born outsider who forces a plantation dynasty out of Mississippi swampland, reconstructed decades later by Quentin Compson and his Harvard roommate Shreve from rumor, letters, and guesswork. Every narrator fills gaps with invention, so the book is as much about how the South tells itself its own history as about Sutpen -- race, inheritance, and the unreliability of memory are the engine, not the backdrop. Closes a real gap: The Sound and the Fury and As I Lay Dying are already on the list, but Faulkner's other great novel of Yoknapatawpha was absent.", aka: ["Absalom Absalom"] },
  { title: "The House of Mirth", author: "Edith Wharton", why: "Published in 1905, this is the novel that made Wharton famous: Lily Bart, beautiful, clever and nearly penniless, has until thirty to marry well in New York's Gilded Age society, and her scruples keep sabotaging each chance. Wharton, who was born into that world, treats it as an economy in which a woman's value is currency and a single rumor can bankrupt her. The Age of Innocence is already on the list; this is the sharper, bleaker book and the one that shows how she earned the later reputation." },
  { title: "Nostromo", author: "Joseph Conrad", why: "Published in 1904, Nostromo is set in Costaguana, an invented South American republic whose silver mine, owned by the English-descended Gould family, draws in revolutionaries, financiers, and the incorruptible-seeming Genoese foreman Nostromo, whose reputation is his ruin. Conrad's non-linear structure and his portrait of how foreign capital shapes a country's politics made it a touchstone for later writers on empire and the developing world; Garcia Marquez and Vargas Llosa both acknowledged it. Heart of Darkness is already here; Nostromo is his largest and most ambitious novel." },
  { title: "The Moonstone", author: "Wilkie Collins", why: "Serialized in 1868 and published in book form the same year, this tale of a stolen Indian diamond is routinely called the first full-length detective novel in English; T.S. Eliot described it as 'the first, the longest, and the best of modern English detective novels.' Collins tells it through multiple narrators, including the devoted steward Gabriel Betteredge, whose love of Robinson Crusoe is a running joke, and introduces the baffled-police, red-herring, and country-house-gathering conventions later detective fiction would inherit. The Woman in White is the Collins title more often listed; this is the one with the larger structural influence." },
  { title: "Silas Marner", author: "George Eliot", why: "Published in 1861, this short novel follows a linen weaver wrongly accused of theft, who withdraws into miserly solitude in the village of Raveloe until a toddler wanders into his cottage and changes his life. Eliot called it a legend-like story, and it works as a compact moral fable about community, chance, and what people owe one another that is far easier to read in a weekend than Middlemarch or Daniel Deronda. It is also among the most widely assigned of her books in schools." },
  { title: "Cancer Ward", author: "Aleksandr Solzhenitsyn", why: "Written in 1963-67 and drawn from his own treatment for cancer in a Tashkent hospital in 1954, this novel gathers patients of every rank and background in one ward -- a Party official, an exile, a former camp guard -- and lets the disease level them while arguments about justice, guilt, and the Soviet system play out in the beds. Soviet authorities refused to publish it, and it appeared first abroad in 1968. The Gulag Archipelago and One Day in the Life of Ivan Denisovich are already on the list; this is the novel that takes the same moral questions into the present of the 1950s." },
  { title: "Black Boy", author: "Richard Wright", why: "Published in 1945 as Wright's autobiography of his Mississippi, Tennessee and Chicago youth, this memoir records poverty, hunger, religious pressure, and the daily violence of Jim Crow, and the discovery of reading as a way out. Wright was already famous for Native Son, which is on the list; Black Boy is the personal account that explains how he became the writer he did, and it remains one of the most frequently taught American memoirs." },
  { title: "Incidents in the Life of a Slave Girl", author: "Harriet Jacobs", why: "Published in 1861 under the pseudonym Linda Brent, this is among the first autobiographies by an African American woman to address the sexual exploitation enslaved women faced. Jacobs describes years of harassment by her master and seven years hiding in a crawl space above her grandmother's house in North Carolina before escaping north. Narrative of the Life of Frederick Douglass is already on the list; Jacobs's account is its necessary counterpart, because it shows slavery's costs to women that Douglass's narrative does not." },
  { title: "Emile, or On Education", author: "Jean-Jacques Rousseau", why: "Published in 1762, Emile follows an imagined pupil from birth to adulthood under a tutor who lets nature, experience, and curiosity do the teaching rather than books and punishment, until adolescence. It is the founding text of modern child-centered education and reaches well beyond pedagogy: its 'Profession of Faith of the Savoyard Vicar' prompted the authorities in Paris and Geneva to condemn the book and order Rousseau's arrest. The Social Contract and the Confessions are already on the list; Emile completes Rousseau's major prose works.", aka: ["Emile", "Emile, or On Education", "Emile or On Education"] },
  { title: "Rights of Man", author: "Thomas Paine", why: "Published in two parts in 1791 and 1792, Rights of Man was Paine's reply to Edmund Burke's Reflections on the Revolution in France, defending the French Revolution and arguing that government exists to secure natural rights and can be dissolved by the governed. It also proposed progressive taxation, public education, and old-age pensions, ideas that were radical in the 1790s; Paine was tried for seditious libel in absentia in Britain in 1792. Common Sense is already on the list; this is the longer and more systematic statement of the same convictions." },
  { title: "The Maltese Falcon", author: "Dashiell Hammett", why: "Serialized in Black Mask in 1929-30 and published in 1930, this novel introduced Sam Spade, a San Francisco private eye who is hired by a woman who gives false names and soon becomes entangled with a gang chasing a jeweled statuette. Hammett, a former Pinkerton operative, wrote in flat, external prose with almost no access to Spade's thoughts, a style that defined hard-boiled fiction and influenced Chandler, Cain, and generations of crime writers. The hard-boiled form's originator had no representation on either list." },
  { title: "The Aleph", author: "Jorge Luis Borges", why: "First published in 1949 as El Aleph, this collection includes the title story, in which a narrator discovers a point in a Buenos Aires cellar that contains every place in the universe seen from every angle, alongside 'The Immortal,' 'The Zahir,' and 'Death and the Compass.' Borges used libraries, labyrinths, infinity, and doubles as the machinery for fiction that reads like philosophy. Ficciones is already on the list; The Aleph is its companion volume and the other half of his central body of short stories.", aka: ["El Aleph"] },
  // ── Round 109 (2026-10-11) ──────────────────────────────────────────────
  // Twelve titles confirmed absent from classic.ts AND every canon_books
  // migration by grep before writing. Classic count: 524 -> 536.
  { title: "Cranford", author: "Elizabeth Gaskell", why: "Serialized in Household Words in 1851-53, Cranford portrays a small market town governed by genteel, mostly unmarried women who guard their respectability on very little money, as seen by the younger narrator Mary Smith. Gaskell, who grew up in Knutsford, the model for the town, balances comedy with real attention to poverty, aging, and the arrival of the railway and the modern world. It is her most widely read book and the gentlest entry point to Victorian fiction." },
  { title: "The Mill on the Floss", author: "George Eliot", why: "Published in 1860, this novel follows Maggie Tulliver, a gifted, impulsive girl, and her bond with her brother Tom in the provincial town of St Ogg's, where family pride, money, and social convention close in on her ambitions. It draws heavily on Eliot's own childhood and her estrangement from her brother, and it is the book in which she first examines how narrow communities punish women for wanting more. Silas Marner and Middlemarch are already on the list; this is the most autobiographical of her novels." },
  { title: "The Tenant of Wildfell Hall", author: "Anne Brontë", why: "Published in 1848, the novel is framed as letters and a diary: a mysterious young widow, Helen Graham, settles at Wildfell Hall with her son, and her journal reveals a marriage to a dissipated, abusive husband and her decision to leave him. At the time a wife leaving her husband and taking her child was legally close to impossible, and the book's frank treatment of alcoholism and domestic cruelty shocked reviewers. It is Anne's longest and most forceful work and a counterpart to her sisters' novels, including Jane Eyre, already on the list.", aka: ["Tenant of Wildfell Hall"] },
  { title: "North and South", author: "Elizabeth Gaskell", why: "Serialized in 1854-55, North and South sends Margaret Hale, a clergyman's daughter, from the south of England to the industrial town of Milton, a fictional Manchester, where she clashes with and slowly comes to understand the mill owner John Thornton. Gaskell uses the love story to stage the arguments of the era over strikes, wages, and class, and she had seen the conditions of Manchester at first hand. It is the best-known of the English industrial novels." },
  { title: "Main Street", author: "Sinclair Lewis", why: "Published in 1920, Main Street follows Carol Kennicott, an idealistic young woman who marries a doctor and moves to Gopher Prairie, Minnesota, intent on bringing culture to the town and finding it hostile to every change. It was a bestseller and made 'Main Street' shorthand for the narrow-mindedness of small-town America. Lewis became the first American to win the Nobel Prize in Literature in 1930, and this was the novel that launched his reputation." },
  { title: "Cannery Row", author: "John Steinbeck", why: "Published in 1945, this short novel chronicles the residents of a sardine-canning street in Monterey, California: Doc, the marine biologist, and Mack and the boys, who live in a shed and scheme to throw him a party. There is hardly a plot; Steinbeck is interested in the warmth and dignity of people on the margins during the Depression and the war years. The Grapes of Wrath is already on the list; this is the comic, tender side of the same author." },
  { title: "Hadji Murat", author: "Leo Tolstoy", why: "Written between 1896 and 1904 and published posthumously in 1912, this short novel tells of the real Chechen-Avar leader Hadji Murat, who defects to the Russians during the Caucasian War and is killed trying to rescue his family. Tolstoy, who served in the Caucasus as a young man, wrote it as a late, unsparing look at imperial power, and Harold Bloom ranked it among the finest works of fiction ever written. War and Peace and Anna Karenina are on the list; this is the late Tolstoy in under 150 pages.", aka: ["Hadji Murad", "Khadzhi-Murat"] },
  { title: "Giovanni's Room", author: "James Baldwin", why: "Published in 1956, this novel is narrated by David, an American in Paris who falls in love with an Italian bartender, Giovanni, while engaged to a woman, Hella, and cannot accept what he feels. Baldwin chose to write about white characters and a gay love affair at a time when both choices risked his career, and the book is a classic of queer literature and of the exile novel. It is a short, hard-hitting book and the one most often taught from his fiction alongside Go Tell It on the Mountain.", aka: ["Giovannis Room"] },
  { title: "Critique of Judgment", author: "Immanuel Kant", why: "Published in 1790, the third of Kant's critiques examines aesthetic judgment, the beautiful and the sublime, and the idea of purposiveness in nature, and it tries to bridge the gap between his accounts of knowledge and of morality. It founded modern aesthetics as a philosophical field and shaped Romanticism, Hegel, and twentieth-century thinkers such as Arendt. Critique of Pure Reason is already on the list; this completes the trilogy for readers.", aka: ["Critique of the Power of Judgment", "Critique of Judgement"] },
  { title: "Growth of the Soil", author: "Knut Hamsun", why: "Published in 1917, this novel follows Isak, who settles a wilderness homestead in Norway, clears it, and is joined by Inger, building a farm and a family over decades, in a hymn to labor and the land. It was cited by the Swedish Academy when Hamsun won the Nobel Prize in Literature in 1920. Hamsun's later support for the Nazi occupation of Norway complicated his reputation, but the novel remains a landmark of Scandinavian literature." },
  { title: "Kidnapped", author: "Robert Louis Stevenson", why: "Published in 1886, this adventure story follows David Balfour, a Scottish orphan sold into slavery by his uncle, who escapes with the Jacobite Alan Breck Stewart across the Highlands in the aftermath of the 1745 rising. Stevenson built it on the real Appin murder of 1752, and the pair's quarrelsome friendship has kept the book in print and on school lists. Dr Jekyll and Mr Hyde is already on the list; this is Stevenson's best long adventure." },
  { title: "Ethan Frome", author: "Edith Wharton", why: "Published in 1911, this short novel is set in the bleak New England village of Starkfield, where the farmer Ethan Frome is trapped in a joyless marriage to Zeena and falls in love with her cousin Mattie. A narrator pieces the story together from a winter encounter, and the ending is among the harshest in American fiction. The House of Mirth is already on the list; this is the best-known of Wharton's rural tragedies and a standard text in American schools." },
  // ── Round 110 (2026-10-12) ──────────────────────────────────────────────
  // Sixteen titles confirmed absent from classic.ts, must-read.ts AND every
  // canon_books migration by grep before writing. Classic count: 536 -> 552.
  { title: "Hard Times", author: "Charles Dickens", why: "Serialized weekly in Household Words in 1854, Hard Times is set in the fictional industrial town of Coketown, where the schoolmaster Thomas Gradgrind raises his children on facts alone and the mill owner Josiah Bounderby embodies the self-made man's contempt for his workers. Dickens wrote it as a direct attack on utilitarian education and the treatment of labor in factory towns, and it is his shortest novel and his only one set wholly in an industrial city. David Copperfield and Great Expectations are already on the list; this is the angriest of his social novels." },
  { title: "Our Mutual Friend", author: "Charles Dickens", why: "Published in monthly parts in 1864-65, Dickens's last completed novel opens with a body pulled from the Thames and an heir, John Harmon, presumed drowned, and spreads out to the dust-heaps of the Boffins, the speculators of the City, and the river-dwellers of London. Money, and the way it corrupts or is made to circulate, is the novel's theme, and the Thames and its refuse run through every plot. Critics such as F. R. Leavis, who had dismissed most of Dickens, praised its mature, controlled symbolism." },
  { title: "The Pickwick Papers", author: "Charles Dickens", why: "Issued in monthly parts from 1836 to 1837, Dickens's first novel began as captions for a comic illustrator's sporting prints and became a phenomenon when Sam Weller, Mr Pickwick's cockney servant, appeared in the fourth number. It follows the kindly, gullible Samuel Pickwick and his club members on journeys through the English coaching roads, with a famous breach-of-promise trial along the way. Its sales made serial publication the standard form of Victorian fiction.", aka: ["Pickwick Papers", "The Posthumous Papers of the Pickwick Club"] },
  { title: "Jude the Obscure", author: "Thomas Hardy", why: "Published in 1895, Jude follows a stonemason from rural Wessex who dreams of studying at the university town of Christminster and is blocked by poverty and class, while his love for his cousin Sue Bridehead runs against the marriage law and church of the time. Reviewers attacked its treatment of marriage and religion, one bishop reportedly burned it, and Hardy gave up writing novels afterwards to publish only poetry. Tess of the d'Urbervilles is already on the list; this is its darker companion." },
  { title: "The Mayor of Casterbridge", author: "Thomas Hardy", why: "Published in 1886 under the subtitle The Life and Death of a Man of Character, this novel opens with Michael Henchard, a drunken hay-trusser, selling his wife and child at a fair, then follows him as he rises to mayor of the Wessex town and is brought down by his own temper and the rise of a younger rival, Donald Farfrae. Hardy built the book as a classical tragedy about a strong man undone by his past, and critics often rank it among his best. Tess is already on the list." },
  { title: "Far from the Madding Crowd", author: "Thomas Hardy", why: "Serialized in the Cornhill Magazine in 1874 and Hardy's first major success, this novel follows Bathsheba Everdene, an independent young woman who inherits a farm in Wessex and attracts three suitors: the steady shepherd Gabriel Oak, the lonely landowner Boldwood, and the dashing Sergeant Troy. The book introduced Hardy's Wessex to readers and allowed him to give up architecture and write full time." },
  { title: "Ivanhoe", author: "Walter Scott", why: "Published in 1819, Ivanhoe moves Scott from Scotland to twelfth-century England, where the Saxon knight Wilfred of Ivanhoe returns from the Crusades under the rule of Prince John, with Richard the Lionheart in hiding, Robin of Locksley among the outlaws, and the Jewish moneylender Isaac and his daughter Rebecca caught in the prejudices of the time. It did much to fix the popular image of the Middle Ages, of Saxon-Norman conflict, and of Robin Hood as a Saxon hero, and it remained a school text for generations." },
  { title: "Treasure Island", author: "Robert Louis Stevenson", why: "Serialized in Young Folks in 1881-82 and published as a book in 1883, this adventure novel is narrated by Jim Hawkins, a boy who finds a treasure map in the chest of a dead sailor and sails with Squire Trelawney and Dr Livesey in search of Captain Flint's hoard, with the one-legged cook Long John Silver as both ally and mutineer. Stevenson began it by drawing a map for his stepson, and nearly every later pirate story, including the parrot, the black spot, and the X on the map, draws on it. Kidnapped is already on the list." },
  { title: "Lord Jim", author: "Joseph Conrad", why: "Published in 1900, Lord Jim tells of Jim, a young British merchant-marine officer who jumps from a ship he believes is sinking and spends the rest of his life trying to redeem the act, finally in the remote Malay settlement of Patusan. Much of the story is told by the narrator Marlow, whose halting, retrospective telling became a model for modernist fiction, and the book asks whether a single lapse defines a person. Heart of Darkness, also narrated by Marlow, and Nostromo are already on the list." },
  { title: "The Secret Agent", author: "Joseph Conrad", why: "Published in 1907, this novel follows Adolf Verloc, a London shopkeeper who is secretly a police informer and agent provocateur, and the household built around him, when a foreign embassy pushes him to organize a bombing of the Greenwich Observatory. Conrad drew on the real Greenwich bombing of 1894, and the book is regarded as a founding work of the political thriller and a bleak, ironic portrait of anarchists, police, and diplomats alike. Heart of Darkness and Nostromo are already on the list; this is his London book." },
  { title: "Howards End", author: "E. M. Forster", why: "Published in 1910 with the epigraph Only connect, Howards End follows the cultured, intellectual Schlegel sisters, the businesslike Wilcox family, and the poor clerk Leonard Bast as a country house passes between them. Forster uses the three groups to examine the English class system, money, and the pull between inner life and public life. A Passage to India is already on the list; this earlier novel is the more widely taught Forster." },
  { title: "Daisy Miller", author: "Henry James", why: "Published in 1878, this novella follows Daisy Miller, a pretty, unconventional young American traveling in Europe, whose unchaperoned friendship with an Italian in Rome is judged harshly by the American expatriate community, led by the observer Winterbourne. It made James famous on both sides of the Atlantic and gave a name to a type, the free American girl, that he returned to in The Portrait of a Lady, already on the list." },
  { title: "Resurrection", author: "Leo Tolstoy", why: "Published in 1899, Tolstoy's last major novel follows Prince Dmitri Nekhlyudov, who serves on a jury and recognizes the prostitute on trial for murder as Katyusha Maslova, a girl he seduced and abandoned years before. His attempt to atone leads him through Russia's prisons and into the Siberian exile route, and Tolstoy used it to attack the courts, the church, and land ownership. He gave the royalties to help the Doukhobors emigrate to Canada. War and Peace and Anna Karenina are already on the list." },
  { title: "The Jungle", author: "Upton Sinclair", why: "Published in 1906 after being serialized in a socialist weekly, The Jungle follows Jurgis Rudkus, a Lithuanian immigrant who finds work in the Chicago stockyards and is ground down by the packers, the foremen, and the landlords. Sinclair wanted readers to feel for the workers, but the descriptions of unsanitary meatpacking helped to build support for the Pure Food and Drug Act and the Meat Inspection Act, passed in 1906. He said he aimed at the public's heart and by accident hit its stomach." },
  { title: "Ecce Homo", author: "Friedrich Nietzsche", why: "Written in late 1888 and published in 1908, this short autobiography has chapters titled Why I Am So Wise, Why I Am So Clever, Why I Write Such Good Books, and Why I Am a Destiny, and reviews each of Nietzsche's earlier works. It was composed in the weeks before his collapse in Turin in January 1889, and readers still disagree whether to treat its self-promotion as irony, satire, or early symptom. Beyond Good and Evil, Thus Spoke Zarathustra, and On the Genealogy of Morals are already on the list; this is the guide he wrote to them himself." },
  { title: "The Voyage of the Beagle", author: "Charles Darwin", why: "Published in 1839 as the Journal of Researches, this account of the five-year survey voyage of HMS Beagle from 1831 to 1836 describes Brazil, Patagonia, the Andes, Tahiti, Australia, and the Galapagos, and combines geology, natural history, and observations of the people Darwin met. It made him a popular author before he published his theory, and its record of the varied finches and tortoises of the Galapagos was an early step toward On the Origin of Species, which is already on the list.", aka: ["Journal of Researches", "Voyage of the Beagle"] },
  { title: "Northanger Abbey", author: "Jane Austen", why: "Written around 1798 and sold to a publisher in 1803 who never printed it, Northanger Abbey appeared only in December 1817, after Austen's death, bound with Persuasion. Catherine Morland, a seventeen-year-old who has read too many Gothic novels such as Ann Radcliffe's Mysteries of Udolpho, goes to Bath and then to the Tilney family's abbey, where she imagines murders and secrets that turn out to be ordinary. It is Austen's playful send-up of the Gothic craze and of how reading shapes the way we see the world." },
  { title: "The Return of the Native", author: "Thomas Hardy", why: "Published in 1878 and set on the bleak Egdon Heath in Wessex, this novel brings Clym Yeobright home from a diamond-selling job in Paris to become a schoolmaster among the heath folk. His marriage to the restless Eustacia Vye, who longs to escape the heath, and the entanglements around Damon Wildeve and Thomasin Yeobright drive the tragedy. The heath itself is treated almost as a character, and the book is often cited as the point where Hardy's fatalistic outlook fully appears." },
  { title: "Billy Budd", author: "Herman Melville", why: "Left unfinished at Melville's death in 1891 and not published until 1924, this short novel is set on the British warship Bellipotent in 1797, just after the naval mutinies at Spithead and the Nore. The innocent young sailor Billy Budd is falsely accused by the master-at-arms John Claggart, strikes him in a stammering rage and kills him, and Captain Vere must decide whether to apply the letter of military law. It is a compact work on justice, authority and innocence that has been argued over ever since.", aka: ["Billy Budd, Sailor"] },
  { title: "The Last of the Mohicans", author: "James Fenimore Cooper", why: "Published in 1826 as the second of Cooper's five Leatherstocking Tales, this adventure is set in 1757 during the French and Indian War around the siege of Fort William Henry. The frontiersman Hawkeye and his Mohican friends Chingachgook and Uncas escort two sisters, Cora and Alice Munro, through the wilderness while the Huron Magua pursues them. It was one of the first internationally read American novels and shaped the popular picture of the frontier." },
  { title: "The Wind in the Willows", author: "Kenneth Grahame", why: "Published in 1908, this children's classic grew out of bedtime stories and letters Grahame wrote for his young son Alastair. It follows the shy Mole, the water-loving Rat, the gruff Badger and the boastful, car-crazy Toad along an English riverbank, with the Wild Wood as a place of danger and the chapter The Piper at the Gates of Dawn adding a note of wonder. It has been adapted for stage, screen and radio many times, notably as Toad of Toad Hall.", aka: ["Wind in the Willows"] },
  { title: "Black Beauty", author: "Anna Sewell", why: "Published in 1877 and subtitled The Autobiography of a Horse, Black Beauty is told by the horse himself as he passes through kind and cruel owners, from a country farm to London cab work. Sewell, who was partly disabled and relied on horse-drawn carriages, wrote it to promote humane treatment of horses, and its attack on the tight bearing rein helped change practice. She died in 1878, only months after it appeared, and it became one of the best-selling novels in English." },
  { title: "Heidi", author: "Johanna Spyri", why: "First published in two parts in 1880 and 1881 as Heidi's Years of Learning and Travel and Heidi Makes Use of What She Has Learned, this Swiss novel follows an orphan sent to live with her gruff grandfather in the Alps, then to a wealthy household in Frankfurt as companion to the invalid girl Clara, and back to the mountains. Its picture of Alpine life and its themes of home and healing made it one of the most widely translated children's books ever." },
  { title: "Demian", author: "Hermann Hesse", why: "First published in 1919 under the pseudonym Emil Sinclair, the name of its narrator, Demian tells of a boy in a comfortable German home who is drawn toward a darker world and then guided by the mysterious schoolmate Max Demian, as he searches for his true self and meets the symbol Abraxas. Written after Hesse's psychoanalysis and in the shadow of the First World War, it spoke to a generation of young German readers, and Hesse acknowledged it under his own name in 1920.", aka: ["Demian: The Story of Emil Sinclair's Youth"] },
  { title: "Thérèse Raquin", author: "Émile Zola", why: "Published in 1867 and reworked as a play, this novel follows a young woman trapped in a joyless marriage to her sickly cousin Camille in a dim Paris arcade, who begins an affair with his friend Laurent; together they drown Camille and are then haunted by the crime. In the preface to the 1868 edition Zola presented the book as a scientific study of temperament, an early statement of Naturalism that opened the road to his Rougon-Macquart cycle.", aka: ["Therese Raquin"] },
  { title: "Bel-Ami", author: "Guy de Maupassant", why: "Published in 1885, Bel-Ami follows Georges Duroy, a penniless former cavalry soldier who rises in Paris through a newspaper job and the women who help him, becoming wealthy and powerful with almost no scruple. Maupassant, better known for his short stories, used the novel to expose the press, finance and politics of the Third Republic. The nickname Bel-Ami, or handsome friend, comes from a woman who sees him as nothing more." },
  { title: "The Charterhouse of Parma", author: "Stendhal", why: "Published in 1839, this novel follows Fabrice del Dongo, an Italian nobleman's son who sets out to join Napoleon and ends up bewildered on the field of Waterloo, then returns to the petty court of Parma and its intrigues. Stendhal dictated the book in under two months in late 1838. Balzac wrote a long article praising it, and it is regarded, with The Red and the Black, as one of his two great novels.", aka: ["La Chartreuse de Parme"] },
  { title: "The Gambler", author: "Fyodor Dostoevsky", why: "Published in 1867 and dictated in about four weeks to meet a contract deadline, The Gambler is narrated by Alexei Ivanovich, a tutor in a German spa town called Roulettenburg who is drawn into the household of a debt-ridden Russian general and into the roulette room. Dostoevsky, himself a compulsive gambler, wrote it with the stenographer Anna Snitkina, whom he married soon afterwards. It is one of his shortest works and a vivid study of addiction." },
  { title: "Washington Square", author: "Henry James", why: "Published in 1880, this novel takes place in the New York of the 1840s, where the plain, shy heiress Catherine Sloper is courted by the handsome Morris Townsend, whom her father, the brilliant and cold Dr Austin Sloper, believes to be after her money. James builds the book as a quiet duel between father, daughter and suitor, and it is often recommended as his most approachable full-length novel." },
  { title: "Winesburg, Ohio", author: "Sherwood Anderson", why: "Published in 1919, this linked cycle of short stories portrays the lonely, frustrated residents of a small Ohio town, whom Anderson calls grotesques, as seen through the eyes of George Willard, a young reporter who will eventually leave. Stories such as Hands are among the best known in American writing. Its plain style and focus on inner life influenced Hemingway, Faulkner and later short-story writers.", aka: ["Winesburg Ohio"] },
  { title: "Babbitt", author: "Sinclair Lewis", why: "Published in 1922, Babbitt follows George F. Babbitt, a middle-aged realtor in the fictional Midwestern city of Zenith who prides himself on his car, his clubs and his boosterish opinions, and who briefly rebels against the conformity around him. Lewis, who became the first American to win the Nobel Prize in Literature in 1930, made the name Babbitt a word for a complacent middle-class businessman." },
  { title: "Martin Eden", author: "Jack London", why: "Serialized in 1908 and 1909 and published as a book in 1909, this semi-autobiographical novel follows Martin Eden, a poor Oakland sailor who educates himself to win the love of the middle-class Ruth Morse and to become a writer. Fame arrives only after he has lost faith in the society that praises him. London wrote it partly as a warning against individualism, and readers often debate how far Martin stands for the author." },
  { title: "The Descent of Man", author: "Charles Darwin", why: "Published in 1871 as The Descent of Man, and Selection in Relation to Sex, this two-volume work applies the theory of On the Origin of Species to human beings, arguing that humans share ancestry with other animals and that mental and moral abilities differ from theirs in degree, not in kind. The second half develops sexual selection, the theory that mate choice shapes traits such as ornaments and song. It drew fierce controversy at publication and remains a founding text of evolutionary thinking about humanity.", aka: ["Descent of Man"] },
  { title: "The Birth of Tragedy", author: "Friedrich Nietzsche", why: "Published in 1872, Nietzsche's first book, written while he was a young professor of classical philology at Basel, argues that Greek tragedy arose from the union of two forces, the orderly, image-making Apollonian and the ecstatic, musical Dionysian. It is dedicated to Richard Wagner, whom Nietzsche hoped would revive tragic myth, and it was fiercely criticised by classical scholars. The Apollonian-Dionysian contrast remains a standard tool in art criticism.", aka: ["The Birth of Tragedy Out of the Spirit of Music"] },
  { title: "Women in Love", author: "D. H. Lawrence", why: "Published in 1920, this sequel to The Rainbow follows two sisters, Ursula and Gudrun Brangwen, and their relationships with Rupert Birkin and Gerald Crich, a school inspector and a coal-mine owner, in the English Midlands. Lawrence wrote it during the First World War and uses the two couples to test competing ideas of love, freedom and industrial society. It is generally counted among his major novels." },
  { title: "The Rainbow", author: "D. H. Lawrence", why: "Published in 1915, the novel traces three generations of the Brangwen family from a Nottinghamshire farm to the modern industrial world, ending with Ursula Brangwen's search for independence. It was prosecuted for obscenity and withdrawn within months of publication, and was not freely available in Britain for years. Women in Love continues Ursula's story." },
  { title: "Waverley", author: "Walter Scott", why: "Published anonymously in 1814, Waverley follows Edward Waverley, a young English officer who becomes entangled with the Jacobite rising of 1745 in the Scottish Highlands. Scott set it about sixty years before his own time, and it is often described as the first modern historical novel. Its success launched the series of Waverley Novels and shaped the genre across Europe." },
  { title: "Clarissa", author: "Samuel Richardson", why: "Published in 1747 and 1748, this epistolary novel tells of Clarissa Harlowe, a young woman pressured by her family into a marriage she refuses, who is then deceived and wronged by the rake Robert Lovelace. Told almost entirely through letters, it is among the longest novels in English. Richardson's psychological detail influenced Rousseau, Diderot and later novelists.", aka: ["Clarissa Harlowe"] },
  { title: "Evelina", author: "Frances Burney", why: "Published anonymously in 1778 when Burney was in her twenties, this epistolary novel follows Evelina Anville, a sheltered young woman, through her first season in London society. It mixes comedy of manners with a serious look at how little control women had over their own lives. Burney's work was admired by Samuel Johnson and influenced Jane Austen.", aka: ["Evelina, or the History of a Young Lady's Entrance into the World"] },
  { title: "Rasselas", author: "Samuel Johnson", why: "Published in 1759 as The History of Rasselas, Prince of Abissinia, this short philosophical tale follows a prince who leaves the Happy Valley, where every want is met, to search for a way of life that would make him content. Johnson is traditionally said to have written it in the evenings of about a week to pay for his mother's funeral. It examines why happiness stays out of reach.", aka: ["The History of Rasselas, Prince of Abissinia"] },
  { title: "The Warden", author: "Anthony Trollope", why: "Published in 1855, the first of the Barsetshire novels centres on Septimus Harding, a gentle clergyman whose comfortable post as warden of a charitable almshouse is attacked in the press as an abuse. Trollope turns a question of church finances into a study of conscience and public opinion. It introduced the cathedral town of Barchester used in the five following novels." },
  { title: "The Way We Live Now", author: "Anthony Trollope", why: "Serialized in 1874 and 1875, this satire centres on Augustus Melmotte, a mysterious financier who rises through society on speculation and bribery until his schemes collapse. Trollope wrote it in reaction to what he saw as commercial dishonesty in Victorian England. It is often named as his best-regarded novel outside the Barsetshire series." },
  { title: "Under Western Eyes", author: "Joseph Conrad", why: "Published in 1911, the novel follows Razumov, a Russian student who betrays a revolutionary, Haldin, to the authorities and is then sent to Geneva to spy on exiles. It is narrated by an English teacher of languages, which gives the Western eyes of the title. Conrad, born in the Russian-ruled part of Poland, uses it to examine both autocracy and revolution." },
  { title: "The House of the Seven Gables", author: "Nathaniel Hawthorne", why: "Published in 1851, this novel follows the Pyncheon family in a decaying New England mansion, where a curse said to date from the Salem witch trials seems to pass guilt down the generations. Hawthorne, whose own ancestor was a Salem judge, uses the house to explore inherited wrong and the weight of the past. It is one of the central works of American Gothic.", aka: ["House of the Seven Gables"] },
  { title: "McTeague", author: "Frank Norris", why: "Published in 1899, the novel follows McTeague, a San Francisco dentist without a licence, and his wife Trina, whose lottery win and growing miserliness destroy their marriage. Norris, influenced by Zola, wrote it as a work of American naturalism in which heredity and greed drive the characters. Erich von Stroheim adapted it as the silent film Greed in 1924.", aka: ["McTeague: A Story of San Francisco"] },
  { title: "The Wings of the Dove", author: "Henry James", why: "Published in 1902, the novel follows Kate Croy and Merton Densher, secretly engaged but short of money, who plan to take advantage of Milly Theale, a rich and gravely ill young American. The action moves between London and Venice. James regarded it as among his most ambitious works, and it is a core text of his late style.", aka: ["Wings of the Dove"] },
  { title: "The Ambassadors", author: "Henry James", why: "Published in 1903, the novel follows Lambert Strether, who is sent from Woollett, Massachusetts to Paris to bring home Chad Newsome, whose widowed mother fears he has fallen under a bad influence. Strether instead comes to see a wider kind of life. James later called it the best, all round, of his works." },
  { title: "O Pioneers!", author: "Willa Cather", why: "Published in 1913, the novel follows Alexandra Bergson, a Swedish immigrant's daughter who takes over her family's farm on the Nebraska prairie and makes it prosper while others give up. It was the first of Cather's prairie novels and established her subject and voice. Its portrait of a woman as the settler hero was unusual for its time.", aka: ["O Pioneers"] },
  { title: "Brighton Rock", author: "Graham Greene", why: "Published in 1938, the novel follows Pinkie Brown, a teenage gang leader in 1930s Brighton, who kills a man and is pursued by Ida Arnold, a cheerful amateur detective with a firm sense of right and wrong. Greene, a Catholic convert, built it around questions of sin and grace. He classed it among his serious novels, not his entertainments." },
  { title: "The Bacchae", author: "Euripides", why: "First produced after Euripides' death, around 405 BC, the tragedy tells how the god Dionysus comes to Thebes in disguise and drives its women into ecstatic frenzy, and how King Pentheus, who refuses to honour him, is torn apart by his own mother. Written late in Euripides' life in Macedonia, it is one of the most studied Greek plays, often read as a study of religion and the limits of reason.", aka: ["Bacchae", "Bakkhai"] },
  { title: "A Treatise of Human Nature", author: "David Hume", why: "Published in 1739 and 1740, when Hume was in his twenties, the Treatise sets out to build a science of man on observation and experience, analysing the mind into impressions and ideas and questioning causation, the self and the basis of morals. Hume wrote that it fell dead-born from the press and later recast its main arguments in his Enquiries. It is now regarded as a major work of modern philosophy.", aka: ["Treatise of Human Nature"] },
  { title: "Twilight of the Idols", author: "Friedrich Nietzsche", why: "Written in 1888 and published in 1889, with the subtitle How to Philosophize with a Hammer, this short book is a compact summary of Nietzsche's late thought. It attacks Socrates, Christian morality and the idea of a true world behind appearances in a series of aphorisms and brief essays. Nietzsche presented it as an easy entry point to his philosophy.", aka: ["Götzen-Dämmerung", "The Twilight of the Idols"] },
  { title: "Little Dorrit", author: "Charles Dickens", why: "Serialized in 1855 and 1857 and published as a book in 1857, the novel centres on Amy Dorrit, born in the Marshalsea debtors' prison, and on Arthur Clennam, who returns to London after years abroad and tries to unravel his family's secrets. Dickens's father had been held in the Marshalsea, and the prison and the bureaucratic Circumlocution Office stand for a society that traps its people in debt and delay." },
  { title: "Barnaby Rudge", author: "Charles Dickens", why: "Serialized in 1841 and published as a book the same year, Dickens's first historical novel is set during the anti-Catholic Gordon Riots of London in 1780. It follows Barnaby Rudge, a simple-minded young man swept up in the mob, along with the locksmith Gabriel Varden and his family. Dickens's pet raven Grip appears in the story as Barnaby's companion and is said to have inspired Poe's poem The Raven." },
  { title: "Pamela", author: "Samuel Richardson", why: "Published in 1740, this epistolary novel follows Pamela Andrews, a fifteen-year-old servant who resists the advances of her employer, Mr. B., and is finally rewarded with marriage. Subtitled Virtue Rewarded, it was a bestseller across Europe and is often counted among the first English novels. Henry Fielding mocked it in Shamela and Joseph Andrews.", aka: ["Pamela; or, Virtue Rewarded"] },
  { title: "Phineas Finn", author: "Anthony Trollope", why: "Serialized in 1867 and 1869 and published as a book in 1869, the novel follows Phineas Finn, a young Irish barrister who enters the House of Commons and finds that politics and personal ambition are hard to separate. It is the second book of the Palliser novels, after Can You Forgive Her?. Trollope had himself stood unsuccessfully for Parliament in 1868.", aka: ["Phineas Finn: The Irish Member"] },
  { title: "The Golden Bowl", author: "Henry James", why: "Published in 1904, the novel follows Maggie Verver, the daughter of a wealthy American collector, and her husband, the Italian prince Amerigo, whose old affair with Maggie's friend Charlotte, now her father's wife, gradually comes to light. The golden bowl of the title is a flawed piece of crystal that works as a symbol of the marriages. It was the last of James's three late major novels, after The Wings of the Dove and The Ambassadors." },
  { title: "Light in August", author: "William Faulkner", why: "Published in 1932, the novel is set in Yoknapatawpha County, Mississippi, and weaves together the stories of Lena Grove, a pregnant young woman searching for the father of her child, and Joe Christmas, a laborer whose racial identity is uncertain and who is hounded by the town of Jefferson. It is among Faulkner's most widely read works and deals with race, isolation and religion in the American South." },
  { title: "A Handful of Dust", author: "Evelyn Waugh", why: "Published in 1934, the novel follows Tony Last, a devoted country gentleman whose wife Brenda leaves him for a young man about town and who, after a personal disaster, travels to the Amazon basin. Its title comes from T. S. Eliot's The Waste Land. Waugh drew on his own failed first marriage and on a journey to British Guiana, and he gave the book two endings, a bleak one and a lighter one." },
  { title: "Scoop", author: "Evelyn Waugh", why: "Published in 1938, this comic novel follows William Boot, a quiet nature columnist who is sent by mistake to the African republic of Ishmaelia as a war correspondent for the Daily Beast. Waugh drew on his own time reporting from Abyssinia in 1935 and 1936. It is widely regarded as one of the great satires of newspaper journalism.", aka: ["Scoop: A Novel About Journalists"] },
  { title: "Lost Illusions", author: "Honoré de Balzac", why: "Published in three parts between 1837 and 1843 as part of La Comédie humaine, the novel follows Lucien Chardon, an ambitious young poet from the provincial town of Angoulême who goes to Paris and is drawn into its press, publishing and theatre. His hopes are gradually stripped away by cynicism and corruption. It is one of Balzac's best-known works and links to Splendeurs et misères des courtisanes.", aka: ["Illusions perdues"] },
  { title: "The House of the Dead", author: "Fyodor Dostoevsky", why: "Published in 1860 and 1862, this semi-autobiographical work is presented as the memoir of a man sent to a Siberian prison camp for murdering his wife. It draws on Dostoevsky's own four years of hard labor in Omsk after his arrest in 1849 for involvement with the Petrashevsky Circle. Turgenev, Tolstoy and others praised its sympathetic portrait of the convicts.", aka: ["Notes from a Dead House", "Memoirs from the House of the Dead"] },
  { title: "The Cossacks", author: "Leo Tolstoy", why: "Published in 1863, the novella follows Dmitri Olenin, a young Moscow aristocrat who goes to the Caucasus as a cadet and falls in love with a Cossack girl, Maryanka, in a village on the Terek River. Tolstoy drew on his own years in the Caucasus in the early 1850s. It contrasts the artificial life of the city with what the narrator sees as the natural life of the frontier.", aka: ["Kazaki"] },
  { title: "The Kreutzer Sonata", author: "Leo Tolstoy", why: "Published in 1889, the novella is told by a man, Pozdnyshev, who describes on a train how jealousy and the marriage he considers corrupt led him to murder his wife. Named for Beethoven's violin sonata, it expresses Tolstoy's late views on sex and marriage. It was banned by the Russian censors and by the US Post Office, and Sofia Tolstaya wrote a reply, Whose Fault?.", aka: ["Kreutzer Sonata"] },
  { title: "Lorna Doone", author: "R. D. Blackmore", why: "Published in 1869, the romance is set on Exmoor in the late seventeenth century and is narrated by John Ridd, a farmer whose father was killed by the outlaw Doone family and who falls in love with Lorna, a Doone by upbringing. It became Blackmore's best-known work, and the Exmoor landscape it describes drew many visitors to Devon and Somerset.", aka: ["Lorna Doone: A Romance of Exmoor"] },
  { title: "Arrowsmith", author: "Sinclair Lewis", why: "Published in 1925, the novel follows Martin Arrowsmith, a young doctor who struggles to keep to the ideals of scientific research against the pressures of money, publicity and institutions. Lewis worked with the bacteriologist Paul de Kruif on the medical background. It was awarded the 1926 Pulitzer Prize for the Novel, which Lewis declined." },
  { title: "Elmer Gantry", author: "Sinclair Lewis", why: "Published in 1927, the novel follows Elmer Gantry, a charming and hypocritical salesman who becomes a popular Protestant preacher in the American Midwest. It satirizes revivalist religion and was banned in several American cities and denounced from many pulpits. Burt Lancaster won an Academy Award for playing the title role in the 1960 film." },
  { title: "Peer Gynt", author: "Henrik Ibsen", why: "Published in 1867 as a dramatic poem written in verse, the play follows Peer Gynt, a boastful Norwegian peasant who drifts from the mountains to Morocco and Egypt and back, avoiding commitment at each turn. Ibsen based it on Norwegian folk tales and did not originally intend it for the stage. Edvard Grieg wrote the incidental music for the first production in 1876, which includes Morning Mood and In the Hall of the Mountain King." },
  { title: "Rob Roy", author: "Walter Scott", why: "Published in 1817, the novel is narrated by Francis Osbaldistone, a young Englishman sent to Northumberland and then to Scotland, where he meets the Highland outlaw Rob Roy MacGregor around the time of the 1715 Jacobite rising. It features Scott's character Bailie Nicol Jarvie, a Glasgow magistrate, and is one of the Waverley Novels." },
  { title: "Monadology", author: "Gottfried Wilhelm Leibniz", why: "Written in French in 1714 and first published in 1720, shortly after Leibniz's death, this short work sets out his view that reality is made of simple, indivisible substances called monads, each reflecting the whole universe from its own point of view. It is where he states his idea of pre-established harmony and the claim that this is the best of all possible worlds. It is his most compact statement of his mature metaphysics.", aka: ["La Monadologie"] },
  { title: "Germania", author: "Tacitus", why: "Written around 98 AD, this short Latin work describes the lands, customs and peoples of the Germanic tribes beyond the Rhine and Danube. The Roman historian Tacitus likely relied on earlier sources, since there is no evidence he visited the region, and he sets their simplicity against what he saw as the excesses of Rome. It became an important source for early Germanic history and was later misused in nationalist movements.", aka: ["De origine et situ Germanorum", "On Germany"] },
  { title: "Titus Groan", author: "Mervyn Peake", why: "Published in 1946, the first novel of the Gormenghast sequence is set in an enormous, ritual-bound castle whose ruling Groan family follows ancient ceremonies. It covers the birth of the heir Titus and the rise of the kitchen boy Steerpike, who schemes his way into power. Peake, who was also an illustrator, wrote it during the Second World War, and it is regarded as a landmark of Gothic fantasy.", aka: ["Gormenghast: Titus Groan"] },
  { title: "Pendennis", author: "William Makepeace Thackeray", why: "Serialized in 1848 and 1850 and published as a book in 1850, the novel follows Arthur Pendennis, a young man of country origins who goes to university, falls into a series of unsuitable attachments and becomes a London writer. Thackeray wrote part of it while seriously ill. Often read as semi-autobiographical, it gives a detailed picture of literary and social life in mid-Victorian England.", aka: ["The History of Pendennis"] },
  { title: "Argonautica", author: "Apollonius of Rhodes", why: "Composed in the third century BC, this Greek epic in four books tells how Jason leads the Argonauts to Colchis to fetch the Golden Fleece. The third book, in which Medea falls in love with Jason and helps him, is its best-known part and influenced Virgil's account of Dido. It is the main surviving Hellenistic epic.", aka: ["The Voyage of Argo"] },
  { title: "The Frogs", author: "Aristophanes", why: "First produced in 405 BC and awarded first prize at the Lenaia festival, the comedy shows the god Dionysus travelling to the underworld to bring back a great tragic poet, since Athens has none left. He ends up judging a contest between Aeschylus and Euripides. It is one of the earliest surviving works of literary criticism in dramatic form.", aka: ["Frogs", "Batrachoi"] },
  { title: "Georgics", author: "Virgil", why: "Completed around 29 BC and written at the suggestion of his patron Maecenas, this Latin poem in four books covers crops, trees, livestock and bee-keeping. Behind the practical subject lie themes of labor, order and the recovery of Italy after the civil wars. Virgil wrote it before the Aeneid, and it has been admired by many later poets.", aka: ["The Georgics"] },
  { title: "The Posthumous Memoirs of Brás Cubas", author: "Machado de Assis", why: "Published in 1881, the novel is narrated by Brás Cubas, a wealthy Rio de Janeiro gentleman who tells his life story after his death. Its short chapters, digressions and ironic address to the reader influenced later Brazilian and world fiction. It is often seen as the start of Machado de Assis's mature phase.", aka: ["Epitaph of a Small Winner", "Memórias Póstumas de Brás Cubas", "Posthumous Memoirs of Bras Cubas"] },
  { title: "I Am a Cat", author: "Natsume Sōseki", why: "Serialized from 1905 to 1906 and published in book form in 1905 to 1907, Sōseki's first novel is narrated by an unnamed house cat who observes the family of its owner, a schoolteacher, and his circle of friends. Through the cat's detached eye it satirizes the manners of Meiji Japan and the educated classes. It made Sōseki famous.", aka: ["I Am a Cat (Wagahai wa neko de aru)", "Wagahai wa neko de aru", "I am a Cat"] },
  { title: "Botchan", author: "Natsume Sōseki", why: "Published in 1906, the novel is narrated by a hot-tempered young man from Tokyo who takes a job as a mathematics teacher at a school in a provincial town. He clashes with colleagues and pupils and gives nicknames to those around him. Drawing on Sōseki's own time teaching in Matsuyama, it remains one of the most widely read comic novels in Japan.", aka: ["Bocchan", "Botchan (Bocchan)"] },
  { title: "No Longer Human", author: "Osamu Dazai", why: "Published in 1948 shortly before the author's death, the novel is presented through the notebooks of Ōba Yōzō, a man who feels cut off from other people and hides behind a clowning manner. His life moves through school, left-wing activism, drink and relationships that fail. It is one of the best-selling Japanese novels and is often read as partly autobiographical.", aka: ["Ningen Shikkaku", "The Setting Sun and No Longer Human"] },
  { title: "The Sound of the Mountain", author: "Yasunari Kawabata", why: "Serialized between 1949 and 1954, the novel centres on Ogata Shingo, an elderly Tokyo businessman who notices signs of his own aging and watches the marriage of his son fall apart, while growing close to his daughter-in-law. Set in postwar Kamakura, it is one of the works for which Kawabata is best known and was cited when he received the Nobel Prize in 1968.", aka: ["Sound of the Mountain", "Yama no oto"] },
  { title: "Quicksand", author: "Nella Larsen", why: "Published in 1928, the novel follows Helga Crane, a young woman of mixed Danish and African-American parentage who moves between a Southern Black college, Chicago, Harlem and Denmark without finding a place where she belongs. Larsen's first novel is a central work of the Harlem Renaissance and an early treatment of race, class and sexuality." },
  { title: "Passing", author: "Nella Larsen", why: "Published in 1929, Larsen's second novel tells of Irene Redfield and Clare Kendry, two light-skinned Black women who knew each other as girls in Chicago. Clare has been living as a white woman and married a white man who is hostile to Black people, and the two women's renewed contact in Harlem brings tension and danger. It is a major work of the Harlem Renaissance and was adapted as a film in 2021." },
  { title: "Process and Reality", author: "Alfred North Whitehead", why: "Based on the Gifford Lectures delivered at Edinburgh in 1927 and 1928 and published in 1929, this book presents Whitehead's metaphysics, in which the world consists of momentary events or occasions of experience rather than fixed substances. It is notoriously difficult but founded the school of process philosophy, which has influenced theology and the philosophy of science.", aka: ["Process and Reality: An Essay in Cosmology"] },
  { title: "The Principles of Psychology", author: "William James", why: "Published in two volumes in 1890 after twelve years of work, the book surveys the new science of psychology, covering habit, attention, the self and emotion. Its chapter on the stream of thought introduced a phrase that spread into literature. James later published an abridged Briefer Course, and the work shaped American psychology and philosophy.", aka: ["Principles of Psychology"] },
  { title: "The Gallic War", author: "Julius Caesar", why: "Written in the 50s BC, the Commentarii de Bello Gallico give Caesar's own account of his campaigns in Gaul, Britain and across the Rhine between 58 and 50 BC. Written in the third person and in plain, clear Latin, it served both as a record and as political self-presentation in Rome. It has long been a standard text for students of Latin.", aka: ["Commentarii de Bello Gallico", "Commentaries on the Gallic War", "De Bello Gallico"] },
  { title: "Rhetoric", author: "Aristotle", why: "Compiled in the fourth century BC from Aristotle's lecture notes, the Rhetoric defines the art as the ability to see the available means of persuasion. It sets out the three modes of appeal, ethos, pathos and logos, and analyses emotions, audiences and styles of argument. It is the founding work of the Western theory of persuasion and a companion to the Poetics.", aka: ["The Art of Rhetoric", "Ars Rhetorica"] },
  { title: "Enneads", author: "Plotinus", why: "Compiled by his pupil Porphyry and published around 301 AD, the Enneads gather the treatises Plotinus wrote in Rome in the third century. They are grouped into six sets of nine and set out a system in which all things flow from the One, through Intellect and Soul, and the soul seeks to return. Plotinus founded Neoplatonism, and the work influenced later Christian, Jewish and Islamic thought.", aka: ["The Enneads"] },
  { title: "The Education of Henry Adams", author: "Henry Adams", why: "Privately printed in 1907 and published in 1918, a few months after the author's death, this autobiography is written in the third person and tells of a man from a famous political family trying to find a pattern in the world. Its contrast of the Virgin and the Dynamo as symbols of faith and technology is well known. It won the Pulitzer Prize in 1919 and was named by the Modern Library as the top English-language nonfiction book of the twentieth century.", aka: ["Education of Henry Adams"] },
  { title: "The Golden Bough", author: "James George Frazer", why: "First published in two volumes in 1890 and expanded to twelve volumes between 1906 and 1915, the work begins with the priesthood of Diana at Nemi and moves outward to compare myths, rites and beliefs across cultures. Frazer proposed a progression from magic to religion to science. Many of his conclusions have been rejected, but the book greatly influenced modern literature, including T. S. Eliot's The Waste Land.", aka: ["Golden Bough"] },
  { title: "Critique of Practical Reason", author: "Immanuel Kant", why: "Published in 1788, this book follows the Critique of Pure Reason and examines how reason can guide the will. Kant argues that moral duty rests on a categorical imperative given by reason itself and that freedom, God and immortality are postulates of morality. It is the central text of Kant's ethics and, with the Groundwork, a base of modern moral philosophy.", aka: ["Kritik der praktischen Vernunft", "The Critique of Practical Reason"] },
  { title: "Elements of the Philosophy of Right", author: "G. W. F. Hegel", why: "Published in 1820, with the title page dated 1821, this work sets out Hegel's political philosophy as a series of stages of freedom: abstract right, morality and ethical life, which includes the family, civil society and the state. It was written as a textbook for his Berlin lectures. It strongly influenced Marx and later political thought.", aka: ["Philosophy of Right", "Grundlinien der Philosophie des Rechts", "Outlines of the Philosophy of Right"] },
  { title: "Ecclesiastical History of the English People", author: "Bede", why: "Completed around 731 by a monk of Wearmouth and Jarrow, the Latin work covers the history of Christianity in Britain from Roman times to Bede's day, with the mission of Augustine of Canterbury and the conversion of the Anglo-Saxon kingdoms at its centre. It is the main source for early English history. Bede's use of the anno Domini system helped spread it.", aka: ["Historia ecclesiastica gentis Anglorum", "A History of the English Church and People", "The Ecclesiastical History of the English People"] },
  // Round 115 (2026-10-17): 20 titles. Fiction gaps in French, German and
  // English 19th-20th century (Brontë, Mann, Goethe, Dumas, Flaubert, Lafayette,
  // Lesage, Chekhov, Woolf, Balzac); non-fiction gaps in Hegel, sociology,
  // political history, Aristotle/Plato and early modern prose.
  { title: "Villette", author: "Charlotte Brontë", why: "Published in 1853, Brontë's last novel follows Lucy Snowe, a reserved young Englishwoman who takes a teaching post at a girls' school in the Belgian city of Labassecour, a fictional stand-in for Brussels. It draws on the author's own years in Brussels and is narrated in a guarded, unreliable first person. Critics have long ranked its study of isolation and repressed feeling above Jane Eyre for psychological depth.", aka: ["Villette"] },
  { title: "Death in Venice", author: "Thomas Mann", why: "Published in 1912, this novella follows Gustav von Aschenbach, an eminent and disciplined German writer who travels to Venice and becomes fixated on a teenage boy while a cholera epidemic is concealed by the authorities. Mann uses the story to examine artistic discipline, desire and decay. It is the best-known of his shorter works and the source of Visconti's 1971 film and Britten's 1973 opera.", aka: ["Der Tod in Venedig"] },
  { title: "Wilhelm Meister's Apprenticeship", author: "Johann Wolfgang von Goethe", why: "Published in 1795-96, the novel follows Wilhelm, a merchant's son who leaves business for the theatre and slowly finds that his real education lies in his encounters with people and ideas. It is the model for the German Bildungsroman, the novel of formation, and the genre takes its shape from it. Later novelists including Keller, Novalis and Mann reacted to it directly.", aka: ["Wilhelm Meisters Lehrjahre"] },
  { title: "The Three Musketeers", author: "Alexandre Dumas", why: "Serialized in 1844, this historical adventure follows the young Gascon d'Artagnan, who comes to Paris to join the King's Musketeers in the 1620s and falls in with Athos, Porthos and Aramis. Plots around Cardinal Richelieu, Queen Anne and the Duke of Buckingham drive the story. Dumas wrote it with the researcher Auguste Maquet, and its pace made it a template for the adventure novel.", aka: ["Les Trois Mousquetaires", "Three Musketeers"] },
  { title: "Sentimental Education", author: "Gustave Flaubert", why: "Published in 1869, the novel follows Frédéric Moreau, a young provincial who comes to Paris in the 1840s, pursues the married Madame Arnoux and drifts through the revolution of 1848 and the Second Empire without achieving anything. Flaubert worked on it for years and called it a moral history of his generation. Its deliberately flat hero and ironic distance influenced Henry James, Joyce and Proust.", aka: ["L'Éducation sentimentale", "A Sentimental Education"] },
  { title: "The Princess of Clèves", author: "Madame de La Fayette", why: "Published anonymously in 1678, this short novel set at the court of Henri II follows a young noblewoman who marries without love, falls for the Duke of Nemours and confesses her feeling to her husband. It is often called the first psychological novel in French. Its analysis of passion and restraint shaped the French tradition of introspective fiction.", aka: ["La Princesse de Clèves", "The Princesse de Cleves"] },
  { title: "Gil Blas", author: "Alain-René Lesage", why: "Published in parts between 1715 and 1735, this picaresque novel follows Gil Blas of Santillane, a Spanish youth who serves a long series of masters, from doctors and archbishops to courtiers and bandits. Lesage set it in Spain but wrote a French satire of society. It was widely translated, and Smollett's English version helped model the English picaresque novel.", aka: ["Histoire de Gil Blas de Santillane", "The Adventures of Gil Blas of Santillane"] },
  { title: "The Seagull", author: "Anton Chekhov", why: "First staged in 1896 in St Petersburg, where it failed, and revived in 1898 by the Moscow Art Theatre, this four-act play centres on the young writer Konstantin, the aspiring actress Nina and the established actress Arkadina and her lover, the writer Trigorin. It turns on unreturned love and artistic ambition. The Moscow production established Chekhov's indirect, mood-driven dramatic method.", aka: ["Chaika", "The Sea-Gull"] },
  { title: "Jacob's Room", author: "Virginia Woolf", why: "Published in 1922, the novel traces the short life of Jacob Flanders, from boyhood to Cambridge, London and Greece, mostly through what the people around him notice and fail to notice. It ends with the First World War. It was Woolf's first experimental novel, and in it she began the techniques she later developed in Mrs Dalloway and To the Lighthouse." },
  { title: "Cousin Bette", author: "Honoré de Balzac", why: "Published in 1846, the novel is part of The Human Comedy. It follows Lisbeth Fischer, a poor and embittered relative who sets out to ruin her prosperous Parisian cousins and the philandering Baron Hulot. Balzac treats money, sex and family obligation as a system of cause and effect. It is often paired with Cousin Pons as his late achievement.", aka: ["La Cousine Bette"] },
  { title: "Science of Logic", author: "G. W. F. Hegel", why: "Published between 1812 and 1816, with a revised first book in 1832, this is Hegel's account of the categories of thought, moving from being through essence to the concept. It is the systematic core on which his philosophy of nature and spirit rests. It is dense and difficult, but it underlies the dialectical method later taken over by Marx and many 20th-century thinkers.", aka: ["Wissenschaft der Logik", "Hegel's Science of Logic"] },
  { title: "The Elementary Forms of Religious Life", author: "Émile Durkheim", why: "Published in 1912, this study takes the totemic clan religion of Australian Aboriginal peoples as the simplest case and argues that religion is the way a society represents itself to its members. It introduces the distinction between sacred and profane and the idea of collective effervescence. It is a founding text of the sociology of religion and still widely taught.", aka: ["Les Formes élémentaires de la vie religieuse", "Elementary Forms of Religious Life"] },
  { title: "The Old Regime and the Revolution", author: "Alexis de Tocqueville", why: "Published in 1856, this history argues that the French Revolution continued the centralization of the monarchy rather than breaking with it, and that the Old Regime had already weakened the nobility and local liberties. Tocqueville worked in provincial archives. The book remains a central reference for debates on revolution and state power.", aka: ["L'Ancien Régime et la Révolution", "The Ancien Regime and the Revolution"] },
  { title: "Persian Letters", author: "Montesquieu", why: "Published anonymously in 1721, this epistolary work imagines two Persian travellers, Usbek and Rica, writing home about French society while a crisis grows in Usbek's harem in Isfahan. The foreigner's eye lets Montesquieu satirize the Church, the monarchy and Parisian fashion, and the harem plot examines despotism. It is both a bestselling Enlightenment satire and an early work of political theory.", aka: ["Lettres persanes"] },
  { title: "On the Soul", author: "Aristotle", why: "Composed in the fourth century BC, this treatise defines the soul as the form of a living body and surveys nutrition, perception, imagination and intellect, with an obscure account of active intellect. It founded the study of psychology as a branch of natural philosophy. Medieval Islamic and Latin commentators argued over it for centuries.", aka: ["De Anima", "Peri Psyches"] },
  { title: "Timaeus", author: "Plato", why: "A late dialogue from the fourth century BC in which Timaeus gives a speech on the making of the cosmos by a divine craftsman, the Demiurge, who shapes matter after eternal forms. It covers the world soul, the geometry of the elements and the structure of the human body. In Chalcidius's Latin partial translation it was the main Platonic text available in medieval Europe." },
  { title: "Lives of the Most Eminent English Poets", author: "Samuel Johnson", why: "Written between 1779 and 1781 as prefaces for an edition of the poets, this collection gives biographies and critical judgments of fifty-two poets from Cowley to Gray. It includes the famous lives of Milton, Dryden, Pope and Swift. Johnson's mix of anecdote and blunt criticism established English literary biography and criticism.", aka: ["Lives of the Poets", "Lives of the English Poets"] },
  { title: "The Anatomy of Melancholy", author: "Robert Burton", why: "First published in 1621 and enlarged through five editions until 1651, this vast work by an Oxford clergyman treats melancholy as a disease, covering its causes, symptoms and cures through medicine, philosophy, theology and a great deal of quotation. It is both a medical text and a literary showpiece. Its digressive learning influenced Sterne, Johnson and Keats." },
  { title: "Lectures on the Philosophy of History", author: "G. W. F. Hegel", why: "Delivered at Berlin between 1822 and 1830 and published after Hegel's death from student notes, the lectures present world history as the progress of the consciousness of freedom, from the ancient Orient through Greece and Rome to the Germanic world. The scheme has been heavily criticized, but it set the terms for later philosophy of history and its critics.", aka: ["Vorlesungen über die Philosophie der Geschichte", "The Philosophy of History"] },
  { title: "Religio Medici", author: "Thomas Browne", why: "Written around 1635 and published in 1642, this confession by a Norwich physician sets out his religious opinions, mixing Anglican faith, tolerance and scientific curiosity in ornate prose. It circulated first in unauthorized copies and was quickly translated into Latin and other languages. It is a landmark of seventeenth-century English prose.", aka: ["The Religion of a Physician"] },
  // Round 116 (2026-10-18): 20 titles. Fiction gaps in Austen, Joyce, Woolf,
  // Gothic and German classics; non-fiction gaps in Victorian prose, early modern
  // philosophy and science, Reformation theology and Freud.
  { title: "Mansfield Park", author: "Jane Austen", why: "Published in 1814, Austen's third novel follows Fanny Price, a poor girl sent to live with her wealthy relatives the Bertrams at Mansfield Park, where she grows up as a quiet outsider. The arrival of the glamorous Crawford siblings and a scandalous plan to stage the play Lovers' Vows test the family's values. It is the most morally serious of her novels and has divided readers over its modest heroine.", aka: ["The Mansfield Park"] },
  { title: "Dubliners", author: "James Joyce", why: "Published in 1914 after years of delay by printers and publishers, this collection of fifteen stories portrays ordinary Dubliners in childhood, adolescence, maturity and public life. Joyce wrote it in a spare, exact style he called scrupulous meanness. It ends with The Dead, often ranked among the finest short stories in English." },
  { title: "The Waves", author: "Virginia Woolf", why: "Published in 1931, this experimental novel follows six friends, Bernard, Susan, Rhoda, Neville, Jinny and Louis, from childhood to old age through alternating soliloquies. Short interludes describe the sun rising and setting over the sea. The death of their friend Percival hangs over the group. It is Woolf's most formally radical work." },
  { title: "The Vicar of Wakefield", author: "Oliver Goldsmith", why: "Published in 1766, the novel follows Dr Primrose, a gentle country clergyman who loses his fortune, sees his daughters deceived and his family struck by a series of misfortunes before a reversal restores them. It mixes sentiment, satire and moral reflection. It was hugely popular in the 18th and 19th centuries and admired by Goethe." },
  { title: "The Monk", author: "Matthew Lewis", why: "Published in 1796 when Lewis was around twenty, this Gothic novel follows Ambrosio, a celebrated Spanish monk whose pride and desire lead him from temptation to crime. It includes a demonic bargain, a nun in a convent crypt and several interwoven tales. It caused a scandal for its violence and sexual content, and earned Lewis the nickname Monk Lewis." },
  { title: "Michael Kohlhaas", author: "Heinrich von Kleist", why: "Published in 1810, this novella set in 16th-century Germany tells of a horse dealer who is cheated by a nobleman and finds no justice in the courts. He raises a band of followers and burns towns in pursuit of redress. Kleist examines the pull between the sense of justice and the order of law. It is one of the best-known German novellas." },
  { title: "Elective Affinities", author: "Johann Wolfgang von Goethe", why: "Published in 1809, the novel follows Eduard and Charlotte, a married couple whose country estate is disturbed by the arrival of the Captain and the young Ottilie. Goethe borrows an idea from chemistry, in which substances combine and separate by affinity, to describe the attractions among the four. It is his most unsparing study of marriage and passion.", aka: ["Die Wahlverwandtschaften", "The Elective Affinities"] },
  { title: "The Robbers", author: "Friedrich Schiller", why: "First staged in 1782 in Mannheim, Schiller's first play follows Karl Moor, a noble student who becomes leader of a band of outlaws after being cheated by his brother Franz. It sets filial duty and rebellion against corruption in society. A landmark of the Sturm und Drang movement, it brought the young author immediate fame.", aka: ["Die Räuber"] },
  { title: "The Private Memoirs and Confessions of a Justified Sinner", author: "James Hogg", why: "Published in 1824, the novel pairs an editor's account with the memoir of Robert Wringhim, a young Scot raised in extreme Calvinism who believes his salvation is certain and is drawn into murder by a charming companion, Gil-Martin. The two accounts leave open whether the devil or delusion is at work. It anticipates later doubles and unreliable narrators in fiction.", aka: ["Confessions of a Justified Sinner"] },
  { title: "The Bostonians", author: "Henry James", why: "Published in 1886, the novel is set among the women's rights movement in Boston. Olive Chancellor and the Southern conservative Basil Ransom contest the future of Verena Tarrant, a young gifted public speaker. James uses the triangle to examine reform, ambition and the demands of private feeling. It was poorly received on release and is now valued as a social comedy." },
  { title: "Sartor Resartus", author: "Thomas Carlyle", why: "Serialized in Fraser's Magazine in 1833-34 and published as a book in 1836, this work presents itself as an editor's review of a German professor's philosophy of clothes. Under the joke it carries Carlyle's account of a spiritual crisis, his rejection of materialism and his call to find meaning in work. Its odd form influenced Victorian prose." },
  { title: "Culture and Anarchy", author: "Matthew Arnold", why: "Published in 1869, this collection of essays argues that culture, defined as the pursuit of the best that has been thought and said, can offset the drift of industrial Britain toward anarchy. Arnold sorts society into Barbarians, Philistines and the Populace and sets Hellenism against Hebraism. It is a central text in debates on education and cultural authority." },
  { title: "Dialogues Concerning Natural Religion", author: "David Hume", why: "Published after his death in 1779, this work stages a conversation among Cleanthes, Philo and Demea about whether the order of the world proves the existence and nature of God. Philo's objections to the argument from design, and the problem of evil, are commonly read as Hume's own. It is a model of philosophical dialogue and a central text in the philosophy of religion." },
  { title: "The Subjection of Women", author: "John Stuart Mill", why: "Published in 1869, this essay argues that the legal subordination of women to men is wrong in itself and holds back human progress. Mill attacks the idea that women's roles are natural and defends equal rights in marriage, education and employment. He drew on discussions with Harriet Taylor Mill. It became a key text of liberal feminism." },
  { title: "Opticks", author: "Isaac Newton", why: "Published in English in 1704, this work sets out Newton's experiments with prisms and lenses showing that white light is a mixture of rays of different refrangibility and colour. It closes with a series of Queries speculating on light, matter and force. Written in a clear experimental style, it was a model for 18th-century experimental science.", aka: ["Opticks: or, A Treatise of the Reflexions, Refractions, Inflexions and Colours of Light"] },
  { title: "Meditations on First Philosophy", author: "René Descartes", why: "Published in Latin in 1641, this work of six meditations sets out to rebuild knowledge from a position of radical doubt. Descartes reaches the certainty of his own existence as a thinking thing, argues for God's existence and for a distinction of mind and body. The first edition included objections from Hobbes, Gassendi and others with his replies. It is a founding text of modern philosophy.", aka: ["Meditationes de prima philosophia", "Meditations"] },
  { title: "Theologico-Political Treatise", author: "Baruch Spinoza", why: "Published anonymously in 1670, this book applies historical criticism to the Bible and argues that Scripture teaches obedience and charity, not natural philosophy. Spinoza defends freedom of thought and calls for the separation of theology from the authority of the state. It was condemned and banned across Europe, and it shaped the radical Enlightenment.", aka: ["Tractatus Theologico-Politicus"] },
  { title: "A Letter Concerning Toleration", author: "John Locke", why: "Written in Latin during Locke's exile in the Netherlands and published in 1689, this short work argues that the state's authority covers civil interests and not the salvation of souls, and that coercion cannot produce genuine belief. Locke excludes atheists and Catholics from toleration. It is a foundational text of religious liberty.", aka: ["Epistola de Tolerantia", "Letter on Toleration"] },
  { title: "Institutes of the Christian Religion", author: "John Calvin", why: "First published in Latin in 1536 and expanded until its final edition in 1559, this work presents Reformed Protestant theology in a systematic form, covering the knowledge of God, the Trinity, Scripture, sin, Christ, predestination and church order. Calvin also produced a French version. It is the principal statement of Calvinist doctrine.", aka: ["Institutio Christianae Religionis", "The Institutes of the Christian Religion"] },
  { title: "Totem and Taboo", author: "Sigmund Freud", why: "Published in 1913, this book applies psychoanalysis to anthropology, comparing the taboos and totemism of tribal societies with obsessional neuroses. Freud proposes that society and religion began in the killing of a tyrannical father by his sons, who then felt guilt. The anthropology has been widely rejected, but the book shaped Freud's later work on culture.", aka: ["Totem und Tabu"] },
  // Round 117 (2026-10-19): 20 titles. Fiction gaps in Brontë, Eliot, Zola, Butler, Defoe,
  // Kipling and Wells; non-fiction gaps in Kant, Kierkegaard, James, Russell, Voltaire,
  // Machiavelli, Castiglione and Thoreau.
  { title: "Shirley", author: "Charlotte Brontë", why: "Published in 1849 and set in Yorkshire during the Napoleonic Wars and the Luddite disturbances, this novel follows two friends, the reserved Caroline Helstone and the wealthy, independent Shirley Keeldar. Their love stories unfold against conflict between mill owners and workers. It is Brontë's only novel with a wide social canvas and is notable for its treatment of women's limited choices." },
  { title: "Daniel Deronda", author: "George Eliot", why: "Published in 1876, Eliot's last novel interweaves two plots: Gwendolen Harleth's disastrous marriage to the cold Grandcourt, and the young Daniel Deronda's discovery of his Jewish origins and his commitment to a Jewish national future. It is her most ambitious study of moral choice and of English attitudes to Jews. Critics have long debated its two unequal halves." },
  { title: "Nana", author: "Émile Zola", why: "Published in 1880 as the ninth novel of the Rougon-Macquart cycle, it follows Nana, a Parisian actress and courtesan who rises from poverty to ruin the men around her. Zola uses her career to depict the vanity and corruption of Second Empire society. It was a commercial sensation and a scandal for its frankness." },
  { title: "Pan Tadeusz", author: "Adam Mickiewicz", why: "Published in 1834 in Paris, this verse epic of twelve books is set in Lithuania in 1811-12 and follows the feud between two noble families and the love story of Tadeusz and Zosia. It describes country life, hunts and a mushroom-gathering expedition with great warmth. It is regarded as the Polish national epic.", aka: ["Sir Thaddeus"] },
  { title: "The Way of All Flesh", author: "Samuel Butler", why: "Published posthumously in 1903 but written mostly in the 1870s and 1880s, this semi-autobiographical novel follows Ernest Pontifex through the narrow religious upbringing imposed by his clergyman father, a failed ordination and a spell in prison. Butler attacks Victorian family life and hypocrisy with dry irony. It was a major influence on early twentieth-century writers." },
  { title: "Erewhon", author: "Samuel Butler", why: "Published anonymously in 1872, this satirical novel describes a traveller who crosses mountains in a colonial country and finds Erewhon, a society that punishes illness as a crime and has banned machines. Butler uses it to mock Victorian morals, religion and the theory of evolution applied to machines. The title is an anagram of nowhere.", aka: ["Erewhon, or Over the Range"] },
  { title: "Moll Flanders", author: "Daniel Defoe", why: "Published in 1722, this novel presents the memoirs of a woman born in Newgate prison who goes through several marriages, a spell as a thief and transportation to Virginia. Defoe presents it as a true confession and balances its moral claims with lively detail of survival. It is an early landmark of the English novel.", aka: ["The Fortunes and Misfortunes of the Famous Moll Flanders"] },
  { title: "Kim", author: "Rudyard Kipling", why: "Published in 1901, the novel follows Kimball O'Hara, an orphaned Irish boy living on the streets of Lahore, who becomes the disciple of a Tibetan lama seeking a sacred river and is recruited into the British secret service during the Great Game. Kipling fills it with the sights and languages of India. It is often read as his finest long work." },
  { title: "The Island of Doctor Moreau", author: "H. G. Wells", why: "Published in 1896, this short novel follows Edward Prendick, a shipwrecked man who lands on an island where Doctor Moreau is carrying out surgical experiments to turn animals into human-like creatures. Wells uses it to raise questions about cruelty, evolution and the limits of science. It was received as shocking and remains a staple of science fiction." },
  { title: "Three Men in a Boat", author: "Jerome K. Jerome", why: "Published in 1889, this comic account of a two-week boat trip up the Thames by three friends and a dog, George, Harris, J. and Montmorency, was meant as a travel guide but became a humorous classic. Its digressions are full of anecdotes about hapless amateurs. It has stayed in print since its first publication.", aka: ["Three Men in a Boat (To Say Nothing of the Dog)"] },
  { title: "Civil Disobedience", author: "Henry David Thoreau", why: "First delivered as a lecture and published in 1849 as Resistance to Civil Government, this essay grew from Thoreau's night in jail for refusing to pay a poll tax in protest against slavery and the Mexican War. He argues that individuals have a duty to follow conscience over unjust laws. It later inspired Gandhi and Martin Luther King Jr.", aka: ["Resistance to Civil Government", "On the Duty of Civil Disobedience"] },
  { title: "Perpetual Peace", author: "Immanuel Kant", why: "Published in 1795, this short philosophical sketch proposes terms for ending war between states, including a ban on standing armies, republican constitutions and a federation of free states. Kant takes the form of a peace treaty with articles and a supplement. It is a key early text for liberal theories of international relations.", aka: ["Zum ewigen Frieden", "Toward Perpetual Peace"] },
  { title: "Groundwork of the Metaphysics of Morals", author: "Immanuel Kant", why: "Published in 1785, this short work seeks to establish the supreme principle of morality. Kant argues that moral worth lies in acting from duty and introduces the categorical imperative, including the formula of treating humanity always as an end and never merely as a means. It is the starting point for his later ethics.", aka: ["Grundlegung zur Metaphysik der Sitten", "Groundwork for the Metaphysics of Morals"] },
  { title: "Either/Or", author: "Søren Kierkegaard", why: "Published in 1843 under the pseudonym Victor Eremita, this two-volume work presents the papers of an aesthete, including the Diary of the Seducer, and the letters of Judge William, who defends the ethical life of marriage and duty. Kierkegaard sets out the choice between the two ways of living without resolving it. It is a founding work of existentialism.", aka: ["Enten-Eller", "Either-Or"] },
  { title: "Pragmatism", author: "William James", why: "Published in 1907 from lectures given at the Lowell Institute and Columbia, this book presents pragmatism as a method that tests ideas by their practical consequences. James applies it to disputes over free will, God and truth, and argues that true beliefs are those that work in experience. It brought the pragmatist movement to a wide public.", aka: ["Pragmatism: A New Name for Some Old Ways of Thinking"] },
  { title: "The Problems of Philosophy", author: "Bertrand Russell", why: "Published in 1912, this short introduction asks whether anything can be known with certainty and moves through appearance and reality, knowledge by acquaintance and description, universals and the limits of knowledge. Russell writes for general readers and defends the value of philosophy. It has been in print ever since and is one of the most read introductions." },
  { title: "The Book of the Courtier", author: "Baldassare Castiglione", why: "Published in 1528, this dialogue is set at the court of Urbino in 1507 and records conversations among courtiers on the qualities of the ideal courtier, including grace, sprezzatura and the proper role of the court lady. It was translated across Europe and shaped ideas of gentlemanly conduct for centuries.", aka: ["Il Libro del Cortegiano", "The Courtier"] },
  { title: "Discourses on Livy", author: "Niccolò Machiavelli", why: "Written around 1517 and published in 1531, this commentary on the first ten books of Livy's history of Rome considers how republics are founded, kept and lost. Machiavelli praises conflict between classes and the use of citizen armies. It complements The Prince and is a key text of republican political thought.", aka: ["Discorsi sopra la prima Deca di Tito Livio", "Discourses on the First Decade of Titus Livius"] },
  { title: "Letters on the English", author: "Voltaire", why: "Published in English in 1733 and in French as the Lettres philosophiques in 1734, these essays record Voltaire's exile in England and compare its religious toleration, science, trade and literature with France. He writes about Quakers, Newton, Locke and Shakespeare. The French authorities condemned the book, and it helped spread Enlightenment ideas.", aka: ["Lettres philosophiques", "Letters Concerning the English Nation", "Philosophical Letters"] },
  { title: "Philosophical Dictionary", author: "Voltaire", why: "First published in 1764 as the Portable Philosophical Dictionary and enlarged in later editions, this work collects short alphabetical essays on religion, history, tolerance and human affairs. Voltaire mixes wit with attacks on superstition and church power. It was banned in several places and is among his most characteristic writings.", aka: ["Dictionnaire philosophique"] },
  // Round 118 (2026-10-20): 20 titles. Fiction gaps in Edgeworth, Walpole, Melville x2, Twain, Kipling,
  // Buchan, London, Doyle and Maugham; non-fiction gaps in Plato x2, Rousseau x2, Nietzsche x2,
  // Kierkegaard, Mill, Bacon and Emerson.
  { title: "Castle Rackrent", author: "Maria Edgeworth", why: "Published in 1800, this short novel is narrated by Thady Quirk, the loyal steward of an Anglo-Irish family, who recounts the careless rule of four successive Rackrent owners, from the drinker Sir Patrick to the spendthrift Sir Condy. Through his unreliable voice Edgeworth shows how absentee landlords and debt ruined their estate. It is often called the first regional novel in English.", aka: ["Castle Rackrent: An Hibernian Tale"] },
  { title: "The Castle of Otranto", author: "Horace Walpole", why: "Published in 1764, this short novel opens with the death of Conrad, heir to the Prince of Otranto, crushed by a giant helmet on his wedding day. His father Manfred tries to secure his line by marrying his son's bride, Isabella, while supernatural events pursue the family. Walpole first presented it as a translated medieval manuscript. It is generally regarded as the first Gothic novel.", aka: ["Otranto"] },
  { title: "Typee", author: "Herman Melville", why: "Published in 1846 and drawn on Melville's own time in the Marquesas Islands in 1842, this travel romance follows Tommo, a sailor who deserts his whaling ship on Nuku Hiva and lives among the Typee people. He is treated kindly but fears being held captive and eaten. The book criticises missionaries and colonial contact and was Melville's first success.", aka: ["Typee: A Peep at Polynesian Life", "Typee: A Romance of the South Seas"] },
  { title: "The Confidence-Man", author: "Herman Melville", why: "Published on 1 April 1857, this novel is set on a Mississippi steamboat, the Fidele, on April Fool's Day. A series of strangers, apparently one man in different guises, ask passengers for trust and money. Melville uses the encounters to question faith, charity and honesty in America. Reviewers found it baffling at the time, and it is now seen as a bold satirical work.", aka: ["The Confidence-Man: His Masquerade"] },
  { title: "Pudd'nhead Wilson", author: "Mark Twain", why: "Published in 1894, this novel is set in the Missouri river town of Dawson's Landing, where the enslaved Roxy swaps her light-skinned infant son with the master's baby. The boys grow up in each other's places until the town's eccentric lawyer, David Wilson, uses fingerprints to expose the truth at a murder trial. Twain examines race, slavery and the arbitrary nature of social status.", aka: ["The Tragedy of Pudd'nhead Wilson"] },
  { title: "The Jungle Book", author: "Rudyard Kipling", why: "Published in 1894, this collection of linked stories is set in India and centres on Mowgli, a child raised by wolves and taught the Law of the Jungle by Baloo the bear and Bagheera the panther while evading the tiger Shere Khan. It also includes tales such as Rikki-Tikki-Tavi and Toomai of the Elephants. The stories use animal fable to explore law, loyalty and belonging." },
  { title: "The Thirty-Nine Steps", author: "John Buchan", why: "Published in 1915, this short thriller follows Richard Hannay, a Scottish mining engineer in London who finds a neighbour murdered after warning him of a plot to steal British naval secrets. Suspected of the killing, Hannay flees to Scotland, pursued by both the police and German agents. Its pace and chase structure made it a founding work of the modern spy thriller.", aka: ["The 39 Steps"] },
  { title: "The Call of the Wild", author: "Jack London", why: "Published in 1903, this short novel follows Buck, a large, pampered dog taken from a California estate and sold to work as a sled dog during the Klondike Gold Rush. Hardened by cruel masters and the Yukon cold, Buck gradually draws on ancestral instincts and joins the wild. London sets survival and primitive nature against civilisation." },
  { title: "The Hound of the Baskervilles", author: "Arthur Conan Doyle", why: "Serialised in The Strand Magazine in 1901-02, this Sherlock Holmes novel sends Holmes and Dr Watson to Dartmoor to look into the death of Sir Charles Baskerville and a family legend of a spectral hound. Watson watches over the heir, Sir Henry, while Holmes works from a distance. Doyle blends detection with Gothic atmosphere, and it is the most famous of the four Holmes novels.", aka: ["The Hound of the Baskervilles: Another Adventure of Sherlock Holmes"] },
  { title: "Of Human Bondage", author: "W. Somerset Maugham", why: "Published in 1915, this long semi-autobiographical novel follows Philip Carey, an orphan with a club foot, through boarding school, art study in Paris and medical training in London. He is held back by an obsessive, humiliating love for the waitress Mildred. Maugham traces his loss of religious faith and slow search for a meaning to his life." },
  { title: "Apology", author: "Plato", why: "Written shortly after 399 BC, this work gives Plato's version of the speech Socrates made at his trial in Athens on charges of impiety and corrupting the young. Socrates explains his mission of questioning his fellow citizens, claims to know only that he knows nothing, and states that the unexamined life is not worth living. After conviction he accepts the death sentence.", aka: ["The Apology of Socrates", "Apologia"] },
  { title: "Phaedo", author: "Plato", why: "This dialogue, written in the fourth century BC, is set in the prison cell on the last day of Socrates's life and is narrated by his follower Phaedo. Socrates offers several arguments for the immortality of the soul, including the theory of Forms, before drinking hemlock. It is one of Plato's principal statements on death, knowledge and the soul.", aka: ["Phaedon"] },
  { title: "Discourse on Inequality", author: "Jean-Jacques Rousseau", why: "Published in 1755 in answer to a prize question set by the Academy of Dijon, this work imagines human life in a state of nature and then traces how private property, comparison and law created inequality and dependence. Rousseau argues that civilisation corrupted a naturally free and compassionate being. It laid the ground for his later political theory.", aka: ["Discourse on the Origin and Basis of Inequality Among Men", "Second Discourse", "Discours sur l'origine et les fondements de l'inegalite parmi les hommes"] },
  { title: "Reveries of the Solitary Walker", author: "Jean-Jacques Rousseau", why: "Written between 1776 and 1778 and left unfinished at Rousseau's death, this work is a set of ten 'walks' in which he reflects freely on solitude, memory, botany and his sense of persecution. It was published in 1782. Much admired for its calm and lyrical prose, it influenced the Romantic cult of nature and inner feeling.", aka: ["Les Reveries du promeneur solitaire", "Reveries of a Solitary Walker"] },
  { title: "The Gay Science", author: "Friedrich Nietzsche", why: "First published in 1882 and expanded in 1887, this book of aphorisms, verse and short essays treats knowledge, art and morality with a light, questioning touch. It contains the parable of the madman announcing that God is dead and the first statement of the idea of eternal recurrence. It marks the turn toward his mature philosophy.", aka: ["Die froehliche Wissenschaft", "The Joyful Wisdom", "The Joyous Science"] },
  { title: "The Antichrist", author: "Friedrich Nietzsche", why: "Written in 1888 and published in 1895, this short polemic attacks Christianity as a morality of weakness and resentment that denies life. Nietzsche contrasts it with the figure of Jesus as he reads him, and blames Paul and the church for what followed. It is among the last works he completed before his collapse.", aka: ["Der Antichrist"] },
  { title: "The Sickness Unto Death", author: "Soren Kierkegaard", why: "Published in 1849 under the pseudonym Anti-Climacus, this work defines despair as a sickness of the self, which arises when a person fails to relate rightly to themselves and to God. Kierkegaard sets out the forms of despair, from ignorance of it to defiance, and treats faith as its only cure. It is a central text of existentialism.", aka: ["Sygdommen til Doden"] },
  { title: "Considerations on Representative Government", author: "John Stuart Mill", why: "Published in 1861, this work argues that representative democracy is the best form of government because it educates citizens through participation. Mill proposes proportional representation to protect minorities from the tyranny of the majority, supports votes for women, and discusses the limits of democracy for a society not yet ready for it. It is a classic of liberal political theory." },
  { title: "The New Atlantis", author: "Francis Bacon", why: "Left unfinished and published in 1627, a year after Bacon's death, this utopian tale tells how sailors reach the island of Bensalem and discover a well-ordered, pious society ruled by a scientific institution, Salomon's House. The college gathers knowledge to improve human life. The book is an early picture of organised scientific research and influenced the founding of learned societies.", aka: ["Nova Atlantis"] },
  { title: "Nature", author: "Ralph Waldo Emerson", why: "Published anonymously in 1836, this essay of eight short chapters argues that the natural world is a source of spiritual insight and that individuals should look at it directly rather than through inherited tradition. It contains the image of the transparent eyeball. It is regarded as the founding statement of American transcendentalism.", aka: ["Nature (1836)"] },
  // Round 119 (2026-10-21): 20 titles. Fiction gaps in Forster, Gissing, Smollett, Beckford, Maturin, Godwin,
  // Cooper, Hawthorne, London, Haggard, Chesterton, Maugham, Voltaire, Meredith, Scott and Burnett;
  // non-fiction gaps in Nietzsche x2, Kierkegaard and Dewey.
  { title: "Maurice", author: "E. M. Forster", why: "Written in 1913-14 but published only in 1971, after Forster's death, this novel follows Maurice Hall, a conventional middle-class Englishman who falls in love with his Cambridge friend Clive Durham, and later with the gamekeeper Alec Scudder. Forster insisted on a happy ending and withheld the book for decades. It is an early English novel of same-sex love." },
  { title: "New Grub Street", author: "George Gissing", why: "Published in 1891, this novel contrasts two London writers: Edwin Reardon, a serious novelist who is slowly ruined by poverty and his wife's expectations, and Jasper Milvain, a pragmatic journalist who succeeds by adapting to the market. Gissing shows how commerce and cheap periodicals shaped literary life in the late Victorian period.", aka: ["Grub Street"] },
  { title: "The Expedition of Humphry Clinker", author: "Tobias Smollett", why: "Published in 1771, the year of Smollett's death, this comic epistolary novel follows the ill-tempered Welsh squire Matthew Bramble and his household on a tour of Britain, told through the letters of several members of the party. Humphry Clinker is a poor postilion who joins them. The book mixes satire of spa towns and cities with warm comedy.", aka: ["Humphry Clinker"] },
  { title: "Vathek", author: "William Beckford", why: "Written in French and first published in English in 1786, this Oriental Gothic tale follows the Caliph Vathek, who abandons faith in pursuit of forbidden knowledge and power after meeting a sinister Giaour. His quest leads to the underground Hall of Eblis, where the damned suffer. Beckford wrote it in a few days, and it influenced Byron and later Gothic writers.", aka: ["Vathek, an Arabian Tale", "Vathek: An Arabian Tale"] },
  { title: "Melmoth the Wanderer", author: "Charles Maturin", why: "Published in 1820, this Irish Gothic novel is built from nested tales around Melmoth, a man who sold his soul for a long life and searches for someone willing to take his place. A student, John Melmoth, discovers the family legend and meets victims of the Inquisition and others who refused the bargain. It influenced Balzac and Wilde.", aka: ["Melmoth"] },
  { title: "Caleb Williams", author: "William Godwin", why: "Published in 1794 under the subtitle Things as They Are, this novel follows Caleb, a young secretary who discovers that his respected employer, Falkland, committed a murder. Falkland uses his wealth and influence to hunt Caleb across England. Godwin, a political philosopher, wrote it to show how power and unjust institutions corrupt individuals. It is an early thriller of pursuit.", aka: ["Things as They Are", "Things As They Are; or, The Adventures of Caleb Williams"] },
  { title: "The Deerslayer", author: "James Fenimore Cooper", why: "Published in 1841, this is the last written but chronologically first of Cooper's Leatherstocking Tales. It tells of the young frontiersman Natty Bumppo, called Deerslayer, who helps his friend Hurry Harry and the Hutter family on Lake Glimmerglass during the French and Indian War. It shows his first kill, his friendship with the Delaware chief Chingachgook, and his moral code.", aka: ["The Deerslayer; or, The First War-Path"] },
  { title: "The Marble Faun", author: "Nathaniel Hawthorne", why: "Published in 1860, this romance is set among American artists in Rome. The painter Miriam, the sculptor Kenyon, the pure Hilda and the childlike Count Donatello, who resembles the Faun of Praxiteles, are drawn together when Donatello kills a man who has been stalking Miriam. Hawthorne uses the crime to explore guilt, innocence and the idea of a fortunate fall.", aka: ["Transformation", "The Marble Faun; or, The Romance of Monte Beni"] },
  { title: "White Fang", author: "Jack London", why: "Published in 1906 as a companion to The Call of the Wild, this novel follows a wolf-dog born in the Yukon wilderness who passes from Native owners to the brutal Beauty Smith, who trains him to fight, and is finally rescued by the mining engineer Weedon Scott. London reverses the earlier book by tracing an animal's movement from the wild toward civilisation." },
  { title: "King Solomon's Mines", author: "H. Rider Haggard", why: "Published in 1885, this adventure novel is narrated by the hunter Allan Quatermain, who joins Sir Henry Curtis and Captain Good to search southern Africa for Curtis's missing brother and the legendary diamond mines of King Solomon. They cross the desert and the mountains to the kingdom of Kukuanaland. It was a bestseller and founded the lost-world adventure genre.", aka: ["King Solomons Mines"] },
  { title: "The Man Who Was Thursday", author: "G. K. Chesterton", why: "Published in 1908 with the subtitle A Nightmare, this metaphysical thriller follows Gabriel Syme, a poet recruited as a detective to infiltrate a council of seven anarchists named after the days of the week. He is elected Thursday and then discovers that nearly everyone in the circle is also an undercover policeman, and that their leader Sunday is something stranger. It mixes comedy, farce and theology.", aka: ["Thursday"] },
  { title: "The Moon and Sixpence", author: "W. Somerset Maugham", why: "Published in 1919, this novel is narrated by a young writer who observes Charles Strickland, a London stockbroker who abandons his wife and family to paint. Strickland lives in poverty in Paris and later in Tahiti, driven by single-minded genius and callous to those around him. The character was loosely inspired by Paul Gauguin.", aka: ["Moon and Sixpence"] },
  { title: "Zadig", author: "Voltaire", why: "First published in 1747 as Zadig, ou la Destinee, this philosophical tale follows a wise young Babylonian who suffers one misfortune after another through no fault of his own, from a lost marriage to slavery and exile. An angel finally explains the workings of providence. Voltaire uses the story to ask whether events follow a hidden order or chance.", aka: ["Zadig ou la Destinee", "Zadig, or The Book of Fate", "Zadig, or Destiny"] },
  { title: "The Egoist", author: "George Meredith", why: "Published in 1879, this comic novel centres on Sir Willoughby Patterne, a wealthy, handsome and thoroughly self-absorbed country gentleman. His engagement to the intelligent Clara Middleton collapses as she sees how he regards her only as a mirror of himself. Meredith examines vanity and male privilege in an ironic, elaborately witty style, and the book is considered his best.", aka: ["The Egoist: A Comedy in Narrative"] },
  { title: "Kenilworth", author: "Walter Scott", why: "Published in 1821, this historical novel is set in the reign of Elizabeth I and tells of Amy Robsart, who has secretly married Robert Dudley, Earl of Leicester, the Queen's favourite. Court intrigue and the villain Varney lead to tragedy as Elizabeth visits Kenilworth Castle in 1575. Scott builds the story around a famous royal progress and the question of whether Dudley can keep his marriage hidden." },
  { title: "The Secret Garden", author: "Frances Hodgson Burnett", why: "Published in 1911, this children's novel follows Mary Lennox, a sour, neglected girl orphaned in India and sent to her uncle's gloomy house on the Yorkshire moors. She discovers a locked, neglected garden and, with the help of the housemaid's brother Dickon and her invalid cousin Colin, brings it back to life. The garden and the moor restore all three children's health." },
  { title: "Human, All Too Human", author: "Friedrich Nietzsche", why: "Published in 1878 with the subtitle A Book for Free Spirits, this collection of aphorisms marks Nietzsche's break with Wagner and Schopenhauer and his turn to a sceptical, scientific manner. It examines morality, religion, art and the psychology of motives, treating them as products of human history rather than eternal truths. He expanded it with two further volumes in 1879-80.", aka: ["Human All Too Human", "Menschliches, Allzumenschliches"] },
  { title: "Daybreak", author: "Friedrich Nietzsche", why: "Published in 1881 with the subtitle Thoughts on the Prejudices of Morality, this book of aphorisms is the first in which Nietzsche openly questions the origin and value of moral feelings. He suggests that customs and unconscious drives, not reason or divine command, underlie our judgments of good and evil. It leads directly to The Gay Science and On the Genealogy of Morality.", aka: ["The Dawn of Day", "Dawn", "Morgenroete"] },
  { title: "Philosophical Fragments", author: "Soren Kierkegaard", why: "Published in 1844 under the pseudonym Johannes Climacus, this short work asks whether eternal truth can have a historical beginning. It contrasts the Socratic idea that truth is recollected from within with the Christian idea that a teacher who is also God must supply both the truth and the capacity to receive it. It introduces the 'absolute paradox' and the 'leap' of faith.", aka: ["Philosophiske Smuler", "Philosophical Crumbs"] },
  { title: "Experience and Nature", author: "John Dewey", why: "Published in 1925 and based on the Paul Carus Lectures, this work sets out Dewey's naturalistic metaphysics. He argues that experience is not a veil between mind and world but a continuous interaction between a living organism and its environment, and that philosophy should start there. It is a major statement of American pragmatism." },
  // Round 120 (2026-10-22): 20 titles. Fiction gaps in Lawrence, Thackeray, Disraeli, Melville (Omoo, companion to Typee),
  // Peacock and Barrie; non-fiction gaps in anthropology/sociology (Mauss, Evans-Pritchard, Mead, Kropotkin), history
  // (Bloch, Huizinga, Burckhardt, Josephus) and philosophy (Bergson, Merleau-Ponty, Gadamer, Lukacs, Adorno/Horkheimer, Berkeley).
  { title: "Lady Chatterley's Lover", author: "D. H. Lawrence", why: "First printed privately in Florence in 1928, this novel tells of Constance Chatterley, trapped in a marriage to a paralysed aristocrat, and her affair with the gamekeeper Mellors. Lawrence uses it to attack industrial England's separation of mind and body. The unexpurgated text was banned in Britain until Penguin's 1960 edition, whose acquittal in an obscenity trial became a landmark case.", aka: ["Lady Chatterley"] },
  { title: "Barry Lyndon", author: "William Makepeace Thackeray", why: "Serialised in 1844 as The Luck of Barry Lyndon, this picaresque novel is narrated by an Irish adventurer who boasts of his rise through the armies and gambling tables of eighteenth-century Europe. The reader gradually sees through his self-flattering account. It is an early, sustained use of the unreliable narrator, and the basis of Stanley Kubrick's 1975 film.", aka: ["The Luck of Barry Lyndon"] },
  { title: "Sybil", author: "Benjamin Disraeli", why: "Published in 1845 with the subtitle The Two Nations, this novel is a leading example of the condition-of-England novel. Disraeli, later prime minister, describes England as divided into the rich and the poor, 'two nations between whom there is no intercourse and no sympathy', and draws on parliamentary reports on factory and mining conditions and on the Chartist movement.", aka: ["Sybil, or The Two Nations", "Sybil or The Two Nations"] },
  { title: "Omoo", author: "Herman Melville", why: "Published in 1847 as the sequel to Typee, this narrative follows the narrator after he leaves the Marquesas on an Australian whaler, joins a mutiny, and drifts through Tahiti as a beachcomber. Melville uses the story to criticise missionary influence and colonial administration in the Pacific. It was his second book and, like Typee, sold well in his lifetime.", aka: ["Omoo: A Narrative of Adventures in the South Seas"] },
  { title: "Nightmare Abbey", author: "Thomas Love Peacock", why: "Published in 1818, this short satirical novel gathers a house party of gloomy intellectuals at a decaying mansion. Its characters are affectionate caricatures of contemporaries, including Shelley (Scythrop), Coleridge (Mr Flosky) and Byron (Mr Cypress). Peacock mocks Romantic melancholy and German idealism through conversation rather than plot, a form that influenced later novels of ideas." },
  { title: "Peter Pan", author: "J. M. Barrie", why: "First staged in London in 1904 as Peter Pan; or, The Boy Who Wouldn't Grow Up and published in novel form in 1911 as Peter and Wendy, this story follows the Darling children to Neverland, where Peter refuses to grow up. Beneath its adventure it is a work about childhood, mothers and mortality. Barrie gave the rights to Great Ormond Street Hospital.", aka: ["Peter and Wendy", "Peter Pan and Wendy"] },
  { title: "The Gift", author: "Marcel Mauss", why: "Published in 1925 as Essai sur le don, this essay compares gift exchange in Polynesia, Melanesia and the Pacific Northwest, including the Kula ring and the potlatch. Mauss argues that gifts are never free: they carry obligations to give, to receive and to return. He called such exchange a 'total social phenomenon', and the essay shaped the anthropology of exchange and later work in economic sociology.", aka: ["Essai sur le don", "The Gift: The Form and Reason for Exchange in Archaic Societies"] },
  { title: "Feudal Society", author: "Marc Bloch", why: "Published in two volumes in 1939 and 1940, this study treats feudalism as a whole social system, covering kinship, lordship, dependence, classes and mentalities, rather than as a set of legal rules. It is a founding work of the Annales school of history, which co-founder Bloch led with Lucien Febvre. Bloch joined the French Resistance and was shot by the Germans in 1944.", aka: ["La Societe feodale"] },
  { title: "The Waning of the Middle Ages", author: "Johan Huizinga", why: "Published in Dutch in 1919 as Herfsttij der Middeleeuwen, this study of life, art and thought in fourteenth- and fifteenth-century France and the Low Countries treats the period as an age of exhausted forms rather than a prelude to the Renaissance. Using chronicles, sermons and paintings, Huizinga reconstructs a culture of intense emotion and elaborate ritual. It remains a model of cultural history.", aka: ["The Autumn of the Middle Ages", "Herfsttij der Middeleeuwen"] },
  { title: "The Civilization of the Renaissance in Italy", author: "Jacob Burckhardt", why: "Published in 1860, this book established the Renaissance as a distinct period of European history. Burckhardt describes the rise of the individual, the state as a work of art, the revival of antiquity and a new secular outlook in the Italian cities. Later scholars have challenged his sharp break with the Middle Ages, but the framework still structures how the period is taught.", aka: ["The Civilisation of the Renaissance in Italy", "Die Cultur der Renaissance in Italien"] },
  { title: "Creative Evolution", author: "Henri Bergson", why: "Published in 1907, this work argues that life cannot be explained by mechanism or by pre-set purpose, and that evolution is a continuous creative process driven by an 'elan vital'. Bergson contrasts intellect, which fixes and divides, with intuition, which grasps duration. He received the Nobel Prize in Literature in 1927, and the book influenced Whitehead, Deleuze and modernist writers.", aka: ["L'Evolution creatrice"] },
  { title: "Phenomenology of Perception", author: "Maurice Merleau-Ponty", why: "Published in 1945, this work argues that perception is not a passive reception of data by a detached mind but an activity of the lived body in the world. Merleau-Ponty draws on Husserl and Heidegger and on clinical cases of brain injury to show that body, space and other people are given together. It is a central text of French phenomenology and informs current work on embodied cognition.", aka: ["Phenomenologie de la perception"] },
  { title: "Truth and Method", author: "Hans-Georg Gadamer", why: "Published in 1960, this is the main statement of philosophical hermeneutics. Gadamer argues that understanding a text, artwork or tradition is not a neutral method but an event in which interpreter and object are shaped by history and prejudice. He introduces the 'fusion of horizons' and rejects the idea that scientific method is the only route to truth. It is central to debates on interpretation in the humanities.", aka: ["Wahrheit und Methode"] },
  { title: "History and Class Consciousness", author: "Georg Lukacs", why: "Published in 1923, this collection of essays reads Marx through Hegel and introduces the concept of reification, in which social relations take the form of things under commodity capitalism. Lukacs argues that the proletariat can grasp society as a totality. Condemned by the Communist International and later disowned by its author, it became the founding text of Western Marxism and shaped the Frankfurt School." },
  { title: "Dialectic of Enlightenment", author: "Theodor W. Adorno and Max Horkheimer", why: "Written during exile in the United States and circulated in 1944, then published in 1947, this book argues that Enlightenment reason, in seeking to dominate nature, turns into domination of people. Its chapters link myth, instrumental reason, anti-Semitism and the 'culture industry'. It is the best-known text of the Frankfurt School and a starting point for critical theory.", aka: ["Dialektik der Aufklarung"] },
  { title: "A Treatise Concerning the Principles of Human Knowledge", author: "George Berkeley", why: "Published in 1710 when Berkeley was twenty-five, this work argues that material substance does not exist apart from perception, summed up in the phrase 'esse est percipi' (to be is to be perceived). Berkeley builds his idealism by attacking Locke's abstract ideas and the distinction between primary and secondary qualities. Hume and Kant both responded to it.", aka: ["Principles of Human Knowledge", "The Principles of Human Knowledge"] },
  { title: "Witchcraft, Oracles and Magic among the Azande", author: "E. E. Evans-Pritchard", why: "Published in 1937 and based on fieldwork in southern Sudan in the late 1920s, this ethnography shows that Azande beliefs about witchcraft and oracles form a coherent system of reasoning within their own premises. It reframed debates about 'primitive mentality' and rationality, shaped British social anthropology, and remains central in philosophy of social science.", aka: ["Witchcraft Oracles and Magic Among the Azande", "Witchcraft, Oracles, and Magic Among the Azande"] },
  { title: "Mutual Aid: A Factor of Evolution", author: "Peter Kropotkin", why: "Published in 1902, this book answers Thomas Huxley's picture of nature as a struggle of all against all. The Russian naturalist and anarchist, drawing on Siberian fieldwork, documents cooperation among animals, tribes, medieval cities and modern associations and argues that mutual aid is a major factor in evolutionary success. It is a foundational text for the study of cooperation.", aka: ["Mutual Aid"] },
  { title: "Mind, Self, and Society", author: "George Herbert Mead", why: "Compiled by Charles W. Morris from students' lecture notes and published in 1934, three years after Mead's death, this book argues that the self arises through social interaction and language, as a person learns to take the attitudes of others. Mead distinguishes the 'I' from the 'me' and describes the 'generalized other'. It founded symbolic interactionism in sociology and social psychology.", aka: ["Mind Self and Society"] },
  { title: "The Jewish War", author: "Flavius Josephus", why: "Written in the 70s CE by a Jewish commander who surrendered to the Romans and became a client of the Flavian emperors, this history narrates the Jewish revolt against Rome of 66-73 CE, including the siege of Jerusalem and the destruction of the Temple in 70 and the fall of Masada. It is the main source for the war, though it must be read critically for Josephus's own defence.", aka: ["The Wars of the Jews", "Jewish War", "History of the Jewish War"] },
  // Round 121 (2026-10-22, second run): 20 titles. Fiction: James, Hasek, Soderberg, Dostoevsky, Gorky, Pater.
  // Non-fiction: Roman history/encyclopaedia (Sallust, Polybius, Pliny), 19th-c. philosophy and social theory (Feuerbach, Stirner,
  // Bagehot, Maine, Tylor, Tonnies, Condorcet), 20th-c. thought (Marcuse, Moore) and Japanese essays (Kamo no Chomei, Kenko).
  { title: "The Awkward Age", author: "Henry James", why: "Serialised in 1898-99 and published in 1899, this novel is built almost entirely from dialogue. It follows Nanda Brookenham, a young woman coming of age in a London drawing-room society that expects girls to be kept innocent while the adults around her talk freely about scandal. James drops narrative commentary to let conversation carry the story, an experiment that anticipates his late style and the modern dialogue novel.", aka: ["Awkward Age"] },
  { title: "The Good Soldier Svejk", author: "Jaroslav Hasek", why: "Left unfinished at Hasek's death in 1923 and published in instalments from 1921, this Czech comic novel follows a seemingly dim-witted Prague dog-seller who drifts through the Austro-Hungarian army in the First World War. By agreeing eagerly with every order, Svejk exposes the absurdity of military and imperial bureaucracy. It is among the most translated Czech books and a model for later anti-war satire such as Catch-22.", aka: ["The Good Soldier Schweik", "Osudy dobreho vojaka Svejka za svetove valky", "Svejk"] },
  { title: "Doctor Glas", author: "Hjalmar Soderberg", why: "Published in 1905, this Swedish novel is the diary of a Stockholm physician who is asked by a woman to help her avoid the attentions of her husband, a stern clergyman. Glas gradually considers murdering the pastor and weighs the ethics of doing so. A cold, psychologically precise study of isolation and moral reasoning, it is often compared to Dostoevsky and Camus.", aka: ["Doktor Glas"] },
  { title: "Poor Folk", author: "Fyodor Dostoevsky", why: "Dostoevsky's first novel, published in 1846, is told in letters between Makar Devushkin, an ageing clerk, and Varvara, a young woman he supports from his meagre salary. The critic Belinsky hailed it as the arrival of a major talent. Its sympathy for the humiliated and its reworking of Gogol's The Overcoat set the direction of Russian social realism.", aka: ["Bednye lyudi", "Poor People"] },
  { title: "Mother", author: "Maxim Gorky", why: "Written in 1906 while Gorky was in the United States and based on a real 1902 May Day demonstration at Sormovo, this novel follows Pelageya Nilovna, a working-class widow who is gradually drawn into the revolutionary activity of her son Pavel. It was later held up in the Soviet Union as the first work of socialist realism, though it is more affecting as a story of a woman finding a voice.", aka: ["Mat"] },
  { title: "Marius the Epicurean", author: "Walter Pater", why: "Published in 1885, this philosophical romance follows a young Roman in the second century CE as he moves from the religion of his childhood through Epicurean pleasure-seeking and Stoicism to the edge of early Christianity. Pater uses it to set out his idea of a life spent in refined perception. It is a key text of English aestheticism and influenced Wilde.", aka: ["Marius the Epicurian"] },
  { title: "The Conspiracy of Catiline", author: "Sallust", why: "Written about 42 BCE, this short history by a former supporter of Caesar narrates the failed plot of the patrician Catiline to seize power in Rome in 63 BCE, which Cicero helped defeat. Sallust uses it to argue that greed and ambition had corrupted the Republic. His compressed, moralising Latin style shaped later historians, notably Tacitus.", aka: ["Bellum Catilinae", "Catiline's War", "Catilina", "The War with Catiline"] },
  { title: "The Rise of the Roman Empire", author: "Polybius", why: "Written in the second century BCE by a Greek hostage taken to Rome, the Histories set out to explain how Rome came to rule the Mediterranean in under fifty-three years. Polybius is a pragmatic historian who insists on causes over anecdote and compares the Roman constitution to Greek ones. His theory of the cycle of constitutions influenced Machiavelli and the framers of the American Constitution.", aka: ["The Histories of Polybius", "Polybius Histories", "Histories (Polybius)"] },
  { title: "Naturalis Historia", author: "Pliny the Elder", why: "Completed around 77 CE and dedicated to the emperor Titus, this encyclopaedia in 37 books covers cosmology, geography, anthropology, zoology, botany, medicine and mineralogy, including the history of art. Pliny claims to have drawn on about 2,000 works. It is the largest surviving work of Roman scholarship; Pliny died in 79 CE while observing the eruption of Vesuvius.", aka: ["Natural History", "Pliny's Natural History", "The Natural History of Pliny"] },
  { title: "The Essence of Christianity", author: "Ludwig Feuerbach", why: "Published in 1841, this book argues that God is a projection of human qualities onto an imagined being, and that theology is therefore really anthropology. Feuerbach calls for love of humanity to replace religious devotion. It had a strong influence on the young Marx and Engels, and George Eliot translated it into English in 1854.", aka: ["Das Wesen des Christentums"] },
  { title: "The Ego and Its Own", author: "Max Stirner", why: "Published in 1844, this book rejects every fixed idea above the individual, from God and the state to humanity and morality, as a 'spook' to which the self is wrongly subordinated. Stirner argues for a radical egoism of the unique person. Marx and Engels devoted much of The German Ideology to refuting it, and it remains a reference point for individualist anarchism.", aka: ["Der Einzige und sein Eigentum", "The Ego and His Own"] },
  { title: "The English Constitution", author: "Walter Bagehot", why: "Serialised in 1865-67, this study separates the 'dignified' parts of British government, such as the monarchy, which win popular loyalty, from the 'efficient' parts, chiefly the cabinet, which actually rule. Bagehot, editor of The Economist, observes the system as it works rather than as the law describes it. It is a classic of political description, quoted by monarchs and prime ministers.", aka: ["English Constitution"] },
  { title: "Ancient Law", author: "Henry Sumner Maine", why: "Published in 1861, this book traces how legal systems develop from rules tied to family and status to rules based on individual contract, in Maine's phrase 'from Status to Contract'. Drawing on Roman and Indian law, it founded comparative legal history and early anthropology of law. Its evolutionary schema has been revised, but the question it posed remains central.", aka: ["Ancient Law: Its Connection with the Early History of Society"] },
  { title: "Primitive Culture", author: "Edward Burnett Tylor", why: "Published in 1871, this two-volume work gives the first widely cited anthropological definition of culture as the complex whole of knowledge, belief, art, morals, law and custom acquired by members of society. Tylor also proposes 'animism' as the origin of religion and a unilinear scheme of cultural evolution. The scheme is now rejected, but the book established anthropology as an academic field in Britain.", aka: ["Primitive Culture: Researches into the Development of Mythology, Philosophy, Religion, Art and Custom"] },
  { title: "Community and Society", author: "Ferdinand Tonnies", why: "First published in 1887 as Gemeinschaft und Gesellschaft, this work distinguishes face-to-face communities bound by kinship, tradition and shared feeling from modern societies held together by contract, calculation and self-interest. The pair of concepts became a foundational framework of sociology, informing Weber, Durkheim and later writers on modernity and urbanisation.", aka: ["Gemeinschaft und Gesellschaft", "Community and Association"] },
  { title: "One-Dimensional Man", author: "Herbert Marcuse", why: "Published in 1964, this book argues that advanced industrial society absorbs opposition by satisfying created needs through consumption and technology, flattening thought and politics into a single dimension. Marcuse, a Frankfurt School philosopher, held out hope for outsiders and students. It became an intellectual touchstone for the New Left of the 1960s.", aka: ["One Dimensional Man"] },
  { title: "Principia Ethica", author: "G. E. Moore", why: "Published in 1903, this book argues that 'good' is a simple, indefinable property, and that defining it in terms of pleasure or evolution commits the 'naturalistic fallacy'. Moore also defends the view that the best things are personal affection and the appreciation of beauty. It founded modern analytic ethics and strongly influenced the Bloomsbury Group.", aka: ["Principia Ethica"] },
  { title: "Sketch for a Historical Picture of the Progress of the Human Mind", author: "Marquis de Condorcet", why: "Written in 1793-94 while Condorcet was in hiding from the Jacobins, and published posthumously in 1795, this work divides history into ten stages and predicts a future of unlimited progress through education, equality and science. Condorcet died in prison soon after finishing it. It is a founding statement of the Enlightenment belief in progress.", aka: ["Esquisse d'un tableau historique des progres de l'esprit humain", "Outlines of an Historical View of the Progress of the Human Mind"] },
  { title: "Hojoki", author: "Kamo no Chomei", why: "Written in 1212 by a former court poet who became a hermit, this short Japanese essay describes the fires, whirlwinds, famine and earthquake that struck Kyoto, then the author's retreat to a ten-foot-square hut. It reflects on impermanence and attachment in Buddhist terms. It is a classic of Japanese prose, often paired with Essays in Idleness.", aka: ["An Account of My Hut", "The Ten Foot Square Hut", "Hojoki: An Account of My Hut"] },
  { title: "Essays in Idleness", author: "Yoshida Kenko", why: "Compiled in the 1330s, the Tsurezuregusa is a collection of 243 short pieces on aesthetics, manners, religion, memory and everyday life, written by a Buddhist priest and former courtier. Kenko prizes the beauty of transience and incompleteness, as in his remark that cherry blossoms are best seen as they scatter. It is a founding text of Japanese aesthetic sensibility.", aka: ["Tsurezuregusa", "Essays in Idleness: The Tsurezuregusa of Kenko"] },
  // Round 122 (2026-10-23): 20 titles, ~2:1 non-fiction per the Librarian ratio.
  // Fiction: Stifter, Jacobsen, Schnitzler, Broch, Leskov, Lagerlof, Jokai. Non-fiction: Romantic criticism (Coleridge, Shelley), German historicism (Herder, Fichte),
  // Santayana, Spencer, Pareto, Radcliffe-Brown, Levinas, Habermas, Procopius, Quintilian, Vatsyayana.
  { title: "Indian Summer", author: "Adalbert Stifter", why: "Published in 1857, this Austrian novel follows Heinrich Drendorf, a young man who is educated in science, art and conduct by the reclusive Baron Risach at his rose-covered estate. Almost nothing dramatic happens; the book is a slow, exact portrait of cultivation and patience. Nietzsche counted it among the few German prose works worth rereading, and it is the central text of Biedermeier fiction.", aka: ["Der Nachsommer"] },
  { title: "Niels Lyhne", author: "J. P. Jacobsen", why: "Published in 1880, this Danish novel follows an idealistic young man who loses his faith, fails in love and ends as a soldier in the war of 1864. Jacobsen, a trained botanist and an early Darwinian, makes atheism the book's central test of character. It deeply influenced Rilke and Thomas Mann and is the best known novel of Danish naturalism.", aka: ["Niels Lyhne: A Novel"] },
  { title: "Dream Story", author: "Arthur Schnitzler", why: "Published in 1926, this novella follows a Viennese doctor, Fridolin, who after his wife Albertine confesses a fantasy of infidelity wanders through a night of erotic temptations and a masked ritual. Schnitzler blurs dream and reality to expose the desires beneath bourgeois marriage. Stanley Kubrick adapted it as Eyes Wide Shut in 1999.", aka: ["Traumnovelle", "Rhapsody: A Dream Novel", "Rhapsody"] },
  { title: "The Sleepwalkers", author: "Hermann Broch", why: "Published in 1931-32, this trilogy of linked novels set in 1888, 1903 and 1918 follows a Prussian officer, a bookkeeper and a deserter as the shared values of Europe dissolve. Broch interleaves narrative with essays on the disintegration of values, a method that shaped the modern philosophical novel. It is a landmark of Austro-German modernism.", aka: ["Die Schlafwandler"] },
  { title: "Lady Macbeth of the Mtsensk District", author: "Nikolai Leskov", why: "Published in 1865, this short novel follows Katerina Izmailova, a merchant's bored wife in provincial Russia who takes a lover and commits murders to keep him. Leskov tells it in a flat, dry voice that makes the passion and violence more disturbing. Shostakovich turned it into an opera in 1934, which Stalin's regime famously denounced.", aka: ["Lady Macbeth of Mtsensk", "Ledi Makbet Mtsenskogo uezda"] },
  { title: "Gosta Berling's Saga", author: "Selma Lagerlöf", why: "Published in 1891 as Lagerlof's debut, this Swedish novel follows a defrocked minister who becomes one of the cavaliers of the Varmland estate of Ekeby, a band of spendthrift gentlemen living on legend and music. Lagerlof blends folk tale, romance and moral fable. It launched her career and helped her win the Nobel Prize in 1909, the first woman so honoured.", aka: ["The Story of Gosta Berling", "Gosta Berlings saga"] },
  { title: "Black Diamonds", author: "Mor Jokai", why: "Published in 1870, this Hungarian novel by the most popular author of his age follows a coal-mining venture, a rising class of industrialists and a rivalry over the future of the country. Jokai pairs adventure and romance with a portrait of capitalism arriving in Hungary. It is among the best known Hungarian novels in translation.", aka: ["Fekete gyemantok", "The Black Diamonds"] },
  { title: "Biographia Literaria", author: "Samuel Taylor Coleridge", why: "Published in 1817, this half-autobiography, half-critical treatise gives Coleridge's account of his intellectual development, his break with Wordsworth's theory of poetic diction and his distinction between the primary imagination, the secondary imagination and mere fancy. It also contains the phrase willing suspension of disbelief. It is the founding work of English Romantic criticism.", aka: ["Biographia Literaria: Biographical Sketches of My Literary Life and Opinions"] },
  { title: "A Defence of Poetry", author: "Percy Bysshe Shelley", why: "Written in 1821 in reply to Thomas Love Peacock's essay The Four Ages of Poetry, and published only in 1840, this essay argues that poetry is the root of morality, law and civilisation because it exercises the imagination. It ends with the claim that poets are the unacknowledged legislators of the world. It is a core text of Romantic literary theory.", aka: ["Defence of Poetry", "A Defense of Poetry", "Defense of Poetry"] },
  { title: "Ideas for the Philosophy of History of Mankind", author: "Johann Gottfried Herder", why: "Published in four parts between 1784 and 1791 and left unfinished, this work treats human history as a natural development shaped by climate, geography and language, and holds that each culture has its own centre of gravity and must be understood on its own terms. It challenged Enlightenment universalism and became a source of historicism and cultural nationalism.", aka: ["Ideen zur Philosophie der Geschichte der Menschheit", "Reflections on the Philosophy of the History of Mankind", "Outlines of a Philosophy of the History of Man"] },
  { title: "Addresses to the German Nation", author: "Johann Gottlieb Fichte", why: "Delivered as lectures in Berlin in 1807-08 while the city was under French occupation, and published in 1808, these speeches call for a national system of education to renew a defeated Germany. Fichte argues that language and shared culture make a nation. The work was later read as a founding text of German nationalism, though it also contains a cosmopolitan strain.", aka: ["Reden an die deutsche Nation", "Speeches to the German Nation"] },
  { title: "The Life of Reason", author: "George Santayana", why: "Published in five volumes in 1905-06 (Reason in Common Sense, Society, Religion, Art and Science), this work traces how reason shapes human life from instinct to ideals. It contains the line that those who cannot remember the past are condemned to repeat it. It is the major statement of Santayana's naturalism and a classic of American philosophy.", aka: ["Life of Reason", "The Life of Reason: or, The Phases of Human Progress", "Reason in Common Sense"] },
  { title: "The Study of Sociology", author: "Herbert Spencer", why: "Published in 1873 after serialisation, this book argues that society can be studied scientifically and examines the obstacles to doing so: bias of education, class, politics and religion. It was widely read in Britain and the United States and helped shape the academic discipline. It is a founding text of sociological method.", aka: ["Study of Sociology"] },
  { title: "The Mind and Society", author: "Vilfredo Pareto", why: "Published in Italian in 1916 as the Trattato di sociologia generale and translated into English in 1935, this four-volume work argues that most human action is driven by non-logical sentiments that people rationalise afterwards. It develops the theory of the circulation of elites. It is one of the founding works of modern sociology and political science.", aka: ["Trattato di sociologia generale", "Treatise on General Sociology"] },
  { title: "The Andaman Islanders", author: "A. R. Radcliffe-Brown", why: "Based on fieldwork in 1906-08 and published in 1922, this ethnography describes the social life, ritual and myth of the people of the Andaman Islands. Radcliffe-Brown uses it to argue that customs should be understood by the function they serve in maintaining social structure. It is a founding work of British structural-functional anthropology.", aka: ["Andaman Islanders"] },
  { title: "Totality and Infinity", author: "Emmanuel Levinas", why: "Published in 1961, this book argues that ethics, not ontology, is first philosophy. The face of the Other makes an infinite demand on the self which cannot be reduced to concepts or systems of totality. It is the major work of Levinas and a pillar of twentieth-century continental ethics.", aka: ["Totalite et infini", "Totality and Infinity: An Essay on Exteriority"] },
  { title: "The Structural Transformation of the Public Sphere", author: "Jürgen Habermas", why: "Published in 1962 and translated into English in 1989, this book traces the rise of the bourgeois public sphere in the coffee houses, salons and press of eighteenth-century Europe, and its decline under mass media and commercial pressure. It introduced the concept of the public sphere into social theory and remains central to media studies and political theory.", aka: ["Strukturwandel der Offentlichkeit", "Structural Transformation of the Public Sphere"] },
  { title: "The Wars of Justinian", author: "Procopius", why: "Written in the sixth century CE by the secretary of the general Belisarius, this history in eight books narrates the Byzantine campaigns against the Persians, Vandals and Goths. Procopius was an eyewitness to many of the events and is the main source for the reign of Justinian. His Secret History gives a very different account of the same court.", aka: ["History of the Wars", "Procopius History of the Wars", "Wars of Justinian"] },
  { title: "Institutio Oratoria", author: "Quintilian", why: "Completed around 95 CE, this twelve-book work sets out the education of an orator from childhood to retirement. Quintilian combines practical rhetoric with a moral ideal of the good man skilled in speaking, and offers many observations on teaching. Rediscovered in 1416, it shaped Renaissance humanist education.", aka: ["Institutes of Oratory", "The Orator's Education", "Institutio Oratoria of Quintilian"] },
  { title: "Kama Sutra", author: "Vatsyayana", why: "Composed in Sanskrit in the first centuries CE and attributed to Vatsyayana, this treatise is a guide to the art of living well, including courtship, marriage, the household, and the pursuit of pleasure (kama) as one of the aims of life. Only one part deals with sexual technique. It is the best known work of the Indian tradition of kama shastra.", aka: ["Kamasutra", "The Kama Sutra of Vatsyayana"] },
  // Round 123 (2026-10-24): 20 titles, 13 non-fiction. Fiction: Bunin, Raabe, Reymont, Keller, Kivi, Eca de Queiros, Galdos. Non-fiction: Strabo, Ammianus, Schiller, Royce, Dilthey, Mommsen, Harnack, Brentano, Wundt, Windelband, Lotze, Eckermann, Pufendorf.
  { title: "The Village", author: "Ivan Bunin", why: "Published in 1910, this short novel follows the brothers Tikhon and Kuzma Krasov, peasant-born men in a decaying Russian village, and portrays rural life as poverty, drunkenness and violence rather than pastoral idyll. It made Bunin's name and anticipated the revolution's upheavals. Bunin won the Nobel Prize in Literature in 1933, the first Russian to do so.", aka: ["Derevnya"] },
  { title: "The Hunger-Pastor", author: "Wilhelm Raabe", why: "Published in 1864, this German novel tells the life of Hans Unwirrsch, a poor boy from a provincial town who studies theology and becomes a pastor, in a story of disillusion and quiet endurance. Raabe's digressive, humorous narration made it a central work of German poetic realism. It was among the most widely read German novels of the later nineteenth century.", aka: ["Der Hungerpastor", "Hunger Pastor"] },
  { title: "The Peasants", author: "Władysław Reymont", why: "Published in four volumes in 1904-09, this Polish epic follows a village community through the seasons of one year, with its rivalries, marriages, feasts and land disputes at the centre. Reymont lived among peasants to write it. It earned him the Nobel Prize in Literature in 1924.", aka: ["Chlopi", "The Peasants: Autumn"] },
  { title: "Green Henry", author: "Gottfried Keller", why: "First published in 1854-55 and rewritten in 1879-80, this Swiss novel follows Heinrich Lee, a boy from Zurich who tries to become a painter, fails and returns home. It is one of the great German-language Bildungsromane, with a long autobiographical account of childhood. Keller is a leading figure of Swiss literary realism.", aka: ["Der grune Heinrich", "Der gruene Heinrich"] },
  { title: "Seven Brothers", author: "Aleksis Kivi", why: "Published in 1870, this novel follows seven orphaned brothers in rural Finland who resist literacy and the church before slowly accepting both. Kivi wrote in a vivid, comic Finnish at a time when the literary language was still young. It is regarded as the first significant novel written in Finnish and is a national classic.", aka: ["Seitseman veljesta", "The Seven Brothers"] },
  { title: "The Maias", author: "Eça de Queirós", why: "Published in 1888, this Portuguese novel follows three generations of a noble Lisbon family and ends in the tragic love of Carlos da Maia for a woman who turns out to be his sister. Eça satirises the stagnant society of the Portuguese capital. It is generally ranked as the greatest Portuguese novel of the nineteenth century.", aka: ["Os Maias", "The Maias: Episodes from Romantic Life"] },
  { title: "Fortunata and Jacinta", author: "Benito Pérez Galdós", why: "Published in 1886-87, this Spanish novel follows two women bound to the same man, Juanito Santa Cruz: Jacinta, his wife, and Fortunata, his working-class lover. Galdós uses the triangle to survey Madrid society across classes. It is often called the greatest Spanish novel after Don Quixote.", aka: ["Fortunata y Jacinta", "Fortunata y Jacinta: Dos historias de casadas"] },
  { title: "Geographica", author: "Strabo", why: "Written in seventeen books around the turn of the first century CE, this work surveys the known world from Spain to India, combining physical description with the history, customs and politics of each region. Strabo drew on earlier writers whose works are now lost. It is the main surviving ancient description of the Mediterranean world.", aka: ["Geography", "The Geography of Strabo"] },
  { title: "The Later Roman Empire", author: "Ammianus Marcellinus", why: "Composed in Latin in the late fourth century CE, this history continues Tacitus from 96 to 378 CE, and its surviving books cover the years 353 to 378. Ammianus was a soldier and eyewitness to campaigns under Constantius II and Julian. It is the last great work of Latin historiography and a principal source for the late empire.", aka: ["Res Gestae", "Rerum Gestarum Libri", "Roman History", "The Roman History of Ammianus Marcellinus"] },
  { title: "On the Aesthetic Education of Man", author: "Friedrich Schiller", why: "Written as letters in 1794-95 in response to the violence of the French Revolution, this work argues that political freedom depends on aesthetic education. Schiller proposes that the play drive reconciles sense and reason in the whole human being. It is a founding text of modern aesthetics.", aka: ["Letters on the Aesthetic Education of Man", "Uber die asthetische Erziehung des Menschen"] },
  { title: "The World and the Individual", author: "Josiah Royce", why: "Published in two series in 1899-1901 from Royce's Gifford Lectures, this work sets out his idealist account of being, with the individual understood as the expression of a purpose within an absolute. It is the fullest statement of American absolute idealism. Royce's ideas were influential on later American philosophy and psychology.", aka: ["World and the Individual"] },
  { title: "Introduction to the Human Sciences", author: "Wilhelm Dilthey", why: "Published in 1883, this work argues that the human sciences, such as history and psychology, need their own method of understanding based on lived experience rather than on the explanation used in natural science. Dilthey's distinction between understanding and explanation shaped hermeneutics. It is a key text of German historicism.", aka: ["Einleitung in die Geisteswissenschaften"] },
  { title: "The History of Rome", author: "Theodor Mommsen", why: "Published in 1854-56, this narrative history carries Rome from its origins to the battle of Thapsus in 46 BCE and gives a vivid portrait of Julius Caesar. Mommsen combined epigraphy and law with literary style. It helped win him the Nobel Prize in Literature in 1902.", aka: ["Romische Geschichte", "A History of Rome", "History of Rome"] },
  { title: "What Is Christianity?", author: "Adolf von Harnack", why: "Delivered as lectures to students in Berlin in 1899-1900 and published in 1900, this book presents Christianity as the message of the fatherhood of God and the infinite value of the human soul, stripped of later doctrinal additions. It is the best known statement of liberal Protestant theology. Karl Barth's reaction to the liberal tradition grew in part from it.", aka: ["Das Wesen des Christentums", "The Essence of Christianity Harnack"] },
  { title: "Psychology from an Empirical Standpoint", author: "Franz Brentano", why: "Published in 1874, this book defines psychology as the science of mental phenomena and argues that intentionality, the directedness of the mind to an object, is what marks the mental. It was a major influence on Husserl and Freud, who both attended Brentano's lectures. It is a founding work of phenomenology.", aka: ["Psychologie vom empirischen Standpunkt"] },
  { title: "Principles of Physiological Psychology", author: "Wilhelm Wundt", why: "Published in 1873-74, this book sets out how methods from physiology can be used to study the mind in the laboratory. Wundt opened the first experimental psychology laboratory at Leipzig in 1879. It is a foundation of psychology as an independent experimental science.", aka: ["Grundzuge der physiologischen Psychologie", "Principles of Physiological Psychology Wundt"] },
  { title: "A History of Philosophy", author: "Wilhelm Windelband", why: "Published in 1892, this survey presents the history of philosophy as the history of problems, from the Greeks to the nineteenth century. It became a standard textbook across Europe and America. Windelband was a leader of the Southwest German neo-Kantian school.", aka: ["Lehrbuch der Geschichte der Philosophie", "History of Philosophy"] },
  { title: "Microcosmos", author: "Hermann Lotze", why: "Published in three volumes in 1856-64, this work offers a philosophical account of nature, the human mind and history that reconciles mechanical science with teleological idealism. It was widely read in Britain and the United States. Lotze influenced Brentano, Husserl, Frege and William James.", aka: ["Mikrokosmus", "Microcosmus: An Essay Concerning Man and His Relation to the World"] },
  { title: "Conversations with Goethe", author: "Johann Peter Eckermann", why: "Published in 1836-48, this record by Goethe's young secretary reports talks with the poet during his last nine years, from 1823 to 1832, on literature, science, art and politics. It contains Goethe's idea of world literature. Nietzsche called it the best German book there is.", aka: ["Gesprache mit Goethe", "Conversations of Goethe with Eckermann"] },
  { title: "On the Law of Nature and of Nations", author: "Samuel von Pufendorf", why: "Published in 1672, this treatise builds a system of natural law on human sociability and the needs of social life rather than on theology. It was a standard university text across Europe for a century and a major influence on the Enlightenment. Locke and Rousseau knew it.", aka: ["De iure naturae et gentium", "The Law of Nature and Nations", "De jure naturae et gentium"] },
  // Round 124 (2026-10-26): 20 titles, 8 non-fiction. Fiction: Verga, Pu Songling, Alarcon, Clarin, Pardo Bazan, Valera, Prus, Jokai, Alencar, Rojas, Holderlin, Foscolo, Nievo. Non-fiction: Guicciardini, Saadi, Saint-Simon, Bossuet, Cellini, De Sanctis, Leopardi.
  { title: "The House by the Medlar Tree", author: "Giovanni Verga", why: "Published in 1881, this Sicilian novel follows the Malavoglia family, fishermen of Aci Trezza, as a failed business venture and a series of deaths strip them of their house and security. Verga narrates from inside the village's own voice and attitudes, without an authorial commentator. It is the central work of Italian verismo.", aka: ["I Malavoglia", "The Malavoglia"] },
  { title: "History of Italy", author: "Francesco Guicciardini", why: "Written around 1537-40 and published after his death in 1561-64, this history covers the Italian peninsula from 1490 to 1534, the years of the French and Imperial invasions. Guicciardini, a Florentine statesman who served the papacy, analyses the motives and errors of rulers with a sceptical eye. It is one of the great works of Renaissance historiography.", aka: ["Storia d'Italia", "The History of Italy"] },
  { title: "Gulistan", author: "Saadi", why: "Completed in 1258, this Persian work of prose interspersed with verse gathers short anecdotes, maxims and moral tales arranged in eight chapters on kings, dervishes, contentment, love and education. Saadi drew on his decades of travel in the Islamic world. It is among the most quoted books in Persian and was widely translated in Europe.", aka: ["The Rose Garden", "Golestan", "Gulistan or Rose Garden"] },
  { title: "Strange Tales from a Chinese Studio", author: "Pu Songling", why: "Compiled over several decades and circulated in manuscript before its printing in 1766, this collection of nearly five hundred tales tells of fox spirits, ghosts, scholars and magistrates in Qing-dynasty China. Pu Songling used the supernatural to comment on corruption and the examination system, which he himself repeatedly failed. It is the best known collection of Chinese classical tales.", aka: ["Liaozhai zhiyi", "Strange Stories from a Chinese Studio", "Tales of Liaozhai"] },
  { title: "Memoirs of the Duke of Saint-Simon", author: "Duc de Saint-Simon", why: "Written between 1739 and 1749 and first published in full in the 1830s, these memoirs record life at the court of Louis XIV and the Regency from 1691 to 1723. Saint-Simon was a duke and a bitter observer of rank, intrigue and etiquette at Versailles. They are a major source for the period and a masterpiece of French prose.", aka: ["Memoires de Saint-Simon", "Memoirs of Saint-Simon", "Memoires"] },
  { title: "Discourse on Universal History", author: "Jacques-Benigne Bossuet", why: "Written in 1681 for the instruction of the Dauphin, the son of Louis XIV, this work traces history from creation to Charlemagne as the unfolding of divine providence. Bossuet, bishop of Meaux, gives special place to the Hebrews, the Roman empire and the church. It was a model of providential history until the Enlightenment replaced it.", aka: ["Discours sur l'histoire universelle", "Discourse on Universal History Bossuet"] },
  { title: "Autobiography", author: "Benvenuto Cellini", why: "Written between 1558 and 1566 and first printed in 1728, this memoir by the Florentine goldsmith and sculptor recounts his violent quarrels, imprisonment, travels and commissions for popes and kings. Cellini describes the making of the bronze Perseus in vivid detail. Goethe translated it into German, and it remains a key source on Renaissance artistic life.", aka: ["La vita", "The Life of Benvenuto Cellini", "Memoirs of Benvenuto Cellini"] },
  { title: "History of Italian Literature", author: "Francesco De Sanctis", why: "Published in 1870-71, this history of Italian literature from its origins to Leopardi links literary works to the moral and political life of the nation. De Sanctis was a critic and minister of education in the new Italian kingdom. It became the foundation of modern Italian literary criticism.", aka: ["Storia della letteratura italiana"] },
  { title: "Operette morali", author: "Giacomo Leopardi", why: "Published in 1827 and expanded in 1834, this collection of twenty-four prose dialogues and essays, such as the Dialogue of Nature and an Icelander, presents Leopardi's pessimistic view of nature, happiness and human illusion in lucid, ironic prose. It is a landmark of modern Italian prose. Leopardi is ranked with Dante among the greatest Italian writers.", aka: ["Moral Essays", "Essays and Dialogues", "Operette Morali Leopardi"] },
  { title: "The Three-Cornered Hat", author: "Pedro Antonio de Alarcon", why: "Published in 1874, this short Spanish novel is a comic tale of a miller, his wife and an elderly corregidor who tries to seduce her, set in Andalusia in the early nineteenth century. Alarcon based it on a popular ballad. It was the source for Manuel de Falla's ballet.", aka: ["El sombrero de tres picos", "Three-Cornered Hat"] },
  { title: "La Regenta", author: "Leopoldo Alas Clarin", why: "Published in 1884-85, this Spanish novel follows Ana Ozores, a young wife in the provincial city of Vetusta, who is pursued by a cathedral canon and a local seducer while her husband remains indifferent. Clarin portrays a stifling society with great psychological detail. It is regarded as one of the great Spanish novels of the nineteenth century.", aka: ["The Regent's Wife", "The Regent's Wife La Regenta"] },
  { title: "The House of Ulloa", author: "Emilia Pardo Bazan", why: "Published in 1886, this Spanish novel sends a young priest to a decaying manor in rural Galicia, where he tries to reform a brutish nobleman and his household. Pardo Bazan blends naturalist method with a close eye for landscape and custom. It is the best known work of one of Spain's leading women novelists.", aka: ["Los pazos de Ulloa", "The Son of the Bondwoman"] },
  { title: "Pepita Jimenez", author: "Juan Valera", why: "Published in 1874, this Spanish novel is told in letters by a young seminarian, Luis de Vargas, who falls in love with a widow in an Andalusian village and gives up the priesthood. Valera uses the story to weigh religious ideals against natural feeling. It is his best known work and a model of nineteenth-century Spanish psychological fiction.", aka: ["Pepita Ximenez"] },
  { title: "The Doll", author: "Boleslaw Prus", why: "Published in 1890, this Polish novel follows Stanislaw Wokulski, a self-made merchant in Warsaw who spends his fortune pursuing an aristocratic woman, Izabela Lecka. Prus sets the story against the social change and class barriers of the 1870s. It is regarded as the greatest Polish realist novel.", aka: ["Lalka", "The Doll Prus"] },
  { title: "The Golden Man", author: "Mor Jokai", why: "Published in 1872, this Hungarian novel follows Mihaly Timar, a Danube ship captain who rescues a grain cargo and a young woman and ends up living on a hidden island that Turkish exiles have turned into a refuge. Jokai mixes adventure with a study of money and happiness. He was the most popular Hungarian novelist of the nineteenth century.", aka: ["Az arany ember", "The Man with the Golden Touch", "Timar's Two Worlds"] },
  { title: "Iracema", author: "Jose de Alencar", why: "Published in 1865, this short Brazilian novel tells of the love between Iracema, a young indigenous woman of the Tabajara people, and Martim, a Portuguese colonist in sixteenth-century Ceara. Alencar writes in a poetic prose with indigenous names and images. It is a foundational text of Brazilian Romanticism and its national myth.", aka: ["Iracema: The Honey-Lips"] },
  { title: "La Celestina", author: "Fernando de Rojas", why: "First published in 1499 as a tragicomedy in sixteen acts and expanded in 1502 to twenty-one, this Spanish dialogue work tells of the lovers Calisto and Melibea and the old go-between Celestina whom Calisto hires. Its servants and prostitutes speak with as much force as the lovers. It is one of the foundations of Spanish literature, often ranked next to Don Quixote.", aka: ["Celestina", "The Celestina", "Tragicomedia de Calisto y Melibea"] },
  { title: "Hyperion", author: "Friedrich Holderlin", why: "Published in 1797-99, this epistolary novel is narrated by a young Greek, Hyperion, who joins the struggle against the Ottomans, loses his friend and his beloved Diotima, and withdraws into nature. Holderlin's lyrical prose reflects his hope for a rebirth of Greek ideals. It was little read in his lifetime and became a landmark of German literature in the twentieth century.", aka: ["Hyperion oder der Eremit in Griechenland", "Hyperion or the Hermit in Greece"] },
  { title: "The Last Letters of Jacopo Ortis", author: "Ugo Foscolo", why: "Published in 1802 and revised in later editions, this Italian epistolary novel follows Jacopo Ortis, a young patriot exiled after the Treaty of Campoformio, who falls hopelessly in love and takes his own life. It was modelled on Goethe's Werther but charged with political despair. It is a founding work of modern Italian fiction.", aka: ["Ultime lettere di Jacopo Ortis", "Jacopo Ortis"] },
  { title: "Confessions of an Italian", author: "Ippolito Nievo", why: "Written in 1857-58 and published after the author's death in 1867, this Italian novel is narrated by the aged Carlo Altoviti, who recalls his life from childhood in a Venetian castle through Napoleon's wars to the revolutions of 1848. Nievo, who died with Garibaldi's Thousand in 1861, joins private story to the national struggle. It is the great novel of the Risorgimento.", aka: ["Le confessioni d'un italiano", "Confessions of an Italian Nievo", "The Confessions of an Italian"] },
  // Round 125 (2026-10-27): 20 titles, 4 non-fiction (Carducci, Renan, Michelet, Ranke). Fiction: Fogazzaro, Deledda, Boiardo, Eichendorff, Hauff, Gotthelf, Freytag, Heyse, Ebner-Eschenbach, Karamzin, Herculano, Bjornson, Droste-Hulshoff, Storm, Meyer, Castelo Branco.
  { title: "Il santo", author: "Antonio Fogazzaro", why: "Published in 1905, this Italian novel follows Piero Maironi, a widower who becomes a lay penitent and reformer called Benedetto, and his struggle to renew a Church resisting change. It was placed on the Index of banned books soon after publication. Fogazzaro's sympathetic portrait of Catholic modernism made it a European sensation.", aka: ["The Saint", "Il Santo Fogazzaro"] },
  { title: "Reeds in the Wind", author: "Grazia Deledda", why: "Published in 1913, this Sardinian novel follows the decayed noble Pintor sisters and their servant Efix, who carries a guilty secret about the family. Deledda renders the island's landscape, poverty and fatalism with unusual force. She won the Nobel Prize in 1926, and this is the best known of her many novels.", aka: ["Canne al vento", "Reeds in the Wind Deledda"] },
  { title: "Odi barbare", author: "Giosue Carducci", why: "Published in 1877, this collection of Italian lyrics imitates the metres of Latin and Greek verse. Carducci evokes classical Rome, the Italian landscape and the Risorgimento. He won the Nobel Prize in 1906, the first Italian to do so.", aka: ["Barbarian Odes", "Odes Barbarian"] },
  { title: "Orlando Innamorato", author: "Matteo Maria Boiardo", why: "Left unfinished at the poet's death in 1494, this Italian chivalric epic begins with Orlando falling in love with the pagan princess Angelica at Charlemagne's court. Boiardo joins Arthurian romance to the Charlemagne cycle. Ariosto continued it in Orlando Furioso.", aka: ["Orlando in Love", "Orlando Enamored"] },
  { title: "Memoirs of a Good-for-Nothing", author: "Joseph von Eichendorff", why: "Published in 1826, this German novella follows a miller's son who sets out with his violin, finds work as a gardener and tollkeeper near Vienna, and wanders to Italy and back. It is a central text of late German Romanticism, full of song and landscape. Its cheerful hero has become a figure of German literature.", aka: ["Aus dem Leben eines Taugenichts", "Memoirs of a Good for Nothing", "The Life of a Good-for-Nothing"] },
  { title: "Lichtenstein", author: "Wilhelm Hauff", why: "Published in 1826, this German historical romance is set in sixteenth-century Wurttemberg under Duke Ulrich and the Swabian League. It follows the knight Georg von Sturmfeder and his love for Marie. Hauff wrote it under the influence of Walter Scott, and it was among the most widely read German novels of its century.", aka: ["Lichtenstein Hauff", "Lichtenstein A Romantic Legend"] },
  { title: "The Black Spider", author: "Jeremias Gotthelf", why: "Published in 1842, this Swiss novella is told at a christening feast in a Bernese village. It recounts how villagers bargained with the Devil in the Middle Ages, and a spider-plague punished their breach. Gotthelf uses the tale as a moral warning about sin and community.", aka: ["Die schwarze Spinne", "The Black Spider Gotthelf"] },
  { title: "Debit and Credit", author: "Gustav Freytag", why: "Published in 1855, this German novel follows Anton Wohlfart, a clerk in a Breslau trading house, and contrasts the honest merchant with a ruined nobility and a hostile portrayal of Jewish characters. It was an enormous bestseller and made the middle-class workplace a subject of fiction. Modern readers meet it as a classic of German realism with troubling prejudices.", aka: ["Soll und Haben", "Debit and Credit Freytag"] },
  { title: "L'Arrabbiata", author: "Paul Heyse", why: "Published in 1855, this German novella is set in a small Italian town near Naples and follows the fierce young Laurence and the fisherman Antonio. Heyse's falcon theory of the novella, that a tale needs a single striking turning point, shaped German criticism. He won the Nobel Prize in 1910.", aka: ["L'Arrabbiata Heyse", "The Fury"] },
  { title: "The Child of the Parish", author: "Marie von Ebner-Eschenbach", why: "Published in 1887, this Austrian novel follows Pavel Holub, an orphan abandoned by his village, and his struggle against neglect and suspicion. Ebner-Eschenbach, a countess, writes with sympathy for the rural poor. It is among the best works of Austrian realism.", aka: ["Das Gemeindekind", "The Parish Child"] },
  { title: "Poor Liza", author: "Nikolay Karamzin", why: "Published in 1792, this Russian sentimental novella follows a peasant girl, Liza, who sells flowers in Moscow and is seduced and abandoned by a young nobleman. It made Karamzin famous and introduced sentimentalism to Russian fiction. Its pond became a place of pilgrimage for readers.", aka: ["Bednaya Liza", "Poor Lisa"] },
  { title: "Eurico the Presbyter", author: "Alexandre Herculano", why: "Published in 1844, this Portuguese historical novel is set in Visigothic Spain at the time of the Muslim invasion of 711. A priest, Eurico, gave up his beloved Hermengarda for the Church and returns as a masked knight. Herculano brought the historical novel to Portugal.", aka: ["Eurico o Presbitero", "Eurico The Presbyter"] },
  { title: "Synnove Solbakken", author: "Bjornstjerne Bjornson", why: "Published in 1857, this Norwegian peasant tale tells how two farm families, one gentle and one hot-blooded, oppose the marriage of Synnove and Thorbjorn. Bjornson's plain style became a model for Norwegian prose. He won the Nobel Prize in 1903.", aka: ["Synnove Solbakken Bjornson", "Synnve Solbakken"] },
  { title: "The Jews' Beech", author: "Annette von Droste-Hulshoff", why: "Published in 1842, this German novella of Westphalian life is based on a real murder case. It follows Friedrich Mergel from childhood in a lawless forest village to the discovery of a Jewish peddler's body. Droste-Hulshoff's psychological suspense is highly valued in German literature.", aka: ["Die Judenbuche", "The Jew's Beech"] },
  { title: "The Rider on the White Horse", author: "Theodor Storm", why: "Published in 1888, this German novella tells of Hauke Haien, a dike-reeve on the North Sea coast who builds a new dike against the old men's opposition. A storm flood tests it. Storm's last work is among the best-known stories of German realism.", aka: ["Der Schimmelreiter", "The White Horse Rider"] },
  { title: "Jurg Jenatsch", author: "Conrad Ferdinand Meyer", why: "Published in 1876, this Swiss historical novel is set in the Thirty Years' War in the Grisons. It follows Jenatsch, a pastor turned soldier and statesman, who murders his enemy and fights for his country's independence. Meyer's compact prose made it a classic of Swiss literature.", aka: ["Jurg Jenatsch", "Jenatsch"] },
  { title: "Doomed Love", author: "Camilo Castelo Branco", why: "Written in 1861 while the author was in prison, this Portuguese novel tells of Simao Botelho and Teresa, whose love is blocked by family enmity. It ends in exile and death. It is one of the best-known Portuguese Romantic novels.", aka: ["Amor de Perdicao", "Love of Perdition"] },
  { title: "The Life of Jesus", author: "Ernest Renan", why: "Published in 1863, this French work treats Jesus as a historical man and a charismatic teacher rather than a divine being. Renan, a scholar of Semitic languages, wrote it after travelling in Palestine. It sold widely and caused a storm in the Church.", aka: ["Vie de Jesus", "Life of Jesus Renan"] },
  { title: "History of France", author: "Jules Michelet", why: "Written between 1833 and 1867, this multi-volume French history is a landmark of Romantic historiography. Michelet treats the nation as a living organism and gives central place to the people. It includes his famous account of the Revolution and the figure of Joan of Arc.", aka: ["Histoire de France", "Michelet History of France"] },
  { title: "History of the Popes", author: "Leopold von Ranke", why: "Published in 1834-36, this German work examines the papacy in the sixteenth and seventeenth centuries. Ranke worked from Venetian ambassadors' reports and other archival sources. It helped establish modern source-based history.", aka: ["The Ecclesiastical and Political History of the Popes", "Die romischen Papste"] },
  // Round 126 (2026-10-28): 20 titles, 3 non-fiction (Taine, Vico, Herzen). Fiction/verse/drama: Garrett, Petofi, Madach, Njegos, Eminescu, Creanga, Caragiale, Runeberg, Topelius, Tegner, Krasinski, Slowacki, Wieland, Jean Paul, Novalis, Tieck, Grillparzer.
  { title: "The Origins of Contemporary France", author: "Hippolyte Taine", why: "Published in six volumes between 1875 and 1893, this French history traces the Ancient Regime, the Revolution and the Napoleonic state through archival detail and a determinist method. Taine blamed Jacobin abstraction for the Terror. It shaped French conservative thought and remains a landmark of critical Revolution historiography.", aka: ["Les Origines de la France contemporaine", "Taine Origins of Contemporary France"] },
  { title: "The New Science", author: "Giambattista Vico", why: "Published in 1725 and reworked until 1744, this Italian work argues that human societies pass through recurring ages of gods, heroes and men. Vico held that people can truly know history because they made it. It founded the philosophy of history and anticipated anthropology and sociology.", aka: ["Scienza nuova", "New Science Vico"] },
  { title: "Travels in My Homeland", author: "Almeida Garrett", why: "Published in 1846, this Portuguese work frames a journey from Lisbon to Santarem around the tale of Joaninha and her fatal love. Garrett digresses freely on politics, nature and national character, with a modern, playful voice. It is a founding book of Portuguese Romantic prose.", aka: ["Viagens na minha terra", "Garrett Travels in My Homeland"] },
  { title: "John the Valiant", author: "Sandor Petofi", why: "Published in 1845, this Hungarian verse tale follows the shepherd Jancsi, who loses his sweetheart Iluska and sets out through fairy-tale lands to find her. Petofi blends folk idiom with adventure and humour. It is among Hungary's best loved narrative poems.", aka: ["Janos vitez", "Petofi John the Valiant"] },
  { title: "The Tragedy of Man", author: "Imre Madach", why: "Published in 1861, this Hungarian dramatic poem sends Adam and Eve through scenes of history at Lucifer's prompting, from Egypt and Rome to a bleak future. It asks whether human striving has any purpose. It remains the national play of Hungary.", aka: ["Az ember tragediaja", "Madach Tragedy of Man"] },
  { title: "The Mountain Wreath", author: "Petar II Petrovic-Njegos", why: "Published in 1847, this Montenegrin verse drama dramatizes a legendary massacre of converts to Islam by the Orthodox mountain people. Njegos was prince-bishop of Montenegro and wrote in the epic decasyllable. It is the foundational work of South Slavic literature, admired and also fiercely debated.", aka: ["Gorski vijenac", "Njegos Mountain Wreath"] },
  { title: "Luceafarul", author: "Mihai Eminescu", why: "Published in 1883, this Romanian narrative poem tells of a princess who loves the evening star and the star's wish to become mortal for her. Eminescu fuses folk tale with Romantic and philosophical themes. It is the best known work of Romania's national poet.", aka: ["The Evening Star Eminescu", "Luceafarul Eminescu"] },
  { title: "Childhood Memories", author: "Ion Creanga", why: "Written in the 1880s, this Romanian memoir recalls the author's boyhood in the Moldavian village of Humulesti, its mischief, school and family. Creanga writes in the vigorous speech of the peasantry. It is a classic of Romanian prose and of village childhood writing.", aka: ["Amintiri din copilarie", "Memories of My Boyhood"] },
  { title: "A Lost Letter", author: "Ion Luca Caragiale", why: "First staged in 1884, this Romanian comedy satirizes provincial election politics, as a compromising letter is lost and found and used for blackmail. Caragiale's dialogue skewers corruption and pretension. It remains the most performed play in Romanian theatre.", aka: ["O scrisoare pierduta", "The Lost Letter"] },
  { title: "Tales of Ensign Stal", author: "Johan Ludvig Runeberg", why: "Published in 1848 and 1860, this Finnish-Swedish cycle of poems portrays soldiers and civilians in the 1808-09 war between Sweden and Russia. Runeberg mixes patriotism with compassion for ordinary people. Its opening poem became the Finnish national anthem.", aka: ["Fanrik Stals sagner", "Ensign Stal"] },
  { title: "The Surgeon's Stories", author: "Zacharias Topelius", why: "Published between 1851 and 1866, this Finnish-Swedish cycle of historical tales follows a Swedish royal family from the Thirty Years War to the 18th century, told by a surgeon to a dying king. Topelius mixes adventure, romance and moral warmth. It was a staple of Nordic reading for generations.", aka: ["Fältskärns berättelser", "Faltskarns berattelser"] },
  { title: "Frithiof's Saga", author: "Esaias Tegner", why: "Published in 1825, this Swedish verse epic retells an Icelandic saga of the hero Frithiof, who loves Ingeborg and is exiled by her brothers. Tegner's flowing hexameters made it a European sensation. It was translated dozens of times and helped define Swedish Romanticism.", aka: ["Frithiofs saga", "Tegner Frithiof"] },
  { title: "The Undivine Comedy", author: "Zygmunt Krasinski", why: "Published anonymously in 1835, this Polish drama pits a poet-husband against a revolutionary leader in a clash of aristocratic past and radical future. Krasinski foresees a bloody class war. It is a pillar of Polish Romantic drama.", aka: ["Nie-Boska komedia", "Krasinski Undivine Comedy"] },
  { title: "Kordian", author: "Juliusz Slowacki", why: "Published in 1834, this Polish verse drama follows a young idealist whose despair after a failed love drives him through Europe to a plot to assassinate the tsar. Slowacki questions romantic heroism and the uprising of 1830. It is a central work of Polish Romanticism.", aka: ["Slowacki Kordian"] },
  { title: "Oberon", author: "Christoph Martin Wieland", why: "Published in 1780, this German verse romance follows the knight Huon of Bordeaux, helped by the fairy king Oberon and his queen, on a quest to Baghdad. Wieland's graceful ottava rima charmed Goethe. It is a high point of German rococo and a source for Weber's opera.", aka: ["Wieland Oberon"] },
  { title: "Siebenkas", author: "Jean Paul", why: "Published in 1796-97, this German novel follows the poor lawyer Siebenkas, trapped in a bad marriage, who fakes his own death to escape. Jean Paul's digressive humour mixes satire with sentiment. It includes his famous dream of the dead Christ announcing there is no God.", aka: ["Siebenkäs", "Blumen-, Frucht- und Dornenstucke"] },
  { title: "Heinrich von Ofterdingen", author: "Novalis", why: "Left unfinished at the poet's death in 1801, this German novel follows a young poet's journey toward vocation, guided by the dream of a blue flower. Novalis blends fairy tale, myth and philosophy. It became a symbol of early Romanticism.", aka: ["The Blue Flower Novalis", "Novalis Heinrich von Ofterdingen"] },
  { title: "The Blond Eckbert", author: "Ludwig Tieck", why: "Published in 1797, this German tale tells of a knight who hears his wife's strange story of a girl, a bird and a jewel, and of the doom it brings. Tieck uses fairy-tale form to unsettle. It is a founding text of Romantic fantasy and the uncanny.", aka: ["Der blonde Eckbert", "Tieck Eckbert"] },
  { title: "Sappho", author: "Franz Grillparzer", why: "First staged in 1818, this Austrian tragedy shows the poet Sappho who falls in love with the young Phaon and loses him to her slave Melitta. Grillparzer sets art against life. It established him as Austria's leading dramatist.", aka: ["Grillparzer Sappho"] },
  { title: "My Past and Thoughts", author: "Alexander Herzen", why: "Written in exile between 1852 and 1868, this Russian memoir recounts Herzen's youth, arrest, flight to Europe and disillusion after 1848. Part autobiography and part political essay, it paints a generation of Russian thinkers. It is considered one of the great autobiographies of the 19th century.", aka: ["Byloe i dumy", "Herzen Memoirs"] },
  // Round 127 (2026-11-03): 20 titles, 2 non-fiction (Aksakov, Bakunin). Fiction/verse/drama: Korolenko, Garshin, Saltykov-Shchedrin, Pisemsky, Hamerling, Rosegger, Hebbel, Immermann, Oehlenschlager, Verdaguer, Kreutzwald, Pumpurs, Solomos, Papadiamantis, Vazov, Botev, Donelaitis, Oller.
  { title: "Family Chronicle", author: "Sergei Aksakov", why: "Published in 1856, this Russian memoir recalls the author's grandfather and the family's life on the Orenburg steppe. Aksakov writes with calm precision about land, seasons and patriarchal authority. It is a classic of Russian autobiographical prose." },
  { title: "God and the State", author: "Mikhail Bakunin", why: "Written in 1871 and published posthumously, this Russian anarchist tract argues that belief in God and obedience to the state both deny human freedom. Bakunin attacks religion and authority in the same breath. It became a founding text of anarchism." },
  { title: "The Blind Musician", author: "Vladimir Korolenko", why: "Published in 1886, this Russian novella follows Petro, born blind into a Ukrainian landowning family, and his path to music and a place among the sighted. Korolenko treats disability with humane realism. It was widely read in translation." },
  { title: "Four Days", author: "Vsevolod Garshin", why: "Published in 1877, this Russian short story is narrated by a wounded soldier lying beside the corpse of a man he killed. Garshin turns the Russo-Turkish war into a study of pain and guilt. It is an early landmark of anti-war fiction." },
  { title: "The Golovlyov Family", author: "Mikhail Saltykov-Shchedrin", why: "Published in 1880, this Russian novel follows a landowning family destroyed by greed and the hypocrisy of the matriarch and her son Porfiry. Saltykov-Shchedrin writes bitter satire with little relief. It is among the darkest Russian family novels." },
  { title: "One Thousand Souls", author: "Aleksey Pisemsky", why: "Published in 1858, this Russian novel follows Kalinovich, a clever official who marries for money and chases rank in provincial Russia. Pisemsky exposes careerism and bribery without sentiment. It was a major success of the realist school." },
  { title: "Ahasver in Rome", author: "Robert Hamerling", why: "Published in 1866, this Austrian verse epic sets the Wandering Jew in Nero's Rome, a city of excess and cruelty. Hamerling uses the age as a mirror for his own time. It made him a leading poet of German-language Austria." },
  { title: "The Forest Schoolmaster", author: "Peter Rosegger", why: "Published in 1875, this Austrian novel is told through the diary of a village teacher in the Styrian mountains. Rosegger shows rural life, faith and the pressures of modernity. It is the best known work of Alpine regional literature." },
  { title: "Maria Magdalena", author: "Friedrich Hebbel", why: "First staged in 1844, this German bourgeois tragedy follows a carpenter's daughter ruined by a broken promise and a rigid family code of honour. Hebbel shows how narrow morality destroys the innocent. It is a key text of German realism on the stage." },
  { title: "Munchhausen", author: "Karl Immermann", why: "Published in 1838-39, this German novel pairs the tall tales of the baron with a realistic story of peasant life in Westphalia, the Oberhof. Immermann satirizes his age while praising simple village virtue. The Oberhof chapters were widely reprinted alone." },
  { title: "Aladdin", author: "Adam Oehlenschlager", why: "Published in 1805, this Danish dramatic poem retells the Arabian Nights tale as a fable of the poet's gift and fortune. Oehlenschlager sets imagination against everyday reason. It launched Romanticism in Danish literature." },
  { title: "L'Atlantida", author: "Jacint Verdaguer", why: "Published in 1877, this Catalan epic poem recounts the sinking of Atlantis, the voyage of Hercules and the discovery of America. Verdaguer joins myth, science and Christian faith. It is a cornerstone of the Catalan literary revival." },
  { title: "Kalevipoeg", author: "Friedrich Reinhold Kreutzwald", why: "Compiled between 1853 and 1861, this Estonian national epic follows the giant hero Kalevipoeg through feats, wanderings and a tragic end. Kreutzwald shaped folk tradition into twenty cantos. It became the cornerstone of Estonian national identity." },
  { title: "Lacplesis", author: "Andrejs Pumpurs", why: "Published in 1888, this Latvian epic poem tells of the bear-slayer hero who fights the Black Knight and the German crusaders. Pumpurs draws on folk material and invention. It is regarded as the Latvian national epic." },
  { title: "The Free Besieged", author: "Dionysios Solomos", why: "Left unfinished and published in fragments after 1859, this Greek poem concerns the siege of Missolonghi, where defenders chose death over surrender. Solomos reflects on heroism, nature and sacrifice. He is the national poet of modern Greece." },
  { title: "The Murderess", author: "Alexandros Papadiamantis", why: "Published in 1903, this Greek novella follows an old village woman on Skiathos who kills girls to spare them poverty and dowries. Papadiamantis writes with pity and horror. It is the best known work of Greek prose of its age." },
  { title: "Under the Yoke", author: "Ivan Vazov", why: "Published in 1894, this Bulgarian novel is set in a town during the April uprising of 1876 against Ottoman rule. Vazov mixes romance with scenes of village life and revolt. It is the national novel of Bulgaria." },
  { title: "Hadji Dimitar", author: "Hristo Botev", why: "Written in 1873, this Bulgarian poem mourns a rebel leader who dies in the mountains fighting the Ottoman army. Botev combines elegy with revolutionary conviction. He died in the cause himself in 1876." },
  { title: "The Seasons", author: "Kristijonas Donelaitis", why: "Written in the 1760s and published in 1818, this Lithuanian verse idyll follows peasant life through the year in East Prussia. Donelaitis writes in hexameters about labour, faith and the abuses of masters. It is the first great work of Lithuanian poetry." },
  { title: "Gold Fever", author: "Narcis Oller", why: "Published in 1890-92, this Catalan novel follows a speculator in Barcelona during the stock market boom and collapse. Oller shows the greed and bourgeois ambition of the age. It is a leading Catalan realist novel." },
  // Round 128 (2026-11-04): 20 titles, 2 non-fiction (Taha Hussein, Equiano). Persian, Arabic, Indian, African and Japanese gaps: Nizami, al-Hakim, al-Maarri, Premchand, Tulsidas, Shudraka, Bankim, Kabir, Ghalib, Thiruvalluvar, Ilango, Mofolo, Schreiner, Plaatje, Saikaku, Chikamatsu, Hedayat, Ibn Tufayl.
  { title: "Layla and Majnun", author: "Nizami Ganjavi", why: "Completed in 1188, this Persian narrative poem tells of Qays, driven mad by love for Layla, whom her family forbids him to marry. Nizami turns an Arabic folk tale into a Sufi-tinged romance. It shaped Persian, Turkish and Urdu love poetry for centuries." },
  { title: "The Days", author: "Taha Hussein", why: "Published in 1929, this Egyptian memoir recounts the author's childhood blindness, village schooling and rise to Cairo's university. Hussein writes of himself in the third person with dry humour. It is a landmark of modern Arabic autobiography." },
  { title: "Return of the Spirit", author: "Tawfiq al-Hakim", why: "Published in 1933, this Egyptian novel follows a Cairo family and their neighbours in the years before the 1919 revolution. Al-Hakim blends village comedy with national awakening. It is often called the first major Egyptian novel." },
  { title: "Epistle of Forgiveness", author: "Abu al-Ala al-Maarri", why: "Written around 1033, this Arabic prose work imagines a visit to paradise and hell where the author meets dead poets and heretics. Al-Maarri mocks pious pretension with learned wit. It is often compared to Dante's later vision." },
  { title: "Godaan", author: "Premchand", why: "Published in 1936, this Hindi novel follows the poor farmer Hori, who dreams of owning a cow while debt and caste crush him. Premchand pairs village tragedy with a satire of city life. It is regarded as the great Hindi novel of rural India." },
  { title: "Ramcharitmanas", author: "Tulsidas", why: "Composed in 1574 in Awadhi Hindi, this epic retells the story of Rama in verse for ordinary listeners. Tulsidas fuses devotion with narrative. It remains one of the most read and recited texts in North India." },
  { title: "The Little Clay Cart", author: "Shudraka", why: "Attributed to Shudraka and probably written between the 3rd and 5th centuries, this Sanskrit play follows a poor merchant and a courtesan whose love survives a murder charge. Its crowded street scenes depart from the courtly norm. It is a rare Sanskrit drama of ordinary city life." },
  { title: "Anandamath", author: "Bankim Chandra Chatterjee", why: "Published in 1882, this Bengali novel follows ascetic rebels fighting the British and local rulers in 18th-century Bengal. It contains the hymn Vande Mataram. The book was both a literary landmark and a lightning rod for Indian nationalism." },
  { title: "Songs of Kabir", author: "Kabir", why: "Gathered from the 15th-century weaver-poet of Varanasi, these short Hindi poems reject ritual, caste and sectarian quarrels in favour of direct devotion. Kabir writes in plain speech with sharp images. His verses are sung across South Asia and appear in the Sikh scripture." },
  { title: "Diwan-e-Ghalib", author: "Mirza Ghalib", why: "Compiled in the 19th century, this collection holds the Urdu ghazals of the last great poet of Mughal Delhi. Ghalib packs doubt, irony and longing into two-line verses. It is the best-known body of Urdu poetry." },
  { title: "Tirukkural", author: "Thiruvalluvar", why: "Composed in Tamil around the 1st to 5th centuries, this book of 1,330 couplets covers virtue, wealth and love. Thiruvalluvar speaks to rulers and householders alike without sectarian bias. It has been translated into dozens of languages." },
  { title: "Silappatikaram", author: "Ilango Adigal", why: "Composed in Tamil around the 5th century, this epic tells how Kannagi avenges her husband Kovalan, wrongly executed by a Pandya king. Ilango weaves music, dance and justice into the story. It is one of the five great Tamil epics." },
  { title: "Chaka", author: "Thomas Mofolo", why: "Published in 1925 after being written in Sesotho, this historical novel recounts the rise and corruption of the Zulu king Shaka. Mofolo shows power twisting a gifted ruler. It is one of the first major novels by an African author." },
  { title: "The Story of an African Farm", author: "Olive Schreiner", why: "Published in 1883, this novel follows orphaned children growing up on a remote Karoo farm and their struggle with faith and gender limits. Schreiner wrote under the name Ralph Iron. It was a pioneering South African feminist work." },
  { title: "Mhudi", author: "Sol Plaatje", why: "Written around 1920 and published in 1930, this novel tells of a Barolong woman and her husband surviving the wars of the 1830s. Plaatje presents South African history from an African point of view. It is often cited as the first novel in English by a Black South African." },
  { title: "The Interesting Narrative of the Life of Olaudah Equiano", author: "Olaudah Equiano", why: "Published in 1789, this memoir recounts the author's enslavement as a boy, his years at sea and the purchase of his freedom. Equiano turned it into a weapon for the British abolition campaign. It is the foundation of the slave narrative tradition." },
  { title: "The Life of an Amorous Man", author: "Ihara Saikaku", why: "Published in 1682, this Japanese novel follows Yonosuke from childhood through decades of pursuing pleasure in the licensed quarters. Saikaku writes with comic zest about the merchant class of Osaka. It launched the ukiyo-zoshi genre of popular fiction." },
  { title: "The Love Suicides at Sonezaki", author: "Chikamatsu Monzaemon", why: "First staged in 1703, this Japanese puppet play dramatises the real double suicide of a soy-sauce clerk and a courtesan. Chikamatsu turns a news event into a tragedy of debt and honour. It made the bunraku theatre a serious art." },
  { title: "The Blind Owl", author: "Sadegh Hedayat", why: "Published in 1936, this Persian novella is narrated by a recluse who paints the same image on pen cases and spirals into obsession. Hedayat writes a nightmare where memory and delusion blur. It is the landmark of modern Persian fiction." },
  { title: "Hayy ibn Yaqzan", author: "Ibn Tufayl", why: "Written in the 12th century, this Andalusian philosophical tale follows a boy raised alone on an island who reaches knowledge of God by reason alone. Ibn Tufayl tests the link between reason and revelation. It influenced European thinkers and is seen as a forerunner of Robinson Crusoe." },
  // Round 129 (2026-11-05): 20 titles, 5 non-fiction (Sarmiento, da Cunha, Mariategui, Kartini, James). Latin American, Greek, Southeast Asian and Caribbean gaps.
  { title: "Doña Bárbara", author: "Rómulo Gallegos", why: "Published in 1929, this Venezuelan novel pits a refined lawyer returning to the plains against a ruthless woman who rules the llanos by force and witchcraft. Gallegos stages civilisation against barbarism. It is the classic of Latin American regional fiction and Venezuela's best-known novel." },
  { title: "Don Segundo Sombra", author: "Ricardo Güiraldes", why: "Published in 1926, this Argentine novel follows an orphan boy who learns the gaucho's craft from an aging cattle driver. Güiraldes writes of the pampas with elegy for a vanishing way of life. It is the great novel of the gaucho." },
  { title: "The Underdogs", author: "Mariano Azuela", why: "Published in 1915, this novel follows a peasant fighter swept into the Mexican Revolution and the greed and disillusion around him. Azuela, who served as a doctor with the rebels, writes in spare, fast scenes. It is the first major novel of the revolution." },
  { title: "Facundo: Civilization and Barbarism", author: "Domingo Faustino Sarmiento", why: "Published in 1845, this Argentine work blends biography, geography and polemic around the caudillo Facundo Quiroga. Sarmiento argues that the pampas breed tyranny and that education must replace it. It is a founding text of Latin American thought." },
  { title: "Martín Fierro", author: "José Hernández", why: "Published in two parts in 1872 and 1879, this Argentine epic poem gives voice to a gaucho forced into the army and then driven outlaw. Hernández denounces the abuse of the rural poor in the language of the plains. It is Argentina's national poem." },
  { title: "María", author: "Jorge Isaacs", why: "Published in 1867, this Colombian novel tells of a young man's love for his cousin María in the Cauca valley and her illness while he is away studying. Isaacs sets tenderness against a rich plantation landscape. It is the best-loved Romantic novel of Spanish America." },
  { title: "Rebellion in the Backlands", author: "Euclides da Cunha", why: "Published in 1902, this Brazilian work reports on the destruction of the Canudos settlement by the army in 1897. Da Cunha, who covered the war as a journalist, joins geography, history and eyewitness account. It is a landmark of Brazilian prose and an indictment of the republic." },
  { title: "Azul...", author: "Rubén Darío", why: "Published in 1888, this Nicaraguan collection of short prose and verse brought French Parnassian polish into Spanish. Darío writes of swans, myth and art for art's sake. It launched modernismo, which renewed poetry across the Spanish-speaking world." },
  { title: "The President", author: "Miguel Ángel Asturias", why: "Written in the 1930s and published in 1946, this Guatemalan novel shows the terror around an unnamed dictator and the fate of a general who falls from favour. Asturias uses dream-like language and Maya imagery. It helped open the way for the Latin American boom and won him the 1967 Nobel Prize." },
  { title: "The Itching Parrot", author: "José Joaquín Fernández de Lizardi", why: "Published in 1816, this Mexican picaresque novel follows Pedro Sarmiento through a string of trades and swindles in colonial New Spain. Lizardi uses the rogue's tale to attack corruption and poor education. It is widely held to be the first novel written in Latin America." },
  { title: "Seven Interpretive Essays on Peruvian Reality", author: "José Carlos Mariátegui", why: "Published in 1928, this book examines Peru's economy, land, Indigenous question, education and literature from a Marxist view. Mariátegui argues that the Indigenous peasant lies at the centre of any national future. It is a foundational work of Latin American social thought." },
  { title: "Collected Poems", author: "C. P. Cavafy", why: "Written mostly between 1890 and 1933 and gathered after his death, these Greek poems revisit the Hellenistic world, Alexandria and lost love. Cavafy writes in plain, ironic speech with sudden depth. Poems such as Ithaka and Waiting for the Barbarians are known worldwide." },
  { title: "The Axion Esti", author: "Odysseas Elytis", why: "Published in 1959, this long Greek poem moves from creation through war and occupation to a hymn of praise, in the form of a church liturgy. Elytis sets Aegean light and Orthodox ritual to music by Theodorakis. It was central to his Nobel Prize in 1979." },
  { title: "Mythistorema", author: "George Seferis", why: "Published in 1935, this sequence of twenty-four short Greek poems follows a wanderer among ruins and the ghosts of the Odyssey. Seferis joins ancient myth to modern loss. It marked the arrival of Greek modernism and he won the 1963 Nobel Prize." },
  { title: "Florante at Laura", author: "Francisco Balagtas", why: "Published in 1838, this Tagalog verse romance tells of a prince betrayed and a Persian ally who saves him, set in a fictional Albania. Balagtas used the tale to hint at Spanish rule in the Philippines. It is the most celebrated work of Filipino literature before Rizal." },
  { title: "Malay Annals", author: "Tun Sri Lanang", why: "Compiled in the 17th century from older chronicles, this Malay court history traces the sultans of Melaka from their legendary origins. It mixes myth, genealogy, diplomacy and anecdote. It is the central classic of Malay literature." },
  { title: "Letters of a Javanese Princess", author: "Raden Adjeng Kartini", why: "Written between 1899 and 1904 and published in 1911, these letters to Dutch friends describe life in a Javanese noble house and her wish for girls to be educated. Kartini died at twenty-five. She is honoured in Indonesia as a pioneer of women's education." },
  { title: "The Lonely Londoners", author: "Sam Selvon", why: "Published in 1956, this novel follows West Indian men newly arrived in 1950s London as they hunt for work, rooms and company. Selvon writes in a Trinidadian-inflected English that carries the humour and loneliness of exile. It is a landmark of Caribbean and British writing." },
  { title: "In the Castle of My Skin", author: "George Lamming", why: "Published in 1953, this Barbadian novel recalls a village boyhood in the 1930s and the rise of labour protest against colonial landowners. Lamming shows a community and a childhood coming apart together. It is a founding novel of Caribbean literature." },
  { title: "The Black Jacobins", author: "C. L. R. James", why: "Published in 1938, this history tells of the Haitian Revolution and the rise of Toussaint Louverture, who led enslaved people to overthrow French rule. James writes as a Marxist and as a dramatist. It remains the classic account of the only successful slave revolt in modern history." },
  // Round 130 (2026-11-06): 20 titles, 12 non-fiction (Babur, Abai, al-Kashgari, Balasaghuni, Iryeon, Kim Busik, Park Jiwon, Wang Yangming, Liu Xie, Zhu Xi, Huang Zongxi, Xu Xiake). Baltic, Central Asian, Korean and Chinese gaps.
  { title: "Truth and Justice", author: "A. H. Tammsaare", why: "Published in five volumes between 1926 and 1933, this Estonian cycle follows two neighbouring farmers, Andres and Pearu, across a lifetime of feuding, labour and ambition. Tammsaare turns a quarrel over land into a study of a young nation's character. It is the central novel of Estonian literature." },
  { title: "The Milkman of Mäeküla", author: "Eduard Vilde", why: "Published in 1916, this Estonian novel follows a scheming estate milkman who rises through the manor's ranks by flattery and deceit. Vilde mixes satire with sympathy for a world of serfs and masters at the end of its time. It is among the most-read Estonian novels." },
  { title: "Fire and Night", author: "Rainis", why: "Published in 1905, this Latvian verse drama stages the struggle of the hero Lāčplēsis against the Black Knight, as an image of the people's fight for freedom. Rainis wrote it in the year of revolution, drawing on the national epic. It is a foundational work of Latvian literature." },
  { title: "In the Shadow of Death", author: "Rūdolfs Blaumanis", why: "Published in 1899, this Latvian novella follows fishermen on the Baltic coast who face a stormy sea and an old grudge. Blaumanis writes of rural people with restraint and compassion. It is a classic of Latvian realism." },
  { title: "Voices of Spring", author: "Maironis", why: "Published in 1895, this Lithuanian collection of poems sings of love, the homeland and the lost glory of the old Grand Duchy. Maironis wrote while the language was banned from print in the Russian empire. It became the voice of the national awakening." },
  { title: "The Baburnama", author: "Babur", why: "Written in Chagatai Turkic in the early 16th century, this memoir by the founder of the Mughal dynasty recounts his youth in Ferghana, the loss and conquest of Samarkand and Kabul, and the march into India. Babur records landscapes, plants, people and his own failures with candour. It is among the earliest great autobiographies in any language." },
  { title: "Book of Words", author: "Abai Kunanbaev", why: "Written in the 1890s and 1900s, these Kazakh prose reflections, called the Words, examine Kazakh society, faith, education and the self. Abai, the nation's great poet, urges learning and moral work over idleness and intrigue. It is a founding text of modern Kazakh thought." },
  { title: "Jamila", author: "Chingiz Aitmatov", why: "Published in 1958, this Kyrgyz novella is narrated by a boy who watches an older brother's wife fall in love with a wounded soldier during the harvest of the Second World War. Aitmatov writes of the steppe with great tenderness. The French writer Louis Aragon called it the finest love story in the world." },
  { title: "Compendium of the Turkic Dialects", author: "Mahmud al-Kashgari", why: "Compiled in Baghdad around 1077, this Arabic-language dictionary of the Turkic tongues records words, proverbs, verse and a world map. Kashgari wrote to teach the Arab court the language of its Turkic rulers. It is the oldest major source for early Turkic language and culture." },
  { title: "Wisdom of Royal Glory", author: "Yusuf Balasaghuni", why: "Completed in 1069, this Turkic verse treatise, also known as the Kutadgu Bilig, presents a dialogue among a king, his minister and two sages on justice, fortune, wisdom and the end of life. Balasaghuni wrote it for the Karakhanid ruler. It is the first major work of Islamic Turkic literature." },
  { title: "Samguk Yusa", author: "Iryeon", why: "Compiled by the monk Iryeon in the 1280s, this Korean collection gathers legends, folk tales, Buddhist lore and history from the three kingdoms. It preserves the founding myth of Gojoseon and many early songs. It is a major source for early Korean history and belief." },
  { title: "Samguk Sagi", author: "Kim Busik", why: "Compiled in 1145 on royal order, this Korean history records the three kingdoms of Goguryeo, Baekje and Silla in the style of the Chinese dynastic annals. Kim Busik drew on Chinese and Korean sources. It is the oldest surviving history of Korea." },
  { title: "The Story of Hong Gildong", author: "Heo Gyun", why: "Written in the early 17th century, this Korean tale follows the son of a nobleman and a concubine who is barred from a career or a place in the family. He becomes a righteous outlaw who robs corrupt officials. It is regarded as the first novel in the Korean script." },
  { title: "The Jehol Diary", author: "Park Jiwon", why: "Written after a 1780 embassy to the Qing court, this Korean travel journal records the road to Jehol with keen, witty observation. Park urges his countrymen to learn from Qing technology and trade. It is a landmark of the Silhak school of practical learning." },
  { title: "The Tale of Chunhyang", author: "Anonymous", why: "Passed down in Korean oral performance and written versions from the 18th century, this tale tells of a magistrate's son and a courtesan's daughter who marry in secret, and of her faith under the cruel new governor. It joins romance with protest against rank. It is the best-loved story in Korean tradition." },
  { title: "Instructions for Practical Living", author: "Wang Yangming", why: "Compiled by disciples and published in the 1520s, these Chinese conversations and letters set out the unity of knowledge and action and the idea that moral knowing is inborn in the mind. Wang answers the Neo-Confucian school of Zhu Xi. It shaped thought across East Asia, notably in Japan." },
  { title: "The Literary Mind and the Carving of Dragons", author: "Liu Xie", why: "Written around 500, this Chinese treatise examines the origin, genres, style and criticism of literature in fifty chapters of ornate parallel prose. Liu Xie ties writing to nature and the mind. It is the first systematic work of Chinese literary theory." },
  { title: "Reflections on Things at Hand", author: "Zhu Xi", why: "Compiled in 1175 by Zhu Xi with Lü Zuqian, this Chinese anthology gathers passages from four earlier Song masters, arranged as a path from basic principles to the practice of self-cultivation. It served as the primer of Neo-Confucianism. Generations of students in China, Korea and Japan used it." },
  { title: "Waiting for the Dawn", author: "Huang Zongxi", why: "Written in 1663 after the fall of the Ming, this Chinese political essay attacks the despotic emperor and asks that ministers, schools and law serve the people. Huang argues that rulers exist for the world and not the reverse. Reformers rediscovered it in the late Qing." },
  { title: "The Travel Diaries of Xu Xiake", author: "Xu Xiake", why: "Written between about 1613 and 1640 and edited after his death, these Chinese diaries record thirty years of journeys on foot through mountains, rivers and caves. Xu notes geology, plants and local customs with great exactness, notably the karst of the south-west. They are a landmark of Chinese travel writing and field observation." },
  // Round 131 (2026-11-08): 20 titles, 13 non-fiction (Kalhana, Abul Fazl, al-Biruni, Leo Africanus, Diop, Ambedkar, Nehru, Dnyaneshwar, al-Jahiz, Ibn Hazm, al-Tabari, Rashid al-Din, Ban Gu). African, South Asian, Islamic-world and Central European gaps.
  { title: "Rajatarangini", author: "Kalhana", why: "Written in Sanskrit verse in 1148, this chronicle traces the kings of Kashmir from legendary times to the author's own day. Kalhana weighs sources, inscriptions and rival accounts, and judges rulers with a critic's eye. It is often called the earliest true work of history in Indian literature." },
  { title: "Akbarnama", author: "Abul Fazl", why: "Written in Persian in the 1590s, this official history of the Mughal emperor Akbar narrates his ancestors, his reign and his wars. Its third part, the Ain-i-Akbari, surveys the empire's administration, revenues, peoples and customs. Abul Fazl, Akbar's friend and minister, left the richest record of the Mughal court." },
  { title: "Kitab al-Hind", author: "Al-Biruni", why: "Completed around 1030, this Arabic study of India was written after the author travelled with Mahmud of Ghazni's armies and learned Sanskrit. Al-Biruni describes Hindu science, religion, calendars and customs, and compares them with Greek and Islamic thought. It is a founding work of comparative anthropology." },
  { title: "The Description of Africa", author: "Leo Africanus", why: "Published in Italian in 1550, this survey by a Moroccan-born diplomat, captured by pirates and baptised in Rome, describes the Maghreb, the Sahara and the Niger lands. Leo draws on his own journeys to Timbuktu and Cairo. For Europeans it was the main source on Africa for a century." },
  { title: "God's Bits of Wood", author: "Ousmane Sembène", why: "Published in 1960, this Senegalese novel recounts the 1947-48 railway strike on the Dakar-Niger line, told through the strikers, their wives and the colonial managers. Sembène gives the women of the community a central role. It is a landmark of African realism." },
  { title: "The African Child", author: "Camara Laye", why: "Published in 1953, this Guinean memoir recalls a boyhood in a Malinke village, the craft of a goldsmith father, initiation rites and the leaving for school in the city. Laye writes with warmth and wonder. It is one of the foundational texts of francophone African literature." },
  { title: "The African Origin of Civilization", author: "Cheikh Anta Diop", why: "Published in French in 1954 and in English translation in 1974, this Senegalese scholar's work argues that ancient Egypt was a Black African civilization and a source of later Mediterranean culture. Diop draws on linguistics, anthropology and physical evidence. It remains a central and much-debated text of Afrocentric thought." },
  { title: "Annihilation of Caste", author: "B. R. Ambedkar", why: "Prepared in 1936 as an address that its organisers refused to host, this Indian essay argues that caste cannot be reformed within Hindu scripture and must be destroyed. Ambedkar, a leader of the Dalits, lays out the social and moral case. It is the foundational text of the anti-caste movement." },
  { title: "The Discovery of India", author: "Jawaharlal Nehru", why: "Written in 1944 in Ahmednagar Fort prison, this book surveys Indian history, philosophy and culture from the Indus Valley to the author's own day. Nehru, soon to be the first prime minister, reflects on unity and diversity. It shaped the idea of modern India." },
  { title: "Dnyaneshwari", author: "Dnyaneshwar", why: "Written in Marathi around 1290, this verse commentary on the Bhagavad Gita explains the text in the speech of ordinary people. Dnyaneshwar was a teenager when he composed it, according to tradition. It is the first great work of Marathi literature and a cornerstone of the Warkari devotional tradition." },
  { title: "The Book of Animals", author: "Al-Jahiz", why: "Written in Arabic in the 9th century, this vast work in seven volumes gathers anecdote, poetry, zoology and theology around the habits of animals. Al-Jahiz, a Basran prose master, digresses freely and with wit. It is a landmark of Arabic prose and an early work on natural history." },
  { title: "The Ring of the Dove", author: "Ibn Hazm", why: "Written around 1022 in Andalusia, this Arabic treatise on love describes its signs, causes, joys and sorrows, with verse and anecdotes from the Cordoban court. Ibn Hazm writes from his own experience. It is one of the most celebrated works on love in medieval literature." },
  { title: "History of the Prophets and Kings", author: "Al-Tabari", why: "Completed in 915, this Arabic universal history runs from the Creation through the prophets and Persian kings to the Abbasid caliphate. Al-Tabari gives rival accounts with their chains of transmitters. It is the principal source for early Islamic history." },
  { title: "Compendium of Chronicles", author: "Rashid al-Din", why: "Compiled in the early 14th century for the Mongol Ilkhans of Persia, this Persian work is regarded as the first world history. It covers the Mongols, the Turks, China, India, the Franks and the Jews, drawing on informants from each. Rashid al-Din was the Ilkhanate's vizier." },
  { title: "Book of Han", author: "Ban Gu", why: "Completed in the first century by Ban Gu, with his sister Ban Zhao finishing the work, this Chinese history covers the Western Han dynasty from 206 BC to AD 23. It established the dynastic history as the standard form of Chinese historical writing. It also holds a survey of the arts and sciences of the age." },
  { title: "Ferdydurke", author: "Witold Gombrowicz", why: "Published in 1937, this Polish novel sees a thirty-year-old man pulled back into school and into the immaturity of a society that insists on forms. Gombrowicz ridicules class, culture and the roles people play. It is a landmark of the grotesque in European modernism." },
  { title: "Saint Peter's Umbrella", author: "Kálmán Mikszáth", why: "Published in 1895, this Hungarian novel follows a parish whose fortunes turn on a red umbrella said to hide a treasure. Mikszáth tells the story with gentle humour and many local portraits. It is one of the best-loved Hungarian novels." },
  { title: "Forest of the Hanged", author: "Liviu Rebreanu", why: "Published in 1922, this Romanian novel follows an officer in the Austro-Hungarian army sent to the Eastern front in the First World War, torn between duty and a conscience that sees a fellow Romanian condemned. Rebreanu writes of war with cold restraint. It is a key work of Romanian prose." },
  { title: "The Beautyful Ones Are Not Yet Born", author: "Ayi Kwei Armah", why: "Published in 1968, this Ghanaian novel follows a railway clerk who refuses the bribes that corrupt the post-independence order. Armah writes in a dense, bitter style of filth and hope. It is a landmark of African disillusion." },
  { title: "Woman at Point Zero", author: "Nawal El Saadawi", why: "Published in 1975, this Egyptian novel is based on the author's meeting with a woman awaiting execution in Qanatir prison, who tells her story. Saadawi, a physician, shows how family, marriage and prostitution trap women. It is a landmark of Arab feminist writing." },
  // Round 132 (2026-11-09): 20 titles, 11 non-fiction (Galeano, Freyre, Ortiz, Las Casas, Buarque de Holanda, Vasconcelos, Sor Juana, Saxo, Abdullah Munshi, Blixen, Ibn Khaldun). Latin American non-fiction, Scandinavian, Southeast Asian, Ethiopian and Swahili gaps.
  { title: "Open Veins of Latin America", author: "Eduardo Galeano", why: "Published in 1971, this Uruguayan work of history and reportage follows five centuries in which gold, silver, sugar, rubber and oil left Latin America to enrich Europe and the United States. Galeano writes with an essayist's anger and a poet's images. Several military dictatorships banned it." },
  { title: "The Masters and the Slaves", author: "Gilberto Freyre", why: "Published in 1933 as Casa-Grande & Senzala, this Brazilian study reads the colonial plantation through its big house, its kitchens and its beds. Freyre stresses the mixing of Portuguese, African and Indigenous peoples in forming Brazilian life. It reshaped how Brazilians thought about race and national identity." },
  { title: "Cuban Counterpoint", author: "Fernando Ortiz", why: "Published in 1940, this Cuban essay stages tobacco and sugar as two opposed characters whose crops, labour and trade shaped the island's history. Ortiz coins the term transculturation for the meeting and blending of peoples. It is a founding text of Caribbean cultural studies." },
  { title: "A Short Account of the Destruction of the Indies", author: "Bartolomé de las Casas", why: "Written in 1542 and printed in 1552, this Spanish polemic by a Dominican friar describes the killing and enslavement of Indigenous peoples in the Caribbean and the mainland. Las Casas addressed it to the crown to demand reform. It became a main source of the Black Legend and of the debate on human rights." },
  { title: "Roots of Brazil", author: "Sérgio Buarque de Holanda", why: "Published in 1936, this Brazilian essay traces the national character to its Iberian heritage, sketching the cordial man who prefers personal bonds to impersonal rules. Buarque de Holanda contrasts the adventurer with the worker and the rural with the urban. It is a classic of Brazilian social thought." },
  { title: "The Cosmic Race", author: "José Vasconcelos", why: "Published in 1925, this Mexican essay argues that the mixing of peoples in Latin America will produce a fifth, universal race. Vasconcelos, a former education minister, writes in the language of prophecy. It is influential and much criticised for its racial theory." },
  { title: "Reply to Sister Philothea", author: "Sor Juana Inés de la Cruz", why: "Written in 1691, this Mexican letter answers a bishop who had rebuked the author for studying secular subjects. Sor Juana, a nun and poet, defends the right of women to learn and to think. It is a landmark of early feminist argument." },
  { title: "Gesta Danorum", author: "Saxo Grammaticus", why: "Written in Latin around 1200, this Danish history in sixteen books moves from the legendary kings to the author's own age. Saxo's tale of Amleth is a source of Shakespeare's Hamlet. It is the chief narrative source for early Danish history and legend." },
  { title: "Hikayat Abdullah", author: "Abdullah bin Abdul Kadir Munshi", why: "Written in the 1840s, this Malay autobiography recounts the life of a teacher and scribe who served Stamford Raffles in Malacca and Singapore. Abdullah describes colonial society with a candid and critical eye. It is often called the beginning of modern Malay literature." },
  { title: "Out of Africa", author: "Karen Blixen", why: "Published in 1937 under the name Isak Dinesen, this Danish memoir recalls the author's years as the owner of a coffee farm in Kenya between 1914 and 1931. Blixen writes of the land, her workers, friends and the loss of the farm. It is a classic of colonial-era memoir." },
  { title: "The Muqaddimah", author: "Ibn Khaldun", why: "Completed in 1377, this Arabic introduction to a universal history sets out a theory of how societies rise and fall. Ibn Khaldun explains dynasties through group solidarity, economy and climate. Many readers regard it as a founding work of sociology and economics." },
  { title: "Noli Me Tangere", author: "José Rizal", why: "Published in 1887 in Berlin, this Filipino novel in Spanish follows a young man who returns from Europe to find his homeland ruled by friars and officials. Rizal exposes abuse and hypocrisy with irony. It helped inspire the Philippine revolution." },
  { title: "El Filibusterismo", author: "José Rizal", why: "Published in 1891, this sequel to Noli Me Tangere follows the jeweller Simoun, who returns in disguise to plot revenge on the colonial order. Rizal's tone is darker and more political than in the first book. Together the two novels are the foundation of Filipino national literature." },
  { title: "Pelle the Conqueror", author: "Martin Andersen Nexø", why: "Published in four volumes between 1906 and 1910, this Danish novel follows a Swedish boy who emigrates with his father to the island of Bornholm and rises from farm labour to the workers' movement. Nexø draws on his own poor childhood. It is the great novel of Scandinavian labour." },
  { title: "Barabbas", author: "Pär Lagerkvist", why: "Published in 1950, this Swedish novel imagines the life of the criminal freed in place of Jesus, who cannot believe and cannot forget. Lagerkvist writes in a spare, stark prose. It was among the works cited when he won the Nobel Prize in 1951." },
  { title: "The Emigrants", author: "Vilhelm Moberg", why: "Published in 1949, this Swedish novel follows a group of poor farmers from Småland who leave for Minnesota in the 1850s. Moberg draws the harshness of home and the crossing with plain realism. It opens a four-novel cycle and is the great Swedish emigrant epic." },
  { title: "Love to the Grave", author: "Haddis Alemayehu", why: "Published in 1966 as Fiqir Iske Meqabir, this Ethiopian novel in Amharic follows lovers separated by class and by the Italian occupation of the 1930s. Haddis draws a wide portrait of Ethiopian society. It is often counted among the finest Amharic novels." },
  { title: "Rosa Mistika", author: "Euphrase Kezilahabi", why: "Published in 1971, this Tanzanian novel in Swahili follows a schoolgirl whose life is shaped by a harsh father, a teacher's pursuit and the pressures on women. Kezilahabi writes in a realist, unadorned style. It is a founding work of modern Swahili fiction." },
  { title: "Kusadikika", author: "Shaaban Robert", why: "Published in 1951, this Tanzanian tale in Swahili imagines a country whose laws and rulers are put on trial in the story of one condemned man. Shaaban Robert writes in a rhythmic, proverb-rich prose. It is a classic of Swahili literature and political fable." },
  { title: "Twilight in Djakarta", author: "Mochtar Lubis", why: "Written in the 1950s and published in English in 1963, this Indonesian novel follows officials, speculators and idealists in a Jakarta riddled with corruption. Lubis was later jailed under Sukarno. It is a landmark of Indonesian realism." },
  // Round 133 (2026-11-16, weekly canon task): 20 titles, 13 non-fiction (Benedict, Maynard Smith, Knuth, Parsons, Merton, Mises, Michels, Mannheim, Gellner, Thompson, Mandelbrot, Hirschman, Lakatos). Closes gaps in the sociological classics, evolutionary game theory, computing and complexity, plus seven fiction gaps (Svevo, Gaddis, Malamud, Chang, Onetti, Walser, Shalamov).
  { title: "Patterns of Culture", author: "Ruth Benedict", why: "Published in 1934, this American study compares the Zuni, the Dobu and the Kwakiutl to argue that each culture is a distinct pattern of values that shapes what its members can become. Benedict writes for the general reader and helped make cultural relativism a public idea. Its broad generalisations have been much criticised, but it remains a founding text of American anthropology." },
  { title: "Evolution and the Theory of Games", author: "John Maynard Smith", why: "Published in 1982, this British work brings game theory into biology and defines the evolutionarily stable strategy, the point at which no rival strategy can invade a population. Maynard Smith works through fights, displays and mating contests with short models. It is the standard reference for the field and a bridge between biology and economics." },
  { title: "The Art of Computer Programming", author: "Donald Knuth", why: "Begun in 1968 and still unfinished, this American multi-volume work analyses the fundamental algorithms, from sorting and searching to random numbers and combinatorial methods, with full mathematical rigour. Knuth wrote it as a lasting reference rather than a manual for one language. It is the founding monograph of the analysis of algorithms." },
  { title: "The Structure of Social Action", author: "Talcott Parsons", why: "Published in 1937, this American study reads Marshall, Pareto, Durkheim and Weber as converging on a single theory of voluntary action within shared norms. Parsons made the book the starting point of postwar functionalist sociology. It is dense, much debated, and essential for the history of the discipline." },
  { title: "Social Theory and Social Structure", author: "Robert K. Merton", why: "Published in 1949, this American collection sets out middle-range theory, the distinction between manifest and latent functions, and the analysis of deviance as strain between goals and means. Merton ties theory to empirical research with rare clarity. Many concepts in common use, such as the self-fulfilling prophecy and the role model, come from it." },
  { title: "Human Action", author: "Ludwig von Mises", why: "Published in 1949, this Austrian treatise builds economics from the single fact that people act purposefully, and defends the method of praxeology. Mises applies it to markets, money and the case against central planning. It is the fullest statement of the Austrian school and remains contested among economists." },
  { title: "Political Parties", author: "Robert Michels", why: "Published in 1911, this German study of socialist parties and trade unions argues that every large organisation, however democratic in aim, falls under the rule of a small leadership. Michels called this the iron law of oligarchy. It is a classic of political sociology." },
  { title: "Ideology and Utopia", author: "Karl Mannheim", why: "Published in 1929, this German work founds the sociology of knowledge by asking how social position shapes what groups can see. Mannheim separates ideologies that defend an order from utopias that challenge it, and offers the free-floating intelligentsia as a partial remedy. It set the agenda for later debate on knowledge and power." },
  { title: "Nations and Nationalism", author: "Ernest Gellner", why: "Published in 1983, this British work argues that nationalism is not the awakening of old nations but a product of industrial society, which needs a standardised culture and a literate population. Gellner writes with wit and economy. It is a central text of the modernist theory of the nation." },
  { title: "The Making of the English Working Class", author: "E. P. Thompson", why: "Published in 1963, this British history follows artisans, weavers and labourers between 1780 and 1832 as they came to see themselves as a class. Thompson insists that class is a relation made in experience and not a fixed category. Its preface, on rescuing people from the enormous condescension of posterity, is famous." },
  { title: "The Fractal Geometry of Nature", author: "Benoît Mandelbrot", why: "Published in 1982, this French-American book presents fractals, shapes whose detail repeats at every scale, as the right language for coastlines, clouds, mountains and markets. Mandelbrot mixes mathematics, pictures and history. It opened a field and shaped the study of complexity." },
  { title: "Exit, Voice, and Loyalty", author: "Albert O. Hirschman", why: "Published in 1970, this short American work asks how members respond when a firm, party or state declines: they leave, they protest, or they stay out of loyalty. Hirschman shows how the three interact and why easy exit can weaken voice. It is widely used in economics, sociology and political science." },
  { title: "Proofs and Refutations", author: "Imre Lakatos", why: "Published in 1976 after the author's death, this Hungarian-British work stages a classroom dialogue about Euler's formula for polyhedra to show how mathematical concepts and proofs develop by conjecture and counterexample. Lakatos challenges the picture of mathematics as a growing store of certain truths. It is a classic of the philosophy of mathematics." },
  { title: "Zeno's Conscience", author: "Italo Svevo", why: "Published in 1923, this Italian novel is the memoir of a Trieste businessman who tries to stop smoking on the advice of a psychoanalyst, and cannot stop explaining himself. Svevo writes a comic, unreliable confession. James Joyce, who taught him English, championed the book." },
  { title: "The Recognitions", author: "William Gaddis", why: "Published in 1955, this American novel follows a gifted forger of Flemish paintings through a world of fakes, from art to religion to money. Gaddis writes at great length and with enormous learning, in dialogue that overlaps and misleads. It was largely ignored at first and is now regarded as a foundation of American postmodern fiction." },
  { title: "The Assistant", author: "Bernard Malamud", why: "Published in 1957, this American novel follows a small-time thief who robs a Jewish grocer in Brooklyn, then comes to work in the failing shop. Malamud treats suffering and moral choice with spare, humane prose. It is a landmark of postwar Jewish-American fiction." },
  { title: "Love in a Fallen City", author: "Eileen Chang", why: "Published in 1943, this Chinese novella set in Shanghai and Hong Kong follows a divorced woman whose chance at marriage turns on the fall of Hong Kong in 1941. Chang writes with irony and a cold eye for family, money and desire. It is among the best-known works of modern Chinese fiction." },
  { title: "The Shipyard", author: "Juan Carlos Onetti", why: "Published in 1961, this Uruguayan novel follows a disgraced manager who returns to the imaginary port of Santa María to take charge of a shipyard that has long been dead. Onetti writes with gloom and ambiguity. It is a central work of Latin American fiction and the best entry to his invented town." },
  { title: "Jakob von Gunten", author: "Robert Walser", why: "Published in 1909, this Swiss novel takes the form of the diary of a pupil at an academy that trains servants, where nothing is taught and obedience is all. Walser writes with a deceptive lightness. Kafka admired him, and the book is a landmark of modernist fiction." },
  { title: "Kolyma Tales", author: "Varlam Shalamov", why: "Written between the 1950s and 1970s, these Russian stories draw on the author's seventeen years in the Soviet labour camps of Kolyma. Shalamov writes in short, bare, unconsoling prose that denies the camps any redeeming meaning. It was banned in the USSR and is a major document of the Gulag." },
  { title: "The Evolution of Cooperation", author: "Robert Axelrod", why: "Published in 1984, this American political-science work reports computer tournaments in which Anatoly Rapoport's simple Tit for Tat strategy beat far more elaborate rivals in the repeated prisoner's dilemma. Axelrod shows how cooperation can emerge among egoists without a central authority. It became a reference point for game theory, evolutionary biology and the study of institutions." },
  { title: "Chance and Necessity", author: "Jacques Monod", why: "Published in 1970, this French work by a Nobel-winning molecular biologist argues that life arises from random mutation filtered by natural selection, with no purpose written into nature. Monod draws a stark philosophical conclusion: humanity must choose its own values in an indifferent universe. It remains a clear statement of the molecular-biology worldview and its limits." },
  { title: "Against Method", author: "Paul Feyerabend", why: "Published in 1975, this Austrian-American work argues that no single scientific method explains the history of scientific success, and that progress often came from breaking the rules. Feyerabend's provocative 'anything goes' slogan made it the most contested book in post-Kuhn philosophy of science. It is best read as a stress test of Popper and Lakatos rather than as a final answer." },
  { title: "Naming and Necessity", author: "Saul Kripke", why: "Published in 1980 from lectures given in 1970, this American work overturned the descriptivist theory of names and revived metaphysical questions about necessity and essence. Kripke separates what is necessary from what is knowable a priori, and introduces rigid designators. It is among the most influential works of analytic philosophy in the late twentieth century." },
  { title: "The Gift Relationship", author: "Richard Titmuss", why: "Published in 1970, this British social-policy study compares Britain's voluntary blood-donor system with the commercial market in the United States. Titmuss argues that treating blood as a commodity yields worse and less safe supply, and that altruism is a social good in its own right. It remains a foundational text in social policy and the debate over markets and morals." },
  { title: "The Idea of History", author: "R. G. Collingwood", why: "Published in 1946 after the author's death, this British work argues that history is the re-enactment of past thought and that all history is the history of thought. Collingwood surveys Herodotus to the twentieth century and sets out the logic of historical question and answer. It is the standard anglophone text on the philosophy of history." },
  { title: "Mohammed and Charlemagne", author: "Henri Pirenne", why: "Published in 1937 after the author's death, this Belgian work advances the 'Pirenne thesis': that the Roman Mediterranean world survived the barbarian invasions and was broken by the Arab conquests of the seventh century. The claim is heavily disputed, yet it shaped how medieval Europe's origins are framed. Read it with the critics alongside." },
  { title: "Purity and Danger", author: "Mary Douglas", why: "Published in 1966, this British anthropological study argues that ideas of pollution and taboo are a way of ordering experience and defending social boundaries. Douglas reads the Leviticus dietary rules as a system of classification rather than hygiene. It is a founding text of symbolic anthropology, widely used in sociology and organization studies." },
  { title: "The Civilizing Process", author: "Norbert Elias", why: "Published in 1939, this German sociological work traces how European manners, shame and self-restraint changed from the Middle Ages onward as states monopolized violence. Elias links the history of table manners to the formation of courts and states. It ignored its first publication, was rediscovered in the 1970s, and now anchors historical sociology." },
  { title: "Imagined Communities", author: "Benedict Anderson", why: "Published in 1983, this Anglo-Irish study argues that nations are imagined political communities made possible by print capitalism and the shared experience of vernacular newspapers and novels. Anderson draws on Latin America and Southeast Asia rather than Europe alone. It is the most cited work on nationalism, and a rare case of a sociological idea absorbed into common language." },
  { title: "The Sciences of the Artificial", author: "Herbert A. Simon", why: "Published in 1969, this American work by a Nobel-winning economist and AI pioneer defines the study of designed systems, from organizations to computer programs. Simon introduces bounded rationality, satisficing and near-decomposable hierarchies as ways of handling complexity. It is a core text where economics, psychology and computer science meet." },
  { title: "Steps to an Ecology of Mind", author: "Gregory Bateson", why: "Published in 1972, this collection of essays by a British-American anthropologist spans cybernetics, schizophrenia, play, learning and evolution. Bateson defines information as 'a difference that makes a difference' and treats mind as pattern in systems rather than property of brains. It is a seminal work in systems thinking and second-order cybernetics." },
  { title: "Under the Volcano", author: "Malcolm Lowry", why: "Published in 1947, this British novel follows a single day, the Day of the Dead in 1938, in the life of an alcoholic former British consul in Mexico. Lowry layers myth, film and the approach of war into a nearly unrelenting descent. It is regularly named among the great English-language novels of the twentieth century." },
  { title: "Stoner", author: "John Williams", why: "Published in 1965, this American campus novel follows an unremarkable Missouri English professor through a quiet life of love, disappointment and devotion to teaching. Williams's spare prose made the book a slow burn that found a vast readership decades later. It is a rare case of a modern novel earning classic status through reader attrition rather than hype." },
  { title: "Chess Story", author: "Stefan Zweig", why: "Written in 1941 and published in 1942 after the author's death, this Austrian novella pits a Nazi-era prisoner, who learned chess in solitary confinement, against a world champion. Zweig turns a chess match into a study of obsession and the psychological cost of tyranny. It was his last completed work." },
  { title: "On Heroes and Tombs", author: "Ernesto Sabato", why: "Published in 1961, this Argentine novel centers on the troubled Alejandra and her descent, with a famous central 'Report on the Blind' that plunges into paranoid underworld imagery. Sabato mixes Buenos Aires history, obsession and metaphysics. It is a landmark of Latin American fiction that predates the Boom's best-known works." },
  { title: "The Foundation Pit", author: "Andrei Platonov", why: "Written in 1930 and not published in Russia until 1987, this Russian novella follows workers digging the foundation of a vast collective home that never rises. Platonov's strange, deformed prose turns Stalinist construction into a tragic satire. It is widely regarded as Platonov's masterpiece." },
  { title: "The Woman in the Dunes", author: "Kōbō Abe", why: "Published in 1962, this Japanese novel traps an amateur entomologist in a sand pit with a woman who must dig out the sand every night to keep her house alive. Abe builds an existential parable of work, freedom and adaptation. It won the Yomiuri Prize and became a celebrated film by Hiroshi Teshigahara." },
  { title: "Pather Panchali", author: "Bibhutibhushan Bandyopadhyay", why: "Published in 1929, this Bengali novel follows the childhood of Apu and his sister Durga in a poor rural village in Bengal. Bandyopadhyay writes with quiet lyric attention to nature and hardship. It is a cornerstone of modern Bengali literature and the basis of Satyajit Ray's Apu Trilogy." },
  { title: "The Ritual Process", author: "Victor Turner", why: "Published in 1969, this British anthropological study of Ndembu rites develops 'liminality' and 'communitas', the in-between state of initiates and the bond they share outside ordinary social structure. Turner shows how ritual both suspends and renews social order. The concepts have travelled from anthropology into sociology, religious studies and organizational theory." },
  { title: "Word and Object", author: "W. V. O. Quine", why: "Published in 1960, this American philosophy treatise argues that translation between languages is radically indeterminate and that meaning cannot be pinned to individual sentences. Quine's naturalized, anti-essentialist account of language reshaped analytic philosophy. It is the standard source for the indeterminacy of translation and ontological relativity." },
  { title: "Four Essays on Liberty", author: "Isaiah Berlin", why: "Published in 1969, this collection of essays by the Oxford historian of ideas includes 'Two Concepts of Liberty', which separates negative freedom from interference from positive freedom as self-mastery. Berlin also defends value pluralism against any single harmonious ideal. It is the reference text every later liberty debate argues with." },
  { title: "An Essay on Man", author: "Ernst Cassirer", why: "Published in 1944, this German-American philosopher's distillation of his Philosophy of Symbolic Forms defines the human being as the symbolic animal who lives through language, myth, art, religion and science. It is the accessible entry to neo-Kantian cultural philosophy and a quiet influence on semiotics and anthropology." },
  { title: "The Growth of Biological Thought", author: "Ernst Mayr", why: "Published in 1982, this Harvard evolutionary biologist's history traces diversity, evolution and inheritance as the three problems that shaped biology from Aristotle to the modern synthesis. Mayr argues for population thinking against essentialism. It is the standard intellectual history of the life sciences by one of the architects of the synthesis." },
  { title: "The Cheese and the Worms", author: "Carlo Ginzburg", why: "Published in 1976, this Italian microhistory reconstructs the cosmos of Menocchio, a sixteenth-century miller tried by the Inquisition for heresy, from trial records. Ginzburg shows how popular culture and learned books collided. It is the founding text of microhistory and a model of reading small evidence for large structures." },
  { title: "Social Systems", author: "Niklas Luhmann", why: "Published in 1984, this German sociological treatise recasts society as self-referential communication systems that reproduce themselves through their own operations. Luhmann draws on cybernetics and autopoiesis to replace action theory. It is dense, but it is the most ambitious general theory of society after Parsons." },
  { title: "We Have Never Been Modern", author: "Bruno Latour", why: "Published in 1991, this French study argues that the modern separation of nature and society never actually held, because the world is full of hybrids that networks of humans and non-humans produce. Latour's critique anchored actor-network theory and science and technology studies. It is short, polemical and widely cited across sociology and philosophy." },
  { title: "Stone Age Economics", author: "Marshall Sahlins", why: "Published in 1972, this American anthropological essay collection argues that hunter-gatherers were the original affluent society because their wants were few and easily met. Sahlins also develops a typology of reciprocity. It challenged scarcity assumptions in economics and remains the key text of economic anthropology." },
  { title: "Rationalism in Politics", author: "Michael Oakeshott", why: "Published in 1962, this collection of essays by the British philosopher criticizes the rationalist belief that politics can proceed by abstract principles and technical blueprints. Oakeshott defends practical knowledge, tradition and conversation. It is the most elegant statement of philosophical conservatism." },
  { title: "The Poetics of Space", author: "Gaston Bachelard", why: "Published in 1958, this French phenomenological study reads houses, drawers, nests and corners as images that shape the intimate imagination. Bachelard's method of attending to poetic image rather than cause influenced architecture, literary theory and geography. It is a classic of imaginative criticism." },
  { title: "The Normal and the Pathological", author: "Georges Canguilhem", why: "Published in 1943 and expanded in 1966, this French work questions whether health and disease differ only by degree and argues that the normal is defined by an organism's capacity to adapt its norms. Canguilhem's history of medical concepts shaped Foucault and the study of biopolitics." },
  { title: "Of Grammatology", author: "Jacques Derrida", why: "Published in 1967, this French work challenges the privilege of speech over writing in Western thought through readings of Rousseau, Saussure and Lévi-Strauss. Derrida introduces deconstruction and the trace. It is the founding text of poststructuralist theory and a lightning rod for debate in the humanities." },
  { title: "The Mismeasure of Man", author: "Stephen Jay Gould", why: "Published in 1981, this American paleontologist's history of biological determinism shows how craniometry and IQ testing projected social prejudice onto supposedly objective measurement. Gould's specific claims have drawn later challenge, but the book remains a core case study of how measurement and classification go wrong, relevant to anyone building statistical models of people." },
  { title: "Red Cavalry", author: "Isaac Babel", why: "Published in 1926, this Russian short story cycle draws on Babel's service with Budyonny's Cossack cavalry in the 1920 Polish campaign. Babel pairs lyrical imagery with brutal violence in compressed sketches narrated by a Jewish intellectual among Cossacks. It is a masterpiece of the short form and of revolutionary-era prose." },
  { title: "Arturo's Island", author: "Elsa Morante", why: "Published in 1957, this Italian novel follows a boy growing up in near solitude on the island of Procida, adoring his absent father. Morante builds a mythic coming-of-age story about illusion and disenchantment. It won the Premio Strega and is a landmark of postwar Italian fiction." },
  { title: "The Moon and the Bonfires", author: "Cesare Pavese", why: "Published in 1950, this Italian novel follows an emigrant returning to his Piedmont village after the war to find the past unrecoverable. Pavese joins peasant landscape, memory and the violence of the Resistance. Completed months before his suicide, it is considered his finest novel." },
  { title: "The Conformist", author: "Alberto Moravia", why: "Published in 1951, this Italian novel follows Marcello Clerici, who seeks to be normal by joining Fascism and agreeing to an assassination. Moravia studies conformity as psychological flight from guilt and desire. It is a central novel of the Italian twentieth century and the basis of Bertolucci's film." },
  { title: "Fontamara", author: "Ignazio Silone", why: "Published in 1933, this Italian novel tells of poor peasants in an Abruzzo village cheated and brutalized under Fascism. Silone, writing in exile, uses plain collective narration to expose how power works on the powerless. It is a classic of anti-fascist literature." },
  { title: "The Day of the Owl", author: "Leonardo Sciascia", why: "Published in 1961, this Sicilian novel follows a Carabinieri captain investigating a murder in a town where everyone denies the Mafia exists. Sciascia's spare crime narrative was among the first Italian literary treatments of mafia silence and state complicity. It remains a model of the political detective novel." },
  { title: "The Garden of the Finzi-Continis", author: "Giorgio Bassani", why: "Published in 1962, this Italian novel recalls the narrator's friendship with a wealthy Jewish family in Ferrara as Fascist racial laws close in. Bassani writes elegy for a lost world and a young love. It won the Premio Viareggio and became a celebrated De Sica film." },
  { title: "Mimesis: The Representation of Reality in Western Literature", author: "Erich Auerbach", why: "Written in Istanbul exile during the Second World War and published in 1946, this German work reads passages from Homer and the Bible through Dante, Montaigne, Stendhal and Woolf to trace how Western literature represents lived reality. Auerbach's close philology of single scenes became the model for historical literary criticism. Willard Trask's 1953 English translation made it a standard text of comparative literature.", aka: ["Mimesis"] },
  { title: "Problems of Dostoevsky's Poetics", author: "Mikhail Bakhtin", why: "First published in 1929 and rewritten in 1963, this Russian study argues that Dostoevsky invented the polyphonic novel, in which characters' voices stay independent of the author's. Bakhtin develops dialogism and the carnival tradition. It is the foundation of his influence on literary theory, linguistics and the sociology of discourse." },
  { title: "European Literature and the Latin Middle Ages", author: "Ernst Robert Curtius", why: "Published in 1948, this German study argues that European literature forms a continuous tradition running from Latin antiquity through the Middle Ages and on to Goethe. Curtius traces recurring commonplaces, the topoi, across centuries. It is a monument of philological scholarship and a defense of cultural continuity after the war." },
  { title: "Morphology of the Folktale", author: "Vladimir Propp", why: "Published in 1928, this Russian study analyzes one hundred fairy tales and finds the same thirty-one narrative functions in a fixed order, performed by a small set of character roles. Propp's method of describing plot by structure rather than motif founded narratology. English translation in 1958 made it a source for French structuralism and, later, for story-grammar work in computing." },
  { title: "Écrits", author: "Jacques Lacan", why: "Published in 1966, this French collection brings together Lacan's essays and seminar papers, including the mirror stage and the 'return to Freud' through structural linguistics. The prose is deliberately difficult. It is the central text of Lacanian psychoanalysis and a major influence on literary theory and continental philosophy.", aka: ["Ecrits"] },
  { title: "The Concept of the Political", author: "Carl Schmitt", why: "Expanded in 1932 from a 1927 essay, this German work defines the political by the distinction between friend and enemy and challenges liberal ideas of a neutral state. Schmitt's later membership in the Nazi party makes him a deeply troubling figure. The book is still read as one of the sharpest critiques of liberalism, and every serious theory of sovereignty argues with it." },
  { title: "Chronicles", author: "Jean Froissart", why: "Written from the 1360s until about 1400, this French chronicle narrates the Hundred Years' War and its courts from Edward III to Richard II, from the author's interviews with knights and heralds. Froissart's vivid account shaped the image of chivalric Europe. It is the principal narrative source for the fourteenth-century Anglo-French conflict." },
  { title: "Time and Narrative", author: "Paul Ricoeur", why: "Published in three volumes between 1983 and 1985, this French study argues that human time becomes intelligible only through narrative, reading Augustine, Aristotle's Poetics, historiography and the modern novel together. Ricoeur's account of emplotment shaped the philosophy of history and narrative theory. It is a long work but the central text on why stories organize experience." },
  { title: "Studies in Ethnomethodology", author: "Harold Garfinkel", why: "Published in 1967, this American sociological work uses breaching experiments to show how ordinary people actively produce the apparent order of everyday life. Garfinkel founded ethnomethodology as a rejection of treating social facts as given. It is a foundational text for conversation analysis and a standing challenge to survey-based sociology." },
  { title: "The Phenomenology of the Social World", author: "Alfred Schutz", why: "Published in German in 1932 and in English in 1967, this work applies Husserl's phenomenology to Max Weber's concept of subjective meaning in social action. Schutz analyzes how people understand each other through typifications and shared stocks of knowledge. It underlies ethnomethodology and the sociology of knowledge." },
  { title: "The Genetical Theory of Natural Selection", author: "R. A. Fisher", why: "Published in 1930, this British work joins Mendelian genetics to Darwinian selection mathematically and states the fundamental theorem of natural selection. Fisher's statistical foundations of population genetics shaped the modern synthesis. Its later chapters advance eugenic arguments that are now rejected, and the book should be read with that in view." },
  { title: "I and Thou", author: "Martin Buber", why: "Published in 1923, this German work in short poetic sections distinguishes the I-Thou relation of mutual encounter from the I-It relation of use and observation. Buber's dialogical philosophy influenced theology, psychotherapy and educational thought. It remains the most read twentieth-century statement of relational ethics.", aka: ["Ich und Du"] },
  { title: "Probability Theory: The Logic of Science", author: "E. T. Jaynes", why: "Published posthumously in 2003, this American physicist's treatise argues that probability is an extension of logic for reasoning under uncertainty, and develops Bayesian inference and maximum entropy from first principles. Jaynes's polemical style is part of its force. It is a reference for statisticians and machine learning practitioners who want the foundations, and it is selected for rigor rather than age." },
  { title: "The Counterfeiters", author: "André Gide", why: "Published in 1925, this French novel follows a circle of Parisian students and writers while one of them writes a novel called The Counterfeiters. Gide, who called it his only real novel, builds a self-reflexive structure about falsity and authenticity. It is a landmark of modernist form and helped earn him the 1947 Nobel Prize.", aka: ["Les Faux-monnayeurs"] },
  { title: "Against Nature", author: "Joris-Karl Huysmans", why: "Published in 1884 as À rebours, this French novel follows the aristocrat Des Esseintes, who retreats to a house arranged for refined sensation. Huysmans's catalogue of perfumes, jewels and books made it the bible of Decadence. It is the yellow book that corrupts Dorian Gray in Wilde's novel.", aka: ["A rebours", "Against the Grain"] },
  { title: "The Lover", author: "Marguerite Duras", why: "Published in 1984, this French autobiographical novel recounts a teenage girl's affair with a wealthy Chinese man in colonial Saigon. Duras writes in fragments around memory, family poverty and desire. It won the Prix Goncourt and was among the best-selling French novels of its decade.", aka: ["L'Amant"] },
  { title: "Thérèse Desqueyroux", author: "François Mauriac", why: "Published in 1927, this French novel follows a woman in the Landes who tries to poison her husband and is then confined by her family to avoid scandal. Mauriac, a Catholic novelist, studies provincial respectability and moral solitude. He won the 1952 Nobel Prize, and the novel is usually named as his masterpiece.", aka: ["Therese Desqueyroux"] },
  { title: "The Kingdom of This World", author: "Alejo Carpentier", why: "Published in 1949, this Cuban novel follows the slave Ti Noel through the Haitian Revolution and its aftermath. Its preface sets out lo real maravilloso, the marvelous real, which became a founding statement of Latin American magical realism. It predates the Boom and is its acknowledged source.", aka: ["El reino de este mundo"] },
  { title: "The Horseman on the Roof", author: "Jean Giono", why: "Published in 1951, this French novel follows a young Piedmontese colonel fleeing Austrian agents across Provence during the cholera epidemic of 1832. Giono pairs adventure with a landscape of panic and death. It is considered the summit of his later fiction and a classic of epidemic literature.", aka: ["Le Hussard sur le toit"] },
  { title: "Mist", author: "Miguel de Unamuno", why: "Published in 1914 as Niebla, this Spanish 'nivola' follows Augusto Pérez, who visits the author Unamuno to protest that he is about to be killed off. Unamuno turns the novel into a debate on free will and the reality of fictional beings. It is a precursor of metafiction and a key text of the Generation of 98.", aka: ["Niebla"] },
  { title: "Coercion, Capital, and European States, AD 990–1992", author: "Charles Tilly", why: "Published in 1990, this historical sociology explains the rise of the European state as a product of war-making and the extraction of resources to pay for it, comparing coercion-intensive, capital-intensive and mixed paths. Tilly's formula that war made the state and the state made war became a reference point for comparative politics and macro-sociology.", aka: ["Coercion Capital and European States"] },
  { title: "Order Out of Chaos", author: "Ilya Prigogine and Isabelle Stengers", why: "Published in French in 1979 and in English in 1984, this book presents Prigogine's Nobel-winning work on dissipative structures: far from equilibrium, systems can self-organize, and irreversible time becomes a constructive force. It is a founding text of complexity science. Its larger philosophical claims are more contested than its chemistry.", aka: ["La Nouvelle Alliance"] },
  { title: "Symmetry", author: "Hermann Weyl", why: "Published in 1952 and based on lectures given in 1951, this short book by a leading mathematician and physicist traces symmetry from art and ornament to group theory and physics. It is among the clearest non-technical accounts of why group theory runs through modern science." },
  { title: "Science and Civilisation in China", author: "Joseph Needham", why: "A multi-volume work begun in 1954 and continued by collaborators after Needham's death in 1995, it surveys Chinese science and technology from mathematics to metallurgy. It frames the Needham Question: why modern science arose in Europe rather than China. Individual volumes are monographs, and the sweeping answers remain debated." },
  { title: "The Taming of Chance", author: "Ian Hacking", why: "Published in 1990, this history shows how nineteenth-century states counted people, turning statistical regularities into laws of society and displacing determinism with probability. It is a core text on how statistics shaped the modern idea of normality and social science itself." },
  { title: "Custom and Conflict in Africa", author: "Max Gluckman", why: "Published in 1955, this short book argues that conflict in tribal societies, from feuds to rituals of rebellion, often serves to renew social cohesion. It is a compact statement of the Manchester school of anthropology. Later work challenged its functionalist premise." },
  { title: "The Strategy of the Genes", author: "C. H. Waddington", why: "Published in 1957, this book introduces the epigenetic landscape and canalization as ways to think about how genotypes become phenotypes during development. It is a founding text for developmental and systems biology, and its metaphors still shape the field." },
  { title: "The Art of the Soluble", author: "Peter Medawar", why: "Published in 1967, this essay collection by a Nobel-winning immunologist argues that science is the art of the soluble, picking problems that can be solved. It includes a sharp critique of the inductive picture of method and of Teilhard de Chardin. It is a model of scientific prose." },
  { title: "The City in History", author: "Lewis Mumford", why: "Published in 1961, this wide-ranging history follows the city from its ritual origins to the modern metropolis and pairs historical scholarship with a moral critique of urban form. It won the 1962 National Book Award. Specialists dispute many of its generalizations, but it remains a defining text of urban thought." },
  { title: "The Technological Society", author: "Jacques Ellul", why: "Published in French in 1954, this book argues that technique, the pursuit of efficiency in every domain, has become autonomous and shapes society more than any political choice. It is pessimistic and one-sided by design, and a durable counterweight to technological optimism.", aka: ["La Technique"] },
  { title: "Pure Theory of Law", author: "Hans Kelsen", why: "The 1934 first edition and the expanded 1960 second edition set out legal positivism in its strictest form: law is a hierarchy of norms resting on a basic norm, separate from morality and sociology. It is the central text of the Vienna school of jurisprudence.", aka: ["Reine Rechtslehre"] },
  { title: "Introduction to the Reading of Hegel", author: "Alexandre Kojève", why: "Assembled from lectures given in Paris in the 1930s and published in 1947, this reading puts the master-slave dialectic at the center of Hegel's Phenomenology. Its readers included Sartre, Lacan, Bataille and Merleau-Ponty, so it shaped French thought for decades. It is an idiosyncratic reading rather than a neutral guide to Hegel.", aka: ["Introduction a la lecture de Hegel"] },
  { title: "Taking Rights Seriously", author: "Ronald Dworkin", why: "Published in 1977, this collection challenges legal positivism, arguing that rights work as trumps against collective goals and that judges apply principles as well as rules. It set the terms for the Hart-Dworkin debate in jurisprudence." },
  { title: "The Tree of Knowledge", author: "Pío Baroja", why: "Published in 1911, this Spanish novel follows a medical student, Andrés Hurtado, through disillusion with university, hospital and society. Baroja's bleak, plain-spoken realism made it a key text of the Generation of 98 and an influence on Hemingway.", aka: ["El árbol de la ciencia", "El arbol de la ciencia"] },
  { title: "The Obscene Bird of Night", author: "José Donoso", why: "Published in 1970, this Chilean novel is a nightmarish, shifting narrative set in a decaying aristocratic estate and a convent for old women. It is the grotesque masterpiece of the Latin American Boom, with an unstable narrator and shifting identities.", aka: ["El obsceno pájaro de la noche"] },
  { title: "The Strudlhof Steps", author: "Heimito von Doderer", why: "Published in 1951, this Viennese novel moves through the city's society between 1910 and 1925 around the Strudlhof staircase. It is a monumental, slow-burning work of Austrian modernism and the centre of Doderer's Vienna cycle.", aka: ["Die Strudlhofstiege"] },
  { title: "The Opposing Shore", author: "Julien Gracq", why: "Published in 1951, this French novel follows an officer posted to a frontier fortress facing a mysterious enemy across a sea, and has been compared with Buzzati's The Tartar Steppe. It is Gracq's best known work. He famously refused the Goncourt Prize it was awarded.", aka: ["Le Rivage des Syrtes"] },
  { title: "Paradiso", author: "José Lezama Lima", why: "Published in 1966, this baroque Cuban novel follows the childhood and education of José Cemí in a dense, erudite style. Vargas Llosa and Cortázar admired it. It is difficult by design and counts as a landmark of neo-baroque Latin American writing." },
  { title: "Tropisms", author: "Nathalie Sarraute", why: "First published in 1939 and expanded in 1957, these short prose pieces record the barely perceptible movements of feeling beneath ordinary talk. It founded the French nouveau roman, and Sarraute's essay The Age of Suspicion theorizes it.", aka: ["Tropismes"] },
  { title: "Kiss of the Spider Woman", author: "Manuel Puig", why: "Published in 1976, this Argentine novel is told almost entirely in dialogue between two prisoners, a gay window dresser retelling old films and a Marxist revolutionary. Puig borrows from pop culture and cinema to show how fantasy and politics intertwine. It became a landmark of Latin American postmodern fiction.", aka: ["El beso de la mujer araña"] },
  { title: "The Struggle for Recognition", author: "Axel Honneth", why: "Published in 1992, this book reconstructs Hegel's early Jena writings and Mead's social psychology into a theory in which identity depends on being recognized in love, rights and social esteem. It is the main text of the third generation of the Frankfurt School and reframes social conflict as a struggle over recognition. It is recent and the framework is still contested, so it ranks below the older sociological classics." },
  { title: "Getting a Job", author: "Mark Granovetter", why: "Granovetter's 1974 study of professional workers around Boston showed that people more often find jobs through acquaintances than through close friends. The argument was later named 'the strength of weak ties'. It founded modern economic sociology and network analysis, and it still anchors research on information flow in networks." },
  { title: "Lectures on Jurisprudence", author: "Adam Smith", why: "Student notes from Smith's Glasgow lectures of 1762-64 survive and were first published in 1978. They contain his four-stage theory of society (hunting, pasturage, farming, commerce) and an early version of the arguments of The Wealth of Nations. They are lecture notes, not a polished book, so they suit readers who already know Smith's two major works." },
  { title: "Genesis and Development of a Scientific Fact", author: "Ludwik Fleck", why: "Published in 1935 in German, this study of the Wassermann test for syphilis introduced the 'thought collective' and 'thought style' as units for explaining how scientific facts form. Thomas Kuhn said it anticipated his own ideas. It was largely ignored until the 1960s and 1970s, and it is a short, concrete case study of how a field settles on a fact." },
  { title: "The Aim and Structure of Physical Theory", author: "Pierre Duhem", why: "Published in 1906, Duhem argued that a physical hypothesis cannot be tested in isolation, because every experiment tests a bundle of assumptions together. The point is now called the Duhem-Quine thesis. The book is central to the philosophy of science, and its instrumentalist view of theory remains debated." },
  { title: "On the Mode of Existence of Technical Objects", author: "Gilbert Simondon", why: "Simondon's 1958 thesis treats machines as objects that evolve through 'concretization', with parts becoming multi-functional and integrated. It influenced Deleuze, Stiegler and later philosophy of technology. The prose is dense, and the book is more cited than read." },
  { title: "Adaptation and Natural Selection", author: "George C. Williams", why: "Published in 1966, this book argues that natural selection acts on genes and individuals, not on groups or species, and that 'adaptation' is an onerous concept to be invoked only with evidence. It set the terms for the gene's-eye view that Dawkins later popularized. It is a rigorous argument against sloppy group-selection claims." },
  { title: "How to Solve It", author: "George Pólya", why: "Pólya's 1945 guide sets out heuristics for mathematical problem solving: understand the problem, devise a plan, carry it out, look back. It has stayed in print for eighty years and shaped how mathematics is taught. Its method carries over to debugging and to experiment design." },
  { title: "Intention", author: "G. E. M. Anscombe", why: "Anscombe's 1957 monograph asks what makes an action intentional and answers with the question 'Why?' and its range of acceptable answers. It revived the philosophy of action and, through the idea of 'practical knowledge', virtue ethics. It is short, difficult and very influential among philosophers." },
  { title: "The Roman Revolution", author: "Ronald Syme", why: "Published in 1939 on the eve of war, Syme's prosopographical study describes Augustus's rise as a seizure of power by a faction, with the republic's families replaced by his supporters. It changed how historians treat the end of the republic. Critics find it too cynical about Augustan ideology, but it remains the standard starting point." },
  { title: "Anatomy of Criticism", author: "Northrop Frye", why: "Published in 1957, Frye's book proposes a systematic account of literature through modes, symbols, myths and genres, and it treats criticism as a discipline with its own structure. It dominated English-language literary theory for a generation. Its taxonomic ambition has dated, but it gave readers a vocabulary for genre." },
  { title: "An American Dilemma", author: "Gunnar Myrdal", why: "Commissioned by the Carnegie Corporation and published in 1944, this study of race relations in the United States has more than 1,000 pages and rests on research by a large team. Its argument is that segregation conflicts with the American creed, which Myrdal expected to push the country toward change. It was cited in Brown v. Board of Education, and later scholars criticized its optimism and its view of Black culture as a pathological product of white oppression." },
  { title: "Genetics and the Origin of Species", author: "Theodosius Dobzhansky", why: "Published in 1937, this book joined Mendelian genetics to field studies of natural populations and made the modern synthesis possible. Dobzhansky's work on Drosophila populations supplied the data that Fisher, Haldane and Wright had treated in theory. It is dated in detail but fundamental to the history of evolutionary biology." },
  { title: "Death and the Dervish", author: "Meša Selimović", why: "Published in 1966, this Bosnian novel follows a dervish in 18th-century Sarajevo whose brother is imprisoned unjustly, and it traces his slide from faith into complicity. It is widely counted among the best Yugoslav novels and is read as a study of power and conscience." },
  { title: "The Time Regulation Institute", author: "Ahmet Hamdi Tanpınar", why: "Serialized in the 1950s and published in book form in 1962, this satire follows a bureaucracy created to set every clock in Turkey to the same time. It treats Turkish modernization as farce. It is often read next to Kafka and Gogol, and it is the main Turkish novel of its period for English readers." },
  { title: "Petersburg", author: "Andrei Bely", why: "Published in 1913 and revised in 1922, this novel plays out over a few days in 1905 around a bomb hidden in a sardine tin. Nabokov ranked it among the four greatest works of 20th-century prose. Its style is dense and experimental, so it asks for patience." },
  { title: "The Ice Palace", author: "Tarjei Vesaas", why: "Published in 1963, this Norwegian novel follows two eleven-year-old girls, one of whom vanishes into a frozen waterfall. It is brief and spare, and it is considered one of the best Scandinavian novels of the twentieth century. It is a good entry point into Nynorsk writing." },
  { title: "Envy", author: "Yuri Olesha", why: "Published in 1927, this Soviet novel sets a sausage-factory director against a resentful dreamer who rejects the new order. It is one of the sharpest literary treatments of what the revolution cost individual feeling. Olesha was later silenced under Stalin." },
  { title: "The Wild Geese", author: "Mori Ōgai", why: "Serialized from 1911 to 1913, this Meiji-period novel tells of a moneylender's kept woman who sees a medical student pass by her window and cannot speak to him. It is a quiet story of missed connection by an author who was also an army surgeon and a translator of Goethe. It is a classic of modern Japanese literature." },
  { title: "A Tomb for Boris Davidovich", author: "Danilo Kiš", why: "Published in 1976, this cycle of seven linked stories draws on real Stalinist show trials and invented lives to show how a revolution consumes its own. Kiš was accused of plagiarism over it and answered with an essay on literary method. It is a central work of Yugoslav and Central European fiction." },
];

// ── Lookup ─────────────────────────────────────────────────────────────────
// Same matching rules as must-read.ts: normalized title (accent-stripped,
// lowercased, whitespace-collapsed) with alternates; author surname checked
// when both sides know an author.

const byTitle = new Map<string, ClassicEntry>();
for (const entry of CLASSIC) {
  byTitle.set(normalizeForSearch(entry.title), entry);
  for (const alt of entry.aka ?? []) byTitle.set(normalizeForSearch(alt), entry);
}

const surname = (author: string): string => {
  const parts = normalizeForSearch(author).split(" ");
  return parts[parts.length - 1] ?? "";
};

/**
 * Returns the classic entry for a book, or null — including when the book
 * is already a Must Read (the two stamps are mutually exclusive; Must Read
 * wins).
 */
export function getClassic(title: string, author?: string | null): ClassicEntry | null {
  if (isMustRead(title, author)) return null;
  const entry = byTitle.get(normalizeForSearch(title));
  if (!entry) return null;
  if (author && author.trim() && author !== "Unknown") {
    if (!normalizeForSearch(author).includes(surname(entry.author))) return null;
  }
  return entry;
}

export function isClassic(title: string, author?: string | null): boolean {
  return getClassic(title, author) !== null;
}
