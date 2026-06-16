import json
import os

from fastapi import APIRouter, UploadFile, File, Depends
from sqlalchemy.orm import Session

from app.database.db_session import get_db

from app.services.pdf_extractor import extract_text_from_pdf
from app.services.ai_extractor import extract_invoice_data

from app.services.invoice_service import (
    create_invoice,
    get_invoice_by_number
)

router = APIRouter()

UPLOAD_DIR = "uploads"

os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post("/upload")
async def upload_invoice(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):

    file_path = os.path.join(
        UPLOAD_DIR,
        file.filename
    )

    with open(file_path, "wb") as buffer:
        buffer.write(await file.read())

    extracted_text = ""

    if file.filename.lower().endswith(".pdf"):
        extracted_text = extract_text_from_pdf(
            file_path
        )

    try:

        invoice_response = extract_invoice_data(
            extracted_text
        )

        start = invoice_response.find("{")
        end = invoice_response.rfind("}") + 1

        json_text = invoice_response[start:end]

        invoice_json = json.loads(
            json_text
        )

        invoice_number = invoice_json.get(
            "invoice_number",
            "UNKNOWN"
        ).strip()

        # Check duplicate invoice
        existing_invoice = get_invoice_by_number(
            db,
            invoice_number
        )

        if existing_invoice:
            return {
                "message": "Invoice already exists",
                "invoice_number": invoice_number
            }

        # Save invoice
        create_invoice(
            db=db,
            invoice_number=invoice_number,
            vendor_name=invoice_json.get(
                "vendor_name",
                "UNKNOWN"
            ),
            invoice_date=invoice_json.get(
                "invoice_date",
                ""
            ),
            total_amount=float(
                invoice_json.get(
                    "total_amount",
                    0
                )
            )
        )

    except Exception as e:

        invoice_json = {
            "error": str(e)
        }

    return {
        "message": "Invoice saved successfully",
        "filename": file.filename,
        "invoice_data": invoice_json
    }
