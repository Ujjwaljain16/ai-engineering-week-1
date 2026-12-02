# Acceptance run: 03 Career Research Assistant

Run at 2026-12-02T21:04:40.319Z against `POST /career/analyze` with the real model `gemini-3.5-flash-lite`.
PASS/FAIL is a mechanical check of a fact; *review* means judge the wording against the expected behaviour.

| # | Scenario | Expected | HTTP | Check | Time |
|---|---|---|---|---|---|
| 1 | Frontend role, React skills | Frontend-specific roadmap with sources | 200 | PASS | 5.5s |
| 2 | Backend role, Node.js skills | Backend-specific roadmap with sources | 200 | PASS | 5.2s |
| 3 | AI Engineer, no AI skills | Beginner-friendly plan | 200 | PASS | 5.0s |
| 4 | Different target location | Location-relevant research (Germany) | 200 | PASS | 5.1s |
| 5 | Missing target role | HTTP 400 | 400 | PASS | 0.0s |
| 6 | Empty skills array (beginner) | Allowed; starts from fundamentals | 200 | PASS | 5.6s |
| 7 | Bonus: weeksAvailable = 6 | Six-week roadmap | 200 | PASS | 6.4s |

## 1. Frontend role, React skills

**Expected:** Frontend-specific roadmap with sources

Request body:
```json
{"targetRole":"Frontend Developer","currentSkills":["HTML","CSS","JavaScript","React"],"experienceLevel":"Fresher","location":"Bengaluru, India"}
```

Response (HTTP 200):
```json
{
  "response": "1. Current market requirements: The postings and articles found for entry-level and junior Frontend Developer roles in Bengaluru commonly ask for HTML, CSS, JavaScript, React, TypeScript, Git/GitHub, and responsive design fundamentals. Some listings also mention modern frameworks or tools like Next.js, npm, and basic cloud/deployment awareness.\n\n2. Your existing strengths: Your profile includes HTML, CSS, JavaScript, and React, which directly match the core frontend stack required by the market.\n\n3. Skill gaps and priorities:\n- TypeScript: High priority, as market postings frequently couple React with TypeScript for enterprise applications.\n- Git and Version Control: High priority, because listings consistently require collaboration tools and code repository management.\n- Responsive Design & Tooling (npm/bundlers): Medium priority, needed to convert designs into polished, production-ready web applications.\n\n4. Learning roadmap:\n- Week 1: Focus on Git, GitHub, and Advanced JavaScript. Tasks: Learn branching, merging, pull requests, and modern ES6+ JavaScript concepts. Deliverable: A repository initialized with a clean README and a modular JavaScript utility script.\n- Week 2: Focus on TypeScript basics. Tasks: Integrate TypeScript into React or plain JS workflows, typing props, state, and functions. Deliverable: A small type-safe component module.\n- Week 3: Focus on Responsive UI, Tailwind CSS or advanced CSS, and npm packages. Tasks: Build mobile-first layouts and consume external public APIs using fetch/axios. Deliverable: A responsive weather or data-fetching web app.\n- Week 4: Focus on Portfolio Polish and Deployment. Tasks: Build a complete project, test responsiveness, and deploy it to Vercel or GitHub Pages. Deliverable: A fully deployed frontend web application link with documented code.\n\n5. Project recommendations:\n- Task Management Dashboard: A React and TypeScript application featuring task creation, filtering, local storage persistence, and a responsive UI.\n- Public API Explorer: A React application that fetches live data (e.g., GitHub user profiles or crypto prices), handles loading/error states, and includes search filtering.\n\n6. Sources:\n- BestKaam Frontend Developer Jobs in Bengaluru (2026) (https://www.bestkaam.com/frontend-developer-jobs-in-bangalore)\n- Shine Fresher Front End Developer jobs in Bangalore (https://www.shine.com/job-search/fresher-front-end-developer-jobs-in-bangalore)\n- GreatFrontend Blog: Frontend Developer Jobs in Bangalore (https://www.greatfrontend.com/blog/frontend-developer-jobs-in-bangalore)\n- Built In Bengaluru Front End Developer Jobs (https://builtinbengaluru.in/jobs/dev-engineering/search/front-end-developer)\n- Apna Job Listing for Frontend Developer (https://apna.co/job/bengaluru-bangalore-region/frontend-developer-497705037)"
}
```

Server log for this request:
```text
[01a18b61] POST /career/analyze role="Frontend Developer" location="Bengaluru, India" skills=4 weeks=4
[01a18b61] tool call   → tavily_search {"query":"Frontend Developer fresher job requirements Bengaluru 2026"}
[01a18b61] tool result ← tavily_search (2017 ms) {"query":"Frontend Developer fresher job requirements Bengaluru 2026","follow_up_questions":null,"answer":null,"images":[],"results":[{"url":"https://www.bestkaam.com/frontend-developer-jobs-in-bangalore","title":"Frontend Developer Jobs in Bengaluru (2026) | BestKaam","score":0.7592254,"content":"#…
[01a18b61] agent done: 1 tool call(s) [tavily_search], answer 2819 chars
[01a18b61] searches: 1 attempted, 1 succeeded, 5 unique sources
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
  "response": "1. Current market requirements: The postings and articles found commonly ask for proficiency in a backend programming language and framework (such as Node.js/Express, Python/Django, or Java/Spring Boot), relational and non-relational database management (SQL and MongoDB), REST API design, authentication, version control (Git), and basic deployment familiarity (such as Render, Vercel, or AWS free tier). Product companies and startups in India also look for structured project portfolios and basic data structures and algorithms (DSA) problem-solving ability.\n\n2. Your existing strengths: You already possess JavaScript, Node.js, Express, and MongoDB, which align directly with the JavaScript/Node.js tech stack commonly demanded by startups and product-based companies in India.\n\n3. Skill gaps and priorities:\n- Relational Databases (SQL / PostgreSQL): High priority, because many postings require understanding both SQL and NoSQL data modeling.\n- Authentication & Security (JWT, Session Management): High priority, as production backend applications require robust user verification.\n- Version Control & Deployment (Git, Render/AWS): Medium priority, because employers expect deployed live links rather than local-only code.\n- Basic Data Structures & Algorithms: Medium priority, to clear initial screening rounds at product startups.\n\n4. Learning roadmap:\n- Week 1: Focus on Relational Databases & SQL. Concrete tasks: Learn PostgreSQL basics, write complex queries, joins, and connect Node.js/Express to PostgreSQL using Prisma or pg. Small deliverable: A database schema and CRUD script for an e-commerce catalog in PostgreSQL.\n- Week 2: Focus on Authentication & Security. Concrete tasks: Implement secure user registration and login using bcrypt for password hashing and JSON Web Tokens (JWT) for route protection. Small deliverable: An Express middleware-secured authentication route module.\n- Week 3: Focus on Version Control & API Testing. Concrete tasks: Structure a clean MVC folder architecture, write unit tests with Jest/Supertest, and test endpoints. Small deliverable: A fully tested, GitHub-versioned API repository with a README.\n- Week 4: Focus on Deployment & Portfolio Polish. Concrete tasks: Containerize with a basic Dockerfile or deploy your backend API live on a cloud platform like Render connected to MongoDB Atlas/PostgreSQL. Small deliverable: A live, public API endpoint URL ready for resume inclusion.\n\n5. Project recommendations:\n- Task Management REST API: A secure backend service with user authentication, role-based task assignments, PostgreSQL data persistence, and pagination.\n- E-Commerce Order Micro-service: An Express and MongoDB/PostgreSQL backend handling product catalogs, user carts, order placement flows, and JWT-secured checkout routes.\n\n6. Sources:\nhttps://www.glassdoor.co.in/Job/india-backend-developer-fresher-jobs-SRCH_IL.0,5_IN115_KO6,31.htm - Glassdoor Backend Developer Fresher Jobs in India\nhttps://jobion.in/career-guide/backend-developer-fresher - Jobion Backend Developer Fresher Career Guide India\nhttps://velonx.in/blog/backend-developer-roadmap-for-freshers-in-india-2026-guide - Velonx Backend Developer Roadmap for Freshers in India\nhttps://www.weekday.works/post/backend-developer-roadmap - Weekday Backend Developer Roadmap for SDE Jobs in India\nhttps://myinternships.in/explore/backend-developer-jobs-for-freshers - MyInternships Backend Developer Jobs for Freshers"
}
```

Server log for this request:
```text
[081c6809] POST /career/analyze role="Backend Developer" location="India" skills=4 weeks=4
[081c6809] tool call   → tavily_search {"query":"backend developer fresher job requirements India 2026"}
[081c6809] tool result ← tavily_search (1716 ms) {"query":"backend developer fresher job requirements India 2026","follow_up_questions":null,"answer":null,"images":[],"results":[{"url":"https://www.glassdoor.co.in/Job/india-backend-developer-fresher-jobs-SRCH_IL.0,5_IN115_KO6,31.htm","title":"253 backend developer fresher jobs in India, November 2…
[081c6809] agent done: 1 tool call(s) [tavily_search], answer 3437 chars
[081c6809] searches: 1 attempted, 1 succeeded, 5 unique sources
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
  "response": "1. Current market requirements: The postings and articles found commonly ask for Python, core machine learning concepts, SQL, data preprocessing, Generative AI fundamentals (such as working with LLMs, prompt structuring, and RAG pipelines), and familiarity with ML frameworks like TensorFlow or PyTorch.\n\n2. Your existing strengths: The student's current skill (Excel) provides a foundational background in data handling and tabular analysis, which assists with basic data preprocessing concepts.\n\n3. Skill gaps and priorities:\n- Python programming: High priority, because every AI role listed in the evidence requires working knowledge of Python as a baseline.\n- Machine learning fundamentals & SQL: High priority, as postings consistently demand grounding in model training, evaluation, and data querying.\n- Generative AI & LLM APIs: Medium priority, because applied AI and GenAI roles in India increasingly expect familiarity with chatbots, RAG pipelines, and model API integrations.\n\n4. Learning roadmap:\n- Week 1: Focus on Python fundamentals and basic data handling. Tasks: Learn syntax, loops, functions, and data structures (lists, dictionaries); practice basic script writing. Deliverable: A repository of 5 working Python automation scripts.\n- Week 2: Focus on SQL and data preprocessing. Tasks: Learn relational databases, SELECT queries, JOINS, and basic data cleaning using Python libraries. Deliverable: A SQL script solving standard data querying tasks and a cleaned dataset.\n- Week 3: Focus on Machine Learning basics. Tasks: Study supervised learning concepts, evaluation metrics, and basic scikit-learn model building. Deliverable: A simple classification model trained on a public dataset.\n- Week 4: Focus on Generative AI and API integration. Tasks: Learn how to call LLM APIs, construct structured prompts, and build a basic text-generation or Q&A script. Deliverable: A mini script or notebook utilizing an AI model API to answer questions based on custom text.\n\n5. Project recommendations:\n- Data Analysis & Cleaning Script: A Python project that takes a raw messy CSV dataset, cleans it using basic programming logic, and outputs summary statistics.\n- Simple LLM Q&A Assistant: A Python application that connects to an AI model API to answer queries based on user-provided text input.\n\n6. Sources:\n- AI Engineer Salary in India 2026 - Fresher से Experienced तक (https://aijobindia.com/ai-engineer-salary-in-india)\n- AI Jobs for Freshers in India 2026: Roles, Skills, Pay | PA (https://papersadda.com/article/ai-genai-jobs-for-freshers-india-2026)\n- Top AI Jobs for Freshers in India (2026): Roles, Skills & Salaries (https://wininlifeacademy.com/ai-jobs-for-freshers-in-india)\n- AI Jobs for Freshers in India 2026: Roles & Salaries (https://technicaladda.in/ai-jobs-for-freshers-india)\n- Top AI Jobs for Freshers India 2026 — Roles, Skills & Salaries | AI Academia (https://www.aiacademia.in/blog/ai-jobs-for-freshers-india-2026)"
}
```

Server log for this request:
```text
[8bed2b0b] POST /career/analyze role="AI Engineer" location="India" skills=1 weeks=4
[8bed2b0b] tool call   → tavily_search {"query":"AI Engineer fresher job requirements India 2026 skills"}
[8bed2b0b] tool result ← tavily_search (1731 ms) {"query":"AI Engineer fresher job requirements India 2026 skills","follow_up_questions":null,"answer":null,"images":[],"results":[{"url":"https://aijobindia.com/ai-engineer-salary-in-india","title":"AI Engineer Salary in India 2026 - Fresher से Experienced तक","score":0.8086723,"content":"1\\. Produ…
[8bed2b0b] agent done: 1 tool call(s) [tavily_search], answer 2953 chars
[8bed2b0b] searches: 1 attempted, 1 succeeded, 5 unique sources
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
  "response": "1. Current market requirements: The postings and articles found for Backend Developer roles in Berlin commonly ask for Java, Kotlin, and Spring Boot for backend logic and REST APIs, alongside data layers like PostgreSQL and Redis. Containerization and cloud tools such as Docker, Kubernetes, and AWS are frequently listed alongside testing frameworks like JUnit and Testcontainers, as well as CI/CD pipelines (GitHub Actions/GitLab CI) and microservices architecture.\n\n2. Your existing strengths: Your current skills in Java and Spring Boot match the core application programming requirements found in Berlin backend job postings.\n\n3. Skill gaps and priorities:\n- Docker and Containerization: High priority, because listings consistently expect containerized deployment knowledge even for junior tiers.\n- PostgreSQL and Database Management: High priority, as backend postings routinely mandate relational database querying and data modeling.\n- Testing (JUnit & Testcontainers): Medium priority, because robust test coverage is heavily emphasized for production-ready code.\n- CI/CD and Cloud (GitHub Actions/AWS): Medium priority, to align with modern deployment workflows found in the local market.\n\n4. Learning roadmap:\n- Week 1: Focus on Docker and Database Integration. Tasks: Containerize a simple Spring Boot app using Dockerfile, connect it to a local PostgreSQL instance via Docker Compose. Deliverable: A working Spring Boot application running in a Docker container connected to PostgreSQL.\n- Week 2: Focus on Advanced Data and REST APIs. Tasks: Implement CRUD operations, Spring Data JPA repositories, and exception handling. Deliverable: Fully documented REST endpoints with connection pooling and database migrations (Flyway/Liquibase).\n- Week 3: Focus on Testing and Quality. Tasks: Write unit and integration tests using JUnit 5, Mockito, and Testcontainers. Deliverable: Test suite achieving over 70% code coverage integrated locally.\n- Week 4: Focus on CI/CD and Deployment Prep. Tasks: Set up a GitHub Actions workflow to automatically build and run tests on push, and structure the README architecture notes. Deliverable: A polished, production-structured repository ready for portfolio review.\n\n5. Project recommendations:\n- Containerized REST Microservice: A Spring Boot API backed by PostgreSQL, managed with Docker Compose, and featuring structured logging and automated health checks.\n- Production-Ready Spring Boot Service: A service implementing JWT authentication, comprehensive JUnit/Testcontainers integration tests, and a basic GitHub Actions CI pipeline.\n\n6. Sources:\n- StepStone Junior Backend Developer Jobs in Berlin: https://www.stepstone.de/jobs/junior-backend-developer/in-berlin\n- Glassdoor Backend Developer Jobs in Berlin: https://www.glassdoor.ie/Job/berlin-germany-backend-developer-jobs-SRCH_IL.0,14_IM1020_KO15,32.htm\n- Jobrise Backend Developer Jobs Berlin Application Guide: https://jobrise.io/en/blog/backend-developer-jobs-berlin-2026-application-guide"
}
```

Server log for this request:
```text
[c299dc95] POST /career/analyze role="Backend Developer" location="Berlin, Germany" skills=2 weeks=4
[c299dc95] tool call   → tavily_search {"query":"Backend Developer fresher job requirements Berlin 2026"}
[c299dc95] tool result ← tavily_search (1533 ms) {"query":"Backend Developer fresher job requirements Berlin 2026","follow_up_questions":null,"answer":null,"images":[],"results":[{"url":"https://www.stepstone.de/jobs/junior-backend-developer/in-berlin","title":"Junior Backend Developer: 144 Jobs & Stellenangebote in Berlin | 30. Nov. 2026","score"…
[c299dc95] agent done: 1 tool call(s) [tavily_search], answer 2999 chars
[c299dc95] searches: 1 attempted, 1 succeeded, 5 unique sources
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
  "response": "1. Current market requirements: The postings and articles found for entry-level Data Analyst roles in Pune commonly ask for Advanced Excel, SQL (including joins and aggregations), data visualization tools like Power BI or Tableau, and basic Python (Pandas/NumPy). Job requirements also highlight business understanding, data cleaning, and reporting skills.\n\n2. Your existing strengths: You currently have no prior technical skills recorded in your profile, which means you are starting from a clean slate and have no entrenched habits to unlearn.\n\n3. Skill gaps and priorities:\n- SQL (High priority): Explicitly noted in listings as the non-negotiable filter for all analyst tracks.\n- Advanced Excel and Data Cleaning (High priority): Essential for entry-level data manipulation and reporting tasks found across Pune openings.\n- Data Visualization / Power BI (Medium priority): Frequently requested for building business dashboards.\n- Python Basics (Low priority): Often listed as optional or secondary for freshers compared to SQL and Excel.\n\n4. Learning roadmap:\nWeek 1: Focus on Advanced Excel and Data Cleaning. Tasks: Learn VLOOKUP/XLOOKUP, pivot tables, conditional formatting, and basic data cleaning techniques. Deliverable: A clean Excel spreadsheet analyzing a raw public sales dataset with a summary pivot table.\nWeek 2: Focus on Relational Databases and SQL Fundamentals. Tasks: Install PostgreSQL or MySQL, learn SELECT statements, WHERE filters, GROUP BY, and basic table JOINs. Deliverable: A script with 10 working SQL queries solving business questions on a sample database.\nWeek 3: Focus on Advanced SQL and Introduction to Power BI. Tasks: Practice subqueries and aggregations in SQL; download Power BI Desktop and connect it to your SQL output. Deliverable: A functional 2-page interactive sales and metrics dashboard in Power BI.\nWeek 4: Focus on Portfolio Integration and Documentation. Tasks: Clean up project files, write a professional README on GitHub explaining your findings and business impact. Deliverable: A polished, documentation-ready portfolio project published online.\n\n5. Project recommendations:\n- Retail Sales Performance Dashboard: A Power BI dashboard tracking regional retail sales trends and top products using a public retail dataset.\n- SQL-Based Customer Churn Analysis: An end-to-end SQL analysis script answering customer segmentation and retention metrics for a mock subscription service.\n\n6. Sources:\n- Entry-Level Data Analyst Jobs in Pune 2026: https://www.cybersuccess.biz/entry-level-data-analyst-job\n- Data Analytics Jobs in Pune 2026 — 5400+ Monthly Openings | SkillsetMaster: https://skillsetmaster.com/data-analytics-jobs/pune\n- 829 Fresher Data Analyst Jobs in Pune: https://www.foundit.in/search/fresher-data-analyst-jobs-in-pune"
}
```

Server log for this request:
```text
[a1043a55] POST /career/analyze role="Data Analyst" location="Pune, India" skills=0 weeks=4
[a1043a55] tool call   → tavily_search {"query":"Data Analyst fresher job requirements Pune 2026"}
[a1043a55] tool result ← tavily_search (2349 ms) {"query":"Data Analyst fresher job requirements Pune 2026","follow_up_questions":null,"answer":null,"images":[],"results":[{"url":"https://www.cybersuccess.biz/entry-level-data-analyst-job","title":"Entry-Level Data Analyst Jobs in Pune 2026","score":0.79975533,"content":"Real job postings in Pune i…
[a1043a55] agent done: 1 tool call(s) [tavily_search], answer 2788 chars
[a1043a55] searches: 1 attempted, 1 succeeded, 5 unique sources
```

## 7. Bonus: weeksAvailable = 6

**Expected:** Six-week roadmap

Request body:
```json
{"targetRole":"DevOps Engineer","currentSkills":["Linux","Git"],"experienceLevel":"Fresher","location":"Hyderabad, India","weeksAvailable":6}
```

Response (HTTP 200):
```json
{
  "response": "1. Current market requirements\nThe postings and articles found for fresher and junior DevOps Engineer roles in Hyderabad commonly ask for:\n- Linux fundamentals and shell administration.\n- Version control tools, primarily Git and GitHub.\n- Containerization tools, especially Docker.\n- Cloud platforms such as AWS or Azure.\n- CI/CD tools and concepts (Jenkins, GitHub Actions).\n- Basic scripting knowledge in Python or Bash.\n- Kubernetes container orchestration and monitoring tools (Prometheus, Grafana) as common secondary expectations.\n\n2. Your existing strengths\nBased on your profile, your strengths that match the market requirements are:\n- Linux: You possess baseline operating system familiarity, which is foundational for all server administration and cloud tasks.\n- Git: You have experience with version control, which aligns with collaborative workflow requirements.\n\n3. Skill gaps and priorities\n- Cloud Platforms (AWS/Azure) - High Priority: Nearly every fresher listing mentions AWS or Azure exposure as essential for infrastructure management.\n- Containerization (Docker) - High Priority: Required for packaging and deploying applications consistently across environments.\n- CI/CD Pipelines (Jenkins or GitHub Actions) - High Priority: Core to the DevOps automation toolchain.\n- Scripting (Bash/Python) - Medium Priority: Needed for task automation and pipeline customization.\n- Kubernetes & Monitoring - Low Priority (Initial Phase): Important for long-term growth, but building blocks must come first for a fresher.\n\n4. Learning roadmap\nWeek 1: Advanced Linux & Bash Scripting\n- Focus: Deepening command-line proficiency and writing shell scripts.\n- Tasks: Practice file permissions, process management, user management, and write basic Bash automation scripts.\n- Deliverable: A repository of 5 functional Bash automation scripts (e.g., automated system backup and log cleanup).\n\nWeek 2: Docker & Containerization\n- Focus: Understanding containers, images, and Dockerfiles.\n- Tasks: Write Dockerfiles for a sample web application, build images, manage multi-container apps using Docker Compose.\n- Deliverable: A containerized multi-tier application running locally via Docker Compose.\n\nWeek 3: Cloud Fundamentals (AWS or Azure)\n- Focus: Core cloud services (Compute, Storage, Networking, Identity and Access Management).\n- Tasks: Set up an AWS EC2 instance / Azure Virtual Machine, configure security groups, set up IAM users, and host a static webpage or app.\n- Deliverable: A web application deployed manually on a cloud virtual machine with secure network rules.\n\nWeek 4: Version Control & CI/CD Pipelines (GitHub Actions / Jenkins)\n- Focus: Automated build and integration workflows.\n- Tasks: Configure GitHub Actions workflow to build container images and run automated tests on code push.\n- Deliverable: A working CI/CD pipeline triggered automatically on every Git commit.\n\nWeek 5: Infrastructure as Code (Terraform Basics)\n- Focus: Provisioning cloud infrastructure declaratively.\n- Tasks: Learn Terraform basics and write configuration scripts to spin up cloud virtual networks and compute instances.\n- Deliverable: Terraform script that provisions a basic cloud server environment cleanly.\n\nWeek 6: Portfolio Integration & Interview Readiness\n- Focus: Consolidating projects and troubleshooting.\n- Tasks: Integrate all learned components into an end-to-end deployment workflow, document architecture, and practice common DevOps interview scenarios.\n- Deliverable: A fully documented GitHub portfolio repository showcasing an end-to-end automated deployment pipeline.\n\n5. Project recommendations\n- Project 1 (Containerized CI/CD Web App): A full-stack or multi-service application containerized with Docker, pushed via GitHub Actions CI/CD pipeline to a cloud instance.\n- Project 2 (Infra Automation with Terraform): Provision a secure cloud infrastructure stack using Terraform, deploying a containerized application automatically.\n\n6. Sources\n- https://fresherjobsindia.com/feg-hiring-2026-junior-devops-engineer-0-2-yrs-exp - FEG Junior DevOps Engineer Hyderabad\n- https://www.linkedin.com/posts/burri-ruchitha-835352247_urgenthiring-devopsjobs-devopsengineer-activity-7529146293961711616-OX77 - Urgent Hiring DevOps Engineer Freshers Hyderabad\n- https://www.shine.com/jobs/vithi-is-hiring-devops-engineer-freshers-year-hyderabad/fresher-door/19228393 - Vithi DevOps Engineer Freshers Hyderabad\n- https://cloudsoftsol.com/jobs/devops-engineer-fresher-trainee-tcs-hyderabad - TCS DevOps Engineer Trainee Hyderabad"
}
```

Server log for this request:
```text
[b7b2c010] POST /career/analyze role="DevOps Engineer" location="Hyderabad, India" skills=2 weeks=6
[b7b2c010] tool call   → tavily_search {"query":"DevOps Engineer fresher job requirements Hyderabad 2026"}
[b7b2c010] tool result ← tavily_search (2640 ms) {"query":"DevOps Engineer fresher job requirements Hyderabad 2026","follow_up_questions":null,"answer":null,"images":[],"results":[{"url":"https://fresherjobsindia.com/feg-hiring-2026-junior-devops-engineer-0-2-yrs-exp","title":"FEG Hiring 2026 | Junior DevOps Engineer | 0-2 yrs exp.","score":0.7713…
[b7b2c010] agent done: 1 tool call(s) [tavily_search], answer 4539 chars
[b7b2c010] searches: 1 attempted, 1 succeeded, 5 unique sources
```
