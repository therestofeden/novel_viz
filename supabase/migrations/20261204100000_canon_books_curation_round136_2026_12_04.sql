-- Round 136 (2026-12-04, weekly canon task). Pairs with classic.ts round 136 per canon-coverage.test.ts. Idempotent.

insert into canon_books (title, author, source) values
  ('Mimesis: The Representation of Reality in Western Literature', 'Erich Auerbach', 'classic_daily_curation_round136_2026_12_04'),
  ('Problems of Dostoevsky''s Poetics', 'Mikhail Bakhtin', 'classic_daily_curation_round136_2026_12_04'),
  ('European Literature and the Latin Middle Ages', 'Ernst Robert Curtius', 'classic_daily_curation_round136_2026_12_04'),
  ('Morphology of the Folktale', 'Vladimir Propp', 'classic_daily_curation_round136_2026_12_04'),
  ('Écrits', 'Jacques Lacan', 'classic_daily_curation_round136_2026_12_04'),
  ('The Concept of the Political', 'Carl Schmitt', 'classic_daily_curation_round136_2026_12_04'),
  ('Chronicles', 'Jean Froissart', 'classic_daily_curation_round136_2026_12_04'),
  ('Time and Narrative', 'Paul Ricoeur', 'classic_daily_curation_round136_2026_12_04'),
  ('Studies in Ethnomethodology', 'Harold Garfinkel', 'classic_daily_curation_round136_2026_12_04'),
  ('The Phenomenology of the Social World', 'Alfred Schutz', 'classic_daily_curation_round136_2026_12_04'),
  ('The Genetical Theory of Natural Selection', 'R. A. Fisher', 'classic_daily_curation_round136_2026_12_04'),
  ('I and Thou', 'Martin Buber', 'classic_daily_curation_round136_2026_12_04'),
  ('Probability Theory: The Logic of Science', 'E. T. Jaynes', 'classic_daily_curation_round136_2026_12_04'),
  ('The Counterfeiters', 'André Gide', 'classic_daily_curation_round136_2026_12_04'),
  ('Against Nature', 'Joris-Karl Huysmans', 'classic_daily_curation_round136_2026_12_04'),
  ('The Lover', 'Marguerite Duras', 'classic_daily_curation_round136_2026_12_04'),
  ('Thérèse Desqueyroux', 'François Mauriac', 'classic_daily_curation_round136_2026_12_04'),
  ('The Kingdom of This World', 'Alejo Carpentier', 'classic_daily_curation_round136_2026_12_04'),
  ('The Horseman on the Roof', 'Jean Giono', 'classic_daily_curation_round136_2026_12_04'),
  ('Mist', 'Miguel de Unamuno', 'classic_daily_curation_round136_2026_12_04')
on conflict ((lower(title)), (lower(author))) do nothing;
