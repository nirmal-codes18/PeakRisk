
package com.peakrisk.backend.controller;

import com.peakrisk.backend.entity.Mountain;
import com.peakrisk.backend.repository.MountainRepository;
import com.peakrisk.backend.exception.ResourceNotFoundException;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import java.util.HashMap;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

@RestController
@RequestMapping("/api/mountains")
public class MountainController {

    private final MountainRepository mountainRepository;

    public MountainController(MountainRepository mountainRepository) {
        this.mountainRepository = mountainRepository;
    }

    // Get all mountains
    @GetMapping
    public List<Mountain> getAllMountains() {
        return mountainRepository.findAll();
    }

    @GetMapping("/search")
    public List<Mountain> searchMountains(@RequestParam String name) {
        return mountainRepository.findByPeakNameContainingIgnoreCase(name);
    }

    // Get mountain by ID
    @GetMapping("/{id}")
    public Mountain getMountainById(@PathVariable String id) {
        return mountainRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Mountain not found with ID: " + id
                ));
    }
    // Get total mountain count
    @GetMapping("/count")
    public long getMountainCount() {
        return mountainRepository.count();
    }

    @GetMapping("/region/{region}")
    public List<Mountain> getMountainsByRegion(@PathVariable Integer region) {
        return mountainRepository.findByRegion(region);
    }

    @GetMapping("/sort-by-height")
    public List<Mountain> sortMountainsByHeight() {
        return mountainRepository.findAllByOrderByHeightMDesc();
    }

    @GetMapping("/average-height")
    public Double getAverageMountainHeight() {
        return mountainRepository.getAverageMountainHeight();
    }

    @GetMapping("/highest")
    public Mountain getHighestMountain() {
        return mountainRepository.findTopByOrderByHeightMDesc()
                .orElse(null);
    }

    @GetMapping("/region-statistics")
    public List<Map<String, Object>> getRegionStatistics() {

        List<Object[]> results = mountainRepository.countMountainsByRegion();

        return results.stream().map(row -> {
            Map<String, Object> data = new HashMap<>();
            data.put("region", row[0]);
            data.put("mountainCount", row[1]);
            return data;
        }).toList();
    }

    @GetMapping("/height-statistics")
    public Map<String, Object> getHeightStatistics() {

        Map<String, Object> statistics = new HashMap<>();

        statistics.put("minimumHeight",
                mountainRepository.getMinimumMountainHeight());

        statistics.put("maximumHeight",
                mountainRepository.getMaximumMountainHeight());

        statistics.put("averageHeight",
                mountainRepository.getAverageMountainHeight());

        return statistics;
    }

    @GetMapping("/page")
    public Page<Mountain> getMountainsPage(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        if (page < 0 || size < 1 || size > 100) {
            throw new IllegalArgumentException(
                    "Page must be 0 or greater and size must be between 1 and 100"
            );
        }

        Pageable pageable = PageRequest.of(page, size);

        return mountainRepository.findAll(pageable);
    }

}
