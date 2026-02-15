from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
import os

# LangChain + Groq + Tavily
from langchain_groq import ChatGroq
from langchain_community.tools.tavily_search import TavilySearchResults
from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import RunnablePassthrough

# --- API Keys ---
TAVILY_API_KEY = os.getenv("TAVILY_API_KEY")
GROQ_API_KEY = os.getenv("GROQ_API_KEY")

router = APIRouter()


class AgentQuery(BaseModel):
    question: str
    max_results: Optional[int] = 5
    

@router.post("/ask")
def ask_agent(payload: AgentQuery):
    try:
        # Initialize search + Groq LLM
        tavily = TavilySearchResults(max_results=payload.max_results)
        llm = ChatGroq(model="llama-3.1-8b-instant", temperature=0.3)

        # Define structured prompt
        prompt = ChatPromptTemplate.from_messages([
            ("system", "You are a precise fact-checking assistant. Use the provided search results to answer clearly with citations."),
            ("human", "Question: {question}\n\nSearch Results:\n{search_results}")
        ])

        # Run Tavily search
        def run_search(question: str):
            results = tavily.invoke({"query": question})
            return "\n".join([
                f"- {r.get('content', '')} (source: {r.get('url', '')})"
                for r in results
            ])

        # Build LangChain runnable chain
        chain = (
            {
                "question": RunnablePassthrough(),
                "search_results": lambda q: run_search(q),
            }
            | prompt
            | llm
            | StrOutputParser()
        )

        # Execute
        answer = chain.invoke(payload.question)
        return {"answer": answer}

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Agent error: {e}")
