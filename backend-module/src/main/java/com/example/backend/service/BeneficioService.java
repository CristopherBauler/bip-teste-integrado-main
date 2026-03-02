package com.example.backend.service;

import com.example.backend.dto.BeneficioRequest;
import com.example.backend.dto.TransferRequest;
import com.example.backend.entity.Beneficio;
import com.example.backend.repository.BeneficioRepository;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
public class BeneficioService {

    private static final int TRANSFER_RETRY = 5;

    private final BeneficioRepository repository;

    public BeneficioService(BeneficioRepository repository) {
        this.repository = repository;
    }

    public List<Beneficio> findAll() {
        return repository.findAll();
    }

    public Optional<Beneficio> findById(Long id) {
        return repository.findById(id);
    }

    @Transactional
    public Beneficio create(BeneficioRequest req) {
        Beneficio b = new Beneficio();
        b.setNome(req.getNome());
        b.setDescricao(req.getDescricao());
        b.setValor(req.getValor());
        b.setAtivo(req.getAtivo() != null ? req.getAtivo() : true);
        return repository.save(b);
    }

    @Transactional
    public Optional<Beneficio> update(Long id, BeneficioRequest req) {
        return repository.findById(id)
                .map(b -> {
                    b.setNome(req.getNome());
                    b.setDescricao(req.getDescricao());
                    b.setValor(req.getValor());
                    if (req.getAtivo() != null) b.setAtivo(req.getAtivo());
                    return repository.save(b);
                });
    }

    @Transactional
    public boolean delete(Long id) {
        return repository.findById(id)
                .map(b -> {
                    repository.delete(b);
                    return true;
                })
                .orElse(false);
    }

    @Transactional
    public void transfer(TransferRequest req) {
        if (req.getFromId().equals(req.getToId())) {
            throw new IllegalArgumentException("Origem e destino devem ser distintos");
        }
        BigDecimal amount = req.getAmount();
        ObjectOptimisticLockingFailureException lastOlf = null;
        for (int i = 0; i < TRANSFER_RETRY; i++) {
            try {
                doTransfer(req.getFromId(), req.getToId(), amount);
                return;
            } catch (ObjectOptimisticLockingFailureException e) {
                lastOlf = e;
            }
        }
        if (lastOlf != null) throw lastOlf;
    }

    private void doTransfer(Long fromId, Long toId, BigDecimal amount) {
        Beneficio from = repository.findByIdForUpdate(fromId)
                .orElseThrow(() -> new IllegalArgumentException("Benefício de origem não encontrado"));
        Beneficio to = repository.findByIdForUpdate(toId)
                .orElseThrow(() -> new IllegalArgumentException("Benefício de destino não encontrado"));
        if (from.getValor() == null || from.getValor().compareTo(amount) < 0) {
            throw new IllegalStateException("Saldo insuficiente para transferência");
        }
        from.setValor(from.getValor().subtract(amount));
        to.setValor(to.getValor().add(amount));
        repository.save(from);
        repository.save(to);
    }
}
