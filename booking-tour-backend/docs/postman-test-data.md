# Postman Test Guide

This guide describes the APIs that are actually mapped by the current source code. The API base path is `/api`.

Set `base_url` to the running Spring Boot URL. The project does not configure a server port, so the usual local default is `http://localhost:8080`.

## Postman Environment

| Variable | Required by | Source |
| --- | --- | --- |
| `base_url` | All requests | Running backend URL |
| `access_token` | Authenticated requests | `data.accessToken` from login |
| `admin_access_token` | Admin tour CRUD | Login with an existing ADMIN account |
| `customer_access_token` | Booking/payment tests | Login with an active CUSTOMER account |
| `category_id` | Tour create/update | `data[].id` from `GET /api/categories` |
| `tour_id` | Tour detail/update/delete | `data.id` from `POST /api/tours` or an existing tour |
| `departure_id` | Booking | `data[].id` from `GET /api/tours/{tourId}/departures` |
| `booking_id` | Payment and booking lookup | `data.id` from `POST /api/bookings` |
| `payment_id` | Mock payment success | `data.id` from `POST /api/payments` |

Use this header for protected requests:

```http
Authorization: Bearer {{access_token}}
```

## Test Accounts

No ADMIN, TOUR_GUIDE, or TOUR_MANAGER credentials are present in the source code or migrations. The registration API always creates a CUSTOMER with an inactive account and sends an email-verification token.

Use existing active accounts from the database for ADMIN and CUSTOMER testing. If no customer exists, register one:

```http
POST {{base_url}}/api/auth/register
Content-Type: application/json
```

```json
{
  "fullName": "Postman Customer",
  "email": "postman.customer@example.com",
  "password": "CustomerPass123"
}
```

The new customer is initially inactive and cannot log in until email verification is completed. Registration cannot create an ADMIN account.

## Test Execution Order

1. Login with an existing ADMIN account and save `admin_access_token`.
2. Login with an active CUSTOMER account and save `customer_access_token`.
3. List categories and save `category_id`.
4. Create a tour as ADMIN and save `tour_id`.
5. Update or inspect the tour as needed.
6. Obtain an existing future `OPEN` departure with remaining capacity and save `departure_id`.
7. Create a booking as CUSTOMER and save `booking_id`.
8. Retrieve the booking to verify `PENDING_PAYMENT`.
9. Create a mock payment and save `payment_id`.
10. Simulate payment success.
11. Verify the returned booking is `CONFIRMED`.

There is no departure-creation API in the current controllers. A departure must already exist in the database or be created through tooling outside this API set.

# Authentication

## TC-AUTH-001 — Register CUSTOMER

### Request

```http
POST {{base_url}}/api/auth/register
```

Authorization: No authentication

### Request Body

```json
{
  "fullName": "Postman Customer",
  "email": "postman.customer@example.com",
  "password": "CustomerPass123"
}
```

### Expected Result

HTTP Status: `201`

Response: `ApiResponse<RegisterResponse>` with `data.id`, `data.fullName`, `data.email`, `data.role`, and `data.active`.

The registered role is `CUSTOMER`; the account starts inactive.

## TC-AUTH-002 — Login

### Request

```http
POST {{base_url}}/api/auth/login
Content-Type: application/json
```

Authorization: No authentication

```json
{
  "email": "existing.active.user@example.com",
  "password": "ExistingPassword123"
}
```

### Expected Result

HTTP Status: `200`

Response: `ApiResponse<LoginResponse>` containing `data.accessToken`, `data.refreshToken`, and `data.user`.

Use `data.accessToken` as `{{access_token}}`.

## TC-AUTH-003 — Verify Email

### Request

```http
GET {{base_url}}/api/auth/verify-email?token={{verification_token}}
```

Authorization: No authentication

### Request Body

No request body.

### Expected Result

HTTP Status: `200` with `ApiResponse<Void>`.

The token must be a real token received through the configured email flow.

## TC-AUTH-004 — Resend Verification

### Request

```http
POST {{base_url}}/api/auth/resend-verification
Content-Type: application/json
```

Authorization: No authentication

```json
{
  "email": "postman.customer@example.com"
}
```

### Expected Result

HTTP Status: `200` with `ApiResponse<Void>`.

## TC-AUTH-005 — Forgot Password

### Request

```http
POST {{base_url}}/api/auth/forgot-password
Content-Type: application/json
```

Authorization: No authentication

```json
{
  "email": "existing.user@example.com"
}
```

### Expected Result

HTTP Status: `200` with raw `AuthenticationResponse`, not `ApiResponse<T>`.

## TC-AUTH-006 — Reset Password

### Request

```http
POST {{base_url}}/api/auth/reset-password
Content-Type: application/json
```

Authorization: No authentication

```json
{
  "token": "{{password_reset_token}}",
  "newPassword": "NewPassword123"
}
```

### Expected Result

HTTP Status: `200` with raw `AuthenticationResponse`, not `ApiResponse<T>`.

# Category

## TC-CAT-001 — List Categories

### Request

```http
GET {{base_url}}/api/categories
```

Authorization: No authentication

### Request Body

No request body.

### Expected Result

HTTP Status: `200`.

Response: `ApiResponse<List<CategoryResponse>>`.

```json
{
  "success": true,
  "status": 200,
  "code": "CATEGORIES_FOUND",
  "message": "Categories retrieved successfully",
  "data": [
    {
      "id": 1,
      "name": "Adventure"
    }
  ]
}
```

# Tour

Tour statuses are `DRAFT`, `ACTIVE`, `INACTIVE`, and `CANCELED`.

## TC-TOUR-001 — List/Search Public Tours

### Request

```http
GET {{base_url}}/api/tours?page=0&size=12&sort=createdAt,desc&keyword=beach&placeId={{place_id}}&departureDate=2026-12-20&categoryId={{category_id}}&minPrice=100.00&maxPrice=5000.00
```

Authorization: No authentication

### Request Body

No request body.

### Expected Result

HTTP Status: `200`.

Response: `ApiResponse<Page<TourCardResponse>>` containing only `ACTIVE` tours. Filters are optional and combined when supplied. The representative image is the first image by ascending image ID for each returned tour.

## TC-TOUR-002 — Get Public Tour Detail

### Request

```http
GET {{base_url}}/api/tours/{{tour_id}}
```

Authorization: No authentication

### Request Body

No request body.

### Expected Result

HTTP Status: `200`.

Response: `ApiResponse<TourDetailResponse>` with tour fields, category, images, itinerary places, and selectable open departures with remaining capacity.

## TC-TOUR-003 — List Selectable Departures

### Request

```http
GET {{base_url}}/api/tours/{{tour_id}}/departures
```

Authorization: No authentication

### Request Body

No request body.

### Expected Result

HTTP Status: `200`.

Response: `ApiResponse<List<DepartureResponse>>`. Only `OPEN` departures with remaining capacity are returned.

## TC-TOUR-004 — Create Tour

### Request

```http
POST {{base_url}}/api/tours
Authorization: Bearer {{admin_access_token}}
Content-Type: application/json
```

```json
{
  "tourCode": "TOUR-POSTMAN-001",
  "title": "Postman Demo Tour",
  "description": "Tour created for API testing",
  "price": 2500000.00,
  "durationDays": 3,
  "categoryId": {{category_id}}
}
```

### Expected Result

HTTP Status: `201`.

Response: `ApiResponse<TourManagementResponse>` with a server-generated `id`, `createdAt`/`updatedAt` not exposed, and status `DRAFT`.

Authorization: ADMIN only. CUSTOMER, TOUR_GUIDE, TOUR_MANAGER, and unauthenticated requests are rejected.

## TC-TOUR-005 — Update Tour

### Request

```http
PUT {{base_url}}/api/tours/{{tour_id}}
Authorization: Bearer {{admin_access_token}}
Content-Type: application/json
```

```json
{
  "tourCode": "TOUR-POSTMAN-001",
  "title": "Updated Postman Demo Tour",
  "description": "Updated tour description",
  "price": 2750000.00,
  "durationDays": 4,
  "categoryId": {{category_id}},
  "status": "DRAFT"
}
```

### Expected Result

HTTP Status: `200`.

Response: `ApiResponse<TourManagementResponse>`.

## TC-TOUR-006 — Delete or Deactivate Tour

### Request

```http
DELETE {{base_url}}/api/tours/{{tour_id}}
Authorization: Bearer {{admin_access_token}}
```

### Request Body

No request body.

### Expected Result

HTTP Status: `200`.

If the tour has no departures, it is physically deleted and the response code is `TOUR_DELETED`. If it has departures, it is changed to `INACTIVE` and the response code is `TOUR_DEACTIVATED`.

## Tour Management Negative Cases

| Test | Request change | Expected status | Expected code/message |
| --- | --- | --- | --- |
| TOUR-NEG-001 | Omit `title` from create/update | 400 | `VALIDATION_ERROR`; `Invalid request` |
| TOUR-NEG-002 | Set `price` to `-1` | 400 | `VALIDATION_ERROR`; price validation message |
| TOUR-NEG-003 | Set `durationDays` to `0` | 400 | `VALIDATION_ERROR`; duration validation message |
| TOUR-NEG-004 | Use an unknown `categoryId` | 404 | `NOT_FOUND`; `Category not found` |
| TOUR-NEG-005 | Reuse an existing `tourCode` | 409 | `TOUR_CODE_EXISTS`; `Tour code already exists` |
| TOUR-NEG-006 | Update or delete an unknown tour ID | 404 | `NOT_FOUND`; `Tour not found` |
| TOUR-NEG-007 | Send an unsupported `status` enum value | 400 | `VALIDATION_ERROR` or framework parsing error; exact message implementation-dependent |

## Authentication Negative Cases

| Test | Request | Expected status | Expected code/message |
| --- | --- | --- | --- |
| AUTH-NEG-001 | Register an email already in use | 409 | `EMAIL_ALREADY_EXISTS`; `Email is already registered` |
| AUTH-NEG-002 | Login with invalid credentials | 401 | `INVALID_CREDENTIALS`; `Invalid email or password` |
| AUTH-NEG-003 | Submit invalid registration/login fields | 400 | `VALIDATION_ERROR`; `Invalid request` |

# Booking

## TC-BOOK-001 — Create Booking

### Request

```http
POST {{base_url}}/api/bookings
Authorization: Bearer {{customer_access_token}}
Content-Type: application/json
```

```json
{
  "tourDepartureId": {{departure_id}},
  "childQuantity": 1,
  "ticketQuantity": 2
}
```

### Expected Result

HTTP Status: `201`.

Response: `ApiResponse<BookingResponse>` with status `PENDING_PAYMENT`. The bill is created in the same transaction. Price is calculated server-side as `tour.price × ticketQuantity`.

## TC-BOOK-002 — Get Owned Booking

### Request

```http
GET {{base_url}}/api/bookings/{{booking_id}}
Authorization: Bearer {{customer_access_token}}
```

### Request Body

No request body.

### Expected Result

HTTP Status: `200` with `ApiResponse<BookingResponse>`.

## Booking Negative Cases

| Test | Request change | Expected status | Expected code/message |
| --- | --- | --- | --- |
| BOOK-NEG-001 | Omit `tourDepartureId` | 400 | `VALIDATION_ERROR`; message from validation: `tourDepartureId is required` |
| BOOK-NEG-002 | Set `ticketQuantity` to `0` | 400 | `VALIDATION_ERROR`; `ticketQuantity must be greater than 0` |
| BOOK-NEG-003 | Set `childQuantity` to `-1` | 400 | `VALIDATION_ERROR`; child quantity validation message |
| BOOK-NEG-004 | Set `childQuantity` greater than `ticketQuantity` | 400 | `VALIDATION_ERROR`; `childQuantity must not exceed ticketQuantity` |
| BOOK-NEG-005 | Use an unknown departure ID | 404 | `NOT_FOUND`; `Departure not found` or implementation-dependent if the service boundary changes |
| BOOK-NEG-006 | Use a non-OPEN departure | 409 | `DEPARTURE_NOT_BOOKABLE`; `Departure is not open` |
| BOOK-NEG-007 | Request more capacity than remains | 409 | `DEPARTURE_FULL`; `Departure does not have enough capacity` |

# Payment / Mock Payment

## TC-PAY-001 — Create Mock Payment

### Request

```http
POST {{base_url}}/api/payments
Authorization: Bearer {{customer_access_token}}
Content-Type: application/json
```

```json
{
  "bookingId": {{booking_id}},
  "paymentMethod": "MOCK"
}
```

`paymentMethod` is optional in the request DTO and is ignored by the service; the stored method is set to `MOCK`.

### Expected Result

HTTP Status: `201`.

Response: `ApiResponse<PaymentResponse>` with `status: "PENDING"`, the booking bill ID, and the bill amount.

## TC-PAY-002 — Simulate Payment Success

### Request

```http
POST {{base_url}}/api/payments/{{payment_id}}/simulate-success
Authorization: Bearer {{customer_access_token}}
```

### Request Body

No request body.

### Expected Result

HTTP Status: `200`.

Response: `ApiResponse<PaymentConfirmationResponse>` containing:

- booking with status `CONFIRMED`
- tour information
- departure information
- bill information
- payment with status `PAID`, method `MOCK`, and populated `paidAt`

## Payment Negative Cases

| Test | Request | Expected status | Expected code/message |
| --- | --- | --- | --- |
| PAY-NEG-001 | Unknown payment ID | 404 | `NOT_FOUND`; `Payment not found` |
| PAY-NEG-002 | Simulate an already-paid payment | 409 | `PAYMENT_STATE_CONFLICT`; `Only pending payments can be paid` |
| PAY-NEG-003 | Create payment for a confirmed booking | 409 | `BOOKING_STATE_CONFLICT`; `Booking is not awaiting payment` |
| PAY-NEG-004 | Omit `bookingId` | 400 | `VALIDATION_ERROR` |
| PAY-NEG-005 | Use another customer’s payment | 404 | `NOT_FOUND`; ownership lookup does not expose the booking |

# Authorization Tests

## Tour Management

The current security configuration uses `hasRole("ADMIN")` for POST, PUT, and DELETE tour paths.

For each of `TC-TOUR-004`, `TC-TOUR-005`, and `TC-TOUR-006`, repeat the request with:

| Identity | Expected result |
| --- | --- |
| ADMIN token | Allowed: 201/200 |
| CUSTOMER token | 403, `ACCESS_DENIED` |
| TOUR_GUIDE token | 403, `ACCESS_DENIED` |
| TOUR_MANAGER token | 403, `ACCESS_DENIED` |
| No Authorization header | 401, `UNAUTHORIZED` |

Booking and payment requests require authentication but do not have an explicit role restriction. Public tour and category GET requests do not require authentication.

# State Transitions

| Operation | Actual transition |
| --- | --- |
| Tour creation | No client status accepted; new tour becomes `DRAFT` |
| Tour update | Directly accepts one of `DRAFT`, `ACTIVE`, `INACTIVE`, `CANCELED`; no additional transition restriction exists |
| Tour delete with departures | Existing status becomes `INACTIVE` |
| Booking creation | Booking becomes `PENDING_PAYMENT` |
| Mock payment success | Payment `PENDING` → `PAID`; booking `PENDING_PAYMENT` → `CONFIRMED` |

Booking cancellation is available through `POST /api/bookings/{id}/cancel` for the authenticated booking owner.
There is no implemented booking completion, refund, or payment retry endpoint.

# Data Dependency Map

| Variable | Created by | Used by |
| --- | --- | --- |
| `access_token` | `POST /api/auth/login` | Any authenticated request |
| `admin_access_token` | `POST /api/auth/login` using an existing ADMIN | Tour POST/PUT/DELETE |
| `customer_access_token` | `POST /api/auth/login` using an active CUSTOMER | Booking/payment APIs |
| `category_id` | `GET /api/categories` | Tour POST/PUT |
| `tour_id` | `POST /api/tours` or existing database data | Tour GET/PUT/DELETE and departure listing |
| `departure_id` | Existing database data exposed by `GET /api/tours/{tourId}/departures` | Booking POST |
| `booking_id` | `POST /api/bookings` | Booking GET and payment POST |
| `payment_id` | `POST /api/payments` | Payment simulation POST |
| `bill_id` | Created internally with booking; returned in payment responses | Payment response verification |

# Implementation Discrepancies

## Payment endpoint shape

Documented/requested by some prior API descriptions:

```text
POST /api/bookings/{bookingId}/payment
```

Implemented:

```text
POST /api/payments
POST /api/payments/{id}/simulate-success
```

Impact on Postman testing: use the implemented `/api/payments` endpoints. Do not send requests to `/api/bookings/{bookingId}/payment`.

## Bill API

Documented conceptually as part of the booking flow.

Implemented: no Bill controller or standalone Bill endpoint. Bills are created internally during `POST /api/bookings` and returned as part of payment confirmation.

Impact on Postman testing: there is no standalone Bill request to execute.

## Departure creation

Documented in security comments as an admin capability.

Implemented: no departure controller or departure creation endpoint exists in the current source.

Impact on Postman testing: departures must already exist in the database.

## Authentication response consistency

Documented convention: all endpoints return `ApiResponse<T>`.

Implemented: `forgot-password` and `reset-password` return raw `AuthenticationResponse`; other inspected module endpoints use `ApiResponse<T>`.

Impact on Postman testing: expect the raw `{ "message": "..." }` shape for those two endpoints.

## Tour Manager authorization

Implemented: Tour Management POST/PUT/DELETE endpoints require ADMIN only. `TOUR_MANAGER` is not authorized by the current security configuration.

Impact on Postman testing: use an ADMIN token for tour management; a TOUR_MANAGER token should receive 403.

# Implementation Notes / Issues Found

- No ADMIN or TOUR_MANAGER credentials are supplied by source code or migrations.
- Registration creates only inactive CUSTOMER accounts, so an existing active account or separate database setup is required for authenticated testing.
- The security configuration contains a public Stripe webhook matcher, but no Stripe webhook controller is implemented. No Stripe request should be tested.
- The payment flow is mock-only. No Stripe PaymentIntent or Checkout Session is used.
- `GET /api/tours/{tourId}/departures` and tour detail expose only OPEN departures with remaining capacity.

# Test Summary

Total APIs analyzed: 17

Total positive test cases: 17

Total negative/validation test cases: 22

Total authorization test cases: 15

Total state-transition test cases: 5

## API Classification

### APIs requiring ADMIN

- `POST /api/tours`
- `PUT /api/tours/{id}`
- `DELETE /api/tours/{id}`

### APIs requiring authentication

- `POST /api/bookings`
- `GET /api/bookings/{id}`
- `POST /api/payments`
- `POST /api/payments/{id}/simulate-success`

### Public APIs

- All `/api/auth/**` endpoints
- `GET /api/categories`
- `GET /api/tours`
- `GET /api/tours/{id}`
- `GET /api/tours/{tourId}/departures`

### APIs that modify persistent data

- `POST /api/auth/register`
- `POST /api/auth/resend-verification`
- `POST /api/auth/forgot-password`
- `POST /api/auth/reset-password`
- `POST /api/tours`
- `PUT /api/tours/{id}`
- `DELETE /api/tours/{id}`
- `POST /api/bookings`
- `POST /api/payments`
- `POST /api/payments/{id}/simulate-success`

### APIs with dependencies

```text
Login → access token
Categories → category_id
Tour create → tour_id
Existing open departure → departure_id
Booking create → booking_id and internal bill
Payment create → payment_id
Payment simulation → confirmed booking and paid payment
```
