package com.devready;

import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;
import org.springframework.modulith.docs.Documenter;

class ModularityTests {

    ApplicationModules modules = ApplicationModules.of(DevReadyApplication.class);

    @Test
    void verifiesModularArchitecture() {
        // Tự động kiểm tra tính đóng gói và không vi phạm ranh giới giữa 9 modules
        modules.verify();
    }

    @Test
    void createModuleDocumentation() {
        // Tự động sinh sơ đồ kiến trúc module (C4 Component Diagram / PlantUML / Canvas)
        new Documenter(modules).writeDocumentation();
    }
}
