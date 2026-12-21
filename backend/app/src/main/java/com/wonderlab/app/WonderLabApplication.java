
package com.wonderlab.app;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication(scanBasePackages = "com.wonderlab")
public class WonderLabApplication {

    public static void main(String[] args) {
        SpringApplication.run(WonderLabApplication.class, args);
    }
}
