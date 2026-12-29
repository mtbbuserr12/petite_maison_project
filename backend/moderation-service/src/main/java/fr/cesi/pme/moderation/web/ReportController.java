package fr.cesi.pme.moderation.web;

import fr.cesi.pme.moderation.application.ReportService;
import fr.cesi.pme.moderation.domain.Report;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/reports")
class ReportController {
    private final ReportService service;

    ReportController(ReportService service) {
        this.service = service;
    }

    record Submission(UUID listingId, String reason) {}
    record Receipt(UUID id, Report.Status status) {}

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    Receipt submit(@AuthenticationPrincipal Jwt jwt, @RequestBody Submission input) {
        var report = service.submit(input.listingId(), jwt.getSubject(), input.reason());
        return new Receipt(report.id(), report.status());
    }
}
