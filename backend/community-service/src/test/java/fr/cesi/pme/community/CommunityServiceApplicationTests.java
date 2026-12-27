package fr.cesi.pme.community;

import org.springframework.context.annotation.Import;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;

import static org.assertj.core.api.Assertions.assertThat;

@Import(TestDatabase.class)
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class CommunityServiceApplicationTests {

	@Test
	void contextLoads(@LocalServerPort int port, @Value("${spring.application.name}") String name) {
		assertThat(port).isPositive();
		assertThat(name).isEqualTo("community-service");
	}

}
