package com.peakrisk.backend.repository;

import java.util.List;
import com.peakrisk.backend.entity.Mountain;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Query;
import java.util.Optional;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

@Repository
public interface MountainRepository extends JpaRepository<Mountain, String> {

    List<Mountain> findByPeakNameContainingIgnoreCase(String name);

    List<Mountain> findByRegion(Integer region);

    List<Mountain> findAllByOrderByHeightMDesc();

    @Query("SELECT AVG(m.heightM) FROM Mountain m")
    Double getAverageMountainHeight();

    @Query("SELECT m.region, COUNT(m) FROM Mountain m GROUP BY m.region")
    List<Object[]> countMountainsByRegion();

    Optional<Mountain> findTopByOrderByHeightMDesc();

    @Query("SELECT MIN(m.heightM) FROM Mountain m")
    Integer getMinimumMountainHeight();

    @Query("SELECT MAX(m.heightM) FROM Mountain m")
    Integer getMaximumMountainHeight();

    Page<Mountain> findAll(Pageable pageable);
}