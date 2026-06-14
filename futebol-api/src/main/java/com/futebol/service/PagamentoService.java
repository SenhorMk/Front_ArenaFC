package com.futebol.service;

import com.futebol.model.Jogador;
import com.futebol.model.Pagamento;
import com.futebol.repository.JogadorRepository;
import com.futebol.repository.PagamentoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class PagamentoService {

    @Autowired
    private PagamentoRepository pagamentoRepository;

    @Autowired
    private JogadorRepository jogadorRepository;

    // Retorna todos os pagamentos cadastrados no sistema
    public List<Pagamento> listarTodos() {
        return pagamentoRepository.findAll();
    }

    // Busca um pagamento pelo ID único
    public Optional<Pagamento> buscarPorId(Integer id) {
        return pagamentoRepository.findById(id);
    }

    // Registra um pagamento vinculando a um jogador existente
    public Pagamento salvar(Integer codJogador, Pagamento pagamento) {
        Jogador jogador = jogadorRepository.findById(codJogador)
                .orElseThrow(() -> new RuntimeException("Jogador não encontrado: " + codJogador));
        pagamento.setJogador(jogador);
        return pagamentoRepository.save(pagamento);
    }

    // Atualiza os dados de ano, mês e valor de um pagamento existente
    public Pagamento atualizar(Integer id, Pagamento dadosNovos) {
        Pagamento existente = pagamentoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Pagamento não encontrado: " + id));

        existente.setAno(dadosNovos.getAno());
        existente.setMes(dadosNovos.getMes());
        existente.setValor(dadosNovos.getValor());

        return pagamentoRepository.save(existente);
    }

    // Remove um registro de pagamento
    public void deletar(Integer id) {
        if (!pagamentoRepository.existsById(id)) {
            throw new RuntimeException("Pagamento não encontrado: " + id);
        }
        pagamentoRepository.deleteById(id);
    }

    // Lista todos os pagamentos de um determinado jogador
    public List<Pagamento> listarPorJogador(Integer codJogador) {
        return pagamentoRepository.findByJogadorCodJogador(codJogador);
    }

    // Lista os pagamentos de um jogador em um determinado ano
    public List<Pagamento> listarPorJogadorEAno(Integer codJogador, Short ano) {
        return pagamentoRepository.findByJogadorCodJogadorAndAno(codJogador, ano);
    }

    // Lista o pagamento de um jogador em um ano e mês específicos
    public List<Pagamento> listarPorJogadorAnoEMes(Integer codJogador, Short ano, Byte mes) {
        return pagamentoRepository.findByJogadorCodJogadorAndAnoAndMes(codJogador, ano, mes);
    }
}
