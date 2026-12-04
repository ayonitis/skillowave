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

The project, learning experience, and Career Passport show illustrative student data. Start building opens the student demo. Login opens a native dialog that explains the demo. Account access, AI guidance, Passport sharing, and industry opportunities are described on the page and require future implementation. The landing page makes no backend or external API requests.

## Student dashboard demo

Open `/dashboard` from the Vite URL, or choose **Open demo dashboard** from the landing page preview dialog. The dashboard uses fictional sample data. Dashboard workload and task completion share the Academic Planner records. Configure your static host to serve `index.html` for direct visits to `/dashboard`.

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

## Industry Hub demo

Visit `/industry` and its `/companies`, `/challenges`, `/opportunities`, and `/talent` sections. Partners, briefs, and opportunities are fictional. Saved items, sample participation, and registrations stay in this browser. Challenges open related Mini-Projects as practice. A Passport appears in Talent Discovery only while sharing is enabled and the student has opted in. The preview uses explicitly selected fields and never publishes an employer-facing profile.

## Live demo walkthrough

1. Open the landing page and choose **Open demo dashboard**.
2. Open **Academic Planner** and show a deadline. Ask the Mentor for guidance, or choose the frontend career prompt.
3. Choose the coursework-to-project prompt and open the recommended Mini-Project. Start it, complete the roadmap checklist, and submit a short written example.
4. Preview the sample feedback and mark the project complete. Open **Career Passport** to show the resulting project and skill evidence.
5. Open **Career Roadmap**, explain one skill gap, then explore a related industry challenge and internship.
6. Open **Talent Discovery**. Show that the Passport is absent until the student enables sharing, selects sections, and opts in. Revoke sharing and show it disappear.

Use **Settings → Reset demo data** to restore fictional defaults after rehearsal. The confirmation clears only Skillowave demo data in the current browser.
