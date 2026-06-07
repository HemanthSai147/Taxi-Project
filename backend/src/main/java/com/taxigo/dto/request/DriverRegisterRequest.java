package com.taxigo.dto.request;

import com.taxigo.entity.enums.VehicleCategory;
import jakarta.validation.constraints.*;
import lombok.Data;
import java.time.LocalDate;

@Data
public class DriverRegisterRequest extends RegisterRequest {
    @NotBlank
    @Pattern(regexp = "^[A-Z]{2}\\d{2}[\\s]{0,1}\\d{4}\\d{7}$",
             message = "Invalid license number format")
    private String licenseNumber;

    @NotNull @Future
    private LocalDate licenseExpiry;

    @NotBlank @Size(min = 12, max = 12)
    @Pattern(regexp = "\\d{12}", message = "Aadhaar must be 12 digits")
    private String aadharNumber;

    @NotBlank
    @Pattern(regexp = "^[A-Z]{2}\\d{2}[A-Z]{1,2}\\d{4}$",
             message = "Invalid vehicle number (e.g. MH12AB1234)")
    private String vehicleNumber;

    @NotBlank private String vehicleMake;
    @NotBlank private String vehicleModel;
    @NotNull @Min(2010) private Integer vehicleYear;
    @NotBlank private String vehicleColor;

    @NotNull
    private VehicleCategory vehicleCategory;
}
