package com.futebol.service;

import com.futebol.model.Jogador;
import com.futebol.repository.JogadorRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class JogadorService {

    @Autowired
    private JogadorRepository jogadorRepository;

    // Retorna todos os jogadores cadastrados no sistema
    public List<Jogador> listarTodos() {
        return jogadorRepository.findAll();
    }

    // Busca um jogador por seu ID único
    public Optional<Jogador> buscarPorId(Integer id) {
        return jogadorRepository.findById(id);
    }

    // Salva um novo jogador no banco de dados
    public Jogador salvar(Jogador jogador) {
        return jogadorRepository.save(jogador);
    }

    // Atualiza os dados de um jogador existente, incluindo o status de mensalista
    public Jogador atualizar(Integer id, Jogador dadosNovos) {
        Jogador existente = jogadorRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Jogador não encontrado: " + id));

        existente.setNome(dadosNovos.getNome());
        existente.setEmail(dadosNovos.getEmail());
        existente.setDatanasc(dadosNovos.getDatanasc());
        existente.setMensalista(dadosNovos.isMensalista()); // Corrige a atualização do status de mensalista

        return jogadorRepository.save(existente);
    }

    // Remove um jogador do banco de dados a partir de seu ID
    public void deletar(Integer id) {
        if (!jogadorRepository.existsById(id)) {
            throw new RuntimeException("Jogador não encontrado: " + id);
        }
        jogadorRepository.deleteById(id);
    }

    // Busca jogadores pelo nome aproximado (ignora maiúsculas/minúsculas)
    public List<Jogador> buscarPorNome(String nome) {
        return jogadorRepository.findByNomeContainingIgnoreCase(nome);
    }
}
