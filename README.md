# Benefícios — Fullstack

Aplicação em camadas: banco de dados, regras (EJB), backend Spring Boot e frontend Angular.

## Pré-requisitos

- JDK 17
- Node 18+
- Maven 3.8+
- (Opcional) Banco compatível com schema/seed em `db/` para uso com dados persistentes

## Banco de dados

Para criar tabelas e dados iniciais em um banco externo:

```bash
# Exemplo com cliente do banco (ajuste para seu SGBD)
psql -U user -d dbname -f db/schema.sql
psql -U user -d dbname -f db/seed.sql
```

O backend pode rodar com H2 em memória (padrão), sem executar os scripts acima.

## Backend

```bash
cd backend-module
mvn spring-boot:run
```

API em `http://localhost:8080`. Documentação Swagger: `http://localhost:8080/swagger-ui.html`.

Testes:

```bash
mvn test
```

## Frontend

```bash
cd frontend
npm install
npm start
```

Acesse `http://localhost:4200`. O proxy envia `/api` para `http://localhost:8080`; o backend deve estar rodando.

Build de produção:

```bash
npm run build
```

Testes:

```bash
npm test
```

## API

- `GET /api/v1/beneficios` — lista benefícios
- `GET /api/v1/beneficios/{id}` — busca por ID
- `POST /api/v1/beneficios` — criar
- `PUT /api/v1/beneficios/{id}` — atualizar
- `DELETE /api/v1/beneficios/{id}` — excluir
- `POST /api/v1/beneficios/transfer` — transferência entre benefícios (body: `fromId`, `toId`, `amount`)

## Estrutura

- `db/` — schema e seed
- `ejb-module/` — entidade e serviço EJB (transferência com validação e locking)
- `backend-module/` — API REST, JPA, mesma lógica de negócio
- `frontend/` — Angular (lista, formulário, transferência)
- `docs/` — critérios do desafio
