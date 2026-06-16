from fastapi import FastAPI

app = FastAPI(
    title="AI Invoice Processing System",
    version="1.0.0"
)

@app.get("/")
def home():
    return {
        "message": "AI Invoice Processing API Running"
    }