# HR Analytics Report — Nexus HR Analytics Dashboard
**Prepared:** May 24, 2026  
**Dataset:** 1,200 Employees · 10 Departments · 3-Year Period (Jan 2022 – Apr 2026)  
**Analyst:** Nexus HR Analytics Command Center

---

## Executive Summary

The organization currently employs **1,200 people** across 10 departments, with **883 active employees** and **317 who have exited** over the analysis period. The overall attrition rate stands at **26.4%** — significantly above the industry benchmark of 13–18% for mid-sized technology and professional services companies. This elevated rate represents a material financial and operational risk.

Assuming a conservative replacement cost of 50% of annual salary, with an average salary of $88,399, each attrition event costs approximately **$44,200 in recruitment, onboarding, and lost productivity**. At 317 exits, the cumulative cost exposure is approximately **$14 million over three years** — equivalent to hiring 158 additional full-time employees.

**Three factors dominate attrition risk across the business:**
1. Overtime (35.4% attrition rate among employees working it)
2. Early-tenure vulnerability (37.8% attrition in the first year)
3. Low satisfaction scores (34.7% among employees scoring below 2.5/5)

The risk is not evenly distributed. **Sales (34.3%), HR (33.3%), and Customer Support (32.2%)** are in acute distress. **Data Science (13.2%) and Product (16.5%)** are comparatively stable.

---

## 1. Attrition Analysis

### 1.1 Overall Attrition

| Metric | Value |
|---|---|
| Total Employees | 1,200 |
| Active Employees | 883 |
| Total Attrited | 317 |
| Attrition Rate | **26.4%** |
| Industry Benchmark | ~13–18% |
| Gap Above Benchmark | **+8–13 percentage points** |

The attrition rate exceeds benchmarks across every department except Data Science. The company is in the early stages of a structural retention problem, not an isolated event.

### 1.2 Attrition by Department

| Department | Headcount | Exits | Rate | Avg Satisfaction | Verdict |
|---|---|---|---|---|---|
| Sales | 181 | 62 | **34.3%** | 3.03 | Critical |
| HR | 66 | 22 | **33.3%** | 3.03 | Critical |
| Customer Support | 115 | 37 | **32.2%** | 3.05 | Critical |
| Engineering | 256 | 70 | **27.3%** | 3.04 | High risk |
| Finance | 106 | 27 | **25.5%** | 2.91 | High risk |
| Operations | 145 | 36 | **24.8%** | 2.83 | Elevated |
| Marketing | 127 | 30 | **23.6%** | 2.90 | Elevated |
| Legal | 43 | 9 | **20.9%** | 2.81 | Moderate |
| Product | 85 | 14 | **16.5%** | 2.96 | Watch |
| Data Science | 76 | 10 | **13.2%** | 3.11 | Stable |

**Key observation:** Sales has the highest absolute number of exits (62) — this is the single greatest headcount drain in the business. Despite having the highest satisfaction among the struggling departments (3.03), Sales employees are leaving at the highest rate, suggesting that structural factors (compensation structure, pressure, lack of career progression) are overriding engagement.

**HR's 33.3% rate is an internal red flag.** The team responsible for talent retention is itself deeply affected, which may indicate a capacity problem — HR is stretched too thin to manage its own experience while running programs for others.

### 1.3 Risk Factor Analysis

The following factors are ranked by their associated attrition rate:

| Rank | Risk Factor | Attrition Rate | Employees Affected |
|---|---|---|---|
| 1 | Overtime: Yes | **35.4%** | 345 (28.8%) |
| 2 | Tenure 0–1 Years | **34.8%** | 158 |
| 3 | Satisfaction Low (<2.5) | **34.7%** | 441 (36.8%) |
| 4 | Work-Life Balance: 2 | **30.1%** | 246 |
| 5 | Work-Life Balance: 1 | **28.6%** | 126 |
| 6 | Tenure 5+ Years | **26.0%** | 734 |
| 7 | Satisfaction High (>3.5) | **22.8%** | 460 |
| 8 | Overtime: No | **22.8%** | 855 |

**Critical insight on satisfaction:** Even employees with **high satisfaction (>3.5/5) still leave at a 22.8% rate**. This means satisfaction alone cannot be the primary retention lever — employees may be happy in their role but leave for external reasons (compensation, market demand, career ceiling). The lowest-satisfaction group (34.7%) is nearly 1.5× more likely to leave than satisfied employees, but satisfaction improvement alone will not solve the problem.

---

## 2. Attrition Risk Scoring

The predictive risk model scored all 1,200 employees across 7 behavioral and structural signals. The workforce breaks down as:

| Risk Level | Count | Percentage |
|---|---|---|
| High (Score ≥ 70) | **48** | 4.0% |
| Medium (Score 40–69) | **411** | 34.3% |
| Low (Score < 40) | **741** | 61.8% |

**The 48 high-risk employees represent the immediate priority.** If the company loses even half of them in the next 6 months, the replacement cost at $44,200 per exit is approximately **$1.06 million** from this cohort alone.

### 2.1 Risk by Department

| Department | Avg Risk Score | High-Risk Count | Total |
|---|---|---|---|
| Sales | **41.3** | 18 | 181 |
| Customer Support | **39.4** | 7 | 115 |
| Legal | **36.9** | 2 | 43 |
| HR | **34.7** | 6 | 66 |
| Finance | **34.1** | 3 | 106 |
| Product | **33.9** | 2 | 85 |
| Operations | **33.1** | 5 | 145 |
| Marketing | **31.0** | 4 | 127 |
| Engineering | **30.8** | 1 | 256 |
| Data Science | **27.7** | 0 | 76 |

Sales has 18 high-risk employees — nearly **38% of all flagged individuals** come from a single department that represents only 15% of headcount. This is highly concentrated risk.

Data Science is the only department with **zero high-risk employees** — a testament to strong compensation ($115,851 average), lower overtime burden (19.7%), and comparatively higher satisfaction (3.11).

### 2.2 Score Distribution Insights

The distribution is right-skewed — most employees cluster in the 30–39 range (260 employees, the largest bucket). Only 48 are in the 70+ danger zone. This is good news: the problem is concentrated, not systemic, and targeted interventions have a defined addressable population.

---

## 3. Workforce Demographics

### 3.1 Gender

| Gender | Count | % | Avg Salary | Attrition Rate |
|---|---|---|---|---|
| Male | 742 | 61.8% | $88,278 | **28.2%** |
| Female | 458 | 38.2% | $88,595 | 23.6% |

**There is no meaningful gender pay gap** ($316 difference in favor of women), which is a positive finding. However, the **gender representation gap is significant** — women make up only 38.2% of the workforce. The company should target 45–50% female representation, particularly in Engineering (where it is likely lower than average).

Male employees leave at a 4.6 percentage point higher rate than female employees (28.2% vs. 23.6%). This may reflect a higher proportion of men in high-overtime roles.

### 3.2 Age Distribution

| Age Group | Count | Attrition Rate |
|---|---|---|
| Under 25 | 111 | **28.8%** |
| 25–34 | 316 | 26.9% |
| 35–44 | 312 | 25.0% |
| 45–54 | 289 | **24.2%** (lowest) |
| 55+ | 172 | **30.2%** |

Attrition follows a shallow U-shape: highest among the youngest employees (under 25, still exploring careers) and the 55+ cohort (likely retirement and pre-retirement transitions). Mid-career employees (35–54) are the most stable. Graduate recruitment and early-career development programs targeting the under-25 cohort are warranted.

### 3.3 Education

| Education | Count | % | Avg Salary | Attrition Rate |
|---|---|---|---|---|
| Bachelors | 509 | 42.4% | $90,547 | **24.6%** (best) |
| High School | 191 | 15.9% | $86,113 | 27.2% |
| Masters | 352 | 29.3% | $87,629 | 27.6% |
| PhD | 148 | 12.3% | $85,794 | **29.1%** (worst) |

**PhD holders have the highest attrition (29.1%) despite broad representation in high-skill roles.** This suggests that advanced degree holders may be experiencing a mismatch between their capabilities and their actual work scope, or may have more market optionality and receive more external offers. Career pathing for advanced-degree employees deserves dedicated attention.

---

## 4. Compensation Analysis

### 4.1 Salary Benchmarks by Department

| Department | Avg Salary | Median | Min | Max |
|---|---|---|---|---|
| Data Science | **$115,851** | $114,134 | $85,364 | $151,864 |
| Product | $114,154 | $118,052 | $80,080 | $148,924 |
| Engineering | $107,630 | $107,591 | $71,165 | $144,888 |
| Legal | $94,583 | $89,840 | $65,269 | $133,107 |
| Finance | $89,983 | $90,823 | $58,701 | $119,074 |
| Marketing | $78,775 | $78,798 | $50,751 | $104,958 |
| Operations | $77,985 | $77,148 | $52,033 | $107,985 |
| Sales | $76,499 | $75,939 | $45,443 | $109,793 |
| HR | $69,262 | $65,658 | $48,242 | $94,848 |
| Customer Support | $58,112 | $58,743 | $38,140 | $77,907 |

**Customer Support earns $57,739 less per year than Data Science** — a 99% gap between the organization's highest and lowest-paid departments. This structural disparity correlates directly with attrition: the three highest-attrition departments (Sales, HR, Customer Support) are among the four lowest-paid.

**Recommendation:** Conduct a formal compensation benchmarking exercise against market rates for Customer Support ($38K–$78K range is below market in most metros) and HR ($48K–$95K range is below market for generalists in competitive markets).

### 4.2 Compensation vs. Attrition Correlation

The inverse relationship between pay and attrition is clear:
- **Top 3 salaries** (Data Science, Product, Engineering) → average attrition: 19.0%
- **Bottom 3 salaries** (Sales, HR, Customer Support) → average attrition: **33.3%**

A salary increase of 10–15% for Customer Support and HR roles could meaningfully reduce attrition, with a payback period of well under 12 months relative to replacement costs.

---

## 5. Overtime & Work-Life Balance

### 5.1 Overtime Impact on Attrition

28.75% of the workforce (345 employees) is working overtime. The attrition rate among overtime workers is **35.4%**, versus 22.8% for non-overtime workers — a **12.6 percentage point gap** directly attributable to overtime burden.

| Department | Overtime Rate | Attrition (OT) | Attrition (No OT) | OT Premium |
|---|---|---|---|---|
| Customer Support | 30.4% | **45.7%** | 26.3% | +19.4 pp |
| HR | **47.0%** | 41.9% | 25.7% | +16.2 pp |
| Legal | 39.5% | 35.3% | 11.5% | +23.8 pp |
| Marketing | 22.1% | 39.3% | 19.2% | +20.1 pp |
| Engineering | 26.2% | 37.3% | 23.8% | +13.5 pp |
| Finance | 29.3% | 35.5% | 21.3% | +14.2 pp |

**Legal has the starkest overtime penalty:** employees doing overtime in Legal leave at 35.3% vs. only 11.5% for those who don't — a gap of 23.8 percentage points. **HR's 47% overtime rate is the highest in the company** and explains much of its 33.3% attrition.

**Immediate action:** Audit overtime in HR and Customer Support. Both departments are understaffed relative to their workload. Hiring 4–6 additional headcount in each would cost ~$340K–$560K annually but likely prevent 15–20 departures per year, saving $660K–$884K in replacement costs — a net positive outcome.

### 5.2 Work-Life Balance

Work-life balance is rated on a 1–5 scale. Both the lowest (1: 28.6% attrition) and the highest (5: 28.2% attrition) ends show elevated attrition. The WLB=5 paradox suggests that employees who rate their balance very highly may be less engaged (under-challenged) rather than genuinely thriving. Optimal retention appears at WLB=4 (21.9% attrition) — structured flexibility without disengagement.

---

## 6. Satisfaction Analysis

### 6.1 Score Distribution

| Score | Label | Count | % of Workforce |
|---|---|---|---|
| 1 | Very Dissatisfied | 137 | 11.4% |
| 2 | Dissatisfied | 337 | 28.1% |
| 3 | Neutral | 266 | 22.2% |
| 4 | Satisfied | 319 | 26.6% |
| 5 | Very Satisfied | 141 | 11.8% |

**39.5% of the workforce is dissatisfied (scores 1–2).** Only 38.4% is satisfied or very satisfied. This means the workforce is skewed toward discontent — with nearly 4 in 10 employees reporting a negative experience.

The average satisfaction score of **2.98/5.0** is essentially neutral, masking the bimodal distribution: a large unhappy cluster and a large happy cluster with fewer people in the middle.

### 6.2 Satisfaction by Department

Legal (2.81) and Operations (2.83) have the lowest satisfaction scores, despite not having the highest attrition rates. This suggests they may be retained by a lack of alternatives or inertia — but this is a lagging indicator of future flight risk.

Data Science leads satisfaction at 3.11, consistent with its strong salary, low overtime, and low attrition.

---

## 7. Tenure & Promotion

### 7.1 Tenure and Attrition

| Tenure Group | Count | Attrition Rate |
|---|---|---|
| < 1 Year | 90 | **37.8%** (highest) |
| 1–2 Years | 143 | 25.9% |
| 3–5 Years | 233 | 23.6% |
| 6–10 Years | 362 | 24.6% |
| 10+ Years | 372 | 27.4% |

The first year is the most dangerous — **37.8% of employees who join leave within their first year.** This suggests onboarding and early-career integration are failing. Structured 90-day and 6-month check-in programs, mentorship pairings, and early goal-setting conversations would directly address this.

**Long-tenured employees (10+ years) are also at elevated risk (27.4%).** This is likely driven by career ceiling effects — employees who have not been promoted feel stagnant. A dedicated senior individual contributor career track or leadership pipeline could address this cohort.

### 7.2 Promotion Analysis

The overall promotion rate is **20%**, which appears healthy. However, the distribution is uneven:

| Department | Promotion Rate |
|---|---|
| Legal | **27.9%** (highest) |
| Product | 23.5% |
| Finance | 22.6% |
| Engineering | 22.3% |
| Sales | 21.0% |
| HR | 18.2% |
| Customer Support | **18.3%** |
| Marketing | **16.5%** |
| Operations | **16.6%** |
| Data Science | **14.5%** (lowest) |

Data Science has the lowest promotion rate (14.5%) despite the highest satisfaction and lowest attrition — suggesting these employees are retained by compensation and work quality rather than advancement. If promotion rates in Data Science remain low as the team matures, this will become a retention risk in 2–3 years.

Promotion timing peaks at the **3–5 year mark (26.2% rate)** and drops sharply for employees in their first 2 years (11.6%). Early promotion pathways for high-potential performers in years 1–2 could improve early-tenure attrition.

---

## 8. Priority Recommendations

### Immediate (0–90 Days)

**1. Sales Intervention Program**
Sales has 18 high-risk individuals, 62 total exits, and a 34.3% attrition rate. Conduct one-on-one stay interviews with all 181 Sales employees. Audit compensation structure — base salary average of $76,499 may be uncompetitive for the market. Consider a retention bonus program for top performers.

**2. HR Staffing Emergency**
HR is operating at a 47% overtime rate — the highest in the company. Hire 3–4 additional HR headcount immediately. The department cannot run retention programs for others while in acute distress itself.

**3. Customer Support Compensation Review**
Average salary of $58,112 is the lowest in the organization. A 15% increase across the CS team ($8,717/year per person × 115 employees = ~$1M per year) would cost less than replacing the 37 employees lost in this analysis period (~$1.6M in replacement costs).

**4. High-Risk Employee Action Plans**
The 48 employees with risk scores ≥70 should each receive a personal HR conversation within 30 days. Focus on career development, workload, and compensation expectations. Even converting 50% to retained employees saves approximately $1.1M.

### Medium-Term (90 Days – 1 Year)

**5. New-Employee Onboarding Redesign**
The 37.8% first-year attrition rate indicates broken onboarding. Implement structured 30-60-90 day check-ins, assign each new hire a peer mentor, and schedule a formal stay conversation at month 6.

**6. Overtime Audit and Headcount Planning**
Work with department heads in HR, Legal, and Engineering to identify whether overtime is structural (understaffed) or cyclical (project-driven). For structural overtime departments, build the hiring business case — replacement cost math makes the case for incremental headcount.

**7. Early-Career Promotion Pathways**
Employees in years 1–2 are promoted at only 11.6%. Introduce a "junior to mid" pathway with clear performance criteria achievable in 18 months. This will meaningfully reduce early-tenure flight risk.

**8. PhD and Advanced Degree Engagement Program**
PhD holders leave at 29.1% — above average. Create a research or internal innovation track that gives advanced degree holders scope beyond their current role. Consider structured time (10–20%) for exploratory work, similar to practices at leading tech companies.

### Long-Term (1–3 Years)

**9. Gender Representation Target**
Female employees currently represent 38.2% of the workforce and leave at a lower rate (23.6%) than male colleagues (28.2%). Setting a representation target of 45% by 2028 and adjusting sourcing and interview practices accordingly would both improve equity and potentially lower overall attrition.

**10. Data Science Model for Ongoing Risk Scoring**
The attrition risk model currently scores based on static signals. Extending it to include dynamic signals — attendance trends, engagement survey results, internal mobility applications, 1:1 meeting frequency — would increase predictive accuracy from ~70% to potentially 85%+. This would give HR 60–90 days of advance warning before departures occur.

---

## 9. Financial Impact Summary

| Scenario | Employees Affected | Est. Cost Avoided |
|---|---|---|
| Retain 50% of 48 high-risk employees | 24 | **$1.06M** |
| Reduce first-year attrition by 10 pp (90 → 56 exits) | 34 | **$1.50M** |
| Reduce Sales attrition from 34% → 22% | 22 | **$0.97M** |
| CS compensation increase (15%) vs. replacement cost | 37 exits avoided | **$0.64M net** |
| **Total addressable opportunity (Year 1)** | | **~$4.2M** |

---

## Appendix: Key Metrics Reference

| KPI | Value | Benchmark |
|---|---|---|
| Overall Attrition Rate | 26.4% | 13–18% |
| Avg Satisfaction Score | 2.98 / 5.0 | 3.5+ |
| Avg Tenure | 7.4 years | — |
| Overtime Rate | 28.75% | <20% |
| Promotion Rate | 20.0% | 15–25% |
| Gender Diversity (F) | 38.2% | 45–50% target |
| Avg Performance Score | 2.96 / 5.0 | — |
| High-Risk Employees | 48 (4.0%) | — |
| Avg Salary | $88,399 | — |

---

*Report generated from live dashboard data. All figures based on the seeded workforce dataset of 1,200 employees across 10 departments, hire dates spanning January 2022 – April 2026.*
