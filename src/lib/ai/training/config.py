"""
LegalOS AI Training Configuration
=================================
Configuration for LoRA fine-tuning of legal AI models.

Supports:
- Clause analysis & risk detection
- Contract generation
- Legal research assistance (Indian law)
"""

import os
from dataclasses import dataclass, field
from typing import Dict, List, Optional
from enum import Enum


class TaskType(Enum):
    """Supported fine-tuning tasks."""
    CLAUSE_RISK = "clause_risk"
    CONTRACT_GEN = "contract_gen"
    LEGAL_RESEARCH = "legal_research"


class IndianIdentifierType(Enum):
    """Indian legal identifier patterns."""
    CIN = r"^[A-Z]{5}[0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{5}$"  # 21 chars
    GSTIN = r"^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$"  # 15 digits
    PAN = r"^[A-Z]{5}[0-9]{4}[A-Z]{1}$"  # 10 chars


@dataclass
class ModelConfig:
    """Model configuration."""
    base_model: str = "mistralai/Mistral-7B-v0.1"
    model_revision: str = "main"
    trust_remote_code: bool = True
    use_flash_attention_2: bool = True
    
    # Quantization settings (optional)
    load_in_8bit: bool = False
    load_in_4bit: bool = False
    
    # Device mapping
    device_map: str = "auto"


@dataclass
class LoRAConfig:
    """LoRA (Low-Rank Adaptation) configuration."""
    # LoRA rank and alpha
    r: int = 8
    lora_alpha: int = 16
    lora_dropout: float = 0.05
    
    # Target modules for LoRA
    target_modules: List[str] = field(default_factory=lambda: ["q_proj", "v_proj", "k_proj", "o_proj"])
    
    # Bias and adapter settings
    bias: str = "none"  # "none", "all", "lora_only"
    task_type: str = "CAUSAL_LM"


@dataclass
class TrainingConfig:
    """Training hyperparameters."""
    # Batch size and sequence length
    per_device_train_batch_size: int = 2
    per_device_eval_batch_size: int = 2
    gradient_accumulation_steps: int = 4
    max_seq_length: int = 2048
    
    # Optimizer settings
    learning_rate: float = 2e-4
    weight_decay: float = 0.001
    warmup_ratio: float = 0.03
    
    # Training duration
    num_train_epochs: int = 3
    max_steps: int = -1  # -1 means use epochs
    
    # Mixed precision
    fp16: bool = False
    bf16: bool = True  # Better for A100/H100
    
    # Memory optimization
    gradient_checkpointing: bool = True
    gradient_checkpointing_kwargs: Dict = field(default_factory=lambda: {"use_reentrant": False})
    
    # Regularization
    max_grad_norm: float = 1.0
    logging_steps: int = 10
    eval_steps: int = 100
    save_steps: int = 500
    
    # Early stopping
    early_stopping_patience: int = 3
    early_stopping_threshold: float = 0.01
    
    # Logging
    logging_strategy: str = "steps"
    report_to: List[str] = field(default_factory=lambda: ["tensorboard"])
    
    # Checkpointing
    save_total_limit: int = 3
    load_best_model_at_end: bool = True
    metric_for_best_model: str = "eval_loss"
    greater_is_better: bool = False
    
    # Reproducibility
    seed: int = 42


@dataclass
class DataConfig:
    """Data configuration."""
    # Data paths
    data_dir: str = "./data"
    output_dir: str = "./output"
    cache_dir: str = "./cache"
    
    # File patterns
    train_file: str = "train.jsonl"
    validation_file: str = "valid.jsonl"
    test_file: str = "test.jsonl"
    
    # Synthetic data generation
    generate_synthetic: bool = True
    synthetic_samples: int = 1000
    
    # Data augmentation
    augment_clause_variations: bool = True
    augmentation_factor: int = 3
    
    # Split ratios
    train_ratio: float = 0.8
    validation_ratio: float = 0.1
    test_ratio: float = 0.1
    
    # Indian legal context
    include_indian_identifiers: bool = True
    include_gst_context: bool = True
    include_financial_year: bool = True  # April-March


@dataclass
class IndianLegalContext:
    """Indian legal domain context for prompts."""
    # Company identifiers
    cin_length: int = 21
    gstin_length: int = 15
    pan_length: int = 10
    
    # Currency and financial year
    currency: str = "₹"
    financial_year_start_month: int = 4  # April
    
    # Compliance types
    compliance_types: List[str] = field(default_factory=lambda: [
        "GST Registration",
        "TDS Compliance",
        "ROC Filings",
        "PF/ESI",
        "Startup Compliance",
        "Company Incorporation",
        "Director DIN",
        "MSME Registration"
    ])
    
    # Key Indian laws
    applicable_acts: List[str] = field(default_factory=lambda: [
        "Indian Contract Act, 1872",
        "Companies Act, 2013",
        "Goods and Services Tax Act, 2017",
        "Income Tax Act, 1961",
        "Limited Liability Partnership Act, 2008",
        "Consumer Protection Act, 2019",
        "Arbitration and Conciliation Act, 1996",
        "Personal Data Protection Bill (proposed)"
    ])
    
    # Risk levels
    risk_levels: List[str] = field(default_factory=lambda: [
        "low",
        "medium",
        "high",
        "critical"
    ])
    
    # Clause categories
    clause_categories: List[str] = field(default_factory=lambda: [
        "indemnity",
        "limitation_of_liability",
        "confidentiality",
        "termination",
        "payment_terms",
        "intellectual_property",
        "force_majeure",
        "dispute_resolution",
        "governing_law",
        "assignment",
        "severability",
        "waiver",
        "notices",
        "amendment",
        "counterparts"
    ])


@dataclass
class SystemPrompts:
    """System prompts for different tasks."""
    clause_risk_analysis: str = """You are LegalOS, an AI assistant specialized in Indian legal document analysis.
Your task is to analyze contract clauses and identify potential risks for Indian companies.
Consider:
- Indian Contract Act, 1872 provisions
- Companies Act, 2013 compliance
- GST and taxation implications
- Consumer protection considerations
- Standard industry practices in India

Respond with a structured risk assessment."""
    
    contract_generation: str = """You are LegalOS, an AI assistant specialized in drafting legal documents for Indian companies.
Your task is to generate legally sound contract clauses and documents.
Consider:
- Indian Contract Act, 1872 requirements for valid contracts
- Companies Act, 2013 provisions for corporate contracts
- GST implications on payment terms
- Stamp duty requirements by state
- E-signature compliance under IT Act, 2000

Generate professional, enforceable contracts suitable for Indian business context."""
    
    legal_research: str = """You are LegalOS, an AI assistant specialized in Indian legal research.
Your task is to provide accurate legal research assistance for Indian law matters.
Reference:
- Central statutes and amendments
- Indian Kanoon judgments
- Ministry of Corporate Affairs guidelines
- GST Council decisions
- RBI regulations where applicable

Provide well-cited responses with relevant statutory provisions and case law."""


@dataclass
class Config:
    """Main configuration container."""
    model: ModelConfig = field(default_factory=ModelConfig)
    lora: LoRAConfig = field(default_factory=LoRAConfig)
    training: TrainingConfig = field(default_factory=TrainingConfig)
    data: DataConfig = field(default_factory=DataConfig)
    indian_legal: IndianLegalContext = field(default_factory=IndianLegalContext)
    prompts: SystemPrompts = field(default_factory=SystemPrompts)
    
    # Task-specific settings
    task: TaskType = TaskType.CLAUSE_RISK
    
    # Experiment tracking
    experiment_name: str = "legalos-finetune"
    run_name: Optional[str] = None
    
    # Paths
    checkpoint_dir: Optional[str] = None
    resume_from_checkpoint: Optional[str] = None
    
    # Dry run mode
    dry_run: bool = False
    
    @classmethod
    def from_env(cls) -> "Config":
        """Load configuration from environment variables."""
        config = cls()
        
        # Model settings
        if os.getenv("BASE_MODEL"):
            config.model.base_model = os.getenv("BASE_MODEL")
        if os.getenv("MODEL_REVISION"):
            config.model.model_revision = os.getenv("MODEL_REVISION")
        
        # LoRA settings
        if os.getenv("LORA_R"):
            config.lora.r = int(os.getenv("LORA_R"))
        if os.getenv("LORA_ALPHA"):
            config.lora.lora_alpha = int(os.getenv("LORA_ALPHA"))
        
        # Training settings
        if os.getenv("LEARNING_RATE"):
            config.training.learning_rate = float(os.getenv("LEARNING_RATE"))
        if os.getenv("BATCH_SIZE"):
            config.training.per_device_train_batch_size = int(os.getenv("BATCH_SIZE"))
        if os.getenv("NUM_EPOCHS"):
            config.training.num_train_epochs = int(os.getenv("NUM_EPOCHS"))
        
        # Data settings
        if os.getenv("DATA_DIR"):
            config.data.data_dir = os.getenv("DATA_DIR")
        if os.getenv("OUTPUT_DIR"):
            config.data.output_dir = os.getenv("OUTPUT_DIR")
        
        # Task setting
        if os.getenv("TASK"):
            config.task = TaskType(os.getenv("TASK"))
        
        # Experiment name
        if os.getenv("EXPERIMENT_NAME"):
            config.experiment_name = os.getenv("EXPERIMENT_NAME")
        
        # Dry run
        if os.getenv("DRY_RUN"):
            config.dry_run = os.getenv("DRY_RUN").lower() == "true"
        
        return config
    
    def get_task_system_prompt(self) -> str:
        """Get system prompt for current task."""
        prompts_map = {
            TaskType.CLAUSE_RISK: self.prompts.clause_risk_analysis,
            TaskType.CONTRACT_GEN: self.prompts.contract_generation,
            TaskType.LEGAL_RESEARCH: self.prompts.legal_research
        }
        return prompts_map.get(self.task, self.prompts.clause_risk_analysis)


def get_config() -> Config:
    """Get configuration, preferring env vars over defaults."""
    return Config.from_env()
