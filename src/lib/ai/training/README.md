# LegalOS AI Training Pipeline

LoRA fine-tuning training pipeline for LegalOS legal AI assistant, specialized for Indian legal domain.

## Overview

This training pipeline supports fine-tuning models for:

1. **Clause Analysis & Risk Detection** - Identify and classify risks in contract clauses
2. **Contract Generation** - Generate legally sound contract documents for Indian companies
3. **Legal Research Assistance** - Provide accurate legal research with Indian law citations

## Indian Legal Domain Features

- **Company Identifiers**: CIN (21-char), GSTIN (15-digit), PAN (10-char) generation and validation
- **Currency**: ₹ (INR) handling
- **Financial Year**: April-March context (Indian FY)
- **Compliance Types**: GST, TDS, ROC filings, PF/ESI, startup compliance
- **Key Laws**: Indian Contract Act, Companies Act, GST Act, IT Act references

## Directory Structure

```
legalos/src/lib/ai/training/
├── config.py      # Configuration with hyperparameters and settings
├── data_prep.py    # Data preparation and augmentation module
├── train.py       # Main training entry point
├── eval.py        # Evaluation framework
└── README.md      # This file
```

## Installation

### Prerequisites

```bash
# Python 3.9+
python --version

# Create virtual environment (recommended)
python -m venv legalos-training
source legalos-training/bin/activate  # Linux/Mac
# or
legalos-training\Scripts\activate  # Windows
```

### Install Dependencies

```bash
# Core ML libraries
pip install torch>=2.0.0
pip install transformers>=4.35.0
pip install peft>=0.6.0
pip install datasets>=2.14.0
pip install accelerate>=0.25.0

# Evaluation libraries
pip install scikit-learn>=1.3.0
pip install numpy>=1.24.0

# Optional: Experiment tracking
pip install wandb  # Weights & Biases
pip install tensorboard

# Optional: Distributed training (Modal.com)
pip install modal
```

### Verify Installation

```bash
python -c "import torch; print(f'PyTorch: {torch.__version__}')"
python -c "import transformers; print(f'Transformers: {transformers.__version__}')"
python -c "import peft; print(f'PEFT: {peft.__version__}')"
```

## Configuration

### Using config.py

All configuration is managed through the `Config` class in `config.py`. You can customize:

- **Model settings**: Base model, LoRA parameters
- **Training hyperparameters**: Learning rate, batch size, epochs
- **Data settings**: Paths, split ratios, augmentation
- **Indian legal context**: Identifiers, acts, compliance types

### Environment Variables

```bash
# Model settings
export BASE_MODEL="mistralai/Mistral-7B-v0.1"
export MODEL_REVISION="main"

# LoRA settings
export LORA_R=8
export LORA_ALPHA=16

# Training settings
export LEARNING_RATE=2e-4
export BATCH_SIZE=2
export NUM_EPOCHS=3

# Data settings
export DATA_DIR="./data"
export OUTPUT_DIR="./output"

# Task selection
export TASK="clause_risk"  # clause_risk | contract_gen | legal_research

# Experiment tracking
export EXPERIMENT_NAME="legalos-finetune"

# Dry run mode
export DRY_RUN="false"
```

## Usage

### 1. Data Preparation

#### Generate Synthetic Training Data

```bash
cd legalos/src/lib/ai/training

python -c "
from config import Config
from data_prep import prepare_training_data

config = Config()
config.data.generate_synthetic = True
config.data.augment_clause_variations = True
config.task = config.task.CLAUSE_RISK

dataset = prepare_training_data(config)
print(f'Dataset prepared: {list(dataset.keys())}')
"
```

#### Load Custom Data

```python
from data_prep import LegalDataLoader
from config import Config

config = Config()
loader = LegalDataLoader(config)

# Load from JSON
data = loader.load_json_file('path/to/your/data.json')

# Load from CSV
data = loader.load_csv_file('path/to/your/data.csv')

# Generate synthetic data
synthetic_data = loader.generate_synthetic_data(config.task)
```

#### Data Format

The training data uses instruction-tuning format with system/user/assistant turns:

```json
{
  "system": "You are LegalOS, an AI assistant specialized in Indian legal document analysis...",
  "user": "Analyze the following contract clause and identify its risk level...",
  "assistant": "Risk Assessment:\n- Risk Level: HIGH\n...",
  "conversation": "<s>[INST] <<SYS>>\n...\n[/INST]\n..."
}
```

### 2. Training

#### Basic Training

```bash
python train.py --task clause_risk
```

#### With Custom Settings

```bash
python train.py \
  --task contract_gen \
  --base-model mistralai/Mistral-7B-v0.1 \
  --lora-r 8 \
  --lora-alpha 16 \
  --learning-rate 2e-4 \
  --batch-size 2 \
  --epochs 3 \
  --output-dir ./output
```

#### Dry Run Mode

```bash
python train.py --dry-run --task clause_risk
```

This validates your configuration without running actual training.

#### Resume from Checkpoint

```bash
python train.py --task clause_risk --resume ./output/clause_risk/legalos-finetune/checkpoint-500
```

### 3. Evaluation

#### Evaluate Model Outputs

```bash
python eval.py \
  --task clause_risk \
  --predictions ./predictions.jsonl \
  --references ./references.jsonl \
  --output ./eval_results.json
```

#### Generate Human Evaluation Interface

```bash
python eval.py \
  --task clause_risk \
  --predictions ./predictions.jsonl \
  --references ./references.jsonl \
  --generate-human-eval \
  --output ./eval_results.json
```

### 4. Complete Workflow

```python
from config import Config, TaskType
from data_prep import prepare_training_data
from train import LegalOSFineTuner
from eval import LegalOSEvaluator

# 1. Configure
config = Config()
config.task = TaskType.CLAUSE_RISK
config.training.num_train_epochs = 3
config.training.learning_rate = 2e-4

# 2. Prepare data
dataset = prepare_training_data(config)

# 3. Train
fine_tuner = LegalOSFineTuner(config)
result = fine_tuner.train()

# 4. Evaluate
if result.get("status") == "success":
    eval_result = fine_tuner.evaluate()
    print(eval_result)
```

## LoRA Configuration

Default LoRA settings optimized for legal text:

```python
LoRAConfig:
  r: 8                    # Rank - balance between efficiency and capacity
  lora_alpha: 16          # Scaling factor
  lora_dropout: 0.05      # Dropout for regularization
  target_modules:         # Attention layers to adapt
    - q_proj             # Query projection
    - v_proj             # Value projection
    - k_proj             # Key projection
    - o_proj             # Output projection
  bias: "none"           # Don't train biases
```

### When to Adjust LoRA R

- **R=4-8**: Fast training, lower memory, good for smaller datasets
- **R=16-32**: Better capacity, more parameters, longer training
- **R=64+**: Higher capacity but diminishing returns

## Training Hyperparameters

### For Clause Risk (Classification)

```python
TrainingConfig:
  per_device_train_batch_size: 2    # Adjust based on GPU memory
  gradient_accumulation_steps: 4    # Effective batch = 8
  learning_rate: 2e-4               # Higher LR for classification
  num_train_epochs: 3
  max_seq_length: 2048
  warmup_ratio: 0.03
```

### For Contract Generation (Generation)

```python
TrainingConfig:
  per_device_train_batch_size: 1    # Lower for generation tasks
  gradient_accumulation_steps: 8    # Larger effective batch
  learning_rate: 1e-4               # Lower LR for generation
  num_train_epochs: 5
  max_seq_length: 3072             # Longer for contracts
  warmup_ratio: 0.05
```

## Evaluation Metrics

### Clause Risk Classification

- **Accuracy**: Overall correct predictions
- **Precision/Recall/F1**: Per risk level (low/medium/high/critical)
- **Confusion Matrix**: Detailed error analysis

### Contract Generation

- **BLEU Score**: N-gram overlap with reference
- **ROUGE Scores**: ROUGE-1, ROUGE-L
- **Component Presence**: % of required clauses included
- **Legal Compliance**: Indian law markers (CIN, GSTIN, governing law)

### Legal Research

- **Citation Precision**: Correctness of legal citations
- **Citation Recall**: Coverage of relevant statutes
- **Act Relevance**: Proper Indian law references

## Indian Legal Context

### Supported Identifiers

```python
# CIN - Corporate Identification Number (21 characters)
# Format: LxxxxxGCCxxxxxCCC
U12345DL2023NR2

# GSTIN - Goods and Services Tax Identification Number (15 digits)
# Format: 27AABCU9603R1ZM
27ABCTY1234B1ZA

# PAN - Permanent Account Number (10 characters)
# Format: AAAAA0000A
ABCDE1234F
```

### Key Indian Laws Referenced

- Indian Contract Act, 1872
- Companies Act, 2013
- Goods and Services Tax Act, 2017
- Income Tax Act, 1961
- Limited Liability Partnership Act, 2008
- Consumer Protection Act, 2019
- Arbitration and Conciliation Act, 1996
- IT Act, 2000 (e-signatures, digital contracts)

### Compliance Areas

- GST Registration & Filing
- TDS Deduction & Reporting
- ROC Filings (Annual, Event-based)
- PF/ESI Compliance
- Startup India Compliance
- MSME Registration

## Hardware Requirements

### Minimum (for testing)

- 8GB RAM
- 12GB GPU memory (with 4-bit quantization)

### Recommended

- 32GB RAM
- 24GB GPU memory (A10G, RTX 3090, A100)
- NVMe SSD for data

### For Production

- 64GB+ RAM
- 40GB+ GPU memory (A100 40GB)
- Multi-GPU setup for faster training

## Troubleshooting

### Out of Memory Errors

```bash
# Reduce batch size
export BATCH_SIZE=1

# Enable 4-bit quantization
export QUANTIZATION=4bit

# Use gradient checkpointing (already enabled by default)
```

### Slow Training

```bash
# Use Flash Attention 2
export USE_FLASH_ATTENTION=true

# Increase batch size if memory allows
export BATCH_SIZE=4

# Use mixed precision (BF16)
export PRECISION=bf16
```

### Checkpoint Issues

```bash
# If training crashes, resume from last checkpoint
python train.py --task clause_risk --resume ./output/checkpoint-500
```

## Advanced: Modal.com Distributed Training

For large-scale training on Modal.com:

```python
import modal

@app.function(gpu="A100", timeout=3600*12)
def train_on_modal():
    from config import Config
    from train import LegalOSFineTuner
    
    config = Config()
    fine_tuner = LegalOSFineTuner(config)
    return fine_tuner.train()
```

## License

Internal use for LegalOS legal management SaaS.

## Support

For issues or questions:
- Check the troubleshooting section above
- Review config.py for all available options
- Check evaluation metrics in eval.py for training feedback
