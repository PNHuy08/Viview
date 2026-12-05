# Tour Booking System

## 1. Project Overview

This repository is an initial monorepo scaffold for a Tour Booking System. It separates planned backend, frontend, and Docker areas, but currently contains no application source code, build descriptors, frontend package files, or runtime configuration.

The directory names indicate a planned Java/Spring backend, Next.js/TypeScript frontend, and Docker support for frontend, backend, and MySQL. Those technologies are not verifiable from dependencies or source files yet. This guide distinguishes verified files from responsibilities inferred from the scaffold.

## 2. Repository Structure

```text
D:\H10+\
├── booking-tour-backend/
│   └── src/{main/{java/com/tourbooking,resources},test/{java/com/tourbooking,resources}}/
├── booking-tour-frontend/
│   ├── public/
│   └── src/{app,components,features,lib,styles,types}/
├── docker/{backend,frontend,mysql/init}/
├── docker-compose.yml
└── README.md
```

The previous README contained only `# mini-project-booking-tour`; it has been replaced with this source-based guide. `.gitignore`, `.gitattributes`, and `.editorconfig` are not present.

## 3. Backend Structure

```text
booking-tour-backend/src/main/java/com/tourbooking/
├── presentation/
│   ├── {user,role,tour,category,place,departure,booking,review,payment,bill,
│   │    notification,audit,systemsetting}/dto/{request,response}/
│   └── security/
├── application/{user,role,tour,category,place,departure,booking,review,payment,bill,
│               notification,audit,systemsetting}/
├── domain/{user,role,tour,category,place,departure,booking,review,payment,bill,
│           notification,audit,systemsetting}/
└── infrastructure/
    ├── config/
    ├── security/
    ├── integration/{stripe,external}/
    └── persistence/{jpa,mysql,repository}/
```

All listed backend directories currently contain only `.gitkeep`. There are no Java files, package declarations, imports, controllers, DTOs, services, entities, repositories, configuration classes, or tests.

### `booking-tour-backend/src/main/java/com/tourbooking`

Root Java namespace for the planned backend. It contains only the four layer roots and feature folders. Dependency direction is **Insufficient data to verify** because no Java code exists.

### `presentation`

Intended presentation layer for REST controllers, request/response DTOs, and validation boundaries. It contains feature folders for user, role, tour, category, place, departure, booking, review, payment, bill, notification, audit, and system setting; each has `dto/request` and `dto/response`. `security` also exists. No concrete controller or DTO exists. It should not contain JPA, SQL, or Stripe implementation details.

### `application`

Intended application layer for feature use cases, application services, orchestration, and interfaces. It contains empty folders for the same 14 business features. For example, `application/booking/` is scaffolded for booking use cases, but no use case exists. Controllers, transport DTOs, JPA, SQL, and Stripe code do not belong here.

### `domain`

Intended domain layer for entities/domain models, business rules, value objects, and domain behavior. It contains empty folders for the same 14 features. No entity, domain service, enum, value object, rule, or repository interface exists; database mappings are **Insufficient data to verify**. The intended domain boundary should not depend on Spring MVC, JPA, MySQL, Docker, or Stripe, but code does not yet enforce this.

### `infrastructure`

Intended technical-adapter layer:

- `config/` — technical configuration placeholder.
- `security/` — JWT/Spring Security implementation placeholder.
- `integration/stripe/` — Stripe and webhook placeholder.
- `integration/external/` — other external clients placeholder.
- `persistence/jpa/` — JPA/Hibernate adapter placeholder.
- `persistence/mysql/` — MySQL-specific implementation placeholder.
- `persistence/repository/` — repository implementation placeholder.

All are empty. No configuration class, JPA mapping, Spring Data repository, MySQL access, Stripe client, webhook handler, or external client exists. Intended infrastructure dependency direction is not source-verified.

`presentation/security/` and `infrastructure/security/` are separate empty security locations. A root-level `security` package and a `common` package do not exist.

`booking-tour-backend/src/main/resources/` contains only `.gitkeep`; no Spring properties/YAML, profiles, migrations, static resources, or templates exist. `booking-tour-backend/src/test/java/com/tourbooking/` and `booking-tour-backend/src/test/resources/` also contain only `.gitkeep`.

`booking-tour-backend/pom.xml` is absent. Maven, Java, Spring Boot, Spring Security, JWT, JPA, Hibernate, MySQL, Stripe, OpenAPI, validation, and test dependencies cannot be verified.

## 4. Frontend Structure

```text
booking-tour-frontend/
├── public/
└── src/
    ├── app/
    │   ├── (auth)/{login,register}/
    │   ├── (customer)/{account,bookings,notifications,payments}/
    │   ├── (public)/{departures,reviews,tours}/
    │   └── admin/
    ├── components/{layout,shared,ui}/
    ├── features/{account,admin,auth,bookings,departures,notifications,payments,reviews,tours}/
    ├── lib/{api,auth,config,utils}/
    ├── styles/
    └── types/
```

All frontend directories contain only `.gitkeep`. No `.tsx`, `.ts`, CSS, API client, hook, provider, or configuration file exists.

`booking-tour-frontend/src/app/` is the intended Next.js App Router tree. No `page.tsx`, `layout.tsx`, `loading.tsx`, or `error.tsx` exists. Parenthesized `(auth)`, `(customer)`, and `(public)` folders are Next.js route groups: they organize routes without adding the group name to the URL. Thus `(auth)/login` is intended to map to `/login`, not `/auth/login`; this is a framework convention, not behavior verified by current code.

Route names indicate intended login/register, customer account/bookings/notifications/payments, public departures/reviews/tours, and admin areas. They are placeholders only.

- `src/components/{layout,shared,ui}/` — intended reusable components; empty.
- `src/features/` — intended feature-specific UI/state/helpers for account, admin, auth, bookings, departures, notifications, payments, reviews, and tours; empty.
- `src/lib/api/` — API clients; `auth/` — frontend auth helpers; `config/` — config access; `utils/` — shared helpers; all empty.
- `src/styles/`, `src/types/`, and `public/` — intended styles, shared types, and static assets; empty.

`booking-tour-frontend/package.json`, `next.config.*`, `tsconfig.json`, ESLint, Prettier, provider, and environment files are absent. Frontend versions and conventions cannot be verified.

## 5. Docker Structure

```text
docker/
├── backend/Dockerfile
├── frontend/Dockerfile
└── mysql/init/.gitkeep
```

Both Dockerfiles are comment-only scaffolds saying build/runtime instructions will be added later; neither builds or runs anything. `docker/mysql/init/` has no initialization scripts, schema, seed data, or configuration.

`docker-compose.yml` declares:

| Service | Current configuration |
|---|---|
| `frontend` | Build context `./frontend`; Dockerfile `../docker/frontend/Dockerfile`. |
| `backend` | Build context `./backend`; Dockerfile `../docker/backend/Dockerfile`. |
| `mysql` | Image `mysql:8.0`. |

No credentials, ports, volumes, health checks, explicit networks, initialization mounts, or application environment variables are configured. Application connectivity is therefore not implemented or verifiable. Stripe, JWT, Spring Security, and Swagger are not containers; Stripe is not referenced in current files. Production support is **Insufficient data to verify**.

## 6. Architecture Overview

The scaffold expresses this intended, not implemented, flow:

```text
Frontend → Presentation → Application → Domain → Infrastructure → MySQL/external services
```

No source files, package declarations, imports, build descriptors, or executable configuration exist, so actual dependency direction, circular dependencies, and architectural violations cannot be verified.

The supplied concepts (`users`, `user_roles`, `permissions`, `role_permissions`, `tours`, `tour_categories`, `places`, `tour_details`, `tour_departures`, `bookings`, `reviews`, `tour_images`, `bills`, `payments`, `notifications`, `audit_logs`, and `system_settings`) have no entity, migration, schema, repository, or persistence implementation. Their intended backend locations are matching `domain`, `application`, and `presentation` feature folders, with shared persistence placeholders under `infrastructure/persistence/{jpa,mysql,repository}`.

## 7. Feature-to-Folder Mapping

These are verified directories, not implemented features.

| Feature | Backend | Frontend | Infrastructure |
|---|---|---|---|
| Authentication | `presentation/security` | `src/app/(auth)`, `src/features/auth`, `src/lib/auth` | `infrastructure/security` |
| User | `presentation/user`, `application/user`, `domain/user` | `src/features/account` | Shared persistence placeholders |
| Tour | Matching backend feature folders | `src/app/(public)/tours`, `src/features/tours` | `infrastructure/persistence/*` |
| Category / Place | Matching backend feature folders | No matching folder | `infrastructure/persistence/*` |
| Departure | Matching backend feature folders | `src/app/(public)/departures`, `src/features/departures` | `infrastructure/persistence/*` |
| Booking | Matching backend feature folders | `src/app/(customer)/bookings`, `src/features/bookings` | `infrastructure/persistence/*` |
| Payment | Matching backend feature folders | `src/app/(customer)/payments`, `src/features/payments` | `infrastructure/integration/stripe`, persistence placeholders |
| Bill | Matching backend feature folders | No bill-specific folder | `infrastructure/persistence/*` |
| Review | Matching backend feature folders | `src/app/(public)/reviews`, `src/features/reviews` | `infrastructure/persistence/*` |
| Notification | Matching backend feature folders | `src/app/(customer)/notifications`, `src/features/notifications` | `infrastructure/persistence/*` |
| Audit / system setting | Matching backend feature folders | No matching folder | `infrastructure/persistence/*` |
| Admin | No backend `admin` package | `src/app/admin`, `src/features/admin` | No admin-specific folder |

## 8. Where Should I Put My Code?

| Task | Existing placement |
|---|---|
| REST endpoint | `booking-tour-backend/src/main/java/com/tourbooking/presentation/<feature>/` |
| Request/response DTO | `presentation/<feature>/dto/request/` or `dto/response/` |
| Validation | Relevant presentation DTO boundary; no validation package exists. |
| Application use case | `application/<feature>/` |
| Domain entity/business rule | `domain/<feature>/` |
| Repository interface | No dedicated interface folder exists; convention is **Insufficient data to verify**. |
| JPA/MySQL implementation | `infrastructure/persistence/jpa/`, `mysql/`, or `repository/`; all empty. |
| Stripe/webhook | `infrastructure/integration/stripe/` |
| JWT/security | `infrastructure/security/`; presentation security work under `presentation/security/` |
| Customer page | `booking-tour-frontend/src/app/(customer)/` plus relevant `src/features/<feature>/` |
| Admin page | `booking-tour-frontend/src/app/admin/` plus `src/features/admin/` |
| Reusable React component | `booking-tour-frontend/src/components/ui/`, `shared/`, or `layout/` |
| API client | `booking-tour-frontend/src/lib/api/` |
| Custom hook | No `hooks` directory exists; convention is **Insufficient data to verify**. |
| Shared TypeScript type | `booking-tour-frontend/src/types/` |
| Docker configuration | `docker/backend/`, `docker/frontend/`, `docker/mysql/init/`, or `docker-compose.yml`. |

## 9. Configuration

- `booking-tour-backend/pom.xml` is absent; Maven and Spring dependencies are unverified.
- `booking-tour-backend/src/main/resources/` has no application properties/YAML, profiles, migrations, or static resources.
- `booking-tour-frontend/package.json`, `next.config.*`, and `tsconfig.json` are absent.
- No ESLint, Prettier, editor, environment, provider, or API configuration files exist.
- Compose declares three services; Dockerfiles are comment-only.
- MySQL is referenced as `mysql:8.0`, but credentials, persistence, initialization, and connectivity settings are absent.

No secret values are documented or exposed.

## 10. Development Notes

- The backend has four planned layer roots: `presentation`, `application`, `domain`, and `infrastructure`.
- Backend features are scaffolded across the first three layers, with request/response DTO directories under presentation.
- Security is represented by empty presentation and infrastructure directories; no root-level `security` or `common` package exists.
- The frontend has planned App Router route groups `(auth)`, `(customer)`, `(public)`, and `admin`.
- The database design is not represented by migrations, entities, repositories, or schema files.
- No implementation architecture or dependency flow can be verified yet. “Intended” descriptions come from directory placement only; “Insufficient data to verify” means no supporting repository evidence exists.

