from fastapi import FastAPI, File, Form, HTTPException, UploadFile

from .agent import graph
from .parsing import extract_cv_text

app = FastAPI(title="AI Job Assistant")


@app.post("/match")
def match(cv: UploadFile = File(...), job_text: str = Form(...)):
    try:
        cv_text = extract_cv_text(cv.filename or "", cv.file.read())
    except ValueError as error:
        raise HTTPException(400, str(error))
    result = graph.invoke({"cv_text": cv_text, "job_text": job_text})
    return {
        "score": result["score"],
        "missing": result["missing"],
        "requirements": result["analysis"].requirements,
    }
