# Curriculo Full Stack

Projeto full stack simples para exibir e editar um curriculo profissional.

## Recursos

- Frontend responsivo em HTML, CSS e JavaScript.
- Backend em Node.js puro, sem dependencias externas.
- API REST para ler e salvar o curriculo.
- Persistencia local em `data/resume.json`.
- Editor visual para alterar dados principais.

## Como rodar

```bash
npm start
```

Depois acesse:

```text
http://localhost:3000
```

## Rotas da API

```http
GET /api/resume
PUT /api/resume
```

O `PUT /api/resume` recebe um JSON com os dados do curriculo. Os campos `name`, `role` e `email` sao obrigatorios.

## Estrutura

```text
curriculo-fullstack/
  data/resume.json
  public/index.html
  public/styles.css
  public/app.js
  server.js
  package.json
```
