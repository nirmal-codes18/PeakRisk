
package com.peakrisk.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "expeditions")
public class Expedition {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "expedition_id")
    private Long expeditionId;

    @Column(name = "expid")
    private String expid;

    @Column(name = "peak_id")
    private String peakId;

    @Column(name = "expedition_year")
    private Short expeditionYear;

    @Column(name = "season")
    private Byte season;

    @Column(name = "host")
    private String host;

    @Column(name = "nation")
    private String nation;

    @Column(name = "route1")
    private String route1;

    @Column(name = "route2")
    private String route2;

    @Column(name = "route3")
    private String route3;

    @Column(name = "route4")
    private String route4;

    @Column(name = "success1")
    private Boolean success1;

    @Column(name = "success2")
    private Boolean success2;

    @Column(name = "success3")
    private Boolean success3;

    @Column(name = "success4")
    private Boolean success4;

    @Column(name = "base_camp_date")
    private LocalDate baseCampDate;

    @Column(name = "summit_date")
    private LocalDate summitDate;

    @Column(name = "summit_days")
    private Integer summitDays;

    @Column(name = "total_days")
    private Integer totalDays;

    @Column(name = "highpoint")
    private Integer highpoint;

    @Column(name = "camps")
    private Integer camps;

    @Column(name = "total_members")
    private Integer totalMembers;

    @Column(name = "summit_members")
    private Integer summitMembers;

    @Column(name = "member_deaths")
    private Integer memberDeaths;

    @Column(name = "hired_deaths")
    private Integer hiredDeaths;

    @Column(name = "oxygen_used")
    private Boolean oxygenUsed;

    public Expedition() {
    }

    public Long getExpeditionId() {
        return expeditionId;
    }

    public String getExpid() {
        return expid;
    }

    public String getPeakId() {
        return peakId;
    }

    public Short getExpeditionYear() {
        return expeditionYear;
    }

    public Byte getSeason() {
        return season;
    }

    public String getHost() {
        return host;
    }

    public String getNation() {
        return nation;
    }

    public String getRoute1() {
        return route1;
    }

    public Boolean getSuccess1() {
        return success1;
    }

    public Boolean getSuccess2() {
        return success2;
    }

    public Boolean getSuccess3() {
        return success3;
    }

    public Boolean getSuccess4() {
        return success4;
    }

    public Integer getTotalMembers() {
        return totalMembers;
    }

    public Integer getSummitMembers() {
        return summitMembers;
    }

    public Integer getMemberDeaths() {
        return memberDeaths;
    }

    public Integer getHiredDeaths() {
        return hiredDeaths;
    }
}
