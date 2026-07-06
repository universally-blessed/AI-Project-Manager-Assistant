import os
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import create_engine, Column, Integer, String
from sqlalchemy.orm import declarative_base, sessionmaker, Session
from pydantic import BaseModel, Field
from google import genai
from google.genai import types
from dotenv import load_dotenv
from typing import Literal

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))
app = FastAPI(title="Mini AI project Manager")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers = ["*"],
)

class TaskDB(Base):
    __tablename__ = "Tasks"
    id = Column(Integer, primary_key=True, index=True)
    task_description = Column(String, index=True)
    due_date = Column(String)
    owner = Column(String)
    priority = Column(String)
    status = Column(String, default="Pending")
    confidence_score = Column(Integer, default=100)

Base.metadata.create_all(bind=engine)

class TextExtract(BaseModel):
    task_description: str = Field(description="The core action item extracted from the notes")
    due_date: str = Field(description="If present then provided deadline or else None")
    owner: str = Field(description="Who is the task assigned to")
    priority: Literal["High", "Medium", "Low"] = Field(description="The priority of the project according to the weightage provided in the notes or else None")
    confidence_score: int = Field(description="Rate from 1 to 100 how explicitly clear and certain this task was in the text. 100 is perfectly clear, 50 is heavily inferred or ambiguous.")
class NotesInput(BaseModel):
    notes: str

class TaskUpdate(BaseModel):
    task_description: str | None = None ,
    due_date: str | None = None
    owner: str | None = None
    priority: str | None = None
    status: str | None = None

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

## API Endpoints ##

@app.post("/process")
def process_notes(input: NotesInput, db: Session = Depends(get_db)):
    """Take the notes from the user and send it to Gemini-2.5-Flash to extract tasks"""
    prompt = f"""
    You are an expert AI Project Manager. Analyze the following meeting notes and extract all actionable tasks.

    STRICT EXTRACTION RULES:
    1. Only extract actual actionable tasks. Ignore casual conversation or non-actionable statements.
    2. For 'priority', you MUST map the sentiment to exactly "High", "Medium", or "Low". 
       - If it sounds urgent (e.g., 'ASAP', 'immediately', 'critical', 'needs to be done now'), map it to "High".
       - If it is casual (e.g., 'whenever', 'no rush', 'if you have time'), map it to "Low".
       - If priority is entirely unstated or ambiguous, you must default to "Medium".
    3. If the owner is not explicitly stated, use "Unassigned".

    MEETING NOTES:
    {input.notes}
    """    
    try:
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=list[TextExtract],  # FIXED: Changed from TaskExtraction to TextExtract
                temperature=0.1
            ),
        )
        
        extractedTasks = response.parsed
        saved_tasks = []
        
        for taskdata in extractedTasks:
            new_task = TaskDB(
                task_description=taskdata.task_description,
                due_date=taskdata.due_date,  # FIXED: Changed from due_data to due_date
                owner=taskdata.owner,
                priority=taskdata.priority,
                status="Pending",
                confidence_score=taskdata.confidence_score
            )
            db.add(new_task)
            saved_tasks.append(new_task)
            
        db.commit()
        return {"message": "Tasks successfully extracted and saved!", "tasks_added": len(saved_tasks)}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/tasks")
def get_tasks(db: Session = Depends(get_db)):
    """Fetch all the tasks stored in database"""
    tasks = db.query(TaskDB).order_by(TaskDB.id.asc()).all()
    return tasks

@app.put("/tasks/{task_id}")
def update_task(task_id:int, task_update: TaskUpdate, db:Session=Depends(get_db)):
    """Task Updating function"""
    db_task = db.query(TaskDB).filter(TaskDB.id == task_id).first()
    if not db_task:
        raise HTTPException(status_code=400, detail="Task not found!")
    
    update_data = task_update.model_dump(exclude_unset=True)
    for key,value in update_data.items():
        setattr(db_task,key,value)
    
    db.commit()
    db.refresh(db_task)

    return {"message":"Task updated successfully!", "task":db_task}

@app.delete("/tasks/{task_id}")
def delete_task(task_id: int, db: Session = Depends(get_db)):
    """Deletes a task from the database."""
    
    db_task = db.query(TaskDB).filter(TaskDB.id == task_id).first()
    if not db_task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    db.delete(db_task)
    db.commit()
    
    return {"message": "Task deleted successfully!"}