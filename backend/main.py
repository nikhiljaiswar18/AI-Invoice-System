from fastapi import FastAPI

from app.database.connection import engine
from app.database.models import Base

from app.api.upload import router as upload_router
from app.api.invoice import router as invoice_router

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI Invoice Processing System"
)

# Register routers
app.include_router(upload_router)
app.include_router(invoice_router)


@app.get("/")
def home():
    return {
        "message": "Invoice System Running"
    }