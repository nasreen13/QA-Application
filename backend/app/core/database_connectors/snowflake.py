from app.core.database_connectors.base import BaseConnector


class SnowflakeConnector(BaseConnector):

    def __init__(self, connection_string: str):
        self.connection_string = connection_string

    def connect(self):
        raise NotImplementedError

    def execute_query(self, query: str, params=None):
        raise NotImplementedError

    def execute_scalar(self, query: str, params=None):
        raise NotImplementedError

    def close(self):
        raise NotImplementedError