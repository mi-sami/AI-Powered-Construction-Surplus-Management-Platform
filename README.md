# 🏗️ SurplusX — AI-Powered Construction Surplus Exchange Platform

> **Software Engineering Design Capstone Project (Course: SE331)**  
> **Department of Software Engineering, Daffodil International University (DIU)**  
> **Semester:** Fall 2026 | **Batch:** 41 | **Section:** A  
> **Supervised by:** Md. Shohel Arman, Assistant Professor, Department of SWE  
> **Project Status:** ✅ **Completed & Verified (All Core, AI & Admin Modules Live)**

---

## 📖 Overview

**SurplusX** is a B2B web-based marketplace designed to give leftover construction materials a second life. Construction projects frequently purchase excess tiles, bricks, cement, steel, pipes, paint, doors/windows, electrical, and sanitary items that remain unused after project completion.

Our platform connects sellers holding surplus materials with buyers who need them—helping sellers recover financial investment, enabling buyers to procure materials below retail cost, and significantly reducing construction waste across Bangladesh.

---

## ✨ Key Features & Completed Modules

### ✅ User & Organization Onboarding (AI KYC + SMTP OTP)
* **Dual-Role Registration:** Register as an **Individual** (with NID verification) or an **Organization** (*Company, Contractor, Supplier, Other Business* with Trade License verification). A single account can operate as both buyer and seller.
* **6-Digit Gmail SMTP OTP Verification & Rate Limiting:** Real-time email verification and two-step password recovery via Gmail SMTP, protected with anti-spam rate limiting (max 3 OTP requests per 5 minutes).
* **AI Trade License OCR Verification:** Automatically inspects uploaded Trade License documents using **Google Gemini Vision (`gemini-3.5-flash-lite`)**, extracts the official email and license number, and enforces OTP verification through the document's official email.
* **Facebook-Style Responsive Profile & Analytics Dashboard:** Includes cover photo & avatar uploads, account management, project/listing controls, and custom SVG **Pie Chart** & **Bar Chart** analytics.

### ✅ Surplus Material Marketplace & Interactive Map Integration
* **Multi-Photo Surplus Listing:** Sellers can upload up to 5 compressed images per listing alongside category, brand, quantity, unit, condition, unit price, advance amount, availability date, and description.
* **Interactive Map Location Picker & Google Maps Preview:** Sellers select exact pickup coordinates from an interactive map modal (`location`, `shortLocation`, `locationLat`, `locationLng`). Marketplace cards display concise area names, while Product Details pages render an embedded **Google Map** with direct navigation links.
* **Search, Filter & Direct WhatsApp Inquiry:** Buyers can filter active listings by keyword, category, brand, price range, condition, and location (automatically excluding suspended sellers), and connect directly with sellers via WhatsApp.

### ✅ AI-Powered Intelligence Suite (`gemini-3.5-flash-lite`)
* **AI Product Condition Inspector:** Analyzes uploaded material photos to classify physical condition (*Unused / Brand New*, *New Likely (Open Box / Surplus)*, *Slightly Used*, *Heavily Used*, or *Damaged / Scrap*) with a confidence score (0–100%) and visual inspection notes in **English & Bengali**, governed by a 2-checks-per-24-hours user quota.
* **AI Buyer–Material Semantic Matching:** Evaluates buyer requirements against active marketplace inventory across specification, quantity, budget, brand, and nearby locations—ranking results with a **Match Score (0–100%)**, `AI Top Pick` badge, and concise reasoning.
* **Zero-PII AI Fraud & Suspicious Activity Detection:** Monitors new/edited listings, price anomalies (`>= 50%` below category average), duplicate image reuse, rapid listing spam, repeated order cancellations, and OTP bursts—assigning a **Risk Score (0–100)** (`Low`, `Medium`, `High`) while stripping all raw PII (`email`, `phone`, `NID`, `IP`, `password`).

### ✅ Orders, Online Advance Payment & Digital PDF Receipts
* **Order Reservation & Advance Payment:** Buyers place orders and pay an advance online (*bKash, Nagad, Rocket, and Card*), reserving inventory upon confirmation.
* **Automated Downloadable PDF Receipt:** Generates official transaction receipts containing receipt ID, timestamp, payment breakdown, and verified buyer/seller contact & organization details.
* **Real-Time In-App & Email Notifications:** Automatically notifies sellers via both the in-app notification bell and Gmail SMTP email whenever an Admin approves or rejects their advertisement.

### ✅ Admin Panel & Moderation Suite
* **KYC Account Approvals & User Directory:** Admin reviews NID/Trade License documents to approve or reject pending registrations, and manages active/suspended user accounts (suspending a user immediately hides their public listings).
* **Listing Inventory Moderation:** Admin inspects `Pending`, `Live`, `Suspended`, and `Rejected` listings to publish or remove items.
* **RBAC-Protected Flagged Queue:** Server-side and route-level Admin guards protect `/flaggedItems`, allowing admins to inspect risk scores and take action (*Approve listing*, *Mark as false positive*, *Reject and remove*, *Warn seller*, or *Suspend account*).
* **Full Bilingual Localization (EN / বাংলা):** Seamless language switching across all user, AI, and admin views via `react-i18next`.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React.js, Redux Toolkit, React Router, Tailwind CSS, `react-hook-form`, `react-i18next`, React Icons / Lucide |
| **Backend** | Node.js, Express.js, Mongoose ODM, Role-Based Access Control & Suspension Middleware |
| **Database** | MongoDB Atlas (Cloud Document Database) |
| **AI & Vision Engine** | Google Gemini API (`@google/genai` — `gemini-3.5-flash-lite`) for Vision Condition Inspection, Trade License OCR, Semantic Matching & Zero-PII Risk Scoring |
| **Maps & Email Services** | Leaflet / OpenStreetMap Geocoding, Google Maps Embed, Gmail SMTP (`nodemailer`) |
| **UI/UX & Testing** | Figma, Manual End-to-End Verification (15 Test Cases), `node:test` + Supertest & Playwright Automation |
| **Version Control** | Git & GitHub (Collaborative Workflow) |

---

## 🗄️ Database Architecture

The MongoDB Atlas database is structured via Mongoose ODM across core collections:
* `users` — Individual and Organization profiles, roles (`user` / `admin`), KYC status (`pending` / `approved` / `suspended`), avatar, and cover photos.
* `listings` — Surplus material inventory, multi-image arrays, pricing, advance amount, map coordinates (`locationLat`, `locationLng`, `shortLocation`), and moderation status.
* `requirements` — Buyer material requests, budget limits, and location preferences.
* `orders` & `payments` — Order lifecycle states (`Pending Advance`, `Confirmed`, `Cancelled`) and advance payment records.
* `receipts` — Transaction snapshots with buyer/seller details for PDF export.
* `notifications` — In-app approval/rejection alerts for sellers.
* `flaggedItems` — Zero-PII AI risk evaluation queue (`riskScore`, `level`, `reasons`, `reviewStatus`, `actionTaken`).

---

## 👥 Team Contributions

This project was collaboratively developed and completed by a 2-member team under **Course SE331 (Software Engineering Design Capstone Project)** at **Daffodil International University (Fall 2026)**:

### 1. MD Minhazul Islam Bhuiyan (`ID: 232-35-522`)
**Role:** Full-Stack Developer (Frontend, AI Integration & Database Architecture)
* **Frontend Architecture & UI Implementation:** Developed responsive web interfaces using **React.js**, **Tailwind CSS**, **Redux Toolkit**, and **React Hook Form** across Landing Page, Authentication, Facebook-style Profile, Dashboard Analytics (Pie/Bar charts), Interactive Map Picker, Search & Filters, Requirements Matching, and PDF Receipts.
* **AI & Multimodal Integration:** Integrated **Google Gemini (`gemini-3.5-flash-lite`)** across Product Condition Checking (with 24h rate limiting), Trade License OCR verification, Semantic Buyer–Material Matching, and Zero-PII Risk Detection.
* **Bilingual Localization (i18n):** Implemented full English and Bengali (`en` / `bn`) language switching across forms, dashboards, AI reports, and notifications.
* **Database Design & Testing:** Designed MongoDB Atlas collections and Mongoose schemas (`users`, `listings`, `requirements`, `orders`, `receipts`, `notifications`, `flaggedItems`) and executed end-to-end manual & automated test suites.

### 2. Sathi Begum (`ID: 232-35-503`)
**Role:** UI/UX Designer (Figma) & Backend Developer
* **UI/UX Design & Prototyping (Figma):** Designed complete wireframes, user flows, color systems, and high-fidelity responsive prototypes in **Figma** for Buyer, Seller, and Admin interfaces.
* **Backend & RESTful API Development:** Built server-side architecture and RESTful API endpoints using **Node.js** and **Express.js** with **Mongoose ODM** for user authentication, Gmail SMTP OTP delivery, surplus listings, requirements, orders, and notifications.
* **Security, RBAC & Moderation Logic:** Implemented server-side Admin guards (`requireAdminForFlagged`), account suspension enforcement (`checkSuspended`), KYC approval workflows, and automated seller email/in-app notifications.
* **System Documentation & SRS Alignment:** Co-authored the Software Requirements Specification (SRS), Use Case diagrams, Activity workflows, and manual testing documentation.

---

## 🚀 Getting Started

### Prerequisites
* **Node.js** (v18+ recommended)
* **MongoDB Atlas URI** (or Local MongoDB Server)
* **Google Gemini API Key** & **Gmail SMTP App Password**
* **Git**

### Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/mi-sami/AI-Powered-Construction-Surplus-Management-Platform.git](https://github.com/mi-sami/AI-Powered-Construction-Surplus-Management-Platform.git)
   cd AI-Powered-Construction-Surplus-Management-Platform