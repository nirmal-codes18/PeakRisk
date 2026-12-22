
package com.peakrisk.backend.service;

import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.Map;

@Service
public class MlPredictionService {

    private final RestClient restClient;

    public MlPredictionService() {
        this.restClient = RestClient.builder()
                .baseUrl("http://127.0.0.1:5000")
                .build();
    }

    public Map<String, Object> predict(Map<String, Object> input) {

        try {
            return restClient.post()
                    .uri("/predict")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(input)
                    .retrieve()
                    .body(new ParameterizedTypeReference<Map<String, Object>>() {});

        } catch (Exception ex) {
            throw new IllegalStateException(
                    "Unable to communicate with the ML prediction service",
                    ex
            );
        }
    }
}
