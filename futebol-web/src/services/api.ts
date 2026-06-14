// URL base da API REST executando no backend
const API_BASE_URL = 'http://localhost:8080';

// Interface que define a estrutura de dados de um Jogador
export interface Jogador {
  codJogador?: number;
  nome: string;
  email: string;
  datanasc: string; // Formato: YYYY-MM-DD
  mensalista: boolean;
}

// Interface que define a estrutura de dados de um Pagamento
export interface Pagamento {
  codPagamento?: number;
  ano: number;
  mes: number;
  valor: number;
  jogador?: Jogador;
}

// Serviço para gerenciar as chamadas de API referentes aos Jogadores
export const jogadorService = {
  // Lista todos os jogadores (opcionalmente filtrados por nome)
  async listar(nome?: string): Promise<Jogador[]> {
    const url = nome ? `${API_BASE_URL}/jogadores?nome=${encodeURIComponent(nome)}` : `${API_BASE_URL}/jogadores`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('Erro ao listar jogadores');
    return response.json();
  },

  // Busca um jogador específico pelo ID
  async buscarPorId(id: number): Promise<Jogador> {
    const response = await fetch(`${API_BASE_URL}/jogadores/${id}`);
    if (!response.ok) throw new Error('Jogador não encontrado');
    return response.json();
  },

  // Cadastra um novo jogador no backend
  async criar(jogador: Jogador): Promise<Jogador> {
    const response = await fetch(`${API_BASE_URL}/jogadores`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(jogador),
    });
    if (!response.ok) throw new Error('Erro ao cadastrar jogador');
    return response.json();
  },

  // Atualiza as informações de um jogador existente
  async atualizar(id: number, jogador: Jogador): Promise<Jogador> {
    const response = await fetch(`${API_BASE_URL}/jogadores/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(jogador),
    });
    if (!response.ok) throw new Error('Erro ao atualizar jogador');
    return response.json();
  },

  // Deleta um jogador do sistema pelo ID
  async deletar(id: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/jogadores/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Erro ao deletar jogador');
  },
};

// Serviço para gerenciar as chamadas de API referentes aos Pagamentos
export const pagamentoService = {
  // Lista todos os pagamentos registrados no sistema
  async listarTodos(): Promise<Pagamento[]> {
    const response = await fetch(`${API_BASE_URL}/pagamentos`);
    if (!response.ok) throw new Error('Erro ao listar pagamentos');
    return response.json();
  },

  // Busca um pagamento específico pelo ID
  async buscarPorId(id: number): Promise<Pagamento> {
    const response = await fetch(`${API_BASE_URL}/pagamentos/${id}`);
    if (!response.ok) throw new Error('Pagamento não encontrado');
    return response.json();
  },

  // Lista todos os pagamentos vinculados a um jogador (opcionalmente filtrando por ano e mês)
  async listarPorJogador(codJogador: number, ano?: number, mes?: number): Promise<Pagamento[]> {
    let url = `${API_BASE_URL}/pagamentos/jogador/${codJogador}`;
    const params = new URLSearchParams();
    if (ano) params.append('ano', ano.toString());
    if (mes) params.append('mes', mes.toString());
    
    const queryString = params.toString();
    if (queryString) {
      url += `?${queryString}`;
    }

    const response = await fetch(url);
    if (!response.ok) throw new Error('Erro ao listar pagamentos do jogador');
    return response.json();
  },

  // Registra um novo pagamento para um determinado jogador
  async criar(codJogador: number, pagamento: Partial<Pagamento>): Promise<Pagamento> {
    const response = await fetch(`${API_BASE_URL}/pagamentos/jogador/${codJogador}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(pagamento),
    });
    if (!response.ok) throw new Error('Erro ao cadastrar pagamento');
    return response.json();
  },

  // Atualiza um registro de pagamento existente
  async atualizar(id: number, pagamento: Partial<Pagamento>): Promise<Pagamento> {
    const response = await fetch(`${API_BASE_URL}/pagamentos/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(pagamento),
    });
    if (!response.ok) throw new Error('Erro ao atualizar pagamento');
    return response.json();
  },

  // Deleta um registro de pagamento pelo ID
  async deletar(id: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/pagamentos/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Erro ao deletar pagamento');
  },
};
