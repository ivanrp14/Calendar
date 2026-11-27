CREATE TABLE IF NOT EXISTS progress (
  email TEXT NOT NULL,
  calendar_year INTEGER NOT NULL,
  day INTEGER NOT NULL CHECK (day BETWEEN 1 AND 24),
  completion INTEGER NOT NULL DEFAULT 0 CHECK (completion BETWEEN 0 AND 2),
  hinted INTEGER NOT NULL DEFAULT 0 CHECK (hinted IN (0, 1)),
  PRIMARY KEY (email, calendar_year, day)
);
