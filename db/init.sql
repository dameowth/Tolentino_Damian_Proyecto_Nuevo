-- Esquema equivalente a los recursos de MockAPI (users y cards).
-- Se ejecuta automáticamente al crear el contenedor por primera vez.

CREATE TABLE IF NOT EXISTS users (
  id       SERIAL PRIMARY KEY,
  name     VARCHAR(40)  NOT NULL,
  username VARCHAR(30)  NOT NULL UNIQUE,
  about    VARCHAR(150) NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS cards (
  id         SERIAL PRIMARY KEY,
  name       VARCHAR(30) NOT NULL,
  link       TEXT        NOT NULL,
  likes      INTEGER     NOT NULL DEFAULT 0 CHECK (likes >= 0),
  liked      BOOLEAN     NOT NULL DEFAULT FALSE,
  disliked   BOOLEAN     NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Mi perfil
INSERT INTO users (id, name, username, about)
VALUES (1, 'Damiau', 'dameowth', 'Bio')
ON CONFLICT (id) DO NOTHING;

-- Ajusta el contador para que el siguiente usuario no choque con el id 1
SELECT setval(pg_get_serial_sequence('users', 'id'), (SELECT MAX(id) FROM users));
