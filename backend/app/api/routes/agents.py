from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.entities import Agent
from app.schemas import AgentCreate, AgentRead, AgentUpdate


router = APIRouter(prefix="/agents", tags=["agents"])


@router.get("", response_model=list[AgentRead])
def list_agents(session: Session = Depends(get_db)) -> list[Agent]:
    return session.scalars(select(Agent).order_by(Agent.name)).all()


@router.post("", response_model=AgentRead)
def create_agent(payload: AgentCreate, session: Session = Depends(get_db)) -> Agent:
    agent = Agent(**payload.model_dump())
    session.add(agent)
    session.commit()
    session.refresh(agent)
    return agent


@router.put("/{agent_id}", response_model=AgentRead)
def update_agent(agent_id: int, payload: AgentUpdate, session: Session = Depends(get_db)) -> Agent:
    agent = session.get(Agent, agent_id)
    if agent is None:
        raise HTTPException(status_code=404, detail="Agent not found")
    for key, value in payload.model_dump().items():
        setattr(agent, key, value)
    session.commit()
    session.refresh(agent)
    return agent
