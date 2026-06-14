import { useState, useEffect } from 'react';
import { 
  Users, 
  DollarSign, 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  TrendingUp, 
  UserPlus, 
  X, 
  CheckCircle, 
  AlertTriangle 
} from 'lucide-react';
import { jogadorService, pagamentoService } from './services/api';
import type { Jogador, Pagamento } from './services/api';

interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error';
}

const MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'jogadores' | 'pagamentos'>('dashboard');
  const [jogadores, setJogadores] = useState<Jogador[]>([]);
  const [pagamentos, setPagamentos] = useState<Pagamento[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Modals state
  const [playerModalOpen, setPlayerModalOpen] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<Jogador | null>(null);
  
  // Forms state
  const [playerForm, setPlayerForm] = useState({
    nome: '',
    email: '',
    datanasc: '',
    mensalista: true
  });

  const [paymentForm, setPaymentForm] = useState({
    codJogador: '',
    ano: new Date().getFullYear(),
    mes: new Date().getMonth() + 1,
    valor: '50.00'
  });

  // Load initial data
  const loadData = async () => {
    try {
      setLoading(true);
      const [playersData, paymentsData] = await Promise.all([
        jogadorService.listar(),
        pagamentoService.listarTodos()
      ]);
      setJogadores(playersData);
      setPagamentos(paymentsData);
    } catch (error) {
      showToast('Erro ao carregar dados da API. Verifique se o servidor backend está rodando.', 'error');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  // Player CRUD
  const handleOpenPlayerModal = (player: Jogador | null = null) => {
    if (player) {
      setEditingPlayer(player);
      setPlayerForm({
        nome: player.nome,
        email: player.email,
        datanasc: player.datanasc,
        mensalista: player.mensalista !== false // defaults to true
      });
    } else {
      setEditingPlayer(null);
      setPlayerForm({
        nome: '',
        email: '',
        datanasc: '',
        mensalista: true
      });
    }
    setPlayerModalOpen(true);
  };

  const handlePlayerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!playerForm.nome || !playerForm.email || !playerForm.datanasc) {
      showToast('Por favor, preencha todos os campos.', 'error');
      return;
    }

    try {
      if (editingPlayer && editingPlayer.codJogador) {
        const updated = await jogadorService.atualizar(editingPlayer.codJogador, playerForm);
        setJogadores(prev => prev.map(j => j.codJogador === editingPlayer.codJogador ? updated : j));
        showToast('Jogador atualizado com sucesso!');
      } else {
        const created = await jogadorService.criar(playerForm);
        setJogadores(prev => [...prev, created]);
        showToast('Jogador cadastrado com sucesso!');
      }
      setPlayerModalOpen(false);
      // Reload payments list in case names updated
      const paymentsData = await pagamentoService.listarTodos();
      setPagamentos(paymentsData);
    } catch (error) {
      showToast('Erro ao salvar jogador.', 'error');
      console.error(error);
    }
  };

  const handleDeletePlayer = async (id: number) => {
    if (window.confirm('Tem certeza de que deseja excluir este jogador? Todos os pagamentos dele também serão removidos.')) {
      try {
        await jogadorService.deletar(id);
        setJogadores(prev => prev.filter(j => j.codJogador !== id));
        // Refresh payments
        const paymentsData = await pagamentoService.listarTodos();
        setPagamentos(paymentsData);
        showToast('Jogador removido com sucesso!');
      } catch (error) {
        showToast('Erro ao deletar jogador.', 'error');
        console.error(error);
      }
    }
  };

  // Payment CRUD
  const handleOpenPaymentModal = (codJogador: string = '') => {
    // If a player code was supplied, find default value if they are a non-mensalista
    let defaultValue = '50.00';
    if (codJogador) {
      const selectedJ = jogadores.find(j => j.codJogador === parseInt(codJogador));
      if (selectedJ && !selectedJ.mensalista) {
        defaultValue = '20.00'; // Default guest rate (avulso)
      }
    }

    setPaymentForm({
      codJogador: codJogador,
      ano: new Date().getFullYear(),
      mes: new Date().getMonth() + 1,
      valor: defaultValue
    });
    setPaymentModalOpen(true);
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { codJogador, ano, mes, valor } = paymentForm;
    if (!codJogador || !ano || !mes || !valor) {
      showToast('Por favor, preencha todos os campos.', 'error');
      return;
    }

    try {
      await pagamentoService.criar(parseInt(codJogador), {
        ano: Number(ano),
        mes: Number(mes),
        valor: parseFloat(valor)
      });
      const paymentsData = await pagamentoService.listarTodos();
      setPagamentos(paymentsData);
      showToast('Pagamento registrado com sucesso!');
      setPaymentModalOpen(false);
    } catch (error) {
      showToast('Erro ao registrar pagamento.', 'error');
      console.error(error);
    }
  };

  const handleDeletePayment = async (id: number) => {
    if (window.confirm('Tem certeza de que deseja excluir este registro de pagamento?')) {
      try {
        await pagamentoService.deletar(id);
        setPagamentos(prev => prev.filter(p => p.codPagamento !== id));
        showToast('Pagamento excluído com sucesso!');
      } catch (error) {
        showToast('Erro ao deletar pagamento.', 'error');
        console.error(error);
      }
    }
  };

  // Filter players by search term
  const filteredJogadores = jogadores.filter(j => 
    j.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    j.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Stats Calculations
  const totalJogadores = jogadores.length;
  const totalMensalistas = jogadores.filter(j => j.mensalista).length;
  const totalAvulsos = totalJogadores - totalMensalistas;
  const totalArrecadado = pagamentos.reduce((acc, curr) => acc + curr.valor, 0);

  // Format currency
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  // Format date
  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
  };

  // Helper to fetch player name safely from the cache (jogadores array) if needed,
  // or fall back to the serialised player name returned in payment
  const getPlayerName = (payment: Pagamento) => {
    if (payment.jogador && payment.jogador.nome) {
      return payment.jogador.nome;
    }
    // Fallback search in our loaded jogadores array
    // (Note: in the database, p.jogador field might have been populated by the server after our fix,
    // but this serves as a robust fallback)
    const match = jogadores.find(j => j.codJogador === (payment.jogador as any)?.codJogador);
    return match ? match.nome : 'Jogador Removido';
  };

  return (
    <>
      {/* Header */}
      <header className="app-header">
        <div className="logo-section">
          <div className="logo-icon">
            <TrendingUp size={20} strokeWidth={2.5} />
          </div>
          <div className="logo-text">
            <h1>Arena FC</h1>
            <p>Controle de Elenco & Mensalidades</p>
          </div>
        </div>

        <nav className="nav-tabs">
          <button 
            className={`tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            Dashboard
          </button>
          <button 
            className={`tab-btn ${activeTab === 'jogadores' ? 'active' : ''}`}
            onClick={() => setActiveTab('jogadores')}
          >
            <Users size={14} />
            Jogadores
          </button>
          <button 
            className={`tab-btn ${activeTab === 'pagamentos' ? 'active' : ''}`}
            onClick={() => setActiveTab('pagamentos')}
          >
            <DollarSign size={14} />
            Pagamentos
          </button>
        </nav>
      </header>

      {/* Main Content */}
      <main className="main-content">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem 0' }}>
            <div className="logo-icon" style={{ margin: '0 auto 1rem', animation: 'spin 2s infinite linear' }}>
              <TrendingUp size={20} />
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Carregando dados da Arena...</p>
          </div>
        ) : (
          <>
            {/* Quick Stats Grid */}
            <section className="dashboard-grid">
              <div className="stats-card">
                <div className="stats-icon primary">
                  <Users size={22} />
                </div>
                <div className="stats-info">
                  <span className="stats-label">Mensalistas / Avulsos</span>
                  <span className="stats-value">{totalMensalistas} <span style={{ fontWeight: 400, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>/ {totalAvulsos}</span></span>
                </div>
              </div>

              <div className="stats-card">
                <div className="stats-icon accent">
                  <DollarSign size={22} />
                </div>
                <div className="stats-info">
                  <span className="stats-label">Total Arrecadado</span>
                  <span className="stats-value">{formatCurrency(totalArrecadado)}</span>
                </div>
              </div>
            </section>

            {/* TAB: DASHBOARD */}
            {activeTab === 'dashboard' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div className="card">
                  <div className="card-header">
                    <h2 className="card-title">Resumo Geral</h2>
                    <div className="filters-container">
                      <button className="btn btn-primary" onClick={() => handleOpenPlayerModal()}>
                        <UserPlus size={14} /> Novo Jogador
                      </button>
                      <button className="btn btn-secondary" onClick={() => handleOpenPaymentModal()}>
                        <Plus size={14} /> Registrar Pagamento
                      </button>
                    </div>
                  </div>
                  <div className="card-body">
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
                      <div>
                        <h3 style={{ margin: '0 0 0.75rem', fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>Últimos Pagamentos</h3>
                        {pagamentos.length === 0 ? (
                          <div className="empty-state">
                            <h4 className="empty-title">Sem pagamentos</h4>
                            <p className="empty-description">Nenhum pagamento registrado no momento.</p>
                          </div>
                        ) : (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {pagamentos.slice(-4).reverse().map((p) => (
                              <div key={p.codPagamento} style={{ 
                                display: 'flex', 
                                justifyContent: 'space-between', 
                                alignItems: 'center',
                                padding: '0.6rem 0.8rem',
                                backgroundColor: 'var(--bg-tertiary)',
                                borderRadius: 'var(--radius-md)',
                                border: '1px solid var(--border-color)'
                              }}>
                                <div>
                                  <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{getPlayerName(p)}</div>
                                  <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
                                    Ref: {MONTHS[p.mes - 1]} / {p.ano}
                                  </div>
                                </div>
                                <span className="badge badge-success">{formatCurrency(p.valor)}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div>
                        <h3 style={{ margin: '0 0 0.75rem', fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>Últimos Jogadores</h3>
                        {jogadores.length === 0 ? (
                          <div className="empty-state">
                            <h4 className="empty-title">Sem jogadores</h4>
                            <p className="empty-description">Nenhum jogador cadastrado no momento.</p>
                          </div>
                        ) : (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {jogadores.slice(-4).reverse().map((j) => (
                              <div key={j.codJogador} style={{ 
                                display: 'flex', 
                                justifyContent: 'space-between', 
                                alignItems: 'center',
                                padding: '0.6rem 0.8rem',
                                backgroundColor: 'var(--bg-tertiary)',
                                borderRadius: 'var(--radius-md)',
                                border: '1px solid var(--border-color)'
                              }}>
                                <div>
                                  <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{j.nome}</div>
                                  <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{j.email}</div>
                                </div>
                                <span className={`badge ${j.mensalista ? 'badge-success' : 'badge-info'}`}>
                                  {j.mensalista ? 'Mensalista' : 'Avulso'}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: JOGADORES */}
            {activeTab === 'jogadores' && (
              <div className="card">
                <div className="card-header">
                  <h2 className="card-title">Elenco</h2>
                  <button className="btn btn-primary" onClick={() => handleOpenPlayerModal()}>
                    <UserPlus size={14} /> Adicionar Jogador
                  </button>
                </div>
                <div className="card-body">
                  <div className="controls-row">
                    <div className="search-container">
                      <Search size={14} className="search-icon" />
                      <input 
                        type="text" 
                        placeholder="Buscar por nome ou email..."
                        className="form-input search-input"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                    </div>
                  </div>

                  {filteredJogadores.length === 0 ? (
                    <div className="empty-state">
                      <h4 className="empty-title">Nenhum jogador encontrado</h4>
                      <p className="empty-description">Crie um novo jogador ou mude a pesquisa.</p>
                    </div>
                  ) : (
                    <div className="table-responsive">
                      <table className="app-table">
                        <thead>
                          <tr>
                            <th>Código</th>
                            <th>Nome</th>
                            <th>Email</th>
                            <th>Tipo</th>
                            <th>Nascimento</th>
                            <th className="text-center">Ações</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredJogadores.map((j) => (
                            <tr key={j.codJogador}>
                              <td>#{j.codJogador}</td>
                              <td><strong>{j.nome}</strong></td>
                              <td>{j.email}</td>
                              <td>
                                <span className={`badge ${j.mensalista ? 'badge-success' : 'badge-info'}`}>
                                  {j.mensalista ? 'Mensalista' : 'Avulso'}
                                </span>
                              </td>
                              <td>{formatDate(j.datanasc)}</td>
                              <td className="actions-cell">
                                <button 
                                  className="btn btn-secondary btn-icon"
                                  onClick={() => handleOpenPaymentModal(j.codJogador?.toString())}
                                  title="Lançar pagamento"
                                >
                                  <Plus size={14} />
                                </button>
                                <button 
                                  className="btn btn-secondary btn-icon"
                                  onClick={() => handleOpenPlayerModal(j)}
                                  title="Editar"
                                >
                                  <Edit2 size={14} />
                                </button>
                                <button 
                                  className="btn btn-danger btn-icon"
                                  onClick={() => handleDeletePlayer(j.codJogador!)}
                                  title="Deletar"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB: PAGAMENTOS */}
            {activeTab === 'pagamentos' && (
              <div className="card">
                <div className="card-header">
                  <h2 className="card-title">Registros de Pagamento</h2>
                  <button className="btn btn-primary" onClick={() => handleOpenPaymentModal()}>
                    <Plus size={14} /> Registrar Pagamento
                  </button>
                </div>
                <div className="card-body">
                  {pagamentos.length === 0 ? (
                    <div className="empty-state">
                      <h4 className="empty-title">Nenhum pagamento registrado</h4>
                      <p className="empty-description">Lance um pagamento para começar o controle.</p>
                    </div>
                  ) : (
                    <div className="table-responsive">
                      <table className="app-table">
                        <thead>
                          <tr>
                            <th>Código</th>
                            <th>Jogador</th>
                            <th>Tipo</th>
                            <th>Mês / Ano</th>
                            <th>Valor</th>
                            <th className="text-center">Ações</th>
                          </tr>
                        </thead>
                        <tbody>
                          {pagamentos.map((p) => {
                            const isMensalista = p.jogador?.mensalista ?? 
                              (jogadores.find(j => j.codJogador === (p.jogador as any)?.codJogador)?.mensalista !== false);

                            return (
                              <tr key={p.codPagamento}>
                                <td>#{p.codPagamento}</td>
                                <td><strong>{getPlayerName(p)}</strong></td>
                                <td>
                                  <span className={`badge ${isMensalista ? 'badge-success' : 'badge-info'}`}>
                                    {isMensalista ? 'Mensalista' : 'Avulso'}
                                  </span>
                                </td>
                                <td>{MONTHS[p.mes - 1]} / {p.ano}</td>
                                <td><span className="badge badge-success">{formatCurrency(p.valor)}</span></td>
                                <td className="actions-cell">
                                  <button 
                                    className="btn btn-danger btn-icon"
                                    onClick={() => handleDeletePayment(p.codPagamento!)}
                                    title="Excluir pagamento"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* Modal: Player Form */}
      {playerModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">{editingPlayer ? 'Editar Jogador' : 'Novo Jogador'}</h3>
              <button className="modal-close" onClick={() => setPlayerModalOpen(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handlePlayerSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Nome Completo</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="Ex: Carlos Silva"
                    value={playerForm.nome}
                    onChange={(e) => setPlayerForm(prev => ({ ...prev, nome: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input 
                    type="email" 
                    className="form-input" 
                    placeholder="Ex: carlos@email.com"
                    value={playerForm.email}
                    onChange={(e) => setPlayerForm(prev => ({ ...prev, email: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Data de Nascimento</label>
                  <input 
                    type="date" 
                    className="form-input" 
                    value={playerForm.datanasc}
                    onChange={(e) => setPlayerForm(prev => ({ ...prev, datanasc: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-checkbox-label">
                    <input 
                      type="checkbox"
                      checked={playerForm.mensalista}
                      onChange={(e) => setPlayerForm(prev => ({ ...prev, mensalista: e.target.checked }))}
                    />
                    Jogador é mensalista da arena
                  </label>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setPlayerModalOpen(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingPlayer ? 'Salvar Alterações' : 'Cadastrar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Payment Form */}
      {paymentModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">Registrar Pagamento</h3>
              <button className="modal-close" onClick={() => setPaymentModalOpen(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handlePaymentSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Jogador</label>
                  <select 
                    className="form-select"
                    value={paymentForm.codJogador}
                    onChange={(e) => {
                      const selectedVal = e.target.value;
                      const selectedJ = jogadores.find(j => j.codJogador === parseInt(selectedVal));
                      let autoValue = '50.00';
                      if (selectedJ && !selectedJ.mensalista) {
                        autoValue = '20.00'; // Default guest rate (avulso)
                      }
                      setPaymentForm(prev => ({ ...prev, codJogador: selectedVal, valor: autoValue }));
                    }}
                    required
                  >
                    <option value="">Selecione um jogador...</option>
                    {jogadores.map(j => (
                      <option key={j.codJogador} value={j.codJogador}>
                        {j.nome} ({j.mensalista ? 'Mensalista' : 'Avulso'})
                      </option>
                    ))}
                  </select>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label className="form-label">Ano</label>
                    <input 
                      type="number" 
                      className="form-input" 
                      placeholder="Ex: 2026"
                      value={paymentForm.ano}
                      onChange={(e) => setPaymentForm(prev => ({ ...prev, ano: parseInt(e.target.value) || new Date().getFullYear() }))}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Mês</label>
                    <select 
                      className="form-select"
                      value={paymentForm.mes}
                      onChange={(e) => setPaymentForm(prev => ({ ...prev, mes: parseInt(e.target.value) || 1 }))}
                      required
                    >
                      {MONTHS.map((name, index) => (
                        <option key={index + 1} value={index + 1}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Valor (R$)</label>
                  <input 
                    type="number" 
                    step="0.01"
                    className="form-input" 
                    placeholder="Ex: 50.00"
                    value={paymentForm.valor}
                    onChange={(e) => setPaymentForm(prev => ({ ...prev, valor: e.target.value }))}
                    required
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setPaymentModalOpen(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  Registrar Pagamento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast Notifications */}
      <div className="toast-container">
        {toasts.map(toast => (
          <div key={toast.id} className={`toast ${toast.type === 'error' ? 'toast-error' : ''}`}>
            {toast.type === 'error' ? (
              <AlertTriangle size={16} style={{ color: 'var(--danger)' }} />
            ) : (
              <CheckCircle size={16} style={{ color: 'var(--primary)' }} />
            )}
            <span className="toast-message">{toast.message}</span>
          </div>
        ))}
      </div>

      {/* Footer */}
      <footer className="app-footer">
        <p>&copy; {new Date().getFullYear()} Arena FC. Trabalho Prático — Desenvolvimento Web.</p>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.75rem' }}>Membros da Equipe:</p>
        <ul className="team-list">
          <li className="team-member">Mateus</li>
          <li className="team-member">Integrante 2</li>
          <li className="team-member">Integrante 3</li>
        </ul>
      </footer>
    </>
  );
}
