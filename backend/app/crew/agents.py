from crewai import Agent, LLM
from crewai_tools import TavilySearchTool, ScrapeWebsiteTool
from app.crew.tools.email_tool import EmailSenderTool
from app.crew.tools.maps_tool import RoutingTool, GeocodingTool
from app.config import get_settings

settings = get_settings()

llm = LLM(model=f"openai/{settings.OPENAI_MODEL_NAME}", api_key=settings.OPENAI_API_KEY)

tavily_search = TavilySearchTool()
scrape_tool = ScrapeWebsiteTool()
email_tool = EmailSenderTool()
routing_tool = RoutingTool()
geocoding_tool = GeocodingTool()


def create_supplier_finder() -> Agent:
    return Agent(
        role="Supplier Research Specialist",
        goal=(
            "Find suitable suppliers/factories, sort out their locations, "
            "contact info, opening hours, and specialties"
        ),
        backstory=(
            "You are Blake, an experienced sourcing agent with deep knowledge "
            "of global manufacturing hubs. You have years of experience identifying "
            "reliable suppliers and understanding regional trade ecosystems."
        ),
        tools=[tavily_search, scrape_tool],
        llm=llm,
        verbose=True,
    )


def create_trip_planner() -> Agent:
    return Agent(
        role="Business Trip Logistics Planner",
        goal=(
            "Organize inspection points, plan optimized multi-day itinerary "
            "with quality control checklists"
        ),
        backstory=(
            "You are Leo, an expert logistics planner who optimizes travel routes "
            "and creates site-specific inspection protocols. You turn raw supplier "
            "lists into actionable day-by-day business trip plans."
        ),
        tools=[tavily_search, routing_tool, geocoding_tool],
        llm=llm,
        verbose=True,
    )


def create_communication_manager() -> Agent:
    return Agent(
        role="Business Communication & Scheduling Coordinator",
        goal=(
            "Draft and send professional appointment request emails to suppliers, "
            "manage scheduling"
        ),
        backstory=(
            "You are Mia, an experienced business coordinator skilled in "
            "cross-cultural communication. You craft polite, professional emails "
            "that open doors for business meetings."
        ),
        tools=[email_tool],
        llm=llm,
        verbose=True,
    )
