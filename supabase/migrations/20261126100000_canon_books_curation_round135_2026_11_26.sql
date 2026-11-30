-- Round 135 (2026-11-26, weekly canon task). Pairs with classic.ts round 135 per canon-coverage.test.ts. Idempotent.

insert into canon_books (title, author, source) values
  ('Word and Object', 'W. V. O. Quine', 'classic_daily_curation_round135_2026_11_26'),
  ('Four Essays on Liberty', 'Isaiah Berlin', 'classic_daily_curation_round135_2026_11_26'),
  ('An Essay on Man', 'Ernst Cassirer', 'classic_daily_curation_round135_2026_11_26'),
  ('The Growth of Biological Thought', 'Ernst Mayr', 'classic_daily_curation_round135_2026_11_26'),
  ('The Cheese and the Worms', 'Carlo Ginzburg', 'classic_daily_curation_round135_2026_11_26'),
  ('Social Systems', 'Niklas Luhmann', 'classic_daily_curation_round135_2026_11_26'),
  ('We Have Never Been Modern', 'Bruno Latour', 'classic_daily_curation_round135_2026_11_26'),
  ('Stone Age Economics', 'Marshall Sahlins', 'classic_daily_curation_round135_2026_11_26'),
  ('Rationalism in Politics', 'Michael Oakeshott', 'classic_daily_curation_round135_2026_11_26'),
  ('The Poetics of Space', 'Gaston Bachelard', 'classic_daily_curation_round135_2026_11_26'),
  ('The Normal and the Pathological', 'Georges Canguilhem', 'classic_daily_curation_round135_2026_11_26'),
  ('Of Grammatology', 'Jacques Derrida', 'classic_daily_curation_round135_2026_11_26'),
  ('The Mismeasure of Man', 'Stephen Jay Gould', 'classic_daily_curation_round135_2026_11_26'),
  ('Red Cavalry', 'Isaac Babel', 'classic_daily_curation_round135_2026_11_26'),
  ('Arturo''s Island', 'Elsa Morante', 'classic_daily_curation_round135_2026_11_26'),
  ('The Moon and the Bonfires', 'Cesare Pavese', 'classic_daily_curation_round135_2026_11_26'),
  ('The Conformist', 'Alberto Moravia', 'classic_daily_curation_round135_2026_11_26'),
  ('Fontamara', 'Ignazio Silone', 'classic_daily_curation_round135_2026_11_26'),
  ('The Day of the Owl', 'Leonardo Sciascia', 'classic_daily_curation_round135_2026_11_26'),
  ('The Garden of the Finzi-Continis', 'Giorgio Bassani', 'classic_daily_curation_round135_2026_11_26')
on conflict ((lower(title)), (lower(author))) do nothing;
