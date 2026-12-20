
package com.peakrisk.backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "members")
public class Member {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "member_id")
    private Long memberId;

    @Column(name = "membid")
    private String membid;

    @Column(name = "expid")
    private String expid;

    @Column(name = "peak_id")
    private String peakId;

    @Column(name = "member_year")
    private Short memberYear;

    @Column(name = "season")
    private Byte season;

    @Column(name = "first_name")
    private String firstName;

    @Column(name = "last_name")
    private String lastName;

    @Column(name = "sex")
    private String sex;

    @Column(name = "age")
    private Integer age;

    @Column(name = "citizenship")
    private String citizenship;

    @Column(name = "leader")
    private Boolean leader;

    @Column(name = "hired")
    private Boolean hired;

    @Column(name = "sherpa")
    private Boolean sherpa;

    @Column(name = "summit_success")
    private Boolean summitSuccess;

    @Column(name = "death")
    private Boolean death;

    @Column(name = "death_type")
    private Integer deathType;

    @Column(name = "death_class")
    private Integer deathClass;

    @Column(name = "death_altitude")
    private Integer deathAltitude;

    @Column(name = "ams")
    private Boolean ams;

    @Column(name = "weather")
    private Boolean weather;

    @Column(name = "injury")
    private Boolean injury;

    public Member() {
    }

    public Long getMemberId() { return memberId; }
    public String getMembid() { return membid; }
    public String getExpid() { return expid; }
    public String getPeakId() { return peakId; }
    public Short getMemberYear() { return memberYear; }
    public Byte getSeason() { return season; }
    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getSex() { return sex; }
    public Integer getAge() { return age; }
    public String getCitizenship() { return citizenship; }
    public Boolean getLeader() { return leader; }
    public Boolean getHired() { return hired; }
    public Boolean getSherpa() { return sherpa; }
    public Boolean getSummitSuccess() { return summitSuccess; }
    public Boolean getDeath() { return death; }
    public Integer getDeathType() { return deathType; }
    public Integer getDeathClass() { return deathClass; }
    public Integer getDeathAltitude() { return deathAltitude; }
    public Boolean getAms() { return ams; }
    public Boolean getWeather() { return weather; }
    public Boolean getInjury() { return injury; }
}
