from backend.routers.auth import router as auth_router
from backend.routers.projects import router as projects_router
from backend.routers.tasks import router as tasks_router
from backend.routers.events import router as events_router

__all__ = ["auth_router", "projects_router", "tasks_router", "events_router"]