from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.schemas.invoice_schema import StatusUpdate
from app.database.db_session import get_db
from app.database.models import Invoice
from app.services.invoice_service import (
    get_invoice_by_id,
    update_invoice_status,
    delete_invoice
)


router = APIRouter()


@router.get("/invoices")
def get_all_invoices(
    db: Session = Depends(get_db)
):

    invoices = db.query(
        Invoice
    ).all()

    return invoices


@router.get("/invoices/{invoice_id}")
def get_invoice(
    invoice_id: int,
    db: Session = Depends(get_db)
):

    invoice = get_invoice_by_id(
        db,
        invoice_id
    )

    if not invoice:
        return {
            "message": "Invoice not found"
        }

    return invoice

@router.put("/invoices/{invoice_id}/status")
def update_status(
    invoice_id: int,
    status_data: StatusUpdate,
    db: Session = Depends(get_db)
):

    invoice = update_invoice_status(
        db,
        invoice_id,
        status_data.status
    )

    if not invoice:
        return {
            "message": "Invoice not found"
        }

    return {
        "message": "Status updated successfully",
        "invoice": invoice
    }

@router.delete("/invoices/{invoice_id}")
def remove_invoice(
    invoice_id: int,
    db: Session = Depends(get_db)
):

    deleted = delete_invoice(
        db,
        invoice_id
    )

    if not deleted:
        return {
            "message": "Invoice not found"
        }

    return {
        "message": "Invoice deleted successfully"
    }