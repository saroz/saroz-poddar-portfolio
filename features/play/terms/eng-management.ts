import { defineTerms } from './define';

export const engManagement = defineTerms('eng-management', [
  // Beginner
  [1, 'Standup', 'A short daily meeting to sync on progress and blockers', 'A brief team check-in, often 15 minutes: what moved, what’s next, and what’s blocked. Detail goes to follow-ups.'],
  [1, 'Sprint', 'A fixed time box, often two weeks, for a set of work', 'In Scrum, a short iteration with a goal. The team plans at the start and reviews and reflects at the end.', 'https://scrumguides.org/scrum-guide.html'],
  [1, 'Backlog', 'The ordered list of work still to do', 'All candidate work, ordered by value. The top is refined and ready; the bottom can stay rough.'],
  [1, 'Retro', 'A meeting to reflect on how the team worked', 'A retrospective looks back at a sprint or project: what went well, what didn’t, and one or two changes to try.'],
  [1, 'Kanban', 'A board of columns where work flows from to-do to done', 'A flow-based method that visualises work and limits work in progress, so items finish before new ones start.'],
  [1, 'Roadmap', 'A plan of what the team will deliver and roughly when', 'A view of priorities over time. Good roadmaps show outcomes and confidence, not promised dates for every feature.'],
  [1, 'One-on-one', 'A regular private meeting between a manager and a report', 'A recurring 1:1 that belongs to the report: feedback, growth, concerns and context, not just status updates.'],
  [1, 'Mentor', 'An experienced person who guides someone’s growth', 'Someone who shares advice and perspective. Mentoring is about growth; it’s different from managing someone’s work.'],
  // Practitioner
  [2, 'Velocity', 'How much work a team finishes per sprint', 'A planning aid based on completed estimates. It helps a team forecast its own work, and is misused when compared across teams.'],
  [2, 'OKR', 'Goal framework of objectives and measurable key results', 'Objectives and Key Results: an inspiring objective with a few measurable outcomes that show whether it was reached.'],
  [2, 'Tech debt', 'The future cost of shortcuts taken in the code today', 'Design or code choices that speed things up now but make later changes slower. It should be tracked and paid down deliberately.'],
  [2, 'Estimate', 'A best guess at how big or long a piece of work is', 'A forecast with uncertainty, in story points or time. Ranges and assumptions make estimates more honest.'],
  [2, 'RACI', 'Chart of who is responsible, accountable, consulted and informed', 'A responsibility matrix that clears up who does the work, who owns the decision, who gives input and who just needs to know.'],
  [2, 'Postmortem', 'A write-up after an incident about what happened and why', 'A review of an outage or failure: timeline, impact, causes and follow-up actions, focused on systems not blame.', 'https://sre.google/sre-book/postmortem-culture/'],
  [2, 'Delegate', 'Handing ownership of work to someone else', 'Giving someone a task along with the authority and context to do it, then supporting rather than micromanaging.'],
  [2, 'Scope', 'What is in and out of a project', 'The agreed boundaries of the work. Scope creep is when requirements grow without time or people growing with them.'],
  // Lead
  [3, 'DORA', 'Four metrics for software delivery performance', 'Deployment frequency, lead time for changes, change failure rate and time to restore service, from the DORA research program.', 'https://dora.dev/'],
  [3, 'Bus factor', 'How many people could leave before a project stalls', 'The number of team members who hold critical knowledge. A bus factor of one is a risk to fix with docs and pairing.'],
  [3, 'Headcount', 'The number of roles a team is approved to hire', 'Budgeted positions. Planning headcount means deciding which roles unlock the most impact next.'],
  [3, 'Calibrate', 'Aligning ratings across managers so reviews are fair', 'Calibration sessions compare performance assessments across teams to keep standards consistent and reduce bias.'],
  [3, 'Skip-level', 'A meeting with your manager’s manager', 'A conversation that skips a layer of the org chart, giving leaders direct signal and reports a wider view.'],
  [3, 'Conway', 'The law that systems mirror the team structure that builds them', 'Conway’s law: organisations design systems that copy their communication structure, so team design shapes architecture.'],
  [3, 'SLO', 'A reliability target, like 99.9% of requests succeeding', 'A service level objective sets a measurable goal for an SLI. The gap to 100% is the error budget a team can spend.', 'https://sre.google/sre-book/service-level-objectives/'],
  [3, 'Blameless', 'A culture that looks at systems, not people, after failures', 'Blameless reviews assume people acted reasonably with what they knew, so the team learns what in the system let it happen.'],
]);
