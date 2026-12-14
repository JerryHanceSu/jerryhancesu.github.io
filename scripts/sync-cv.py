"""Publish an email-only copy of the private CV (cv/cv.pdf) for the website."""

import re
from pathlib import Path
from tempfile import TemporaryDirectory

import pymupdf

root = Path(__file__).resolve().parents[1]
source_pdf = root / "cv" / "cv.pdf"
public_pdf = root / "public" / "jerry-hance-su-cv.pdf"
phone = re.compile(r"(?<!\d)(?:\+?1[ .-]?)?(?:\(\d{3}\)\s*|\d{3}[ .-])\d{3}[ .-]\d{4}(?!\d)")


def without_whitespace(text):
    return "".join(text.split())


with pymupdf.open(source_pdf) as source:
    if source.embfile_count():
        raise ValueError("Review embedded attachments before making a public copy.")
    expected = []
    for page in source:
        original = page.get_text()
        expected.append(without_whitespace(phone.sub("", original)))
        for link in page.get_links():
            if link.get("uri", "").lower().startswith("tel:"):
                page.delete_link(link)
        for match in phone.finditer(original):
            for area in page.search_for(match.group()):
                page.add_redact_annot(area, fill=False)
        page.apply_redactions(images=0, graphics=0)

    with TemporaryDirectory(dir=public_pdf.parent) as temporary:
        candidate = Path(temporary) / public_pdf.name
        source.save(candidate, garbage=4, deflate=True)
        with pymupdf.open(candidate) as public:
            if [without_whitespace(p.get_text()) for p in public] != expected:
                raise ValueError("The public CV text differs beyond phone removal.")
        candidate.replace(public_pdf)
print(f"Updated {public_pdf.relative_to(root)}.")
