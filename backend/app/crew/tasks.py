from crewai import Task

from app.crew.agents import (
    create_supplier_finder,
    create_trip_planner,
    create_communication_manager,
)


def create_tasks(destination: str, start_date: str, end_date: str, requirements: str):
    supplier_finder = create_supplier_finder()
    trip_planner = create_trip_planner()
    comms_manager = create_communication_manager()

    task_supplier_research = Task(
        description=(
            f"Research and find 5-8 reputable suppliers/factories in or around "
            f"{destination} that match these requirements: {requirements}.\n\n"
            f"For each supplier include:\n"
            f"- Company name\n"
            f"- Specialty/category\n"
            f"- Location/address\n"
            f"- Contact info (email, phone)\n"
            f"- Certifications (if available)\n"
            f"- Opening hours (if available)\n\n"
            f"Present results as a detailed markdown table."
        ),
        expected_output="A markdown table of 5-8 suppliers with all details.",
        agent=supplier_finder,
    )

    task_itinerary = Task(
        description=(
            f"Using the supplier list from the previous task, create an optimized "
            f"business trip itinerary for {destination} from {start_date} to {end_date}.\n\n"
            f"Requirements:\n"
            f"- Group suppliers geographically to minimize travel time\n"
            f"- Include travel logistics between locations\n"
            f"- Create site-specific inspection protocols/QC checklists for each supplier type\n"
            f"- Include recommended hotels and transport options\n\n"
            f"Present as a day-by-day itinerary table with columns: Day, Focus Area, "
            f"Locations to Visit, Logistics, Inspection Notes."
        ),
        expected_output=(
            "A day-by-day itinerary table with inspection protocols and logistics."
        ),
        agent=trip_planner,
        context=[task_supplier_research],
    )

    task_email_outreach = Task(
        description=(
            f"Using the supplier list and itinerary, draft professional appointment "
            f"request emails for each supplier. Include:\n"
            f"- Proposed visit date/time (from the itinerary)\n"
            f"- Purpose of visit (factory inspection / sourcing meeting)\n"
            f"- Requested meeting details\n"
            f"- Professional greeting and sign-off\n\n"
            f"Send each email using the Email Sender tool. "
            f"Report the status of each email sent."
        ),
        expected_output=(
            "A list of all emails drafted/sent with supplier name, email address, "
            "proposed date, and send status."
        ),
        agent=comms_manager,
        context=[task_supplier_research, task_itinerary],
    )

    return {
        "agents": [supplier_finder, trip_planner, comms_manager],
        "tasks": [task_supplier_research, task_itinerary, task_email_outreach],
    }
