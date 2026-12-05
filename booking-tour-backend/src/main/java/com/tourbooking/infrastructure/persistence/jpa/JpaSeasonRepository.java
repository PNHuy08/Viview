package com.tourbooking.infrastructure.persistence.jpa;

import com.tourbooking.domain.season.Season;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface JpaSeasonRepository extends JpaRepository<Season, Integer> {
    List<Season> findAllByOrderByIdAsc();

    Optional<Season> findFirstByStartMonthAndStartDayAndEndMonthAndEndDayOrderByIdAsc(
            Integer startMonth, Integer startDay, Integer endMonth, Integer endDay);
}
