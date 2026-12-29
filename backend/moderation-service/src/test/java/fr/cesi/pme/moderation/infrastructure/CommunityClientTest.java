package fr.cesi.pme.moderation.infrastructure;

import com.sun.net.httpserver.HttpServer;
import fr.cesi.pme.moderation.application.ListingDirectory;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.NoSuchElementException;
import java.util.UUID;

import static org.assertj.core.api.Assertions.*;

class CommunityClientTest {
    private final UUID listing = UUID.randomUUID();
    private HttpServer server;
    private CommunityClient client;

    @BeforeEach
    void start() throws Exception {
        server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/realms/pme/protocol/openid-connect/token", exchange -> {
            String grant = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
            boolean valid = grant.equals("grant_type=client_credentials")
                    && exchange.getRequestHeaders().getFirst("Authorization").startsWith("Basic ");
            respond(exchange, valid ? 200 : 401, "{\"access_token\":\"test-only\"}");
        });
        server.createContext("/internal/listings/", exchange -> {
            boolean valid = "Bearer test-only".equals(exchange.getRequestHeaders().getFirst("Authorization"));
            if (exchange.getRequestMethod().equals("PUT") && valid &&
                    exchange.getRequestURI().getPath().endsWith(listing + "/hidden")
                    && exchange.getRequestHeaders().containsKey("Idempotency-Key")) {
                exchange.sendResponseHeaders(204, -1);
                exchange.close();
                return;
            }
            boolean found = exchange.getRequestURI().getPath().endsWith(listing.toString());
            respond(exchange, !valid ? 403 : found ? 200 : 404, "{\"owner\":\"alice\"}");
        });
        server.start();
        String root = "http://127.0.0.1:" + server.getAddress().getPort();
        client = new CommunityClient(root + "/realms/pme", root, UUID.randomUUID().toString());
    }

    private void respond(com.sun.net.httpserver.HttpExchange exchange, int status, String data) throws java.io.IOException {
        byte[] body = data.getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", "application/json");
        exchange.sendResponseHeaders(status, body.length);
        try (var stream = exchange.getResponseBody()) {
            stream.write(body);
        }
    }

    @AfterEach
    void stop() {
        server.stop(0);
    }

    @Test
    void exchangesCredentialsAndChecksVisibleListing() {
        client.hide(listing, UUID.randomUUID());
        assertThat(client.visibleOwner(listing)).isEqualTo("alice");
        assertThatThrownBy(() -> client.visibleOwner(UUID.randomUUID())).isInstanceOf(NoSuchElementException.class);
    }

    @Test
    void refusesToProceedWithoutIdentity() {
        server.removeContext("/realms/pme/protocol/openid-connect/token");
        assertThatThrownBy(() -> client.visibleOwner(listing)).isInstanceOf(ListingDirectory.Unavailable.class);
    }
}
