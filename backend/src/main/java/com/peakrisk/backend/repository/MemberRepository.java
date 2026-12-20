
package com.peakrisk.backend.repository;

import com.peakrisk.backend.entity.Member;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MemberRepository extends JpaRepository<Member, Long> {

    List<Member> findByPeakId(String peakId);

    List<Member> findByExpid(String expid);

    List<Member> findByMemberYear(Short year);

    List<Member> findByCitizenshipContainingIgnoreCase(String citizenship);

    List<Member> findByDeathTrue();

    List<Member> findBySummitSuccessTrue();

    List<Member> findBySex(String sex);

    long countByDeathTrue();

    long countBySummitSuccessTrue();

    Page<Member> findAll(Pageable pageable);
}
