from typing import List, Optional
from pydantic import BaseModel


class Token(BaseModel):
    access_token: str
    token_type: str
    roles: List[str]
    user_id: str
    full_name: str
    email: str


class TokenPayload(BaseModel):
    sub: Optional[str] = None  # user_id
    roles: List[str] = []
