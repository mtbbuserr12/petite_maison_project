package fr.cesi.pme.moderation;

import fr.cesi.pme.moderation.application.ReportRepository;
import fr.cesi.pme.moderation.domain.Report;
import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.JdbcTemplate;

import java.util.NoSuchElementException;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

import static fr.cesi.pme.moderation.domain.Decision.Action.*;
import static org.assertj.core.api.Assertions.*;

class ReportIT extends TestDatabase {
    @Autowired ReportRepository reports;

    @Test
    void isolatesDatabasesAndReplaysMigration(@Autowired JdbcTemplate db, @Autowired Flyway flyway) {
        assertThat(db.queryForObject("select current_database()", String.class)).isEqualTo("moderation");
        assertThat(db.queryForObject("select current_user", String.class)).isEqualTo("moderation");
        assertThat(db.queryForObject("select has_database_privilege('annonces','CONNECT')", Boolean.class)).isFalse();
        assertThat(db.queryForObject("select has_database_privilege('community','moderation','CONNECT')", Boolean.class)).isFalse();
        assertThat(flyway.migrate().migrationsExecuted).isZero();
        assertThat(flyway.info().current().getVersion().getVersion()).isEqualTo("1");
    }

    @Test
    void persistsDecisionAndUpdatesQueue() {
        var report = Report.submit(UUID.randomUUID(), "owner", "member", "Motif");
        reports.insert(report);
        var decision = reports.update(report.id(), r -> r.decide(HIDE, "mod")).decision();
        assertThat(reports.queue(0, 100)).extracting(Report::id).contains(report.id());
        reports.update(report.id(), r -> r.recordHideResult(true));
        var stored = reports.find(report.id()).orElseThrow();
        assertThat(stored.decision().id()).isEqualTo(decision.id());
        assertThat(stored.decision().action()).isEqualTo(HIDE);
        assertThat(stored.status()).isEqualTo(Report.Status.HIDDEN);
        assertThat(reports.queue(0, 100)).extracting(Report::id).doesNotContain(report.id());
        assertThatThrownBy(() -> reports.update(UUID.randomUUID(), r -> r)).isInstanceOf(NoSuchElementException.class);
    }

    @Test
    void allowsOnlyOneActiveReportPerMemberAndListing() throws Exception {
        var listing = UUID.randomUUID();
        var barrier = new CyclicBarrier(2);
        Callable<UUID> submit = () -> {
            var report = Report.submit(listing, "owner", "member", "Motif");
            barrier.await(10, TimeUnit.SECONDS);
            try {
                reports.insert(report);
                return report.id();
            } catch (DataIntegrityViolationException duplicate) {
                return null;
            }
        };
        try (var pool = Executors.newFixedThreadPool(2)) {
            var a = pool.submit(submit);
            var b = pool.submit(submit);
            var first = a.get(20, TimeUnit.SECONDS);
            var second = b.get(20, TimeUnit.SECONDS);
            assertThat((first == null) ^ (second == null)).isTrue();
            UUID id = first == null ? second : first;
            reports.update(id, r -> r.decide(DISMISS, "mod"));
            assertThat(reports.find(id).orElseThrow().decision().action()).isEqualTo(DISMISS);
            reports.insert(Report.submit(listing, "owner", "member", "Nouveau motif"));
        }
    }
}
