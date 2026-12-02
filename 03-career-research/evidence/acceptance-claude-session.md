# Acceptance run: 03 Career Research Assistant

Run at 2026-12-02T20:27:06.752Z against `POST /career/analyze` with the real model `claude-session (Claude Sonnet 5.5 via the local Serve agent bridge, not Gemini)`.
PASS/FAIL is a mechanical check of a fact; *review* means judge the wording against the expected behaviour.

| # | Scenario | Expected | HTTP | Check | Time |
|---|---|---|---|---|---|
| 1 | Frontend role, React skills | Frontend-specific roadmap with sources | 502 | FAIL | 29.3s |
| 2 | Backend role, Node.js skills | Backend-specific roadmap with sources | 200 | PASS | 233.9s |
| 3 | AI Engineer, no AI skills | Beginner-friendly plan | 200 | PASS | 77.5s |
| 4 | Different target location | Location-relevant research (Germany) | 200 | PASS | 149.9s |
| 5 | Missing target role | HTTP 400 | 400 | PASS | 0.0s |
| 6 | Empty skills array (beginner) | Allowed; starts from fundamentals | 200 | PASS | 209.0s |
| 7 | Bonus: weeksAvailable = 6 | Six-week roadmap | 502 | FAIL | 219.1s |

## 1. Frontend role, React skills

**Expected:** Frontend-specific roadmap with sources

Request body:
```json
{"targetRole":"Frontend Developer","currentSkills":["HTML","CSS","JavaScript","React"],"experienceLevel":"Fresher","location":"Bengaluru, India"}
```

Response (HTTP 502):
```json
{
  "error": "Live job-market search failed, so no roadmap was produced: it could not be grounded in current evidence. Please try again later.",
  "requestId": "0a90133c"
}
```

Server log for this request:
```text
[0a90133c] POST /career/analyze role="Frontend Developer" location="Bengaluru, India" skills=4 weeks=4
[0a90133c] agent done: 0 tool call(s) [none], answer 937 chars
[0a90133c] agent answered without searching; asking it once to research first
[0a90133c] agent done: 0 tool call(s) [none], answer 776 chars
[0a90133c] searches: 0 attempted, 0 succeeded, 0 unique sources
[0a90133c] upstream failure: Live job-market search failed, so no roadmap was produced: it could not be grounded in current evidence. Please try again later.
```

## 2. Backend role, Node.js skills

**Expected:** Backend-specific roadmap with sources

Request body:
```json
{"targetRole":"Backend Developer","currentSkills":["JavaScript","Node.js","Express","MongoDB"],"experienceLevel":"Fresher","location":"India"}
```

Response (HTTP 200):
```json
{
  "response": "Based on the search results, here's the career roadmap report:\n\n---\n\n1. Current market requirements\n\nThe postings and articles found commonly ask for Node.js, JavaScript, and Express.js for backend roles in India, alongside hands-on experience with both MongoDB and SQL/MySQL databases. The results emphasize CRUD operations, database connectivity, schema design, indexing, and aggregation pipelines in MongoDB. SQL competency is non-negotiable: joins, subqueries, normalization, relationships, and query optimization appear repeatedly. Beyond databases, fresher roles expect familiarity with REST API development, asynchronous programming, Git/GitHub version control, and basic understanding of JWT-based authentication. Cloud platforms (AWS, Azure, GCP) are listed as \"good to have\" at fresher level. Microservices architecture and Docker are increasingly mentioned, though formal certification is not expected.\n\n2. Your existing strengths\n\nYour JavaScript, Node.js, Express, and MongoDB skills directly match the most-hired stack for Indian startups and product companies. These are substantial strengths: the job board results show 442+ Node.js positions currently open in India, and Express is explicitly listed in a large majority of these postings. Your MongoDB knowledge is valuable, eliminating the need to learn a new NoSQL database from scratch.\n\n3. Skill gaps and priorities\n\n**High:** SQL and relational databases (MySQL/PostgreSQL). The results emphasize SQL equally with MongoDB—schema design, joins, subqueries, and optimization. This is non-negotiable for passing technical interviews.\n\n**High:** REST API design and best practices. While you have Express, the postings repeatedly ask for explicit REST API architecture understanding, not just framework syntax.\n\n**High:** Docker and basic deployment. The results show Docker appearing in job descriptions for freshers; at least one deployed project is a differentiator.\n\n**Medium:** Authentication (JWT). Multiple postings mention JWT/OAuth specifically. This is a quick win but required for complete backend understanding.\n\n**Medium:** One relational database (PostgreSQL or MySQL). Pick one; the results show both equally.\n\n**Low:** Microservices architecture at fresher level. Nice-to-have; the results suggest focusing on strong monolithic design first.\n\n4. Learning roadmap\n\n**Week 1: SQL fundamentals and PostgreSQL**\n- Learn relational database concepts: normalization, schema design, primary/foreign keys.\n- Write 10 practice queries: SELECT with joins, WHERE, GROUP BY, subqueries, aggregate functions.\n- Deliverable: A small schema (5–6 tables) for a sample project (e.g., a blog) with queries demonstrating joins and normalization.\n\n**Week 2: REST API design and Express middleware**\n- Study REST principles: resource design, HTTP methods, status codes, idempotency.\n- Refactor an existing Express app (or build a small one) with proper routing, error handling, and request/response structure.\n- Add input validation and middleware for logging and error handling.\n- Deliverable: A single REST API endpoint (POST, GET, PUT, DELETE) with proper documentation (what each endpoint does, parameters, responses).\n\n**Week 3: Authentication and dual-database integration**\n- Learn JWT: generation, verification, token storage.\n- Build a login/signup API with hashed passwords (bcrypt).\n- Integrate both MongoDB (for user sessions/cache) and PostgreSQL (for user data) in one project.\n- Practice querying both databases in a single request.\n- Deliverable: A working login API that writes to PostgreSQL and reads from MongoDB for a secondary purpose (e.g., user preferences).\n\n**Week 4: Docker, deployment, and capstone**\n- Write a Dockerfile for your Node.js app, test it locally.\n- Deploy one small project to a free cloud platform (Render, Railway, or AWS free tier).\n- Build or refine one small full backend project: user management + CRUD endpoints with both databases, JWT auth, proper error handling.\n- Deliverable: A deployed app with a working GitHub repo, clear README, and a Docker image.\n\n5. Project recommendations\n\n1. **Blog/Article API** (Weeks 1–2 focus): Build a REST API with articles and comments using PostgreSQL, Express, and proper routing. No auth required. Demonstrates schema design and JOIN queries.\n\n2. **User Authentication Service** (Weeks 2–3 focus): Build signup, login, and profile endpoints with JWT, PostgreSQL for user data, and optional MongoDB for session caching. This is explicitly asked for in many postings.\n\n3. **Todo or Expense Tracker** (Weeks 3–4): Multi-user app with categories (PostgreSQL) and transaction history (MongoDB dual-write). Deploy it. This shows you can handle two databases, auth, and cloud deployment together.\n\n6. Sources\n\nhttps://www.glassdoor.co.in/Job/india-backend-developer-fresher-jobs-SRCH_IL.0,5_IN115_KO6,31.htm\nhttps://jobion.in/career-guide/backend-developer-fresher\nhttps://careersat.tech/jobs/role/backend\nhttps://velonx.in/blog/backend-developer-roadmap-for-freshers-in-india-2026-guide\nhttps://www.weekday.works/post/backend-developer-roadmap\nhttps://talentoindia.com/blog/top-backend-developer-jobs-in-india-java-node-python\nhttps://resumevera.com/in/salary-guide/backend-developer\nhttps://jobgrin.co.in/nodejs-jobs\nhttps://www.shine.com/jobs/junior-backend-developer-mongodb-sql-gurugram/paramount-energy-solution/19958748"
}
```

Server log for this request:
```text
[01587298] POST /career/analyze role="Backend Developer" location="India" skills=4 weeks=4
[01587298] agent done: 0 tool call(s) [none], answer 517 chars
[01587298] agent answered without searching; asking it once to research first
[01587298] tool call   → tavily_search {"query":"Backend Developer fresher job requirements India 2026"}
[01587298] tool call   → tavily_search {"query":"Backend Developer skills in demand India"}
[01587298] tool call   → tavily_search {"query":"Node.js Express job requirements India 2026"}
[01587298] tool call   → tavily_search {"query":"MongoDB SQL database skills backend developer jobs India"}
[01587298] tool result ← tavily_search (2244 ms) {"query":"Node.js Express job requirements India 2026","follow_up_questions":null,"answer":null,"images":[],"results":[{"url":"https://jobgrin.co.in/nodejs-jobs","title":"442 Nodejs Job Vacancies - December 2026 | JobGrin","score":0.7282654,"content":"Job Title: Node.js Developer Location: Bengaluru…
[01587298] tool result ← tavily_search (2797 ms) {"query":"Backend Developer fresher job requirements India 2026","follow_up_questions":null,"answer":null,"images":[],"results":[{"url":"https://www.glassdoor.co.in/Job/india-backend-developer-fresher-jobs-SRCH_IL.0,5_IN115_KO6,31.htm","title":"253 backend developer fresher jobs in India, November 2…
[01587298] tool result ← tavily_search (3611 ms) {"query":"Backend Developer skills in demand India","follow_up_questions":null,"answer":null,"images":[],"results":[{"url":"https://talentoindia.com/blog/top-backend-developer-jobs-in-india-java-node-python","title":"Top Backend Developer Jobs in India – Java, Node, Python","score":0.8502201,"conten…
[01587298] tool result ← tavily_search (5036 ms) {"query":"MongoDB SQL database skills backend developer jobs India","follow_up_questions":null,"answer":null,"images":[],"results":[{"url":"https://www.shine.com/jobs/junior-backend-developer-mongodb-sql-gurugram/paramount-energy-solution/19958748","title":"Junior Backend Developer (MongoDB & SQL) (…
[01587298] agent done: 4 tool call(s) [tavily_search, tavily_search, tavily_search, tavily_search], answer 5371 chars
[01587298] searches: 4 attempted, 4 succeeded, 20 unique sources
```

## 3. AI Engineer, no AI skills

**Expected:** Beginner-friendly plan

Request body:
```json
{"targetRole":"AI Engineer","currentSkills":["Excel"],"experienceLevel":"Fresher","location":"India"}
```

Response (HTTP 200):
```json
{
  "response": "1. Current market requirements\n\nThe postings and articles found consistently ask for:\n\n- **Python programming** (100% of ML role postings list Python; core libraries NumPy, Pandas, Scikit-learn)\n- **Machine learning frameworks** (TensorFlow or PyTorch in 65-94% of postings)\n- **SQL** (appears in 30+ postings; data querying and preprocessing are non-negotiable)\n- **Linear algebra and statistics** (required to understand model training and evaluation)\n- **LLM/Generative AI skills** (68% of postings; LLM API integration, RAG, prompt design)\n- **Model evaluation and data preprocessing** (explicitly mentioned in fresher job postings)\n- **APIs and cloud basics** (AWS, Docker mentioned in 36-48% of postings for deployment)\n- **CS or related degree** (23 of 28 postings listing education specified CS, IT, AI, data science, or related engineering)\n\nThe search results emphasize that freshers who can demonstrate Python + one complete project using real data are significantly more competitive.\n\n2. Your existing strengths\n\nYou have zero technical foundation for AI engineering roles. Excel is a basic tool but does not transfer to Python programming, ML frameworks, or the mathematical reasoning required. This is not a strength relative to the role requirements—it is a gap.\n\n3. Skill gaps and priorities\n\n- **Python fundamentals** (High) — 100% of postings require this; you cannot build ML models without it\n- **SQL** (High) — Required in 30+ postings for data handling; competitive advantage for entry-level\n- **ML algorithms and model evaluation** (High) — Postings explicitly ask for understanding how models are trained, not just API calls\n- **Linear algebra and statistics** (High) — Foundational math appears in every structured learning path found\n- **TensorFlow or PyTorch** (High) — 65-94% of postings; you must choose and go deep with one\n- **LLM APIs and RAG systems** (Medium) — 68% of postings; emerging skill set, often bundled with GenAI titles\n- **Data preprocessing and feature engineering** (Medium) — Consistently cited in postings; practical and interview-critical\n- **Docker and cloud basics** (Medium-Low) — 36-48% of postings; builds later after core ML\n\n4. Learning roadmap (4 weeks)\n\n**Week 1: Python fundamentals + statistics**\n- Learn Python syntax, data structures, functions, basic object-oriented concepts (NumPy and Pandas intro)\n- Study statistics: mean, variance, distributions, probability, correlation\n- Deliverable: 20 solved Python problems on coding sites + statistics worksheet\n\n**Week 2: SQL and exploratory data analysis**\n- SQL: SELECT, WHERE, JOINs, GROUP BY, window functions\n- Write your first EDA script: load a dataset, clean it, produce 5-6 plots showing distributions and relationships\n- Deliverable: clean Jupyter notebook with SQL queries and EDA plots on a real dataset (e.g., Kaggle housing data)\n\n**Week 3: Machine learning fundamentals**\n- Learn regression and classification (Scikit-learn); train 2-3 classical models on your Week 2 dataset\n- Understand model evaluation: train-test split, cross-validation, confusion matrix, accuracy, precision, recall\n- Begin PyTorch basics: tensors, simple neural network on MNIST\n- Deliverable: Python script that trains a classification model, evaluates it, and documents results\n\n**Week 4: Integration and portfolio piece**\n- Combine Python + SQL + ML: write a complete pipeline (load data via SQL → clean → train model → evaluate)\n- Deploy one model as a simple Flask API or Streamlit app\n- Document your work in a GitHub README\n- Deliverable: GitHub repo with one end-to-end project (data import, ML model, basic serving)\n\nThis pace assumes 6-8 hours per day of focused work. Industry sources show 8-12 weeks is typical for the same path; 4 weeks is a sprint and will leave gaps.\n\n5. Project recommendations\n\n1. **Housing price prediction** — Predict house prices using regression; covers SQL querying, EDA, classical ML, and evaluation metrics\n2. **Classification on tabular data** — Predict customer churn or loan approval; trains SQL, preprocessing, and classification algorithms\n3. **Simple neural network on MNIST** — Transition to PyTorch; smaller scope, teaches deep learning without overwhelming data preparation\n\nEach fits in a week and builds on the previous. All three become portfolio evidence.\n\n6. Sources\n\nhttps://prokopi.in/guides/ai-engineer-qualifications\nhttps://careersat.tech/blog/ai-jobs-for-freshers\nhttps://wininlifeacademy.com/ai-jobs-for-freshers-in-india\nhttps://online.iitkgp.ac.in/blog/ai-engineer-salary-india-entry-to-senior\nhttps://rolegps.com/roles/ml-engineer\nhttps://myinternships.in/fresher-jobs/machine-learning-fresher-jobs\nhttps://www.jobaajlearnings.com/blog/machine-learning-careers-in-india-2026\nhttps://www.theskillians.com/how-much-is-fresher-salary-after-doing-data-science-course-in-india-2026"
}
```

Server log for this request:
```text
[e9a3f256] POST /career/analyze role="AI Engineer" location="India" skills=1 weeks=4
[e9a3f256] agent done: 0 tool call(s) [none], answer 671 chars
[e9a3f256] agent answered without searching; asking it once to research first
[e9a3f256] tool call   → tavily_search {"query":"AI Engineer fresher job requirements India 2026"}
[e9a3f256] tool call   → tavily_search {"query":"AI Engineer entry level skills in demand India"}
[e9a3f256] tool call   → tavily_search {"query":"machine learning engineer fresher skills India job postings"}
[e9a3f256] tool call   → tavily_search {"query":"Python data science skills fresher India 2026"}
[e9a3f256] tool result ← tavily_search (1851 ms) {"query":"AI Engineer fresher job requirements India 2026","follow_up_questions":null,"answer":null,"images":[],"results":[{"url":"https://papersadda.com/article/ai-genai-jobs-for-freshers-india-2026","title":"AI Jobs for Freshers in India 2026: Roles, Skills, Pay | PA","score":0.7876047,"content":"…
[e9a3f256] tool result ← tavily_search (1906 ms) {"query":"machine learning engineer fresher skills India job postings","follow_up_questions":null,"answer":null,"images":[],"results":[{"url":"https://www.foundit.in/search/walkins-fresher-machine-learning-jobs-in-gurgaon-gurugram","title":"1545 Walkins Fresher Machine Learning Jobs in Gurgaon / Gur…
[e9a3f256] tool result ← tavily_search (2510 ms) {"query":"Python data science skills fresher India 2026","follow_up_questions":null,"answer":null,"images":[],"results":[{"url":"https://www.theskillians.com/how-much-is-fresher-salary-after-doing-data-science-course-in-india-2026","title":"Data science fresher salary India 2026","score":0.8221891,"…
[e9a3f256] tool result ← tavily_search (2731 ms) {"query":"AI Engineer entry level skills in demand India","follow_up_questions":null,"answer":null,"images":[],"results":[{"url":"https://online.iitkgp.ac.in/blog/ai-engineer-salary-india-entry-to-senior","title":"AI Engineer Salary in India: Entry-Level to Senior Roles","score":0.8134608,"content":…
[e9a3f256] agent done: 4 tool call(s) [tavily_search, tavily_search, tavily_search, tavily_search], answer 4841 chars
[e9a3f256] searches: 4 attempted, 4 succeeded, 20 unique sources
```

## 4. Different target location

**Expected:** Location-relevant research (Germany)

Request body:
```json
{"targetRole":"Backend Developer","currentSkills":["Java","Spring Boot"],"experienceLevel":"Junior (1 year)","location":"Berlin, Germany"}
```

Response (HTTP 200):
```json
{
  "response": "**1. Current market requirements**\n\nThe postings and articles found commonly ask for:\n- **Core languages:** Java and Spring Boot are dominant in Berlin's mid-market and enterprise sectors. The job boards show Spring Boot listed repeatedly for junior roles, often alongside REST API development and microservices architecture.\n- **Backend fundamentals:** REST APIs, microservices design, and SQL database work (especially PostgreSQL) appear in most junior-level postings. Git version control is assumed standard.\n- **Containerization and deployment:** Docker shows up frequently; Kubernetes and CI/CD pipelines (GitLab, GitHub) are often mentioned, though sometimes marked as \"desirable\" rather than required for entry roles.\n- **Testing:** Automated testing and test frameworks (JUnit mentioned) are expected.\n- **Cloud basics:** AWS, GCP, or Azure experience noted in some postings, though less critical for junior roles.\n- **Database design:** Beyond just writing queries—the postings mention data modeling and understanding database architecture.\n\nSalary context: Glassdoor and job boards show junior backend roles in Berlin at €43,500–€57,000 annually, with entry-level typically around €54,800.\n\n**2. Your existing strengths**\n\nYour Java and Spring Boot foundation directly matches the most sought-after stack in Berlin. This is a strong starting point; many junior roles explicitly list these as core requirements. You can speak to Spring Boot architecture, dependency injection, and Java fundamentals in interviews.\n\n**3. Skill gaps and priorities**\n\n- **High:** PostgreSQL and SQL database design. Postings repeatedly mention \"data modeling\" and clean database work beyond basic queries. This is a quick win.\n- **High:** Docker and containerization basics. Nearly every job board listing mentions it; hands-on experience building and running containers is table stakes.\n- **High:** REST API design and testing. Postings ask for API development and automated test writing (JUnit); building an API with tests is portfolio-critical.\n- **Medium:** CI/CD pipelines. GitLab or GitHub Actions experience helps; often listed as \"desirable\" for junior roles but increasingly expected.\n- **Medium:** Kubernetes concepts. The postings show it in many roles, but junior positions sometimes defer this; getting familiar with orchestration basics strengthens your profile.\n- **Low:** Cloud platforms (AWS/GCP). Nice to have; focus on the fundamentals first.\n\n**4. Learning roadmap (4 weeks)**\n\n**Week 1: PostgreSQL and SQL depth**\n- Focus: Move beyond SELECT/WHERE to schema design, indexing, and joins.\n- Tasks: Work through PostgreSQL documentation on schemas and foreign keys. Build a small database schema (e.g., e-commerce order system) and write complex queries with joins and aggregations. Practice normalizing data.\n- Deliverable: A documented database schema with 5+ tables and 10 example queries showing joins and aggregations.\n\n**Week 2: REST API design and testing with Spring Boot**\n- Focus: REST principles, HTTP status codes, testing your APIs.\n- Tasks: Extend a Spring Boot app to include CRUD endpoints for a resource. Add Spring Data JPA for database interaction. Write JUnit tests for your endpoints (at least 10 tests covering success and error cases). Use Postman or curl to verify endpoints work.\n- Deliverable: A Spring Boot REST API (GitHub repo) with PostgreSQL backend, GET/POST/PUT/DELETE endpoints, and passing test suite.\n\n**Week 3: Docker and containerization**\n- Focus: Package your app and deploy it locally.\n- Tasks: Create a Dockerfile for your Spring Boot app. Build the image and run it. Set up a docker-compose file with both the app and PostgreSQL. Push the image to Docker Hub. Document the setup.\n- Deliverable: A working Docker Compose setup (app + PostgreSQL) in your GitHub repo with a README showing how to run it.\n\n**Week 4: CI/CD pipeline and project polish**\n- Focus: Automate testing and deployment; build portfolio readiness.\n- Tasks: Add a GitHub Actions workflow that runs tests on every commit. Document your project (architecture diagram, README explaining tech choices). Create 1–2 more small Spring Boot projects (e.g., todo app, weather API consumer) that showcase Docker and testing.\n- Deliverable: A polished GitHub profile with 2–3 portfolio projects, all with CI/CD, Docker support, and clear READMEs.\n\n**5. Project recommendations**\n\n1. **E-commerce Order API** – Spring Boot REST API with PostgreSQL, CRUD operations for orders/products, JUnit test coverage, Docker deployment. Demonstrates microservices thinking and production readiness.\n2. **Task Management Service** – Simple backend with authentication, database relationships, and test suite. Smaller scope; shows depth in a tighter project.\n3. **Data pipeline or reporting service** – Accept data, transform it, store in PostgreSQL, expose via REST. Showcases data modeling and query complexity.\n\n**6. Sources**\n\nhttps://www.glassdoor.ie/Job/berlin-germany-backend-developer-jobs-SRCH_IL.0,14_IM1020_KO15,32.htm\nhttps://jobrise.io/en/blog/backend-developer-jobs-berlin-2026-application-guide\nhttps://www.djiiga.com/berufe/backend-developer\nhttps://www.jobsinhelsinki.com/blog/default/top-5-most-in-demand-jobs-in-berlin-in-2026-salaries-career-insights\nhttps://cybotrix.com/jobs/java-developer-jobs-in-berlin-entry-to-senior-roles.html"
}
```

Server log for this request:
```text
[915e8bce] POST /career/analyze role="Backend Developer" location="Berlin, Germany" skills=2 weeks=4
[915e8bce] agent done: 0 tool call(s) [none], answer 915 chars
[915e8bce] agent answered without searching; asking it once to research first
[915e8bce] tool call   → tavily_search {"query":"Backend Developer fresher job requirements Berlin Germany 2026"}
[915e8bce] tool call   → tavily_search {"query":"Backend Developer skills in demand Berlin 2026"}
[915e8bce] tool call   → tavily_search {"query":"Java Spring Boot developer Berlin job postings requirements"}
[915e8bce] tool result ← tavily_search (1695 ms) {"query":"Java Spring Boot developer Berlin job postings requirements","follow_up_questions":null,"answer":null,"images":[],"results":[{"url":"https://www.9am.works/jobs/senior-backend-developer-java-spring-boot-job_nexus-webconia_55879","title":"Senior Backend Developer (Java/Spring Boot), RED Glob…
[915e8bce] tool result ← tavily_search (2124 ms) {"query":"Backend Developer skills in demand Berlin 2026","follow_up_questions":null,"answer":null,"images":[],"results":[{"url":"https://www.jobsinhelsinki.com/blog/default/top-5-most-in-demand-jobs-in-berlin-in-2026-salaries-career-insights","title":"Top 5 Most In-Demand Jobs in Berlin (2026 Salar…
[915e8bce] tool result ← tavily_search (2375 ms) {"query":"Backend Developer fresher job requirements Berlin Germany 2026","follow_up_questions":null,"answer":null,"images":[],"results":[{"url":"https://www.glassdoor.ie/Job/berlin-germany-backend-developer-jobs-SRCH_IL.0,14_IM1020_KO15,32.htm","title":"307 backend developer jobs in Berlin, Germany…
[915e8bce] agent done: 3 tool call(s) [tavily_search, tavily_search, tavily_search], answer 5348 chars
[915e8bce] searches: 3 attempted, 3 succeeded, 12 unique sources
```

## 5. Missing target role

**Expected:** HTTP 400

Request body:
```json
{"currentSkills":["JavaScript"],"experienceLevel":"Fresher","location":"India"}
```

Response (HTTP 400):
```json
{
  "error": "Invalid request.",
  "details": [
    {
      "field": "targetRole",
      "message": "targetRole is required."
    }
  ]
}
```

## 6. Empty skills array (beginner)

**Expected:** Allowed; starts from fundamentals

Request body:
```json
{"targetRole":"Data Analyst","currentSkills":[],"experienceLevel":"Student","location":"Pune, India"}
```

Response (HTTP 200):
```json
{
  "response": "1. Current market requirements\n\nThe postings and articles found consistently ask for three core technical skills for entry-level Data Analyst roles in Pune:\n\n- Excel (PivotTables, VLOOKUP, data cleaning) — the foundation every job mentions\n- SQL — prioritized across nearly all fresher postings as the single most valuable technical skill; noted as \"preferred but not mandatory\" in some roles, but those tend to offer lower salaries (₹2–3 LPA vs ₹3.5–5 LPA for SQL+Excel candidates)\n- Power BI or Tableau — required for roles above basic reporting\n\nPython is listed in many postings but positioned as optional for freshers; most entry-level roles do not expect it. The search results consistently say to master Excel and SQL first, then add Python after 6–12 months of work experience.\n\nSoft skills mentioned: clear communication of findings, ability to understand business problems, and data storytelling. The postings found emphasize that these matter as much as the tools.\n\nSalary context: Pune fresher Data Analysts typically earn ₹3.5–6 LPA. The higher end (closer to ₹6–8 LPA) goes to candidates with strong SQL skills, real portfolio projects, and demonstrable ability rather than academic credentials alone.\n\n2. Your existing strengths\n\nYou are starting from zero, so there are no existing technical strengths. Your advantage is that the job postings and industry articles found emphasize that background and degree stream do not matter—only demonstrable skills and portfolio projects. You can begin immediately without prerequisites.\n\n3. Skill gaps and priorities\n\n**High priority:**\n- Excel fundamentals (PivotTables, formulas, data cleaning) — required for every role; builds intuition for working with data\n- SQL basics (SELECT, WHERE, JOINs, GROUP BY) — the single skill that separates ₹2–3 LPA roles from ₹3.5–5 LPA roles; the search results highlight this explicitly\n- Understanding databases and data organization — foundational thinking, not just tool mechanics\n\n**Medium priority:**\n- Power BI or Tableau basics — builds confidence with visualization; not required for first interviews but helpful for stronger offers\n- Basic statistics and data interpretation — multiple postings mention this; helps with business questions\n\n**Low priority (for now):**\n- Python — come back to this after you're comfortable with Excel and SQL; not expected from freshers in most postings\n\n4. Learning roadmap\n\n**Week 1: Excel fundamentals and data thinking**\n- Focus: Basic spreadsheet skills, formulas, and data cleaning\n- Concrete tasks: (1) Learn the Excel interface, cell references, and basic functions (SUM, AVERAGE, IF, VLOOKUP). (2) Practice cleaning a messy dataset—remove duplicates, handle missing values, standardize text. (3) Create a simple pivot table from raw sales or inventory data.\n- Deliverable: A cleaned Excel file with pivot table analysis of a sample dataset (e.g., 500 rows of product sales)\n\n**Week 2: SQL basics and database thinking**\n- Focus: Querying and joining data from databases\n- Concrete tasks: (1) Learn SELECT, WHERE, basic filtering, and sorting. (2) Practice JOINs (INNER, LEFT) on two related tables. (3) Learn GROUP BY, aggregate functions (COUNT, SUM, AVG). (4) Write 5–7 queries to answer specific business questions (e.g., \"total sales by region,\" \"count of customers by month\").\n- Deliverable: A document with 5 SQL queries and their results, each answering a real business question\n\n**Week 3: Combining Excel and SQL, light visualization**\n- Focus: Moving data from SQL into Excel for analysis, and introducing Power BI/Tableau basics\n- Concrete tasks: (1) Export query results from a database, clean and analyze in Excel. (2) Learn Power BI or Tableau basics—create 2–3 simple dashboards (bar chart, line chart, filters). (3) Practice summarizing findings in 1–2 sentences per chart (data storytelling).\n- Deliverable: A Power BI or Tableau file with 3 simple dashboards from a small dataset (customers, sales, or product data)\n\n**Week 4: Mini portfolio project**\n- Focus: End-to-end mini-project tying everything together\n- Concrete tasks: (1) Pick a small dataset (e.g., e-commerce transactions, student enrollment, hospital appointments). (2) Clean in Excel. (3) Write 3–4 SQL queries to answer key business questions. (4) Create 1–2 Power BI/Tableau dashboards summarizing findings. (5) Write a 150-word summary of insights and the business problem each dashboard solves.\n- Deliverable: A folder containing cleaned data, SQL queries, and a dashboard—uploaded to GitHub (even a free public repo) with a one-paragraph README\n\n5. Project recommendations\n\nAfter the roadmap, build these two portfolio projects to close skill gaps:\n\n- **E-commerce sales analysis (8–10 weeks)** — clean 1000+ transaction records, build SQL queries for regional sales trends, create dashboards showing top products and customer lifetime value, write business recommendations tied to the data. This demonstrates Excel, SQL, and visualization under realistic business pressure.\n\n- **Healthcare or logistics dataset (8–10 weeks)** — analyze appointment no-shows, delivery times, or inventory turnover. The postings found emphasize domain-specific projects (healthcare, BFSI, retail); this signals you understand business context, not just tools.\n\n6. Sources\n\nhttps://www.cybersuccess.biz/entry-level-data-analyst-job\nhttps://skillsetmaster.com/data-analytics-jobs/pune\nhttps://www.systemskills.in/blogs/data-science/data-science-career-pune\nhttps://www.pagaarindia.com/blog/data-analyst-fresher-jobs-guide-delhi-ncr-bangalore-pune\nhttps://wininlifeacademy.com/blog/data-analyst-salary-in-pune-2026-salary-guide-insights\nhttps://wininlifeacademy.com/blog/data-analyst-jobs-for-freshers\nhttps://www.skillovilla.com/blogs/data-analyst-qualifications\nhttps://www.brillicaservices.com/blogs/how-to-become-data-analyst-india\nhttps://www.thecrazycareers.com/careers/how-to-become-a-data-analyst-india\nhttps://10xhire.io/how-to-get-a-data-analyst-job-as-a-fresher-in-india\nhttps://skillcureacademy.com/blogs/can-i-become-a-data-analyst-without-coding\nhttps://dataskillhub.com/best-data-analyst-course-for-beginners\nhttps://www.zestmindsacademy.com/insight/data-analyst-roadmap-beginners"
}
```

Server log for this request:
```text
[44dc7a73] POST /career/analyze role="Data Analyst" location="Pune, India" skills=0 weeks=4
[44dc7a73] agent done: 0 tool call(s) [none], answer 793 chars
[44dc7a73] agent answered without searching; asking it once to research first
[44dc7a73] tool call   → tavily_search {"query":"Data Analyst entry level fresher requirements Pune India 2026"}
[44dc7a73] tool call   → tavily_search {"query":"Data Analyst beginner skills in demand India job requirements"}
[44dc7a73] tool call   → tavily_search {"query":"Data Analyst fresh graduate salary skills Pune India 2026"}
[44dc7a73] tool call   → tavily_search {"query":"SQL Excel Python Data Analyst beginner learning path"}
[44dc7a73] tool result ← tavily_search (9434 ms) {"query":"Data Analyst beginner skills in demand India job requirements","follow_up_questions":null,"answer":null,"images":[],"results":[{"url":"https://wininlifeacademy.com/blog/data-analyst-jobs-for-freshers","title":"Data Analyst Jobs for Freshers in India: How to Get Hired","content":"### 3. Wha…
[44dc7a73] tool result ← tavily_search (9495 ms) {"query":"SQL Excel Python Data Analyst beginner learning path","follow_up_questions":null,"answer":null,"images":[],"results":[{"url":"https://skillcureacademy.com/blogs/can-i-become-a-data-analyst-without-coding","title":"Can I Become a Data Analyst Without Coding? Complete Guide.","score":0.81523…
[44dc7a73] tool result ← tavily_search (9533 ms) {"query":"Data Analyst fresh graduate salary skills Pune India 2026","follow_up_questions":null,"answer":null,"images":[],"results":[{"url":"https://wininlifeacademy.com/blog/data-analyst-salary-in-pune-2026-salary-guide-insights","title":"Data Analyst Salary in Pune (2026): Complete Guide","score":…
[44dc7a73] tool result ← tavily_search (9643 ms) {"query":"Data Analyst entry level fresher requirements Pune India 2026","follow_up_questions":null,"answer":null,"images":[],"results":[{"url":"https://www.cybersuccess.biz/entry-level-data-analyst-job","title":"Entry-Level Data Analyst Jobs in Pune 2026","score":0.7844842,"content":"Real job posti…
[44dc7a73] agent done: 4 tool call(s) [tavily_search, tavily_search, tavily_search, tavily_search], answer 6206 chars
[44dc7a73] searches: 4 attempted, 4 succeeded, 18 unique sources
```

## 7. Bonus: weeksAvailable = 6

**Expected:** Six-week roadmap

Request body:
```json
{"targetRole":"DevOps Engineer","currentSkills":["Linux","Git"],"experienceLevel":"Fresher","location":"Hyderabad, India","weeksAvailable":6}
```

Response (HTTP 502):
```json
{
  "error": "Live job-market search failed, so no roadmap was produced: it could not be grounded in current evidence. Please try again later.",
  "requestId": "5066b323"
}
```

Server log for this request:
```text
[5066b323] POST /career/analyze role="DevOps Engineer" location="Hyderabad, India" skills=2 weeks=6
[5066b323] agent done: 0 tool call(s) [none], answer 742 chars
[5066b323] agent answered without searching; asking it once to research first
[5066b323] agent done: 0 tool call(s) [none], answer 703 chars
[5066b323] searches: 0 attempted, 0 succeeded, 0 unique sources
[5066b323] upstream failure: Live job-market search failed, so no roadmap was produced: it could not be grounded in current evidence. Please try again later.
```
