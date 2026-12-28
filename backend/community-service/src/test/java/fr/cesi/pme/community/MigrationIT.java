package fr.cesi.pme.community;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;

import static org.assertj.core.api.Assertions.*;

@Import(TestDatabase.class)
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class MigrationIT {
    @Test
    void migrationIsRepeatable(@Autowired org.flywaydb.core.Flyway flyway) {
        assertThat(flyway.migrate().migrationsExecuted).isZero();
        assertThat(flyway.info().current().getVersion().getVersion()).isEqualTo("1");
    }

    @Test
    void rejectsInvalidRows(@Autowired JdbcTemplate db) {
        String sql = "INSERT INTO listings VALUES (gen_random_uuid(), 'alice', ?, NULL, ?, ?, now(), 0)";
        for (String[] row : new String[][] {
                {" \t", "DON", "PUBLISHED"}, {"BD", "VENTE", "PUBLISHED"}, {"BD", "DON", "UNKNOWN"}}) {
            assertThatThrownBy(() -> db.update(sql, (Object[]) row))
                    .isInstanceOf(org.springframework.dao.DataIntegrityViolationException.class);
        }
    }
}
