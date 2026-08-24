package com.devready;

import com.devready.common.config.DotenvLoader;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableJpaAuditing
@EnableJpaRepositories(basePackages = "com.devready")
@EnableAsync
@ConfigurationPropertiesScan
public class DevReadyApplication {

    public static void main(String[] args) {
        DotenvLoader.load();
        SpringApplication.run(DevReadyApplication.class, args);
    }
}


