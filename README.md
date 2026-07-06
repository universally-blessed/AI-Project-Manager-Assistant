# AI Project Manager Assistant

## Overview

The AI Project Manager Assistant is a full-stack web application designed to streamline project management by transforming unstructured meeting transcripts or text notes into structured, actionable tasks. Utilizing Large Language Models (LLMs), the system automatically extracts task descriptions, infers owners and deadlines, evaluates priority, and assigns an AI confidence score to the extraction.

## Key Features

- **Intelligent Task Extraction:** Parses raw text to identify action items using the Gemini AI API.
- **Structured Data Validation:** Enforces strict JSON output schemas via Pydantic to ensure database integrity.
- **AI Confidence Scoring:** Calculates and displays a confidence metric (1-100%) for each extracted task to flag ambiguous assignments for human review.
- **Dynamic Filtering:** Client-side filtering by Owner, Status, and Priority using dynamically generated dropdowns.
- **Inline Editing & Management:** Full CRUD capabilities allowing users to seamlessly update task parameters or safely delete rows directly from the UI.
- **Data Portability:** One-click CSV export functionality for reporting and external integration.

## Architecture & Tech Stack

- **Backend:** Python, FastAPI
- **Database:** PostgreSQL, SQLAlchemy (ORM)
- **AI/Machine Learning:** Google GenAI SDK (Gemini 2.5 Flash)
- **Frontend:** HTML5, Vanilla JavaScript (Fetch API), Tailwind CSS

## Example Usage

**Input (Unstructured Text):**

> "Alice, please finalize the database migration script by tomorrow morning. It's highly urgent. Also, Bob needs to update the README documentation whenever he has downtime next week. Oh, and someone needs to check the API logs, but I'm not sure who owns that yet."

**Output (Structured System Data):**

- Task 1: Finalize database migration script | Owner: Alice | Due: Tomorrow morning | Priority: High | Confidence: 98%
- Task 2: Update README documentation | Owner: Bob | Due: Next week | Priority: Low | Confidence: 95%
- Task 3: Check the API logs | Owner: Unassigned | Due: Unknown | Priority: Medium | Confidence: 60% (Requires Review)

---

## Local Development Setup

### Prerequisites

- Python 3.8+
- PostgreSQL server running locally
- A valid Google Gemini API Key

### 1. Clone the Repository

git clone https://github.com/universally-blessed/AI-Project-Manager-Assistant.git

cd ai-project-manager

### 2. Environment Configuration

Create a virtual environment to isolate project dependencies

Install the required Python packages by using the following command in bash terminal:
pip install -r requirements.txt

### 3. Database and Environment variables

Create a local PostgreSQL database (e.g., ai_pm_assistant).

Create a .env file in the root directory of the project and add your credentials:
GEMINI_API_KEY="your_gemini_api_key_here"
DATABASE_URL="postgresql://username:password@localhost:5432/ai_pm_assistant"

### 4. Run the application

Start the FastAPI backend server:
uvicorn app:app --reload

The backend API will be available at http://127.0.0.1:8000.
To launch the client interface, simply open index.html in any modern web browser.
