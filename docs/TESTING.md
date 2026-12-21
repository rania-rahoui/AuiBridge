# AUIBridge - Manual Testing Checklist

## Objective

This document provides manual test cases to verify
the functionality and usability of AUIBridge.

## 1. Authentication Tests

| ID | Test case | Expected result | Status |
|---|---|---|---|
| AUTH-01 | Enter valid login credentials | User logs in successfully | Pending |
| AUTH-02 | Enter incorrect credentials | Error message is displayed | Pending |
| AUTH-03 | Submit an empty form | Required field validation appears | Pending |
| AUTH-04 | Enter an invalid email format | Email validation appears | Pending |
| AUTH-05 | Enter a password | Password is hidden by default | Pending |
| AUTH-06 | Click Show password | Password becomes visible | Pending |
| AUTH-07 | Click Hide password | Password becomes hidden | Pending |
| AUTH-08 | Switch to registration mode | Password visibility resets | Pending |
| AUTH-09 | Click Show or Hide | Form is not submitted | Pending |

## 2. Student Search Tests

| ID | Test case | Expected result | Status |
|---|---|---|---|
| SEARCH-01 | Open student management | All students are displayed | Pending |
| SEARCH-02 | Search by student name | Matching students appear | Pending |
| SEARCH-03 | Search by email | Matching students appear | Pending |
| SEARCH-04 | Search by major | Matching students appear | Pending |
| SEARCH-05 | Search by destination | Matching students appear | Pending |
| SEARCH-06 | Search using uppercase letters | Search remains case-insensitive | Pending |
| SEARCH-07 | Search for an unknown student | No results message appears | Pending |
| SEARCH-08 | Click Clear | Full student list is restored | Pending |
| SEARCH-09 | Filter the student list | Results counter updates correctly | Pending |
| SEARCH-10 | Search when a student has no destination | Search works without crashing | Pending |

## 3. Compatibility Tests

- Verify the interface on desktop.
- Verify the interface on mobile.
- Verify keyboard navigation.
- Verify that existing features still work.

## 4. Bug Reporting

When a bug is identified, record:

- Bug title
- Steps to reproduce
- Expected result
- Actual result
- Screenshot, if available
- Priority

## 5. Definition of Done

A feature is considered complete when:

- The implementation is finished.
- Relevant test cases pass.
- No known critical bugs remain.
- The code has been reviewed.
- The pull request has been approved.
