from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database.connection import engine
from app.database.models import Base

from app.api.upload import router as upload_router
from app.api.invoice import router as invoice_router
from app.api.dashboard import router as dashboard_router
from app.api.export import router as export_router

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI Invoice Processing System"
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register Routers
app.include_router(upload_router)
app.include_router(invoice_router)
app.include_router(dashboard_router)
app.include_router(export_router)


@app.get("/")
def home():
    return {
        "message": "Invoice System Running"
    }