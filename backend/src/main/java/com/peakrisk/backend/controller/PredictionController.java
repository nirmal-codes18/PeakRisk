
package com.peakrisk.backend.controller;

import com.peakrisk.backend.service.MlPredictionService;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/predictions")
public class PredictionController {

    private final MlPredictionService mlPredictionService;

    public PredictionController(MlPredictionService mlPredictionService) {
        this.mlPredictionService = mlPredictionService;
    }

    @PostMapping("/predict")
    public Map<String, Object> predict(
            @RequestBody Map<String, Object> input) {

        return mlPredictionService.predict(input);
    }
}
