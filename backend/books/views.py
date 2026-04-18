from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from django.core.cache import cache

from .models import Book, BookChunk, ChatHistory
from .serializers import BookSerializer, BookListSerializer, ChatHistorySerializer
from . import ai_service
from .scraper import scrape_books


class BookListView(APIView):
    def get(self, request):
        books = Book.objects.all()
        serializer = BookListSerializer(books, many=True)
        return Response(serializer.data)


class BookDetailView(APIView):
    def get(self, request, pk):
        book = get_object_or_404(Book, pk=pk)
        serializer = BookSerializer(book)
        return Response(serializer.data)


class BookRecommendView(APIView):
    def get(self, request, pk):
        book = get_object_or_404(Book, pk=pk)
        all_books = list(
            Book.objects.exclude(pk=pk).values(
                "id", "title", "author", "genre", "cover_image", "rating"
            )
        )
        recommendations = ai_service.get_recommendations(
            book.title, book.genre, all_books
        )
        return Response(recommendations)


class BookUploadView(APIView):
    def post(self, request):
        data = request.data
        title = data.get("title", "").strip()
        description = data.get("description", "").strip()

        if not title:
            return Response(
                {"error": "title is required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        summary = ai_service.generate_summary(title, description) if description else ""
        genre = ai_service.classify_genre(title, description) if description else ""
        sentiment = ai_service.analyze_sentiment(description) if description else ""

        book = Book.objects.create(
            title=title,
            author=data.get("author", ""),
            rating=data.get("rating") or None,
            reviews_count=data.get("reviews_count") or None,
            description=description,
            book_url=data.get("book_url", ""),
            cover_image=data.get("cover_image", ""),
            genre=genre,
            summary=summary,
            sentiment=sentiment,
        )

        if description:
            chunks = ai_service.index_book(book.id, title, description)
            BookChunk.objects.bulk_create([
                BookChunk(book=book, chunk_text=c, chunk_index=i)
                for i, c in enumerate(chunks)
            ])

        return Response(BookSerializer(book).data, status=status.HTTP_201_CREATED)


class ScrapeView(APIView):
    def post(self, request):
        pages = int(request.data.get("pages", 1))
        try:
            scraped = scrape_books(pages=pages)
        except Exception as exc:
            return Response(
                {"error": str(exc)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

        saved_books = []
        for item in scraped:
            if Book.objects.filter(title=item["title"]).exists():
                continue

            description = item.get("description", "")
            summary = ai_service.generate_summary(item["title"], description) if description else ""
            genre = ai_service.classify_genre(item["title"], description) if description else ""
            sentiment = ai_service.analyze_sentiment(description) if description else ""

            book = Book.objects.create(
                title=item["title"],
                author=item.get("author", ""),
                rating=item.get("rating"),
                reviews_count=item.get("reviews_count"),
                description=description,
                book_url=item.get("book_url", ""),
                cover_image=item.get("cover_image", ""),
                genre=genre,
                summary=summary,
                sentiment=sentiment,
            )

            if description:
                chunks = ai_service.index_book(book.id, book.title, description)
                BookChunk.objects.bulk_create([
                    BookChunk(book=book, chunk_text=c, chunk_index=i)
                    for i, c in enumerate(chunks)
                ])

            saved_books.append(BookListSerializer(book).data)

        return Response({
            "scraped": len(scraped),
            "saved": len(saved_books),
            "books": saved_books
        })


class AskView(APIView):
    def post(self, request):
        question = request.data.get("question", "").strip()
        if not question:
            return Response(
                {"error": "question is required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        cache_key = f"rag_{hash(question)}"
        cached = cache.get(cache_key)
        if cached:
            return Response({**cached, "cached": True})

        result = ai_service.rag_query(question)

        ChatHistory.objects.create(
            question=question,
            answer=result["answer"],
            sources=result["sources"],
        )

        cache.set(cache_key, result, timeout=3600)
        return Response({**result, "cached": False})


class ChatHistoryView(APIView):
    def get(self, request):
        history = ChatHistory.objects.all()[:50]
        serializer = ChatHistorySerializer(history, many=True)
        return Response(serializer.data)