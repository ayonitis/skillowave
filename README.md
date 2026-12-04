# Skillowave

Learn. Build. Prove. Connect.

Skillowave is a student-first learning-to-career platform. The landing page includes the student journey, learning experience, Career Passport, and planned industry opportunities. It uses React, TypeScript, Vite, Tailwind CSS, and Lucide React.

## Run locally

Use Node.js 20.19+ on the Node 20 release line, or 22.12+.

```sh
npm ci
npm run dev
```

Open the local URL Vite prints. Run `npm run typecheck` to check TypeScript, `npm run build` to produce `dist/`, and `npm run preview` to preview the production build.

## Milestone scope

The project, learning experience, and Career Passport show illustrative student data. Start building opens account selection. Login opens the shared local sign-in screen. AI guidance, Passport sharing, and industry opportunities are simulated. The landing page makes no backend or external API requests.

## Student dashboard demo

Choose **Open demo dashboard** on the landing page, then **Open student demo** on the login screen. The dashboard uses fictional sample data. Dashboard workload and task completion share the Academic Planner records. Configure your static host to serve `index.html` for direct visits to `/dashboard`.

## Academic Planner

Open `/planner` directly or select **Academic Planner** in the student workspace. The planner starts on a fictional sample week. Changes to courses, deadlines, exams, and study sessions persist in the current browser. Recommendations use local rules and only create study sessions when accepted. Static hosts should serve `index.html` for both workspace routes.

## AI Mentor demo

Open `/mentor`, select **Ask AI Mentor** in the dashboard or planner, or choose **AI Mentor** from the workspace navigation. Responses are scripted, use fictional student context, and make no external requests. Finished conversations are stored in the current browser. Attachment uploads are a demo affordance.

## Mini-Projects demo

Open `/projects` to browse the sample catalog or open a project detail directly, for example `/projects/campus-navigation`. Progress, written evidence, links, and selected filenames are saved in this browser when available. File contents are never uploaded or retained. Evaluations are prewritten samples. Static hosts should serve `index.html` for the catalog and nested project URLs.

## Career Passport demo

Open `/passport` from the workspace or `/passport/cv` for private CV and portfolio previews. The Passport reuses project and submission activity. Profile edits, student-added credentials, and privacy choices stay in this browser. Employer previews only show selected information. Simulated share references do not resolve to a public page, and evidence files are never uploaded. Use **Print CV / Save PDF** to open the browser print dialog.

## Career Roadmap demo

Open `/roadmap` or select **Career Roadmap** in the student workspace. The role and activity progress are saved in this browser. Skill classifications reuse Career Passport and Mini-Projects evidence. Scheduling an activity opens the Academic Planner for review. Saved Planner sessions survive reloads in the current browser. Career profiles and Mentor guidance are scripted demonstration content.

## Job Recruitment demo

Open `/student/jobs` to search published company vacancies and fictional listings by title, company, skills, or keywords. Combine filters for employment type, workplace, location, experience, industry, and deadline. Saved Jobs is at `/student/jobs/saved`. Individual listings and their application flows use `/student/jobs/:jobId` and `/student/jobs/:jobId/apply`. The old student Industry Hub URLs redirect to the job board, and the company Industry Hub is still at `/company`.

Applications have four steps for confirming details, selecting materials, answering questions, and reviewing the exact submission. Application sharing starts with no selected materials and is separate from public Career Passport settings. Open `/student/applications` to resume drafts, review local submissions, or simulate withdrawal. Bookmarks, drafts, and submissions are scoped to the signed-in student in this browser. Company vacancies accept simulated applications visible to the owning company account in the same browser. Fictional sample vacancies retain their private demo history. No data is sent outside this browser.

## Live demo walkthrough

1. Open the landing page, choose **Open demo dashboard**, then choose **Open student demo** if prompted.
2. Open **Academic Planner** and show a deadline. Ask the Mentor for guidance, or choose the frontend career prompt.
3. Choose the coursework-to-project prompt and open the recommended Mini-Project. Start it, complete the roadmap checklist, and submit a short written example.
4. Preview the sample feedback and mark the project complete. Open **Career Passport** to show the resulting project and skill evidence.
5. Open **Career Roadmap**, explain one skill gap, then explore a demo vacancy in Job Recruitment.
6. Open a vacancy, compare your private skill evidence, then choose individual materials to share and review the simulated submission in **My Applications**.

Use **Settings → Reset demo data** to restore fictional defaults after rehearsal. The confirmation clears only Skillowave demo data in the current browser.

## Student and company demo accounts

Use `/register` to choose an account type, or `/login` to sign in or open the original Maya student demo. Use a fictional email and demo-only password. The browser stores account records, salted password verifiers, and an active account ID. This is a local simulation. There is no server-side authentication, authorization, email verification, or sync between devices.

Student routes retain their URLs. New student accounts use separate storage, and the original Maya workspace keeps its existing data. Resetting demo data clears the current student workspace without deleting its account. Company routes live under `/company`. Company registration asks for company name, account username, email, and password. The company workspace, including Talent Discovery, is open with an incomplete or unverified profile.

## Company profile and verification demo

Open `/company/profile` to edit the company identity and private recruiter details. **Public preview** shows the current draft’s company identity, overview, and company links. Recruiter details and account credentials are excluded. The preview stays local, and viewing it does not save or publish the draft.

The company profile is stored per signed-in account and uses the account’s stable ID independently of any vacancy. The Industry Hub summarizes saved profile completion and verification status. Save a valid company website, official LinkedIn company page, recruiter name, contact source, and recruiter social profile before requesting verification. Accounts start **Unverified**. A submitted demo request changes the status to **Verification pending** and remains pending until review. This prototype has no approval mechanism or external verification.

## Company vacancies and applicants demo

Use `/company/jobs` to save draft vacancies, publish complete postings, edit them, or close and reopen them. Only drafts can be deleted. Published vacancies appear on the student job board while accepting applications and use the saved company's public profile for identity. Closed vacancies remain available from saved jobs and existing links.

Use `/company/applicants` to filter submissions by vacancy or status. The owning company sees the immutable submitted snapshot, including only information the student explicitly shared. Status changes and withdrawals appear in both portals. Withdrawn applications remain in history and cannot receive recruiter updates. Private resumes, unselected materials, and student drafts stay in the student account.

Linked vacancies and applications share browser storage and are restricted by the active demo account in the app. Use fictional information. This local prototype has no server-side access enforcement, review infrastructure, or device sync.
