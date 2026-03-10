from dataclasses import dataclass, field
from datetime import datetime
from enum import Enum
from uuid import UUID, uuid4

from .search_result import SearchResult


class Role(str, Enum):
    USER = "user"
    ASSISTANT = "assistant"


@dataclass
class Message:
    role: Role
    content: str
    id: UUID = field(default_factory=uuid4)
    created_at: datetime = field(default_factory=datetime.utcnow)
    search_results: list[SearchResult] = field(default_factory=list)

    def __post_init__(self) -> None:
        if self.role == Role.USER and len(self.content) > 500:
            raise ValueError("メッセージは500文字以内にしてください")
        if not self.content:
            raise ValueError("メッセージを入力してください")
