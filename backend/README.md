# Semente Azul Backend

Este backend foi criado para integrar com o frontend React do projeto Semente Azul.

## Como rodar

1. Instale as dependências:

   ```sh
   npm install
   ```

2. Rode o servidor em modo desenvolvimento (com hot reload):

   ```sh
   npm run dev
   ```

   Ou rode em modo produção:

   ```sh
   npm start
   ```

O backend ficará disponível em [http://localhost:4000](http://localhost:4000)

## Endpoints principais

- `POST /api/families` — Cadastra uma nova família
- `GET /api/families` — Lista todas as famílias cadastradas
- `GET /api/families/:id` — Busca uma família pelo ID
- `DELETE /api/families/:id` — Remove uma família pelo ID

Os dados são mantidos em memória (não persistem após reiniciar o servidor).

---

Qualquer dúvida, consulte o código em `server.js`.
