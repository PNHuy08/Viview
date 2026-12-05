package com.tourbooking.domain.season;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;

@Entity
@Table(name = "seasons")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor(access = AccessLevel.PROTECTED)
public class Season {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(nullable = false, unique = true, length = 100)
    private String name;

    @Column(name = "start_month", nullable = false)
    private Integer startMonth;

    @Column(name = "start_day", nullable = false)
    private Integer startDay;

    @Column(name = "end_month", nullable = false)
    private Integer endMonth;

    @Column(name = "end_day", nullable = false)
    private Integer endDay;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    /** True for the "Quanh Năm / Không giới hạn mùa" season (01/01 to 31/12). */
    public boolean isYearRound() {
        return Integer.valueOf(1).equals(startMonth) && Integer.valueOf(1).equals(startDay)
                && Integer.valueOf(12).equals(endMonth) && Integer.valueOf(31).equals(endDay);
    }

    public boolean isDateInSeason(LocalDate date) {
        if (date == null || startMonth == null || endMonth == null) {
            return true;
        }
        int month = date.getMonthValue();
        int day = date.getDayOfMonth();

        int sDay = startDay != null ? startDay : 1;
        int eDay = endDay != null ? endDay : 31;

        if (startMonth < endMonth || (startMonth.equals(endMonth) && sDay <= eDay)) {
            if (month > startMonth && month < endMonth) return true;
            if (month == startMonth && month == endMonth) return day >= sDay && day <= eDay;
            if (month == startMonth) return day >= sDay;
            if (month == endMonth) return day <= eDay;
            return false;
        } else {
            // Cross-year season: e.g. Start 11/1 -> End 2/28
            if (month > startMonth || month < endMonth) return true;
            if (month == startMonth) return day >= sDay;
            if (month == endMonth) return day <= eDay;
            return false;
        }
    }

    public boolean isInstantInSeason(Instant instant, ZoneId zoneId) {
        if (instant == null) return true;
        LocalDate date = instant.atZone(zoneId != null ? zoneId : ZoneId.of("Asia/Ho_Chi_Minh")).toLocalDate();
        return isDateInSeason(date);
    }
}
