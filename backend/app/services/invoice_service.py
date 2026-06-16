from sqlalchemy.orm import Session

from app.database.models import Invoice


def create_invoice(
    db: Session,
    invoice_number: str,
    vendor_name: str,
    invoice_date: str,
    total_amount: float
):

    invoice = Invoice(
        invoice_number=invoice_number,
        vendor_name=vendor_name,
        invoice_date=invoice_date,
        total_amount=total_amount
    )

    db.add(invoice)
    db.commit()
    db.refresh(invoice)

    return invoice

def get_invoice_by_number(
    db: Session,
    invoice_number: str
):
    return (
        db.query(Invoice)
        .filter(
            Invoice.invoice_number == invoice_number
        )
        .first()
    )

def get_invoice_by_id(
    db: Session,
    invoice_id: int
):
    return (
        db.query(Invoice)
        .filter(
            Invoice.id == invoice_id
        )
        .first()
    )

def update_invoice_status(
    db: Session,
    invoice_id: int,
    status: str
):

    invoice = (
        db.query(Invoice)
        .filter(
            Invoice.id == invoice_id
        )
        .first()
    )

    if not invoice:
        return None

    invoice.status = status

    db.commit()

    db.refresh(invoice)

    return invoice

def delete_invoice(
    db: Session,
    invoice_id: int
):

    invoice = (
        db.query(Invoice)
        .filter(
            Invoice.id == invoice_id
        )
        .first()
    )

    if not invoice:
        return None

    db.delete(invoice)
    db.commit()

    return True