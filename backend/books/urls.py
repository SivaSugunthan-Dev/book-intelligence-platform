from django.urls import path
from .views import (
    BookListView,
    BookDetailView,
    BookRecommendView,
    BookUploadView,
    ScrapeView,
    AskView,
    ChatHistoryView,
)

urlpatterns = [
    path("books/", BookListView.as_view(), name="book-list"),
    path("books/upload/", BookUploadView.as_view(), name="book-upload"),
    path("books/scrape/", ScrapeView.as_view(), name="book-scrape"),
    path("books/ask/", AskView.as_view(), name="book-ask"),
    path("books/<int:pk>/", BookDetailView.as_view(), name="book-detail"),
    path("books/<int:pk>/recommend/", BookRecommendView.as_view(), name="book-recommend"),
    path("chat/", ChatHistoryView.as_view(), name="chat-history"),
]