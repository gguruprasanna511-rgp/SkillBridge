# SkillBridge AI — UI/UX Design Plan

**Product:** SkillBridge AI — From Skills to Success  
**Document type:** Product UX and visual design specification  
**Audience:** Product, design, and engineering  
**Status:** Initial design direction

## 1. Product experience

SkillBridge AI helps students move from their current abilities to career readiness through a clear cycle:

1. Choose or explore a target career.
2. Record current skills and complete an assessment.
3. Understand the gap between current skills and career requirements.
4. Follow a prioritized learning roadmap.
5. Apply learning through practical projects.
6. Review progress, receive feedback, and celebrate verified outcomes.

The experience should make the next useful action obvious without implying that an AI score guarantees employment. Keep recommendations explainable: show why a skill, resource, or project was suggested and let students adjust their goals.

### Product principles

- **Actionable, not overwhelming:** Present a small number of prioritized next steps, with deeper detail available on demand.
- **Progress is legible:** Explain what each score measures, its inputs, and how to improve it.
- **Student-owned goals:** Allow students to choose, change, or compare career paths.
- **Practice matters:** Connect skill learning to real projects and evidence of ability.
- **Respect and accessibility:** Use encouraging, nonjudgmental language and support keyboard, screen-reader, and mobile use.
- **Trustworthy AI:** Label AI-generated analysis and recommendations; distinguish estimates from verified achievements.

## 2. Information architecture

### Public navigation

- Home
- How it works
- Contact
- Sign in
- Create account

### Authenticated student navigation

Persistent desktop sidebar:

- Overview
- My profile
- Skills
- Skill assessment
- Skill gap analysis
- Learning roadmap
- Learning resources
- Projects
- Progress
- Achievements
- Certificates
- Career mapping

The top bar contains the current page title or breadcrumb, global search (when supported), notifications, help, and the student avatar menu. Contact and support are available from the help menu and footer. On small screens, replace the sidebar with a compact top bar and an accessible slide-out navigation drawer; keep the current page and primary action easy to reach.

## 3. Reusable design system

### Color palette

Use semantic tokens rather than raw values in components.

| Token | Value | Use |
|---|---|---|
| `brand.blue.700` | `#2457D6` | Primary actions, active navigation |
| `brand.blue.600` | `#3268E8` | Links, focus accents |
| `brand.blue.050` | `#EFF5FF` | Blue-tinted surfaces |
| `brand.purple.700` | `#6741C8` | Secondary brand accent |
| `brand.purple.050` | `#F4F0FF` | AI/recommendation surfaces |
| `neutral.950` | `#182230` | Main text |
| `neutral.700` | `#475467` | Secondary text |
| `neutral.500` | `#667085` | Supporting labels |
| `neutral.300` | `#D0D5DD` | Borders and dividers |
| `neutral.100` | `#F2F4F7` | Page background and muted surfaces |
| `neutral.0` | `#FFFFFF` | Cards and form surfaces |
| `success.700` | `#16803C` | Completed and successful states |
| `success.050` | `#ECFDF3` | Success surfaces |
| `warning.700` | `#A15C07` | Attention and due-soon states |
| `warning.050` | `#FFFAEB` | Warning surfaces |
| `danger.700` | `#B42318` | Errors and destructive actions |
| `danger.050` | `#FEF3F2` | Error surfaces |

Use blue for primary navigation and actions, purple sparingly for AI-powered content, and semantic colors only for status. Do not rely on color alone to convey status.

### Typography

- **Typeface:** Inter with system sans-serif fallbacks.
- **Display / page title:** 32 px / 40 px, semibold; reduce to 26 px on mobile.
- **Section heading:** 20 px / 28 px, semibold.
- **Card heading:** 16 px / 24 px, semibold.
- **Body:** 14–16 px / 22–24 px, regular.
- **Caption / metadata:** 12–13 px / 18 px, regular; maintain readable contrast.
- Use sentence case for headings and controls. Reserve uppercase for short, low-emphasis labels only.

### Spacing, shape, elevation

- Base spacing unit: 4 px. Common steps: 4, 8, 12, 16, 24, 32, 40, 48, 64 px.
- Content maximum width: 1200 px; page gutters 32 px desktop, 24 px tablet, 16 px mobile.
- Cards: 12 px radius, 20–24 px internal padding.
- Inputs and buttons: 8 px radius; minimum control height 44 px.
- Pills and status badges: full radius.
- Borders: 1 px neutral border; use soft shadow (`0 2px 8px rgba(16, 24, 40, 0.06)`) for elevated cards, menus, and dialogs only.
- Keep spacing consistent within a page; prefer whitespace and dividers over nested card-on-card layouts.

### Buttons and links

- **Primary:** solid blue, white label; one visually dominant action per section.
- **Secondary:** white or neutral surface, border, dark label.
- **Tertiary:** text-only; use for low-emphasis actions.
- **Destructive:** danger color, with confirmation for irreversible actions.
- Include default, hover, pressed, disabled, and loading states. Keep labels stable during loading and show a small spinner.
- Links are underlined on hover and visually distinct from body text.

### Inputs and forms

- Persistent visible label above each field; placeholder text is an example, never the only label.
- Support helper text, required indication, inline validation, disabled, read-only, and error states.
- Associate errors and helper text programmatically with fields; focus the first invalid field after submission.
- Password fields include show/hide control and clear password requirements. Use appropriate autocomplete and input types.
- Use native controls where possible; keyboard operation and visible focus are required.

### Cards, data, and navigation

- Cards have a clear heading, optional description, and a single main purpose or action.
- Tables use semantic headers, row actions, responsive horizontal scrolling or a card transformation on mobile, and a clear empty state.
- Progress bars and charts include text equivalents and explicit values.
- Sidebar has a clearly indicated active item and accessible name; icon-only controls have labels or tooltips.
- Use a consistent icon family (outlined, 20–24 px); pair unfamiliar icons with text labels.

### Modals and overlays

- Use dialogs for focused, interruptive choices only (e.g., confirm deletion or submit a project).
- Provide a title, concise explanation, clear primary and secondary actions, and a close control.
- Trap focus while open, close on Escape when safe, restore focus to the trigger, and prevent background interaction.
- Prefer a full-screen sheet on mobile for complex forms.

### Motion

- Use restrained 150–220 ms transitions for hover, drawer, and disclosure states.
- Avoid decorative motion that competes with learning tasks. Respect `prefers-reduced-motion`.
- Skeletons may indicate loading, but do not animate essential information indefinitely.

## 4. Application shell and shared UX states

### Desktop shell

- Fixed left sidebar, approximately 248 px wide, with brand mark, primary navigation, and a lower support link.
- Top bar spans the content area, approximately 64 px tall, with breadcrumb/title, notifications, and avatar menu.
- Main content uses a 12-column grid or flexible two-column layout, aligned to the 1200 px maximum.
- Keep the page title, brief context, and primary action at the top of each page.

### Tablet and mobile shell

- At tablet widths, collapse the sidebar to icons only when labels remain discoverable; otherwise use a drawer.
- At mobile widths, use a top bar with menu, page title, and avatar. Drawer navigation includes all destinations and closes after selection.
- Stack columns in reading order. Convert dense tables to labeled rows/cards; preserve all actions.
- Keep primary actions visible without horizontal scrolling and avoid fixed footers covering content.

### Shared states

- **Loading:** Page-level skeletons preserve layout; local actions use inline progress indicators. Avoid blank screens.
- **Empty:** State what is missing, why it matters, and offer one relevant next step. Provide alternate exploration where useful.
- **Error:** Explain what failed in plain language, preserve user-entered work, offer retry, and provide support context if retry fails.
- **Success:** Confirm the completed action and point to a relevant next step.
- **Offline / stale data:** Label cached or out-of-date information and offer refresh; do not present stale content as current.
- **AI unavailable:** Keep the rest of the product usable, explain that the analysis could not be generated, and allow retry without losing input.

## 5. Page-by-page layout specification

### 1. Home page

**Purpose:** Explain the value of SkillBridge AI and direct students to create an account or sign in.

- Public header: logo, How it works, Contact, Sign in, primary Create account button.
- Hero: concise headline (“Turn your skills into a career-ready plan”), one-sentence explanation, primary “Get started” and secondary “Explore how it works” actions.
- Supporting visual: approachable product preview showing a skill gap and roadmap; avoid fabricated outcome claims.
- How-it-works section: assess skills → close gaps → build projects → show progress.
- Feature cards: personalized career paths, explainable skill insights, practical projects, progress and credentials.
- Trust section: clarify student control and how recommendations are generated; use testimonials only when verified.
- Final CTA and footer with contact, privacy, terms, and accessibility links.
- Mobile: stack hero content and actions; keep CTA above the fold where practical.

### 2. Login page

**Purpose:** Let returning students access their account safely.

- Centered form panel on a light neutral background with logo and short welcome message.
- Fields: email and password; show/hide password; “Forgot password?” link.
- Primary “Sign in” button; optional supported SSO methods only if implemented.
- Link to registration and a help/contact route.
- Validation: required fields, invalid email, incorrect credentials, rate-limit or temporary service error; do not disclose whether an email account exists.
- Preserve email after an error; never preserve or echo the password.

### 3. Registration page

**Purpose:** Create an account with minimal friction and clear consent.

- Compact form panel with name, email, password, and password confirmation only if required by the identity system.
- Show password requirements before or as the password is entered; strength guidance must be textual as well as visual.
- Include required terms/privacy consent with links and optional, separately unchecked product updates consent.
- Primary “Create account” action; link to login.
- On success, show confirmation and the next step (email verification or onboarding), matching the actual authentication flow.
- Errors identify the affected field and retain safe inputs.

### 4. Forgot password page

**Purpose:** Start account recovery without account enumeration.

- Focused panel with “Reset your password,” short instructions, email field, and “Send reset link” action.
- After submission, use the same confirmation for known and unknown addresses.
- Offer a return-to-login link and support route.
- Include loading, invalid email, service error, and success states; prevent repeated accidental submission while pending.

### 5. Student dashboard

**Purpose:** Give a useful snapshot and one clear next action.

- Welcome header with student first name, current career target, and “Update goal” action.
- Top summary row: career readiness score with definition and “How it’s calculated,” skills completed, projects completed.
- Main column: learning progress / current roadmap milestone, recommended next skill with rationale, upcoming learning activities.
- Secondary column: profile completeness, recent achievements, and recent activity.
- Recommendation cards include estimated time, relevance to selected career, and a dismiss/save control.
- Score is explicitly framed as a progress indicator, not a hiring prediction; provide a text value and accessible chart summary.
- Empty onboarding state guides the student to choose a career and add or assess skills.

### 6. Student profile

**Purpose:** Manage student identity, goals, and shareable professional information.

- Profile header: avatar/initials, name, headline, target role, profile completeness, edit action.
- Sections: contact/preferences, education, career interests, experience, portfolio links, biography.
- Separate private account details from public/shareable profile fields; show visibility status per section.
- Edit via a clear form or inline edit pattern with save/cancel and unsaved-change protection.
- Empty state suggests adding education, interests, or work samples without blocking access to other pages.

### 7. Skills management

**Purpose:** Record, organize, and maintain skills and proficiency evidence.

- Page header with “Add skill” primary action; filter/search by skill name, category, proficiency, and evidence status.
- Skill list/table: skill, category, self-rated or assessed level, last updated, evidence, and row actions.
- Skill detail drawer/page: level definition, evidence/projects, assessment date, and edit history where available.
- Add/edit form: skill selection or custom skill, category, level with clear rubric, optional evidence, and notes.
- Empty state suggests taking an assessment or adding known skills.
- On mobile, use stacked skill cards with level and actions.

### 8. Skill assessment

**Purpose:** Help students evaluate proficiency consistently and capture evidence.

- Intro explains purpose, estimated time, number of questions/tasks, and whether responses can be resumed.
- Assessment flow: one question/task per view, progress indicator, back/next, save-and-exit when supported.
- Use a mix of self-rating and knowledge/practical questions only where appropriate; clearly distinguish self-reported from validated results.
- Accessible controls: keyboard-operable choices, clear labels, no color-only scales, and adequate touch targets.
- Review screen summarizes answers and asks for confirmation before submission.
- Results show skill level, confidence/assessment method, strengths, and recommended next step.
- Include interrupted, submission error, and retake states; do not lose answers on transient errors.

### 9. AI skill gap analysis

**Purpose:** Explain the difference between current skills and a selected career target.

- Header includes selected target career, target level, last analysis date, and “Change career target” / “Refresh analysis” actions.
- Summary panel: strengths, priority gaps, and an explanation of how the analysis was produced.
- Gap table/list: required skill, current level, target level, gap size, importance, and linked action.
- Priority ordering should explain impact and prerequisite relationships; allow filters by category or effort.
- AI-generated insights are labeled as recommendations and include “Why this?” context.
- Empty state asks the student to choose a target and add/assess skills. AI error state preserves profile data and offers retry or manual browsing.

### 10. Learning roadmap

**Purpose:** Sequence learning activities into a manageable plan.

- Header shows target career, estimated total effort (if known), progress, and edit-goal action.
- Roadmap grouped into phases or weeks, with milestones and prerequisite connections.
- Each item shows skill, activity, effort estimate, status, and a direct action (start, continue, mark complete where appropriate).
- Distinguish planned, in progress, complete, and blocked states with label and icon.
- Allow students to reorder or defer items only if the plan logic supports it; explain dependencies before changes.
- Mobile uses a vertical timeline; desktop may use a timeline or grouped list, not a dense Gantt chart.
- Empty state provides “Generate my roadmap” with a summary of required inputs.

### 11. Learning resources

**Purpose:** Find and manage resources matched to skills and roadmap items.

- Search and filters: skill, format, level, duration, and saved status.
- Resource cards/list rows: title, provider, format, skill match, level, duration, and save/open action.
- Show why a resource is recommended and whether it is internal or external; clearly indicate external navigation.
- Resource detail includes summary, expected learning outcome, required prerequisites, and related roadmap item.
- Saved resources view and no-results state with filter reset.
- External resources that are unavailable should produce a useful message and preserve the student’s roadmap.

### 12. Project recommendations

**Purpose:** Suggest practical projects that demonstrate target skills.

- Header tied to career target and skills the student wants to practice.
- Filters by skill, difficulty, estimated effort, and project type.
- Recommendation cards show project brief, skills practiced, difficulty, effort, suggested deliverables, and “Why this project?”.
- Actions: view details, save, and start project.
- Project detail page/panel describes scope, milestones, acceptance criteria, suggested tools, and evidence to submit.
- Empty state suggests completing a prerequisite or broadening filters; avoid presenting a recommendation as mandatory.

### 13. Project evaluation

**Purpose:** Submit project evidence and receive actionable feedback.

- Project header with brief, status, due date if applicable, and milestone checklist.
- Submission form supports project URL, description, and file upload only for supported file types and sizes; show constraints before upload.
- Review checklist lets students confirm required deliverables and describe their contribution.
- Before submission, summarize included evidence and provide an explicit submit action.
- Results view separates rubric criteria, strengths, improvement suggestions, and skill evidence; explain whether feedback is AI-generated or human-verified.
- Allow revision/resubmission when supported and preserve draft input after failures.
- Include upload progress, unsupported file, evaluation pending, evaluation failure, and completed states.

### 14. Progress tracking

**Purpose:** Show development over time and identify momentum or blockers.

- Date range and career-target filters.
- Overview metrics: roadmap completion, assessed skill growth, project activity, and learning time only when reliable data exists.
- Charts: progress by skill and activity over time, each with a textual summary and accessible data table.
- Activity timeline with date, action, and linked skill/resource/project.
- Explain calculation windows and distinguish estimated from recorded data.
- Empty state encourages one trackable action (assessment, roadmap activity, or project); no misleading zero values where data is missing.

### 15. Achievements

**Purpose:** Recognize milestones and motivate continued progress.

- Summary of earned achievements and next milestones.
- Achievement grid with icon, title, earned date, criteria, and status (earned/in progress/locked).
- Detail view explains criteria and the actions that counted.
- Share action only when supported and with a preview of the public information being shared.
- Empty state emphasizes the first attainable milestone and links to a relevant activity.
- Avoid streak pressure or shame-based language; allow achievements to be hidden from public profile.

### 16. Certificates

**Purpose:** Access, verify, and share completed credentials.

- Certificate list with title, issuer, issue date, related skills/project, and verification status.
- Certificate detail shows issuer, criteria, credential identifier or verification link when available, and share/download controls.
- Clearly distinguish platform completion certificates from externally accredited credentials.
- Empty state explains how certificates are earned and links to eligible learning paths.
- Handle unavailable downloads and expired/revoked verification states explicitly.

### 17. Career mapping

**Purpose:** Explore career options and compare required capabilities.

- Searchable career catalog with role, industry, level, and location filters where supported.
- Career detail: role overview, common skills, typical project evidence, related roles, and the student’s current match/gap.
- Comparison view for up to a small manageable set of careers, aligned on skill requirements and learning effort.
- “Set as my target” action updates the roadmap only after explaining the effect and confirming when existing plans change.
- AI-generated career suggestions are labeled, explain the signals considered, and remain dismissible.
- Empty state supports browsing roles without a completed profile.

### 18. Contact page

**Purpose:** Let students reach support or send product feedback.

- Public header and footer consistent with the home page; authenticated users retain app shell.
- Intro identifies support topics and expected response-time wording only if operationally verified.
- Form: name, email, topic, message, optional attachment only if supported, and privacy notice.
- Accessible validation, character guidance, clear submit state, and confirmation with next steps.
- Provide direct support alternatives only when valid. Rate limits or delivery failures should be surfaced without losing the message.

## 6. Core user journeys

### New student

Home → Registration → account verification (if required) → choose career target → add/assess skills → view skill gap → accept or adjust roadmap → start a resource or project.

### Returning student

Login → Dashboard → continue next roadmap activity → record completion/evidence → review progress and achievement.

### Project evidence

Project recommendations → project detail → start milestones → submit evidence → evaluation → revise if needed → add verified evidence to profile/skills.

### Account recovery

Login → Forgot password → neutral confirmation → reset through secure link → return to login.

## 7. Content and interaction guidance

- Use direct, supportive language: “Build confidence in SQL” rather than “You are weak at SQL.”
- Every recommendation should answer: **What is it? Why is it relevant? What should I do next?**
- Use consistent verbs: Start, Continue, Review, Save, Submit, Update, and Explore.
- Keep primary actions specific. Avoid generic “Click here.”
- Confirm destructive or plan-altering actions. Provide undo when practical.
- Distinguish student-entered data, AI suggestions, assessment results, and verified achievements.
- Use dates, durations, and proficiency scales consistently throughout the product.

## 8. Accessibility and responsive acceptance criteria

- Meet WCAG 2.2 AA contrast targets for text and controls; verify the actual rendered color combinations.
- All functionality is available by keyboard, with a visible focus indicator and logical focus order.
- Forms have programmatic labels, instructions, and announced validation errors.
- Screen readers receive meaningful names for buttons, navigation landmarks, charts, progress indicators, and dialogs.
- Charts and scores have text alternatives; status is not communicated with color alone.
- Support zoom/reflow without loss of content or functionality and respect reduced-motion preferences.
- Touch targets should be at least 44 × 44 CSS px where practical.
- At 320 px viewport width, content remains usable without page-level horizontal scrolling.
- Test desktop, tablet, and mobile layouts against loading, empty, error, and success states—not only populated screens.

## 9. Delivery sequence

1. Validate terminology, student personas, and the career-readiness score definition.
2. Wireframe the application shell and shared patterns, then the dashboard and career-to-roadmap journey.
3. Design authentication and onboarding, including recovery and validation states.
4. Design skill, assessment, analysis, roadmap, resource, and project experiences as one connected workflow.
5. Design progress, achievements, certificates, profile, career mapping, and contact.
6. Create desktop, tablet, and mobile variants; document component states and interactions.
7. Prototype key journeys and conduct keyboard, screen-reader, and usability reviews.
8. Handoff tokens, components, responsive rules, content, and state specifications to engineering.

## 10. Open product decisions before high-fidelity design

- Exact definition, inputs, and display language for the career-readiness score.
- Whether assessments are self-reported, question-based, practical, or a combination by skill.
- Which project evaluation feedback is AI-generated and what, if anything, is human-verified.
- Whether certificates have external accreditation or platform-only completion status.
- Which profile fields are public, private, or shareable by the student.
- Supported SSO methods, file upload constraints, external resource integrations, and data retention rules.
- Whether roadmaps are generated automatically, manually curated, or hybrid, and what students may reorder.

Resolve these decisions before presenting unverified product behavior as a promise in the UI.
