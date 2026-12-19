#!/usr/bin/env python3
"""Export only explicitly approved original rule summaries; does no vectorization."""
from __future__ import annotations
import argparse, hashlib, json
from pathlib import Path
import yaml
from jsonschema import Draft202012Validator

ROOT = Path(__file__).resolve().parent
RULES = ROOT / "rules"
SCHEMA = json.loads((ROOT / "rule-record.schema.json").read_text(encoding="utf-8"))
SOURCES = {s["id"] for s in json.loads((ROOT / "sources.json").read_text(encoding="utf-8"))["sources"]}
REQUIRED = ("## Règle", "## Pourquoi", "## Quand l’appliquer", "## Exceptions et tensions", "## Vérification")

def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=Path("/tmp/miracraft-approved-rules.jsonl"))
    args = parser.parse_args()
    approved=[]; validator=Draft202012Validator(SCHEMA)
    for path in sorted(RULES.rglob("*.md")):
        text=path.read_text(encoding="utf-8")
        if not text.startswith("---\n") or len(text.split("---",2)) != 3:
            raise SystemExit(f"Front matter absent: {path}")
        _, raw, body = text.split("---",2)
        record=yaml.safe_load(raw)
        errors=list(validator.iter_errors(record))
        if errors: raise SystemExit(f"{path}: {errors[0].message}")
        if any(section not in body for section in REQUIRED):
            raise SystemExit(f"Sections requises absentes: {path}")
        for ref in record["sources"]:
            if ref["source_id"] not in SOURCES: raise SystemExit(f"Source inconnue: {ref['source_id']}")
        if record["status"] == "approved":
            if record["class"] == "law" and not record["reviewed_by_owner"]:
                raise SystemExit(f"Une loi exige l’approbation propriétaire : {record['id']}")
            scope=record["scope"]
            text_out="\n".join([
                record["title"], "Domaines: "+", ".join(scope["domains"]),
                "Règle: "+record["summary"],
                "Application: "+"; ".join(scope["applies_when"]),
                "Exceptions: "+"; ".join(scope["exceptions"]),
                "Contrôles: "+"; ".join(record["checks"]),
            ])
            approved.append({"id":record["id"],"text":text_out,
                "metadata":{"status":record["status"],"class":record["class"],"authority":record["authority"],
                            "domains":scope["domains"],"source_ids":[x["source_id"] for x in record["sources"]],
                            "locators":[x["locator"] for x in record["sources"]]},
                "text_sha256":hashlib.sha256(text_out.encode()).hexdigest()})
    args.output.parent.mkdir(parents=True,exist_ok=True)
    args.output.write_text("".join(json.dumps(item,ensure_ascii=False,sort_keys=True)+"\n" for item in approved),encoding="utf-8")
    print(f"Cartes vérifiées: {len(list(RULES.rglob('*.md')))}; approuvées exportées: {len(approved)}")
    print(f"JSONL écrit: {args.output}; aucune vectorisation effectuée.")
    return 0
if __name__ == "__main__": raise SystemExit(main())
