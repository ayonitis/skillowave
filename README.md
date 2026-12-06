# Skillowave

**Learn. Build. Prove. Connect.**

Skillowave is Team Vault’s student-first learning-to-career platform prototype. It brings academic planning, guided practice, a portfolio of evidence, and early-career recruitment into one workflow. Students can apply course concepts in Mini-Projects and decide which evidence to share. Recruiters can review the work students explicitly submit or make discoverable.

The prototype demonstrates an AI-powered product concept. Its **AI Mentor runs scripted and rule-based responses in the browser**. The current application runs as a frontend-only demo with fictional content, browser-local accounts, and simulated recruitment and company verification.

[Live demo](https://skillowave.vercel.app/) · [GitHub repository](https://github.com/ayonitis/skillowave) · [Issue tracker](https://github.com/ayonitis/skillowave/issues)

## Contents

- [Problem and vision](#problem-and-vision)
- [Platform features](#platform-features)
- [User journeys](#user-journeys)
- [Technology stack](#technology-stack)
- [AI Tools, Models & Development Transparency](#ai-tools-models--development-transparency)
- [External services and resources](#external-services-and-resources)
- [Architecture and repository structure](#architecture-and-repository-structure)
- [Data, access and privacy](#data-access-and-privacy)
- [Installation and local development](#installation-and-local-development)
- [Configuration and environment](#configuration-and-environment)
- [Deployment](#deployment)
- [Testing and quality assurance](#testing-and-quality-assurance)
- [Accessibility and responsible use](#accessibility-and-responsible-use)
- [Limitations and roadmap](#limitations-and-roadmap)
- [Sustainability and SDG 4](#sustainability-and-sdg-4)
- [Visual documentation](#visual-documentation)
- [Third-party attribution and licensing](#third-party-attribution-and-licensing)
- [Contributions and version history](#contributions-and-version-history)

## Problem and vision

Coursework teaches theory and methods. Students may still need structured practice, feedback, and a way to explain how they applied what they learned. Qualifications tell recruiters what someone studied, while project evidence can help them evaluate early-career work in context. Skillowave connects those needs through a progression from learning to practice, evidence, and applications. The long-term goal is to connect education and employment while keeping students in control of their portfolio and personal information.

## Platform features

### Learn

| Feature | Current behavior |
| --- | --- |
| Student dashboard | Brings together academic workload, project and roadmap progress, and links into student tools. Completing a linked task updates the Academic Planner record. |
| Academic Planner | Organizes courses, assignments, exams, and study sessions. Local rules offer suggestions for review before a session is saved. |
| AI Mentor | Offers scripted guidance for coursework, project preparation, and career exploration. Students can open it directly or begin with context from another workspace feature. Conversation history is browser-local. |
| Career Roadmap | Offers sample career paths, skill classifications based on available evidence, prerequisite-based stages, and a progress overview. Activities can be handed off to the Planner. Completion bars use saved activity status. The history panel shows an empty state because activity completion timestamps are unavailable. |

### Build & Prove

- **Mini-Projects** provide objectives, instructions, deliverables, checklists, and evaluation criteria. Students can save written evidence, links, and selected filenames, then preview prewritten feedback. The prototype records filenames without uploading the corresponding files.
- **Career Passport** combines a student profile, achievements, project evidence, skill classifications, and a CV and portfolio preview. A skill classification can reference matching project evidence. Activity completion alone does not establish mastery. Students can preview selected Passport sections and use the browser print dialog to save a CV.
- **Landing demo** includes an interactive SVG campus map based on the sample Campus Navigation Redesign project. Its routes, times, and distances are illustrative.

### Connect

| Feature | Current behavior |
| --- | --- |
| Company profiles | Recruiters can register locally, edit their company profile, and preview public fields separately from recruiter account details. Eligible verification requests enter a simulated pending state. |
| Vacancy management | Recruiters can draft, publish, edit, close, and reopen their own vacancies and delete drafts. The student board combines open company postings with fictional listings, supports filtering, and saves bookmarks per account. |
| Student applications | A four-step flow lets students review personal details, select relevant materials, answer questions, and confirm a submission. A submitted snapshot is retained for review. Students can track status and withdraw. |
| Applicant review | The company account that owns a vacancy can view its submitted packets and update status. The student tracker reads those updates from the same browser data. |
| Talent Discovery | Registered companies, including unverified companies, can search opted-in students and compare shared evidence with their vacancies. Students control the fields exposed here independently of Passport sharing and applications. Recruiters can send local invitations. Accepting one opens the application form for the student to complete and submit. |

## User journeys

### Student

1. Choose **Start building → Continue as Student → Enter Maya’s demo** to explore existing fictional data. Sign out to reach student login and unlock new student registration in the same tab. Use **Log in** for an existing account.
2. Review the dashboard and Planner, try a scripted Mentor prompt, and choose a target career in the Roadmap.
3. Complete a Mini-Project checklist, submit a fictional work example, and preview sample feedback.
4. Open Career Passport to review the resulting evidence. Choose what to show in a Passport preview and separately whether to opt into Talent Discovery.
5. Browse or bookmark a vacancy. Select application materials explicitly, review the packet, and submit. View status or withdraw from **My Applications**.

### Recruiter

1. Choose **Start building → Continue as Recruiter** and sign in or register a fictional company.
2. Save company details and preview public fields. Company verification is optional for using the workspace.
3. Save a vacancy draft, fill the required fields and a future deadline, then publish.
4. Open **Applicants** to review submitted packets for that company’s vacancies and update statuses.
5. Use **Talent Discovery** to review consented evidence and invite a student to an owned vacancy. Track the invitation in **Sent invitations**.

### Two-role demonstration

Use one fresh browser profile for both roles. In Maya’s demo, complete Campus Navigation Redesign, open the Passport, and opt into Discovery with a selected project and skill. Sign out and register a fictional company. Publish a vacancy that calls for a shared skill, then invite Maya from Talent Discovery. Switch back via role selection, accept the invitation, review and submit the application, and switch again to update its status. Confirm the update as the student, then opt out and verify that the profile disappears from Discovery.

Student **Settings → Reset demo data** has a confirmation step. It clears the current student’s private demo records and opts the account out of Discovery. Shared company records, applications, and invitation histories remain. A fresh browser profile is the most reproducible starting point for a full rehearsal.

## Technology stack

The versions below are pinned in [package.json](package.json) and resolved in [package-lock.json](package-lock.json).

| Technology | Version | Purpose and location |
| --- | --- | --- |
| [React and React DOM](https://react.dev/) | 19.2.9 | Components, hooks, and DOM rendering throughout `src/`. |
| [TypeScript](https://www.typescriptlang.org/) | 5.9.3 | Strict type checking of UI, routing, and persistence models. |
| [Vite](https://vite.dev/) and [React plugin](https://github.com/vitejs/vite-plugin-react) | 7.3.2 / 5.1.1 | Dev server, production bundles, and preview. [Configuration](vite.config.ts) |
| [Tailwind CSS](https://tailwindcss.com/) and its Vite plugin | 4.1.17 | CSS integration and theme tokens. Feature styles also use ordinary CSS. |
| [Lucide React](https://lucide.dev/) | 0.562.0 | Icons throughout navigation and feature components. |
| [Geist Variable via Fontsource](https://fontsource.org/fonts/geist) | 5.3.0 | Locally bundled typeface in [styles.css](src/styles.css). |
| [React typings](https://github.com/DefinitelyTyped/DefinitelyTyped) | 19.2.18 / React DOM 19.2.3 | Build-time type definitions. |
| [Browser APIs](https://developer.mozilla.org/en-US/docs/Web/API) | Browser-provided | History API and links for routing, React hooks for UI state, native inputs and FormData, Web Storage, Web Crypto, Web Locks where supported, and SVG and CSS motion. |
| [Node.js](https://nodejs.org/) and [npm](https://docs.npmjs.com/) | Node 20.19+ on 20.x or 22.12+ | Dependency installation, local tooling, TypeScript and builds. An exact npm version is not pinned. |
| [Git](https://git-scm.com/), [GitHub](https://github.com/ayonitis/skillowave), and [Vercel](https://vercel.com/) | Managed tools and services | Version control, repository hosting, and deployment of the Vite SPA. |

## AI Tools, Models & Development Transparency

AI-assisted development and AI-powered product features are separate. The current Mentor runs local matching and scripted responses. The audited source, dependencies, and config establish no live LLM client, provider key, or runtime model identifier. [Mentor engine](src/mentor/mentor-engine.ts)

| Tool and provider | Model evidence | Purpose and contribution | Limits and oversight |
| --- | --- | --- | --- |
| [OpenAI Codex](https://openai.com/codex/), OpenAI | Exact historical model IDs and versions are unavailable in the repository and verified development records. Codex is a product name, not a model identifier. | Used as the coding agent for scoped implementation work, including React and TypeScript changes, responsive UI, CSS, debugging, code review, browser checks, Git operations, and documentation updates. | The team supplied requirements, approved scope, reviewed diffs and behavior, and authorized publication. Type checks, builds and browser runs were used to verify specific changes. Generated code still required human review and testing. |
| [ChatGPT](https://chatgpt.com/), OpenAI | ChatGPT was used directly in project discussions. Exact historical model IDs and versions were not recorded, so no specific model is claimed. | Used as a planning, prompting, and reasoning assistant: shaping the product concept and feature scope; breaking work into milestones; translating requirements into detailed prompts and task instructions for Codex; refining UX flows, interface copy, and product messaging; helping investigate bugs and interpret test results; reviewing implementation decisions; drafting and improving the README and disclosure language; and developing pitch-deck structure, business-model and scale explanations, SDG framing, and pitch-video scripts. ChatGPT supported these activities through conversation; it was not the application’s runtime AI engine and did not independently deploy or publish the product. | The user and Team Vault made the decisions, selected what to implement, ran or reviewed the coding work, and remained responsible for testing, integration, factual accuracy, and final acceptance. ChatGPT suggestions and generated prompts were treated as assistance, not as proof that a feature worked. |
| Canva and other design or media tools | Canva use is evidenced by the project’s pitch-deck workflow; exact AI features, model IDs, and generated-asset provenance are not established here. | Canva was used to create and revise presentation materials. This README does not attribute specific images, illustrations, or other assets to a particular AI model. | The team reviewed and edited presentation content. Asset-level provenance and licensing should be documented separately where applicable. |

The project used both ChatGPT and OpenAI Codex, but for different roles. ChatGPT primarily supported human-led planning, prompt engineering, requirements refinement, analysis, review, and written materials. Codex acted as the coding agent for implementation and repository tasks. These development tools are distinct from Skillowave’s shipped product: the current Mentor runs local matching and scripted responses, with no live LLM client, provider key, or runtime model identifier found in the audited source. The repository does not contain a complete AI interaction log or historical model/version record. Team Vault remains responsible for technical decisions, validation, integration, and final acceptance.

## External services and resources

| Resource | Role | Data handling visible from the project |
| --- | --- | --- |
| [GitHub](https://github.com/ayonitis/skillowave) | Repository, issues, and pull requests | Hosts published repository content. No GitHub API client is present in the frontend. |
| [Vercel](https://vercel.com/) | Hosts the frontend assets and serves SPA entry points | Serving the app involves standard hosting requests. The app defines no Vercel function or API endpoint for workspace records. |
| [npm registry](https://registry.npmjs.org/) | Dependency distribution during install and build | Package resolution occurs in development and deployment. |
| [OpenAI Codex](https://openai.com/codex/) | Development assistance | Outside the runtime. The repository does not establish developer account settings or provider retention. |
| [Playwright](https://playwright.dev/) and [Chrome](https://www.google.com/chrome/) | Observed local browser checks | Used with local previews and fictional test accounts. They are not declared project dependencies or deployed services. |
| [Fontsource Geist](https://fontsource.org/fonts/geist) and [Lucide](https://lucide.dev/) | Bundled font and icons | Served with the app assets. No font or icon CDN is called by the app. |
| Recruiter, portfolio, and evidence links | User-entered external destinations | Opening a link takes the visitor to that provider. Skillowave has no API integration with those destinations. |
| [United Nations Goal 4](https://sdgs.un.org/goals/goal4) | Documentation reference | External informational resource. |

No analytics client or runtime map API was found in the tracked app. Canva and other presentation or asset-generation services require confirmation.

## Architecture and repository structure

```mermaid
flowchart TD
    Host["Vercel or local Vite preview"] --> Entry["index.html and src/main.tsx"]
    Entry --> Router["App.tsx pathname and session checks"]
    Router --> Public["Landing, role selection and sign-in"]
    Router --> Student["Student workspace"]
    Router --> Company["Company workspace"]
    Student --> Scoped["Student-scoped browser records"]
    Company --> CompanyProfile["Company-scoped profile"]
    Student --> Shared["Shared job, application and invitation records"]
    Company --> Shared
    Scoped --> Projection["Explicit discovery projection"]
    Projection --> Company
    Public --> Sessions["Browser account and session records"]
```

```text
.
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── vite.config.ts
├── vercel.json
├── public/
│   └── skillowave.svg
└── src/
    ├── App.tsx, main.tsx, LandingPage.tsx, styles.css
    ├── auth/          Role selection, login, registration and local account store
    ├── components/    Landing sections, project preview and interactive campus map
    ├── dashboard/     Student shell, overview and nested workspace navigation
    ├── planner/       Coursework, schedules, sessions and local recommendations
    ├── mentor/        Conversation UI, scripted responses and stored history
    ├── projects/      Catalog, progress, submissions and sample evaluation
    ├── passport/      Profile, evidence, CV and sharing preview
    ├── roadmap/       Career paths, assessments, prerequisites and completion
    ├── recruitment/   Job board, application flows and shared job/application records
    ├── company/       Company shell, profile, jobs and applicants
    ├── discovery/     Consent projection, recruiter directory and invitations
    ├── workspace/     Settings, scoped writes and unsaved-draft protection
    └── industry/      Earlier industry prototype modules retained in the source tree
```

[main.tsx](src/main.tsx) renders React in strict mode. [App.tsx](src/App.tsx) resolves the pathname and checks the active account before showing a portal. Student navigation combines History API updates and regular links. Company and discovery screens use lazy-loading in parts of the app. Components read and update typed storage records, with input validation, fallbacks for several malformed records, inline feedback, and storage-event synchronization in selected flows. CSS media queries control the grids, mobile navigation, and motion preferences.

### Main routes

| Area | Routes |
| --- | --- |
| Public and account entry | `/`, `/start`, `/start/student`, `/login`, `/login/student`, `/login/company`, `/register`, `/register/student`, `/register/company` |
| Student learning and evidence | `/dashboard`, `/planner`, `/mentor`, `/projects`, `/projects/:projectId`, `/passport`, `/passport/cv`, `/roadmap`, `/settings` |
| Student recruitment | `/student/jobs`, `/student/jobs/saved`, `/student/jobs/:jobId`, `/student/jobs/:jobId/apply`, `/student/applications`, `/student/applications/:reference`, `/student/invitations`, `/student/settings/discovery` |
| Company workspace | `/company`, `/company/profile`, `/company/jobs`, `/company/applicants`, `/company/talent`, `/company/settings` |

Legacy `/industry` paths redirect to Student Job Recruitment.

## Data, access and privacy

| Data | Storage and visibility |
| --- | --- |
| Account and session | Local account and active-session records in browser storage. Passwords are checked against salted PBKDF2-SHA-256 verifiers with 600,000 iterations. A tab-local session flag unlocks student registration after exiting Maya’s demo. |
| Student workspace | Planner, Mentor history, projects, Passport, roadmap and recruitment preferences are scoped to the student. Maya’s sample workspace uses its existing storage scope. |
| Company profiles | Public company fields are selected separately from private recruiter fields. Simulated verification requests are local. |
| Jobs, applications and invitations | The browser shares relevant records between roles within the same origin and profile. The UI and store check role, ownership and consent. A submitted application keeps an immutable packet of selected materials. |
| Discovery | Disabled by default. A separate, allowlisted projection excludes private contact details. Opting out removes the projection and prevents new discovery invitations. Prior applications and invitation histories are retained under their respective access rules. |

Sensitive workspace information is unsuitable for this demo. Client-side checks and password hashing provide prototype behavior, while a person with browser storage access can inspect or modify local data. There is no trusted server identity, authorization enforcement, or cross-device data store. Hosting requests and user-initiated external links are separate from local application persistence.

## Installation and local development

Install [Git](https://git-scm.com/downloads) and [Node.js with npm](https://nodejs.org/en/download/). Use Node 20.19+ on Node 20 or Node 22.12+. The same commands work in PowerShell, macOS and Linux shells.

```sh
git clone https://github.com/ayonitis/skillowave.git
cd skillowave
npm ci
npm run dev
```

Open the URL printed by Vite. Use localhost or HTTPS for browser cryptography. To check and preview production assets:

```sh
npm run typecheck
npm run build
npm run preview
```

## Configuration and environment

There are no required environment variables or committed `.env.example`. The app reads Vite’s built-in `import.meta.env.BASE_URL` for base-aware links. The existing Vite configuration uses the default root base path. [Vite environment variables](https://vite.dev/guide/env-and-mode.html)

## Deployment

Import the GitHub repository into Vercel and use the **Vite** preset, repository root, build command `npm run build`, and output directory `dist`. No application environment variables are needed. Configure `main` as the production branch if using Git deployments. Other branches and pull requests can receive preview deployments depending on the connected project settings.

The tracked [Vercel configuration](vercel.json) rewrites SPA paths to `/index.html`; direct links such as `/roadmap` and `/company/talent` depend on that fallback. Vercel’s **production deployment** is a hosting target for the demo. [Vercel Git deployments](https://vercel.com/docs/git) · [Vercel rewrites](https://vercel.com/docs/rewrites)

## Testing and quality assurance

| Check | What is available |
| --- | --- |
| TypeScript | `npm run typecheck` checks source and Vite configuration. |
| Production build | `npm run build` runs TypeScript and generates `dist/`. |
| Browser verification | Development records include local Chrome checks for routing, responsive layouts, keyboard and reduced motion, account isolation, enrollment, recruitment, and Discovery consent and revocation. |
| Repository automation | No tracked test suites, lint script or CI workflow were found. Browser scripts used during development are outside the tracked source. |

To reproduce the feature checks, run the production preview and follow the two-role journey. Check protected deep links in a signed-out tab, repeated application prevention, status updates in both roles, consent revocation, and a narrow viewport. Use two fictional student and two fictional company accounts to check account boundaries. The git whitespace check is `git diff --check`.

## Accessibility and responsible use

The UI uses semantic landmarks, labelled form fields, visible focus, keyboard controls, responsive layouts, and native dialogs. The campus map responds to reduced-motion settings and exposes the selected destination with its distance and time as text. Development browser checks are limited in scope and do not establish WCAG conformance.

The design uses data minimization and explicit student choices for Discovery and application materials. The prototype’s scripted guidance is illustrative. Review AI-assisted development output for accuracy, accessibility, privacy and licensing before accepting it. Recruiter evidence and skill suggestions are context for human judgment.

## Limitations and roadmap

| Horizon | Scope |
| --- | --- |
| Current prototype | Frontend workflows, fictional demos, browser-local persistence, scripted Mentor and evaluations, and company verification pending status. No independent company review, backend authentication, shared server database, external recruiter notifications, or live AI API. |
| Proposed near term | Add repeatable automated tests, improve accessibility and localization coverage, and validate learning and recruitment workflows with pilot users. |
| Proposed medium term | Design a secure server-side account and consent model, assess production AI providers and safeguards, and implement independent employer verification. |
| Long-term vision | Explore institutional and industry partnerships, additional academic disciplines, measured learning outcomes and scalable deployment. Partnerships and outcomes are unverified. |

## Sustainability and SDG 4

Proposed business-model hypotheses include free core student tools, optional premium career support, institution or cohort licensing, and employer workflow subscriptions. These ideas require validation. The project makes no claims about pricing, customers or revenue.

Skillowave aligns in intent with **UN Sustainable Development Goal 4, Quality Education**, particularly Target 4.4’s focus on relevant skills for employment, decent work and entrepreneurship. Guided projects, visible evidence, and links to career opportunities are the product’s proposed contribution. The prototype has no measured SDG impact. [UN Goal 4 and Target 4.4](https://sdgs.un.org/goals/goal4)

## Visual documentation

The tracked public asset is [the Skillowave SVG mark](public/skillowave.svg). The campus map and project illustrations are rendered by source code. There are no approved product screenshots in the tracked tree. Capture real screenshots using fictional data before adding them to the repository.

- [ ] Landing page and interactive campus map
- [ ] Student dashboard and AI Mentor
- [ ] Career Roadmap and Mini-Projects
- [ ] Career Passport and its privacy controls
- [ ] Company Industry Hub and vacancy management
- [ ] Student job board and recruiter applicant review
- [ ] Talent Discovery, invitations and consent settings

The logo’s original authorship and licensing scope require maintainer confirmation.

## Third-party attribution and licensing

These notices describe upstream packages and relevant locked transitives. Retain applicable upstream copyright, license, and notice files when redistributing. The lockfile and the corresponding upstream releases are the references for other transitive packages.

| Package | Resolved version | License and role |
| --- | --- | --- |
| [react and react-dom](https://github.com/react/react) | 19.2.9 | MIT. UI and browser rendering. |
| [@types/react and @types/react-dom](https://github.com/DefinitelyTyped/DefinitelyTyped) | 19.2.18 / 19.2.3 | MIT. Type checking. |
| [typescript](https://github.com/microsoft/TypeScript) | 5.9.3 | Apache-2.0. Compiler and type checker. |
| [vite](https://github.com/vitejs/vite) and [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react) | 7.3.2 / 5.1.1 | MIT. Frontend build and React integration. |
| [tailwindcss and @tailwindcss/vite](https://github.com/tailwindlabs/tailwindcss) | 4.1.17 | MIT. CSS and build integration. |
| [lucide-react](https://github.com/lucide-icons/lucide) | 0.562.0 | ISC plus MIT notices for portions derived from Feather, as stated in the shipped package license. |
| [@fontsource-variable/geist](https://github.com/fontsource/font-files) | 5.3.0 | SIL Open Font License 1.1 for the bundled [Geist font](https://github.com/vercel/geist-font). Keep its upstream font notices. |
| [scheduler](https://github.com/react/react) | 0.27.0 | MIT. React scheduling. |
| [Rollup](https://github.com/rollup/rollup), [esbuild](https://github.com/evanw/esbuild), and [Babel core](https://github.com/babel/babel) | 4.69.3 / 0.27.7 / 7.29.17 | MIT. Transitive build tooling. |
| [Lightning CSS](https://github.com/parcel-bundler/lightningcss) | 1.30.2 | MPL-2.0. Transitive CSS tooling. |

### Skillowave original code

**License grant pending rights-holder confirmation.** The proposed arrangement is `MIT OR Apache-2.0` for authorized original code, allowing recipients to choose either license. Copyright and applicable notices would need to be preserved. Apache-2.0 includes an express patent license and additional conditions. Third-party dependencies and assets remain subject to their own terms. Project branding and any material with unconfirmed rights are outside the proposed grant. This README does not grant a license.

[OSI MIT license](https://opensource.org/license/mit) · [Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0.txt)

## Contributions and version history

**Team Vault** is the project team. The Git history records the handle `ayonitis`. Git attribution does not establish copyright ownership or a complete team roster. Thanks to the open-source maintainers listed above and to the team members who directed and reviewed the AI-assisted work.

Use the [issue tracker](https://github.com/ayonitis/skillowave/issues) to report reproducible bugs, suggest changes, or contact the maintainers. Include the route, browser, expected and actual behavior, and fictional reproduction data. No private contact channel is documented. A contribution policy can be finalized after licensing is confirmed. For an agreed contribution, use a focused branch such as `fix/short-description`, run TypeScript and the build, test the affected flows, and describe the change and verification in a pull request.

The private npm package identifies itself as **0.1.0** for tooling. The checked Git history contains milestone commits and no local release tags. See the [commit history](https://github.com/ayonitis/skillowave/commits/main/) for the progression from landing page and SPA deployment through both portals, recruitment, Discovery, final integration and later UI refinements.
