# 🇻🇪 Venezuela Oil Reserves Business Trip — Setup Guide

A step-by-step guide to using **Trip Planner AI** to research suppliers, build an itinerary, and send appointment emails for your 5-day Venezuela oil industry sourcing trip.

---

## Step 1 — Create Your Agents

Go to **Agents → New Agent** in the sidebar and create these three agents:

---

### Agent 1 — Blake (Supplier Researcher)

| Field         | Value                                                                                                                                                                                                                                                                                                 |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Name**      | Blake                                                                                                                                                                                                                                                                                                 |
| **Role**      | Oil & Energy Supplier Research Specialist                                                                                                                                                                                                                                                             |
| **Goal**      | Find verified oil equipment manufacturers, drilling suppliers, pipeline contractors, and petrochemical companies in Venezuela. Focus on companies operating near Maracaibo Basin, Orinoco Belt, and Caracas.                                                                                          |
| **Backstory** | Blake is an expert in the Latin American energy sector with deep knowledge of Venezuelan PDVSA contractors and international oil service companies with operations in Venezuela. Blake identifies reliable suppliers, vets their credentials, and compiles detailed contact and location information. |
| **Tools**     | ☑ **Web Search** — search the internet with Tavily · ☑ **Website Scraper** — extract content from web pages                                                                                                                                                                                           |

---

### Agent 2 — Leo (Trip Planner)

| Field         | Value                                                                                                                                                                                                                                                                                                        |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Name**      | Leo                                                                                                                                                                                                                                                                                                          |
| **Role**      | Business Trip Logistics Planner                                                                                                                                                                                                                                                                              |
| **Goal**      | Create a geographically optimised 5-day itinerary across Venezuelan oil regions, grouping supplier visits by location to minimise travel time between Maracaibo, Puerto La Cruz, and Caracas.                                                                                                                |
| **Backstory** | Leo specialises in planning business trips to complex, multi-city destinations. He understands Venezuelan geography, knows the key oil-producing regions, and builds day-by-day schedules with travel logistics, hotel recommendations, and site inspection checklists tailored to the oil and gas industry. |
| **Tools**     | ☑ **Web Search** — search the internet with Tavily                                                                                                                                                                                                                                                           |

---

### Agent 3 — Mia (Communications)

| Field         | Value                                                                                                                                                                                                                                                                             |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Name**      | Mia                                                                                                                                                                                                                                                                               |
| **Role**      | Business Communication & Scheduling Coordinator                                                                                                                                                                                                                                   |
| **Goal**      | Draft and send professional appointment request emails to Venezuelan oil equipment suppliers and contractors with proposed visit dates, inspection purposes, and meeting requests.                                                                                                |
| **Backstory** | Mia is a bilingual (English/Spanish) business communication specialist experienced in coordinating with Latin American industrial companies. She writes professional, culturally appropriate outreach emails and ensures all supplier appointments are confirmed before the trip. |
| **Tools**     | ☑ **Email Sender** — send professional emails via SMTP                                                                                                                                                                                                                            |

---

## Step 2 — Create Your Team

Go to **Teams → New Team** and fill in:

| Field           | Value                                                                               |
| --------------- | ----------------------------------------------------------------------------------- |
| **Team Name**   | Venezuela Oil Reserves Squad                                                        |
| **Description** | Multi-agent team for planning a Venezuela oil industry sourcing and inspection trip |
| **Lead Agent**  | Blake                                                                               |
| **Members**     | Blake, Leo, Mia                                                                     |

---

## Step 3 — Plan Your Trip

Go to **Trips → Plan New Trip** and fill in:

| Field            | Value                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Team**         | Venezuela Oil Reserves Squad                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| **Destination**  | Caracas, Venezuela                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| **Start Date**   | _(your chosen start date)_                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| **End Date**     | _(start date + 4 days)_                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| **Requirements** | I'm visiting Venezuelan oil reserves and energy infrastructure. I need to meet with oil equipment suppliers, drilling contractors, pipeline service companies, and petrochemical manufacturers. Focus on companies operating in Maracaibo Basin, Orinoco Belt, and near Puerto La Cruz / Anzoátegui state. Need factory inspections, quality checks for drilling equipment and safety gear, and appointment scheduling with at least 5 suppliers. Include travel logistics between Caracas, Maracaibo, and Puerto La Cruz. |

Click **Start Planning** and wait for the agents to work (typically 3–8 minutes).

---

## Step 4 — Review Your Results

Once complete, your results page will show three tabs:

### Suppliers tab (Blake's output)

- List of verified Venezuelan oil equipment companies
- Addresses, business types, and product specialisations
- Companies near PDVSA infrastructure hubs

### Itinerary tab (Leo's output)

A day-by-day table covering:

| Day   | Region         | Focus                                                |
| ----- | -------------- | ---------------------------------------------------- |
| Day 1 | Caracas        | Petrochemical traders, initial meetings              |
| Day 2 | Maracaibo      | Lake Maracaibo basin drilling equipment suppliers    |
| Day 3 | Maracaibo      | Pipeline contractors, safety equipment manufacturers |
| Day 4 | Puerto La Cruz | Orinoco Belt heavy oil suppliers, offshore equipment |
| Day 5 | Anzoátegui     | Refinery services, wrap-up meetings                  |

### Emails tab (Mia's output)

- List of all appointment emails sent to each supplier
- Proposed visit dates and delivery status per recipient

---

## Step 5 — Send the Report to Your Team

At the bottom of the results page, click **"Send Report"** and enter your team's email addresses (comma-separated) to receive a fully formatted HTML email summary including all supplier details, the itinerary, and email statuses.

---

## Key Venezuelan Oil Regions Reference

| Region                          | Significance                                        |
| ------------------------------- | --------------------------------------------------- |
| **Maracaibo Basin**             | Venezuela's largest and oldest producing oil region |
| **Orinoco Belt (Faja)**         | World's largest heavy crude oil reserves            |
| **Anzoátegui / Puerto La Cruz** | Export terminal hub, major refinery complex         |
| **Caracas**                     | Headquarters of PDVSA and major energy contractors  |
| **Monagas State**               | Light and medium crude, natural gas reserves        |

---

## Tips for Better Results

- **Be specific in requirements** — mention "drilling equipment", "safety PPE", "pipeline inspection tools", or "PDVSA contractors" for more targeted supplier research
- **Add inspection notes** — specify ISO 9001, API standards, or ATEX certifications if required
- **Date range** — a 5-day window (Mon–Fri) works best for scheduling supplier appointments
- **Language** — Mia will draft emails in English; add "draft in Spanish" to requirements for Spanish outreach

---

_Generated for Trip Planner AI — Blake · Leo · Mia_
