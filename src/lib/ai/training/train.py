"""
LegalOS AI Training Script
===========================
Main training loop for LoRA fine-tuning of legal AI models.

Supports:
- Clause analysis & risk detection
- Contract generation
- Legal research assistance (Indian law)
"""

import os
import sys
import logging
from pathlib import Path
from typing import Dict, Optional, Any

# Try importing required libraries
try:
    import torch
    from transformers import AutoModelForCausalLM, AutoTokenizer, TrainingArguments, Trainer
    from peft import LoraConfig, get_peft_model, TaskType
    from datasets import DatasetDict
    IMPORTS_AVAILABLE = True
except ImportError as e:
    IMPORTS_AVAILABLE = False
    IMPORT_ERROR = str(e)

from config import Config, TaskType, get_config
from data_prep import LegalDataLoader, tokenize_for_training, prepare_training_data

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)


class EarlyStoppingCallback:
    """Custom early stopping callback for Trainer."""
    
    def __init__(self, patience: int = 3, threshold: float = 0.01):
        self.patience = patience
        self.threshold = threshold
        self.best_loss = float("inf")
        self.counter = 0
    
    def on_step_end(self, args, state, control, **kwargs):
        """Check if early stopping should be triggered."""
        if state.global_step % args.eval_steps != 0:
            return control
        
        metrics = kwargs.get("metrics", {})
        eval_loss = metrics.get("eval_loss", float("inf"))
        
        if eval_loss < self.best_loss - self.threshold:
            self.best_loss = eval_loss
            self.counter = 0
        else:
            self.counter += 1
        
        if self.counter >= self.patience:
            logger.info(f"Early stopping triggered after {self.counter} evaluations without improvement.")
            control.should_training_stop = True
        
        return control


class LegalOSFineTuner:
    """Main fine-tuning class for LegalOS models."""
    
    def __init__(self, config: Config):
        self.config = config
        self.model = None
        self.tokenizer = None
        self.trainer = None
        self.dataset = None
    
    def setup_output_directory(self) -> str:
        """Setup and return output directory path."""
        output_dir = os.path.join(
            self.config.data.output_dir,
            self.config.task.value,
            self.config.experiment_name
        )
        os.makedirs(output_dir, exist_ok=True)
        return output_dir
    
    def setup_model(self) -> None:
        """Load and prepare the base model with LoRA."""
        logger.info(f"Loading base model: {self.config.model.base_model}")
        
        if not IMPORTS_AVAILABLE:
            raise RuntimeError(f"Required libraries not available: {IMPORT_ERROR}")
        
        # Load tokenizer
        self.tokenizer = AutoTokenizer.from_pretrained(
            self.config.model.base_model,
            revision=self.config.model.model_revision,
            trust_remote_code=self.config.model.trust_remote_code
        )
        
        # Set padding token
        if self.tokenizer.pad_token is None:
            self.tokenizer.pad_token = self.tokenizer.eos_token
        
        # Load model with appropriate precision
        load_kwargs = {
            "pretrained_model_name_or_path": self.config.model.base_model,
            "revision": self.config.model.model_revision,
            "trust_remote_code": self.config.model.trust_remote_code,
            "device_map": self.config.model.device_map,
        }
        
        if self.config.model.load_in_8bit:
            load_kwargs["load_in_8bit"] = True
        elif self.config.model.load_in_4bit:
            load_kwargs["load_in_4bit"] = True
        else:
            # Set torch dtype for mixed precision
            load_kwargs["torch_dtype"] = (
                torch.bfloat16 if self.config.training.bf16 else torch.float16
            )
        
        self.model = AutoModelForCausalLM.from_pretrained(**load_kwargs)
        
        # Setup LoRA
        lora_config = LoraConfig(
            r=self.config.lora.r,
            lora_alpha=self.config.lora.lora_alpha,
            lora_dropout=self.config.lora.lora_dropout,
            target_modules=self.config.lora.target_modules,
            bias=self.config.lora.bias,
            task_type=TaskType.CAUSAL_LM
        )
        
        logger.info(f"Applying LoRA config: r={self.config.lora.r}, alpha={self.config.lora.lora_alpha}")
        self.model = get_peft_model(self.model, lora_config)
        self.model.print_trainable_parameters()
    
    def prepare_dataset(self) -> None:
        """Prepare the training dataset."""
        logger.info("Preparing training dataset...")
        
        if IMPORTS_AVAILABLE and isinstance(self.dataset, DatasetDict):
            # Already prepared
            return
        
        # Use data preparation module
        self.dataset = prepare_training_data(self.config)
        
        # Tokenize dataset
        def tokenize_fn(example):
            return tokenize_for_training(
                example,
                self.tokenizer,
                self.config.training.max_seq_length
            )
        
        if IMPORTS_AVAILABLE and isinstance(self.dataset, DatasetDict):
            self.dataset = self.dataset.map(
                tokenize_fn,
                remove_columns=self.dataset["train"].column_names,
                desc="Tokenizing dataset"
            )
    
    def setup_trainer(self) -> None:
        """Setup the HuggingFace Trainer."""
        output_dir = self.setup_output_directory()
        
        # Build training arguments
        training_args = TrainingArguments(
            output_dir=output_dir,
            per_device_train_batch_size=self.config.training.per_device_train_batch_size,
            per_device_eval_batch_size=self.config.training.per_device_eval_batch_size,
            gradient_accumulation_steps=self.config.training.gradient_accumulation_steps,
            learning_rate=self.config.training.learning_rate,
            weight_decay=self.config.training.weight_decay,
            warmup_ratio=self.config.training.warmup_ratio,
            num_train_epochs=self.config.training.num_train_epochs,
            max_steps=self.config.training.max_steps,
            fp16=self.config.training.fp16,
            bf16=self.config.training.bf16,
            gradient_checkpointing=self.config.training.gradient_checkpointing,
            gradient_checkpointing_kwargs=self.config.training.gradient_checkpointing_kwargs,
            max_grad_norm=self.config.training.max_grad_norm,
            logging_steps=self.config.training.logging_steps,
            logging_strategy=self.config.training.logging_strategy,
            eval_steps=self.config.training.eval_steps,
            save_steps=self.config.training.save_steps,
            save_total_limit=self.config.training.save_total_limit,
            load_best_model_at_end=self.config.training.load_best_model_at_end,
            metric_for_best_model=self.config.training.metric_for_best_model,
            greater_is_better=self.config.training.greater_is_better,
            report_to=self.config.training.report_to,
            seed=self.config.training.seed,
            remove_unused_columns=False,
            label_names=["labels"],
            optim="paged_adamw_8bit" if (self.config.model.load_in_8bit or self.config.model.load_in_4bit) else "adamw_torch"
        )
        
        # Create early stopping callback
        early_stopping = EarlyStoppingCallback(
            patience=self.config.training.early_stopping_patience,
            threshold=self.config.training.early_stopping_threshold
        )
        
        # Initialize trainer
        self.trainer = Trainer(
            model=self.model,
            args=training_args,
            train_dataset=self.dataset["train"] if IMPORTS_AVAILABLE else None,
            eval_dataset=self.dataset["validation"] if IMPORTS_AVAILABLE else None,
            tokenizer=self.tokenizer,
            callbacks=[early_stopping],
            data_collator=self._data_collator
        )
    
    def _data_collator(self, features):
        """Custom data collator."""
        import torch
        
        batch = {}
        if isinstance(features[0], dict):
            # HuggingFace dataset format
            batch["input_ids"] = torch.tensor([f["input_ids"] for f in features])
            batch["attention_mask"] = torch.tensor([f["attention_mask"] for f in features])
            batch["labels"] = torch.tensor([f["labels"] for f in features])
        else:
            # Simple list format
            batch = {"input_ids": features}
        
        return batch
    
    def train(self, resume_from_checkpoint: Optional[str] = None) -> Dict[str, Any]:
        """Execute the training loop."""
        logger.info("=" * 60)
        logger.info(f"LegalOS Fine-tuning - Task: {self.config.task.value}")
        logger.info("=" * 60)
        
        if not IMPORTS_AVAILABLE:
            logger.error("Required libraries not installed. Please install:")
            logger.error("  pip install torch transformers peft datasets accelerate")
            return {"status": "error", "message": "Missing dependencies"}
        
        if self.config.dry_run:
            logger.info("DRY RUN MODE - No actual training will occur")
            return self._dry_run()
        
        # Check for GPU
        if not torch.cuda.is_available():
            logger.warning("No GPU detected. Training will be very slow on CPU.")
        
        try:
            # Setup model
            self.setup_model()
            
            # Prepare dataset
            self.prepare_dataset()
            
            # Setup trainer
            self.setup_trainer()
            
            # Resume from checkpoint if specified
            checkpoint_path = resume_from_checkpoint or self.config.resume_from_checkpoint
            
            # Train
            logger.info("Starting training...")
            train_result = self.trainer.train(resume_from_checkpoint=checkpoint_path)
            
            # Save final model
            logger.info("Saving final model...")
            final_checkpoint = os.path.join(self.config.data.output_dir, "final")
            self.trainer.save_model(final_checkpoint)
            self.tokenizer.save_pretrained(final_checkpoint)
            
            # Return training metrics
            metrics = {
                "status": "success",
                "task": self.config.task.value,
                "train_loss": train_result.training_loss if train_result else None,
                "output_dir": final_checkpoint
            }
            
            logger.info("Training completed successfully!")
            return metrics
            
        except Exception as e:
            logger.error(f"Training failed: {e}")
            import traceback
            traceback.print_exc()
            return {"status": "error", "message": str(e)}
    
    def _dry_run(self) -> Dict[str, Any]:
        """Execute dry run to verify configuration."""
        logger.info("--- DRY RUN MODE ---")
        logger.info(f"Configuration:")
        logger.info(f"  Task: {self.config.task.value}")
        logger.info(f"  Base Model: {self.config.model.base_model}")
        logger.info(f"  LoRA r: {self.config.lora.r}, alpha: {self.config.lora.lora_alpha}")
        logger.info(f"  Target Modules: {self.config.lora.target_modules}")
        logger.info(f"  Learning Rate: {self.config.training.learning_rate}")
        logger.info(f"  Batch Size: {self.config.training.per_device_train_batch_size}")
        logger.info(f"  Epochs: {self.config.training.num_train_epochs}")
        logger.info(f"  Max Seq Length: {self.config.training.max_seq_length}")
        logger.info(f"  Output Dir: {self.config.data.output_dir}")
        logger.info(f"  Experiment Name: {self.config.experiment_name}")
        
        if self.config.model.load_in_8bit:
            logger.info("  Quantization: 8-bit")
        elif self.config.model.load_in_4bit:
            logger.info("  Quantization: 4-bit")
        elif self.config.training.bf16:
            logger.info("  Precision: BF16")
        elif self.config.training.fp16:
            logger.info("  Precision: FP16")
        
        return {
            "status": "dry_run_success",
            "config_summary": {
                "task": self.config.task.value,
                "model": self.config.model.base_model,
                "lora_r": self.config.lora.r,
                "learning_rate": self.config.training.learning_rate
            }
        }
    
    def evaluate(self) -> Dict[str, Any]:
        """Run evaluation on test set."""
        if self.trainer is None:
            return {"status": "error", "message": "Trainer not initialized. Run train() first."}
        
        logger.info("Running evaluation...")
        
        try:
            eval_result = self.trainer.evaluate(
                eval_dataset=self.dataset["test"] if IMPORTS_AVAILABLE else None
            )
            
            return {
                "status": "success",
                "metrics": eval_result
            }
        except Exception as e:
            logger.error(f"Evaluation failed: {e}")
            return {"status": "error", "message": str(e)}


def main():
    """Main entry point for training script."""
    import argparse
    
    parser = argparse.ArgumentParser(description="LegalOS AI Fine-tuning")
    
    # Task selection
    parser.add_argument(
        "--task",
        type=str,
        choices=["clause_risk", "contract_gen", "legal_research"],
        help="Fine-tuning task"
    )
    
    # Model settings
    parser.add_argument("--base-model", type=str, help="Base model name")
    parser.add_argument("--lora-r", type=int, help="LoRA rank")
    parser.add_argument("--lora-alpha", type=int, help="LoRA alpha")
    
    # Training settings
    parser.add_argument("--learning-rate", type=float, help="Learning rate")
    parser.add_argument("--batch-size", type=int, help="Batch size")
    parser.add_argument("--epochs", type=int, help="Number of epochs")
    
    # Data settings
    parser.add_argument("--data-dir", type=str, help="Data directory")
    parser.add_argument("--output-dir", type=str, help="Output directory")
    
    # Experiment settings
    parser.add_argument("--experiment-name", type=str, help="Experiment name")
    parser.add_argument("--run-name", type=str, help="Run name")
    
    # Control options
    parser.add_argument("--dry-run", action="store_true", help="Dry run mode")
    parser.add_argument("--resume", type=str, help="Resume from checkpoint")
    
    # Parse arguments
    args = parser.parse_args()
    
    # Load configuration from env/args
    config = get_config()
    
    # Override with command line args
    if args.task:
        config.task = TaskType(args.task)
    if args.base_model:
        config.model.base_model = args.base_model
    if args.lora_r:
        config.lora.r = args.lora_r
    if args.lora_alpha:
        config.lora.lora_alpha = args.lora_alpha
    if args.learning_rate:
        config.training.learning_rate = args.learning_rate
    if args.batch_size:
        config.training.per_device_train_batch_size = args.batch_size
    if args.epochs:
        config.training.num_train_epochs = args.epochs
    if args.data_dir:
        config.data.data_dir = args.data_dir
    if args.output_dir:
        config.data.output_dir = args.output_dir
    if args.experiment_name:
        config.experiment_name = args.experiment_name
    if args.run_name:
        config.run_name = args.run_name
    if args.dry_run:
        config.dry_run = True
    
    # Create fine-tuner
    fine_tuner = LegalOSFineTuner(config)
    
    # Train
    result = fine_tuner.train(resume_from_checkpoint=args.resume)
    
    # Evaluate if training succeeded
    if result.get("status") == "success":
        logger.info("Training successful. Running evaluation...")
        eval_result = fine_tuner.evaluate()
        result["evaluation"] = eval_result
    
    # Print summary
    logger.info("=" * 60)
    logger.info("TRAINING SUMMARY")
    logger.info("=" * 60)
    for key, value in result.items():
        logger.info(f"  {key}: {value}")
    
    return result


if __name__ == "__main__":
    main()
