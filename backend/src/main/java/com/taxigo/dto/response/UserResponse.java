package com.taxigo.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.taxigo.entity.enums.Language;
import com.taxigo.entity.enums.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class UserResponse {
    private Long id;
    private String name;
    private String email;
    private String phone;
    private Role role;
    private String profileImage;
    private Boolean darkMode;
    private Language language;
    private BigDecimal walletBalance;
    private Boolean emailVerified;
    private LocalDateTime createdAt;
}
