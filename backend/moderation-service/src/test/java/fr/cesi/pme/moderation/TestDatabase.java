package fr.cesi.pme.moderation;

import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.postgresql.PostgreSQLContainer;
import org.testcontainers.utility.MountableFile;

import java.nio.file.Path;
import java.util.UUID;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
        useMainMethod = SpringBootTest.UseMainMethod.ALWAYS)
abstract class TestDatabase {
    // Réutiliser le script Compose et exécuter les migrations avec le rôle applicatif.
    private static final String credential = UUID.randomUUID().toString();
    private static final PostgreSQLContainer database = new PostgreSQLContainer("postgres:17-alpine")
            .withEnv("MODERATION_PASSWORD", credential)
            .withEnv("COMMUNITY_PASSWORD", UUID.randomUUID().toString())
            .withEnv("KEYCLOAK_PASSWORD", UUID.randomUUID().toString())
            .withCopyFileToContainer(MountableFile.forHostPath(Path.of("../../infra/postgres/init.sql")
                    .toAbsolutePath().normalize()), "/docker-entrypoint-initdb.d/01-init.sql");

    @DynamicPropertySource
    static void configure(DynamicPropertyRegistry registry) {
        database.start();
        registry.add("spring.datasource.url", () -> "jdbc:postgresql://" + database.getHost()
                + ":" + database.getMappedPort(5432) + "/moderation");
        registry.add("spring.datasource.password", () -> credential);
    }
}
