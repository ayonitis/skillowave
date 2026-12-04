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

The project, learning experience, and Career Passport show illustrative student data. Login and Start building open a native preview dialog. Account access, AI guidance, Passport sharing, and industry opportunities are described on the page and require future implementation. The landing page makes no backend or external API requests.

## Student dashboard demo

Open `/dashboard` from the Vite URL, or choose **Open demo dashboard** from the landing page preview dialog. The dashboard uses fictional sample data. Tasks reset when the page reloads. The other workspace destinations show coming-soon previews. Configure your static host to serve `index.html` for direct visits to `/dashboard`.

## Academic Planner

Open `/planner` directly or select **Academic Planner** in the student workspace. The planner starts on a fictional sample week. Changes to courses, deadlines, exams, and study sessions stay in memory while the workspace is open and reset on reload. Recommendations use local rules and only create study sessions when accepted. Static hosts should serve `index.html` for both workspace routes.
