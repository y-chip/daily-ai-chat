from dataclasses import dataclass


@dataclass(frozen=True)
class SearchResult:
    url: str
    title: str
    snippet: str
