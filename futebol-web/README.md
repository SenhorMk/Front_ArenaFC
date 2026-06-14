# Arena FC — Sistema de Controle de Mensalidades

Este é o frontend da aplicação desenvolvido em **ReactJS** com **TypeScript** e **Vite**, projetado para gerenciar o cadastro de jogadores e o lançamento de mensalidades de forma integrada com a API REST Spring Boot (`futebol-api`).

---

## 🚀 Como Executar a Aplicação Completa

### 1. Iniciar o Backend (futebol-api)
Certifique-se de que possui o **Java 17+** e o **Maven** instalados.
1. Abra um terminal na pasta `futebol-api`.
2. Execute o comando:
   ```bash
   mvn spring-boot:run
   ```
3. A API estará disponível no endereço: `http://localhost:8080`.

### 2. Iniciar o Frontend (futebol-web)
Certifique-se de ter o **Node.js** instalado (versão 18+ recomendada).
1. Abra um terminal na pasta `futebol-web`.
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```
4. O frontend estará disponível em: `http://localhost:5173`.

---

## 🎨 Funcionalidades do Frontend

- **Dashboard Principal**:
  - Cards informativos com estatísticas em tempo real (Total de Mensalistas, Total Arrecadado, Valor Médio por jogador).
  - Listas rápidas com os últimos pagamentos registrados e os últimos jogadores cadastrados.
- **Gestão de Jogadores**:
  - Cadastro completo com Nome, E-mail e Data de Nascimento.
  - Filtro e pesquisa instantânea por nome ou e-mail.
  - Edição direta de dados do jogador.
  - Remoção de jogador (com confirmação segura).
- **Controle de Mensalidades (Pagamentos)**:
  - Registro de pagamentos selecionando o jogador a partir de uma lista suspensa.
  - Definição do ano, mês de referência e valor pago.
  - Listagem geral de pagamentos com badge colorido do valor.
  - Opção de excluir registros de pagamento incorretos.

---

## 🛠️ Tecnologias Utilizadas

- **ReactJS** (Hooks, State Management, Fetch API)
- **TypeScript** (Tipagem forte para evitar erros em tempo de execução)
- **Vite** (Build tool rápido de última geração)
- **Lucide React** (Ícones modernos e minimalistas)
- **CSS3 Moderno** (Variáveis CSS para suporte a temas claros/escuros automáticos baseados no sistema operacional, layouts responsivos e design estilo glassmorphism)
