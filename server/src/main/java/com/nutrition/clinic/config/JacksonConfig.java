package com.nutrition.clinic.config;

import com.fasterxml.jackson.datatype.jsr310.deser.LocalDateDeserializer;
import com.fasterxml.jackson.datatype.jsr310.deser.LocalDateTimeDeserializer;
import com.fasterxml.jackson.datatype.jsr310.ser.LocalDateSerializer;
import com.fasterxml.jackson.datatype.jsr310.ser.LocalDateTimeSerializer;
import org.springframework.boot.autoconfigure.jackson.Jackson2ObjectMapperBuilderCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@Configuration
public class JacksonConfig {

    private static final String DATE = "yyyy-MM-dd";
    private static final String DATE_TIME = "yyyy-MM-dd HH:mm:ss";

    @Bean
    public Jackson2ObjectMapperBuilderCustomizer jacksonCustomizer() {
        DateTimeFormatter dateFmt = DateTimeFormatter.ofPattern(DATE);
        DateTimeFormatter dateTimeFmt = DateTimeFormatter.ofPattern(DATE_TIME);
        return builder -> {
            builder.serializerByType(LocalDate.class, new LocalDateSerializer(dateFmt));
            builder.deserializerByType(LocalDate.class, new LocalDateDeserializer(dateFmt));
            builder.serializerByType(LocalDateTime.class, new LocalDateTimeSerializer(dateTimeFmt));
            builder.deserializerByType(LocalDateTime.class, new LocalDateTimeDeserializer(dateTimeFmt));
        };
    }
}
