"""
LegalOS AI Training Data Preparation
====================================
Module for loading, parsing, augmenting, and formatting legal data
for LoRA fine-tuning in the Indian legal domain.

Supports:
- Clause analysis & risk detection
- Contract generation
- Legal research assistance (Indian law)
"""

import json
import random
import re
import os
from dataclasses import dataclass, asdict
from typing import Dict, List, Optional, Tuple, Any
from pathlib import Path
from datetime import datetime
import logging

try:
    from datasets import Dataset, DatasetDict, load_dataset
    IMPORTS_AVAILABLE = True
except ImportError:
    IMPORTS_AVAILABLE = False

from config import Config, TaskType, IndianLegalContext

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


# =============================================================================
# Indian Legal Data Generators
# =============================================================================

class IndianLegalDataGenerator:
    """Generate synthetic Indian legal data for training."""
    
    def __init__(self, context: IndianLegalContext):
        self.context = context
        self.rng = random.Random()
    
    def generate_cin(self) -> str:
        """Generate a valid-looking CIN (Corporate Identification Number)."""
        # Format: LxxxxxGCCxxxxxCCC
        # L = Category, x = numbers, G = ROC code, C = company code
        categories = ["U", "L", "T", "F", "P"]  # Public, Private, OPC, Section 8, Partnership
        category = self.rng.choice(categories)
        numbers = self.rng.randint(10000, 99999)
        roc_codes = ["AP", "DL", "MH", "KA", "TN", "GJ", "WB", "UP", "MP", "RJ"]
        roc = self.rng.choice(roc_codes)
        company_num = self.rng.randint(10000, 99999)
        company_type = self.rng.choice(["NRL", "NR2", "LLC", "PTC"])
        return f"{category}{numbers}{roc}{company_num}{company_type}"
    
    def generate_gstin(self) -> str:
        """Generate a valid-looking GSTIN (Goods and Services Tax Identification Number)."""
        # Format: 27AABCU9603R1ZM
        # 2 digits = state code, 10 chars = PAN, 1 char = entity number, 
        # 1 char = Z, 1 char = check digit
        state_codes = ["27", "19", "29", "24", "22", "33", "19", "17", "16", "35"]
        state = self.rng.choice(state_codes)
        # Generate pseudo-PAN
        letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
        pan = f"{self.rng.choice(letters)}{self.rng.choice(letters)}{self.rng.choice(letters)}{self.rng.choice(letters)}{self.rng.choice(letters)}"
        pan += f"{self.rng.randint(0,9)}{self.rng.randint(0,9)}{self.rng.randint(0,9)}{self.rng.randint(0,9)}{self.rng.choice(letters)}"
        entity = str(self.rng.randint(1, 9))
        z = "Z"
        check = self.rng.choice(letters + "0123456789")
        return f"{state}{pan}{entity}{z}{check}"
    
    def generate_pan(self) -> str:
        """Generate a valid-looking PAN (Permanent Account Number)."""
        letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
        first_five = "".join([self.rng.choice(letters) for _ in range(5)])
        four_digits = f"{self.rng.randint(0,9)}{self.rng.randint(0,9)}{self.rng.randint(0,9)}{self.rng.randint(0,9)}"
        last_letter = self.rng.choice(letters)
        return f"{first_five}{four_digits}{last_letter}"
    
    def generate_clause_examples(self) -> List[Dict[str, Any]]:
        """Generate synthetic clause examples with risk annotations."""
        
        clause_templates = [
            {
                "clause_type": "indemnity",
                "templates": [
                    "The {party} shall indemnify and hold harmless {other_party} from any claims, damages, or losses arising from {cause}.",
                    "{party} agrees to indemnify {other_party} against all liabilities, costs, and expenses arising out of {event}.",
                    "In case of breach by {party}, the {party} shall indemnify {other_party} for all resulting losses including {items}."
                ],
                "risk_level": "high",
                "risk_factors": ["unlimited liability", "broad indemnification scope", "no carve-outs for negligence"]
            },
            {
                "clause_type": "limitation_of_liability",
                "templates": [
                    "The total liability of {party} under this Agreement shall not exceed {amount}.",
                    "In no event shall either party be liable for indirect, incidental, or consequential damages.",
                    "The aggregate liability of {party} shall be limited to the fees paid in the preceding {period}."
                ],
                "risk_level": "medium",
                "risk_factors": ["liability cap too low", "excludes consequential damages", "one-sided limitation"]
            },
            {
                "clause_type": "confidentiality",
                "templates": [
                    "Each party agrees to maintain the confidentiality of all {type} information received from the other party.",
                    "The Receiving Party shall not disclose any Confidential Information to third parties without prior written consent.",
                    "Confidential Information shall be used solely for the purpose of {purpose} and not for any other purpose."
                ],
                "risk_level": "low",
                "risk_factors": ["standard confidentiality", "reasonable duration", "clear definitions"]
            },
            {
                "clause_type": "termination",
                "templates": [
                    "Either party may terminate this Agreement with {notice_period} written notice.",
                    "This Agreement may be terminated immediately upon {triggering_event}.",
                    "In case of insolvency or bankruptcy of either party, this Agreement shall stand terminated."
                ],
                "risk_level": "medium",
                "risk_factors": ["short notice period", "unilateral termination", "broad termination triggers"]
            },
            {
                "clause_type": "payment_terms",
                "templates": [
                    "Payment of {amount} shall be made within {days} days of invoice date via {mode}.",
                    "All payments shall be made in {currency} to the account details provided by {party}.",
                    "Late payments shall attract interest at the rate of {rate}% per month."
                ],
                "risk_level": "medium",
                "risk_factors": ["high interest rate", "unclear payment terms", "no dispute mechanism"]
            },
            {
                "clause_type": "governing_law",
                "templates": [
                    "This Agreement shall be governed by and construed in accordance with the laws of {jurisdiction}.",
                    "Any dispute arising out of this Agreement shall be subject to the exclusive jurisdiction of courts in {city}.",
                    "The parties agree to submit to the jurisdiction of {state} courts."
                ],
                "risk_level": "low",
                "risk_factors": ["appropriate jurisdiction", "mutual agreement", "clear venue"]
            }
        ]
        
        examples = []
        parties = ["Vendor", "Service Provider", "Contractor", "Supplier", "Client", "Company", "Agent", "Distributor"]
        causes = ["breach of warranty", "negligent acts", "intellectual property infringement", "regulatory violations", "data breaches"]
        events = ["material breach", "force majeure", "change in law", "insolvency", "cross-default"]
        currencies = ["₹", "INR", "Rupees"]
        
        for template_group in clause_templates:
            for template in template_group["templates"]:
                party = self.rng.choice(parties)
                other_party = self.rng.choice([p for p in parties if p != party])
                amount = f"₹{self.rng.randint(1, 100)} Lakhs" if self.rng.random() > 0.5 else f"₹{self.rng.randint(1, 1000)} Crores"
                days = self.rng.choice([7, 15, 30, 45, 60, 90])
                period = self.rng.choice(["3 months", "6 months", "12 months", "contract term"])
                rate = self.rng.choice([1, 1.5, 2, 2.5, 3])
                jurisdictions = ["India", "the State of Maharashtra", "the State of Delhi", "the State of Karnataka", "the State of Gujarat"]
                cities = ["Mumbai", "Delhi", "Bangalore", "Chennai", "Hyderabad", "Pune"]
                info_types = ["technical", "business", "financial", "customer", "pricing"]
                purposes = ["performing obligations", "delivery of services", "collaboration", "joint venture"]
                modes = ["bank transfer", "NEFT/RTGS", "cheque", "demand draft"]
                
                replacements = {
                    "party": party,
                    "other_party": other_party,
                    "cause": self.rng.choice(causes),
                    "event": self.rng.choice(events),
                    "amount": amount,
                    "days": str(days),
                    "period": period,
                    "rate": str(rate),
                    "jurisdiction": self.rng.choice(jurisdictions),
                    "city": self.rng.choice(cities),
                    "type": self.rng.choice(info_types),
                    "purpose": self.rng.choice(purposes),
                    "mode": self.rng.choice(modes),
                    "currency": self.rng.choice(currencies)
                }
                
                clause_text = template
                for key, value in replacements.items():
                    clause_text = clause_text.replace(f"{{{key}}}", value)
                
                examples.append({
                    "clause_text": clause_text,
                    "clause_type": template_group["clause_type"],
                    "risk_level": template_group["risk_level"],
                    "risk_factors": template_group["risk_factors"],
                    "cin": self.generate_cin(),
                    "gstin": self.generate_gstin()
                })
        
        return examples
    
    def generate_contract_examples(self) -> List[Dict[str, Any]]:
        """Generate synthetic contract examples for generation tasks."""
        
        contract_types = [
            {
                "type": "Service Agreement",
                "components": ["Scope of Services", "Deliverables", "Payment Terms", "Timeline", "Intellectual Property", "Confidentiality", "Termination"],
                "parties_required": True,
                "value_range": ("₹5 Lakhs", "₹50 Lakhs")
            },
            {
                "type": "Non-Disclosure Agreement",
                "components": ["Definition of Confidential Information", "Obligations of Receiving Party", "Exclusions", "Term", "Return of Information"],
                "parties_required": True,
                "value_range": None
            },
            {
                "type": "Employment Contract",
                "components": ["Roles and Responsibilities", "Compensation", "Working Hours", "Leave Policy", "Confidentiality", "Non-Compete", "Termination"],
                "parties_required": True,
                "value_range": ("₹3 LPA", "₹50 LPA")
            },
            {
                "type": "Vendor Agreement",
                "components": ["Supply Terms", "Quality Standards", "Delivery Schedule", "Payment Terms", "Warranty", "Liability", "Indemnity"],
                "parties_required": True,
                "value_range": ("₹1 Lakh", "₹5 Crores")
            },
            {
                "type": "Lease Agreement",
                "components": ["Premises Description", "Lease Term", "Rent Amount", "Security Deposit", "Maintenance", "Utilities", "Termination"],
                "parties_required": True,
                "value_range": ("₹50,000/month", "₹5 Lakhs/month")
            }
        ]
        
        examples = []
        
        for contract_type in contract_types:
            # Generate request variations
            requests = [
                f"Generate a {contract_type['type']} for a transaction involving {contract_type['value_range'][0] if contract_type['value_range'] else 'standard terms'}",
                f"Draft a {contract_type['type']} covering {', '.join(contract_type['components'][:3])}",
                f"Create a {contract_type['type']} suitable for an Indian company registered under Companies Act 2013",
                f"Prepare a {contract_type['type']} with GST implications and IT Act 2000 compliance"
            ]
            
            for request in requests:
                examples.append({
                    "request": request,
                    "contract_type": contract_type["type"],
                    "components": contract_type["components"],
                    "estimated_value": contract_type["value_range"],
                    "applicable_acts": ["Indian Contract Act, 1872", "Companies Act, 2013"]
                })
        
        return examples
    
    def generate_legal_research_examples(self) -> List[Dict[str, Any]]:
        """Generate synthetic legal research queries."""
        
        topics = [
            {
                "topic": "GST Registration Requirements",
                "queries": [
                    "What are the mandatory GST registration requirements for companies with turnover exceeding ₹40 Lakhs?",
                    "Explain the GST composition scheme eligibility criteria for small businesses.",
                    "What is the procedure for voluntary GST registration under CGST Act?"
                ],
                "relevant_acts": ["CGST Act, 2017", "IGST Act, 2017"]
            },
            {
                "topic": "TDS Compliance",
                "queries": [
                    "What are the TDS deduction rates for professional services under Section 194J?",
                    "Explain the procedure for TDS return filing under Form 27Q.",
                    "What are the consequences of non-deduction of TDS under Income Tax Act?"
                ],
                "relevant_acts": ["Income Tax Act, 1961", "TDS Rules"]
            },
            {
                "topic": "Company Incorporation",
                "queries": [
                    "What is the process for incorporating a Private Limited Company under Companies Act 2013?",
                    "Explain the DIN (Director Identification Number) application process.",
                    "What are the requirements for registered office of a company under Section 12?"
                ],
                "relevant_acts": ["Companies Act, 2013", "Companies (Incorporation) Rules, 2014"]
            },
            {
                "topic": "Contract Enforcement",
                "queries": [
                    "What are the essential elements of a valid contract under Indian Contract Act Section 10?",
                    "Explain the doctrine of frustration under Section 56 of Indian Contract Act.",
                    "What is the limitation period for filing a suit for contract breach?"
                ],
                "relevant_acts": ["Indian Contract Act, 1872", "Limitation Act, 1963"]
            },
            {
                "topic": "Data Protection",
                "queries": [
                    "What are the obligations of companies under the Digital Personal Data Protection Act?",
                    "Explain the consent requirements for collecting customer data.",
                    "What is the procedure for data breach notification?"
                ],
                "relevant_acts": ["Digital Personal Data Protection Act, 2023", "IT Act, 2000"]
            }
        ]
        
        examples = []
        
        for topic in topics:
            for query in topic["queries"]:
                examples.append({
                    "query": query,
                    "topic": topic["topic"],
                    "relevant_acts": topic["relevant_acts"],
                    "cin": self.generate_cin()
                })
        
        return examples


# =============================================================================
# Data Augmentation
# =============================================================================

class DataAugmenter:
    """Augment training data with clause variations."""
    
    def __init__(self, context: IndianLegalContext):
        self.context = context
        self.rng = random.Random()
    
    def augment_clause(self, clause_text: str, clause_type: str) -> List[str]:
        """Generate variations of a clause text."""
        variations = [clause_text]
        
        # Synonym replacements for common legal terms
        synonym_map = {
            "shall": ["will", "is obligated to", "must"],
            "may": ["can", "is permitted to", "has the right to"],
            "party": ["parties", "each party", "either party"],
            "agreement": ["contract", "deed", "understanding"],
            "written notice": ["notice in writing", "prior intimation", "formal notification"],
            "immediately": ["without undue delay", "forthwith", "at once"],
            "reasonable": ["appropriate", "suitable", "fair"],
            "including": ["including but not limited to", "such as", "comprising"]
        }
        
        # Generate variations through synonym replacement
        augmented = clause_text
        for word, synonyms in synonym_map.items():
            if word.lower() in augmented.lower():
                for synonym in synonyms[:1]:  # One synonym replacement per word
                    pattern = re.compile(re.escape(word), re.IGNORECASE)
                    augmented = pattern.sub(synonym, augmented)
                    if augmented != clause_text:
                        variations.append(augmented)
                        augmented = clause_text  # Reset for next synonym
        
        # Add Indian context variations
        if "₹" not in clause_text and any(term in clause_text.lower() for term in ["payment", "amount", "fee", "charge"]):
            variations.append(f"{clause_text} All payments shall be made in {self.context.currency} (INR).")
        
        return variations[:self.context.augmentation_factor]
    
    def add_context(self, example: Dict[str, Any], task_type: TaskType) -> Dict[str, Any]:
        """Add Indian legal context to an example."""
        if self.context.include_indian_identifiers:
            if "cin" not in example and task_type == TaskType.CLAUSE_RISK:
                generator = IndianLegalDataGenerator(self.context)
                example["cin"] = generator.generate_cin()
                example["gstin"] = generator.generate_gstin()
        
        if self.context.include_financial_year:
            example["financial_year"] = "FY 2024-25 (April 2024 to March 2025)"
        
        return example


# =============================================================================
# Data Formatting for LoRA Training
# =============================================================================

class DataFormatter:
    """Format data for LoRA fine-tuning with instruction-tuning format."""
    
    def __init__(self, config: Config):
        self.config = config
    
    def format_clause_risk_example(self, example: Dict[str, Any]) -> Dict[str, str]:
        """Format example for clause risk classification task."""
        system_prompt = self.config.get_task_system_prompt()
        
        user_message = f"""Analyze the following contract clause and identify its risk level and factors.

Clause: {example['clause_text']}
Clause Type: {example['clause_type']}

{'CIN: ' + example.get('cin', 'N/A') if 'cin' in example else ''}
{'GSTIN: ' + example.get('gstin', 'N/A') if 'gstin' in example else ''}

Provide:
1. Risk Level (low/medium/high/critical)
2. Risk Factors
3. Recommendations for mitigation"""

        assistant_response = f"""Risk Assessment:
- Risk Level: {example['risk_level'].upper()}
- Risk Factors: {', '.join(example.get('risk_factors', []))}
- Recommendation: {'Review and negotiate this clause with legal counsel.' if example['risk_level'] in ['high', 'critical'] else 'Standard clause, monitor for compliance.'}"""

        return {
            "system": system_prompt,
            "user": user_message.strip(),
            "assistant": assistant_response.strip()
        }
    
    def format_contract_gen_example(self, example: Dict[str, Any]) -> Dict[str, str]:
        """Format example for contract generation task."""
        system_prompt = self.config.get_task_system_prompt()
        
        user_message = f"""Generate a contract based on the following requirements:

Contract Type: {example['contract_type']}
Components to include: {', '.join(example['components'])}
{'Estimated Value: ' + str(example.get('estimated_value')) if example.get('estimated_value') else ''}

Ensure compliance with:
- Indian Contract Act, 1872
- Companies Act, 2013 (if applicable)
{'- GST Act implications considered' if 'gstin' in example else ''}

Generate a professionally drafted contract with all standard clauses."""

        # Simplified contract structure as response
        contract_sections = []
        for component in example["components"][:5]:  # Limit sections for training
            contract_sections.append(f"{component}:\n[Standard clause text for {component} to be inserted here based on the specific transaction terms and negotiated conditions.]")
        
        assistant_response = f"""{example['contract_type']}
{'=' * 50}

{' '.join(contract_sections)}

---
This {example['contract_type']} is executed on [Date] at [City].

For and on behalf of [Party A Name]
Signature: ________________
Name: ________________
Designation: ________________
CIN: {example.get('cin', '[Company CIN]')}

For and on behalf of [Party B Name]
Signature: ________________
Name: ________________
Designation: ________________
CIN: {example.get('cin', '[Company CIN]')}"""

        return {
            "system": system_prompt,
            "user": user_message.strip(),
            "assistant": assistant_response.strip()
        }
    
    def format_legal_research_example(self, example: Dict[str, Any]) -> Dict[str, str]:
        """Format example for legal research task."""
        system_prompt = self.config.get_task_system_prompt()
        
        user_message = f"""Legal Research Query: {example['query']}

Topic: {example['topic']}
Relevant Statutes: {', '.join(example.get('relevant_acts', []))}
{'Company CIN: ' + example.get('cin', 'N/A') if example.get('cin') else ''}

Provide a comprehensive legal analysis with:
1. Relevant statutory provisions
2. Interpretation and application
3. Practical implications for businesses
4. Compliance recommendations"""

        assistant_response = f"""Legal Analysis - {example['topic']}
{'=' * 50}

1. Statutory Framework:
The legal position regarding this matter is governed primarily by {' and '.join(example.get('relevant_acts', ['applicable Indian laws']))}.

2. Key Provisions:
[Relevant sections/provisions would be cited here based on the specific query. For example: Section 10 of Indian Contract Act, 1872 defines essential elements of a valid contract including: (i) free consent of parties, (ii) lawful consideration, (iii) capacity of parties, (iv) lawful object, and (v) certainty of meaning.]

3. Application to the Query:
[Analysis would be provided here explaining how the statutory provisions apply to the specific facts and circumstances mentioned in the query.]

4. Compliance Recommendations:
- Ensure all contractual requirements under the applicable Acts are met
- Maintain proper documentation and records
- Consider seeking professional legal advice for specific transactions
- Adhere to filing and compliance requirements under Companies Act, 2013

5. Recent Developments:
[Reference to any recent judgments or regulatory changes would be included here.]"""

        return {
            "system": system_prompt,
            "user": user_message.strip(),
            "assistant": assistant_response.strip()
        }
    
    def format_to_conversation(self, formatted_example: Dict[str, str]) -> str:
        """Convert formatted example to conversation string for training."""
        conversation = f"<s>[INST] <<SYS>>\n{formatted_example['system']}\n<</SYS>>\n\n{formatted_example['user']} [/INST]\n"
        conversation += f"{formatted_example['assistant']} </s>"
        return conversation
    
    def format_example(self, example: Dict[str, Any], task_type: TaskType) -> Dict[str, str]:
        """Format an example based on task type."""
        if task_type == TaskType.CLAUSE_RISK:
            return self.format_clause_risk_example(example)
        elif task_type == TaskType.CONTRACT_GEN:
            return self.format_contract_gen_example(example)
        elif task_type == TaskType.LEGAL_RESEARCH:
            return self.format_legal_research_example(example)
        else:
            raise ValueError(f"Unknown task type: {task_type}")


# =============================================================================
# Data Loading and Processing
# =============================================================================

class LegalDataLoader:
    """Load and process legal training data."""
    
    def __init__(self, config: Config):
        self.config = config
        self.formatter = DataFormatter(config)
        self.generator = IndianLegalDataGenerator(config.indian_legal)
        self.augmenter = DataAugmenter(config.indian_legal)
    
    def load_json_file(self, file_path: str) -> List[Dict[str, Any]]:
        """Load data from a JSON file."""
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                data = json.load(f)
                logger.info(f"Loaded {len(data)} records from {file_path}")
                return data
        except FileNotFoundError:
            logger.warning(f"File not found: {file_path}")
            return []
        except json.JSONDecodeError as e:
            logger.error(f"Invalid JSON in {file_path}: {e}")
            return []
    
    def load_csv_file(self, file_path: str) -> List[Dict[str, Any]]:
        """Load data from a CSV file."""
        try:
            import csv
            data = []
            with open(file_path, 'r', encoding='utf-8') as f:
                reader = csv.DictReader(f)
                for row in reader:
                    data.append(dict(row))
            logger.info(f"Loaded {len(data)} records from {file_path}")
            return data
        except Exception as e:
            logger.error(f"Error loading CSV {file_path}: {e}")
            return []
    
    def save_jsonl(self, data: List[Dict[str, Any]], file_path: str) -> None:
        """Save data to JSONL format."""
        os.makedirs(os.path.dirname(file_path), exist_ok=True)
        with open(file_path, 'w', encoding='utf-8') as f:
            for record in data:
                f.write(json.dumps(record, ensure_ascii=False) + '\n')
        logger.info(f"Saved {len(data)} records to {file_path}")
    
    def generate_synthetic_data(self, task_type: TaskType) -> List[Dict[str, Any]]:
        """Generate synthetic training data."""
        logger.info(f"Generating synthetic data for task: {task_type.value}")
        
        if task_type == TaskType.CLAUSE_RISK:
            raw_examples = self.generator.generate_clause_examples()
        elif task_type == TaskType.CONTRACT_GEN:
            raw_examples = self.generator.generate_contract_examples()
        elif task_type == TaskType.LEGAL_RESEARCH:
            raw_examples = self.generator.generate_legal_research_examples()
        else:
            raise ValueError(f"Unknown task type: {task_type}")
        
        formatted_examples = []
        for example in raw_examples:
            # Add context
            example = self.augmenter.add_context(example, task_type)
            # Augment if enabled
            if self.config.data.augment_clause_variations and task_type == TaskType.CLAUSE_RISK:
                variations = self.augmenter.augment_clause(
                    example["clause_text"], 
                    example["clause_type"]
                )
                for variation in variations:
                    aug_example = example.copy()
                    aug_example["clause_text"] = variation
                    formatted = self.formatter.format_example(aug_example, task_type)
                    formatted["conversation"] = self.formatter.format_to_conversation(formatted)
                    formatted_examples.append(formatted)
            else:
                formatted = self.formatter.format_example(example, task_type)
                formatted["conversation"] = self.formatter.format_to_conversation(formatted)
                formatted_examples.append(formatted)
        
        logger.info(f"Generated {len(formatted_examples)} formatted examples")
        return formatted_examples
    
    def split_data(
        self, 
        data: List[Dict[str, Any]], 
        train_ratio: float = 0.8,
        val_ratio: float = 0.1,
        test_ratio: float = 0.1
    ) -> Tuple[List[Dict[str, Any]], List[Dict[str, Any]], List[Dict[str, Any]]]:
        """Split data into train/validation/test sets."""
        self.generator.rng.shuffle(data)
        
        total = len(data)
        train_size = int(total * train_ratio)
        val_size = int(total * val_ratio)
        
        train_data = data[:train_size]
        val_data = data[train_size:train_size + val_size]
        test_data = data[train_size + val_size:]
        
        logger.info(f"Split data: train={len(train_data)}, val={len(val_data)}, test={len(test_data)}")
        return train_data, val_data, test_data
    
    def prepare_dataset(self, task_type: TaskType) -> Dict[str, Any]:
        """Prepare complete dataset for training."""
        logger.info(f"Preparing dataset for task: {task_type.value}")
        
        # Try to load existing data files
        data_dir = self.config.data.data_dir
        train_file = os.path.join(data_dir, f"{task_type.value}_{self.config.data.train_file}")
        val_file = os.path.join(data_dir, f"{task_type.value}_{self.config.data.validation_file}")
        test_file = os.path.join(data_dir, f"{task_type.value}_{self.config.data.test_file}")
        
        all_data = []
        
        # Load existing data if available
        for file_path in [train_file, val_file, test_file]:
            if os.path.exists(file_path):
                loaded = self.load_jsonl_file(file_path)
                all_data.extend(loaded)
        
        # Generate synthetic data if enabled and needed
        if self.config.data.generate_synthetic and len(all_data) == 0:
            all_data = self.generate_synthetic_data(task_type)
        
        if not all_data:
            raise ValueError("No training data available. Please provide data files or enable synthetic data generation.")
        
        # Split data
        train_data, val_data, test_data = self.split_data(
            all_data,
            self.config.data.train_ratio,
            self.config.data.validation_ratio,
            self.config.data.test_ratio
        )
        
        # Save splits
        output_dir = os.path.join(self.config.data.output_dir, task_type.value)
        os.makedirs(output_dir, exist_ok=True)
        
        self.save_jsonl(train_data, os.path.join(output_dir, self.config.data.train_file))
        self.save_jsonl(val_data, os.path.join(output_dir, self.config.data.validation_file))
        self.save_jsonl(test_data, os.path.join(output_dir, self.config.data.test_file))
        
        # Return dataset dict
        if IMPORTS_AVAILABLE:
            return DatasetDict({
                "train": Dataset.from_list(train_data),
                "validation": Dataset.from_list(val_data),
                "test": Dataset.from_list(test_data)
            })
        else:
            return {
                "train": train_data,
                "validation": val_data,
                "test": test_data
            }
    
    def load_jsonl_file(self, file_path: str) -> List[Dict[str, Any]]:
        """Load data from a JSONL file."""
        data = []
        if os.path.exists(file_path):
            with open(file_path, 'r', encoding='utf-8') as f:
                for line in f:
                    try:
                        data.append(json.loads(line.strip()))
                    except json.JSONDecodeError:
                        continue
        return data


# =============================================================================
# Tokenization Utilities
# =============================================================================

def tokenize_for_training(
    example: Dict[str, str],
    tokenizer: Any,
    max_length: int = 2048
) -> Dict[str, Any]:
    """Tokenize a formatted example for training."""
    conversation = example.get("conversation", "")
    
    if not conversation:
        # Reconstruct from system/user/assistant if conversation not stored
        conversation = f"<s>[INST] <<SYS>>\n{example['system']}\n<</SYS>>\n\n{example['user']} [/INST]\n{example['assistant']} </s>"
    
    result = tokenizer(
        conversation,
        truncation=True,
        max_length=max_length,
        padding="max_length",
        return_tensors=None
    )
    
    # Labels are the same as input_ids for causal LM
    result["labels"] = result["input_ids"].copy()
    
    return result


# =============================================================================
# Main Data Preparation Entry Point
# =============================================================================

def prepare_training_data(config: Config) -> Dict[str, Any]:
    """Main function to prepare training data."""
    logger.info("Starting data preparation...")
    
    loader = LegalDataLoader(config)
    
    # Prepare dataset for the specified task
    dataset = loader.prepare_dataset(config.task)
    
    logger.info("Data preparation complete!")
    return dataset


if __name__ == "__main__":
    # Test data preparation
    config = Config()
    config.data.generate_synthetic = True
    config.data.augment_clause_variations = True
    
    dataset = prepare_training_data(config)
    print(f"Dataset prepared with splits: {list(dataset.keys())}")
