from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database.db_session import get_db
from app.database.models import Invoice

router = APIRouter()


@router.get("/dashboard/stats")
def dashboard_stats(
    db: Session = Depends(get_db)
):

    total_invoices = db.query(
        Invoice
    ).count()

    approved = db.query(
        Invoice
    ).filter(
        Invoice.status == "Approved"
    ).count()

    pending = db.query(
        Invoice
    ).filter(
        Invoice.status == "Pending"
    ).count()

    rejected = db.query(
        Invoice
    ).filter(
        Invoice.status == "Rejected"
    ).count()

    total_amount = db.query(
        func.sum(
            Invoice.total_amount
        )
    ).scalar()

    return {
        "total_invoices": total_invoices,
        "approved": approved,
        "pending": pending,
        "rejected": rejected,
        "total_amount": total_amount or 0
    }