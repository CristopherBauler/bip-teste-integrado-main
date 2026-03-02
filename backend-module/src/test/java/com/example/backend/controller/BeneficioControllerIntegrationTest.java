package com.example.backend.controller;

import com.example.backend.dto.BeneficioRequest;
import com.example.backend.dto.TransferRequest;
import com.example.backend.entity.Beneficio;
import com.example.backend.repository.BeneficioRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class BeneficioControllerIntegrationTest {

    @Autowired
    private MockMvc mvc;

    @Autowired
    private BeneficioRepository repository;

    @Autowired
    private ObjectMapper objectMapper;

    @BeforeEach
    void clear() {
        repository.deleteAll();
    }

    @Test
    void listEmpty() throws Exception {
        mvc.perform(get("/api/v1/beneficios"))
                .andExpect(status().isOk())
                .andExpect(content().json("[]"));
    }

    @Test
    void createAndGet() throws Exception {
        BeneficioRequest req = new BeneficioRequest();
        req.setNome("Teste");
        req.setDescricao("Desc");
        req.setValor(new BigDecimal("99.99"));
        req.setAtivo(true);
        ResultActions create = mvc.perform(post("/api/v1/beneficios")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)));
        create.andExpect(status().isCreated())
                .andExpect(jsonPath("$.nome").value("Teste"))
                .andExpect(jsonPath("$.valor").value(99.99))
                .andExpect(jsonPath("$.id").exists());
        String body = create.andReturn().getResponse().getContentAsString();
        Beneficio created = objectMapper.readValue(body, Beneficio.class);
        mvc.perform(get("/api/v1/beneficios/" + created.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome").value("Teste"));
    }

    @Test
    void transfer() throws Exception {
        Beneficio from = new Beneficio();
        from.setNome("From");
        from.setValor(new BigDecimal("1000"));
        from.setAtivo(true);
        from = repository.save(from);
        Beneficio to = new Beneficio();
        to.setNome("To");
        to.setValor(new BigDecimal("0"));
        to.setAtivo(true);
        to = repository.save(to);
        TransferRequest tr = new TransferRequest();
        tr.setFromId(from.getId());
        tr.setToId(to.getId());
        tr.setAmount(new BigDecimal("300"));
        mvc.perform(post("/api/v1/beneficios/transfer")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(tr)))
                .andExpect(status().isNoContent());
        Beneficio fromAfter = repository.findById(from.getId()).orElseThrow();
        Beneficio toAfter = repository.findById(to.getId()).orElseThrow();
        assertThat(fromAfter.getValor()).isEqualByComparingTo("700");
        assertThat(toAfter.getValor()).isEqualByComparingTo("300");
    }

    @Test
    void transferInsufficientBalanceReturns400() throws Exception {
        Beneficio from = new Beneficio();
        from.setNome("From");
        from.setValor(new BigDecimal("10"));
        from.setAtivo(true);
        from = repository.save(from);
        Beneficio to = new Beneficio();
        to.setNome("To");
        to.setValor(new BigDecimal("0"));
        to.setAtivo(true);
        to = repository.save(to);
        TransferRequest tr = new TransferRequest();
        tr.setFromId(from.getId());
        tr.setToId(to.getId());
        tr.setAmount(new BigDecimal("100"));
        mvc.perform(post("/api/v1/beneficios/transfer")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(tr)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").exists());
    }
}
