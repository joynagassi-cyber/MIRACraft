#!/usr/bin/env python3
"""Page-accounted local PDF extraction with Docling and RapidOCR fallback.

Full page text is sensitive source material: default outputs stay in /tmp and must
never be committed or distributed. The tracked coverage report contains metadata
only (page numbers, methods, character counts, OCR confidence and source hashes).
"""
from __future__ import annotations

import argparse
import hashlib
import json
import sys
import unicodedata
from collections import defaultdict
from pathlib import Path
from statistics import mean
from typing import Any

DEFAULT_OUT = Path("/tmp/miracraft-docling-extract")
MANIFEST = Path(__file__).resolve().parent / "sources.json"


def normalize(value: str) -> str:
    return "".join(
        char for char in unicodedata.normalize("NFKD", value).casefold()
        if not unicodedata.combining(char)
    )


def file_sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def parse_page_range(value: str | None) -> set[int] | None:
    if not value:
        return None
    pages: set[int] = set()
    for part in value.split(","):
        part = part.strip()
        if not part:
            continue
        if "-" in part:
            first, last = (int(x) for x in part.split("-", 1))
            if first < 1 or last < first:
                raise ValueError(f"Plage de pages invalide : {part}")
            pages.update(range(first, last + 1))
        else:
            page = int(part)
            if page < 1:
                raise ValueError(f"Numéro de page invalide : {part}")
            pages.add(page)
    return pages


def native_text_by_page(document: Any) -> dict[int, str]:
    chunks: dict[int, list[str]] = defaultdict(list)
    for item in document.texts:
        text = getattr(item, "text", "") or ""
        if not text.strip():
            continue
        for provenance in getattr(item, "prov", []) or []:
            page_no = getattr(provenance, "page_no", None)
            if page_no is not None:
                chunks[int(page_no)].append(text)
    return {page_no: "\n".join(parts) for page_no, parts in chunks.items()}


def ocr_page(engine: Any, pdf: Any, page_no: int, scale: float) -> tuple[str, float | None]:
    image = pdf[page_no - 1].render(scale=scale).to_numpy()
    result = engine(image)
    words = [str(text).strip() for text in (result.txts or ()) if str(text).strip()]
    scores = [float(score) for score in (result.scores or ())]
    return "\n".join(words), mean(scores) if scores else None


def source_records_by_filename(path: Path) -> dict[str, list[dict[str, Any]]]:
    manifest = json.loads(path.read_text(encoding="utf-8"))
    index: dict[str, list[dict[str, Any]]] = defaultdict(list)
    for source in manifest["sources"]:
        index[normalize(source.get("fileName", source["title"]))].append(source)
    return index


def convert_one(
    path: Path,
    source_records: list[dict[str, Any]],
    converter: Any,
    output: Any,
    ocr_engine: Any | None,
    min_native_chars: int,
    render_scale: float,
    page_filter: set[int] | None,
    ocr_limit: int | None,
) -> dict[str, Any]:
    import pypdfium2 as pdfium

    pdf = pdfium.PdfDocument(str(path))
    pdf_count = len(pdf)
    digest = file_sha256(path)
    conversion = converter.convert(str(path))
    document = conversion.document
    native = native_text_by_page(document)
    docling_pages = {int(p) for p in document.pages}
    primary = next((s for s in source_records if not s.get("duplicateOf")), source_records[0])
    ids = [s["id"] for s in source_records]
    page_rows: list[dict[str, Any]] = []
    attempted_count = 0

    for page_no in range(1, pdf_count + 1):
        native_text = native.get(page_no, "") if page_no in docling_pages else ""
        final_text = native_text
        ocr_attempted = False
        confidence: float | None = None
        method = "native" if native_text.strip() else "native_no_text_detected"
        if page_no not in docling_pages:
            method = "docling_page_missing"

        under_threshold = len(native_text.strip()) < min_native_chars
        should_ocr = (
            ocr_engine is not None
            and page_no in docling_pages
            and under_threshold
            and (page_filter is None or page_no in page_filter)
            and (ocr_limit is None or attempted_count < ocr_limit)
        )
        if should_ocr:
            ocr_attempted = True
            attempted_count += 1
            if attempted_count == 1 or attempted_count % 10 == 0:
                print(f"  {path.name}: OCR {attempted_count} — PDF p. {page_no}/{pdf_count}", flush=True)
            ocr_text, confidence = ocr_page(ocr_engine, pdf, page_no, render_scale)
            if ocr_text.strip() and (
                not native_text.strip() or len(ocr_text.strip()) > len(native_text.strip()) * 1.25
            ):
                final_text = ocr_text
                method = "ocr_rapidocr"
            elif native_text.strip():
                method = "native_plus_ocr_checked"
            else:
                method = "ocr_no_text_detected"
        elif under_threshold and ocr_engine is None:
            method = "native_sparse_ocr_disabled" if native_text.strip() else "native_no_text_ocr_disabled"
        elif under_threshold and page_filter is not None and page_no not in page_filter:
            method = "native_sparse_ocr_not_selected" if native_text.strip() else "ocr_not_selected"
        elif under_threshold and ocr_limit is not None and attempted_count >= ocr_limit:
            method = "native_sparse_ocr_limit" if native_text.strip() else "ocr_pending_limit"

        chars = len(final_text.strip())
        state = "covered_text" if chars >= min_native_chars else (
            "sparse_text_only" if chars else "no_text_detected"
        )
        row = {
            "source_id": primary["id"],
            "source_ids": ids,
            "source_file": path.name,
            "source_sha256": digest,
            "pdf_page": page_no,
            "text": final_text,
            "method": method,
            "coverage_state": state,
            "native_chars": len(native_text.strip()),
            "final_chars": chars,
            "ocr_attempted": ocr_attempted,
            "ocr_mean_confidence": confidence,
        }
        output.write(json.dumps(row, ensure_ascii=False) + "\n")
        page_rows.append({key: value for key, value in row.items() if key not in {"text", "source_id", "source_ids", "source_file", "source_sha256"}})

    pdf.close()
    return {
        "source_id": primary["id"],
        "source_ids": ids,
        "source_file": path.name,
        "source_sha256": digest,
        "docling_status": str(conversion.status),
        "page_count_pdfium": pdf_count,
        "page_count_docling": len(docling_pages),
        "page_accounting_complete": docling_pages == set(range(1, pdf_count + 1)),
        "native_text_pages": sum(p["native_chars"] > 0 for p in page_rows),
        "ocr_attempted_pages": sum(p["ocr_attempted"] for p in page_rows),
        "ocr_text_pages": sum(p["method"] == "ocr_rapidocr" for p in page_rows),
        "ocr_pending_pages": [p["pdf_page"] for p in page_rows if p["coverage_state"] != "covered_text" and not p["ocr_attempted"] and p["native_chars"] < min_native_chars],
        "no_text_detected_pages": [p["pdf_page"] for p in page_rows if p["final_chars"] == 0],
        "sparse_text_pages": [p["pdf_page"] for p in page_rows if 0 < p["final_chars"] < min_native_chars],
        "docling_missing_pages": sorted(set(range(1, pdf_count + 1)) - docling_pages),
        "ocr_coverage_complete": ocr_engine is not None and all(
            p["native_chars"] >= min_native_chars or p["ocr_attempted"]
            for p in page_rows
        ),
        "pages": page_rows,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("sources", nargs="+", type=Path, help="PDFs or folders downloaded from Drive")
    parser.add_argument("--out-dir", type=Path, default=DEFAULT_OUT)
    parser.add_argument("--manifest", type=Path, default=MANIFEST)
    parser.add_argument("--no-ocr", action="store_true")
    parser.add_argument("--min-native-chars", type=int, default=40)
    parser.add_argument("--render-scale", type=float, default=1.5)
    parser.add_argument("--ocr-pages", type=parse_page_range, help="Page filter, e.g. 1-4,12")
    parser.add_argument("--ocr-limit-per-source", type=int, help="Smoke-test limit")
    args = parser.parse_args()
    if args.min_native_chars < 0 or args.render_scale <= 0:
        parser.error("min-native-chars doit être >= 0 et render-scale > 0")

    try:
        from docling.datamodel.base_models import InputFormat
        from docling.datamodel.pipeline_options import NativePdfPipelineOptions
        from docling.document_converter import DocumentConverter, PdfFormatOption
        from docling.pipeline.native_pdf_pipeline import NativePdfPipeline
    except ImportError as exc:
        raise SystemExit("Dépendances Docling absentes; installez requirements-docling.txt") from exc

    index = source_records_by_filename(args.manifest)
    files: list[Path] = []
    for source in args.sources:
        if source.is_dir():
            files.extend(source.rglob("*.pdf"))
        elif source.is_file() and source.suffix.casefold() == ".pdf":
            files.append(source)
        else:
            parser.error(f"PDF introuvable ou extension invalide : {source}")
    files = sorted(set(path.resolve() for path in files))
    if not files:
        parser.error("Aucun PDF à traiter")

    args.out_dir.mkdir(parents=True, exist_ok=True)
    options = NativePdfPipelineOptions()
    options.generate_page_images = False
    options.generate_picture_images = False
    converter = DocumentConverter(format_options={
        InputFormat.PDF: PdfFormatOption(pipeline_cls=NativePdfPipeline, pipeline_options=options)
    })
    ocr_engine = None
    if not args.no_ocr:
        try:
            from rapidocr import RapidOCR
            import onnxruntime  # noqa: F401
            # RapidOCR creates a visualization helper even when only text is
            # consumed. Point it at a local Latin font to avoid an optional,
            # network-only font download in restricted environments.
            font_candidates = (
                Path("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"),
                Path("/usr/share/fonts/truetype/liberation2/LiberationSans-Regular.ttf"),
                Path("/Library/Fonts/Arial Unicode.ttf"),
                Path("C:/Windows/Fonts/arial.ttf"),
            )
            local_font = next((str(item) for item in font_candidates if item.is_file()), None)
            params = {"Global.font_path": local_font} if local_font else None
            ocr_engine = RapidOCR(params=params)
        except ImportError as exc:
            raise SystemExit("OCR demandé mais rapidocr/onnxruntime absents; installez requirements-docling.txt") from exc

    reports: list[dict[str, Any]] = []
    pages_path = args.out_dir / "pages.jsonl"
    with pages_path.open("w", encoding="utf-8", newline="\n") as stream:
        for path in files:
            records = index.get(normalize(path.name))
            if not records:
                raise SystemExit(f"PDF non référencé dans sources.json : {path.name}")
            try:
                report = convert_one(
                    path, records, converter, stream, ocr_engine,
                    args.min_native_chars, args.render_scale,
                    args.ocr_pages, args.ocr_limit_per_source,
                )
                reports.append(report)
                print(
                    f"{path.name}: pages={report['page_count_pdfium']}; "
                    f"native={report['native_text_pages']}; OCR tenté={report['ocr_attempted_pages']}; "
                    f"OCR texte retenu={report['ocr_text_pages']}; "
                    f"texte vide={len(report['no_text_detected_pages'])}; "
                    f"pages sparse={len(report['sparse_text_pages'])}", flush=True,
                )
            except Exception as exc:
                reports.append({"source_ids": [s["id"] for s in records], "source_file": path.name,
                                "status": "error", "error": f"{type(exc).__name__}: {exc}"})
                print(f"ERREUR {path.name}: {type(exc).__name__}: {exc}", file=sys.stderr, flush=True)

    coverage_path = args.out_dir / "coverage-report.json"
    coverage_path.write_text(json.dumps({"documents": reports}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Texte extrait temporaire : {pages_path}")
    print(f"Rapport temporaire : {coverage_path}")
    print("Le JSONL est du texte source complet; ne pas le versionner ni le diffuser.")
    complete = all(
        d.get("page_accounting_complete") and d.get("ocr_coverage_complete") and not d.get("error")
        for d in reports
    )
    return 0 if complete else 1


if __name__ == "__main__":
    raise SystemExit(main())
