"""
LegalOS AI Evaluation Framework
===============================
Evaluation metrics and utilities for legal AI fine-tuned models.

Supports:
- Clause risk classification metrics
- Contract generation quality metrics
- Legal research citation accuracy
- Human evaluation interface scaffolding
"""

import json
import re
import os
import logging
from dataclasses import dataclass, field
from typing import Dict, List, Optional, Any, Tuple, Callable
from collections import defaultdict
from enum import Enum

try:
    from sklearn.metrics import precision_recall_fscore_support, classification_report
    from sklearn.metrics.pairwise import cosine_similarity
    import numpy as np
    SKLEARN_AVAILABLE = True
except ImportError:
    SKLEARN_AVAILABLE = False

from config import Config, TaskType

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


# =============================================================================
# Enums and Data Classes
# =============================================================================

class RiskLevel(Enum):
    """Risk level classifications."""
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


@dataclass
class EvaluationResult:
    """Container for evaluation results."""
    task: str
    metric: str
    value: float
    details: Optional[Dict[str, Any]] = None
    
    def to_dict(self) -> Dict[str, Any]:
        return {
            "task": self.task,
            "metric": self.metric,
            "value": self.value,
            "details": self.details
        }


@dataclass
class ClassificationMetrics:
    """Classification evaluation metrics."""
    precision: float
    recall: float
    f1_score: float
    support: int
    predictions: List[str] = field(default_factory=list)
    labels: List[str] = field(default_factory=list)


# =============================================================================
# Clause Risk Evaluation
# =============================================================================

class ClauseRiskEvaluator:
    """Evaluator for clause risk classification task."""
    
    def __init__(self, config: Config):
        self.config = config
        self.risk_levels = config.indian_legal.risk_levels
    
    def extract_predicted_risk(self, prediction: str) -> str:
        """Extract predicted risk level from model output."""
        prediction_lower = prediction.lower()
        
        # Check for explicit risk level mentions
        for level in self.risk_levels:
            if level in prediction_lower:
                return level
        
        # Check for common patterns
        if any(word in prediction_lower for word in ["critical", "severe", "extreme"]):
            return "critical"
        elif any(word in prediction_lower for word in ["high", "major", "significant"]):
            return "high"
        elif any(word in prediction_lower for word in ["medium", "moderate", "moderate"]):
            return "medium"
        elif any(word in prediction_lower for word in ["low", "minor", "minimal", "standard"]):
            return "low"
        
        return "unknown"
    
    def extract_risk_factors(self, text: str) -> List[str]:
        """Extract risk factors mentioned in the text."""
        # Common risk factor patterns
        risk_factor_patterns = [
            r"unlimited liability",
            r"broad indemnification",
            r"no carve-out",
            r"liability cap too (low|high)",
            r"excludes consequential",
            r"one-sided",
            r"short notice period",
            r"unilateral termination",
            r"broad termination triggers",
            r"high interest rate",
            r"unclear payment terms",
            r"no dispute mechanism"
        ]
        
        found_factors = []
        text_lower = text.lower()
        
        for pattern in risk_factor_patterns:
            if re.search(pattern, text_lower):
                match = re.search(pattern, text_lower)
                found_factors.append(match.group(0))
        
        return found_factors
    
    def calculate_risk_metrics(
        self, 
        predictions: List[str], 
        references: List[str]
    ) -> Dict[str, ClassificationMetrics]:
        """Calculate per-risk-level classification metrics."""
        if not SKLEARN_AVAILABLE:
            logger.warning("sklearn not available, returning simplified metrics")
            return self._simplified_metrics(predictions, references)
        
        # Convert to binary classification for each risk level
        metrics_per_level = {}
        
        for level in self.risk_levels:
            # Binary labels: 1 if contains this level, 0 otherwise
            y_pred_binary = [1 if level.value in pred.lower() else 0 for pred in predictions]
            y_true_binary = [1 if level.value in ref.lower() else 0 for ref in references]
            
            precision, recall, f1, support = precision_recall_fscore_support(
                y_true_binary, 
                y_pred_binary, 
                average='binary',
                zero_division=0
            )
            
            metrics_per_level[level.value] = ClassificationMetrics(
                precision=precision,
                recall=recall,
                f1_score=f1,
                support=sum(y_true_binary)
            )
        
        # Overall classification report
        report = classification_report(
            references, 
            predictions, 
            target_names=self.risk_levels,
            output_dict=True
        )
        
        return {
            "per_level": metrics_per_level,
            "overall": report
        }
    
    def _simplified_metrics(
        self, 
        predictions: List[str], 
        references: List[str]
    ) -> Dict[str, Any]:
        """Simplified metrics without sklearn."""
        correct = sum(1 for p, r in zip(predictions, references) 
                     if self.extract_predicted_risk(p) == r.lower())
        
        return {
            "accuracy": correct / len(predictions) if predictions else 0,
            "per_level": {},
            "overall": {}
        }
    
    def evaluate(
        self, 
        model_outputs: List[Dict[str, str]], 
        ground_truth: List[Dict[str, str]]
    ) -> Dict[str, Any]:
        """Evaluate clause risk predictions."""
        logger.info("Evaluating clause risk classification...")
        
        predictions = []
        references = []
        detailed_results = []
        
        for output, truth in zip(model_outputs, ground_truth):
            pred_risk = self.extract_predicted_risk(output.get("assistant", ""))
            true_risk = truth.get("risk_level", "low").lower()
            
            predictions.append(pred_risk)
            references.append(true_risk)
            
            detailed_results.append({
                "clause": truth.get("clause_text", "")[:100] + "...",
                "predicted_risk": pred_risk,
                "true_risk": true_risk,
                "correct": pred_risk == true_risk
            })
        
        # Calculate metrics
        metrics = self.calculate_risk_metrics(predictions, references)
        
        # Overall accuracy
        correct = sum(1 for p, r in zip(predictions, references) if p == r)
        accuracy = correct / len(predictions) if predictions else 0
        
        return {
            "task": "clause_risk",
            "accuracy": accuracy,
            "metrics": metrics,
            "detailed_results": detailed_results[:10],  # Limit for output size
            "total_samples": len(predictions)
        }


# =============================================================================
# Contract Generation Evaluation
# =============================================================================

class ContractGenerationEvaluator:
    """Evaluator for contract generation task."""
    
    def __init__(self, config: Config):
        self.config = config
        self.required_components = config.indian_legal.clause_categories
    
    def calculate_bleu_score(self, reference: str, hypothesis: str) -> float:
        """Calculate simplified BLEU score."""
        if not SKLEARN_AVAILABLE:
            return self._simple_overlap_score(reference, hypothesis)
        
        # Tokenize
        ref_tokens = reference.lower().split()
        hyp_tokens = hypothesis.lower().split()
        
        # Calculate n-gram overlap
        def ngram_precision(ref, hyp, n):
            if len(hyp) < n:
                return 0
            
            hyp_ngrams = set(tuple(hyp[i:i+n]) for i in range(len(hyp)-n+1))
            ref_ngrams = set(tuple(ref[i:i+n]) for i in range(len(ref)-n+1))
            
            if not hyp_ngrams:
                return 0
            
            overlap = len(hyp_ngrams & ref_ngrams)
            return overlap / len(hyp_ngrams)
        
        p1 = ngram_precision(ref_tokens, hyp_tokens, 1)
        p2 = ngram_precision(ref_tokens, hyp_tokens, 2)
        
        if p1 == 0 or p2 == 0:
            return 0
        
        # Simplified BLEU (without brevity penalty for now)
        bleu = (p1 + p2) / 2
        return bleu
    
    def calculate_rouge_scores(self, reference: str, hypothesis: str) -> Dict[str, float]:
        """Calculate ROUGE-like scores."""
        ref_tokens = set(reference.lower().split())
        hyp_tokens = set(hypothesis.lower().split())
        
        if not ref_tokens:
            return {"rouge-1": 0, "rouge-l": 0}
        
        # ROUGE-1: unigram overlap
        overlap = len(ref_tokens & hyp_tokens)
        rouge_1 = overlap / len(ref_tokens)
        
        # ROUGE-L: longest common subsequence (simplified as set overlap here)
        rouge_l = overlap / max(len(ref_tokens), len(hyp_tokens))
        
        return {
            "rouge-1": rouge_1,
            "rouge-l": rouge_l
        }
    
    def check_required_components(
        self, 
        generated_contract: str, 
        required: List[str]
    ) -> Dict[str, bool]:
        """Check if required components are present in generated contract."""
        contract_lower = generated_contract.lower()
        
        component_checks = {}
        for component in required:
            component_checks[component] = component.lower() in contract_lower
        
        return component_checks
    
    def check_legal_compliance(self, contract: str) -> Dict[str, Any]:
        """Check for Indian legal compliance markers."""
        checks = {
            "has_parties": bool(re.search(r"(party|parties|between|among)", contract.lower())),
            "has_date": bool(re.search(r"\d{1,2}[-/]\d{1,2}[-/]\d{2,4}", contract)),
            "has_signatures": bool(re.search(r"signature", contract.lower())),
            "has_cin": bool(re.search(r"[A-Z]{5}\d{5}[A-Z]{2}\d{4}[A-Z]{5}", contract)),
            "has_gstin": bool(re.search(r"\d{2}[A-Z]{5}\d{4}[A-Z]{1}[1-9A-Z]{1}Z\d", contract)),
            "has_currency": "₹" in contract or "INR" in contract.upper() or "rupees" in contract.lower(),
            "has_governing_law": bool(re.search(r"governed by|laws of|jurisdiction", contract.lower()))
        }
        
        return checks
    
    def evaluate(
        self,
        model_outputs: List[Dict[str, str]],
        references: List[Dict[str, str]]
    ) -> Dict[str, Any]:
        """Evaluate contract generation quality."""
        logger.info("Evaluating contract generation...")
        
        bleu_scores = []
        rouge_scores = []
        component_presence = defaultdict(list)
        compliance_checks = defaultdict(list)
        
        detailed_results = []
        
        for output, ref in zip(model_outputs, references):
            generated = output.get("assistant", "")
            reference = ref.get("contract_type", "")
            required = ref.get("components", [])
            
            # Calculate BLEU
            bleu = self.calculate_bleu_score(reference, generated)
            bleu_scores.append(bleu)
            
            # Calculate ROUGE
            rouge = self.calculate_rouge_scores(reference, generated)
            rouge_scores.append(rouge)
            
            # Check component presence
            components = self.check_required_components(generated, required[:5])
            for comp, present in components.items():
                component_presence[comp].append(present)
            
            # Check legal compliance
            compliance = self.check_legal_compliance(generated)
            for check, passed in compliance.items():
                compliance_checks[check].append(passed)
            
            detailed_results.append({
                "request": ref.get("request", "")[:100],
                "contract_type": reference,
                "bleu": bleu,
                "rouge": rouge,
                "compliance": compliance
            })
        
        # Aggregate scores
        avg_bleu = sum(bleu_scores) / len(bleu_scores) if bleu_scores else 0
        avg_rouge = {
            "rouge-1": sum(r["rouge-1"] for r in rouge_scores) / len(rouge_scores) if rouge_scores else 0,
            "rouge-l": sum(r["rouge-l"] for r in rouge_scores) / len(rouge_scores) if rouge_scores else 0
        }
        
        # Component presence rates
        component_rates = {
            comp: sum(present) / len(present) if present else 0
            for comp, present in component_presence.items()
        }
        
        # Compliance rates
        compliance_rates = {
            check: sum(passed) / len(passed) if passed else 0
            for check, passed in compliance_checks.items()
        }
        
        return {
            "task": "contract_gen",
            "bleu": avg_bleu,
            "rouge": avg_rouge,
            "component_presence": component_rates,
            "compliance_rate": compliance_rates,
            "detailed_results": detailed_results[:10],
            "total_samples": len(model_outputs)
        }


# =============================================================================
# Legal Research Evaluation
# =============================================================================

class LegalResearchEvaluator:
    """Evaluator for legal research task."""
    
    def __init__(self, config: Config):
        self.config = config
        self.applicable_acts = config.indian_legal.applicable_acts
    
    def extract_citations(self, text: str) -> List[str]:
        """Extract legal citations from text."""
        citations = []
        
        # Indian Act citations (e.g., "Section 10 of Indian Contract Act")
        act_pattern = r'(Section|ss\.|Sections)\s*\d+(?:\(\d+\))?\s*(?:of|under)\s*([A-Za-z\s,]+?(?:Act|Law|Code|Rules))'
        for match in re.finditer(act_pattern, text, re.IGNORECASE):
            citations.append(match.group(0))
        
        # Rule citations
        rule_pattern = r'Rule\s*\d+(?:\(\d+\))?\s*(?:of|under)\s*([A-Za-z\s]+?Rules)'
        for match in re.finditer(rule_pattern, text, re.IGNORECASE):
            citations.append(match.group(0))
        
        return citations
    
    def extract_relevant_acts(self, text: str) -> List[str]:
        """Extract relevant acts mentioned in the text."""
        found_acts = []
        text_lower = text.lower()
        
        for act in self.applicable_acts:
            act_lower = act.lower()
            if act_lower in text_lower:
                found_acts.append(act)
        
        return found_acts
    
    def calculate_citation_accuracy(
        self,
        predictions: List[str],
        references: List[str]
    ) -> Dict[str, float]:
        """Calculate citation accuracy metrics."""
        citation_precisions = []
        citation_recalls = []
        
        for pred, ref in zip(predictions, references):
            pred_citations = set(self.extract_citations(pred))
            ref_citations = set(self.extract_citations(ref))
            
            if not pred_citations and not ref_citations:
                citation_precisions.append(1.0)
                citation_recalls.append(1.0)
            elif not pred_citations:
                citation_precisions.append(0.0)
                citation_recalls.append(0.0)
            elif not ref_citations:
                citation_precisions.append(1.0)  # No reference citations to match
                citation_recalls.append(0.0)
            else:
                precision = len(pred_citations & ref_citations) / len(pred_citations)
                recall = len(pred_citations & ref_citations) / len(ref_citations)
                citation_precisions.append(precision)
                citation_recalls.append(recall)
        
        return {
            "citation_precision": sum(citation_precisions) / len(citation_precisions) if citation_precisions else 0,
            "citation_recall": sum(citation_recalls) / len(citation_recalls) if citation_recalls else 0
        }
    
    def evaluate_act_relevance(
        self,
        predictions: List[Dict[str, str]],
        references: List[Dict[str, str]]
    ) -> Dict[str, Any]:
        """Evaluate relevance of cited acts."""
        relevant_acts_found = []
        relevant_acts_expected = []
        
        for pred, ref in zip(predictions, references):
            pred_acts = set(self.extract_relevant_acts(pred.get("assistant", "")))
            ref_acts = set(ref.get("relevant_acts", []))
            
            relevant_acts_found.append(pred_acts)
            relevant_acts_expected.append(ref_acts)
        
        # Calculate overlap
        total_expected = sum(len(acts) for acts in relevant_acts_expected)
        total_found = sum(len(acts & expected) for acts, expected in zip(relevant_acts_found, relevant_acts_expected))
        
        act_recall = total_found / total_expected if total_expected > 0 else 0
        
        return {
            "act_recall": act_recall,
            "total_expected_acts": total_expected,
            "total_found_acts": total_found
        }
    
    def evaluate(
        self,
        model_outputs: List[Dict[str, str]],
        references: List[Dict[str, str]]
    ) -> Dict[str, Any]:
        """Evaluate legal research quality."""
        logger.info("Evaluating legal research...")
        
        predictions = [o.get("assistant", "") for o in model_outputs]
        references_text = [r.get("query", "") for r in references]
        
        # Citation accuracy
        citation_metrics = self.calculate_citation_accuracy(predictions, references_text)
        
        # Act relevance
        act_metrics = self.evaluate_act_relevance(model_outputs, references)
        
        # Response length analysis
        response_lengths = [len(p.split()) for p in predictions]
        avg_response_length = sum(response_lengths) / len(response_lengths) if response_lengths else 0
        
        return {
            "task": "legal_research",
            "citation_precision": citation_metrics["citation_precision"],
            "citation_recall": citation_metrics["citation_recall"],
            "act_relevance": act_metrics["act_recall"],
            "avg_response_length": avg_response_length,
            "total_samples": len(model_outputs)
        }


# =============================================================================
# Main Evaluation Interface
# =============================================================================

class LegalOSEvaluator:
    """Main evaluation interface for LegalOS models."""
    
    def __init__(self, config: Config):
        self.config = config
        self.evaluators = {
            TaskType.CLAUSE_RISK: ClauseRiskEvaluator(config),
            TaskType.CONTRACT_GEN: ContractGenerationEvaluator(config),
            TaskType.LEGAL_RESEARCH: LegalResearchEvaluator(config)
        }
    
    def evaluate_task(
        self,
        task_type: TaskType,
        model_outputs: List[Dict[str, str]],
        references: List[Dict[str, str]]
    ) -> Dict[str, Any]:
        """Evaluate outputs for a specific task."""
        evaluator = self.evaluators.get(task_type)
        
        if evaluator is None:
            return {"error": f"No evaluator for task: {task_type}"}
        
        return evaluator.evaluate(model_outputs, references)
    
    def compare_models(
        self,
        model_outputs: Dict[str, List[Dict[str, str]]],
        references: List[Dict[str, str]]
    ) -> Dict[str, Dict[str, Any]]:
        """Compare multiple model outputs."""
        results = {}
        
        for model_name, outputs in model_outputs.items():
            logger.info(f"Evaluating model: {model_name}")
            results[model_name] = self.evaluate_task(
                self.config.task,
                outputs,
                references
            )
        
        return results
    
    def generate_human_eval_interface(
        self,
        samples: List[Dict[str, str]],
        num_samples: int = 20
    ) -> Dict[str, Any]:
        """Generate scaffolding for human evaluation interface."""
        evaluation_template = {
            "instructions": """
            Human Evaluation Guidelines for LegalOS AI Outputs
            =================================================
            
            For each sample, evaluate the following dimensions:
            
            1. RELEVANCE (1-5): How relevant is the response to the query?
               - 5: Directly addresses all aspects of the query
               - 3: Addresses most aspects of the query
               - 1: Does not address the query
            
            2. ACCURACY (1-5): How accurate is the legal information provided?
               - 5: All legal information is correct
               - 3: Mostly accurate with minor errors
               - 1: Contains significant legal errors
            
            3. COMPLETENESS (1-5): How complete is the response?
               - 5: Covers all necessary aspects comprehensively
               - 3: Covers main aspects but lacks detail
               - 1: Missing crucial information
            
            4. CLARITY (1-5): How clear and well-structured is the response?
               - 5: Very clear and well-organized
               - 3: Somewhat clear but could be better organized
               - 1: Confusing or poorly organized
            
            5. INDIAN LEGAL CONTEXT (1-5): How well does it consider Indian legal context?
               - 5: Perfectly tailored to Indian legal requirements
               - 3: Considers some Indian context but misses others
               - 1: Does not consider Indian legal context
            """,
            "samples": []
        }
        
        for i, sample in enumerate(samples[:num_samples]):
            evaluation_sample = {
                "sample_id": i + 1,
                "query": sample.get("user", sample.get("query", "")),
                "reference_response": sample.get("assistant", sample.get("response", "")),
                "evaluation_fields": {
                    "relevance": {"type": "rating", "min": 1, "max": 5},
                    "accuracy": {"type": "rating", "min": 1, "max": 5},
                    "completeness": {"type": "rating", "min": 1, "max": 5},
                    "clarity": {"type": "rating", "min": 1, "max": 5},
                    "indian_context": {"type": "rating", "min": 1, "max": 5},
                    "comments": {"type": "text", "required": False}
                }
            }
            evaluation_template["samples"].append(evaluation_sample)
        
        return evaluation_template


# =============================================================================
# Evaluation Entry Point
# =============================================================================

def load_predictions(file_path: str) -> List[Dict[str, str]]:
    """Load model predictions from file."""
    predictions = []
    
    if file_path.endswith('.jsonl'):
        with open(file_path, 'r') as f:
            for line in f:
                predictions.append(json.loads(line.strip()))
    elif file_path.endswith('.json'):
        with open(file_path, 'r') as f:
            predictions = json.load(f)
    
    return predictions


def main():
    """Main evaluation entry point."""
    import argparse
    
    parser = argparse.ArgumentParser(description="LegalOS Evaluation")
    parser.add_argument("--task", type=str, required=True,
                       choices=["clause_risk", "contract_gen", "legal_research"],
                       help="Task to evaluate")
    parser.add_argument("--predictions", type=str, required=True,
                       help="Path to model predictions file")
    parser.add_argument("--references", type=str, required=True,
                       help="Path to reference/ground truth file")
    parser.add_argument("--output", type=str, default="eval_results.json",
                       help="Output path for results")
    parser.add_argument("--generate-human-eval", action="store_true",
                       help="Generate human evaluation interface")
    
    args = parser.parse_args()
    
    # Load data
    predictions = load_predictions(args.predictions)
    references = load_predictions(args.references)
    
    logger.info(f"Loaded {len(predictions)} predictions and {len(references)} references")
    
    # Setup config and evaluator
    config = Config()
    config.task = TaskType(args.task)
    
    evaluator = LegalOSEvaluator(config)
    
    # Evaluate
    results = evaluator.evaluate_task(config.task, predictions, references)
    
    # Generate human eval interface if requested
    if args.generate_human_eval:
        human_eval = evaluator.generate_human_eval_interface(references)
        results["human_evaluation"] = human_eval
    
    # Save results
    with open(args.output, 'w') as f:
        json.dump(results, f, indent=2)
    
    logger.info(f"Results saved to {args.output}")
    
    # Print summary
    logger.info("=" * 60)
    logger.info("EVALUATION SUMMARY")
    logger.info("=" * 60)
    for key, value in results.items():
        if key != "detailed_results" and key != "human_evaluation":
            logger.info(f"  {key}: {value}")
    
    return results


if __name__ == "__main__":
    main()
