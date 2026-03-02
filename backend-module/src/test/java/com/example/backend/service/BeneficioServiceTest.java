package com.example.backend.service;

import com.example.backend.dto.BeneficioRequest;
import com.example.backend.dto.TransferRequest;
import com.example.backend.entity.Beneficio;
import com.example.backend.repository.BeneficioRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BeneficioServiceTest {

    @Mock
    private BeneficioRepository repository;

    @InjectMocks
    private BeneficioService service;

    private Beneficio a;
    private Beneficio b;

    @BeforeEach
    void setUp() {
        a = new Beneficio();
        a.setId(1L);
        a.setNome("A");
        a.setValor(new BigDecimal("1000.00"));
        a.setVersion(0L);
        b = new Beneficio();
        b.setId(2L);
        b.setNome("B");
        b.setValor(new BigDecimal("500.00"));
        b.setVersion(0L);
    }

    @Test
    void create() {
        BeneficioRequest req = new BeneficioRequest();
        req.setNome("X");
        req.setValor(new BigDecimal("100"));
        when(repository.save(any(Beneficio.class))).thenAnswer(inv -> inv.getArgument(0));
        Beneficio saved = service.create(req);
        assertThat(saved.getNome()).isEqualTo("X");
        assertThat(saved.getValor()).isEqualByComparingTo("100");
    }

    @Test
    void transferRejectsSameId() {
        TransferRequest req = new TransferRequest();
        req.setFromId(1L);
        req.setToId(1L);
        req.setAmount(new BigDecimal("10"));
        assertThatThrownBy(() -> service.transfer(req)).isInstanceOf(IllegalArgumentException.class);
        verify(repository, never()).findByIdForUpdate(any());
    }

    @Test
    void transferRejectsInsufficientBalance() {
        TransferRequest req = new TransferRequest();
        req.setFromId(1L);
        req.setToId(2L);
        req.setAmount(new BigDecimal("2000"));
        when(repository.findByIdForUpdate(1L)).thenReturn(Optional.of(a));
        when(repository.findByIdForUpdate(2L)).thenReturn(Optional.of(b));
        assertThatThrownBy(() -> service.transfer(req)).isInstanceOf(IllegalStateException.class);
    }
}
