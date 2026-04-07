import asyncio
import json
from collections.abc import AsyncGenerator

from app.crew.crew import build_crew
from app.database import async_session
from app.models.trip import Trip


async def run_trip_crew(trip_id: int) -> AsyncGenerator[dict, None]:
    async with async_session() as db:
        trip = await db.get(Trip, trip_id)
        if not trip:
            yield {"agent": "system", "type": "error", "content": "Trip not found"}
            return

        trip.status = "running"
        await db.commit()

    destination = trip.destination
    start_date = str(trip.start_date)
    end_date = str(trip.end_date)
    requirements = trip.requirements

    yield {
        "agent": "system",
        "type": "step",
        "content": f"Starting trip planning for {destination}...",
    }

    crew = build_crew(destination, start_date, end_date, requirements)

    agent_names = {
        "Supplier Research Specialist": "Blake",
        "Business Trip Logistics Planner": "Leo",
        "Business Communication & Scheduling Coordinator": "Mia",
    }

    try:
        yield {
            "agent": "Blake",
            "type": "thinking",
            "content": "Researching suppliers and factories...",
        }

        result = await asyncio.to_thread(crew.kickoff)

        task_outputs = result.tasks_output if hasattr(result, "tasks_output") else []

        supplier_results = task_outputs[0].raw if len(task_outputs) > 0 else ""
        itinerary_results = task_outputs[1].raw if len(task_outputs) > 1 else ""
        email_results = task_outputs[2].raw if len(task_outputs) > 2 else ""

        yield {
            "agent": "Blake",
            "type": "result",
            "content": supplier_results,
        }
        yield {
            "agent": "Leo",
            "type": "result",
            "content": itinerary_results,
        }
        yield {
            "agent": "Mia",
            "type": "result",
            "content": email_results,
        }

        async with async_session() as db:
            trip = await db.get(Trip, trip_id)
            trip.status = "completed"
            trip.supplier_results = json.dumps({"content": supplier_results})
            trip.itinerary_results = json.dumps({"content": itinerary_results})
            trip.email_results = json.dumps({"content": email_results})
            await db.commit()

        yield {
            "agent": "system",
            "type": "step",
            "content": "Trip planning completed successfully!",
        }

    except Exception as e:
        async with async_session() as db:
            trip = await db.get(Trip, trip_id)
            if trip:
                trip.status = "failed"
                await db.commit()

        yield {
            "agent": "system",
            "type": "error",
            "content": f"Trip planning failed: {str(e)}",
        }
