# 📚 Book Intelligence Platform

AI-powered full-stack web application that scrapes books, generates insights, and answers questions using RAG pipeline.

## 🚀 Features
- Selenium web scraper (books.toscrape.com)
- Django REST Framework backend
- MySQL database + ChromaDB vector store
- RAG pipeline with sentence embeddings
- AI insights: Summary, Genre, Sentiment, Recommendations
- React + Tailwind CSS frontend
- Chat history saved
- Response caching

## 🛠️ Tech Stack
- **Backend:** Django REST Framework, Python
- **Database:** MySQL + ChromaDB
- **Frontend:** React + Tailwind CSS
- **AI:** Google Gemini API
- **Scraping:** Selenium

## ⚙️ Setup Instructions

### Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate.bat
pip install -r requirements.txt
set GEMINI_API_KEY=your-key-here
python manage.py migrate
python manage.py runserver
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## 📡 API Documentation

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/books/ | List all books |
| GET | /api/books/{id}/ | Book detail |
| GET | /api/books/{id}/recommend/ | Recommendations |
| POST | /api/books/scrape/ | Scrape books |
| POST | /api/books/ask/ | RAG Q&A |
| GET | /api/chat/ | Chat history |

## 💬 Sample Q&A

**Q:** What mystery books do you have?
**A:** Based on the collection, mystery books include...

**Q:** Recommend a book with positive tone
**A:** I recommend "Behind Closed Doors"...

## 📸 Screenshots
[Add your screenshots here]