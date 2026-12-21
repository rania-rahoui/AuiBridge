# AUIBridge - Manual Testing Guide

## 1. Purpose

This guide describes how to verify the functionality,
usability and reliability of the AUIBridge platform.

## 2. Authentication Testing

| ID | Test case | Expected result |
|---|---|---|
| AUTH-01 | Enter valid credentials | Successful login |
| AUTH-02 | Enter incorrect credentials | Error message appears |
| AUTH-03 | Submit an empty form | Required field validation appears |
| AUTH-04 | Enter an invalid email | Email validation appears |
| AUTH-05 | Enter a password | Password is hidden by default |
| AUTH-06 | Click Show | Password becomes visible |
| AUTH-07 | Click Hide | Password becomes hidden |
| AUTH-08 | Switch between login and registration | Password visibility resets |
| AUTH-09 | Click Show or Hide | Form is not submitted |

## 3. Student Search Testing

| ID | Test case | Expected result |
|---|---|---|
| SEARCH-01 | Open student management | All students are displayed |
| SEARCH-02 | Search by name | Matching students appear |
| SEARCH-03 | Search by email | Matching students appear |
| SEARCH-04 | Search by major | Matching students appear |
| SEARCH-05 | Search by destination | Matching students appear |
| SEARCH-06 | Search using uppercase letters | Search remains case-insensitive |
| SEARCH-07 | Search for an unknown student | No results message appears |
| SEARCH-08 | Click Clear | All students are displayed again |
| SEARCH-09 | Enter a search query | Results counter updates |
| SEARCH-10 | Search students with missing destinations | Search works without errors |

## 4. Usability and Compatibility

- Verify the interface on mobile and desktop.
- Check that buttons are clearly labeled.
- Verify keyboard navigation.
- Check that error messages are understandable.
- Verify that existing functionality is preserved.

## 5. Bug Reporting

Each reported bug should include:

- Bug title
- Steps to reproduce
- Expected behavior
- Actual behavior
- Screenshot when applicable
- Priority level

## 6. Definition of Done

A feature is ready for integration when:

- Implementation is complete.
- Relevant test cases are verified.
- No critical bugs remain.
- Code has been reviewed.
- Pull request has been approved.
