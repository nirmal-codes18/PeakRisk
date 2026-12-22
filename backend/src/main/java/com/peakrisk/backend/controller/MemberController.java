
package com.peakrisk.backend.controller;

import com.peakrisk.backend.entity.Member;
import com.peakrisk.backend.repository.MemberRepository;
import com.peakrisk.backend.exception.ResourceNotFoundException;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

@RestController
@RequestMapping("/api/members")
public class MemberController {

    private final MemberRepository memberRepository;

    public MemberController(MemberRepository memberRepository) {
        this.memberRepository = memberRepository;
    }

    @GetMapping
    public List<Member> getAllMembers() {
        return memberRepository.findAll();
    }

    @GetMapping("/count")
    public long getMemberCount() {
        return memberRepository.count();
    }

    @GetMapping("/{id}")
    public Member getMemberById(@PathVariable Long id) {
        return memberRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Member not found with ID: " + id
                ));
    }

    @GetMapping("/mountain/{peakId}")
    public List<Member> getMembersByMountain(
            @PathVariable String peakId) {
        return memberRepository.findByPeakId(peakId);
    }

    @GetMapping("/expedition/{expid}")
    public List<Member> getMembersByExpedition(
            @PathVariable String expid) {
        return memberRepository.findByExpid(expid);
    }

    @GetMapping("/year/{year}")
    public List<Member> getMembersByYear(
            @PathVariable Short year) {
        return memberRepository.findByMemberYear(year);
    }

    @GetMapping("/citizenship")
    public List<Member> getMembersByCitizenship(
            @RequestParam String country) {
        return memberRepository
                .findByCitizenshipContainingIgnoreCase(country);
    }

    @GetMapping("/deaths")
    public List<Member> getMembersWithDeaths() {
        return memberRepository.findByDeathTrue();
    }

    @GetMapping("/successful")
    public List<Member> getSuccessfulMembers() {
        return memberRepository.findBySummitSuccessTrue();
    }

    @GetMapping("/count/deaths")
    public long getDeathCount() {
        return memberRepository.countByDeathTrue();
    }

    @GetMapping("/count/successful")
    public long getSuccessfulMemberCount() {
        return memberRepository.countBySummitSuccessTrue();
    }

    @GetMapping("/sex/{sex}")
    public List<Member> getMembersBySex(@PathVariable String sex) {
        return memberRepository.findBySex(sex);
    }

    @GetMapping("/page")
    public Page<Member> getMembersPage(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        if (page < 0 || size < 1 || size > 100) {
            throw new IllegalArgumentException(
                    "Page must be 0 or greater and size must be between 1 and 100"
            );
        }

        Pageable pageable = PageRequest.of(page, size);

        return memberRepository.findAll(pageable);
    }
}
