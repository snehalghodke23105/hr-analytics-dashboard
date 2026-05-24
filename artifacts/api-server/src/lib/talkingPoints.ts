export interface ConversationGuideSection {
  topic: string;
  questions: string[];
}

export interface StayInterviewGuide {
  urgency: "critical" | "high" | "standard";
  openingQuestion: string;
  conversationGuide: ConversationGuideSection[];
  redFlags: string[];
  recommendedActions: string[];
  suggestedInterviewer: string;
}

const BASE_OPENING_QUESTIONS = [
  "What gets you excited to come to work each day?",
  "If you could change one thing about your role, what would it be?",
  "What would make you feel more valued in your work here?",
  "What keeps you here — and what might pull you away?",
  "Walk me through what a great week looks like for you at this company.",
];

const SATISFACTION_LOW_QUESTIONS = [
  "What aspects of your role feel most frustrating or unfulfilling right now?",
  "On a scale of 1–10, how satisfied are you with your current day-to-day work — and what would move that number up?",
  "Is there something specific that changed your experience here recently?",
  "What would need to be different for you to feel re-energized about your work?",
];

const OVERTIME_QUESTIONS = [
  "How sustainable does your current workload feel over the next 6 months?",
  "What parts of your job consistently run over your expected hours?",
  "Do you feel the extra hours are recognized and rewarded appropriately?",
  "What would help you protect time outside of work — more resources, clearer priorities, or something else?",
];

const WLB_POOR_QUESTIONS = [
  "How are you feeling about the balance between work and the rest of your life right now?",
  "Is there a specific project or responsibility driving the imbalance?",
  "What would a healthy work-life balance look like for you, concretely?",
  "What's one thing the company could change tomorrow that would meaningfully improve your balance?",
];

const EARLY_TENURE_QUESTIONS = [
  "How does the reality of working here compare to what you expected when you joined?",
  "Who has been most helpful in getting you up to speed — and where have you felt unsupported?",
  "What does a successful next 6 months look like to you in this role?",
  "Are there skills or projects you were hoping to work on that you haven't had the opportunity to explore yet?",
];

const LOW_PERFORMANCE_QUESTIONS = [
  "How clear do you feel about what success looks like in your current role?",
  "Are there blockers or gaps in resources that are making it hard to perform at your best?",
  "How often do you feel you get useful feedback from your manager?",
  "What kind of support or development would help you feel more confident in your work?",
];

const HIGH_TURNOVER_DEPT_QUESTIONS = [
  "I want to be transparent — we've had some turnover on the team recently. How has that affected you?",
  "When colleagues leave, what do you think is driving their decisions?",
  "Does the team feel stable enough for you to do your best work?",
  "What's one thing we could do to make this team a place people want to stay long-term?",
];

const LOW_ATTENDANCE_QUESTIONS = [
  "How has your energy and motivation been over the past few months?",
  "Is there anything going on — professionally or personally — that's making it hard to be fully present?",
  "What would make coming in feel more worthwhile?",
];

const CAREER_GROWTH_QUESTIONS = [
  "Where do you see your career in 2–3 years, and does this role have a path to get you there?",
  "When did you last feel like you were growing professionally?",
  "Are there opportunities you're looking for that you haven't found here yet?",
  "What's your relationship like with your manager around career development?",
];

const COMPENSATION_PROBE_QUESTIONS = [
  "Do you feel your compensation reflects the value you bring to the team?",
  "Have you seen market rates recently that made you reconsider your position here?",
];

export function generateStayInterviewGuide(emp: {
  riskScore: number;
  riskLevel: string;
  riskFactors: string[];
  satisfactionScore: number;
  overtime: string;
  workLifeBalance: number;
  yearsAtCompany: number;
  performanceRating: number;
  department: string;
  attendanceRate: number;
  salary: number;
  id: number;
}): StayInterviewGuide {
  const factors = new Set(emp.riskFactors);
  const sections: ConversationGuideSection[] = [];
  const redFlags: string[] = [];
  const recommendedActions: string[] = [];

  // Opening question — pick deterministically based on dominant factor
  const openingIdx = emp.id % BASE_OPENING_QUESTIONS.length;
  const openingQuestion = BASE_OPENING_QUESTIONS[openingIdx];

  // Always include career growth — universal and non-threatening
  sections.push({
    topic: "Career Growth & Development",
    questions: CAREER_GROWTH_QUESTIONS.slice(0, 2),
  });

  // Satisfaction
  if (emp.satisfactionScore < 3.0) {
    sections.push({
      topic: "Role Satisfaction",
      questions: SATISFACTION_LOW_QUESTIONS,
    });
    redFlags.push("Deflects all positive aspects of the role");
    redFlags.push("Mentions specific incidents or relationships as negative turning points");
    recommendedActions.push("Schedule a follow-up with their direct manager within 2 weeks");
    if (emp.satisfactionScore < 2.0) {
      recommendedActions.push("Consider a role realignment or internal transfer conversation");
    }
  }

  // Overtime
  if (emp.overtime === "Yes") {
    sections.push({
      topic: "Workload & Sustainability",
      questions: OVERTIME_QUESTIONS,
    });
    redFlags.push("Describes overtime as 'always' or 'expected' without acknowledgment from management");
    redFlags.push("Mentions physical or mental exhaustion unprompted");
    recommendedActions.push("Review workload with their manager and identify tasks to redistribute");
  }

  // Work-life balance
  if (emp.workLifeBalance <= 2) {
    sections.push({
      topic: "Work-Life Balance",
      questions: WLB_POOR_QUESTIONS,
    });
    redFlags.push("Cannot identify a single thing that would help their balance");
    redFlags.push("Reports balance has been poor for more than 6 months");
    recommendedActions.push("Explore flexible working arrangement (compressed hours, WFH days)");
  }

  // Early tenure
  if (emp.yearsAtCompany <= 1) {
    sections.push({
      topic: "Onboarding & Early Experience",
      questions: EARLY_TENURE_QUESTIONS,
    });
    redFlags.push("Reports feeling isolated or without a clear point of contact");
    redFlags.push("Compares current role unfavorably to a previous employer unprompted");
    recommendedActions.push("Assign or reassign a peer mentor immediately");
    recommendedActions.push("Schedule a 90-day check-in if not already done");
  }

  // Low performance
  if (emp.performanceRating <= 2) {
    sections.push({
      topic: "Performance & Support",
      questions: LOW_PERFORMANCE_QUESTIONS,
    });
    redFlags.push("Blames external factors exclusively without any self-reflection");
    redFlags.push("Indicates no clarity on performance expectations");
    recommendedActions.push("Create a structured development plan with monthly milestones");
    recommendedActions.push("Increase 1:1 cadence with direct manager to bi-weekly");
  }

  // High-turnover department
  if (["Sales", "Customer Support"].includes(emp.department)) {
    sections.push({
      topic: "Team Stability & Culture",
      questions: HIGH_TURNOVER_DEPT_QUESTIONS,
    });
    redFlags.push("Mentions multiple colleagues who have recently left or are planning to leave");
    redFlags.push("Describes a 'culture of leaving' on the team");
    recommendedActions.push("Facilitate a team-level conversation about stability and morale");
  }

  // Low attendance
  if (emp.attendanceRate < 92) {
    sections.push({
      topic: "Engagement & Presence",
      questions: LOW_ATTENDANCE_QUESTIONS,
    });
    redFlags.push("Appears disengaged or distracted during the conversation itself");
    redFlags.push("Cannot articulate reasons for absences or is vague");
    recommendedActions.push("Check for any personal circumstances that may warrant accommodation");
  }

  // Compensation probe (for lower-paid departments)
  if (emp.salary < 70000) {
    sections.push({
      topic: "Compensation & Recognition",
      questions: COMPENSATION_PROBE_QUESTIONS,
    });
    redFlags.push("Explicitly mentions a competing offer or recruiter outreach");
    recommendedActions.push("Benchmark salary against current market rates and escalate to Total Rewards if gap exists");
  }

  // Urgency
  let urgency: "critical" | "high" | "standard" = "standard";
  if (emp.riskScore >= 80) urgency = "critical";
  else if (emp.riskScore >= 60) urgency = "high";

  // Universal red flags
  redFlags.push("Says 'I'm fine' to every question without elaboration");
  redFlags.push("Has already been approached by external recruiters (self-reported)");

  // Universal recommended actions
  recommendedActions.push("Document conversation outcomes and schedule a 30-day follow-up");
  recommendedActions.push("Share anonymized themes with department head within 1 week");

  // Suggested interviewer
  let suggestedInterviewer = "HR Business Partner";
  if (urgency === "critical") suggestedInterviewer = "HR Director + Direct Manager";
  else if (emp.performanceRating <= 2) suggestedInterviewer = "HR Business Partner (skip-level)";
  else if (emp.yearsAtCompany <= 1) suggestedInterviewer = "Direct Manager + HR Buddy";

  return {
    urgency,
    openingQuestion,
    conversationGuide: sections,
    redFlags: [...new Set(redFlags)],
    recommendedActions: [...new Set(recommendedActions)],
    suggestedInterviewer,
  };
}
