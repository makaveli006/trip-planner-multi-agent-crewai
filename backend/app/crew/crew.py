from crewai import Crew, Process

from app.crew.tasks import create_tasks


def build_crew(destination: str, start_date: str, end_date: str, requirements: str) -> Crew:
    result = create_tasks(destination, start_date, end_date, requirements)

    crew = Crew(
        agents=result["agents"],
        tasks=result["tasks"],
        process=Process.sequential,
        verbose=True,
        memory=False,
    )
    return crew
