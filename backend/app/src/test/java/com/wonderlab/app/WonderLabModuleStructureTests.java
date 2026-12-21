package com.wonderlab.app;

import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;

class WonderLabModuleStructureTests {

    @Test
    void applicationModuleStructureIsValid() {
        ApplicationModules.of(WonderLabApplication.class).verify();
    }
}
