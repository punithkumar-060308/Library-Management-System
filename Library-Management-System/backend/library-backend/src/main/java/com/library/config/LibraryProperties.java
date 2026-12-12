package com.library.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConfigurationProperties(prefix = "library")
public class LibraryProperties {

    private final Loan loan = new Loan();
    private final Reservation reservation = new Reservation();

    public Loan getLoan() {
        return loan;
    }

    public Reservation getReservation() {
        return reservation;
    }

    public static class Loan {
        private int defaultDurationDays = 14;

        public int getDefaultDurationDays() {
            return defaultDurationDays;
        }

        public void setDefaultDurationDays(int defaultDurationDays) {
            this.defaultDurationDays = defaultDurationDays;
        }
    }

    public static class Reservation {
        private int defaultExpiryDays = 7;

        public int getDefaultExpiryDays() {
            return defaultExpiryDays;
        }

        public void setDefaultExpiryDays(int defaultExpiryDays) {
            this.defaultExpiryDays = defaultExpiryDays;
        }
    }
}
