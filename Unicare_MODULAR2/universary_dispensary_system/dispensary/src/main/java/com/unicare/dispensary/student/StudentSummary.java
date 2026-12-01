package com.unicare.dispensary.student;
public record StudentSummary(Long id,String name,String studentNumber,String email,String phone,String course,String yearOfStudy){static StudentSummary from(Student s){return new StudentSummary(s.getId(),s.getFullName(),s.getStudentNumber(),s.getEmail(),s.getPhone(),s.getCourse(),s.getYearOfStudy());}}
