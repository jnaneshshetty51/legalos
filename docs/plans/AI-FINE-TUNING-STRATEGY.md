# LegalOS AI Fine-Tuning Strategy

## Executive Summary

This document outlines a comprehensive strategy for fine-tuning AI models to enhance LegalOS's legal domain capabilities for Indian companies. The strategy addresses three core use cases: Clause Analysis & Risk Detection, Contract Generation, and Legal Research on Indian corporate law.

**Current State:** LegalOS uses MiniMax API with prompt engineering for AI capabilities.

**Goal:** Build domain-specific AI models that excel at Indian legal tasks while maintaining flexibility and cost efficiency.

---

## 1. Use Case Analysis

### 1.1 Clause Analysis & Risk Detection

**Current Implementation:**
- Rule-based pattern matching in [`review-engine.ts`](legalos/src/lib/review-engine.ts)
- Risk scoring via keyword detection (lines 80-97)
- Missing clause detection patterns (lines 99-119)
- Indian law references identification (lines 420-457)

**Fine-Tuning Goal:** Identify risky/unfavorable clauses with high accuracy, considering:
- Indian legal context (enforceability of non-compete, penalty clauses)
- Industry-specific risks
- Counterparty position (employer vs employee, vendor vs client)

**Key Indian Legal Considerations:**
- Non-compete clauses generally unenforceable under Indian law unless reasonable
- Penalty clauses under Section 74 of Indian Contract Act 1872 - only actual damages recoverable
- Gratuity, PF, ESI statutory obligations must be captured
- Force majeure post-COVID interpretation

### 1.2 Contract Generation

**Current Implementation:**
- Template-based generation in [`contract-generator.ts`](legalos/src/lib/contract-generator.ts)
- Clause assembly from library in [`clause-library-core.ts`](legalos/src/lib/clause-library-core.ts)
- Variable substitution system
- GST/TDS implications detection (lines 568-583)

**Fine-Tuning Goal:** Auto-fill clauses based on context, company profile, and counterparty:
- Suggest appropriate clauses based on contract type and value
- Adapt tone/style to Indian business context
- Ensure statutory compliance (PF, ESI, gratuity for employment)
- Auto-populate Indian identifiers (CIN format, GSTIN validation)

### 1.3 Legal Research

**Current Implementation:**
- Mock legal database in [`legal-research.ts`](legalos/src/lib/legal-research.ts)
- Topic-based knowledge structure with 10 categories
- GST, Companies Act, Income Tax, Labour Laws, etc.

**Fine-Tuning Goal:** Answer questions about Indian corporate law with:
- Accurate citations to specific sections
- Practical implications for businesses
- Current compliance requirements
- GST, TDS, ROC filing guidance

---

## 2. Base Model Selection

### 2.1 Recommended Model Architecture

```
mermaid
graph TD
    A[LegalOS AI] --> B{Mode Selection}
    B --> C[Fine-tuned Model<br/>For Specific Tasks]
    B --> D[RAG System<br/>For Legal Research]
    B --> E[Prompt Engineering<br/>For General Queries]
    
    C --> C1[Clause Analysis]
    C --> C2[Contract Generation]
    C --> C3[Risk Scoring]
    
    D --> D1[Indian Law Database]
    D --> D2[Case Law Vector DB]
    D --> D3[MCA/GST Circulars]
    
    E --> E1[Simple Q&A]
    E --> E2[Formatting]
```

### 2.2 Open-Source Model Options

| Model | Parameters | Strengths | Limitations | Recommended For |
|-------|------------|-----------|-------------|-----------------|
| **Mistral 7B** | 7B | Excellent performance, fast inference, Apache 2.0 | May need quantization for deployment | Contract generation, clause analysis |
| **Mistral Nemo** | 12B | Better context window (128K), multilingual | Higher memory requirements | Long contract review |
| **Llama 3.1 8B** | 8B | Strong reasoning, community support | Requires fine-tuning for legal | Risk detection, research |
| **Llama 3.1 70B** | 70B | Best performance on complex tasks | Expensive to serve | Complex legal research |
| **Phi-3 Medium** | 14B | Microsoft optimized, efficient | Smaller community | Deployment flexibility |
| **Gemma 2 9B** | 9B | Google's model, good at structure | Less legal training data | Clause comparison |

### 2.3 Recommended Configuration

**Primary Model: Mistral 7B (Fine-tuned)**
- 7.3B parameters, excellent legal text understanding
- 8K context window (expandable to 32K)
- Can run on single A100 40GB or 2x A10G
- Fine-tuning cost: ~$200-400 per iteration

**Secondary Model: Llama 3.1 8B (Fine-tuned)**
- Good for risk classification tasks
- Lower memory footprint
- Ensemble with Mistral for confidence scoring

---

## 3. Training Data Requirements

### 3.1 Data Sources

```
mermaid
graph LR
    A[Training Data Sources] --> B[Public Indian Legal Data]
    A --> C[LegalOS Internal Data]
    A --> D[Licensed Legal Databases]
    
    B --> B1[Indian Kanoon]
    B --> B2[Supreme Court ECI]
    B --> B3[MCA Circulars]
    B --> B4[GST Council Decisions]
    
    C --> C1[User Contracts<br/>Anonymized]
    C --> C2[Clause Library<br/>1,700+ clauses]
    C --> C3[User Feedback<br/>Human reviews]
    
    D --> D1[Commercial Legal DBs]
    D --> D2[Law Firm Partnerships]
```

### 3.2 Data Categories for Fine-Tuning

| Task | Data Type | Volume | Sources |
|------|-----------|--------|---------|
| **Clause Analysis** | Labeled clauses with risk scores | 50,000-100,000 | Contract library + synthetic |
| **Contract Generation** | Template + variable pairs | 10,000-20,000 | Existing templates |
| **Legal Research** | Q&A pairs on Indian law | 5,000-10,000 | Legal database + SME review |
| **Risk Detection** | High/low risk clause pairs | 20,000-50,000 | Review engine + human labels |

### 3.3 Indian Legal Domain Data Requirements

**Critical Data Elements:**
1. **GST Context**
   - GSTIN format: 15 characters (29ABCDE1234F1Z5)
   - HSN/SAC codes for service classification
   - Input tax credit rules under Section 16/17 CGST Act

2. **Company Identifiers**
   - CIN: 21-character MCA format (U72900KA2022PTC161204)
   - PAN: 10-character alphanumeric
   - GSTIN with state codes

3. **Financial Year Context**
   - April-March FY format
   - Due dates for GST returns (GSTR-1: 10th, GSTR-3B: 20th)
   - TDS deposit dates

4. **Compliance Checkpoints**
   - PF: 12% employer + 12% employee (up to ₹1,800/month)
   - ESI: 3.25% employer + 0.75% employee
   - Gratuity: 15 days salary per year of service

---

## 4. Fine-Tuning Approach

### 4.1 Fine-Tuning vs RAG vs Prompt Engineering

```
mermaid
quadrantChart
    title Task Complexity vs Data Requirements
    x-axis Low Task Complexity --> High Task Complexity
    y-axis Low Data Requirements --> High Data Requirements
    quadrant-1 "Fine-tune"
    quadrant-2 "Fine-tune + RAG"
    quadrant-3 "RAG + Prompt Engineering"
    quadrant-4 "Prompt Engineering"
    
    "Clause Risk Scoring": [0.2, 0.3]
    "Clause Generation": [0.4, 0.6]
    "Legal Research": [0.7, 0.8]
    "Contract Drafting": [0.5, 0.5]
    "Template Selection": [0.3, 0.4]
```

### 4.2 Recommended Architecture by Task

| Task | Approach | Justification |
|------|----------|---------------|
| **Clause Risk Scoring** | Fine-tune | Consistent classification, fast inference |
| **Contract Clause Generation** | Fine-tune + RAG | Domain knowledge + creativity |
| **Legal Research** | RAG + Fine-tune | Needs up-to-date laws, citations |
| **Plain English Explanation** | Fine-tune | Consistent tone, legal accuracy |
| **Clause Comparison** | Fine-tune | Pattern recognition |
| **Compliance Checklist** | RAG | Dynamic, rule-based |

### 4.3 Fine-Tuning Technique

**Recommended: LoRA (Low-Rank Adaptation)**

**Benefits:**
- 60-70% less compute than full fine-tuning
- Maintains base model capabilities
- Fast iteration cycles
- Can combine multiple task adapters

**Configuration:**
```python
lora_config = {
    "r": 16,                    # Rank (higher = more capacity, more params)
    "lora_alpha": 32,           # Scaling factor
    "lora_dropout": 0.05,       # Regularization
    "target_modules": [         # Layers to adapt
        "q_proj", "k_proj", 
        "v_proj", "o_proj",
        "gate_proj", "up_proj"
    ],
    "bias": "none",
    "task_type": "CAUSAL_LM"
}
```

**Training Parameters:**
- Learning rate: 2e-4 to 3e-4
- Batch size: 4-8 (depending on GPU memory)
- Epochs: 3-5 (early stopping)
- Warmup steps: 100
- Gradient accumulation: 4

---

## 5. Training Pipeline Architecture

```
mermaid
flowchart TD
    A[Raw Data Sources] --> B[Data Processing Pipeline]
    B --> C[LegalOS Data Lake]
    
    C --> D1[Clause Dataset]
    C --> D2[Contract Dataset]
    C --> D3[Research Dataset]
    
    D1 --> E1[Clause Analysis Fine-tune]
    D2 --> E2[Contract Generation Fine-tune]
    D3 --> E3[Legal Research Fine-tune]
    
    E1 --> F[Model Registry]
    E2 --> F
    E3 --> F
    
    F --> G1[API Gateway]
    F --> G2[Inference Engine]
    
    G1 --> H1[Clause Analysis API]
    G1 --> H2[Contract Gen API]
    G1 --> H3[Legal Research API]
    
    H1 --> I[LegalOS Application]
    H2 --> I
    H3 --> I
    
    I --> J[User Feedback]
    J --> K[Continuous Learning]
    K --> B
```

---

## 6. RAG Architecture for Legal Research

### 6.1 Vector Database Schema

**Collections:**

| Collection | Content | Chunk Size | Embedding Model |
|------------|---------|------------|-----------------|
| `indian_laws` | GST Act, Companies Act, etc. | 512 tokens | sentence-transformers |
| `circulars` | MCA, CBDT, GST Council | 256 tokens | sentence-transformers |
| `case_law` | Indian Kanoon summaries | 1024 tokens | sentence-transformers |
| `clauses` | LegalOS clause library | 128 tokens | custom-legal-embedder |

### 6.2 Hybrid Search Strategy

```
Query Processing:
1. Parse user query
2. Extract legal entities (CIN, GSTIN, Section numbers)
3. Generate dense embeddings
4. Generate sparse BM25 keywords
5. Fuse results with Reciprocal Rank Fusion
6. Re-rank with cross-encoder
7. Retrieve full document chunks
8. Generate response with citations
```

---

## 7. Infrastructure Requirements

### 7.1 Development/Testing Environment

| Component | Specification | Cost/Month |
|-----------|--------------|------------|
| GPU Server | 1x A100 40GB or 2x A10G 24GB | $400-800 |
| Storage | 500GB NVMe | Included |
| Vector DB | Qdrant Cloud (3GB RAM) | $25 |
| Monitoring | Weights & Biases | $0 (free tier) |

### 7.2 Production Environment

| Component | Specification | Cost/Month |
|-----------|--------------|------------|
| GPU Inference | Modal.com or SageMaker endpoints | $300-600 (pay-per-use) |
| Vector DB | Qdrant Cloud (16GB RAM) | $100 |
| Model Storage | S3/GCS | $20 |
| API Gateway | AWS API Gateway | $50 |
| Monitoring | Datadog | $50 |

### 7.3 Scaling Considerations

- **Horizontal Scaling:** Deploy multiple model replicas behind load balancer
- **Batch Processing:** Use batch inference for non-real-time tasks (bulk contract analysis)
- **Caching:** Cache frequent queries and similar contracts
- **Fallback:** Graceful degradation to MiniMax API for complex queries

---

## 8. Cost Estimation

### 8.1 One-Time Costs

| Item | Low Estimate | High Estimate |
|------|--------------|---------------|
| Data Collection & Curation | $5,000 | $15,000 |
| Initial Fine-tuning (3 models) | $2,000 | $5,000 |
| Evaluation & Testing | $3,000 | $8,000 |
| Legal Review of Outputs | $5,000 | $20,000 |
| **Total One-Time** | **$15,000** | **$48,000** |

### 8.2 Ongoing Costs

| Item | Monthly Estimate |
|------|------------------|
| GPU Inference (production) | $500-1,500 |
| Vector DB (production) | $100-200 |
| Model Updates (quarterly) | $2,000-4,000/quarter |
| Data Labeling (continuous) | $500-1,000/month |
| **Total Ongoing** | **$1,500-3,500/month** |

### 8.3 Comparison: Fine-tuned vs API-only

| Approach | Cost/1M Tokens | Latency | Quality |
|----------|----------------|---------|---------|
| MiniMax API (current) | ~$0.50 | ~2s | Good |
| Fine-tuned 7B (self-hosted) | ~$0.10 | ~1s | Better |
| Fine-tuned + RAG | ~$0.15 | ~3s | Best |

---

## 9. Implementation Timeline Phases

### 9.1 Phase 1: Foundation (Weeks 1-6)

**Goals:** Establish data pipeline, initial model selection

| Week | Task | Deliverable |
|------|------|-------------|
| 1-2 | Data audit and collection | Data inventory report |
| 3 | Data preprocessing pipeline | Cleaned dataset |
| 4 | Embedding model selection | Benchmark results |
| 5 | LoRA fine-tuning setup | Training infrastructure |
| 6 | Initial fine-tune on clause data | First checkpoint |

**Success Criteria:**
- 10,000+ labeled clauses
- Baseline model trained
- Initial quality metrics established

### 9.2 Phase 2: Core Model Development (Weeks 7-14)

**Goals:** Build and evaluate models for all three use cases

| Week | Task | Deliverable |
|------|------|-------------|
| 7-8 | Clause analysis fine-tuning | Risk scoring model |
| 9-10 | Contract generation fine-tuning | Draft generation model |
| 11-12 | Legal research RAG setup | Vector DB + retrieval |
| 13 | Model evaluation | Benchmark report |
| 14 | Iteration and improvement | Improved checkpoints |

**Success Criteria:**
- Clause risk accuracy >85%
- Contract drafts rated "usable" by SME >80%
- Legal research citations >90% accurate

### 9.3 Phase 3: Integration & Testing (Weeks 15-20)

**Goals:** Integrate with LegalOS, user testing

| Week | Task | Deliverable |
|------|------|-------------|
| 15-16 | API development | Internal APIs |
| 17-18 | LegalOS integration | Feature flags |
| 19 | Beta testing (internal) | Feedback report |
| 20 | Bug fixes, optimization | Production-ready |

**Success Criteria:**
- API latency <2s for 95th percentile
- Zero critical bugs
- SME approval for production

### 9.4 Phase 4: Production & Iteration (Weeks 21+)

**Goals:** Production deployment, continuous improvement

| Month | Task |
|-------|------|
| Month 5 | Staged rollout (10% → 50% → 100%) |
| Month 6 | User feedback collection |
| Month 7 | Model v2 based on feedback |
| Month 8+ | Quarterly fine-tuning cycles |

---

## 10. Alternative Approaches Analysis

### 10.1 Pure Prompt Engineering

**Pros:**
- No training costs
- Easy to iterate
- Works with current API

**Cons:**
- Inconsistent quality
- Legal accuracy varies
- Cannot learn from user interactions

**Recommendation:** Maintain as fallback, not primary approach

### 10.2 Full Fine-tuning vs LoRA

| Aspect | Full Fine-tune | LoRA |
|--------|----------------|------|
| Parameters | All 7B | ~0.1% (8M) |
| Training Time | 8-12 hours | 1-2 hours |
| GPU Memory | 40GB+ | 12GB |
| Catastrophic Forgetting | High risk | Low risk |
| Task Switching | Requires new model | Multiple adapters |

**Recommendation:** LoRA for all tasks

### 10.3 Self-hosted vs Cloud-hosted

| Aspect | Self-hosted | Cloud (Modal/SageMaker) |
|--------|-------------|------------------------|
| Control | Full | Limited |
| Cost Predictability | High (fixed server) | Variable (pay-per-use) |
| Scaling | Manual | Auto-scaling |
| Maintenance | Team required | Managed |
| Latency | Lower (same region) | Variable |

**Recommendation:** Start with cloud (Modal.com), migrate to self-hosted if volume justifies

### 10.4 Single Model vs Ensemble

**Single Model:**
- Simpler deployment
- Lower inference cost
- May struggle with diverse tasks

**Ensemble:**
- Better accuracy via voting
- Task-specific specialization
- Higher complexity

**Recommendation:** Use task-specific LoRA adapters with single base model

---

## 11. Indian Legal Domain Considerations

### 11.1 Critical Legal Context for Fine-tuning

**Contract Law:**
- Indian Contract Act, 1872 governs all contracts
- Section 10: Valid agreements include free consent, lawful consideration
- Section 73-74: Compensation for breach (no penalty, actual damages only)
- Section 124-126: Contract of indemnity and guarantee

**Employment Law:**
- Shops and Establishments Act (state-specific)
- Industrial Employment (Standing Orders) Act, 1946
- Payment of Gratuity Act, 1972 (15 days salary per year)
- EPF Act, 1952 (12% of wages up to ₹15,000)
- ESI Act, 1948 (for employees earning <₹21,000)

**GST Compliance:**
- Input Tax Credit rules under Section 16/17 CGST Act
- E-invoicing for turnover >₹5 Crores
- GSTR-1 (outward supply) due 10th of next month
- GSTR-3B (summary return) due 20th of next month

**Company Law:**
- Companies Act, 2013: Board composition, RPT, shareholder rights
- CIN format: U72900KA2022PTC161204 (U+Class+State+Year+Corp+Country+Incorporation)
- Director KYC: DIR-3 KYC annually
- Annual Filing: AOC-4 (accounts), MGT-7 (compliance)

### 11.2 Training Data Formatting

**Clause Example (JSONL):**
```json
{
  "instruction": "Analyze this contract clause for risks under Indian law",
  "input": "The Employee shall not engage in any competing business for 24 months after termination within India without compensation.",
  "output": "RISK LEVEL: HIGH\n\nISSUE: Non-compete clause without compensation may be unenforceable under Indian law. Courts generally find non-compete clauses unreasonable without adequate consideration.\n\nRELEVANT LAW: Indian Contract Act, 1872 Section 27 - agreements in restraint of trade are void\n\nRECOMMENDATION: Remove or modify to: (a) reasonable geographic scope, (b) time-limited period (6-12 months), (c) provide compensation during restriction period, (d) narrowly tailored to specific industry"
}
```

---

## 12. Evaluation Framework

### 12.1 Metrics by Task

| Task | Primary Metric | Secondary Metric | Target |
|------|----------------|------------------|--------|
| Clause Risk Scoring | F1 Score | Accuracy | >0.85 |
| Contract Generation | SME Rating (1-5) | Task Completion Rate | >4.0 |
| Legal Research | Citation Accuracy | Relevance Score | >90% |
| Plain English | SME Rating | Readability Score | >4.5 |
| Missing Clause Detection | Recall | Precision | >0.80 |

### 12.2 Evaluation Dataset Split

```
Training: 70%
Validation: 15%
Test (Held-out): 15%

Note: Test set must include:
- Contracts from different industries
- Varied contract values
- Edge cases and unusual clauses
- Multiple Indian states' context
```

---

## 13. Risk Mitigation

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| Legal accuracy errors | Medium | High | Human review loop, confidence scores, disclaimer |
| Training data bias | Medium | Medium | Diverse data sources, fairness evaluation |
| Model hallucination | Low | High | RAG grounding, citations required |
| Cost overrun | Medium | Medium | Phase gates, clear success criteria |
| Latency issues | Low | Medium | Caching, horizontal scaling |

---

## 14. Recommendations Summary

### 14.1 Immediate Actions (Next 4 weeks)

1. **Data Audit:** Inventory existing LegalOS data suitable for training
2. **Baseline Model:** Deploy Mistral 7B with current prompts, measure latency/quality
3. **Data Pipeline:** Build automated data cleaning and formatting pipeline
4. **Vector DB Setup:** Initialize Qdrant with legal research corpus

### 14.2 Short-term (Months 2-3)

1. **Clause Analysis Model:** Fine-tune LoRA adapter for risk scoring
2. **RAG Integration:** Complete legal research retrieval system
3. **Evaluation Framework:** Build comprehensive benchmark suite
4. **Beta Testing:** Internal testing of fine-tuned models

### 14.3 Medium-term (Months 4-6)

1. **Contract Generation Model:** Fine-tune for draft creation
2. **Full Integration:** Replace/enhance MiniMax API calls
3. **Production Rollout:** Staged deployment
4. **Continuous Learning:** Feedback collection system

### 14.4 Success Metrics

| Metric | Month 3 | Month 6 | Month 12 |
|--------|---------|---------|----------|
| Clause Risk Accuracy | 80% | 85% | 90% |
| Contract Draft Quality | 3.5/5 | 4.0/5 | 4.5/5 |
| Legal Research Citations | 85% | 90% | 95% |
| Inference Cost Reduction | 20% | 40% | 60% |
| User Satisfaction | 3.5/5 | 4.0/5 | 4.5/5 |

---

## 15. Architecture Diagram - Full System

```
mermaid
flowchart TB
    subgraph Client["Client Layer"]
        UI[LegalOS React App]
        Mobile[Mobile App - Future]
    end
    
    subgraph API["API Gateway"]
        Auth[JWT Auth]
        Rate[Rate Limiter]
        Routes[Route Manager]
    end
    
    subgraph AI_Inference["AI Inference Layer"]
        Gateway[Model Gateway]
        MiniMax[MiniMax API<br/>Fallback]
        
        subgraph Models["Fine-tuned Models"]
            ClauseRisk[Clause Risk Model<br/>Mistral 7B + LoRA]
            ContractGen[Contract Gen Model<br/>Mistral 7B + LoRA]
            Research[Research Model<br/>Llama 3.1 + LoRA]
        end
    end
    
    subgraph RAG["RAG Layer"]
        VectorDB[Qdrant Vector DB]
        Embed[Embedding Service]
        Retrieve[Retrieval Service]
        ReRank[Re-ranker]
    end
    
    subgraph Data["Data Layer"]
        ContractDB[(Contracts DB)]
        ClauseLib[(Clause Library)]
        LegalDB[(Legal Knowledge)]
        FeedbackDB[(User Feedback)]
    end
    
    subgraph LegalSources["External Legal Sources"]
        IndianKanoon[Indian Kanoon API]
        MCA_Circulars[MCA Circulars]
        GST_Council[GST Council]
        Casetext[Case Law APIs]
    end
    
    UI --> Auth --> Rate --> Routes
    
    Routes --> ClauseRisk
    Routes --> ContractGen
    Routes --> Research
    
    ClauseRisk --> MiniMax
    ContractGen --> MiniMax
    Research --> MiniMax
    
    Models --> VectorDB
    VectorDB --> LegalSources
    VectorDB --> LegalDB
    
    Routes --> Retrieve
    Retrieve --> Embed
    Retrieve --> ReRank
    ReRank --> VectorDB
    
    UI <--> ContractDB
    UI <--> ClauseLib
    
    FeedbackDB --> Models
    Models --> FeedbackDB
```

---

*Document Version: 1.0*
*Last Updated: 2026-07-01*
*Prepared for: LegalOS Product & Engineering Team*
