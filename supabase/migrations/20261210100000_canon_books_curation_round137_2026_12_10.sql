-- Round 137 (2026-12-10, weekly canon task). Pairs with classic.ts round 137 per canon-coverage.test.ts. Idempotent.

insert into canon_books (title, author, source) values
  ('Coercion, Capital, and European States, AD 990–1992', 'Charles Tilly', 'classic_daily_curation_round137_2026_12_10'),
  ('Order Out of Chaos', 'Ilya Prigogine and Isabelle Stengers', 'classic_daily_curation_round137_2026_12_10'),
  ('Symmetry', 'Hermann Weyl', 'classic_daily_curation_round137_2026_12_10'),
  ('Science and Civilisation in China', 'Joseph Needham', 'classic_daily_curation_round137_2026_12_10'),
  ('The Taming of Chance', 'Ian Hacking', 'classic_daily_curation_round137_2026_12_10'),
  ('Custom and Conflict in Africa', 'Max Gluckman', 'classic_daily_curation_round137_2026_12_10'),
  ('The Strategy of the Genes', 'C. H. Waddington', 'classic_daily_curation_round137_2026_12_10'),
  ('The Art of the Soluble', 'Peter Medawar', 'classic_daily_curation_round137_2026_12_10'),
  ('The City in History', 'Lewis Mumford', 'classic_daily_curation_round137_2026_12_10'),
  ('The Technological Society', 'Jacques Ellul', 'classic_daily_curation_round137_2026_12_10'),
  ('Pure Theory of Law', 'Hans Kelsen', 'classic_daily_curation_round137_2026_12_10'),
  ('Introduction to the Reading of Hegel', 'Alexandre Kojève', 'classic_daily_curation_round137_2026_12_10'),
  ('Taking Rights Seriously', 'Ronald Dworkin', 'classic_daily_curation_round137_2026_12_10'),
  ('The Tree of Knowledge', 'Pío Baroja', 'classic_daily_curation_round137_2026_12_10'),
  ('The Obscene Bird of Night', 'José Donoso', 'classic_daily_curation_round137_2026_12_10'),
  ('The Strudlhof Steps', 'Heimito von Doderer', 'classic_daily_curation_round137_2026_12_10'),
  ('The Opposing Shore', 'Julien Gracq', 'classic_daily_curation_round137_2026_12_10'),
  ('Paradiso', 'José Lezama Lima', 'classic_daily_curation_round137_2026_12_10'),
  ('Tropisms', 'Nathalie Sarraute', 'classic_daily_curation_round137_2026_12_10'),
  ('Kiss of the Spider Woman', 'Manuel Puig', 'classic_daily_curation_round137_2026_12_10')
on conflict ((lower(title)), (lower(author))) do nothing;
