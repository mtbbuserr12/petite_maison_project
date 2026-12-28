package fr.cesi.pme.moderation.infrastructure;

import fr.cesi.pme.moderation.domain.Decision;
import fr.cesi.pme.moderation.domain.Report;
import jakarta.persistence.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "reports")
class ReportEntity {
    @Id
    private UUID id;
    private UUID listingId;
    private String reporter;
    private String reason;
    private Instant createdAt;
    @Enumerated(EnumType.STRING)
    private Report.Status status;
    private UUID decisionId;
    private String moderator;
    private Instant decidedAt;

    protected ReportEntity() {}

    ReportEntity(Report report) {
        id = report.id();
        listingId = report.listingId();
        reporter = report.reporter();
        reason = report.reason();
        createdAt = report.createdAt();
        apply(report);
    }

    void apply(Report report) {
        status = report.status();
        if (report.decision() != null) {
            decisionId = report.decision().id();
            moderator = report.decision().moderator();
            decidedAt = report.decision().decidedAt();
        }
    }

    Report toDomain() {
        var action = status == Report.Status.DISMISSED ? Decision.Action.DISMISS : Decision.Action.HIDE;
        var decision = decisionId == null ? null : new Decision(decisionId, action, moderator, decidedAt);
        return new Report(id, listingId, reporter, reason, createdAt, status, decision);
    }
}
