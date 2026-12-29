package fr.cesi.pme.community.web;

import fr.cesi.pme.community.application.ListingService;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/internal/listings")
class InternalListingController {
    private final ListingService listings;

    InternalListingController(ListingService listings) {
        this.listings = listings;
    }

    record Ownership(String owner) {}

    @GetMapping("/{id}")
    Ownership lookup(@PathVariable UUID id) {
        return new Ownership(listings.detail(id).owner());
    }
}
