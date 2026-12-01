package com.unicare.dispensary.student;

import jakarta.validation.constraints.*;

public record StudentRegistrationRequest(

    @NotBlank
    @Size(min = 3, max = 100)
    String fullName,

    @NotBlank
    @Size(max = 30)
    String studentNumber,

    @NotBlank
    @Email
    @Size(max = 120)
    String email,

    @NotBlank
    @Pattern(regexp = "^[0-9+ -]{9,16}$")
    String phone,

    @NotBlank
    @Size(max = 100)
    String course,

    @NotBlank
    @Pattern(regexp = "Year [1-6]", message = "Choose a valid year of study.")
    String yearOfStudy,

    @NotBlank
    @Size(min = 8, max = 72)
    String password,

    @NotBlank
    String confirmPassword,

    @AssertTrue(message = "You must confirm your information.")
    boolean agreeTerms

) {
}
