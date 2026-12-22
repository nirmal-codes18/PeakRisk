
package com.peakrisk.backend.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "mountains")
public class Mountain {

    @Id
    @Column(name = "peak_id")
    private String peakId;

    @Column(name = "peak_name")
    private String peakName;

    @Column(name = "peak_name_2")
    private String peakName2;

    @Column(name = "location")
    private String location;

    @Column(name = "height_m")
    private Integer heightM;

    @Column(name = "height_ft")
    private Integer heightFt;

    @Column(name = "region")
    private Integer region;

    @Column(name = "latitude")
    private BigDecimal latitude;

    @Column(name = "longitude")
    private BigDecimal longitude;

    public Mountain() {
    }

    public String getPeakId() {
        return peakId;
    }

    public String getPeakName() {
        return peakName;
    }

    public String getPeakName2() {
        return peakName2;
    }

    public String getLocation() {
        return location;
    }

    public Integer getHeightM() {
        return heightM;
    }

    public Integer getHeightFt() {
        return heightFt;
    }

    public Integer getRegion() {
        return region;
    }

    public BigDecimal getLatitude() {
        return latitude;
    }

    public BigDecimal getLongitude() {
        return longitude;
    }
}
