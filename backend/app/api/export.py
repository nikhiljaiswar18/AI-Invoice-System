import pandas as pd

from fastapi import APIRouter
from fastapi import Depends
from fastapi.responses import FileResponse

from sqlalchemy.orm import Session

from app.database.db_session import get_db
from app.database.models import Invoice

router = APIRouter()


@router.get("/export/csv")
def export_csv(
    db: Session = Depends(get_db)
):

    invoices = db.query(
        Invoice
    ).all()

    data = []

    for invoice in invoices:

        data.append({
            "ID": invoice.id,
            "Invoice Number": "'" + str(invoice.invoice_number),
            "Vendor": invoice.vendor_name,
            "Invoice Date": invoice.invoice_date,
            "Amount": invoice.total_amount,
            "Status": invoice.status
        })

    df = pd.DataFrame(data)

    file_name = "invoices.csv"

    df.to_csv(
        file_name,
        index=False
    )

    return FileResponse(
        file_name,
        media_type="text/csv",
        filename=file_name
    )


@router.get("/export/excel")
def export_excel(
    db: Session = Depends(get_db)
):

    invoices = db.query(
        Invoice
    ).all()

    data = []

    for invoice in invoices:

        data.append({
            "ID": invoice.id,
            "Invoice Number": "'" + str(invoice.invoice_number),
            "Vendor": invoice.vendor_name,
            "Invoice Date": invoice.invoice_date,
            "Amount": invoice.total_amount,
            "Status": invoice.status
        })

    df = pd.DataFrame(data)

    file_name = "invoices.xlsx"

    df.to_excel(
        file_name,
        index=False,
        engine="openpyxl"
    )

    return FileResponse(
        file_name,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        filename=file_name
    )