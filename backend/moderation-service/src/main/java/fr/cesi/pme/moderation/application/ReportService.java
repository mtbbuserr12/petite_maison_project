package fr.cesi.pme.moderation.application;

import fr.cesi.pme.moderation.domain.Report;
import org.springframework.stereotype.Service;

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
}
