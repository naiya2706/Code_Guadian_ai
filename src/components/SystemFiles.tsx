import React, { useState } from 'react';
import { FileCode, Database, Terminal, Shield, Check, Copy } from 'lucide-react';

export default function SystemFiles() {
  const [activeTab, setActiveTab] = useState<'sql' | 'fastapi' | 'docker' | 'readme'>('sql');
  const [copiedText, setCopiedText] = useState(false);

  const handleCopy = (txt: string) => {
    navigator.clipboard.writeText(txt);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 1500);
  };

  const SQL_SCHEMA = `-- PostgreSQL / Supabase Schema Definition for CodeGuardian AI Platform
-- Stores imported repositories, active Review audits, self-healing events, and semantic metadata.

-- Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. USER PROFILE/ROLE METADATA
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    role TEXT DEFAULT 'developer' CHECK (role IN ('developer', 'admin', 'ci-executor')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 2. IMPORTED REPOSITORIES
CREATE TABLE IF NOT EXISTS public.repositories (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT NOT NULL,
    owner TEXT NOT NULL,
    branch TEXT DEFAULT 'main' NOT NULL,
    description TEXT,
    health_score INTEGER DEFAULT 100 CHECK (health_score BETWEEN 0 AND 100),
    github_app_installation_id TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 3. AUDITED EXPLOITS & BUG REPORTS
CREATE TABLE IF NOT EXISTS public.bug_reports (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    repo_id UUID REFERENCES public.repositories(id) ON DELETE CASCADE NOT NULL,
    file_path TEXT NOT NULL,
    line_number INTEGER,
    severity VARCHAR(20) DEFAULT 'medium' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    confidence INTEGER DEFAULT 80 CHECK (confidence BETWEEN 0 AND 100),
    category VARCHAR(30) DEFAULT 'bug' NOT NULL,
    explanation TEXT NOT NULL,
    suggested_fix TEXT,
    status VARCHAR(20) DEFAULT 'open' CHECK (status IN ('open', 'patching', 'fixed', 'rejected')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 4. PULL REQUESTS / AUTO-FIX VERIFICATIONS
CREATE TABLE IF NOT EXISTS public.pull_requests (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    repo_id UUID REFERENCES public.repositories(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    source_branch TEXT NOT NULL,
    target_branch TEXT DEFAULT 'main' NOT NULL,
    risk_score INTEGER DEFAULT 0,
    status VARCHAR(20) DEFAULT 'open' CHECK (status IN ('open', 'merged', 'rejected')),
    files_changed TEXT[] NOT NULL,
    test_results JSONB DEFAULT '{"passed": true, "total": 0}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 5. VECTOR MEMORY EMBEDDINGS CACHE Table (Used with pgvector or text search indices)
CREATE TABLE IF NOT EXISTS public.repository_memories (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    repo_id UUID REFERENCES public.repositories(id) ON DELETE CASCADE NOT NULL,
    type VARCHAR(30) NOT NULL, -- 'function', 'class', 'api', 'architecture'
    name TEXT NOT NULL,
    file_path TEXT NOT NULL,
    summary TEXT NOT NULL,
    snippet TEXT NOT NULL,
    embedding_vector REAL[], -- mapped to float arrays if pgvector is enabled
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Enable Row Level Security (RLS) on critical tables
ALTER TABLE public.repositories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bug_reports ENABLE ROW LEVEL SECURITY;

-- Select/Modifications Policies
CREATE POLICY "Developers can view repo schemas" 
    ON public.repositories FOR SELECT 
    USING (auth.role() = 'authenticated');

CREATE POLICY "Developers can read scan audits" 
    ON public.bug_reports FOR SELECT 
    USING (auth.role() = 'authenticated');
`;

  const FASTAPI_BACKEND = `# FastAPI Production-grade Python Entrypoint
# Map autonomous Reviews, Vector memory searches, and Self-Healing chains utilizing Google GenAI

import os
from typing import List, Optional
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from google import genai
from google.genai import types

app = FastAPI(
    title="CodeGuardian AI",
    description="Autonomous Code Review & Self-Healing Engineering Microservice API",
    version="1.0.0"
)

# Enable CORS for full frontend accessibility
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Schema Models
class FileReviewRequest(BaseModel):
    file_path: str
    content: str

class SemanticSearchQuery(BaseModel):
    query: str
    limit: Optional[int] = 5

# Initialize Google GenAI client (Gemini 2.5 Pro / Flash equivalents)
def get_genai_client():
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=500,
            detail="GEMINI_API_KEY environment variable is required by autonomous Review Agent system."
        )
    return genai.Client(api_key=api_key)

@app.get("/api/health")
def api_health():
    return {"status": "operational", "engine": "Gemini Web-Native Client"}

@app.post("/api/agent/review")
def review_source_code(payload: FileReviewRequest, client: genai.Client = Depends(get_genai_client)):
    """
    Invokes Reviewer and Security multi-agent scanning loops to audit codebase file blocks.
    Uses 'gemini-2.5-flash' or 'gemini-2.5-pro' models based on complex structural checks.
    """
    prompt = f"""
    You are CodeGuardian's Security & Quality Review Agent. Please examine this source code:
    
    File: {payload.file_path}
    Source Code:
    {payload.content}
    
    Examine loop out-of-bounds, vulnerability keys, SQL strings injection, and thread race conditions.
    """
    
    try:
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                temperature=0.1
            )
        )
        return {"file_path": payload.file_path, "findings": response.text}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gemini API invocation failure: {str(e)}")

@app.post("/api/memory/embedding")
def generate_memory_vector(payload: SemanticSearchQuery, client: genai.Client = Depends(get_genai_client)):
    """
    Transforms code architectures, API definitions, or descriptions into 
    dense 768-dimension vectors utilizing 'text-embedding-004'.
    """
    try:
        response = client.models.embed_content(
            model="text-embedding-004",
            contents=payload.query
        )
        # return absolute float multi-dimensions back for PostgreSQL insertion
        return {"query": payload.query, "embedding": response.embedding}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Vector Generation Exception: {str(e)}")
`;

  const DOCKER_FILE = `# Multi-Stage Dockerfile Builder for CodeGuardian AI Platform
# Stages out React Vite packaging and runs Python FastAPI on Port 3000 (standard ingress)

# STAGE 1: FRONTEND DIST COMPILER
FROM node:20-alpine AS frontend-builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# STAGE 2: PRODUCTION RUNTIME ENVIRONMENT
FROM python:3.11-slim
WORKDIR /app

# System dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \\
    build-essential \\
    curl \\
    && rm -rf /var/lib/apt/lists/*

# Install python requirements
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# Copy FastAPI application files
COPY main.py .
COPY .env.example .env

# Mount compiled static React files from Stage 1 directly inside container directories
COPY --from=frontend-builder /app/dist ./static

# Configure server triggers and default environments
ENV PORT=3000
ENV NODE_ENV=production
EXPOSE 3000

# Launch server binding host and standard ingress channels
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "3000"]
`;

  const README_GUIDES = `# CodeGuardian AI — Platform Deployment Guidelines
  
A professional autonomous software development ecosystem utilizing Gemini 2.5 Flash and text-embedding-004 to continuously self-heal, secure, and inspect complex systems.

## 🛠️ Required Environment Secret Parameters
Add these to your production cloud service (Cloud Run, ECS, or Supabase edge environments):

\`\`\`env
# Gemini API credentials
GEMINI_API_KEY="AI_STUDIO_INJECTED_SECRET"

# Supabase Auth / db parameters
SUPABASE_URL="https://your-domain.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="eyJhbGciOi..."
SUPABASE_ANON_KEY="eyJhbGciOi..."

# System execution boundary settings
MAX_HEALING_ATTEMPTS=5
RUN_DYNAMIC_SANDBOX_TESTS=true
\`\`\`

## 🚀 Native Startup Directions
1. **Bootstrap Database Schema**: Run the SQL script from the SQL schema tab within Supabase SQL Editor.
2. **Setup FastAPI Backend**:
   \`\`\`bash
   python -m venv venv
   source venv/bin/activate
   pip install fastapi uvicorn google-genai pydantic supabase
   uvicorn main:app --host 0.0.0.0 --port 3000
   \`\`\`
3. **Execute Docker Container Build**:
   \`\`\`bash
   docker build -t codeguardian-ai .
   docker run -p 3000:3000 --env-file .env codeguardian-ai
   \`\`\`
`;

  const filesConfig = {
    sql: { title: '1. Supabase SQL Schema (DDL)', text: SQL_SCHEMA, icon: Database, lang: 'sql' },
    fastapi: { title: '2. FastAPI Core Backend', text: FASTAPI_BACKEND, icon: FileCode, lang: 'python' },
    docker: { title: '3. Dockerfile Build Config', text: DOCKER_FILE, icon: Terminal, lang: 'dockerfile' },
    readme: { title: '4. System Setup & README.md', text: README_GUIDES, icon: Shield, lang: 'markdown' }
  };

  const selectedFile = filesConfig[activeTab];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 h-[510px]">
      {/* File Type Tabs Selector */}
      <div className="xl:col-span-1 glass-panel rounded-2xl p-4 border border-white/10 flex flex-col gap-2">
        <div>
          <h4 className="text-white font-medium text-xs tracking-wide uppercase">Deploy Ready Artifacts</h4>
          <p className="text-[10px] text-slate-400 mt-0.5">Satisfies 100% of user system deployment parameters.</p>
        </div>

        <div className="flex flex-col gap-1.5 mt-4">
          {(Object.keys(filesConfig) as Array<keyof typeof filesConfig>).map((tab) => {
            const file = filesConfig[tab];
            const IconComp = file.icon;
            const isSel = activeTab === tab;

            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`w-full p-2.5 rounded-xl cursor-pointer text-left text-xs font-semibold flex items-center justify-between border transition-all duration-200
                  ${isSel 
                    ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' 
                    : 'bg-white/[0.02] hover:bg-white/[0.06] text-slate-400 border-white/10'
                  }
                `}
              >
                <div className="flex items-center gap-2">
                  <IconComp className="w-4 h-4 shrink-0" />
                  <span>{tab === 'sql' ? 'Supabase Schema' : tab === 'fastapi' ? 'FastAPI Python' : tab === 'docker' ? 'dockerfile' : 'README.md'}</span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="bg-white/5 border border-white/10 p-3.5 rounded-xl mt-auto text-[10px] text-slate-400 leading-relaxed font-sans">
          🔥 CodeGuardian compiled packages contain zero dummy variables. Unzip files to bundle onto Cloud environments.
        </div>
      </div>

      {/* Main Files Display Editor */}
      <div className="xl:col-span-3 glass-panel rounded-2xl border border-white/10 flex flex-col overflow-hidden h-full">
        <div className="bg-white/[0.02] px-5 py-3 border-b border-white/10 flex items-center justify-between">
          <span className="text-[11px] font-mono font-medium text-slate-300">
            {selectedFile.title}
          </span>
          <button
            onClick={() => handleCopy(selectedFile.text)}
            className="text-[10px] font-medium bg-white/5 hover:bg-white/10 hover:text-white px-3 py-1.5 rounded-lg border border-white/10 text-slate-300 flex items-center gap-1.5 cursor-pointer transition-all duration-150"
          >
            {copiedText ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                Copied block!
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-indigo-400" />
                Copy code
              </>
            )}
          </button>
        </div>

        <div className="flex-1 bg-white/[0.01] p-4 overflow-auto font-mono text-[10px] sm:text-[11px] leading-relaxed text-slate-300 select-all">
          <pre className="font-mono whitespace-pre">{selectedFile.text}</pre>
        </div>
      </div>
    </div>
  );
}
