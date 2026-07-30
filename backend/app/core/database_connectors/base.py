from abc import ABC, abstractmethod
from typing import Any


class BaseConnector(ABC):
    """
    Base class for all database connectors.
    """

    @abstractmethod
    def connect(self) -> None:
        """Establish database connection."""
        pass

    @abstractmethod
    def execute_query(
        self,
        query: str,
        params: tuple | None = None,
    ) -> list[Any]:
        """Execute a query and return results."""
        pass

    @abstractmethod
    def execute_scalar(
        self,
        query: str,
        params: tuple | None = None,
    ) -> Any:
        """Execute query and return a single value."""
        pass

    @abstractmethod
    def close(self) -> None:
        """Close database connection."""
        pass