from groq import Groq
import os

from dotenv import load_dotenv

load_dotenv()

client = Groq(
    api_key=os.getenv("GROQ_API_KEY")
)


def extract_invoice_data(text):

    prompt = f"""
You are an invoice extraction system.

Extract the following fields:

invoice_number
vendor_name
invoice_date
total_amount

Rules:
1. Return ONLY a JSON object.
2. Do NOT explain anything.
3. Do NOT add markdown.
4. Do NOT add comments.
5. Do NOT add text before JSON.
6. Do NOT add text after JSON.

Example:

{{
    "invoice_number": "INV001",
    "vendor_name": "ABC Pvt Ltd",
    "invoice_date": "2025-01-01",
    "total_amount": 1000
}}

Invoice Text:

{text}
"""

    response = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[
            {
                "role": "user",
                "content": prompt
            }
        ],
        temperature=0
    )

    return response.choices[0].message.content.strip()