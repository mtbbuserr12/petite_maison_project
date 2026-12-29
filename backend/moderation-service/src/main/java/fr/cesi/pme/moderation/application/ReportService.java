package fr.cesi.pme.moderation.application;

import fr.cesi.pme.moderation.domain.Report;
import org.springframework.stereotype.Service;

import fr.cesi.pme.moderation.domain.Decision;
import java.util.List;
import java.util.UUID;

@Service
public class ReportService {
    private final ReportRepository reports;
    private final ListingDirectory listings;

    public ReportService(ReportRepository reports, ListingDirectory listings) {
        this.reports = reports;
        this.listings = listings;
    }

    public Report submit(UUID listingId, String reporter, String reason) {
        if (listingId == null) throw new IllegalArgumentException("Annonce obligatoire");
        var report = Report.submit(listingId, listings.visibleOwner(listingId), reporter, reason);
        reports.insert(report);
        return report;
    }

    public List<Report> queue(int page, int size) {
        if (page < 0 || size < 1 || size > 100 || page > Integer.MAX_VALUE / size) {
            throw new IllegalArgumentException("Pagination invalide");
        }
        return reports.queue(page * size, size);
    }

    public Report find(UUID id) {
        return reports.find(id).orElseThrow();
    }

    public Report decide(UUID id, Decision.Action action, String actor) {
        var saved = reports.update(id, report -> report.decide(action, actor));
        if (!saved.active()) return saved;

        // La transaction de décision est terminée avant tout appel à Annonces.
        try {
            listings.hide(saved.listingId(), saved.decision().id());
        } catch (ListingDirectory.Unavailable failure) {
            // Le délai dépassé ne prouve pas l’échec de l’écriture distante.
            return finish(id, false);
        }
        return finish(id, true);
    }

    private Report finish(UUID id, boolean confirmed) {
        // Une réponse tardive ne doit jamais rouvrir une décision déjà confirmée.
        return reports.update(id, current -> current.active() ? current.recordHideResult(confirmed) : current);
    }
}
