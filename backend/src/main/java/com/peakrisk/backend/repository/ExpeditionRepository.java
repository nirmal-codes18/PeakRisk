
package com.peakrisk.backend.repository;

import com.peakrisk.backend.entity.Expedition;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

@Repository
public interface ExpeditionRepository extends JpaRepository<Expedition, Long> {

    List<Expedition> findByExpeditionYear(Short year);

    List<Expedition> findByPeakId(String peakId);

    long countBySuccess1TrueOrSuccess2TrueOrSuccess3TrueOrSuccess4True();

    @Query("SELECT COALESCE(SUM(e.memberDeaths), 0) FROM Expedition e")
    long getTotalMemberDeaths();

    @Query("SELECT COALESCE(SUM(e.hiredDeaths), 0) FROM Expedition e")
    long getTotalHiredDeaths();

    @Query("""
    SELECT e.expeditionYear, COUNT(e)
    FROM Expedition e
    GROUP BY e.expeditionYear
    ORDER BY e.expeditionYear
""")
    List<Object[]> countExpeditionsByYear();

    @Query("""
    SELECT e.expeditionYear,
           SUM(CASE
               WHEN e.success1 = true
                 OR e.success2 = true
                 OR e.success3 = true
                 OR e.success4 = true
               THEN 1 ELSE 0
           END)
    FROM Expedition e
    GROUP BY e.expeditionYear
    ORDER BY e.expeditionYear
""")
    List<Object[]> countSuccessfulExpeditionsByYear();

    @Query("""
    SELECT e.season, COUNT(e)
    FROM Expedition e
    GROUP BY e.season
    ORDER BY e.season
""")
    List<Object[]> countExpeditionsBySeason();

    Page<Expedition> findAll(Pageable pageable);
}
