
package com.wonderlab.app.config;

import java.time.Clock;

import com.wonderlab.app.spaces.SpaceApplicationService;
import com.wonderlab.app.spaces.SpaceRepository;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SpaceApplicationConfiguration {

    @Bean
    Clock applicationClock() {
        return Clock.systemUTC();
    }

    @Bean
    SpaceApplicationService spaceApplicationService(
        SpaceRepository spaceRepository,
        Clock applicationClock
    ) {
        return new SpaceApplicationService(
            spaceRepository,
            applicationClock
        );
    }
}
