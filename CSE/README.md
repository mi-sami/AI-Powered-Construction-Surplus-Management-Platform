# 🏗️ AI-Powered Construction Surplus Exchange Platform

A full-stack B2B/B2C web marketplace built on the **MERN Stack** and powered by **Zhipu AI (GLM-4 & Vision)** that enables construction companies, contractors, and individual project owners in Bangladesh to list, discover, buy, and sell unused or surplus construction materials securely.

---

## 📋 Course & Project Information

| Attribute | Details |
| :--- | :--- |
| **Project Name** | AI-Powered Construction Surplus Exchange Platform |
| **Institution** | Daffodil International University (Department of Software Engineering) |
| **Course** | SE331 — Software Engineering Design Capstone Project |
| **Batch & Section** | Batch: 41 \| Section: A |
| **Semester** | Fall 2026 |
| **Course Teacher** | Md. Shohel Arman, Assistant Professor, Department of SWE |

---

## 👥 Team & Work Distribution

| Team Member | Student ID | GitHub | Assigned Responsibilities & Modules |
| :--- | :--- | :--- | :--- |
| **MD Minhazul Islam Bhuiyan** | `232-35-522` | [@mi-sami](https://github.com/mi-sami) | • **AI-Based Image-to-Product Checking:** Computer vision pipeline (Zhipu Vision) to inspect material photos, detect physical condition, and auto-fill material attributes.<br>• **Email OTP & KYC Verification:** 6-digit Gmail SMTP email verification, dual-tier onboarding (Company/Individual), and AI Trade License / NID verification.<br>• **Core Marketplace & Transactions:** Project/site management, surplus material listing CRUD, order reservation, advance payment flow, and bilateral PDF receipt generation.<br>• **System Architecture & Documentation:** REST API design, MongoDB repository layer, and SRS/UML documentation. |
| **Sathi Begum** | `232-35-503` | [@sathi2863](https://github.com/sathi2863) | • **Zhipu AI Recommendation Engine:** Semantic buyer-requirement matching (`GLM-4.5-Flash`) computing ranked Match Scores (0–100%), `AI Top Pick` badges, and contextual reasoning.<br>• **AI Spam & Fraud User Detection:** Automated risk scoring (`0–100`) for suspicious listings, abnormal pricing, duplicate images, order cancellations, and OTP request bursts with PII-safe logging.<br>• **Admin Moderation & Governance:** Admin dashboard (`FlaggedListings`), KYC approval workflow, seller suspension enforcement, and automatic hiding of suspended listings.<br>• **Catalog Discovery & Localization:** Multi-parameter search/filtering, buyer requirement posting UI, and EN/BN bilingual interface support. |

---

## ✨ Key Features

- **Dual-Tier Onboarding & Email OTP Verification:** Supports **Company** and **Individual** registrations with 6-digit Gmail SMTP OTP verification, Trade License official email matching, and Admin KYC approval.
- **AI-Based Image-to-Product Checking:** Analyzes uploaded material photos using Zhipu Vision models to classify physical condition (*Unused / Brand New*, *New Likely*, *Slightly Used*, *Heavily Used*, *Damaged / Scrap*), confidence score, and visual indicators (with a 24-hour per-user rate limit).
- **Zhipu AI Semantic Requirement Matching:** Evaluates buyer specifications, quantity, budget, brand, and location against active inventory to rank smart alternatives with transparent AI reasoning.
- **AI & Rule-Based Spam / Fraud Detection:** Screens listings and account behavior in real time for price anomalies, rapid duplicate posts, reused photos, and OTP spam—flagging high-risk items to the Admin Queue without leaking sensitive user PII.
- **Account Suspension & Catalog Protection:** Server-side middleware (`checkSuspended`) and frontend guards immediately block suspended users and hide their listings across search and marketplace views.
- **Construction Project & Listing Management:** Organize multiple active construction sites and link surplus listings or material requirements directly to specific projects.
- **Order Reservation, Advance Payment & Bilateral PDF Receipts:** Atomic stock reservation upon advance payment confirmation with downloadable buyer–seller receipts.
- **Admin Moderation & Analytics Dashboard:** Dedicated RBAC-protected `/admin/dashboard` for KYC approvals, flagged queue adjudication (*Approve*, *False Positive*, *Reject*, *Warn*, *Suspend*), and operational reporting.

---

## 🛠️ Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS, React Router DOM, React Hook Form, Axios, Lucide React
- **Backend:** Node.js, Express.js, Mongoose, Nodemailer (Gmail SMTP)
- **Database:** MongoDB
- **AI Services:** Zhipu AI (`glm-4.5-flash` for semantic matching & fraud risk scoring; `glm-4.6v` / `glm-4.5v` / `glm-4v` for image condition & KYC document inspection)

---

## 📁 Project Structure

```text
AI-Powered-Construction-Surplus-Management-Platform/
├── client/                         # React + Vite Frontend
│   ├── src/
│   │   ├── Component/
│   │   │   ├── Admin/              # FlaggedListings, UserApprovals, AdminUsers, AdminListings, AdminReports
│   │   │   ├── AuthenticatedFolder/# User & AdminProtectedRoute guards
│   │   │   └── Register/           # RegisterForm with Trade License & NID verification
│   │   ├── Hook/                   # Custom auth & state hooks
│   │   ├── pages/                  # Home, Login, Register, SearchPage, AiProductCheck, AdminDashboard, etc.
│   │   └── Utils/                  # ApiHandler.js, docVerifier.js
│   └── package.json
├── server/                         # Node.js + Express Backend
│   ├── src/
│   │   ├── config/                 # MongoDB connection setup
│   │   ├── middleware/             # checkSuspended.js & admin route guards
│   │   ├── models/                 # User, Material, FlaggedItem, Order, Requirement schemas
│   │   ├── repositories/           # Dynamic CRUD & pagination repository
│   │   ├── routes/                 # otp.routes.js (SMTP OTP & spam detection)
│   │   ├── utils/                  # aiRiskDetector.js (Zhipu AI fraud analysis)
│   │   └── index.js                # Express server & Zhipu AI endpoints
│   └── package.json
└── README.md