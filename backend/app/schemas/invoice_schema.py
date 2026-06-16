from pydantic import BaseModel


class InvoiceCreate(BaseModel):

    invoice_number: str
    vendor_name: str
    invoice_date: str
    total_amount: float


class InvoiceResponse(InvoiceCreate):

    id: int

    class Config:
        from_attributes = True


class StatusUpdate(BaseModel):

    status: str