# Local Price Watch: Implementation Plan

## 1. Project Summary

Local Price Watch is a self-healing product monitoring application for a niche or regional e-commerce website. It uses Bright Data Scraper Studio to discover product pages, extract structured product data, detect failed or incomplete extraction, repair the scraper, and continue supplying data without changing the downstream application.

The application will provide a Next.js dashboard for monitoring products, price history, scraper health, and healing events. A TypeScript backend will trigger Bright Data collectors, validate returned data, store snapshots, detect anomalies, and coordinate healing and retry workflows.

### Primary Goal

Prove that a scraper can survive a website layout change while keeping the same Bright Data Collector ID and preserving the data contract used by the dashboard.

### Target Data

Each product record should contain:

- Product name
- Current price and currency
- Availability or stock status
- Product URL
- Image URL, when publicly available
- Category, when available
- Rating and review count, when available
- Scrape timestamp
- Source website

### Success Criteria

- [ ] A Bright Data scraper is created from the coding agent and returns a `c_*` Collector ID.
- [ ] The scraper collects publicly available product data from a qualifying niche website.
- [ ] The backend validates and stores normalized product snapshots.
- [ ] The Next.js dashboard displays products, price changes, and scraper health.
- [ ] Missing or invalid extraction results trigger a health failure.
- [ ] A healing workflow repairs the scraper and reruns the same Collector ID.
- [ ] The repository contains reproducible setup, testing, and demo instructions.
- [ ] No credentials, API tokens, personal data, paywalled data, or login-protected data are committed.

---

## 2. Proposed Technology Stack

### Web Application

- Next.js with App Router
- TypeScript with strict mode
- Tailwind CSS
- Recharts for price-history and health charts
- Server Components for initial data loading
- Client Components only for interactive filters, charts, and manual actions

### Backend

- Node.js and TypeScript
- Next.js Route Handlers for dashboard-facing APIs
- A separate worker command for scheduled collection and healing workflows
- Zod for environment and scraper-output validation
- Structured JSON logging

### Data Layer

- PostgreSQL for deployed environments
- Prisma ORM and migrations
- Local PostgreSQL through Docker, or a hosted provider such as Supabase or Neon

SQLite is acceptable for an early prototype, but PostgreSQL is preferred because scheduled workers and deployed web instances may write concurrently.

### Scraping and Automation

- Bright Data Scraper Studio
- Bright Data CLI for scraper creation, execution, and healing
- Bright Data Collector API for production triggers
- GitHub Actions cron for scheduled jobs
- Vercel for the Next.js application

### Quality and Delivery

- ESLint and Prettier
- Vitest for unit and service tests
- Playwright for critical dashboard flows
- GitHub Actions for linting, type checking, tests, and scheduled collection

---

## 3. System Architecture

```text
Public niche store
       |
       v
Bright Data Scraper Studio
  Discovery Collector + PDP Collector
       |
       v
Collection worker
  trigger -> poll -> validate -> normalize
       |
       +---- invalid result ----> health check -> heal -> rerun
       |
       v
PostgreSQL
  products, snapshots, runs, healing events
       |
       v
Next.js API and Server Components
       |
       v
Dashboard, alerts, price history, run health
```

### Repository Layout

```text
scrapper/
  plan.md
  README.md
  web/
    app/
    components/
    lib/
    prisma/
    public/
    tests/
  worker/
    src/
      bright-data/
      jobs/
      validation/
      storage/
    tests/
  scripts/
  docs/
  .env.example
```

The web and worker packages should share schemas and types through a small workspace package if duplication appears. Do not create a shared package prematurely; start with a single source of truth and extract it only when both applications need it.

---

## 4. Phase 0: Product Definition and Target Selection

- [ ] **Choose a qualifying source website.** Select one niche or regional e-commerce site containing only publicly available product information. Confirm that Bright Data does not already provide a pre-built scraper for it. Record the selected domain, why it is useful, and why its data is permitted.
- [ ] **Review the target site's access rules.** Check its terms, robots guidance, rate expectations, and whether any pages require authentication. Exclude login-protected, paywalled, restricted, or personal data.
- [ ] **Define the user problem.** Write a concise problem statement describing who needs price monitoring, what decisions the data supports, and why existing manual checks are insufficient.
- [ ] **Select an MVP category.** Restrict the first scraper to one stable product category containing enough products to demonstrate discovery, price history, and layout healing.
- [ ] **Capture example pages.** Record one category URL and at least three representative product URLs, including edge cases such as sale prices or out-of-stock products.
- [ ] **Define the product schema.** Finalize required, optional, and nullable fields. Specify normalized types, currency handling, canonical URLs, timestamps, and how sale prices are represented.
- [ ] **Define extraction-quality thresholds.** Establish rules such as: at least 90% of rows have names and prices, no negative prices, URLs belong to the selected domain, and an unexpected 50% row-count drop is unhealthy.

### Phase 0 Checkpoint

- [ ] **Checkpoint: target approved.** The target is public, useful, not covered by a pre-built Bright Data scraper, and represented by documented sample URLs and an agreed data contract.

---

## 5. Phase 1: Project Foundation

- [ ] **Create the workspace structure.** Add the Next.js web application, worker package, scripts, documentation folder, and root workspace configuration under `scrapper/`.
- [ ] **Configure TypeScript.** Enable strict mode, consistent module resolution, path aliases where useful, and shared compiler settings for web and worker packages.
- [ ] **Configure code quality.** Add ESLint, Prettier, package scripts, and import rules. Ensure generated files and build output are ignored.
- [ ] **Create environment templates.** Add `.env.example` with names and descriptions for database, Bright Data, application URL, and optional alert variables. Never include real secrets.
- [ ] **Add environment validation.** Validate required variables at startup with Zod and return clear errors without printing secret values.
- [ ] **Initialize Prisma and PostgreSQL.** Configure the datasource, create the initial schema, and document local and hosted database setup.
- [ ] **Add baseline commands.** Provide scripts for development, build, lint, type checking, unit tests, database migration, worker execution, and scheduled collection.
- [ ] **Create the initial README.** Include prerequisites, installation, environment setup, local database setup, development commands, and the current project status.

### Phase 1 Checkpoint

- [ ] **Checkpoint: clean local startup.** A new contributor can install dependencies, start PostgreSQL, apply migrations, run the web app and worker, and pass lint and type checking using only repository instructions.

---

## 6. Phase 2: Bright Data Scraper Studio Setup

- [ ] **Create a Bright Data account and apply credits.** Use the hackathon promotion without storing account information in the repository.
- [ ] **Authenticate the CLI.** Run `npx -p @brightdata/cli bdata login` from the coding-agent terminal and verify authentication.
- [ ] **Create the Discovery scraper.** Build a collector from the chosen category page that returns product URLs and enough metadata to identify each product.
- [ ] **Create the PDP scraper.** Build a collector that extracts the full product schema from each product detail page.
- [ ] **Record Collector IDs safely.** Store the `c_*` IDs in environment variables and document their purpose in `.env.example`. Collector IDs may be documented if permitted, but API credentials must remain secret.
- [ ] **Save scraper prompts.** Store the exact plain-language field descriptions and create commands in `docs/scraper-prompts.md` so judges can understand and reproduce the design.
- [ ] **Run representative samples.** Test normal products, sale products, unavailable products, missing ratings, and other identified edge cases.
- [ ] **Capture baseline fixtures.** Save sanitized example JSON responses for automated tests. Ensure fixtures contain no credentials or personal information.
- [ ] **Document the output contract.** Map every Bright Data response field to the normalized application field and state whether it is required, optional, or derived.

### Phase 2 Checkpoint

- [ ] **Checkpoint: real collection works.** At least one real create-and-run flow returns valid structured data, both Collector IDs are recorded through environment configuration, and the baseline output satisfies the quality threshold.

---

## 7. Phase 3: Database Design

- [ ] **Create the `Source` model.** Store the source name, domain, active status, category URL, Collector IDs, schedule, and timestamps.
- [ ] **Create the `Product` model.** Store a stable internal ID, source relationship, canonical URL, external key or URL hash, name, category, image URL, and latest known state.
- [ ] **Create the `ProductSnapshot` model.** Store immutable observations including price, currency, availability, rating, review count, and scraped timestamp.
- [ ] **Create the `ScrapeRun` model.** Store run type, Collector ID, start and finish times, status, row counts, validation summary, error category, and non-secret diagnostic details.
- [ ] **Create the `HealingEvent` model.** Store the failed run, reason, healing prompt, healing status, retry run, timestamps, and whether recovery succeeded.
- [ ] **Add uniqueness and indexes.** Prevent duplicate products by source and canonical URL, prevent duplicate snapshots where appropriate, and index price-history and recent-run queries.
- [ ] **Define retention behavior.** Preserve enough snapshots for charts and judging while documenting how old run payloads or verbose diagnostics can be removed.
- [ ] **Create and review migrations.** Generate an initial migration and confirm it applies to an empty database and a populated development database.
- [ ] **Seed development data.** Add a non-production seed with realistic products, snapshots, successful runs, failed runs, and healing events for UI development.

### Phase 3 Checkpoint

- [ ] **Checkpoint: persistence verified.** Seed data loads successfully, constraints reject duplicates or invalid relationships, and queries can retrieve current products, price history, run health, and healing events.

---

## 8. Phase 4: Backend Collection Pipeline

- [ ] **Implement the Bright Data client boundary.** Create one typed service responsible for triggering collectors, polling or receiving completion, parsing responses, handling timeouts, and translating provider errors.
- [ ] **Support production API triggers.** Use the Collector API for deployed worker runs. Keep CLI commands for creation, manual diagnosis, and healing workflows.
- [ ] **Implement safe retries.** Retry transient network and provider failures with capped exponential backoff and jitter. Do not retry schema or validation failures blindly.
- [ ] **Add request correlation.** Assign a run ID to every collection and include it in logs, database records, and healing events.
- [ ] **Validate raw responses.** Use Zod schemas to distinguish malformed provider responses from valid rows with missing extraction fields.
- [ ] **Normalize product data.** Parse prices safely, normalize currency codes, resolve canonical URLs, trim text, normalize availability values, and preserve null for genuinely unavailable optional fields.
- [ ] **Upsert products idempotently.** Re-running the same payload must update the current product state without creating duplicate products.
- [ ] **Store immutable snapshots.** Add a snapshot when observable values change, or according to the selected sampling policy, while avoiding accidental duplicates caused by retries.
- [ ] **Calculate price changes.** Compare new and previous snapshots and derive absolute and percentage changes for dashboard queries.
- [ ] **Implement discovery-to-PDP flow.** Trigger discovery, deduplicate URLs, apply a safe page/product limit, then invoke PDP extraction for each selected product.
- [ ] **Control concurrency and rate.** Add bounded concurrency so collection remains reliable and respectful of the target site.
- [ ] **Record run lifecycle.** Persist pending, running, succeeded, degraded, failed, healing, and recovered statuses with counts and timestamps.
- [ ] **Add structured logging.** Log machine-readable events without tokens, cookies, authorization headers, or full sensitive request objects.
- [ ] **Implement worker exit behavior.** Scheduled commands must exit non-zero on unrecovered failures so GitHub Actions visibly reports a failed run.

### Phase 4 Checkpoint

- [ ] **Checkpoint: end-to-end ingestion works.** A worker command triggers real collectors, validates output, updates products, writes snapshots and run metadata, handles repeat execution idempotently, and reports failures clearly.

---

## 9. Phase 5: Health Detection and Self-Healing

- [ ] **Implement field-level health checks.** Measure required-field completeness for product name, price, URL, and other selected fields.
- [ ] **Implement run-level health checks.** Detect empty output, malformed JSON, unusual row-count drops, excessive duplicate URLs, domain mismatches, and implausible prices.
- [ ] **Establish baseline comparisons.** Compare current metrics with recent successful runs while allowing legitimate inventory changes.
- [ ] **Classify failures.** Separate extraction breakage, network failure, provider failure, target blocking, database failure, and application bugs. Only likely extraction breakage should initiate healing.
- [ ] **Generate a focused healing prompt.** Include the broken fields, expected descriptions, sample affected URLs, previous quality metrics, and current symptoms without exposing secrets.
- [ ] **Integrate `bdata scraper heal`.** Execute healing through a controlled worker operation using the existing Collector ID and capture safe command results.
- [ ] **Add healing safeguards.** Limit healing attempts per run, prevent concurrent healing for the same collector, apply cooldowns, and require operator review after repeated failure.
- [ ] **Rerun after healing.** Trigger the same Collector ID, repeat all validation, and mark the event recovered only when thresholds pass.
- [ ] **Preserve downstream compatibility.** Confirm normalized application schemas and API responses remain unchanged before and after healing.
- [ ] **Provide a manual-heal command.** Allow an operator to supply a diagnosis from the terminal while reusing the same audit and retry pipeline.
- [ ] **Create a deterministic demo failure.** Use a controlled HTML fixture or documented scraper-field alteration to demonstrate breakage without damaging or manipulating the live target website.
- [ ] **Capture healing evidence.** Save before/after quality metrics, the unchanged Collector ID, timestamps, and sanitized output for the dashboard and demo video.

### Phase 5 Checkpoint

- [ ] **Checkpoint: self-healing proven.** A controlled extraction failure is detected, healing is invoked once, the same Collector ID successfully reruns, valid data resumes, and the dashboard contract remains unchanged.

---

## 10. Phase 6: Next.js Application

### Application Shell and Design

- [ ] **Create the application shell.** Add responsive navigation, source context, last-updated status, and clear system-health indicators.
- [ ] **Define the visual language.** Use a distinctive monitoring-console design rather than a generic admin template, while maintaining accessible contrast and readable data density.
- [ ] **Implement loading and error states.** Every route must provide useful skeletons, empty states, retry guidance, and non-technical error messages.
- [ ] **Implement responsive behavior.** Ensure product tables, charts, run details, and controls work on desktop and mobile screens.

### Overview Dashboard

- [ ] **Build summary metrics.** Display monitored products, changed prices, unavailable products, latest run status, extraction quality, and recovery count.
- [ ] **Build recent price-change cards.** Highlight meaningful increases and decreases with previous price, current price, percentage change, and source link.
- [ ] **Build collection-health history.** Chart successful, degraded, failed, and recovered runs over time.
- [ ] **Build extraction-quality visualization.** Show completeness percentages for required fields and make abrupt quality drops visually obvious.
- [ ] **Display recent healing events.** Summarize what broke, when healing ran, whether it recovered, and whether the Collector ID remained unchanged.

### Product Experience

- [ ] **Build the product table.** Include name, price, latest change, availability, category, last checked time, and source link.
- [ ] **Add search and filters.** Support text search, category, availability, price-change direction, and stale-product filters.
- [ ] **Add sorting and pagination.** Keep filtering and pagination server-driven when the dataset grows.
- [ ] **Build the product-detail page.** Display current data, product metadata, price history, availability history, source link, and snapshot timestamps.
- [ ] **Build price-history charts.** Handle missing observations and currency consistently, with accessible labels and useful tooltips.

### Operations Experience

- [ ] **Build the run-history page.** Display run status, duration, collector, discovered rows, valid rows, rejected rows, quality metrics, and recovery state.
- [ ] **Build the run-detail page.** Show sanitized diagnostics, validation failures, lifecycle events, and linked healing attempts.
- [ ] **Build the healing-event page.** Present before/after metrics, healing reason, sanitized prompt, retry outcome, and unchanged Collector ID evidence.
- [ ] **Add a manual collection action.** Trigger a backend job with authorization, loading state, duplicate-run protection, and clear completion feedback.
- [ ] **Add a guarded manual-heal action.** Require confirmation and an operator-supplied reason; do not expose arbitrary shell command execution through the browser.
- [ ] **Add freshness indicators.** Mark data stale when no successful run has occurred within the configured schedule window.

### Phase 6 Checkpoint

- [ ] **Checkpoint: dashboard tells the complete story.** A judge can understand what is monitored, inspect price history, identify scraper failure, and verify successful self-healing without reading backend logs.

---

## 11. Phase 7: API Design

- [ ] **Implement `GET /api/summary`.** Return dashboard metrics and recent health information using a stable typed response.
- [ ] **Implement `GET /api/products`.** Support validated search, filters, sorting, and pagination.
- [ ] **Implement `GET /api/products/:id`.** Return current product data and bounded price-history points.
- [ ] **Implement `GET /api/runs`.** Return paginated collection runs and high-level validation metrics.
- [ ] **Implement `GET /api/runs/:id`.** Return one run with safe diagnostics and linked healing events.
- [ ] **Implement `GET /api/healing-events`.** Return a chronological recovery audit trail.
- [ ] **Implement `POST /api/runs`.** Trigger a collection job with authentication, input validation, idempotency protection, and rate limiting.
- [ ] **Implement `POST /api/healing-events`.** Request controlled manual healing with authentication and an audit reason.
- [ ] **Standardize API errors.** Return a consistent error code, safe message, optional field details, and request correlation ID.
- [ ] **Protect operational endpoints.** Use an application secret or authenticated admin session and deny public execution of scraper or healing jobs.

### Phase 7 Checkpoint

- [ ] **Checkpoint: API contract verified.** All endpoints validate input, return documented typed responses, hide provider secrets, and prevent unauthorized operational actions.

---

## 12. Phase 8: Scheduling and Notifications

- [ ] **Create a scheduled worker command.** Add one non-interactive command that executes collection, validation, persistence, optional healing, and final status reporting.
- [ ] **Create a GitHub Actions cron workflow.** Run the worker on the selected schedule and support manual `workflow_dispatch` execution for judging.
- [ ] **Configure workflow secrets.** Store database and Bright Data values in GitHub repository secrets, never in workflow files or logs.
- [ ] **Prevent overlapping runs.** Use GitHub Actions concurrency and a database lock so two scheduled runs cannot process the same source simultaneously.
- [ ] **Archive safe diagnostics.** Upload sanitized run summaries as short-lived workflow artifacts when useful for debugging.
- [ ] **Add failure notification.** Send a Discord, Slack, or email notification for unrecovered failures, including a dashboard link and run ID but no secrets.
- [ ] **Add recovery notification.** Notify when a failed scraper heals successfully, emphasizing the unchanged Collector ID and restored row quality.

### Phase 8 Checkpoint

- [ ] **Checkpoint: unattended operation verified.** A manually dispatched GitHub Actions run completes collection and persistence, concurrent execution is blocked, and failure or recovery notifications contain actionable safe information.

---

## 13. Phase 9: Testing Strategy

### Unit Tests

- [ ] **Test price parsing.** Cover currency symbols, separators, sale prices, decimals, missing prices, malformed values, and unsupported formats.
- [ ] **Test URL normalization.** Cover relative URLs, tracking parameters, fragments, invalid schemes, duplicate variants, and off-domain URLs.
- [ ] **Test availability normalization.** Map source-specific text to a documented internal status without inventing availability.
- [ ] **Test response schemas.** Confirm valid fixtures pass and malformed or incomplete required fields produce useful failures.
- [ ] **Test health thresholds.** Cover empty output, quality drops, legitimate inventory changes, row-count anomalies, and recovery conditions.
- [ ] **Test healing decisions.** Ensure only extraction failures trigger healing and attempt limits or cooldowns are enforced.

### Integration Tests

- [ ] **Test Bright Data client behavior.** Mock trigger, completion, timeout, transient failure, malformed response, and provider rejection scenarios.
- [ ] **Test ingestion idempotency.** Process the same payload twice and verify that products and snapshots are not duplicated incorrectly.
- [ ] **Test snapshot changes.** Verify price and availability changes create correct history while unchanged data follows the sampling policy.
- [ ] **Test run-state transitions.** Cover success, degradation, failure, healing, retry, recovery, and exhausted attempts.
- [ ] **Test API routes.** Validate authorization, pagination, filtering, error contracts, and operational endpoint protection.

### End-to-End Tests

- [ ] **Test dashboard navigation.** Open the overview, filter products, inspect a product, and review a run and healing event.
- [ ] **Test manual collection flow.** Trigger an authorized test job and show progress and completion without duplicate execution.
- [ ] **Test responsive layouts.** Exercise critical pages at desktop and mobile viewport sizes.
- [ ] **Test the controlled healing demo.** Run the fixture-based break-detect-heal-rerun flow and verify the dashboard displays recovery.

### Live Smoke Tests

- [ ] **Run a bounded live collection.** Validate a small sample against the actual target without making the regular test suite depend on external availability.
- [ ] **Manually verify sample accuracy.** Compare selected records with public pages and record the verification date.
- [ ] **Confirm secret redaction.** Inspect logs, screenshots, test artifacts, and error messages for credentials or sensitive headers.

### Phase 9 Checkpoint

- [ ] **Checkpoint: quality gate passes.** Lint, type checking, unit tests, integration tests, and critical end-to-end tests pass; the bounded live smoke test is documented separately from deterministic CI tests.

---

## 14. Phase 10: Security, Privacy, and Reliability

- [ ] **Audit data scope.** Confirm all collected fields are public product information and no personal, login-protected, or paywalled data is stored.
- [ ] **Audit secret management.** Ensure `.env`, credentials, access tokens, cookies, database URLs, and private logs are ignored and absent from Git history.
- [ ] **Redact provider errors.** Strip authorization headers, query secrets, and internal request details before storing diagnostics.
- [ ] **Validate all external input.** Validate Bright Data responses, route parameters, query strings, manual healing reasons, and webhook payloads.
- [ ] **Secure state-changing routes.** Require authentication, CSRF-safe behavior where applicable, rate limits, and audit records.
- [ ] **Add timeout and cancellation behavior.** Prevent collector polling, database calls, and healing commands from hanging indefinitely.
- [ ] **Define failure recovery.** Document how operators rerun failed jobs, unlock stale jobs, inspect provider errors, and disable a problematic source.
- [ ] **Add database backups.** Enable hosted database backups or document a simple export process before the final demo.
- [ ] **Run dependency and license checks.** Address high-risk vulnerabilities and ensure dependencies are suitable for project distribution.

### Phase 10 Checkpoint

- [ ] **Checkpoint: release safety reviewed.** The repository contains no secrets, operational routes are protected, all external data is validated, and the collected data complies with hackathon rules.

---

## 15. Phase 11: Deployment

- [ ] **Provision production PostgreSQL.** Create the database, configure restricted credentials, apply migrations, and seed only necessary source configuration.
- [ ] **Deploy the Next.js application.** Configure Vercel environment variables, build settings, application URL, and production error handling.
- [ ] **Configure the scheduled worker.** Add required GitHub Actions secrets and verify network access to the production database and Bright Data API.
- [ ] **Configure source settings.** Add the production category URL, Collector IDs, schedule, quality thresholds, and safe limits.
- [ ] **Run a production migration check.** Confirm schema state before enabling scheduled writes.
- [ ] **Execute a bounded production collection.** Verify products, snapshots, runs, health metrics, and dashboard updates.
- [ ] **Verify deployment resilience.** Test empty states, provider timeout behavior, stale-data indicators, and safe error messages.
- [ ] **Record rollback steps.** Document how to disable scheduling, redeploy the previous application version, and roll forward database corrections without destructive resets.

### Phase 11 Checkpoint

- [ ] **Checkpoint: production ready.** The public dashboard loads on desktop and mobile, scheduled collection can run independently of the web process, and operational failures do not expose secrets or corrupt stored data.

---

## 16. Phase 12: Hackathon Submission and Demo

- [ ] **Write the final README.** Explain the problem, architecture, Bright Data workflow, local setup, environment variables, commands, tests, deployment, limitations, and future work.
- [ ] **Add an architecture diagram.** Show the target, collectors, worker, validation and healing loop, database, API, and dashboard.
- [ ] **Document Bright Data usage.** Include create, run, and heal workflows, scraper types, Collector ID evidence, and why Scraper Studio is central rather than incidental.
- [ ] **Document the self-healing experiment.** Explain how breakage was simulated, what health rule detected it, what healing changed, and how the same Collector ID recovered.
- [ ] **Prepare reproducible demo data.** Keep sanitized fixtures and seeded records available in case the live target or provider is unavailable during judging.
- [ ] **Record the demo video.** Show the user problem, normal collection, structured data, dashboard value, controlled breakage, detection, healing, rerun, and restored dashboard.
- [ ] **Keep the demo concise.** Prioritize the end-to-end story over implementation trivia and make the unchanged Collector ID visible.
- [ ] **Prepare technical talking points.** Be ready to explain schema decisions, health thresholds, false-positive prevention, retries, security, and why the chosen target qualifies.
- [ ] **Review judging criteria.** Explicitly map the project to impact, creativity, technical quality, Scraper Studio usage, reliability, and presentation.
- [ ] **Verify repository reproducibility.** Test setup instructions from a clean clone or clean environment and fix every missing step.
- [ ] **Submit required materials.** Provide the repository, deployed URL, demo video, project description, and Bright Data usage details before the deadline.

### Phase 12 Checkpoint

- [ ] **Checkpoint: submission complete.** A judge can clone the project, understand its purpose, run deterministic tests, inspect real Collector integration, and see convincing proof that the scraper healed without changing downstream code.

---

## 17. Suggested Execution Order

- [ ] **Day 1: scope and target.** Complete Phase 0, create the project foundation, and create the first Bright Data collector.
- [ ] **Day 2: ingestion and storage.** Complete database models, validation, normalization, and one reliable end-to-end collection.
- [ ] **Day 3: self-healing.** Implement health checks, healing safeguards, rerun behavior, and a controlled failure demonstration.
- [ ] **Day 4: dashboard.** Build overview, product history, run health, and healing-event pages using real and seeded data.
- [ ] **Day 5: automation and tests.** Add GitHub Actions scheduling, notifications, deterministic tests, and live smoke-test documentation.
- [ ] **Day 6: deployment and polish.** Deploy, verify mobile and desktop experiences, improve accessibility, and resolve reliability gaps.
- [ ] **Day 7: submission.** Finalize documentation, record the video, test clean setup, review judging criteria, and submit.

---

## 18. MVP Boundary

The MVP must include:

- [ ] One qualifying source website and one product category
- [ ] At least one real Bright Data create-and-run flow
- [ ] A stable Collector ID stored through environment configuration
- [ ] Product persistence and price snapshots
- [ ] Extraction health checks
- [ ] One proven self-healing and rerun flow
- [ ] Dashboard overview, product list, product history, run history, and healing evidence
- [ ] Scheduled or manually dispatched production worker
- [ ] Tests, setup documentation, and a reproducible demo

Do not block the MVP on:

- [ ] Multiple source websites
- [ ] Native mobile applications
- [ ] Machine-learning price predictions
- [ ] Complex user accounts or billing
- [ ] Real-time streaming
- [ ] A general-purpose scraper builder
- [ ] Automatic purchasing or other high-risk actions

---

## 19. Stretch Goals

- [ ] **Add multiple niche sources.** Compare equivalent products across stores after the single-source pipeline is stable.
- [ ] **Add product matching.** Match equivalent items using deterministic identifiers first and embeddings only when necessary.
- [ ] **Add user watchlists.** Let authenticated users select products and target-price thresholds.
- [ ] **Add price-drop notifications.** Send alerts when a watched product crosses a configured threshold.
- [ ] **Add anomaly explanations.** Explain whether a change likely represents a sale, stock change, currency issue, or extraction problem.
- [ ] **Add source-specific health tuning.** Support thresholds based on each site's normal inventory volatility.
- [ ] **Add a public status page.** Show scraper uptime, last successful run, recovery count, and data freshness without exposing operational controls.
- [ ] **Add CI fixture mutation.** Automatically mutate stored HTML fixtures to test whether health checks and healing orchestration respond correctly.

---

## 20. Final Definition of Done

- [ ] The selected target and data use comply with hackathon rules.
- [ ] Bright Data Scraper Studio is central to discovery or product extraction.
- [ ] Real scraper creation and execution are documented.
- [ ] The backend reliably validates, normalizes, and stores collected data.
- [ ] Repeated runs are idempotent and bounded by safe concurrency and retry rules.
- [ ] Extraction failures are differentiated from infrastructure and application failures.
- [ ] Healing uses the same Collector ID and is protected from loops or concurrent execution.
- [ ] Recovery is verified against explicit quality thresholds.
- [ ] The Next.js dashboard clearly shows product value and scraper reliability.
- [ ] Scheduled execution works without depending on an open browser or local machine.
- [ ] Tests cover core data, ingestion, health, healing, API, and dashboard behavior.
- [ ] Secrets and restricted data are absent from the repository and demo artifacts.
- [ ] Deployment, setup, architecture, limitations, and recovery procedures are documented.
- [ ] The final demo proves the complete collect-break-detect-heal-rerun-recover story.
