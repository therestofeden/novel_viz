-- Round 138 (2026-12-17, weekly canon task). Pairs with classic.ts round 138 per canon-coverage.test.ts. Idempotent.

insert into canon_books (title, author, source) values
  ('The Struggle for Recognition', 'Axel Honneth', 'classic_daily_curation_round138_2026_12_17'),
  ('Getting a Job', 'Mark Granovetter', 'classic_daily_curation_round138_2026_12_17'),
  ('Lectures on Jurisprudence', 'Adam Smith', 'classic_daily_curation_round138_2026_12_17'),
  ('Genesis and Development of a Scientific Fact', 'Ludwik Fleck', 'classic_daily_curation_round138_2026_12_17'),
  ('The Aim and Structure of Physical Theory', 'Pierre Duhem', 'classic_daily_curation_round138_2026_12_17'),
  ('On the Mode of Existence of Technical Objects', 'Gilbert Simondon', 'classic_daily_curation_round138_2026_12_17'),
  ('Adaptation and Natural Selection', 'George C. Williams', 'classic_daily_curation_round138_2026_12_17'),
  ('How to Solve It', 'George Pólya', 'classic_daily_curation_round138_2026_12_17'),
  ('Intention', 'G. E. M. Anscombe', 'classic_daily_curation_round138_2026_12_17'),
  ('The Roman Revolution', 'Ronald Syme', 'classic_daily_curation_round138_2026_12_17'),
  ('Anatomy of Criticism', 'Northrop Frye', 'classic_daily_curation_round138_2026_12_17'),
  ('An American Dilemma', 'Gunnar Myrdal', 'classic_daily_curation_round138_2026_12_17'),
  ('Genetics and the Origin of Species', 'Theodosius Dobzhansky', 'classic_daily_curation_round138_2026_12_17'),
  ('Death and the Dervish', 'Meša Selimović', 'classic_daily_curation_round138_2026_12_17'),
  ('The Time Regulation Institute', 'Ahmet Hamdi Tanpınar', 'classic_daily_curation_round138_2026_12_17'),
  ('Petersburg', 'Andrei Bely', 'classic_daily_curation_round138_2026_12_17'),
  ('The Ice Palace', 'Tarjei Vesaas', 'classic_daily_curation_round138_2026_12_17'),
  ('Envy', 'Yuri Olesha', 'classic_daily_curation_round138_2026_12_17'),
  ('The Wild Geese', 'Mori Ōgai', 'classic_daily_curation_round138_2026_12_17'),
  ('A Tomb for Boris Davidovich', 'Danilo Kiš', 'classic_daily_curation_round138_2026_12_17')
on conflict ((lower(title)), (lower(author))) do nothing;
