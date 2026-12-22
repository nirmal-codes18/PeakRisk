
package com.peakrisk.backend.controller;

import com.peakrisk.backend.entity.Expedition;
import com.peakrisk.backend.repository.ExpeditionRepository;
import com.peakrisk.backend.exception.ResourceNotFoundException;
import org.springframework.web.bind.annotation.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import java.util.List;
import java.util.Map;
import java.util.HashMap;


@RestController
@RequestMapping("/api/expeditions")
public class ExpeditionController {

    private final ExpeditionRepository expeditionRepository;

    public ExpeditionController(ExpeditionRepository expeditionRepository) {
        this.expeditionRepository = expeditionRepository;
    }

    @GetMapping
    public List<Expedition> getAllExpeditions() {
        return expeditionRepository.findAll();
    }

    @GetMapping("/count")
    public long getExpeditionCount() {
        return expeditionRepository.count();
    }

    @GetMapping("/{id}")
    public Expedition getExpeditionById(@PathVariable Long id) {
        return expeditionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Expedition not found with ID: " + id
                ));
    }

    @GetMapping("/year/{year}")
    public List<Expedition> getExpeditionsByYear(@PathVariable Short year) {
        return expeditionRepository.findByExpeditionYear(year);
    }

    @GetMapping("/mountain/{peakId}")
    public List<Expedition> getExpeditionsByMountain(
            @PathVariable String peakId) {
        return expeditionRepository.findByPeakId(peakId);
    }

    @GetMapping("/successful/count")
    public long getSuccessfulExpeditionCount() {
        return expeditionRepository
                .countBySuccess1TrueOrSuccess2TrueOrSuccess3TrueOrSuccess4True();
    }

    @GetMapping("/success-rate")
    public double getExpeditionSuccessRate() {

        long total = expeditionRepository.count();

        long successful = expeditionRepository
                .countBySuccess1TrueOrSuccess2TrueOrSuccess3TrueOrSuccess4True();

        if (total == 0) {
            return 0;
        }

        return (successful * 100.0) / total;
    }

    @GetMapping("/deaths")
    public Map<String, Long> getTotalDeaths() {

        long memberDeaths = expeditionRepository.getTotalMemberDeaths();
        long hiredDeaths = expeditionRepository.getTotalHiredDeaths();

        long totalDeaths = memberDeaths + hiredDeaths;

        return Map.of(
                "memberDeaths", memberDeaths,
                "hiredDeaths", hiredDeaths,
                "totalDeaths", totalDeaths
        );
    }

    @GetMapping("/year-statistics")
    public List<Map<String, Object>> getYearStatistics() {

        List<Object[]> results =
                expeditionRepository.countExpeditionsByYear();

        return results.stream().map(row -> {
            Map<String, Object> data = new HashMap<>();
            data.put("year", row[0]);
            data.put("expeditionCount", row[1]);
            return data;
        }).toList();
    }

    @GetMapping("/successful/year-statistics")
    public List<Map<String, Object>> getSuccessfulYearStatistics() {

        List<Object[]> results =
                expeditionRepository.countSuccessfulExpeditionsByYear();

        return results.stream().map(row -> {
            Map<String, Object> data = new HashMap<>();
            data.put("year", row[0]);
            data.put("successfulExpeditions", row[1]);
            return data;
        }).toList();
    }

    @GetMapping("/season-statistics")
    public List<Map<String, Object>> getSeasonStatistics() {

        List<Object[]> results =
                expeditionRepository.countExpeditionsBySeason();

        return results.stream().map(row -> {
            Map<String, Object> data = new HashMap<>();
            data.put("season", row[0]);
            data.put("expeditionCount", row[1]);
            return data;
        }).toList();
    }

    @GetMapping("/page")
    public Page<Expedition> getExpeditionsPage(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        if (page < 0 || size < 1 || size > 100) {
            throw new IllegalArgumentException(
                    "Page must be 0 or greater and size must be between 1 and 100"
            );
        }

        Pageable pageable = PageRequest.of(page, size);

        return expeditionRepository.findAll(pageable);
    }
}
