package fr.cesi.pme.moderation.infrastructure;

import fr.cesi.pme.moderation.application.ListingDirectory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.net.http.HttpClient;
import java.time.Duration;
import java.util.NoSuchElementException;
import java.util.UUID;

@Component
class CommunityClient implements ListingDirectory {
    private final RestClient identity;
    private final RestClient community;
    private final String secret;

    CommunityClient(@Value("${IDENTITY_URL:http://127.0.0.1:18081/realms/pme}") String issuer,
                    @Value("${COMMUNITY_API:http://127.0.0.1:18080}") String api,
                    @Value("${MODERATION_CLIENT_SECRET:}") String secret) {
        this.secret = secret;
        var http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(3))
                .followRedirects(HttpClient.Redirect.NEVER).build();
        var factory = new JdkClientHttpRequestFactory(http);
        factory.setReadTimeout(Duration.ofSeconds(5));
        identity = RestClient.builder().baseUrl(issuer).requestFactory(factory).build();
        community = RestClient.builder().baseUrl(api).requestFactory(factory).build();
    }

    private record Token(String access_token) {}
    private record Ownership(String owner) {}

    private String accessToken() {
        if (secret.isBlank()) throw new Unavailable();
        // L’identité technique est indépendante de la session du membre.
        var token = identity.post().uri("/protocol/openid-connect/token")
                .headers(h -> h.setBasicAuth("moderation-internal", secret))
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .body("grant_type=client_credentials")
                .retrieve().body(Token.class);
        if (token == null || token.access_token() == null || token.access_token().isBlank()) throw new Unavailable();
        return token.access_token();
    }

    @Override
    public String visibleOwner(UUID listingId) {
        try {
            var result = community.get().uri("/internal/listings/{id}", listingId)
                    .headers(h -> h.setBearerAuth(accessToken()))
                    .retrieve().onStatus(status -> status.value() == 404, (request, response) -> {
                        throw new NoSuchElementException();
                    }).body(Ownership.class);
            if (result == null || result.owner() == null || result.owner().isBlank()) throw new Unavailable();
            return result.owner();
        } catch (RestClientException error) {
            throw new Unavailable();
        }
    }

    @Override
    public void hide(UUID listingId, UUID decisionId) {
        try {
            var response = community.put().uri("/internal/listings/{id}/hidden", listingId)
                    .headers(h -> h.setBearerAuth(accessToken()))
                    .header("Idempotency-Key", decisionId.toString())
                    .retrieve().toBodilessEntity();
            if (response.getStatusCode().value() != 204) throw new Unavailable();
        } catch (RestClientException error) {
            throw new Unavailable();
        }
    }
}
