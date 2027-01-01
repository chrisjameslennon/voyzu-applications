INSERT INTO "Widgets" (code, name, description, colour, price, status) VALUES
  ('WIDGET_RED', 'Red Widget', 'A general-purpose widget', 'Red', 12.5, 'ACTIVE'),
  ('WIDGET_BLUE', 'Blue Widget', 'A compact widget', 'Blue', 8, 'ACTIVE'),
  ('WIDGET_GREEN', 'Green Widget', NULL, 'Green', 15.75, 'ACTIVE'),
  ('WIDGET_BASIC', 'Basic Widget', NULL, NULL, 5, 'INACTIVE')
ON CONFLICT (code) DO NOTHING;
