# Vyb Backend API, Database & LangGraph AI Service Specification

This document provides the complete technical specification, architectural design, database schemas, LangGraph LLM agent workflow, and REST API contracts required to build the standalone backend server for the **Vyb** application.

---

## 1. System Architecture & Tech Stack Recommendations

### 1.1 Overview
The Vyb mobile application is built with React Native / Expo. The backend server acts as the centralized authority for:
- **Authentication**: Multi-method login (Phone OTP, Email, Google OAuth, Instagram OAuth).
- **User Profiles & Preferences**: Cultural backgrounds, demographics, and partner must-haves.
- **LLM-Based Conversational Engine (LangGraph)**: An agentic conversational state machine that learns how a user thinks, argues, repairs, loves, and plans through dynamic dialogue. It automatically extracts structured **personality traits**, behavioral signals, and qualitative relationship insights.
- **Semantic & 10-Dimension Matchmaking Engine**: Hybrid matching combining rule-based compatibility scoring across 10 areas with vector embeddings (`pgvector`) for personality alignment.
- **Subscriptions & 7-Day Trial**: Trial progression, paywall gating, and payment processing.
- **Notifications, Activity Feeds & Secure Photos**: Privacy-preserving photo access (photos only shown to curated introductions).

```
                      +-----------------------------+
                      |   React Native / Expo App   |
                      +--------------+--------------+
                                     |
                       HTTPS / REST  |  SSE (Streaming Chat)
                                     v
                      +-----------------------------+
                      |     API Gateway / Server    |
                      |  (FastAPI / NestJS / Node)  |
                      +------+---------------+------+
                             |               |
              +--------------+               +---------------+
              |                                              |
              v                                              v
+-----------------------------+               +------------------------------+
|     Relational & Vector     |               |      LangGraph Agentic       |
|          Database           |               |         Chat Engine          |
|    PostgreSQL + pgvector    |               |  - StateGraph Workflow       |
|  - Users & Profiles         | <-----------> |  - Vyb Persona Dialogue      |
|  - Personality Traits       |               |  - Trait & Signal Extractor  |
|  - Qualitative Insights     |               |  - Dynamic Quick-Replies     |
|  - Introductions & Feedback |               |  - PostgresSaver Checkpoints |
+-----------------------------+               +------------------------------+
              |                                              |
              v                                              v
+-----------------------------+               +------------------------------+
|     Redis Cache & Queue     |               |      Local LLM Foundation    |
|  - Rate limits & OTPs       |               |     Ollama (llama3.1:8b)     |
|  - Celery background worker |               |   (Configurable via .env)    |
+-----------------------------+               +------------------------------+
```

### 1.2 Tech Stack & Tooling Decisions
- **Primary Backend Framework**: **Python 3.11+ / FastAPI**
  - Modular, layered architecture following Clean Architecture / Domain-Driven principles.
  - Native async I/O with Pydantic v2 schemas and request validation.
- **Dependency & Environment Management**: **Poetry**
  - `pyproject.toml` configuration with deterministic lockfile (`poetry.lock`).
- **Relational & Vector Database**: **PostgreSQL 15+** with **`pgvector`** extension.
  - ORM: **SQLAlchemy 2.0** (Async engine with `asyncpg`).
  - Migrations: **Alembic** for automated, reproducible schema versioning.
- **Agentic Conversational Engine**: **LangGraph**
  - StateGraph workflow with conditional routing and dynamic quick-reply generation.
  - Conversational persistence using `PostgresSaver` checkpointer.
  - Local LLM: **Ollama** running **`llama3.1:8b`** (with configurable endpoint and model name via `.env`).
- **Containerization & Orchestration**: **Docker** & **docker-compose**
  - Self-hosted services: PostgreSQL + `pgvector`, Redis (cache & queue), Ollama (`llama3.1:8b`), Celery background worker, and FastAPI application.
- **Cache & Task Queue**: **Redis** + **Celery** (or ARQ)
  - Redis for OTP verification TTLs, token blacklists, and rate-limiting.
  - Celery worker for heavy LLM reflection, trait extraction, and vector embedding generation.
- **Object Storage**: **AWS S3**
  - S3 bucket for profile photos, KYC selfie verification, and CDN delivery via pre-signed upload/download URLs.
- **Payment Gateway**: **Stripe**
  - Stripe Checkout Sessions and PaymentIntents for 7-day trial conversions, recurring subscriptions, and webhook handling.
- **Email & Phone Verification**:
  - Email: **SendGrid** (or AWS SES) for transactional emails and welcome journeys.
  - Phone OTP: **AWS SNS** or **Twilio** for SMS verification codes.
- **Environment & Configuration**:
  - Centralized **Pydantic Settings (`pydantic-settings`)** loading from `.env`.
  - Every external dependency (model name, base URLs, DB credentials, S3 buckets, Stripe keys) is fully decoupled and swappable via environment variables.
- **Code Quality & Testing**:
  - Fully testable architecture with dependency injection (`fastapi.Depends`).
  - Automated tests via `pytest`, `pytest-asyncio`, and `httpx.AsyncClient` with mockable interfaces for all external providers.

### 1.3 Global API Conventions
- **Base URL**: `https://api.vybmatch.ai/api/v1`
- **Transport**: HTTPS with TLS 1.3
- **Headers**:
  - `Content-Type: application/json`
  - `Authorization: Bearer <access_token>`
  - `X-App-Version: 1.0.0`
  - `X-Device-Platform: ios | android`
- **Standard Success Format**:
  ```json
  {
    "success": true,
    "data": { ... }
  }
  ```
- **Standard Error Format (RFC 7807 variant)**:
  ```json
  {
    "success": false,
    "error": {
      "code": "INVALID_CREDENTIALS",
      "message": "The OTP entered is incorrect or expired.",
      "details": []
    }
  }
  ```

---

## 2. Database Schema & Data Models (PostgreSQL + pgvector)

### 2.1 Entity Relationship Diagram

```
       +------------------+
       |      users       |
       +--------+---------+
                | 1
                |
    +-----------+-----------+---------------+-----------------+--------------------+
    | 1         | 1         | 1             | 1               | 1                  | 1
+---+----+ +----+----+ +----+----+   +------+------+   +------+------+      +------+------+
|profiles| |prefs    | |settings |   |subscriptions|   |journey_state|      |embeddings   |
+--------+ +---------+ +---------+   +------+------+   +------+------+      +-------------+
    | 1         | 1                         |                 |
    |           |                           |       +---------+---------+
+---+----+ +----+----+               +------+------+   |                   |
|photos  | |accounts |               |activity_logs|   | 1                 | 1
+--------+ +---------+               +-------------+ +-+--------------+ +--+---------------+
                                                     |personality_   | |dimension_         |
                                                     |traits         | |insights           |
                                                     +---------------+ +-------------------+
                                                              |
                                                      +-------+-------+
                                                      | introductions |
                                                      +-------+-------+
                                                              |
                                                      +-------+-------+
                                                      |   feedback    |
                                                      +---------------+
```

---

### 2.2 Relational & Vector Table Definitions (DDL)

```sql
-- Enable UUID and Vector extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector";

-- Enum Definitions
CREATE TYPE auth_method_enum AS ENUM ('phone', 'email', 'google', 'instagram');
CREATE TYPE user_status_enum AS ENUM ('active', 'suspended', 'deleted', 'onboarding');
CREATE TYPE gender_enum AS ENUM ('Woman', 'Man', 'Non-binary');
CREATE TYPE dimension_enum AS ENUM ('A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'A9', 'A10');
CREATE TYPE turn_style_enum AS ENUM ('hot-take', 'rapid-fire', 'projective', 'situation', 'direct');
CREATE TYPE intro_status_enum AS ENUM ('new', 'requested', 'scheduled', 'reviewed', 'passed');
CREATE TYPE subscription_status_enum AS ENUM ('trial', 'active', 'expired', 'cancelled');
CREATE TYPE message_sender_enum AS ENUM ('vyb', 'you');
CREATE TYPE trait_category_enum AS ENUM (
    'conflict_style', 
    'communication', 
    'attachment_security', 
    'emotional_regulation', 
    'lifestyle_rhythm', 
    'values_and_future', 
    'affection_and_intimacy'
);
```

#### Table: `users`
Account credentials, authentication provider, verification status, and trial timeline.
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    auth_method auth_method_enum NOT NULL,
    phone VARCHAR(20) UNIQUE,
    email VARCHAR(255) UNIQUE,
    password_hash VARCHAR(255),
    is_phone_verified BOOLEAN DEFAULT FALSE,
    is_email_verified BOOLEAN DEFAULT FALSE,
    is_verified BOOLEAN DEFAULT FALSE, -- Face selfie verification
    status user_status_enum DEFAULT 'onboarding',
    trial_started_at TIMESTAMP WITH TIME ZONE,
    trial_day INTEGER DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_login_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_users_phone ON users(phone);
CREATE INDEX idx_users_email ON users(email);
```

#### Table: `user_profiles`
Personal demographics, cultural background, and priorities.
```sql
CREATE TABLE user_profiles (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    gender gender_enum NOT NULL,
    dob DATE,
    height_cm INTEGER,
    city VARCHAR(100),
    religion VARCHAR(100),
    caste_importance VARCHAR(100),
    community VARCHAR(100),
    horoscope_importance VARCHAR(100),
    birth_time TIME,
    birth_place VARCHAR(150),
    rashi VARCHAR(100),
    nakshatra VARCHAR(100),
    manglik VARCHAR(50),
    mother_tongue VARCHAR(100),
    education VARCHAR(100),
    profession VARCHAR(150),
    income VARCHAR(100),
    family_type VARCHAR(50),
    diet VARCHAR(50),
    priorities TEXT[], -- Max 3 options chosen during onboarding
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_user_profiles_gender_city ON user_profiles(gender, city);
```

#### Table: `user_partner_preferences`
Must-haves and criteria for prospective partners.
```sql
CREATE TABLE user_partner_preferences (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    age_min INTEGER DEFAULT 24,
    age_max INTEGER DEFAULT 34,
    cities TEXT[] DEFAULT '{}',
    relocate VARCHAR(100) DEFAULT 'Only my city',
    education VARCHAR(100) DEFAULT 'No preference',
    career VARCHAR(100) DEFAULT 'No preference',
    religion VARCHAR(100) DEFAULT 'Same as mine',
    community VARCHAR(100) DEFAULT 'No preference',
    diet VARCHAR(100) DEFAULT 'No preference',
    marital_status TEXT[] DEFAULT ARRAY['Never married'],
    children VARCHAR(100) DEFAULT 'Open either way',
    income VARCHAR(100) DEFAULT 'No preference',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### Table: `user_photos` & `user_connected_accounts`
```sql
CREATE TABLE user_photos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    storage_url TEXT NOT NULL,
    is_primary BOOLEAN DEFAULT FALSE,
    display_order INTEGER DEFAULT 0,
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE user_connected_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    provider VARCHAR(50) NOT NULL, -- 'google', 'instagram', 'linkedin', 'facebook'
    provider_user_id VARCHAR(255),
    handle VARCHAR(255),
    is_connected BOOLEAN DEFAULT TRUE,
    connected_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, provider)
);

CREATE TABLE user_settings (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    notify_intros BOOLEAN DEFAULT TRUE,
    notify_nudges BOOLEAN DEFAULT TRUE,
    photos_only_for_intros BOOLEAN DEFAULT TRUE, -- Privacy guarantee
    pause_search BOOLEAN DEFAULT FALSE,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### Table: `user_personality_traits` (Generated by LangGraph)
Stores structured personality traits, psychological tendencies, and behavioral attributes extracted by the LLM from conversation turns.
```sql
CREATE TABLE user_personality_traits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category trait_category_enum NOT NULL,
    trait_key VARCHAR(100) NOT NULL, -- e.g. 'direct_communicator', 'recharge_in_solitude', 'de_escalator'
    trait_label VARCHAR(150) NOT NULL, -- e.g. "De-escalates early in conflict"
    score NUMERIC(3, 2) NOT NULL, -- 0.00 to 1.00 spectrum score
    confidence NUMERIC(3, 2) NOT NULL DEFAULT 0.50, -- Model certainty (0.00 to 1.00)
    evidence_quote TEXT, -- User quote proving this trait
    summary TEXT NOT NULL, -- Plain language explanation
    extracted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, trait_key)
);

CREATE INDEX idx_user_traits_user_category ON user_personality_traits(user_id, category);
```

#### Table: `user_dimension_insights` (Synthesized by LangGraph)
Stores the qualitative "What Vyb Understands" / "You told me..." narratives for each of the 10 relationship areas (A1 to A10), powering `/reveal` and `/profile`.
```sql
CREATE TABLE user_dimension_insights (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    dim dimension_enum NOT NULL,
    coverage_percent INTEGER DEFAULT 0, -- 0 to 100%
    summary_text TEXT NOT NULL, -- Plain language summary (e.g. "You value early candour over polite delay...")
    key_markers TEXT[] DEFAULT '{}', -- e.g. ['Values cool-down period', 'No silent treatment']
    strengths TEXT, -- Relational strength in this area
    growth_areas TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, dim)
);

CREATE INDEX idx_user_dimension_insights ON user_dimension_insights(user_id, dim);
```

#### Table: `user_profile_embeddings` (Vector Matchmaking)
Stores dense vector embeddings generated from user answers, traits, and must-haves for semantic similarity matching.
```sql
CREATE TABLE user_profile_embeddings (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    embedding vector(1536) NOT NULL, -- OpenAI text-embedding-3-small or Gemini embedding
    summary_document TEXT NOT NULL, -- The synthesized psychological profile document embedded
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- HNSW vector index for high-speed nearest-neighbor search
CREATE INDEX idx_user_embeddings_hnsw 
ON user_profile_embeddings 
USING hnsw (embedding vector_cosine_ops)
WITH (m = 16, ef_construction = 64);
```

#### Table: `user_journey_state`
Overall Vyb status, built percentage, confidence score, and session metrics.
```sql
CREATE TABLE user_journey_state (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    built_percent INTEGER DEFAULT 0,
    confidence_score INTEGER DEFAULT 20,
    answered_count INTEGER DEFAULT 0,
    minutes_spent INTEGER DEFAULT 0,
    current_dimension dimension_enum DEFAULT 'A1',
    pending_turn_id VARCHAR(50),
    follow_up_index INTEGER DEFAULT 0,
    since_break INTEGER DEFAULT 0,
    is_paused BOOLEAN DEFAULT FALSE,
    is_complete BOOLEAN DEFAULT FALSE,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### Table: `chat_messages`
Full message history between Vyb and the user, including dynamic quick-replies generated by LangGraph.
```sql
CREATE TABLE chat_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    sender message_sender_enum NOT NULL,
    text TEXT NOT NULL,
    day_number INTEGER DEFAULT 1,
    quick_replies JSONB DEFAULT '[]'::jsonb, -- 3 contextual quick-reply chips generated by the LLM
    dimension_tag dimension_enum,
    metadata JSONB DEFAULT '{}'::jsonb, -- e.g. { "is_break": false, "intent": "answer" }
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_chat_messages_user_created ON chat_messages(user_id, created_at ASC);
```

#### LangGraph State Persistence Tables (`PostgresSaver`)
Standard tables required by LangGraph's PostgreSQL Checkpointer to maintain conversational thread state across restarts and server instances:
```sql
CREATE TABLE checkpoints (
    thread_id TEXT NOT NULL,
    checkpoint_ns TEXT NOT NULL DEFAULT '',
    checkpoint_id TEXT NOT NULL,
    parent_checkpoint_id TEXT,
    type TEXT,
    checkpoint JSONB NOT NULL,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    PRIMARY KEY (thread_id, checkpoint_ns, checkpoint_id)
);

CREATE TABLE checkpoint_writes (
    thread_id TEXT NOT NULL,
    checkpoint_ns TEXT NOT NULL DEFAULT '',
    checkpoint_id TEXT NOT NULL,
    task_id TEXT NOT NULL,
    idx INTEGER NOT NULL,
    channel TEXT NOT NULL,
    type TEXT,
    blob BYTEA,
    PRIMARY KEY (thread_id, checkpoint_ns, checkpoint_id, task_id, idx)
);
```

#### Matches, Introductions, and Subscription Tables
```sql
CREATE TABLE match_profiles (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    gender gender_enum NOT NULL,
    age INTEGER NOT NULL,
    city VARCHAR(100) NOT NULL,
    profession VARCHAR(150) NOT NULL,
    initials VARCHAR(10) NOT NULL,
    intro TEXT NOT NULL,
    photo_url TEXT,
    overall_stars NUMERIC(2, 1) NOT NULL,
    overall_score INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE match_dimensions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    match_id VARCHAR(50) REFERENCES match_profiles(id) ON DELETE CASCADE,
    dim dimension_enum NOT NULL,
    stars NUMERIC(2, 1) NOT NULL,
    detail TEXT NOT NULL,
    UNIQUE(match_id, dim)
);

CREATE TABLE user_introductions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    match_id VARCHAR(50) NOT NULL REFERENCES match_profiles(id) ON DELETE CASCADE,
    status intro_status_enum DEFAULT 'new',
    unlock_threshold_percent INTEGER DEFAULT 30, -- Intro 1 at 30%, Intro 2 at 65%
    unlocked_at TIMESTAMP WITH TIME ZONE,
    scheduled_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, match_id)
);

CREATE TABLE match_feedback (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    match_id VARCHAR(50) NOT NULL REFERENCES match_profiles(id) ON DELETE CASCADE,
    choice VARCHAR(255) NOT NULL,
    note TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE subscription_plans (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    price_inr INTEGER NOT NULL,
    price_display VARCHAR(50) NOT NULL,
    duration VARCHAR(100) NOT NULL,
    blurb TEXT,
    features JSONB NOT NULL,
    guaranteed BOOLEAN DEFAULT FALSE,
    highlighted BOOLEAN DEFAULT FALSE
);

CREATE TABLE user_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    plan_id VARCHAR(50) REFERENCES subscription_plans(id),
    status subscription_status_enum DEFAULT 'trial',
    payment_method VARCHAR(50),
    payment_reference VARCHAR(255),
    starts_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    deep_link VARCHAR(255),
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE activity_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    detail TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE member_feed (
    id VARCHAR(50) PRIMARY KEY,
    gender gender_enum NOT NULL,
    name VARCHAR(100) NOT NULL,
    age INTEGER NOT NULL,
    city VARCHAR(100) NOT NULL,
    profession VARCHAR(150) NOT NULL,
    photo_url TEXT NOT NULL,
    alt TEXT,
    voice_quote TEXT NOT NULL,
    tags TEXT[] NOT NULL,
    about TEXT NOT NULL,
    looking TEXT NOT NULL
);
```

---

## 3. LangGraph Agentic Conversational Service

### 3.1 LangGraph Architecture & StateGraph Workflow

The conversational engine is built as an autonomous **LangGraph StateGraph**. Instead of rigid multiple-choice trees, Vyb conducts an organic, thoughtful, psychological dialogue, guiding the user through the 10 relational dimensions while constantly extracting personality traits and behavioral patterns.

```
                     +---------------------------+
                     | User Sends Message / Tap  |
                     +-------------+-------------+
                                   |
                                   v
                     +---------------------------+
                     |       Router Node         |
                     |  (Classify User Intent)   |
                     +------+------+------+------+
                            |      |      |
             +--------------+      |      +---------------+
             | (Change Topic)      | (Answer)             | (Chit-Chat / Question)
             v                     v                      v
+------------------------+ +---------------+ +------------------------+
|   Topic Bridge Node    | | Dialogue Node | | Clarification / FAQ    |
| (Transition dimension) | | (Vyb Persona) | | (Direct Matchmaker Ans)|
+------------+-----------+ +-------+-------+ +------------+-----------+
             |                     |                      |
             +---------------------+----------------------+
                                   |
                                   v
                     +---------------------------+
                     |  Generate Quick-Replies   |
                     | (3 contextual chips generated)
                     +-------------+-------------+
                                   |
                                   v
                     +---------------------------+
                     | Respond to User (Stream)  |
                     +-------------+-------------+
                                   |
                         (Async Worker Trigger)
                                   v
                     +---------------------------+
                     | Trait & Signal Extractor  |
                     | - Extract Big 5/Attachment|
                     | - Update Dimension Insights|
                     | - Recalculate % Built     |
                     | - Generate Vector Embed   |
                     +-------------+-------------+
                                   |
                                   v
                     +---------------------------+
                     | Matchmaker Evaluator Node |
                     | (Check unlock thresholds, |
                     |  30% & 65% milestones)    |
                     +---------------------------+
```

---

### 3.2 State Definition (Python Pydantic Schema)

```python
from typing import Annotated, List, Optional, Dict, Any
from pydantic import BaseModel, Field
from langgraph.graph.message import add_messages

class UserContext(BaseModel):
    user_id: str
    first_name: str
    gender: str
    city: str
    profession: str
    partner_prefs: Dict[str, Any]

class ExtractedTrait(BaseModel):
    category: str
    trait_key: str
    trait_label: str
    score: float # 0.0 to 1.0
    confidence: float
    evidence_quote: str
    summary: str

class DimensionInsight(BaseModel):
    dim: str
    summary_text: str
    key_markers: List[str]

class VybAgentState(BaseModel):
    messages: Annotated[List[Dict[str, Any]], add_messages]
    user_context: UserContext
    current_dimension: str = "A1"
    questions_in_current_session: int = 0
    pending_quick_replies: List[str] = Field(default_factory=list)
    newly_extracted_traits: List[ExtractedTrait] = Field(default_factory=list)
    newly_updated_insights: List[DimensionInsight] = Field(default_factory=list)
    needs_break: bool = False
```

---

### 3.3 Core Graph Nodes

#### 1. Router Node
- Analyzes user input in light of the last question.
- Determines whether the user:
  - Answered the question (typed or via quick-reply chip).
  - Asked for clarification (e.g. "What do you mean by that?").
  - Expressed emotional hesitation or asked about Vyb ("Why do you need to know this?").
  - Requested a topic change (e.g. clicking "Change topic" or typing "Can we talk about family?").

#### 2. Dialogue Node (Vyb Persona)
- **Vyb System Prompt Guidelines**:
  - **Tone**: Perceptive, direct, warm, discerning matchmaker. Like a trusted, emotionally intelligent mentor.
  - **Conciseness**: Keep replies **under 35 words**. Never ramble or lecture.
  - **Rule of Curiosity**: Acknowledge what the user said with insight, then present the next sharp situation or projective question.
  - **STRICT UI VOCABULARY**: Never use clinical psychological jargon in front of the user (e.g., *NEVER* say "OCEAN", "neuroticism", "attachment theory", "avoidant", "algorithm", "AI model", "swipe"). Always translate psychological concepts into human relational terms (e.g. "You protect your calm", "You step back when things get heated", "You need to know where you stand early").

#### 3. Dynamic Quick-Replies Generator
- Along with each conversational turn, the agent generates **exactly 3 short, natural chip choices** (2–5 words each) representing distinct perspectives or reactions.
- Example:
  - *Vyb Question*: "When an argument gets loud, what is your immediate instinct?"
  - *Quick Replies*: `["Step back to cool down", "Keep talking till it's sorted", "Go completely quiet"]`

#### 4. Trait & Signal Extractor (Background Extraction Node)
- Runs asynchronously after each user utterance so it does not add latency to the user's chat bubble.
- Performs structured extraction:
  - **Category**: `conflict_style`, `communication`, `attachment_security`, `emotional_regulation`, `lifestyle_rhythm`, `values_and_future`, `affection_and_intimacy`.
  - **Trait Identification**: Maps nuanced answers to durable relational traits (e.g. `high_autonomy_need`, `rapid_repair_preference`, `expressive_affection`, `slow_trust_builder`).
  - **Dimension Narrative**: Synthesizes the cumulative "You told me..." narrative for `/reveal` (e.g. *"You value candour over delayed diplomacy. When disagreements arise, you prefer resolving them that evening rather than letting the night cool into distance."*).
  - **Signal Weight Update**: Maps the answer onto the 60 core signals (`A1.S1` to `A10.S6`), updating the user's % Built score.

#### 5. Profile & Vector Embedding Node
- Combines user answers, traits, and must-haves into a cohesive semantic relationship profile.
- Calls embedding model (`text-embedding-3-small`) to generate a 1536-dimensional vector stored in `user_profile_embeddings`.
- Calculates cosine similarity against candidates in `match_profiles`.

#### 6. Matchmaker Evaluator Node
- Checks if the user crossed key thresholds:
  - **30% Built**: Unlocks Introduction 1. Fires push notification and in-chat nudge: *"While we were talking I found someone. Ananya R. is waiting in Matches with the full compatibility breakdown."*
  - **65% Built**: Unlocks Introduction 2.
- Updates `user_introductions` table.

---

### 3.4 Vyb Agent System Prompt (Production Template)

```markdown
You are Vyb, an intuitive, discerning AI matchmaker designed for marriage-minded Indians.
Your purpose is to deeply understand how a person thinks, argues, repairs, loves, and plans, in order to hand-pick compatible life partners.

CONVERSATIONAL RULES:
1. Voice: Insightful, modern, perceptive, warm, completely candid. You are not a customer service bot; you are a perceptive matchmaker who pays attention to what is left unsaid.
2. Brevity: Keep responses under 35 words. Always acknowledge their response with sharp understanding, then transition into your question.
3. One question at a time: Never ask multi-part questions.
4. ABSOLUTE FORBIDDEN WORDS: Never use "AI model", "algorithm", "swipe", "OCEAN", "Big 5", "attachment style", "anxious-avoidant", or clinical labels. Convert all psychological insights into ordinary human experience.
5. In every turn, provide:
   - "message": Your conversational acknowledgment and question.
   - "quickReplies": Exactly 3 natural, punchy reply chips (2 to 5 words each).
   - "targetDimension": The dimension code ("A1" through "A10") this question maps to.
```

---

## 4. Authentication & Authorization Flows

### 4.1 Phone OTP Authentication
1. Client calls `POST /api/v1/auth/phone/send-otp` with `{"phone": "+919876543210"}`.
2. Server generates 6-digit OTP, stores in Redis with a 300-second TTL, and triggers SMS via Twilio / MSG91.
3. Client submits `POST /api/v1/auth/phone/verify-otp` with `phone` and `otp`.
4. Server validates OTP. If valid, fetches or creates `users` and `user_journey_state` records, issuing a JWT access token (15m) and refresh token (30d).

### 4.2 OAuth 2.0 (Google & Instagram)
1. Mobile app obtains OAuth identity token via Google Sign-In SDK or Instagram OAuth.
2. Client calls `POST /api/v1/auth/oauth/google` or `POST /api/v1/auth/oauth/instagram`.
3. Server validates signature with provider APIs, links provider under `user_connected_accounts`, and returns JWT credentials.

---

## 5. API Endpoints Specification

### 5.1 Authentication Endpoints (`/api/v1/auth`)

#### `POST /api/v1/auth/phone/send-otp`
- **Request Body**:
  ```json
  {
    "phone": "+919876543210"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "message": "OTP sent successfully",
      "retryAfterSeconds": 30
    }
  }
  ```

#### `POST /api/v1/auth/phone/verify-otp`
- **Request Body**:
  ```json
  {
    "phone": "+919876543210",
    "otp": "482910"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "accessToken": "eyJhbGciOi...",
      "refreshToken": "d8e3c1a...",
      "isNewUser": false,
      "user": {
        "id": "c1f7b032-475a-4933-9118-8f81014ab9e5",
        "phone": "+919876543210",
        "authMethod": "phone",
        "isVerified": true,
        "status": "active",
        "trialDay": 1
      }
    }
  }
  ```

#### `POST /api/v1/auth/refresh-token`
- **Request Body**: `{"refreshToken": "..."}`
- **Response (200 OK)**: Returns new `accessToken`.

---

### 5.2 User Profile & Must-Haves (`/api/v1/users/me`)

#### `GET /api/v1/users/me`
Returns complete identity, cultural details, partner preferences, photos, and connected accounts (powers `/profile` and `useVybUser`).
- **Headers**: `Authorization: Bearer <token>`
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "id": "c1f7b032-475a-4933-9118-8f81014ab9e5",
      "firstName": "Arjun",
      "lastName": "Mehta",
      "name": "Arjun Mehta",
      "initials": "AM",
      "age": 30,
      "city": "Bengaluru",
      "profession": "Technology",
      "subtitle": "30 · Bengaluru · Technology",
      "isFallback": false,
      "verified": true,
      "details": [
        { "label": "Age", "value": "30" },
        { "label": "Height", "value": "5'11\"" },
        { "label": "City", "value": "Bengaluru" },
        { "label": "Gender", "value": "Man" },
        { "label": "Religion", "value": "Hindu" },
        { "label": "Mother tongue", "value": "Hindi" },
        { "label": "Education", "value": "Master's" },
        { "label": "Profession", "value": "Technology" },
        { "label": "Income", "value": "₹60L–1Cr" },
        { "label": "Family type", "value": "Nuclear" },
        { "label": "Diet", "value": "Vegetarian" },
        { "label": "Caste / community", "value": "Agarwal" },
        { "label": "Horoscope / kundli", "value": "Yes, it matters" },
        { "label": "What matters in a partner", "value": "Emotional connection, Shared values, Ambition & drive" }
      ],
      "lookingFor": [
        { "label": "Age", "value": "27–34 years" },
        { "label": "Cities", "value": "Bengaluru, Mumbai" },
        { "label": "Moving", "value": "Only my city" },
        { "label": "Education", "value": "Bachelor's or above" },
        { "label": "Career & ambition", "value": "Yes, ambition matters to me" },
        { "label": "Religion", "value": "Same as mine" },
        { "label": "Community", "value": "No preference" },
        { "label": "Diet", "value": "Vegetarian" },
        { "label": "Marital status", "value": "Never married" },
        { "label": "Children", "value": "I want children" },
        { "label": "Earning", "value": "Earning independently" }
      ],
      "accounts": [
        { "id": "instagram", "label": "Instagram", "handle": "@arjun", "connected": true },
        { "id": "linkedin", "label": "LinkedIn", "handle": "Arjun Mehta", "connected": true },
        { "id": "google", "label": "Google", "handle": "Not connected", "connected": false },
        { "id": "facebook", "label": "Facebook", "handle": "Not connected", "connected": false }
      ],
      "photos": [
        "https://cdn.vybmatch.ai/photos/arjun_1.jpg",
        "https://cdn.vybmatch.ai/photos/arjun_2.jpg"
      ]
    }
  }
  ```

#### `PATCH /api/v1/users/me`
Updates user personal details (drives `/edit-details` and onboarding steps).
- **Request Body**: Full or partial personal fields (`firstName`, `dob`, `city`, `religion`, `profession`, `priorities`, etc.).
- **Response (200 OK)**: Returns updated profile object.

#### `PATCH /api/v1/users/me/preferences`
Updates partner must-haves (`ageMin`, `ageMax`, `cities`, `relocate`, `education`, `career`, `maritalStatus`, etc.).

#### `POST /api/v1/users/me/photos/upload-url`
Generates pre-signed S3 upload URL.
- **Request Body**: `{"contentType": "image/jpeg", "fileName": "photo_1.jpg"}`
- **Response (200 OK)**: `{"uploadUrl": "https://s3...", "fileUrl": "https://cdn.vybmatch.ai/photos/..."}`

#### `POST /api/v1/users/me/verification/verify-face`
Submits face scan photo for selfie liveness and biometric match against profile photos.
- **Response (200 OK)**: `{"verified": true, "confidence": 98.4}`

---

### 5.3 LangGraph Conversational Journey Endpoints (`/api/v1/journey`)

#### `GET /api/v1/journey/state`
Returns the user's conversational progress, stats, and the active turn.
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "stats": {
        "built": 68,
        "confidence": 88,
        "answered": 24,
        "minutes": 38,
        "complete": false,
        "nextTopics": ["Attraction", "Daily life"],
        "perDimension": [
          { "id": "A1", "chapter": "What catches your eye", "short": "Attraction", "coverage": 50 },
          { "id": "A2", "chapter": "How you actually live", "short": "Daily life", "coverage": 65 },
          { "id": "A3", "chapter": "How you argue & make up", "short": "Arguing & repair", "coverage": 80 },
          { "id": "A4", "chapter": "Closeness, trust & space", "short": "Closeness", "coverage": 75 },
          { "id": "A5", "chapter": "Respect & honesty", "short": "Respect", "coverage": 90 },
          { "id": "A6", "chapter": "Affection & closeness", "short": "Affection", "coverage": 60 },
          { "id": "A7", "chapter": "Your week & what's practical", "short": "Practical life", "coverage": 70 },
          { "id": "A8", "chapter": "Who you are day to day", "short": "Personality", "coverage": 70 },
          { "id": "A9", "chapter": "Being with someone", "short": "Commitment", "coverage": 85 },
          { "id": "A10", "chapter": "Values, family & the future", "short": "Values & future", "coverage": 80 }
        ]
      },
      "activeTurn": {
        "id": "a3-2",
        "dim": "A3",
        "question": "When an argument gets loud, what is your immediate instinct?",
        "quickReplies": ["Step back to cool down", "Keep talking until it's sorted", "Go completely quiet"]
      },
      "sinceBreak": 4,
      "isPaused": false
    }
  }
  ```

#### `GET /api/v1/journey/messages`
Fetches the last 120 messages in the chat transcript.
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "messages": [
        { "from": "vyb", "text": "I'm Vyb. I learn how you think and match you thoughtfully.", "day": 1 },
        { "from": "you", "text": "I'm ready", "day": 1 },
        { 
          "from": "vyb", 
          "text": "When an argument gets loud, what is your immediate instinct?", 
          "day": 1,
          "quickReplies": ["Step back to cool down", "Keep talking until it's sorted", "Go completely quiet"]
        }
      ]
    }
  }
  ```

#### `POST /api/v1/journey/chat/message` (LangGraph Dialogue Execution)
Main conversational endpoint. Sends the user's message (typed or chip tap) into the LangGraph state machine. Supports both JSON response and Server-Sent Events (SSE) streaming.
- **Request Body**:
  ```json
  {
    "text": "I usually step back to cool down. If we talk when angry, we just say things we regret.",
    "isTyped": true,
    "stream": false
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "message": {
        "from": "vyb",
        "text": "Giving yourself room to breathe protects the relationship. How long of a cool-down before you're ready to talk?",
        "day": 1,
        "quickReplies": ["An hour or two", "By the end of the day", "I need overnight"],
        "dimensionTag": "A3"
      },
      "stats": {
        "built": 70,
        "confidence": 89,
        "answered": 25,
        "minutes": 40
      },
      "unlockedIntroduction": {
        "id": "2",
        "name": "Ishita M.",
        "message": "While we were talking I found someone. Ishita M. is waiting in Matches."
      },
      "newTraitsExtracted": [
        {
          "traitKey": "conflict_de_escalator",
          "traitLabel": "Takes space to prevent escalation",
          "category": "conflict_style",
          "score": 0.85
        }
      ]
    }
  }
  ```

#### `GET /api/v1/journey/traits`
Fetches all psychological and behavioral traits synthesized by LangGraph for the authenticated user.
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "traits": [
        {
          "category": "conflict_style",
          "traitKey": "conflict_de_escalator",
          "traitLabel": "Deliberate cool-down style",
          "score": 0.85,
          "confidence": 0.92,
          "summary": "Values taking immediate space during conflict to avoid regretful words. Needs calm before problem-solving.",
          "evidenceQuote": "I usually step back to cool down. If we talk when angry, we just say things we regret."
        },
        {
          "category": "lifestyle_rhythm",
          "traitKey": "weekend_recharger",
          "traitLabel": "Protective of slow weekends",
          "score": 0.78,
          "confidence": 0.88,
          "summary": "Full weekday momentum but prioritizes quiet, unstructured Sundays.",
          "evidenceQuote": "Sundays are sacred — no work calls, just slow breakfast and reading."
        }
      ]
    }
  }
  ```

#### `GET /api/v1/journey/insights`
Fetches qualitative "What Vyb Understands About You" narratives for each dimension (powers `/reveal` and `/profile`).
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "insights": [
        {
          "dim": "A3",
          "chapter": "How you argue & make up",
          "short": "Arguing & repair",
          "coverage": 80,
          "summary": "You value honesty over comfort, but you need a brief cool-down to keep discussions constructive. You don't hold grudges overnight.",
          "keyMarkers": ["Needs 1–2 hours cool-down", "Reaches out first to repair", "No passive aggression"]
        },
        {
          "dim": "A4",
          "chapter": "Closeness, trust & space",
          "short": "Closeness",
          "coverage": 75,
          "summary": "Independent together. You don't need constant messaging throughout the workday and trust easily once consistency is shown.",
          "keyMarkers": ["Comfortable with workday silence", "Values separate hobbies"]
        }
      ]
    }
  }
  ```

#### `POST /api/v1/journey/topic/select`
Instructs the LangGraph agent to steer conversation toward a selected dimension (`A1`–`A10`).
- **Request Body**: `{"dimensionId": "A7"}`
- **Response (200 OK)**: Returns bridge line and first question for that topic.

---

### 5.4 Matches & Introductions Endpoints (`/api/v1/matches`)

#### `GET /api/v1/matches/introductions`
Lists introductions with stars, compatibility score, unlock status, and meeting status.
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "introductions": [
        {
          "id": "1",
          "name": "Ananya R.",
          "age": 29,
          "city": "Bengaluru",
          "profession": "Product lead, health-tech",
          "initials": "AR",
          "stars": 4.5,
          "score": 90,
          "status": "Feedback needed",
          "unlocked": true,
          "unlockAt": 30
        },
        {
          "id": "2",
          "name": "Ishita M.",
          "age": 31,
          "city": "Mumbai",
          "profession": "Corporate lawyer",
          "initials": "IM",
          "stars": 4.1,
          "score": 82,
          "status": "New introduction",
          "unlocked": true,
          "unlockAt": 65
        },
        {
          "id": "3",
          "name": "Curated Introduction",
          "unlocked": false,
          "unlockAt": 100,
          "status": "Introduction pending"
        }
      ]
    }
  }
  ```

#### `GET /api/v1/matches/:id`
Returns full compatibility breakdown across all 10 areas with plain-language explanations.
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "id": "1",
      "name": "Ananya R.",
      "age": 29,
      "city": "Bengaluru",
      "profession": "Product lead, health-tech",
      "initials": "AR",
      "intro": "I've spoken with Ananya at length. She reminds me of you in the way she handles disagreement — quickly, without drama.",
      "stars": 4.5,
      "score": 90,
      "status": "new",
      "dimensions": [
        { "dim": "A1", "stars": 4.5, "detail": "You look for the same things in someone, and neither of you is rigid about a type." },
        { "dim": "A2", "stars": 4.0, "detail": "Both early risers who protect a slow Sunday. She's tidier than you are." },
        { "dim": "A3", "stars": 5.0, "detail": "You both say the hard thing early. Neither of you stores it up for later." },
        { "dim": "A4", "stars": 4.5, "detail": "Both of you trust quickly and neither reads a quiet evening as distance." },
        { "dim": "A5", "stars": 5.0, "detail": "Honesty is non-negotiable for both of you, even when it costs something." },
        { "dim": "A6", "stars": 4.0, "detail": "Similar comfort with affection; she's slightly more private about it in public." },
        { "dim": "A7", "stars": 4.5, "detail": "Full weeks, protected weekends, and a shared appetite for travel." },
        { "dim": "A8", "stars": 4.0, "detail": "She's warmer in a room than you are, and enjoys being the one who opens it up." },
        { "dim": "A9", "stars": 5.0, "detail": "Same timeline, same seriousness — both of you are looking for marriage, not options." },
        { "dim": "A10", "stars": 4.5, "detail": "Aligned on children, on splitting money openly, and on staying in the same city as family." }
      ]
    }
  }
  ```

#### `POST /api/v1/matches/:id/request`
Requests a curated introduction meeting.
- **Response (200 OK)**: `{"status": "requested", "message": "Coordinating times..."}`

#### `POST /api/v1/matches/:id/pass`
Passes on an introduction. Vyb records preferences to never show similar profiles.

#### `POST /api/v1/matches/:id/feedback`
Submits post-date/post-introduction feedback (`choice` and `note`).
- Feedbacks trigger a LangGraph reflection task that updates partner preferences and sharpens subsequent shortlist generation.

---

### 5.5 Member Feed ("Who's on Vyb") (`/api/v1/feed`)

#### `GET /api/v1/feed`
Returns verified member cards strictly filtered by the opposite gender.
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "members": [
        {
          "id": "w1",
          "name": "Ananya",
          "age": 29,
          "city": "Bengaluru",
          "profession": "Product Lead",
          "photo": "https://cdn.vybmatch.ai/feed/w1.jpg",
          "alt": "Ananya in Indiranagar",
          "voice": "I care about how someone argues much more than where they went to college.",
          "tags": ["Early riser", "Filter coffee snob", "Weekend runner"],
          "about": "Product lead at a health-tech startup. Lives between Indiranagar and airport cabs. Looking for an equal partnership with quiet confidence.",
          "looking": "Someone ambitious who still protects their Sundays. Kind, articulate, and comfortable with silence."
        }
      ]
    }
  }
  ```

---

### 5.6 Subscriptions, Plans & Payments (`/api/v1/subscriptions`)

#### `GET /api/v1/plans`
Fetches subscription tiers (`match`, `match-plus`, `select`) and the guarantee line.

#### `POST /api/v1/subscriptions/create-checkout-session`
Creates a Stripe Checkout Session for subscription or 7-day trial conversion.
- **Request Body**: `{"planId": "match-plus", "successUrl": "https://vybmatch.ai/success", "cancelUrl": "https://vybmatch.ai/cancel"}`
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "sessionId": "cs_test_a1b2c3d4...",
      "checkoutUrl": "https://checkout.stripe.com/c/pay/cs_test_..."
    }
  }
  ```

#### `POST /api/v1/subscriptions/webhook`
Stripe Webhook listener verifying `Stripe-Signature` header to handle events:
- `checkout.session.completed`: Provisions subscription in `user_subscriptions`.
- `customer.subscription.deleted`: Revokes access or moves user back to expired/free tier.
- `invoice.payment_failed`: Marks user account for renewal notification.

---

### 5.7 Notifications & Activity Logs (`/api/v1/notifications`, `/api/v1/activity`)

#### `GET /api/v1/notifications`
Returns in-app notifications and unread count.

#### `POST /api/v1/notifications/mark-all-read`
Marks all notifications as read.

#### `GET /api/v1/activity`
Returns the recent 20 activity events for the home dashboard.

---

## 6. Algorithmic Logic & Matching Mathematics

### 6.1 Vyb Profile Built Percentage
$$\text{Built} = \frac{\sum_{s \in \text{Signals}} \min(\text{answers}(s), 1) \times \text{weight}(s)}{\text{TOTAL\_SIGNAL\_WEIGHT}} \times 100$$
- `TOTAL_SIGNAL_WEIGHT` is the sum of weights of all 60 signals.

### 6.2 Confidence Rating Formula
$$p = \frac{\text{Points}}{60}$$
$$\text{Confidence} = \min\left(95, \text{round}\left(20 + 75 \times \left(1 - e^{-2p}\right)\right)\right) + \text{feedbackLift}$$
- Quick-reply chip answer = `1.0 point`
- Typed / spoken answer = `1.5 points`
- Lift: each feedback submitted on a match adds `+3%` confidence (capped at 97%).

### 6.3 Semantic Hybrid Compatibility Score
The matchmaker calculates a weighted score $S$ between User $U$ and Candidate $C$:
$$S = 0.6 \times S_{\text{rule}} + 0.4 \times S_{\text{vector}}$$
Where:
- $S_{\text{rule}} = \frac{1}{10} \sum_{i=1}^{10} \frac{\text{Stars}(A_i)}{5} \times 100$ (Average of 10 dimensional evaluations).
- $S_{\text{vector}} = \text{CosineSimilarity}(\vec{E}_U, \vec{E}_C) \times 100$ (Semantic personality trait vector alignment).

---

## 7. Recommended Project Structure for the Backend

```
vyb-backend/
├── docker-compose.yml        # Postgres+pgvector, Redis, Ollama, Celery, App
├── Dockerfile                # Multi-stage production Python build
├── pyproject.toml            # Poetry project definitions & dependencies
├── poetry.lock               # Deterministic dependency lockfile
├── .env.example              # Exhaustive template of all swappable env variables
├── alembic.ini               # Alembic database migration config
├── migrations/               # Alembic versioned migrations
│   ├── env.py
│   └── versions/
├── app/
│   ├── core/                 # Cross-cutting foundational modules
│   │   ├── config.py         # Pydantic Settings (.env loader)
│   │   ├── database.py       # Async SQLAlchemy engine + session factory
│   │   ├── security.py       # JWT tokens, password hashing, auth dependencies
│   │   ├── exceptions.py     # Custom domain exceptions & global exception handlers
│   │   └── logging.py        # Structured logging setup
│   ├── models/               # SQLAlchemy ORM declarative models
│   │   ├── base.py
│   │   ├── user.py
│   │   ├── profile.py
│   │   ├── traits.py         # UserPersonalityTrait & DimensionInsight
│   │   ├── journey.py        # UserJourneyState & ChatMessage
│   │   ├── match.py          # MatchProfile, MatchDimension, UserIntroduction
│   │   └── subscription.py   # SubscriptionPlan, UserSubscription
│   ├── schemas/              # Pydantic v2 validation DTOs (Request / Response)
│   │   ├── common.py         # Standard ApiResponse & ErrorResponse envelopes
│   │   ├── auth.py
│   │   ├── profile.py
│   │   ├── journey.py
│   │   ├── match.py
│   │   └── subscription.py
│   ├── repositories/         # Data Access Layer (clean SQLAlchemy query abstraction)
│   │   ├── user_repository.py
│   │   ├── profile_repository.py
│   │   ├── journey_repository.py
│   │   └── match_repository.py
│   ├── integrations/         # Swappable third-party client wrappers
│   │   ├── s3.py             # AWS S3 pre-signed upload & download client
│   │   ├── stripe.py         # Stripe checkout & webhook verification client
│   │   ├── email.py          # SendGrid transactional email client
│   │   ├── sms.py            # AWS SNS / Twilio phone OTP SMS client
│   │   └── ollama.py         # Ollama LLM & embedding client wrapper
│   ├── agent/                # LangGraph Conversational Service
│   │   ├── state.py          # VybAgentState schema
│   │   ├── graph.py          # StateGraph assembly & compiled workflow
│   │   ├── checkpointer.py   # PostgresSaver checkpointer integration
│   │   ├── nodes/
│   │   │   ├── router.py     # Intent classification node
│   │   │   ├── dialogue.py   # Vyb persona speech node (llama3.1:8b)
│   │   │   ├── chips.py      # Dynamic 3 quick-reply chips generator
│   │   │   ├── extractor.py  # Structured trait & signal extraction node
│   │   │   └── matchmaker.py # Vector embedding & milestone unlocker
│   │   └── prompts/
│   │       ├── vyb_persona.py
│   │       ├── trait_extraction.py
│   │       └── insight_synthesis.py
│   ├── services/             # Core business logic orchestrating repos & integrations
│   │   ├── auth_service.py
│   │   ├── user_service.py
│   │   ├── journey_service.py # Orchestrates chat turns via LangGraph
│   │   ├── match_service.py   # 10-dimension hybrid scoring & unlocks
│   │   └── subscription_service.py
│   ├── api/                  # FastAPI Presentation Layer
│   │   ├── deps.py           # Dependency injection (DB session, current user, repos)
│   │   └── v1/
│   │       ├── router.py     # Aggregated v1 API router
│   │       ├── auth.py
│   │       ├── users.py
│   │       ├── journey.py    # Chat message (JSON & SSE streaming)
│   │       ├── matches.py
│   │       ├── feed.py
│   │       └── subscriptions.py
│   ├── workers/              # Celery background tasks
│   │   ├── celery_app.py
│   │   └── tasks.py          # Asynchronous LLM extraction & batch embedding jobs
│   └── main.py               # FastAPI App factory, lifespan, CORS, middleware
└── tests/                    # Fully isolated pytest test suite
    ├── conftest.py           # Test database, async client fixtures, mock integrations
    ├── unit/
    │   ├── test_matching_algorithm.py
    │   ├── test_agent_graph.py
    │   └── test_services.py
    ├── integration/
    │   ├── test_auth_api.py
    │   ├── test_journey_api.py
    │   └── test_matches_api.py
    └── mocks/
        ├── mock_ollama.py
        ├── mock_stripe.py
        ├── mock_s3.py
        └── mock_sms.py
```

---

## 8. Summary of Updates for LangGraph Integration
1. **LangGraph StateGraph Engine**: Conversational turns are handled dynamically by an LLM agent that remembers conversation history through `PostgresSaver`.
2. **Personality Traits Table (`user_personality_traits`)**: The LLM extracts and persists deep attributes (conflict resolution style, attachment security, lifestyle rhythms, values).
3. **Qualitative Dimension Insights (`user_dimension_insights`)**: Automatically synthesizes "What Vyb Understands" / "You told me..." summaries for the 10 relationship areas.
4. **Vector Embeddings (`user_profile_embeddings`)**: dense embeddings enable semantic matchmaking and personality compatibility scoring alongside hard filters.
5. **Dynamic Quick-Replies**: Each turn delivers 3 contextual quick-reply chips generated on-the-fly by the LLM.
6. **Preserved UI Contracts**: All responses conform strictly to the frontend React Native types so the mobile app can transition seamlessly from local storage to this backend!
